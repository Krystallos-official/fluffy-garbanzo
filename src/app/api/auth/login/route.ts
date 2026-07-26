import { verifyLogin, createSession, setSessionCookie } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";
import { json, err, parseBody } from "@/lib/api";

export async function POST(req: Request) {
  const body = await parseBody(req).catch(() => null);
  if (!body) return err("Invalid JSON body");
  const { email, password } = body as Record<string, string>;
  if (!email || !password) return err("Email and password are required.");

  ensureSeed();
  const result = verifyLogin(email.trim(), password);
  if (!result.ok) return err(result.error, 401);

  const token = createSession(result.user.id);
  await setSessionCookie(token);
  return json({ user: result.user });
}
