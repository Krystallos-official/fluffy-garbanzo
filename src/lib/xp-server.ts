import { db } from "./db";
import { levelFromXp, XP_RULES } from "./xp";

export * from "./xp";

/**
 * Award XP and keep the daily streak alive. Returns { xp, level, leveledUp, delta }.
 * Server only — touches the database.
 */
export function awardXp(userId: number, amount: number, reason: string) {
  const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(userId) as any;
  if (!user) return { xp: 0, level: 0, leveledUp: false, delta: 0 };

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);

  let streak = user.streak || 0;
  let bonus = 0;
  if (user.last_active !== today) {
    if (user.last_active === yesterday) streak += 1;
    else streak = 1; // lapsed or brand new — fresh start, no shame
    bonus = streak >= 2 ? XP_RULES.streakBonus : 0;
  }

  const before = levelFromXp(user.xp);
  const newXp = user.xp + amount + bonus;
  const after = levelFromXp(newXp);

  db.prepare(`UPDATE users SET xp = ?, streak = ?, last_active = ? WHERE id = ?`).run(
    newXp,
    streak,
    today,
    userId
  );

  db.prepare(`INSERT INTO xp_events (user_id, amount, reason) VALUES (?, ?, ?)`).run(
    userId,
    amount + bonus,
    bonus ? `${reason} (+${bonus} streak bonus)` : reason
  );

  return { xp: newXp, level: after, leveledUp: after > before, delta: amount + bonus };
}

export function recentXpEvents(userId: number, limit = 8) {
  return db
    .prepare(
      `SELECT amount, reason, created_at FROM xp_events WHERE user_id = ? ORDER BY id DESC LIMIT ?`
    )
    .all(userId, limit) as { amount: number; reason: string; created_at: string }[];
}
