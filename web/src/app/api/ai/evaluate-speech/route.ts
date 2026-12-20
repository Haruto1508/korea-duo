import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { addXp, getDb } from "@/lib/db";
import { evaluateKoreanPronunciation } from "@/lib/korean-eval";

function getGeminiKey(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_settings WHERE key = 'gemini_api_key'")
    .get() as { value: string } | undefined;
  return row?.value || process.env.GEMINI_API_KEY || "";
}

export async function POST(req: Request) {
  const body = await req.json();
  const expectedText = (body.expectedText || "").trim();
  let recognizedText = (body.recognizedText || "").trim();
  const lineId = body.lineId ? Number(body.lineId) : null;
  const dialogueId = body.dialogueId ? Number(body.dialogueId) : null;
  const audioBase64 = typeof body.audioBase64 === "string" ? body.audioBase64 : "";
  const mimeType = typeof body.mimeType === "string" ? body.mimeType : "audio/webm";

  if (!expectedText) {
    return NextResponse.json({ error: "Thiếu câu tiếng Hàn mẫu" }, { status: 400 });
  }

  let aiFeedback = "";
  const apiKey = getGeminiKey();

  // If audio is provided and Gemini key exists, get rich multimodal pronunciation feedback
  if (audioBase64 && apiKey) {
    try {
      const prompt = `Bạn là giáo viên phát âm tiếng Hàn. Học viên đang luyện đọc câu mẫu: "${expectedText}".
Hãy nghe file ghi âm của học viên và trả về JSON (không bọc markdown):
{
  "transcript": "Những gì bạn nghe được bằng chữ Hangul (nếu không nghe rõ để rỗng)",
  "feedback": "Nhận xét ngắn gọn bằng tiếng Việt (1-2 câu): khen điểm tốt và chỉ rõ lỗi nối âm, âm căng hoặc batchim nếu có"
}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType,
                      data: audioBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const parsed = JSON.parse(text);
        if (parsed.transcript && !recognizedText) {
          recognizedText = parsed.transcript;
        }
        if (parsed.feedback) {
          aiFeedback = parsed.feedback;
        }
      }
    } catch {
      // Fallback gracefully to local Hangul Jamo evaluation
    }
  }

  const evaluation = evaluateKoreanPronunciation(expectedText, recognizedText);
  if (aiFeedback) {
    evaluation.feedback = aiFeedback;
  }

  const db = getDb();
  db.prepare(
    "INSERT INTO practice_logs (line_id, dialogue_id, score, recognized_text, feedback) VALUES (?, ?, ?, ?, ?)"
  ).run(lineId, dialogueId, evaluation.score, evaluation.recognizedText, evaluation.feedback);

  const xpEarned = evaluation.score >= 80 ? 15 : evaluation.score >= 50 ? 10 : 5;
  const stats = addXp(xpEarned);

  if (dialogueId && evaluation.score >= 70) {
    const user = await getCurrentUser();
    if (user) {
      db.prepare(
        `INSERT INTO user_dialogue_progress (user_id, dialogue_id, completed_count, updated_at)
         VALUES (?, ?, 1, datetime('now'))
         ON CONFLICT(user_id, dialogue_id)
         DO UPDATE SET completed_count = completed_count + 1, updated_at = datetime('now')`
      ).run(user.id, dialogueId);
    } else {
      db.prepare("UPDATE dialogues SET completed_count = completed_count + 1 WHERE id = ?").run(
        dialogueId
      );
    }
  }

  return NextResponse.json({
    ...evaluation,
    xpEarned,
    stats,
  });
}
