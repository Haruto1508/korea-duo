import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

interface LineInput {
  speaker?: string;
  korean_text: string;
  romanization?: string;
  vietnamese_text?: string;
}

export async function POST(req: Request) {
  const body = await req.json();
  const topicId = Number(body.topic_id);
  const title = (body.title || "").trim();
  const lines: LineInput[] = Array.isArray(body.lines) ? body.lines : [];

  if (!topicId || !title || lines.length === 0) {
    return NextResponse.json(
      { error: "Thiếu chủ đề, tiêu đề hoặc các câu hội thoại" },
      { status: 400 }
    );
  }

  const db = getDb();
  const dRes = db
    .prepare(
      "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, ?)"
    )
    .run(topicId, title, (body.context || "").trim(), body.is_ai_generated ? 1 : 0);

  const dialogueId = Number(dRes.lastInsertRowid);
  const insertLine = db.prepare(
    "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
  );

  lines.forEach((line, index) => {
    if (line.korean_text?.trim()) {
      insertLine.run(
        dialogueId,
        index + 1,
        (line.speaker || (index % 2 === 0 ? "A" : "B")).trim(),
        line.korean_text.trim(),
        (line.romanization || "").trim(),
        (line.vietnamese_text || "").trim()
      );
    }
  });

  const dialogue = db.prepare("SELECT * FROM dialogues WHERE id = ?").get(dialogueId);
  const savedLines = db
    .prepare("SELECT * FROM dialogue_lines WHERE dialogue_id = ? ORDER BY order_index ASC")
    .all(dialogueId);

  return NextResponse.json({ ...dialogue, lines: savedLines }, { status: 201 });
}

export async function PATCH(req: Request) {
  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  const user = await getCurrentUser();
  const existing = db.prepare("SELECT * FROM dialogues WHERE id = ?").get(id) as
    | { completed_count: number }
    | undefined;
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (user) {
    const userProg = db
      .prepare("SELECT completed_count FROM user_dialogue_progress WHERE user_id = ? AND dialogue_id = ?")
      .get(user.id, id) as { completed_count: number } | undefined;
    const currentCount = userProg?.completed_count ?? 0;
    const nextCount = body.action === "toggle" ? (currentCount > 0 ? 0 : 1) : currentCount + 1;

    db.prepare(
      `INSERT INTO user_dialogue_progress (user_id, dialogue_id, completed_count, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, dialogue_id)
       DO UPDATE SET completed_count = excluded.completed_count, updated_at = datetime('now')`
    ).run(user.id, id, nextCount);

    return NextResponse.json({ ...existing, completed_count: nextCount });
  }

  if (body.action === "toggle") {
    const nextCount = existing.completed_count > 0 ? 0 : 1;
    db.prepare("UPDATE dialogues SET completed_count = ? WHERE id = ?").run(nextCount, id);
  } else {
    db.prepare("UPDATE dialogues SET completed_count = completed_count + 1 WHERE id = ?").run(id);
  }

  const updated = db.prepare("SELECT * FROM dialogues WHERE id = ?").get(id);
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  db.prepare("DELETE FROM dialogues WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
