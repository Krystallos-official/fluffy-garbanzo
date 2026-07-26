import { db } from "@/lib/db";
import { json, err, requireUser, parseBody } from "@/lib/api";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const id = Number((await params).id);

  const card = db.prepare(`SELECT * FROM flashcards WHERE id = ? AND user_id = ?`).get(id, r.user.id) as any;
  if (!card) return err("Card not found", 404);

  const b = await parseBody(req);
  const front = typeof b.front === "string" && b.front.trim() ? b.front.trim() : card.front;
  const back = typeof b.back === "string" && b.back.trim() ? b.back.trim() : card.back;

  db.prepare(`UPDATE flashcards SET front = ?, back = ? WHERE id = ?`).run(front, back, id);
  const row = db.prepare(`SELECT * FROM flashcards WHERE id = ?`).get(id);
  return json({ card: row });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const id = Number((await params).id);

  const card = db.prepare(`SELECT id FROM flashcards WHERE id = ? AND user_id = ?`).get(id, r.user.id);
  if (!card) return err("Card not found", 404);

  db.prepare(`DELETE FROM flashcards WHERE id = ?`).run(id);
  return json({ ok: true });
}
