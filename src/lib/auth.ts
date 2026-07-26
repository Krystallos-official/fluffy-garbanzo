import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { db } from "./db";

export interface User {
  id: number;
  name: string;
  handle: string;
  email: string;
  avatar: string;
  xp: number;
  streak: number;
  focus_minutes: number;
  created_at: string;
}

const SESSION_COOKIE = "photon_session";
const SESSION_TTL_DAYS = 30;

export function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

export function createUser(input: {
  name: string;
  handle: string;
  email: string;
  password: string;
  avatar?: string;
}): { ok: true; user: User } | { ok: false; error: string } {
  const salt = randomBytes(16).toString("hex");
  const hash = hashPassword(input.password, salt);
  try {
    const info = db
      .prepare(
        `INSERT INTO users (name, handle, email, password_hash, salt, avatar)
         VALUES (@name, @handle, @email, @hash, @salt, @avatar)`
      )
      .run({
        name: input.name,
        handle: input.handle,
        email: input.email.toLowerCase(),
        hash,
        salt,
        avatar: input.avatar || "🦊",
      });
    const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(info.lastInsertRowid) as any;
    return { ok: true, user: stripSecrets(user) };
  } catch (e: any) {
    if (String(e?.message || "").includes("UNIQUE")) {
      return { ok: false, error: "That handle or email is already taken." };
    }
    return { ok: false, error: "Could not create the account. Try again." };
  }
}

export function verifyLogin(
  email: string,
  password: string
): { ok: true; user: User } | { ok: false; error: string } {
  const row = db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .get(email.toLowerCase()) as any;
  if (!row) return { ok: false, error: "No account with that email." };
  const hash = hashPassword(password, row.salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(row.password_hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, error: "Incorrect password." };
  }
  return { ok: true, user: stripSecrets(row) };
}

function stripSecrets(row: any): User {
  const { password_hash, salt, last_active, ...rest } = row;
  return rest;
}

export function createSession(userId: number): string {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_TTL_DAYS * 86400_000).toISOString();
  db.prepare(`INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)`).run(
    token,
    userId,
    expires
  );
  return token;
}

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 86400,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getTokenFromRequest(): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(SESSION_COOKIE)?.value;
}

/** Server-side: resolves the current user from the session cookie. */
export async function getSessionUser(): Promise<User | null> {
  const token = await getTokenFromRequest();
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    )
    .get(token) as any;
  return row ? stripSecrets(row) : null;
}

/** Resolve user from an incoming Request (for route handlers). */
export async function getUserFromRequest(req: Request): Promise<User | null> {
  const cookieHeader = req.headers.get("cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(SESSION_COOKIE + "="));
  const token = match?.split("=")[1];
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    )
    .get(token) as any;
  return row ? stripSecrets(row) : null;
}

export function destroySession(token: string) {
  db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
}

export const AVATARS = ["🦊", "🐼", "🦉", "🐸", "🐯", "🦄", "🐙", "🦖", "🐝", "🐳", "🦜", "🐺"];
