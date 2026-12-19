"use client";

import { useState } from "react";
import { BookmarkPlus, Check, Send, Sparkles, Volume2 } from "lucide-react";
import DuoSelect from "@/components/DuoSelect";
import { useFeedback } from "@/components/FeedbackProvider";
import { speakKorean } from "@/lib/speech-client";
import { DialogueLine, Topic } from "@/types/app";

interface GeneratedVocab {
  word_kr: string;
  meaning_vi: string;
  romanization: string;
  example_kr: string;
  example_vi: string;
}

interface GeneratedResult {
  title: string;
  context: string;
  lines: DialogueLine[];
  vocabularies: GeneratedVocab[];
  usedFallback?: boolean;
  notice?: string;
}

interface Props {
  topics: Topic[];
  onSavedToTopic: () => void;
}

const SAMPLE_PROMPTS = [
  "Gọi món ở quán thịt nướng Hàn Quốc với nhân viên",
  "Hỏi đường đi đến ga tàu điện ngầm Hongdae",
  "Trò chuyện làm quen với đồng nghiệp mới người Hàn",
  "Mặc cả và hỏi size áo ở chợ Myeongdong",
];

export default function AiChatView({ topics, onSavedToTopic }: Props) {
  const { notify } = useFeedback();
  const [prompt, setPrompt] = useState("");
  const [level, setLevel] = useState("Sơ cấp 1");
  const [targetTopicId, setTargetTopicId] = useState<number>(topics[0]?.id || 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [savedDialogue, setSavedDialogue] = useState(false);
  const [savedVocabs, setSavedVocabs] = useState(false);

  async function handleGenerate(customPrompt?: string) {
    const q = (customPrompt ?? prompt).trim();
    if (!q) return;
    if (customPrompt) setPrompt(customPrompt);

    setLoading(true);
    setError("");
    setSavedDialogue(false);
    setSavedVocabs(false);

    try {
      const res = await fetch("/api/ai/generate-dialogue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, level }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Không thể tạo hội thoại";
        setError(msg);
        notify({ type: "error", title: "Lỗi tạo hội thoại AI", message: msg });
      } else {
        setResult(data);
      }
    } catch {
      setError("Lỗi kết nối khi gọi AI.");
      notify({ type: "error", title: "Lỗi kết nối", message: "Không thể kết nối đến máy chủ AI." });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveDialogue() {
    if (!result) return;
    const topicId = targetTopicId || topics[0]?.id;
    if (!topicId) return;

    try {
      const res = await fetch("/api/dialogues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: topicId,
          title: result.title,
          context: result.context,
          is_ai_generated: true,
          lines: result.lines,
        }),
      });
      if (!res.ok) throw new Error("Không thể lưu hội thoại");
      setSavedDialogue(true);
      onSavedToTopic();
      notify({ type: "success", title: "Đã lưu hội thoại vào chủ đề" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi lưu hội thoại", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleSaveVocabs() {
    if (!result?.vocabularies?.length) return;
    const topicId = targetTopicId || topics[0]?.id;

    try {
      const res = await fetch("/api/vocabularies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: result.vocabularies.map((v) => ({
            ...v,
            topic_id: topicId,
          })),
        }),
      });
      if (!res.ok) throw new Error("Không thể lưu từ vựng");
      setSavedVocabs(true);
      onSavedToTopic();
      notify({ type: "success", title: "Đã lưu toàn bộ từ vựng gợi ý" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi lưu từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#3c3c3c]">Chat AI tạo hội thoại mẫu</h1>
        <p className="text-sm font-semibold text-[#777]">
          Nhập tình huống bạn muốn học, hệ thống sẽ tạo hội thoại kèm phiên âm, nghĩa Việt và từ vựng mới.
        </p>
      </div>

      {/* Chat Prompt Box */}
      <div className="duo-card p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sp) => (
            <button
              key={sp}
              onClick={() => handleGenerate(sp)}
              className="rounded-full border-2 border-[#e5e5e5] bg-[#f7f7f7] px-3 py-1 text-xs font-bold text-[#4b4b4b] hover:border-[#ce82ff] hover:bg-[#f3e5ff]"
            >
              ✨ {sp}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            placeholder="VD: Tạo hội thoại đi khám bác sĩ khi bị cảm, trình độ sơ cấp..."
            className="flex-1 rounded-2xl border-2 border-[#e5e5e5] px-4 py-3 text-sm font-bold outline-none focus:border-[#ce82ff]"
          />
          <DuoSelect
            value={level}
            onChange={setLevel}
            accent="purple"
            className="w-full sm:w-44"
            options={[
              { value: "Sơ cấp 1", label: "Sơ cấp 1" },
              { value: "Sơ cấp 2", label: "Sơ cấp 2" },
              { value: "Trung cấp", label: "Trung cấp" },
            ]}
          />
          <button
            onClick={() => handleGenerate()}
            disabled={loading || !prompt.trim()}
            className="duo-btn-purple flex items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-black disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading ? "Đang tạo..." : "Tạo hội thoại"}
          </button>
        </div>

        {error && <p className="mt-3 text-sm font-bold text-[#ea2b2b]">{error}</p>}
      </div>

      {/* Generated Preview */}
      {result && (
        <div className="space-y-5">
          {result.notice && (
            <div className="rounded-2xl border-2 border-[#ffc800] bg-[#fff9db] px-4 py-3 text-xs font-bold text-[#946c00]">
              💡 {result.notice}
            </div>
          )}

          <div className="duo-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#f0f0f0] pb-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f3e5ff] px-3 py-0.5 text-xs font-black text-[#9b51e0]">
                  <Sparkles className="h-3.5 w-3.5" /> Hội thoại mẫu
                </span>
                <h2 className="mt-1 text-xl font-black text-[#3c3c3c]">{result.title}</h2>
                <p className="text-xs font-semibold text-[#777]">{result.context}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <DuoSelect
                  value={String(targetTopicId)}
                  onChange={(val) => setTargetTopicId(Number(val))}
                  size="sm"
                  accent="green"
                  className="w-64"
                  options={topics.map((t) => ({
                    value: String(t.id),
                    label: `${t.icon} ${t.title}`,
                  }))}
                />
                <button
                  onClick={handleSaveDialogue}
                  disabled={savedDialogue}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black ${
                    savedDialogue ? "bg-[#d7ffb8] text-[#46a302]" : "duo-btn-green"
                  }`}
                >
                  {savedDialogue ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                  {savedDialogue ? "Đã lưu hội thoại" : "Lưu hội thoại"}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {result.lines.map((line, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#f0f0f0] bg-[#fafafa] p-3.5"
                >
                  <div>
                    <span className="mr-2 text-xs font-black text-[#1cb0f6]">{line.speaker}:</span>
                    <span className="text-base font-black text-[#3c3c3c]">{line.korean_text}</span>
                    {line.romanization && (
                      <p className="text-xs font-bold text-[#1cb0f6]">{line.romanization}</p>
                    )}
                    <p className="text-xs font-semibold text-[#777]">{line.vietnamese_text}</p>
                  </div>
                  <button
                    onClick={() => speakKorean(line.korean_text)}
                    className="duo-btn-blue shrink-0 rounded-xl p-2.5"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested Vocabularies */}
          {result.vocabularies?.length > 0 && (
            <div className="duo-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-black text-[#3c3c3c]">Từ vựng gợi ý từ bài</h3>
                <button
                  onClick={handleSaveVocabs}
                  disabled={savedVocabs}
                  className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black ${
                    savedVocabs ? "bg-[#d7ffb8] text-[#46a302]" : "duo-btn-blue"
                  }`}
                >
                  {savedVocabs ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
                  {savedVocabs ? "Đã lưu tất cả từ vựng" : "Lưu tất cả vào kho từ vựng"}
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.vocabularies.map((v, i) => (
                  <div key={i} className="rounded-2xl border-2 border-[#e5e5e5] p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-black text-[#3c3c3c]">{v.word_kr}</span>
                      <button
                        onClick={() => speakKorean(v.word_kr)}
                        className="rounded-lg p-1 text-[#1cb0f6] hover:bg-[#ddf4ff]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-[#1cb0f6]">{v.romanization}</p>
                    <p className="mt-0.5 text-sm font-bold text-[#4b4b4b]">{v.meaning_vi}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
