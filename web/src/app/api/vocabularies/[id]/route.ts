import { NextResponse } from "next/server";
import { addXp, getDb } from "@/lib/db";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();

  const existing = db.prepare("SELECT * FROM vocabularies WHERE id = ?").get(Number(id)) as
    | { mastery_level: number; correct_count: number; wrong_count: number }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy từ vựng" }, { status: 404 });
  }

  if (typeof body.isCorrect === "boolean") {
    const newMastery = body.isCorrect
      ? Math.min(5, existing.mastery_level + 1)
      : Math.max(0, existing.mastery_level - 1);
    db.prepare(
      "UPDATE vocabularies SET mastery_level = ?, correct_count = correct_count + ?, wrong_count = wrong_count + ? WHERE id = ?"
    ).run(newMastery, body.isCorrect ? 1 : 0, body.isCorrect ? 0 : 1, Number(id));

    if (body.isCorrect) {
      addXp(5);
    }
  }

  const updated = db.prepare("SELECT * FROM vocabularies WHERE id = ?").get(Number(id));
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM vocabularies WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
