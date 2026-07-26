import { db } from "@/lib/db";
import { levelFromXp, rankTitle } from "@/lib/xp";
import { json, requireUser } from "@/lib/api";

/** GET: top 25 by XP, plus the caller's own row and rank. */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const top = db
    .prepare(`SELECT id, name, handle, avatar, xp, streak FROM users ORDER BY xp DESC, id LIMIT 25`)
    .all() as any[];

  const me = db
    .prepare(`SELECT id, name, handle, avatar, xp, streak FROM users WHERE id = ?`)
    .get(r.user.id) as any;

  const rankRow = db
    .prepare(`SELECT COUNT(*) AS c FROM users WHERE xp > ?`).get(me.xp) as any;

  return json({
    top: top.map((u, i) => ({
      ...u,
      rank: i + 1,
      level: levelFromXp(u.xp),
      title: rankTitle(levelFromXp(u.xp)),
    })),
    me: { ...me, rank: rankRow.c + 1, level: levelFromXp(me.xp), title: rankTitle(levelFromXp(me.xp)) },
  });
}
