/**
 * XP & leveling math — pure functions, safe to import on the client.
 * DB-touching helpers live in ./xp-server (server only).
 *
 * Level curve: xpForLevel(n) = 50 · n · (n + 1).
 * Level 1 at 100 XP, 2 at 300, 3 at 600 …
 */
export const LEVEL_STEP = 50;

export function xpForLevel(level: number): number {
  return LEVEL_STEP * level * (level + 1);
}

export function levelFromXp(xp: number): number {
  let level = 0;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function levelProgress(xp: number): { level: number; into: number; needed: number; pct: number } {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const into = xp - base;
  const needed = next - base;
  return { level, into, needed, pct: Math.min(100, Math.round((into / needed) * 100)) };
}

export const RANK_TITLES = [
  "Curious Quark",
  "Brave Boson",
  "Lepton Learner",
  "Muon Mover",
  "Hadron Hero",
  "Photon Rider",
  "Wave Wrangler",
  "Field Marshal",
  "Quantum Ace",
  "Relativity Ranger",
  "Olympiad Contender",
  "Medal Machine",
];

export function rankTitle(level: number): string {
  return RANK_TITLES[Math.min(level, RANK_TITLES.length - 1)];
}

export const XP_RULES = {
  lessonComplete: 25,
  problemFirstTry: 15,
  problemRetry: 5,
  problemWrong: 2,
  flashcardReview: 2,
  examCorrect: 10,
  examFinish: 20,
  focusPerMinute: 1,
  noteCreated: 5,
  problemCreated: 10,
  examCreated: 15,
  streakBonus: 10,
};
