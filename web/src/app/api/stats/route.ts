import { NextResponse } from "next/server";
import { addXp, getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const stats = db.prepare("SELECT * FROM user_stats WHERE id = 1").get();
  return NextResponse.json(stats);
}

export async function POST(req: Request) {
  const body = await req.json();
  if (typeof body.xp === "number" && body.xp > 0) {
    const updated = addXp(body.xp);
    return NextResponse.json(updated);
  }
  const db = getDb();
  if (typeof body.daily_goal === "number") {
    db.prepare("UPDATE user_stats SET daily_goal = ? WHERE id = 1").run(body.daily_goal);
  }
  const stats = db.prepare("SELECT * FROM user_stats WHERE id = 1").get();
  return NextResponse.json(stats);
}
