import { NextResponse } from "next/server";
import { createSession, hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const username = (body.username || "").trim().toLowerCase();
  const password = body.password || "";
  const displayName = (body.displayName || "").trim() || username;

  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    return NextResponse.json(
      { error: "Tên đăng nhập phải dài 3-24 ký tự (chỉ gồm chữ thường, số hoặc _)" },
      { status: 400 }
    );
  }
  if (typeof password !== "string" || password.length < 4) {
    return NextResponse.json(
      { error: "Mật khẩu phải có ít nhất 4 ký tự" },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (existing) {
    return NextResponse.json({ error: "Tên đăng nhập đã tồn tại" }, { status: 409 });
  }

  const passwordHash = hashPassword(password);
  const res = db
    .prepare("INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)")
    .run(username, passwordHash, displayName);
  const userId = Number(res.lastInsertRowid);

  const token = createSession(userId);
  const response = NextResponse.json(
    { user: { id: userId, username, display_name: displayName } },
    { status: 201 }
  );
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
