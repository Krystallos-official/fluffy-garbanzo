import { db } from "@/lib/db";
import { json, err, requireUser } from "@/lib/api";

/** GET one exam (with problems) · DELETE own custom exams. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { id } = await params;

  const exam = db
    .prepare(`SELECT * FROM exams WHERE id = ? AND (user_id IS NULL OR user_id = ?)`)
    .get(Number(id), r.user.id) as any;
  if (!exam) return err("Exam not found", 404);

  return json({
    exam: {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      duration_min: exam.duration_min,
      problem_ids: JSON.parse(exam.problem_ids),
      owned: exam.user_id !== null,
    },
  });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireUser(req);
  if ("response" in r) return r.response;
  const { id } = await params;

  const exam = db
    .prepare(`SELECT * FROM exams WHERE id = ? AND user_id = ?`)
    .get(Number(id), r.user.id);
  if (!exam) return err("Exam not found", 404);

  db.prepare(`DELETE FROM exams WHERE id = ?`).run(Number(id));
  return json({ ok: true });
}
