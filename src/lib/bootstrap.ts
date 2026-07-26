import { ensureSeed } from "./seed";

let seeded = false;
/** Run once per server process: migrations already ran in db.ts; seed demo data. */
export function bootstrap() {
  if (seeded) return;
  try {
    ensureSeed();
  } catch (e) {
    console.error("seed failed", e);
  }
  seeded = true;
}
