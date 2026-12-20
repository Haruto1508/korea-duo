import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addXp, getDb } from "@/lib/db";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await req.json();
  const db = getDb();
  const user = await getCurrentUser();

  const existing = db.prepare("SELECT * FROM vocabularies WHERE id = ?").get(Number(id)) as
    | { mastery_level: number; correct_count: number; wrong_count: number }
    | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy từ vựng" }, { status: 404 });
  }

  if (typeof body.isCorrect === "boolean") {
    if (user) {
      const userProg = db
        .prepare("SELECT mastery_level, correct_count, wrong_count FROM user_vocab_progress WHERE user_id = ? AND vocab_id = ?")
        .get(user.id, Number(id)) as
        | { mastery_level: number; correct_count: number; wrong_count: number }
        | undefined;
      const curMastery = userProg?.mastery_level ?? 0;
      const newMastery = body.isCorrect ? Math.min(5, curMastery + 1) : Math.max(0, curMastery - 1);
      const nextCorrect = (userProg?.correct_count ?? 0) + (body.isCorrect ? 1 : 0);
      const nextWrong = (userProg?.wrong_count ?? 0) + (body.isCorrect ? 0 : 1);

      db.prepare(
        `INSERT INTO user_vocab_progress (user_id, vocab_id, mastery_level, correct_count, wrong_count, updated_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(user_id, vocab_id)
         DO UPDATE SET mastery_level = excluded.mastery_level, correct_count = excluded.correct_count, wrong_count = excluded.wrong_count, updated_at = datetime('now')`
      ).run(user.id, Number(id), newMastery, nextCorrect, nextWrong);

      return NextResponse.json({
        ...existing,
        mastery_level: newMastery,
        correct_count: nextCorrect,
        wrong_count: nextWrong,
      });
    }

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
