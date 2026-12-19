import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await req.json();
  const pattern = (body.pattern || "").trim();
  const meaningVi = (body.meaning_vi || "").trim();

  if (!pattern || !meaningVi) {
    return NextResponse.json(
      { error: "Cần nhập cấu trúc ngữ pháp và nghĩa tiếng Việt" },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM grammars WHERE id = ?").get(Number(id));
  if (!existing) {
    return NextResponse.json({ error: "Không tìm thấy ngữ pháp" }, { status: 404 });
  }

  db.prepare(
    `UPDATE grammars
     SET topic_id = ?, level = ?, pattern = ?, meaning_vi = ?, explanation = ?, example_kr = ?, example_vi = ?
     WHERE id = ?`
  ).run(
    body.topic_id ? Number(body.topic_id) : null,
    (body.level || "TOPIK 1 - Sơ cấp 1").trim(),
    pattern,
    meaningVi,
    (body.explanation || "").trim(),
    (body.example_kr || "").trim(),
    (body.example_vi || "").trim(),
    Number(id)
  );

  const updated = db
    .prepare(
      `SELECT g.*, t.title as topic_title, t.icon as topic_icon
       FROM grammars g
       LEFT JOIN topics t ON g.topic_id = t.id
       WHERE g.id = ?`
    )
    .get(Number(id));
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const db = getDb();
  db.prepare("DELETE FROM grammars WHERE id = ?").run(Number(id));
  return NextResponse.json({ ok: true });
}
