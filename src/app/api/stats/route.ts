import { db } from "@/lib/db";
import { levelProgress, recentXpEvents } from "@/lib/xp-server";
import { ALL_LESSONS, TOPICS } from "@/content/topics";
import { PROBLEMS } from "@/content/problems";
import { json, requireUser } from "@/lib/api";

/** GET: everything the dashboard needs in one round-trip. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const uid = r.user.id;

  const lessons = db
    .prepare(`SELECT lesson_id FROM lesson_progress WHERE user_id = ? AND completed = 1`)
    .all(uid) as { lesson_id: string }[];
  const doneIds = new Set(lessons.map((l) => l.lesson_id));

  const perTopic = TOPICS.map((t) => {
    const total = t.lessons.length;
    const done = t.lessons.filter((l) => doneIds.has(l.id)).length;
    return { id: t.id, title: t.title, emoji: t.emoji, color: t.color, accent: t.accent, total, done };
  });

  const solvedRows = db
    .prepare(
      `SELECT problem_id FROM problem_attempts WHERE user_id = ? AND correct = 1 GROUP BY problem_id`
    )
    .all(uid) as { problem_id: string }[];

  const dueCards = (
    db
      .prepare(`SELECT COUNT(*) AS c FROM flashcards WHERE user_id = ? AND due_at <= datetime('now')`)
      .get(uid) as any
  ).c;

  const nextLesson =
    ALL_LESSONS.find((l) => !doneIds.has(l.id)) || null;

  const weekly = db
    .prepare(
      `SELECT date(created_at) AS d, COALESCE(SUM(duration_min), 0) AS mins
       FROM focus_sessions WHERE user_id = ? AND created_at >= datetime('now', '-6 days')
       GROUP BY d ORDER BY d`
    )
    .all(uid) as { d: string; mins: number }[];

  const lp = levelProgress(r.user.xp);

  return json({
    user: r.user,
    level: lp,
    lessons: { done: doneIds.size, total: ALL_LESSONS.length, nextLesson },
    problems: { solved: solvedRows.length, total: PROBLEMS.length },
    perTopic,
    dueCards,
    focusWeek: weekly,
    xpFeed: recentXpEvents(uid, 6),
  });
}
