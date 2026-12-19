import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_settings WHERE key = 'gemini_api_key'")
    .get() as { value: string } | undefined;
  const envKey = process.env.GEMINI_API_KEY || "";
  const activeKey = row?.value || envKey;

  return NextResponse.json({
    hasGeminiKey: Boolean(activeKey),
    maskedKey: activeKey
      ? `${activeKey.slice(0, 6)}...${activeKey.slice(-4)}`
      : "",
  });
}

export async function POST(req: Request) {
  const body = await req.json();
  const db = getDb();
  const key = typeof body.geminiApiKey === "string" ? body.geminiApiKey.trim() : "";

  if (key) {
    db.prepare(
      "INSERT INTO app_settings (key, value) VALUES ('gemini_api_key', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    ).run(key);
  } else {
    db.prepare("DELETE FROM app_settings WHERE key = 'gemini_api_key'").run();
  }

  return NextResponse.json({ ok: true, hasGeminiKey: Boolean(key || process.env.GEMINI_API_KEY) });
}
