"use client";

import { useEffect, useState } from "react";
import { Plus, Star, Trash2, Volume2, X } from "lucide-react";
import DuoSelect from "@/components/DuoSelect";
import { useFeedback } from "@/components/FeedbackProvider";
import { speakKorean } from "@/lib/speech-client";
import { Topic, Vocabulary } from "@/types/app";

interface Props {
  topics: Topic[];
  onGoQuiz: (topicId: string) => void;
}

export default function VocabBankView({ topics, onGoQuiz }: Props) {
  const { notify, confirmAction } = useFeedback();
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const [wordKr, setWordKr] = useState("");
  const [meaningVi, setMeaningVi] = useState("");
  const [romanization, setRomanization] = useState("");
  const [exampleKr, setExampleKr] = useState("");
  const [topicId, setTopicId] = useState<string>(topics[0]?.id ? String(topics[0].id) : "");

  function fetchVocabs(tId: string) {
    setLoading(true);
    fetch(`/api/vocabularies?topicId=${tId}`)
      .then((r) => r.json())
      .then((data) => setVocabs(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchVocabs(selectedTopic);
  }, [selectedTopic]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!wordKr.trim() || !meaningVi.trim()) return;
    try {
      const res = await fetch("/api/vocabularies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: topicId ? Number(topicId) : null,
          word_kr: wordKr,
          meaning_vi: meaningVi,
          romanization,
          example_kr: exampleKr,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể thêm từ vựng");
      setWordKr("");
      setMeaningVi("");
      setRomanization("");
      setExampleKr("");
      setShowAdd(false);
      fetchVocabs(selectedTopic);
      notify({ type: "success", title: "Đã lưu từ vựng mới" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi lưu từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleDelete(id: number) {
    const ok = await confirmAction({
      title: "Xóa từ vựng?",
      message: "Bạn có chắc muốn xóa từ vựng này khỏi kho không?",
      confirmLabel: "Xóa",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/vocabularies/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa từ vựng");
      setVocabs((prev) => prev.filter((v) => v.id !== id));
      notify({ type: "success", title: "Đã xóa từ vựng" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3c3c3c]">Kho từ vựng theo chủ đề</h1>
          <p className="text-sm font-semibold text-[#777]">
            Lưu từ mới từ hội thoại hoặc tự thêm để ôn tập bằng Quiz
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onGoQuiz(selectedTopic)}
            className="duo-btn-blue rounded-2xl px-4 py-2.5 text-sm font-black"
          >
            🎯 Làm Quiz ngay
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="duo-btn-green flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-black"
          >
            <Plus className="h-4 w-4" />
            Thêm từ vựng
          </button>
        </div>
      </div>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedTopic("all")}
          className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
            selectedTopic === "all"
              ? "border-[#1cb0f6] bg-[#ddf4ff] text-[#1899d6]"
              : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
          }`}
        >
          Tất cả ({vocabs.length})
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            onClick={() => setSelectedTopic(String(t.id))}
            className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
              selectedTopic === String(t.id)
                ? "border-[#1cb0f6] bg-[#ddf4ff] text-[#1899d6]"
                : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
            }`}
          >
            {t.icon} {t.title}
          </button>
        ))}
      </div>

      {/* Vocab Grid */}
      {loading ? (
        <div className="duo-card p-8 text-center font-bold text-[#777]">Đang tải từ vựng...</div>
      ) : vocabs.length === 0 ? (
        <div className="duo-card p-10 text-center">
          <p className="text-lg font-black text-[#4b4b4b]">Chưa có từ vựng nào</p>
          <p className="mt-1 text-sm font-semibold text-[#777]">
            Hãy bấm &ldquo;Thêm từ vựng&rdquo; hoặc lưu từ phần Chat AI!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vocabs.map((v) => (
            <div key={v.id} className="duo-card flex flex-col justify-between p-4">
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xl font-black text-[#3c3c3c]">{v.word_kr}</span>
                    {v.romanization && (
                      <p className="text-xs font-bold text-[#1cb0f6]">{v.romanization}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => speakKorean(v.word_kr)}
                      className="rounded-xl bg-[#ddf4ff] p-2 text-[#1899d6] hover:bg-[#c5ebff]"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => speakKorean(v.word_kr, 0.65)}
                      className="rounded-xl bg-[#fff4e0] px-2 py-1.5 text-xs font-black text-[#cc7800] hover:bg-[#ffe8bd]"
                      title="Đọc chậm"
                    >
                      🐢
                    </button>
                    <button
                      onClick={() => handleDelete(v.id)}
                      className="rounded-xl p-2 text-[#aaa] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="text-base font-extrabold text-[#4b4b4b]">{v.meaning_vi}</p>
                {v.example_kr && (
                  <div className="mt-2 rounded-xl bg-[#f7f7f7] p-2.5 text-xs">
                    <p className="font-bold text-[#3c3c3c]">{v.example_kr}</p>
                    {v.example_vi && <p className="text-[#777]">{v.example_vi}</p>}
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#f0f0f0] pt-2.5">
                <span className="text-[11px] font-bold text-[#777]">
                  {v.topic_icon || "📌"} {v.topic_title || "Chung"}
                </span>
                <div className="flex items-center gap-0.5" title="Mức độ ghi nhớ">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${
                        star <= v.mastery_level
                          ? "fill-[#ffc800] text-[#ffc800]"
                          : "text-[#e5e5e5]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Vocab Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black">Thêm từ vựng mới</h3>
              <button onClick={() => setShowAdd(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <DuoSelect
                value={topicId}
                onChange={setTopicId}
                accent="green"
                options={[
                  { value: "", label: "📌 Không gắn chủ đề" },
                  ...topics.map((t) => ({
                    value: String(t.id),
                    label: `${t.icon} ${t.title}`,
                  })),
                ]}
              />
              <input
                required
                value={wordKr}
                onChange={(e) => setWordKr(e.target.value)}
                placeholder="Từ tiếng Hàn (VD: 감사하다)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#58cc02]"
              />
              <input
                required
                value={meaningVi}
                onChange={(e) => setMeaningVi(e.target.value)}
                placeholder="Nghĩa tiếng Việt (VD: Cảm ơn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#58cc02]"
              />
              <input
                value={romanization}
                onChange={(e) => setRomanization(e.target.value)}
                placeholder="Phiên âm (VD: gamsahada)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#58cc02]"
              />
              <input
                value={exampleKr}
                onChange={(e) => setExampleKr(e.target.value)}
                placeholder="Câu ví dụ tiếng Hàn (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#58cc02]"
              />
              <button
                type="submit"
                className="duo-btn-green w-full rounded-2xl py-3 text-sm font-black"
              >
                Lưu từ vựng
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
