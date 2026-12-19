import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const level = searchParams.get("level");
  const db = getDb();

  const whereClause = level && level !== "all" ? "WHERE t.level = ?" : "";
  const params = level && level !== "all" ? [level] : [];

  const topics = db
    .prepare(
      `SELECT t.*,
        (SELECT COUNT(*) FROM dialogues d WHERE d.topic_id = t.id) as dialogue_count,
        (SELECT COUNT(*) FROM vocabularies v WHERE v.topic_id = t.id) as vocab_count,
        (SELECT COUNT(*) FROM dialogues d WHERE d.topic_id = t.id AND d.completed_count > 0) as completed_count
       FROM topics t
       ${whereClause}
       ORDER BY t.order_index ASC, t.id ASC`
    )
    .all(...params);

  return NextResponse.json(topics);
}

export async function POST(req: Request) {
  const body = await req.json();
  const title = (body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "Tên chủ đề không được để trống" }, { status: 400 });
  }

  const db = getDb();
  const maxOrder = db.prepare("SELECT COALESCE(MAX(order_index), 0) as m FROM topics").get() as {
    m: number;
  };

  const result = db
    .prepare(
      "INSERT INTO topics (title, description, icon, color, level, order_index) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(
      title,
      (body.description || "").trim(),
      body.icon || "🗣️",
      body.color || "green",
      body.level || "Sơ cấp 1",
      maxOrder.m + 1
    );

  const topic = db.prepare("SELECT * FROM topics WHERE id = ?").get(result.lastInsertRowid);
  return NextResponse.json(topic, { status: 201 });
}
