import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  const topic = db.prepare("SELECT * FROM topics WHERE id = ?").get(Number(id));
  if (!topic) {
    return NextResponse.json({ error: "Không tìm thấy chủ đề" }, { status: 404 });
  }

  const dialogues = db
    .prepare("SELECT * FROM dialogues WHERE topic_id = ? ORDER BY id DESC")
    .all(Number(id)) as Array<{ id: number }>;

  const dialoguesWithLines = dialogues.map((d) => {
    const lines = db
      .prepare("SELECT * FROM dialogue_lines WHERE dialogue_id = ? ORDER BY order_index ASC, id ASC")
      .all(d.id);
    return { ...d, lines };
  });

  const vocabularies = db
    .prepare("SELECT * FROM vocabularies WHERE topic_id = ? ORDER BY id DESC")
    .all(Number(id));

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
