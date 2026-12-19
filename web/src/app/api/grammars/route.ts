import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const level = searchParams.get("level");
  const topicId = searchParams.get("topicId");
  const db = getDb();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (level && level !== "all") {
    conditions.push("g.level = ?");
    params.push(level);
  }
  if (topicId && topicId !== "all") {
    conditions.push("g.topic_id = ?");
    params.push(Number(topicId));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT g.*, t.title as topic_title, t.icon as topic_icon
       FROM grammars g
       LEFT JOIN topics t ON g.topic_id = t.id
       ${whereClause}
       ORDER BY g.id ASC`
    )
    .all(...params);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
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
  const res = db
    .prepare(
      "INSERT INTO grammars (topic_id, level, pattern, meaning_vi, explanation, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(
      body.topic_id ? Number(body.topic_id) : null,
      (body.level || "TOPIK 1 - Sơ cấp 1").trim(),
      pattern,
      meaningVi,
      (body.explanation || "").trim(),
      (body.example_kr || "").trim(),
      (body.example_vi || "").trim()
    );

  const row = db.prepare("SELECT * FROM grammars WHERE id = ?").get(res.lastInsertRowid);
  return NextResponse.json(row, { status: 201 });
}
