import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** GET: cards with due info · POST: create a card. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const cards = db
    .prepare(`SELECT * FROM flashcards WHERE user_id = ? ORDER BY due_at ASC, id`)
    .all(r.user.id) as any[];

  const due = cards.filter((c) => new Date(c.due_at + "Z").getTime() <= Date.now()).length;
  return json({ cards, dueCount: due });
}

export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const b = await parseBody(req);

  const front = (b.front || "").trim();
  const back = (b.back || "").trim();
  if (!front || !back) return err("Both sides of the card are required.");

  const info = db
    .prepare(`INSERT INTO flashcards (user_id, topic_id, front, back) VALUES (?, ?, ?, ?)`)
    .run(r.user.id, b.topicId || "general", front, back);

  const row = db.prepare(`SELECT * FROM flashcards WHERE id = ?`).get(info.lastInsertRowid);
  return json({ card: row });
}
