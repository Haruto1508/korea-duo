import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const topicId = searchParams.get("topicId");
  const level = searchParams.get("level");
  const db = getDb();
  const user = await getCurrentUser();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (topicId && topicId !== "all") {
    conditions.push("v.topic_id = ?");
    params.push(Number(topicId));
  }
  if (level && level !== "all") {
    conditions.push("v.level = ?");
    params.push(level);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = user
    ? db
        .prepare(
          `SELECT v.*, t.title as topic_title, t.icon as topic_icon,
            COALESCE(uvp.mastery_level, 0) as mastery_level,
            COALESCE(uvp.correct_count, 0) as correct_count,
            COALESCE(uvp.wrong_count, 0) as wrong_count
           FROM vocabularies v
           LEFT JOIN topics t ON v.topic_id = t.id
           LEFT JOIN user_vocab_progress uvp ON uvp.vocab_id = v.id AND uvp.user_id = ?
           ${whereClause}
           ORDER BY v.id DESC`
        )
        .all(user.id, ...params)
    : db
        .prepare(
          `SELECT v.*, t.title as topic_title, t.icon as topic_icon
           FROM vocabularies v
           LEFT JOIN topics t ON v.topic_id = t.id
           ${whereClause}
           ORDER BY v.id DESC`
        )
        .all(...params);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json();
  const db = getDb();

  const items = Array.isArray(body.items) ? body.items : [body];
  const insert = db.prepare(
    "INSERT INTO vocabularies (topic_id, level, word_kr, meaning_vi, romanization, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );

  const created: unknown[] = [];
  for (const item of items) {
    const wordKr = (item.word_kr || "").trim();
    const meaningVi = (item.meaning_vi || "").trim();
    if (!wordKr || !meaningVi) continue;

    const topicId = item.topic_id ? Number(item.topic_id) : null;
    const level = (item.level || "TOPIK 1 - Sơ cấp 1").trim();
    const res = insert.run(
      topicId,
      level,
      wordKr,
      meaningVi,
      (item.romanization || "").trim(),
      (item.example_kr || "").trim(),
      (item.example_vi || "").trim()
    );
    const row = db.prepare("SELECT * FROM vocabularies WHERE id = ?").get(res.lastInsertRowid);
    created.push(row);
  }

  if (created.length === 0) {
    return NextResponse.json({ error: "Cần nhập từ tiếng Hàn và nghĩa tiếng Việt" }, { status: 400 });
  }

  return NextResponse.json(Array.isArray(body.items) ? created : created[0], { status: 201 });
}
