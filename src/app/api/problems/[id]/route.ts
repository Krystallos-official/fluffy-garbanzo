import { db } from "@/lib/db";
import { json, err, requireUser } from "@/lib/api";

/** DELETE a user-created problem (seeded problems can't be deleted). */
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { id } = await params;

  if (!id.startsWith("u")) return err("Seeded problems can't be deleted.", 403);
  const rawId = Number(id.slice(1));
  const row = db
    .prepare(`SELECT id FROM user_problems WHERE id = ? AND user_id = ?`)
    .get(rawId, r.user.id);
  if (!row) return err("Problem not found", 404);

  db.prepare(`DELETE FROM user_problems WHERE id = ?`).run(rawId);
  return json({ ok: true });
}
