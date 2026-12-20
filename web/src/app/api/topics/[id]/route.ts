import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  const user = await getCurrentUser();
  const topic = db.prepare("SELECT * FROM topics WHERE id = ?").get(Number(id));
  if (!topic) {
    return NextResponse.json({ error: "Không tìm thấy chủ đề" }, { status: 404 });
  }

  const dialogues = (
    user
      ? db
          .prepare(
            `SELECT d.*, COALESCE(udp.completed_count, 0) as completed_count
             FROM dialogues d
             LEFT JOIN user_dialogue_progress udp ON udp.dialogue_id = d.id AND udp.user_id = ?
             WHERE d.topic_id = ?
             ORDER BY d.id DESC`
          )
          .all(user.id, Number(id))
      : db.prepare("SELECT * FROM dialogues WHERE topic_id = ? ORDER BY id DESC").all(Number(id))
  ) as Array<{ id: number }>;

  const dialoguesWithLines = dialogues.map((d) => {
    const lines = db
      .prepare("SELECT * FROM dialogue_lines WHERE dialogue_id = ? ORDER BY order_index ASC, id ASC")
      .all(d.id);
    return { ...d, lines };
  });

  const vocabularies = user
    ? db
        .prepare(
          `SELECT v.*,
            COALESCE(uvp.mastery_level, 0) as mastery_level,
            COALESCE(uvp.correct_count, 0) as correct_count,
            COALESCE(uvp.wrong_count, 0) as wrong_count
           FROM vocabularies v
           LEFT JOIN user_vocab_progress uvp ON uvp.vocab_id = v.id AND uvp.user_id = ?
           WHERE v.topic_id = ?
           ORDER BY v.id DESC`
        )
        .all(user.id, Number(id))
    : db.prepare("SELECT * FROM vocabularies WHERE topic_id = ? ORDER BY id DESC").all(Number(id));

  const grammars = db
    .prepare("SELECT * FROM grammars WHERE topic_id = ? ORDER BY id ASC")
    .all(Number(id));

  return NextResponse.json({
    topic,
    dialogues: dialoguesWithLines,
    vocabularies,
    grammars,
  });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM topics WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
