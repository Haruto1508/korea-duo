"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookOpenText,
  CheckCircle2,
  GraduationCap,
  Mic,
  Pencil,
  Plus,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import DuoSelect from "@/components/DuoSelect";
import { useFeedback } from "@/components/FeedbackProvider";
import { speakKorean } from "@/lib/speech-client";
import {
  Dialogue,
  Grammar,
  TOPIK_LEVELS,
  Topic,
  Vocabulary,
} from "@/types/app";

interface Props {
  onStartSpeaking: (dialogue: Dialogue) => void;
}

type SubTab = "dialogues" | "vocab" | "grammar";

const LEVEL_META: Record<string, { badge: string; desc: string; color: string }> = {
  "TOPIK 1 - Sơ cấp 1": {
    badge: "Cấp 1",
    desc: "Giao tiếp sinh hoạt hàng ngày, chào hỏi, mua sắm & ngữ pháp nền tảng.",
    color: "border-[#58cc02] bg-[#d7ffb8]/50 text-[#46a302]",
  },
  "TOPIK 1 - Sơ cấp 2": {
    badge: "Cấp 2",
    desc: "Hỏi đường, đặt lịch hẹn, diễn đạt lý do và hội thoại mở rộng.",
    color: "border-[#1cb0f6] bg-[#ddf4ff]/60 text-[#1899d6]",
  },
  "TOPIK 2 - Trung cấp": {
    badge: "Cấp 3-4",
    desc: "Giao tiếp công sở, trình bày quan điểm và tình huống đời sống phức tạp.",
    color: "border-[#ce82ff] bg-[#f3e5ff]/60 text-[#9b51e0]",
  },
  "TOPIK 2 - Cao cấp": {
    badge: "Cấp 5-6",
    desc: "Thảo luận chuyên sâu, tin tức, văn phong trang trọng và học thuật.",
    color: "border-[#ff9600] bg-[#fff4e0]/70 text-[#cc7800]",
  },
};

