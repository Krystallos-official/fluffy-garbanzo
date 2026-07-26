import { db } from "@/lib/db";
import { awardXp, XP_RULES } from "@/lib/xp-server";
import { json, err, requireUser, parseBody } from "@/lib/api";

/** GET: recent focus sessions + totals · POST: log a completed sprint (1 XP per minute). */
export async function GET(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;

  const sessions = db
    .prepare(`SELECT * FROM focus_sessions WHERE user_id = ? ORDER BY id DESC LIMIT 30`)
    .all(r.user.id);
  const total = db
    .prepare(`SELECT COALESCE(SUM(duration_min), 0) AS mins, COUNT(*) AS n FROM focus_sessions WHERE user_id = ?`)
    .get(r.user.id) as { mins: number; n: number };

  return json({ sessions, totalMinutes: total.mins, sessionCount: total.n });
}

export async function POST(req: Request) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const b = await parseBody(req);

  const minutes = Math.min(120, Math.max(1, Number(b.durationMin) || 0));
  if (!minutes) return err("Duration must be at least 1 minute.");
  const label = (b.label || "Focus sprint").slice(0, 60);

  db.prepare(`INSERT INTO focus_sessions (user_id, duration_min, label) VALUES (?, ?, ?)`).run(
    r.user.id,
    minutes,
    label
  );
  db.prepare(`UPDATE users SET focus_minutes = focus_minutes + ? WHERE id = ?`).run(minutes, r.user.id);

  const reward = awardXp(
    r.user.id,
    minutes * XP_RULES.focusPerMinute,
    `Focus sprint: ${minutes} min (${label})`
  );
  return json({ ok: true, reward });
}
