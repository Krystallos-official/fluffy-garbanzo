import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { json, err, requireUser, parseBody } from "@/lib/api";

const COLORS = ["amber", "sky", "teal", "rose", "violet", "lime"];

/** GET all notes · POST create note. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const rows = db
    .prepare(`SELECT * FROM notes WHERE user_id = ? ORDER BY pinned DESC, updated_at DESC`)
    .all(r.user.id);
  return json({ notes: rows });
}

export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const b = await parseBody(req);

  const title = (b.title || "").trim();
  if (!title) return err("Notes need a title — future-you will thank you.");

  const color = COLORS.includes(b.color) ? b.color : "amber";
  const info = db
    .prepare(
      `INSERT INTO notes (user_id, topic_id, title, content, color, pinned) VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      r.user.id,
      b.topicId || "general",
      title,
      (b.content || "").trim(),
      color,
      b.pinned ? 1 : 0
    );

  const reward = awardXp(r.user.id, XP_RULES.noteCreated, `Note saved: ${title}`);
  const row = db.prepare(`SELECT * FROM notes WHERE id = ?`).get(info.lastInsertRowid);
  return json({ note: row, reward });
}