export default function TopikLevelView({ onStartSpeaking }: Props) {
  const { notify, confirmAction } = useFeedback();
  const [selectedLevel, setSelectedLevel] = useState<string>(TOPIK_LEVELS[0]);
  const [subTab, setSubTab] = useState<SubTab>("dialogues");

  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicDialogues, setTopicDialogues] = useState<Record<number, Dialogue[]>>({});
  const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
  const [grammars, setGrammars] = useState<Grammar[]>([]);
  const [grammarTopicFilter, setGrammarTopicFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Add Vocab modal
  const [showAddVocab, setShowAddVocab] = useState(false);
  const [vWord, setVWord] = useState("");
  const [vMeaning, setVMeaning] = useState("");
  const [vRoman, setVRoman] = useState("");
  const [vExKr, setVExKr] = useState("");
  const [vExVi, setVExVi] = useState("");

  // Add / Edit Grammar modal
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [editingGrammarId, setEditingGrammarId] = useState<number | null>(null);
  const [gTopicId, setGTopicId] = useState<string>("");
  const [gLevel, setGLevel] = useState<string>(TOPIK_LEVELS[0]);
  const [gPattern, setGPattern] = useState("");
  const [gMeaning, setGMeaning] = useState("");
  const [gExplain, setGExplain] = useState("");
  const [gExKr, setGExKr] = useState("");
  const [gExVi, setGExVi] = useState("");

  const loadLevelData = useCallback(async (level: string) => {
    setLoading(true);
    try {
      const encoded = encodeURIComponent(level);
      const [tRes, vRes, gRes] = await Promise.all([
        fetch(`/api/topics?level=${encoded}`).then((r) => r.json()),
        fetch(`/api/vocabularies?level=${encoded}`).then((r) => r.json()),
        fetch(`/api/grammars?level=${encoded}`).then((r) => r.json()),
      ]);

      const tList: Topic[] = Array.isArray(tRes) ? tRes : [];
      setTopics(tList);
      setVocabs(Array.isArray(vRes) ? vRes : []);
      setGrammars(Array.isArray(gRes) ? gRes : []);

      // Load dialogues for each topic in this level
      const dlgMap: Record<number, Dialogue[]> = {};
      await Promise.all(
        tList.map(async (t) => {
          const dData = await fetch(`/api/topics/${t.id}`).then((r) => r.json());
          dlgMap[t.id] = dData.dialogues || [];
        })
      );
      setTopicDialogues(dlgMap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setGrammarTopicFilter("all");
    loadLevelData(selectedLevel);
  }, [selectedLevel, loadLevelData]);

  async function handleAddVocab(e: React.FormEvent) {
    e.preventDefault();
    if (!vWord.trim() || !vMeaning.trim()) return;
    try {
      const res = await fetch("/api/vocabularies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: selectedLevel,
          word_kr: vWord,
          meaning_vi: vMeaning,
          romanization: vRoman,
          example_kr: vExKr,
          example_vi: vExVi,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể thêm từ vựng");
      setVWord("");
      setVMeaning("");
      setVRoman("");
      setVExKr("");
      setVExVi("");
      setShowAddVocab(false);
      loadLevelData(selectedLevel);
      notify({ type: "success", title: "Đã thêm từ vựng mới" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi thêm từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  function openCreateGrammarModal() {
    setEditingGrammarId(null);
    setGTopicId(grammarTopicFilter !== "all" && grammarTopicFilter !== "none" ? grammarTopicFilter : "");
    setGLevel(selectedLevel);
    setGPattern("");
    setGMeaning("");
    setGExplain("");
    setGExKr("");
    setGExVi("");
    setShowGrammarModal(true);
  }

  function openEditGrammarModal(g: Grammar) {
    setEditingGrammarId(g.id);
    setGTopicId(g.topic_id ? String(g.topic_id) : "");
    setGLevel(g.level);
    setGPattern(g.pattern);
    setGMeaning(g.meaning_vi);
    setGExplain(g.explanation || "");
    setGExKr(g.example_kr || "");
    setGExVi(g.example_vi || "");
    setShowGrammarModal(true);
  }

  async function handleSaveGrammar(e: React.FormEvent) {
    e.preventDefault();
    if (!gPattern.trim() || !gMeaning.trim()) return;

    const payload = {
      topic_id: gTopicId ? Number(gTopicId) : null,
      level: gLevel,
      pattern: gPattern,
      meaning_vi: gMeaning,
      explanation: gExplain,
      example_kr: gExKr,
      example_vi: gExVi,
    };

    try {
      const res = editingGrammarId
        ? await fetch(`/api/grammars/${editingGrammarId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/grammars", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu ngữ pháp");

      setShowGrammarModal(false);
      loadLevelData(selectedLevel);
      notify({
        type: "success",
        title: editingGrammarId ? "Đã cập nhật ngữ pháp" : "Đã thêm ngữ pháp mới",
      });
    } catch (err) {
      notify({ type: "error", title: "Lỗi lưu ngữ pháp", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleDeleteGrammar(id: number) {
    const ok = await confirmAction({
      title: "Xóa ngữ pháp?",
      message: "Bạn có chắc muốn xóa điểm ngữ pháp này không?",
      confirmLabel: "Xóa",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/grammars/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa ngữ pháp");
      setGrammars((prev) => prev.filter((g) => g.id !== id));
      notify({ type: "success", title: "Đã xóa ngữ pháp" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa ngữ pháp", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleDeleteVocab(id: number) {
    const ok = await confirmAction({
      title: "Xóa từ vựng?",
      message: "Bạn có chắc muốn xóa từ vựng này không?",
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

  const totalDialogues = Object.values(topicDialogues).reduce((acc, list) => acc + list.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#3c3c3c]">Học phần Level TOPIK</h1>
        <p className="text-sm font-semibold text-[#777]">
          Tổng hợp hội thoại, từ vựng và ngữ pháp theo từng cấp độ TOPIK
        </p>
      </div>

      {/* Level Selector Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOPIK_LEVELS.map((lvl) => {
          const meta = LEVEL_META[lvl];
          const active = selectedLevel === lvl;
          return (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                active
                  ? `${meta.color} border-b-4 shadow-sm`
                  : "border-[#e5e5e5] bg-white hover:bg-[#f7f7f7]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-black text-[#3c3c3c]">
                  {meta.badge}
                </span>
                <GraduationCap className="h-4 w-4 opacity-70" />
              </div>
              <div className="mt-2 text-sm font-black text-[#3c3c3c]">{lvl}</div>
              <p className="mt-1 line-clamp-2 text-xs font-semibold text-[#666]">{meta.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Sub-tabs inside selected Level */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#e5e5e5] pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab("dialogues")}
            className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
              subTab === "dialogues"
                ? "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]"
                : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
            }`}
          >
            🗣️ Hội thoại ({totalDialogues})
          </button>
          <button
            onClick={() => setSubTab("vocab")}
            className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
              subTab === "vocab"
                ? "border-[#1cb0f6] bg-[#ddf4ff] text-[#1899d6]"
                : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
            }`}
          >
            📘 Từ vựng ({vocabs.length})
          </button>
          <button
            onClick={() => setSubTab("grammar")}
            className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
              subTab === "grammar"
                ? "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]"
                : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
            }`}
          >
            🧩 Ngữ pháp ({grammars.length})
          </button>
        </div>

        {subTab === "vocab" && (
          <button
            onClick={() => setShowAddVocab(true)}
            className="duo-btn-blue flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
          >
            <Plus className="h-4 w-4" /> Thêm từ vựng vào {LEVEL_META[selectedLevel]?.badge}
          </button>
        )}
        {subTab === "grammar" && (
          <button
            onClick={openCreateGrammarModal}
            className="duo-btn-purple flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
          >
            <Plus className="h-4 w-4" /> Thêm ngữ pháp vào {LEVEL_META[selectedLevel]?.badge}
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="duo-card p-8 text-center font-bold text-[#777]">Đang tải dữ liệu...</div>
      ) : subTab === "dialogues" ? (
        topics.length === 0 ? (
          <div className="duo-card p-8 text-center font-bold text-[#777]">
            Chưa có chủ đề/hội thoại nào cho {selectedLevel}. Bạn có thể tạo chủ đề mới ở tab Học tập!
          </div>
        ) : (
          <div className="space-y-5">
            {topics.map((topic) => {
              const dlgs = topicDialogues[topic.id] || [];
              return (
                <div key={topic.id} className="duo-card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-black text-[#3c3c3c]">
                      {topic.icon} {topic.title}
                    </h3>
                    <span className="text-xs font-extrabold text-[#777]">{dlgs.length} bài</span>
                  </div>
                  {dlgs.length === 0 ? (
                    <p className="text-xs font-semibold text-[#999]">Chưa có hội thoại.</p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {dlgs.map((d) => (
                        <div
                          key={d.id}
                          className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3.5 ${
                            d.completed_count > 0
                              ? "border-[#bce896] bg-[#f9fff4]"
                              : "border-[#e5e5e5] bg-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {d.completed_count > 0 && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#58cc02]" />
                              )}
                              <span className="truncate text-sm font-black text-[#3c3c3c]">
                                {d.title}
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-[#777]">{d.lines.length} câu</p>
                          </div>
                          <button
                            onClick={() => onStartSpeaking(d)}
                            className="duo-btn-green flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-black"
                          >
                            <Mic className="h-3.5 w-3.5" /> Luyện nói
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : subTab === "vocab" ? (
        vocabs.length === 0 ? (
          <div className="duo-card p-8 text-center font-bold text-[#777]">
            Chưa có từ vựng nào cho {selectedLevel}.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vocabs.map((v) => (
              <div key={v.id} className="duo-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xl font-black text-[#3c3c3c]">{v.word_kr}</div>
                    {v.romanization && (
                      <div className="text-xs font-bold text-[#1cb0f6]">{v.romanization}</div>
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
                      onClick={() => handleDeleteVocab(v.id)}
                      className="rounded-xl p-2 text-[#aaa] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                      title="Xóa"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-sm font-extrabold text-[#4b4b4b]">{v.meaning_vi}</p>
                {v.example_kr && (
                  <div className="mt-2 rounded-xl bg-[#f7f7f7] p-2.5 text-xs">
                    <p className="font-bold text-[#3c3c3c]">{v.example_kr}</p>
                    {v.example_vi && <p className="text-[#777]">{v.example_vi}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : grammars.length === 0 ? (
        <div className="duo-card p-8 text-center font-bold text-[#777]">
          Chưa có ngữ pháp nào cho {selectedLevel}.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Filter grammars by topic inside this TOPIK level */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setGrammarTopicFilter("all")}
              className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-black ${
                grammarTopicFilter === "all"
                  ? "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]"
                  : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
              }`}
            >
              Tất cả ({grammars.length})
            </button>
            {topics.map((t) => {
              const count = grammars.filter((g) => g.topic_id === t.id).length;
              return (
                <button
                  key={t.id}
                  onClick={() => setGrammarTopicFilter(String(t.id))}
                  className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-black ${
                    grammarTopicFilter === String(t.id)
                      ? "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]"
                      : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
                  }`}
                >
                  {t.icon} {t.title} ({count})
                </button>
              );
            })}
            <button
              onClick={() => setGrammarTopicFilter("none")}
              className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-black ${
                grammarTopicFilter === "none"
                  ? "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]"
                  : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
              }`}
            >
              Ngữ pháp chung ({grammars.filter((g) => !g.topic_id).length})
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {grammars
              .filter((g) => {
                if (grammarTopicFilter === "all") return true;
                if (grammarTopicFilter === "none") return !g.topic_id;
                return String(g.topic_id) === grammarTopicFilter;
              })
              .map((g) => (
                <div key={g.id} className="duo-card p-5">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <BookOpenText className="h-5 w-5 shrink-0 text-[#ce82ff]" />
                        <span className="text-lg font-black text-[#3c3c3c]">{g.pattern}</span>
                      </div>
                      {g.topic_title && (
                        <span className="mt-1 inline-block rounded-full bg-[#f3e5ff] px-2.5 py-0.5 text-[11px] font-black text-[#9b51e0]">
                          {g.topic_icon} {g.topic_title}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditGrammarModal(g)}
                        className="rounded-xl p-1.5 text-[#777] hover:bg-[#f3e5ff] hover:text-[#9b51e0]"
                        title="Chỉnh sửa ngữ pháp"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteGrammar(g.id)}
                        className="rounded-xl p-1.5 text-[#aaa] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                        title="Xóa ngữ pháp"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-black text-[#9b51e0]">{g.meaning_vi}</p>
                  {g.explanation && (
                    <p className="mt-1.5 text-xs font-semibold text-[#666]">{g.explanation}</p>
                  )}
                  {g.example_kr && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#f7f7f7] p-3">
                      <div>
                        <p className="text-sm font-bold text-[#3c3c3c]">{g.example_kr}</p>
                        {g.example_vi && (
                          <p className="text-xs font-semibold text-[#777]">{g.example_vi}</p>
                        )}
                      </div>
                      <button
                        onClick={() => speakKorean(g.example_kr)}
                        className="shrink-0 rounded-xl bg-[#ddf4ff] p-2 text-[#1899d6] hover:bg-[#c5ebff]"
                        title="Nghe ví dụ"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Modal Add Vocab */}
      {showAddVocab && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">Thêm từ vựng ({selectedLevel})</h3>
              <button onClick={() => setShowAddVocab(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddVocab} className="space-y-3">
              <input
                required
                value={vWord}
                onChange={(e) => setVWord(e.target.value)}
                placeholder="Từ tiếng Hàn"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
              />
              <input
                required
                value={vMeaning}
                onChange={(e) => setVMeaning(e.target.value)}
                placeholder="Nghĩa tiếng Việt"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
              />
              <input
                value={vRoman}
                onChange={(e) => setVRoman(e.target.value)}
                placeholder="Phiên âm (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <input
                value={vExKr}
                onChange={(e) => setVExKr(e.target.value)}
                placeholder="Câu ví dụ tiếng Hàn (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <input
                value={vExVi}
                onChange={(e) => setVExVi(e.target.value)}
                placeholder="Nghĩa câu ví dụ (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <button type="submit" className="duo-btn-blue w-full rounded-2xl py-3 text-sm font-black">
                Lưu từ vựng
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add / Edit Grammar */}
      {showGrammarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">
                {editingGrammarId ? "Chỉnh sửa ngữ pháp" : `Thêm ngữ pháp (${selectedLevel})`}
              </h3>
              <button onClick={() => setShowGrammarModal(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGrammar} className="space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <DuoSelect
                  value={gLevel}
                  onChange={setGLevel}
                  size="sm"
                  accent="purple"
                  options={TOPIK_LEVELS.map((lvl) => ({ value: lvl, label: lvl }))}
                />
                <DuoSelect
                  value={gTopicId}
                  onChange={setGTopicId}
                  size="sm"
                  accent="purple"
                  options={[
                    { value: "", label: "Ngữ pháp chung (theo level)" },
                    ...topics.map((t) => ({
                      value: String(t.id),
                      label: `${t.icon} ${t.title}`,
                    })),
                  ]}
                />
              </div>
              <input
                required
                value={gPattern}
                onChange={(e) => setGPattern(e.target.value)}
                placeholder="Cấu trúc (VD: V + (으)세요)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#ce82ff]"
              />
              <input
                required
                value={gMeaning}
                onChange={(e) => setGMeaning(e.target.value)}
                placeholder="Ý nghĩa (VD: Hãy làm gì đó - câu mệnh lệnh lịch sự)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#ce82ff]"
              />
              <textarea
                value={gExplain}
                onChange={(e) => setGExplain(e.target.value)}
                placeholder="Giải thích cách chia / cách dùng..."
                rows={2}
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#ce82ff]"
              />
              <input
                value={gExKr}
                onChange={(e) => setGExKr(e.target.value)}
                placeholder="Ví dụ tiếng Hàn"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <input
                value={gExVi}
                onChange={(e) => setGExVi(e.target.value)}
                placeholder="Nghĩa tiếng Việt của ví dụ"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <button type="submit" className="duo-btn-purple w-full rounded-2xl py-3 text-sm font-black">
                {editingGrammarId ? "Cập nhật ngữ pháp" : "Lưu ngữ pháp"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
