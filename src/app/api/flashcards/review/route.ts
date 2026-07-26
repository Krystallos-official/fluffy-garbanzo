import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { json, err, requireUser, parseBody } from "@/lib/api";

/**
 * POST: grade a card review (SM-2 lite). grade: 0 = forgot, 1 = hard, 2 = good, 3 = easy.
 * Updates ease/interval/due date and pays a little XP.
 */
export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { cardId, grade } = await parseBody(req);

  const card = db
    .prepare(`SELECT * FROM flashcards WHERE id = ? AND user_id = ?`)
    .get(Number(cardId), r.user.id) as any;
  if (!card) return err("Card not found", 404);
  const g = Number(grade);
  if (![0, 1, 2, 3].includes(g)) return err("Grade must be 0–3.");

  let ease = card.ease as number;
  let interval = card.interval_days as number;

  if (g === 0) {
    interval = 0; // review again today
    ease = Math.max(1.3, ease - 0.2);
  } else {
    const q = g + 2; // map 1..3 → quality 3..5
    ease = Math.max(1.3, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    if (interval < 1) interval = 1;
    else if (interval < 6) interval = 3;
    else interval = Math.round(interval * ease);
    if (g === 3) interval = Math.round(interval * 1.3);
    if (g === 1) interval = Math.max(1, Math.round(interval * 0.6));
  }

  const due = new Date(Date.now() + interval * 86400_000).toISOString();
  db.prepare(
    `UPDATE flashcards SET ease = ?, interval_days = ?, due_at = ?, reviews = reviews + 1 WHERE id = ?`
  ).run(ease, interval, due, card.id);

  const reward = awardXp(r.user.id, XP_RULES.flashcardReview, `Flashcard reviewed: ${card.front}`);
  return json({ ok: true, interval, ease, dueAt: due, reward });
}
