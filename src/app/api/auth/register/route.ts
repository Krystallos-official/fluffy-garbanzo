import { createUser, createSession, setSessionCookie } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import { json, err, parseBody } from "@/lib/api";

export async function POST(req: Request) {
  const body = await parseBody(req).catch(() => null);
  if (!body) return err("Invalid JSON body");
  const { name, handle, email, password, avatar } = body as Record<string, string>;

  if (!name?.trim()) return err("Tell us your name — it goes on the leaderboard.");
  if (!/^[a-z0-9_]{3,20}$/i.test(handle || ""))
    return err("Handle must be 3–20 letters, numbers or underscores.");
  if (!/^\S+@\S+\.\S+$/.test(email || "")) return err("That email doesn't look right.");
  if ((password || "").length < 6) return err("Password needs at least 6 characters.");

  ensureSeed();
  const result = createUser({ name: name.trim(), handle: handle.trim().toLowerCase(), email: email.trim(), password, avatar });
  if (!result.ok) return err(result.error, 409);

  const token = createSession(result.user.id);
  await setSessionCookie(token);
  return json({ user: result.user });
}
