import { getSessionUser } from "@/lib/auth";
import { bootstrap } from "@/lib/bootstrap";
import { json, err } from "@/lib/api";

export async function GET() {
  bootstrap();
  const user = await getSessionUser();
  if (!user) return err("Not authenticated", 401);
  return json({ user });
}
