import { clearSessionCookie, destroySession, getTokenFromRequest } from "@/lib/auth";
import { json } from "@/lib/api";

export async function POST() {
  const token = await getTokenFromRequest();
  if (token) destroySession(token);
  await clearSessionCookie();
  return json({ ok: true });
}
