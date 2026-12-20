"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Gamepad2,
  MessageSquarePlus,
  Mic,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { useFeedback } from "@/components/FeedbackProvider";
import QuizArenaView from "@/components/QuizArenaView";
import { speakKorean } from "@/lib/speech-client";
import { Dialogue, DialogueLine, Grammar, Topic, Vocabulary } from "@/types/app";

type LessonTab = "vocab" | "grammar" | "dialogue" | "quiz";

interface Props {
  topic: Topic;
  allTopics: Topic[];
  onBack: () => void;
  onRefreshTopics: () => void;
  onStartSpeaking: (dialogue: Dialogue) => void;
  onGoAiChat: () => void;
}

const BANNER_COLORS: Record<string, string> = {
  green: "bg-[#58cc02]",
  blue: "bg-[#1cb0f6]",
  purple: "bg-[#ce82ff]",
  orange: "bg-[#ff9600]",
};

export default function LessonDetailView({
  topic,
  allTopics,
  onBack,
  onRefreshTopics,
  onStartSpeaking,
  onGoAiChat,
}: Props) {
  const { notify, confirmAction } = useFeedback();
  const [activeTab, setActiveTab] = useState<LessonTab>("vocab");
  const [dialogues, setDialogues] = useState<Dialogue[]>([]);
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [grammars, setGrammars] = useState<Grammar[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  // Add Vocab modal
  const [showVocabModal, setShowVocabModal] = useState(false);
  const [vWord, setVWord] = useState("");
  const [vMeaning, setVMeaning] = useState("");
  const [vRoman, setVRoman] = useState("");
  const [vExKr, setVExKr] = useState("");
  const [vExVi, setVExVi] = useState("");

  // Add / Edit Grammar modal
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [editingGrammarId, setEditingGrammarId] = useState<number | null>(null);
  const [gPattern, setGPattern] = useState("");
  const [gMeaning, setGMeaning] = useState("");
  const [gExplain, setGExplain] = useState("");
  const [gExKr, setGExKr] = useState("");
  const [gExVi, setGExVi] = useState("");

  // Add Dialogue modal
  const [showDialogueModal, setShowDialogueModal] = useState(false);
  const [dlgTitle, setDlgTitle] = useState("");
  const [dlgContext, setDlgContext] = useState("");
  const [dlgLines, setDlgLines] = useState<DialogueLine[]>([
    { speaker: "A", korean_text: "", romanization: "", vietnamese_text: "" },
    { speaker: "B", korean_text: "", romanization: "", vietnamese_text: "" },
  ]);

  const loadLessonData = useCallback(() => {
    setLoading(true);
    fetch(`/api/topics/${topic.id}`)
      .then((r) => r.json())
      .then((data) => {
        const dlgs: Dialogue[] = data.dialogues || [];
        setDialogues(dlgs);
        setVocabularies(data.vocabularies || []);
        setGrammars(data.grammars || []);
        if (dlgs.length > 0) {
          setExpandedIds((prev) => (Object.keys(prev).length === 0 ? { [dlgs[0].id]: true } : prev));
        }
      })
      .finally(() => setLoading(false));
  }, [topic.id]);

  useEffect(() => {
    loadLessonData();
  }, [loadLessonData]);

  async function handleDeleteTopic() {
    const ok = await confirmAction({
      title: "Xóa chủ đề?",
      message: "Toàn bộ hội thoại trong chủ đề này cũng sẽ bị xóa.",
      confirmLabel: "Xóa chủ đề",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/topics/${topic.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa chủ đề");
      onRefreshTopics();
      notify({ type: "success", title: "Đã xóa chủ đề" });
      onBack();
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa chủ đề", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  // Vocab handlers
  async function handleCreateVocab(e: React.FormEvent) {
    e.preventDefault();
    if (!vWord.trim() || !vMeaning.trim()) return;
    try {
      const res = await fetch("/api/vocabularies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: topic.id,
          level: topic.level,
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
      setShowVocabModal(false);
      loadLessonData();
      notify({ type: "success", title: "Đã thêm từ vựng mới" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi thêm từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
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
      setVocabularies((prev) => prev.filter((v) => v.id !== id));
      notify({ type: "success", title: "Đã xóa từ vựng" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa từ vựng", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  // Grammar handlers
  function openCreateGrammar() {
    setEditingGrammarId(null);
    setGPattern("");
    setGMeaning("");
    setGExplain("");
    setGExKr("");
    setGExVi("");
    setShowGrammarModal(true);
  }

  function openEditGrammar(g: Grammar) {
    setEditingGrammarId(g.id);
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
      topic_id: topic.id,
      level: topic.level,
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
      loadLessonData();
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

  // Dialogue handlers
  async function handleCreateDialogue(e: React.FormEvent) {
    e.preventDefault();
    const validLines = dlgLines.filter((l) => l.korean_text.trim());
    if (!dlgTitle.trim() || validLines.length === 0) return;

    try {
      const res = await fetch("/api/dialogues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: topic.id,
          title: dlgTitle,
          context: dlgContext,
          lines: validLines,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể thêm hội thoại");
      setDlgTitle("");
      setDlgContext("");
      setDlgLines([
        { speaker: "A", korean_text: "", romanization: "", vietnamese_text: "" },
        { speaker: "B", korean_text: "", romanization: "", vietnamese_text: "" },
      ]);
      setShowDialogueModal(false);
      loadLessonData();
      onRefreshTopics();
      notify({ type: "success", title: "Đã thêm bài hội thoại" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi thêm hội thoại", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleToggleCompleted(id: number) {
    try {
      const res = await fetch("/api/dialogues", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "toggle" }),
      });
      if (!res.ok) throw new Error("Không thể cập nhật trạng thái");
      const updated = await res.json();
      setDialogues((prev) =>
        prev.map((d) => (d.id === id ? { ...d, completed_count: updated.completed_count } : d))
      );
      onRefreshTopics();
    } catch (err) {
      notify({ type: "error", title: "Lỗi cập nhật", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleDeleteDialogue(id: number) {
    const ok = await confirmAction({
      title: "Xóa bài hội thoại?",
      message: "Bạn có chắc muốn xóa bài hội thoại này không?",
      confirmLabel: "Xóa",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/dialogues?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa hội thoại");
      setDialogues((prev) => prev.filter((d) => d.id !== id));
      onRefreshTopics();
      notify({ type: "success", title: "Đã xóa bài hội thoại" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa hội thoại", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  const tabs: Array<{ id: LessonTab; label: string; icon: React.ReactNode; activeCls: string }> = [
    {
      id: "vocab",
      label: `Từ vựng (${vocabularies.length})`,
      icon: <BookMarked className="h-4 w-4" />,
      activeCls: "border-[#1cb0f6] bg-[#ddf4ff] text-[#1899d6]",
    },
    {
      id: "grammar",
      label: `Ngữ pháp (${grammars.length})`,
      icon: <BookOpenText className="h-4 w-4" />,
      activeCls: "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]",
    },
    {
      id: "dialogue",
      label: `Hội thoại (${dialogues.length})`,
      icon: <Mic className="h-4 w-4" />,
      activeCls: "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]",
    },
    {
      id: "quiz",
      label: "Quiz",
      icon: <Gamepad2 className="h-4 w-4" />,
      activeCls: "border-[#ffc800] bg-[#fff5cc] text-[#cc9a00]",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={onBack}
          className="duo-btn-outline inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại cây chủ đề
        </button>
      </div>

      {/* Topic Header Banner */}
      <div className={`rounded-3xl p-6 text-white shadow-sm ${BANNER_COLORS[topic.color] || BANNER_COLORS.green}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-white/25 px-3 py-0.5 text-xs font-black uppercase">
              {topic.level}
            </span>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              {topic.icon} {topic.title}
            </h1>
            <p className="mt-1 text-sm font-semibold text-white/90">
              {topic.description || "Học từ vựng, ngữ pháp, luyện nói hội thoại và làm quiz kiểm tra."}
            </p>
          </div>
          <button
            onClick={handleDeleteTopic}
            className="rounded-xl bg-white/20 p-2 text-white hover:bg-white/30"
            title="Xóa chủ đề"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Topic Progress Bar */}
        {(() => {
          const doneDialogues = dialogues.filter((d) => d.completed_count > 0).length;
          const masteredVocabs = vocabularies.filter((v) => v.mastery_level >= 1).length;
          const totalItems = dialogues.length + vocabularies.length;
          const doneItems = doneDialogues + masteredVocabs;
          const lessonPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
          return (
            <div className="mt-4 rounded-2xl bg-black/15 p-3">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-white">
                <span>
                  Tiến độ bài học: {doneDialogues}/{dialogues.length} hội thoại • {masteredVocabs}/{vocabularies.length} từ vựng
                </span>
                <span>{lessonPct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${lessonPct}%` }}
                />
              </div>
            </div>
          );
        })()}
      </div>

      {/* 4 Lesson Tabs */}
      <div className="grid grid-cols-2 gap-2 border-b-2 border-[#e5e5e5] pb-3 sm:flex sm:flex-wrap">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-xs font-black transition sm:justify-start sm:px-4 sm:text-sm ${
              activeTab === t.id
                ? t.activeCls
                : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading && activeTab !== "quiz" ? (
        <div className="duo-card p-8 text-center font-bold text-[#777]">Đang tải nội dung bài học...</div>
      ) : activeTab === "vocab" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3c3c3c]">Từ vựng của bài học</h2>
            <button
              onClick={() => setShowVocabModal(true)}
              className="duo-btn-blue flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
            >
              <Plus className="h-4 w-4" /> Thêm từ vựng
            </button>
          </div>

          {vocabularies.length === 0 ? (
            <div className="duo-card p-8 text-center font-bold text-[#777]">
              Chưa có từ vựng nào trong bài học này.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {vocabularies.map((v) => (
                <div key={v.id} className="duo-card flex flex-col justify-between p-4">
                  <div>
                    <div className="mb-1.5 flex items-start justify-between gap-2">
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
                          onClick={() => handleDeleteVocab(v.id)}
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
                  <div className="mt-3 flex items-center justify-end gap-0.5 border-t border-[#f0f0f0] pt-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= v.mastery_level ? "fill-[#ffc800] text-[#ffc800]" : "text-[#e5e5e5]"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === "grammar" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-[#3c3c3c]">Ngữ pháp trọng tâm</h2>
            <button
              onClick={openCreateGrammar}
              className="duo-btn-purple flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
            >
              <Plus className="h-4 w-4" /> Thêm ngữ pháp
            </button>
          </div>

          {grammars.length === 0 ? (
            <div className="duo-card p-8 text-center font-bold text-[#777]">
              Chưa có ngữ pháp nào trong bài học này.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {grammars.map((g) => (
                <div key={g.id} className="duo-card p-5">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpenText className="h-5 w-5 shrink-0 text-[#ce82ff]" />
                      <span className="text-lg font-black text-[#3c3c3c]">{g.pattern}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditGrammar(g)}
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
                        {g.example_vi && <p className="text-xs font-semibold text-[#777]">{g.example_vi}</p>}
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
          )}
        </div>
      ) : activeTab === "dialogue" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-[#3c3c3c]">Bài hội thoại luyện nói</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={onGoAiChat}
                className="duo-btn-purple flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
              >
                <Sparkles className="h-4 w-4" /> AI tạo thêm bài
              </button>
              <button
                onClick={() => setShowDialogueModal(true)}
                className="duo-btn-green flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
              >
                <MessageSquarePlus className="h-4 w-4" /> Thêm hội thoại
              </button>
            </div>
          </div>

          {dialogues.length === 0 ? (
            <div className="duo-card p-8 text-center">
              <BookOpen className="mx-auto mb-2 h-10 w-10 text-[#ccc]" />
              <p className="font-extrabold text-[#4b4b4b]">Chưa có hội thoại nào trong bài học này</p>
            </div>
          ) : (
            <div className="space-y-3">
              {dialogues.map((dlg, idx) => {
                const isExpanded = Boolean(expandedIds[dlg.id]);
                const isDone = dlg.completed_count > 0;
                return (
                  <div
                    key={dlg.id}
                    className={`duo-card p-4 sm:p-5 ${isDone ? "border-[#bce896] bg-[#f9fff4]" : ""}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => handleToggleCompleted(dlg.id)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-black transition ${
                              isDone
                                ? "bg-[#58cc02] text-white"
                                : "border border-[#ddd] bg-white text-[#777] hover:border-[#58cc02] hover:text-[#58cc02]"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isDone ? "Đã học" : "Chưa học"}
                          </button>
                          <span className="rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[11px] font-black text-[#1899d6]">
                            Bài {dialogues.length - idx}
                          </span>
                          <h3 className="text-lg font-black text-[#3c3c3c]">{dlg.title}</h3>
                        </div>
                        {dlg.context && <p className="mt-1 text-xs font-semibold text-[#777]">{dlg.context}</p>}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setExpandedIds((prev) => ({ ...prev, [dlg.id]: !prev[dlg.id] }))
                          }
                          className="rounded-xl border-2 border-[#e5e5e5] px-2.5 py-1.5 text-xs font-extrabold text-[#777] hover:bg-[#f7f7f7]"
                        >
                          <span className="flex items-center gap-1">
                            {dlg.lines.length} câu
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                        <button
                          onClick={() => handleDeleteDialogue(dlg.id)}
                          className="rounded-xl p-2 text-[#999] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onStartSpeaking(dlg)}
                          className="duo-btn-green flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-black"
                        >
                          <Mic className="h-4 w-4" /> Luyện nói
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-2 rounded-2xl bg-[#f7f7f7] p-3.5">
                        {dlg.lines.map((line, i) => (
                          <div
                            key={line.id ?? i}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#eaeaea] bg-white px-3 py-2"
                          >
                            <div className="min-w-0">
                              <span className="mr-2 text-xs font-black text-[#1cb0f6]">{line.speaker}:</span>
                              <span className="text-sm font-bold text-[#3c3c3c]">{line.korean_text}</span>
                              <p className="text-xs font-semibold text-[#777]">{line.vietnamese_text}</p>
                            </div>
                            <button
                              onClick={() => speakKorean(line.korean_text)}
                              className="shrink-0 rounded-lg p-1.5 text-[#1cb0f6] hover:bg-[#ddf4ff]"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <QuizArenaView
          topics={allTopics}
          lockedTopic={topic}
          onStatsUpdated={loadLessonData}
        />
      )}

      {/* Modal Add Vocab */}
      {showVocabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">Thêm từ vựng mới</h3>
              <button onClick={() => setShowVocabModal(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateVocab} className="space-y-3">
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
                placeholder="Ví dụ tiếng Hàn (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none"
              />
              <input
                value={vExVi}
                onChange={(e) => setVExVi(e.target.value)}
                placeholder="Nghĩa ví dụ (tùy chọn)"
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
                {editingGrammarId ? "Chỉnh sửa ngữ pháp" : "Thêm ngữ pháp mới"}
              </h3>
              <button onClick={() => setShowGrammarModal(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveGrammar} className="space-y-3">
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
                placeholder="Ý nghĩa tiếng Việt"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#ce82ff]"
              />
              <textarea
                value={gExplain}
                onChange={(e) => setGExplain(e.target.value)}
                placeholder="Giải thích cách dùng..."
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

      {/* Modal Add Dialogue */}
      {showDialogueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black">Tạo hội thoại mới</h3>
              <button onClick={() => setShowDialogueModal(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDialogue} className="space-y-4">
              <input
                required
                value={dlgTitle}
                onChange={(e) => setDlgTitle(e.target.value)}
                placeholder="Tiêu đề hội thoại"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
              />
              <input
                value={dlgContext}
                onChange={(e) => setDlgContext(e.target.value)}
                placeholder="Ngữ cảnh ngắn (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2 text-sm font-semibold outline-none"
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#777]">Các câu thoại</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDlgLines((prev) => [
                        ...prev,
                        { speaker: prev.length % 2 === 0 ? "A" : "B", korean_text: "", romanization: "", vietnamese_text: "" },
                      ])
                    }
                    className="text-xs font-black text-[#1cb0f6] hover:underline"
                  >
                    + Thêm câu
                  </button>
                </div>
                {dlgLines.map((line, idx) => (
                  <div key={idx} className="grid gap-2 rounded-2xl bg-[#f7f7f7] p-3 sm:grid-cols-12">
                    <input
                      value={line.speaker}
                      onChange={(e) => {
                        const copy = [...dlgLines];
                        copy[idx].speaker = e.target.value;
                        setDlgLines(copy);
                      }}
                      placeholder="Vai"
                      className="rounded-xl border border-[#ddd] bg-white px-2.5 py-2 text-xs font-bold sm:col-span-2"
                    />
                    <input
                      required
                      value={line.korean_text}
                      onChange={(e) => {
                        const copy = [...dlgLines];
                        copy[idx].korean_text = e.target.value;
                        setDlgLines(copy);
                      }}
                      placeholder="Câu tiếng Hàn..."
                      className="rounded-xl border border-[#ddd] bg-white px-2.5 py-2 text-sm font-bold sm:col-span-5"
                    />
                    <input
                      value={line.vietnamese_text}
                      onChange={(e) => {
                        const copy = [...dlgLines];
                        copy[idx].vietnamese_text = e.target.value;
                        setDlgLines(copy);
                      }}
                      placeholder="Nghĩa tiếng Việt"
                      className="rounded-xl border border-[#ddd] bg-white px-2.5 py-2 text-xs font-semibold sm:col-span-5"
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="duo-btn-green w-full rounded-2xl py-3 text-sm font-black">
                Lưu hội thoại
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
