import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

function getGeminiKey(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM app_settings WHERE key = 'gemini_api_key'")
    .get() as { value: string } | undefined;
  return row?.value || process.env.GEMINI_API_KEY || "";
}

function buildFallbackDialogue(prompt: string, level: string) {
  const lower = prompt.toLowerCase();
  if (lower.includes("ăn") || lower.includes("quán") || lower.includes("nhà hàng") || lower.includes("thịt")) {
    return {
      title: "Gọi món tại nhà hàng Hàn Quốc",
      context: `Hội thoại mẫu (${level}) theo yêu cầu: "${prompt}"`,
      lines: [
        { speaker: "Nhân viên", korean_text: "어서 오세요! 몇 분이세요?", romanization: "Eoseo oseyo! Myeot buniseyo?", vietnamese_text: "Xin mời vào! Quý khách đi mấy người ạ?" },
        { speaker: "Bạn", korean_text: "두 명이에요. 자리 있어요?", romanization: "Du myeong-ieyo. Jari isseoyo?", vietnamese_text: "Hai người ạ. Còn bàn trống không?" },
        { speaker: "Nhân viên", korean_text: "네, 이쪽으로 앉으세요. 뭐 드시겠어요?", romanization: "Ne, ijjogeuro anjeuseyo. Mwo deusigesseoyo?", vietnamese_text: "Vâng, mời ngồi lối này ạ. Quý khách muốn dùng gì?" },
        { speaker: "Bạn", korean_text: "삼겹살 2인분하고 콜라 하나 주세요.", romanization: "Samgyeopsal i-inbunhago kolla hana juseyo.", vietnamese_text: "Cho tôi 2 phần thịt ba chỉ nướng và 1 lon coca ạ." },
        { speaker: "Nhân viên", korean_text: "알겠습니다. 조금만 기다려 주세요.", romanization: "Algesseumnida. Jogeumman gidaryeo juseyo.", vietnamese_text: "Tôi hiểu rồi. Xin vui lòng đợi một chút ạ." },
      ],
      vocabularies: [
        { word_kr: "몇 분", meaning_vi: "Mấy người (kính ngữ)", romanization: "myeot bun", example_kr: "몇 분이세요?", example_vi: "Quý khách đi mấy người ạ?" },
        { word_kr: "자리", meaning_vi: "Chỗ ngồi", romanization: "jari", example_kr: "빈 자리 있어요?", example_vi: "Có chỗ trống không?" },
        { word_kr: "삼겹살", meaning_vi: "Thịt ba chỉ nướng", romanization: "samgyeopsal", example_kr: "삼겹살이 맛있어요.", example_vi: "Thịt ba chỉ nướng rất ngon." },
        { word_kr: "기다리다", meaning_vi: "Đợi / Chờ", romanization: "gidarida", example_kr: "잠깐만 기다려 주세요.", example_vi: "Làm ơn đợi một chút nhé." },
      ],
    };
  }

  return {
    title: `Hội thoại: ${prompt.slice(0, 40)}`,
    context: `Hội thoại mẫu (${level}) theo yêu cầu: "${prompt}"`,
    lines: [
      { speaker: "Minho", korean_text: "오늘 시간이 있어요?", romanization: "Oneul sigani isseoyo?", vietnamese_text: "Hôm nay bạn có thời gian không?" },
      { speaker: "Bạn", korean_text: "네, 오후에 시간이 괜찮아요.", romanization: "Ne, ohue sigani gwaenchanayo.", vietnamese_text: "Có, buổi chiều tôi rảnh." },
      { speaker: "Minho", korean_text: "그럼 같이 한국어 연습할까요?", romanization: "Geureom gachi hangugeo yeonseupalkkayo?", vietnamese_text: "Vậy chúng ta cùng luyện nói tiếng Hàn nhé?" },
      { speaker: "Bạn", korean_text: "좋아요! 매일 열심히 공부하고 싶어요.", romanization: "Joayo! Maeil yeolsimhi gongbuhago sipeoyo.", vietnamese_text: "Tuyệt quá! Tôi muốn học chăm chỉ mỗi ngày." },
    ],
    vocabularies: [
      { word_kr: "시간", meaning_vi: "Thời gian", romanization: "sigan", example_kr: "시간이 없어요.", example_vi: "Tôi không có thời gian." },
      { word_kr: "연습하다", meaning_vi: "Luyện tập", romanization: "yeonseupada", example_kr: "말하기를 연습해요.", example_vi: "Tôi luyện tập nói." },
      { word_kr: "열심히", meaning_vi: "Chăm chỉ", romanization: "yeolsimhi", example_kr: "열심히 일해요.", example_vi: "Làm việc chăm chỉ." },
    ],
  };
}

export async function POST(req: Request) {
  const body = await req.json();
  const prompt = (body.prompt || "").trim();
  const level = (body.level || "Sơ cấp 1").trim();

  if (!prompt) {
    return NextResponse.json({ error: "Vui lòng nhập yêu cầu hội thoại" }, { status: 400 });
  }

  const apiKey = getGeminiKey();
  if (!apiKey) {
    return NextResponse.json({
      ...buildFallbackDialogue(prompt, level),
      usedFallback: true,
      notice: "Đang dùng mẫu tạo sẵn (chưa có Gemini API Key). Thêm API Key trong Cài đặt để AI tạo hội thoại không giới hạn theo mọi chủ đề!",
    });
  }

  try {
    const systemInstruction = `Bạn là giáo viên tiếng Hàn chuyên nghiệp. Hãy tạo một đoạn hội thoại tiếng Hàn thực tế theo yêu cầu của học viên bằng tiếng Việt.
Trình độ: ${level}.
Yêu cầu trả về JSON hợp lệ theo đúng cấu trúc sau (không bọc markdown):
{
  "title": "Tiêu đề ngắn gọn bằng tiếng Việt",
  "context": "Mô tả ngắn ngữ cảnh giao tiếp",
  "lines": [
    {
      "speaker": "Tên vai (VD: Nhân viên / Bạn)",
      "korean_text": "Câu tiếng Hàn tự nhiên",
      "romanization": "Phiên âm Latin dễ đọc",
      "vietnamese_text": "Nghĩa tiếng Việt tự nhiên"
    }
  ],
  "vocabularies": [
    {
      "word_kr": "Từ vựng quan trọng trong bài",
      "meaning_vi": "Nghĩa tiếng Việt",
      "romanization": "Phiên âm",
      "example_kr": "Câu ví dụ ngắn",
      "example_vi": "Nghĩa câu ví dụ"
    }
  ]
}
Tạo 6 đến 8 câu hội thoại và 4 đến 6 từ vựng nổi bật.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemInstruction}\n\nYêu cầu của học viên: ${prompt}` }],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Lỗi Gemini API (${res.status}): ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    return NextResponse.json({
      ...parsed,
      usedFallback: false,
    });
  } catch (err) {
    return NextResponse.json(
      { error: `Không thể xử lý phản hồi AI: ${err instanceof Error ? err.message : "Unknown error"}` },
      { status: 500 }
    );
  }
}
