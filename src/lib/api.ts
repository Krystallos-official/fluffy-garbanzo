import { NextResponse } from "next/server";
import { getUserFromRequest, type User } from "./auth";
import { bootstrap } from "./bootstrap";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Resolve the authenticated user for a route handler.
 * Returns the user or immediately-usable error Response.
 */
export async function requireUser(req: Request): Promise<{ user: User } | { response: NextResponse }> {
  bootstrap();
  const user = await getUserFromRequest(req);
  if (!user) return { response: err("Not authenticated", 401) };
  return { user };
}

export function parseBody<T = any>(req: Request): Promise<T> {
  return req.json() as Promise<T>;
}
