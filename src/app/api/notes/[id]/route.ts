import { db } from "@/lib/db";
import { json, err, requireUser, parseBody } from "@/lib/api";

const COLORS = ["amber", "sky", "teal", "rose", "violet", "lime"];

/** PATCH: edit title/content/color/pinned · DELETE: remove. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const id = Number((await params).id);

  const note = db.prepare(`SELECT * FROM notes WHERE id = ? AND user_id = ?`).get(id, r.user.id);
  if (!note) return err("Note not found", 404);

  const b = await parseBody(req);
  const n = note as any;

  const title = typeof b.title === "string" ? b.title.trim() : n.title;
  if (!title) return err("Title can't be empty.");

  db.prepare(
    `UPDATE notes SET title = ?, content = ?, color = ?, pinned = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(
    title,
    typeof b.content === "string" ? b.content : n.content,
    COLORS.includes(b.color) ? b.color : n.color,
    typeof b.pinned === "boolean" ? (b.pinned ? 1 : 0) : n.pinned,
    id
  );

  const row = db.prepare(`SELECT * FROM notes WHERE id = ?`).get(id);
  return json({ note: row });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const id = Number((await params).id);

  const note = db.prepare(`SELECT id FROM notes WHERE id = ? AND user_id = ?`).get(id, r.user.id);
  if (!note) return err("Note not found", 404);

  db.prepare(`DELETE FROM notes WHERE id = ?`).run(id);
  return json({ ok: true });
}
