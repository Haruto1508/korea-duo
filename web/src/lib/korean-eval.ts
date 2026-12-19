export interface WordEval {
  expected: string;
  matched: boolean;
  similarity: number;
}

export interface PronunciationResult {
  score: number;
  expectedText: string;
  recognizedText: string;
  words: WordEval[];
  feedback: string;
}

const CHOSEONG = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];
const JUNGSEONG = [
  "ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ",
  "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ",
];
const JONGSEONG = [
  "", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ",
  "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ",
  "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];

export function decomposeHangul(text: string): string {
  let result = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cho = Math.floor(offset / (21 * 28));
      const jung = Math.floor((offset % (21 * 28)) / 28);
      const jong = offset % 28;
      result += CHOSEONG[cho] + JUNGSEONG[jung] + JONGSEONG[jong];
    } else if (/[\u3131-\u318e\w]/.test(ch)) {
      result += ch;
    }
  }
  return result;
}

function normalizeKorean(text: string): string {
  return text
    .replace(/[.,!?~"'()\[\]{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function stringSimilarity(a: string, b: string): number {
  const ja = decomposeHangul(normalizeKorean(a));
  const jb = decomposeHangul(normalizeKorean(b));
  if (!ja && !jb) return 1;
  if (!ja || !jb) return 0;
  const dist = levenshtein(ja, jb);
  return Math.max(0, 1 - dist / Math.max(ja.length, jb.length));
}

export function evaluateKoreanPronunciation(
  expectedText: string,
  recognizedText: string
): PronunciationResult {
  const cleanExpected = normalizeKorean(expectedText);
  const cleanRecognized = normalizeKorean(recognizedText);

  if (!cleanRecognized) {
    return {
      score: 0,
      expectedText,
      recognizedText: "",
      words: cleanExpected.split(" ").map((w) => ({
        expected: w,
        matched: false,
        similarity: 0,
      })),
      feedback: "Chưa nhận diện được giọng nói. Hãy thử nói to, rõ và gần micro hơn nhé!",
    };
  }

  const expectedWords = cleanExpected.split(" ").filter(Boolean);
  const recognizedWords = cleanRecognized.split(" ").filter(Boolean);

  const words: WordEval[] = expectedWords.map((ew, idx) => {
    // Check best match among nearby words in recognizedText
    let bestSim = 0;
    for (let j = Math.max(0, idx - 1); j <= Math.min(recognizedWords.length - 1, idx + 1); j++) {
      bestSim = Math.max(bestSim, stringSimilarity(ew, recognizedWords[j]));
    }
    // Also check overall substring inclusion
    if (cleanRecognized.replace(/\s+/g, "").includes(ew)) {
      bestSim = 1;
    }
    return {
      expected: ew,
      matched: bestSim >= 0.72,
      similarity: Math.round(bestSim * 100),
    };
  });

  const overallSim = stringSimilarity(
    cleanExpected.replace(/\s+/g, ""),
    cleanRecognized.replace(/\s+/g, "")
  );
  const wordAvg =
    words.length > 0 ? words.reduce((acc, w) => acc + w.similarity, 0) / words.length / 100 : 0;
  const score = Math.round((overallSim * 0.65 + wordAvg * 0.35) * 100);

  let feedback = "";
  if (score >= 90) {
    feedback = "Tuyệt vời! Phát âm rất chuẩn và tự nhiên.";
  } else if (score >= 75) {
    const missed = words.filter((w) => !w.matched).map((w) => w.expected);
    feedback =
      missed.length > 0
        ? `Khá tốt! Hãy chú ý phát âm rõ hơn các từ: ${missed.join(", ")}.`
        : "Khá tốt! Ngữ điệu và âm tiết tương đối chính xác.";
  } else if (score >= 50) {
    const missed = words.filter((w) => !w.matched).map((w) => w.expected);
    feedback = `Cần luyện thêm. Chú ý phụ âm cuối (batchim) và đọc chậm lại ở: ${missed.join(", ")}.`;
  } else {
    feedback = "Hãy nghe lại mẫu với tốc độ 0.75x rồi đọc theo từng cụm từ nhé!";
  }

  return {
    score,
    expectedText,
    recognizedText,
    words,
    feedback,
  };
}
