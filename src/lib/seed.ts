import { randomBytes } from "crypto";
import { db } from "./db";
import { hashPassword } from "./auth";
import { SEED_EXAMS, SEED_FLASHCARDS, SEED_USERS } from "@/content/seed";

/** Insert demo content exactly once (idempotent — guarded by table checks). */
export function ensureSeed() {
  const userCount = (db.prepare(`SELECT COUNT(*) AS c FROM users`).get() as any).c;

  if (userCount === 0) {
    const insertUser = db.prepare(
      `INSERT INTO users (name, handle, email, password_hash, salt, avatar, xp, streak, last_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    );
    for (const u of SEED_USERS) {
      const salt = randomBytes(16).toString("hex");
      insertUser.run(u.name, u.handle, u.email, hashPassword(u.password, salt), salt, u.avatar, u.xp, 3);
    }
    // seed a couple of public notes for the demo feel
    const ada = db.prepare(`SELECT id FROM users WHERE handle = 'ada'`).get() as any;
    if (ada) {
      db.prepare(
        `INSERT INTO notes (user_id, topic_id, title, content, color, pinned) VALUES (?, 'mechanics', ?, ?, 'sky', 1)`
      ).run(ada.id, "Rolling objects cheat-sheet", "Sphere I=⅖mR² beats hoop I=mR² down every ramp. Pick the pivot at an unknown force to erase it from Στ.");
    }
  }

  const examCount = (db.prepare(`SELECT COUNT(*) AS c FROM exams`).get() as any).c;
  if (examCount === 0) {
    const insertExam = db.prepare(
      `INSERT INTO exams (user_id, title, description, duration_min, problem_ids) VALUES (NULL, ?, ?, ?, ?)`
    );
    for (const e of SEED_EXAMS) insertExam.run(e.title, e.description, e.duration_min, JSON.stringify(e.problem_ids));
  }

  // every user gets the formula flashcards once (tracked via reviews marker: insert if none)
  const users = db.prepare(`SELECT id FROM users`).all() as { id: number }[];
  const insertCard = db.prepare(
    `INSERT INTO flashcards (user_id, topic_id, front, back) VALUES (?, ?, ?, ?)`
  );
  for (const u of users) {
    const owned = (
      db.prepare(`SELECT COUNT(*) AS c FROM flashcards WHERE user_id = ?`).get(u.id) as any
    ).c;
    if (owned === 0) {
      for (const c of SEED_FLASHCARDS) insertCard.run(u.id, c.topic_id, c.front, c.back);
    }
  }
}
