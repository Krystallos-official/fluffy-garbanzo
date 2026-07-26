import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { getProblem } from "@/content/problems";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** POST an answer to a seeded problem. First-try correct pays the most XP. */
export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { problemId, chosen } = await parseBody(req);

  const problem = getProblem(problemId);
  if (!problem) return err("Unknown problem");
  if (typeof chosen !== "number") return err("Missing answer");

  const correct = chosen === problem.answer;
  const prior = db
    .prepare(`SELECT COUNT(*) AS c, SUM(correct) AS s FROM problem_attempts WHERE user_id = ? AND problem_id = ?`)
    .get(r.user.id, problemId) as { c: number; s: number | null };

  db.prepare(`INSERT INTO problem_attempts (user_id, problem_id, correct) VALUES (?, ?, ?)`).run(
    r.user.id,
    problemId,
    correct ? 1 : 0
  );

  let amount = XP_RULES.problemWrong;
  if (correct) amount = prior.c === 0 ? XP_RULES.problemFirstTry : XP_RULES.problemRetry;

  const reward = awardXp(
    r.user.id,
    amount,
    correct
      ? `Problem solved: ${problem.title}${prior.c === 0 ? " (first try!)" : ""}`
      : `Attempt: ${problem.title}`
  );

  return json({
    correct,
    answer: problem.answer,
    reward,
    attemptsBefore: prior.c,
  });
}
