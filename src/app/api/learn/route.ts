import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { ALL_LESSONS } from "@/content/topics";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** GET: lesson progress map for the user. POST: mark a lesson complete (+XP, once). */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const rows = db
    .prepare(`SELECT lesson_id, completed, updated_at FROM lesson_progress WHERE user_id = ?`)
    .all(r.user.id) as { lesson_id: string; completed: number; updated_at: string }[];

  return json({
    progress: Object.fromEntries(rows.map((x) => [x.lesson_id, !!x.completed])),
    completedCount: rows.filter((x) => x.completed).length,
    totalLessons: ALL_LESSONS.length,
  });
}

export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { lessonId } = await parseBody(req);
  const lesson = ALL_LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return err("Unknown lesson");

  const existing = db
    .prepare(`SELECT id FROM lesson_progress WHERE user_id = ? AND lesson_id = ?`)
    .get(r.user.id, lessonId);

  if (!existing) {
    db.prepare(`INSERT INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)`).run(r.user.id, lessonId);
    const reward = awardXp(r.user.id, XP_RULES.lessonComplete, `Lesson complete: ${lesson.title}`);
    return json({ ok: true, firstTime: true, reward });
  }
  return json({ ok: true, firstTime: false, reward: null });
}
