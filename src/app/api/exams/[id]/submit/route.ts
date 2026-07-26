import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { getProblem } from "@/content/problems";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** POST: submit exam answers { problemId: chosenIndex }. Scores, stores, awards XP. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { id } = await params;
  const b = await parseBody(req);

  const exam = db
    .prepare(`SELECT * FROM exams WHERE id = ? AND (user_id IS NULL OR user_id = ?)`)
    .get(Number(id), r.user.id) as any;
  if (!exam) return err("Exam not found", 404);

  const ids: string[] = JSON.parse(exam.problem_ids);
  const answers: Record<string, number> = b.answers || {};
  const timeSpent = Math.max(0, Number(b.timeSpentSec) || 0);

  let score = 0;
  const results = ids.map((pid) => {
    const p = getProblem(pid);
    const chosen = typeof answers[pid] === "number" ? answers[pid] : -1;
    const correct = p ? chosen === p.answer : false;
    if (correct) score++;
    return { problemId: pid, chosen, correct };
  });

  db.prepare(
    `INSERT INTO exam_attempts (user_id, exam_id, answers, score, total, time_spent_sec) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(r.user.id, exam.id, JSON.stringify(answers), score, ids.length, timeSpent);

  const xpAmount = score * XP_RULES.examCorrect + XP_RULES.examFinish;
  const reward = awardXp(r.user.id, xpAmount, `Mock complete: ${exam.title} (${score}/${ids.length})`);

  return json({ score, total: ids.length, results, reward, timeSpentSec: timeSpent });
}
