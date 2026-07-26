import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { getProblem } from "@/content/problems";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** GET: seeded + own exams, each with best attempt and problem validity. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const exams = db
    .prepare(
      `SELECT * FROM exams WHERE user_id IS NULL OR user_id = ? ORDER BY user_id IS NOT NULL, id`
    )
    .all(r.user.id) as any[];

  const attempts = db
    .prepare(
      `SELECT exam_id, MAX(score) AS best, COUNT(*) AS tries, MAX(total) AS total FROM exam_attempts WHERE user_id = ? GROUP BY exam_id`
    )
    .all(r.user.id) as any[];
  const attMap = Object.fromEntries(attempts.map((a) => [a.exam_id, a]));

  return json({
    exams: exams.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      duration_min: e.duration_min,
      problem_ids: JSON.parse(e.problem_ids),
      owned: e.user_id !== null,
      attempt: attMap[e.id] || null,
    })),
  });
}

/** POST: build a custom mock from selected seeded problem ids. */
export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const b = await parseBody(req);

  const title = (b.title || "").trim();
  const ids: string[] = Array.isArray(b.problemIds) ? b.problemIds : [];
  const duration = Math.min(180, Math.max(5, Number(b.durationMin) || 30));

  if (!title) return err("Give your mock a title.");
  const valid = ids.filter((id) => getProblem(id));
  if (valid.length < 3) return err("Pick at least 3 problems for a proper mock.");

  const info = db
    .prepare(`INSERT INTO exams (user_id, title, description, duration_min, problem_ids) VALUES (?, ?, ?, ?, ?)`)
    .run(
      r.user.id,
      title,
      b.description?.trim() || "Custom mock — built by you, for you.",
      duration,
      JSON.stringify(valid)
    );

  const reward = awardXp(r.user.id, XP_RULES.examCreated, `Built mock: ${title}`);
  const row = db.prepare(`SELECT * FROM exams WHERE id = ?`).get(info.lastInsertRowid);
  return json({ exam: row, reward });
}
