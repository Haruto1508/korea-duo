import { NextResponse } from "next/server";
import { createSession, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json();
  const username = (body.username || "").trim().toLowerCase();
  const password = body.password || "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "Vui lòng nhập tên đăng nhập và mật khẩu" },
      { status: 400 }
    );
  }

  const db = getDb();
  const user = db
    .prepare("SELECT id, username, password_hash, display_name FROM users WHERE username = ?")
    .get(username) as
    | { id: number; username: string; password_hash: string; display_name: string }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json(
      { error: "Sai tên đăng nhập hoặc mật khẩu" },
      { status: 401 }
    );
  }

  const token = createSession(user.id);
  const response = NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name || user.username,
    },
  });
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return response;
}
