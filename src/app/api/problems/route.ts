import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { PROBLEMS } from "@/content/problems";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** GET: seeded problems + user's custom problems, merged with attempt stats. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const custom = db
    .prepare(`SELECT * FROM user_problems WHERE user_id = ? ORDER BY id DESC`)
    .all(r.user.id) as any[];

  const attempts = db
    .prepare(
      `SELECT problem_id, COUNT(*) AS tries, SUM(correct) AS solved FROM problem_attempts WHERE user_id = ? GROUP BY problem_id`
    )
    .all(r.user.id) as { problem_id: string; tries: number; solved: number }[];
  const attMap = Object.fromEntries(attempts.map((a) => [a.problem_id, a]));

  const seeded = PROBLEMS.map((p) => ({
    ...p,
    kind: "seeded" as const,
    stats: attMap[p.id] || { tries: 0, solved: 0 },
  }));

  const user = custom.map((c) => ({
    id: `u${c.id}`,
    rawId: c.id,
    topicId: c.topic_id,
    title: c.title,
    difficulty: c.difficulty,
    source: "Your problem set",
    statement: c.statement,
    options: JSON.parse(c.options),
    answer: c.answer_index,
    hint: "",
    solution: c.explanation,
    tags: ["custom"],
    kind: "custom" as const,
    stats: attMap[`u${c.id}`] || { tries: 0, solved: 0 },
  }));

  return json({ problems: [...seeded, ...user] });
}

/** POST: create a custom problem. */
export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const b = await parseBody(req);

  const title = (b.title || "").trim();
  const statement = (b.statement || "").trim();
  const options: string[] = Array.isArray(b.options) ? b.options.map((o: string) => String(o).trim()) : [];
  const answerIndex = Number(b.answerIndex);
  const explanation = (b.explanation || "").trim();

  if (!title || !statement) return err("Title and problem statement are required.");
  if (options.length !== 4 || options.some((o) => !o)) return err("Exactly 4 non-empty options required.");
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3)
    return err("Pick which option is correct (1–4).");

  const info = db
    .prepare(
      `INSERT INTO user_problems (user_id, topic_id, title, statement, options, answer_index, explanation, difficulty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      r.user.id,
      b.topicId || "mechanics",
      title,
      statement,
      JSON.stringify(options),
      answerIndex,
      explanation,
      Math.min(5, Math.max(1, Number(b.difficulty) || 2))
    );

  const reward = awardXp(r.user.id, XP_RULES.problemCreated, `Created problem: ${title}`);
  const row = db.prepare(`SELECT * FROM user_problems WHERE id = ?`).get(info.lastInsertRowid);
  return json({ problem: row, reward });
}
