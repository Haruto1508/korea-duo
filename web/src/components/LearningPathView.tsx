"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageSquarePlus,
  Mic,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import DuoSelect from "@/components/DuoSelect";
import { useFeedback } from "@/components/FeedbackProvider";
import LessonDetailView from "@/components/LessonDetailView";
import { speakKorean } from "@/lib/speech-client";
import { Dialogue, DialogueLine, Grammar, TOPIK_LEVELS, Topic } from "@/types/app";

interface Props {
  topics: Topic[];
  onRefreshTopics: () => void;
  onStartSpeaking: (dialogue: Dialogue) => void;
  onGoAiChat: () => void;
}

const COLOR_MAP: Record<string, { banner: string; node: string; border: string; badge: string }> = {
  green: {
    banner: "bg-[#58cc02]",
    node: "bg-[#58cc02] border-b-[6px] border-[#46a302]",
    border: "border-[#58cc02]",
    badge: "bg-[#d7ffb8] text-[#46a302]",
  },
  blue: {
    banner: "bg-[#1cb0f6]",
    node: "bg-[#1cb0f6] border-b-[6px] border-[#1899d6]",
    border: "border-[#1cb0f6]",
    badge: "bg-[#ddf4ff] text-[#1899d6]",
  },
  purple: {
    banner: "bg-[#ce82ff]",
    node: "bg-[#ce82ff] border-b-[6px] border-[#a55eea]",
    border: "border-[#ce82ff]",
    badge: "bg-[#f3e5ff] text-[#9b51e0]",
  },
  orange: {
    banner: "bg-[#ff9600]",
    node: "bg-[#ff9600] border-b-[6px] border-[#cc7800]",
    border: "border-[#ff9600]",
    badge: "bg-[#fff4e0] text-[#cc7800]",
  },
};

export default function LearningPathView({
  topics,
  onRefreshTopics,
  onStartSpeaking,
  onGoAiChat,
}: Props) {
  const { notify, confirmAction } = useFeedback();
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [lessonTopicId, setLessonTopicId] = useState<number | null>(null);
  const [topicSection, setTopicSection] = useState<"dialogues" | "grammars">("dialogues");
  const [dialogues, setDialogues] = useState<Dialogue[]>([]);
  const [grammars, setGrammars] = useState<Grammar[]>([]);
  const [loadingDialogues, setLoadingDialogues] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  // Create / Edit Grammar Modal
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [editingGrammarId, setEditingGrammarId] = useState<number | null>(null);
  const [gPattern, setGPattern] = useState("");
  const [gMeaning, setGMeaning] = useState("");
  const [gExplain, setGExplain] = useState("");
  const [gExKr, setGExKr] = useState("");
  const [gExVi, setGExVi] = useState("");

  // Create Topic Modal
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newIcon, setNewIcon] = useState("🗣️");
  const [newColor, setNewColor] = useState<"green" | "blue" | "purple" | "orange">("green");
  const [newLevel, setNewLevel] = useState<string>(TOPIK_LEVELS[0]);

  // Create Dialogue Modal
  const [showDialogueModal, setShowDialogueModal] = useState(false);
  const [dlgTitle, setDlgTitle] = useState("");
  const [dlgContext, setDlgContext] = useState("");
  const [dlgLines, setDlgLines] = useState<DialogueLine[]>([
    { speaker: "A", korean_text: "", romanization: "", vietnamese_text: "" },
    { speaker: "B", korean_text: "", romanization: "", vietnamese_text: "" },
  ]);

  useEffect(() => {
    if (topics.length > 0 && selectedTopicId === null) {
      setSelectedTopicId(topics[0].id);
    }
  }, [topics, selectedTopicId]);

  useEffect(() => {
    if (!selectedTopicId) return;
    setLoadingDialogues(true);
    fetch(`/api/topics/${selectedTopicId}`)
      .then((r) => r.json())
      .then((data) => {
        const list: Dialogue[] = data.dialogues || [];
        setDialogues(list);
        setGrammars(data.grammars || []);
        if (list.length > 0) {
          setExpandedIds({ [list[0].id]: true });
        }
      })
      .finally(() => setLoadingDialogues(false));
  }, [selectedTopicId]);

  const activeTopic = topics.find((t) => t.id === selectedTopicId) || topics[0];
  const lessonTopic = topics.find((t) => t.id === lessonTopicId) || null;

  if (lessonTopic) {
    return (
      <LessonDetailView
        topic={lessonTopic}
        allTopics={topics}
        onBack={() => setLessonTopicId(null)}
        onRefreshTopics={onRefreshTopics}
        onStartSpeaking={onStartSpeaking}
        onGoAiChat={onGoAiChat}
      />
    );
  }

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          icon: newIcon,
          color: newColor,
          level: newLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể tạo chủ đề");
      setNewTitle("");
      setNewDesc("");
      setShowTopicModal(false);
      onRefreshTopics();
      setSelectedTopicId(data.id);
      notify({ type: "success", title: "Đã tạo chủ đề mới", message: `"${data.title}" đã được lưu vào DB.` });
    } catch (err) {
      notify({ type: "error", title: "Lỗi tạo chủ đề", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleDeleteTopic(id: number) {
    const ok = await confirmAction({
      title: "Xóa chủ đề?",
      message: "Toàn bộ hội thoại trong chủ đề này cũng sẽ bị xóa.",
      confirmLabel: "Xóa chủ đề",
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/topics/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Không thể xóa chủ đề");
      setSelectedTopicId(null);
      onRefreshTopics();
      notify({ type: "success", title: "Đã xóa chủ đề" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi xóa chủ đề", message: err instanceof Error ? err.message : "Thử lại sau." });
    }
  }

  async function handleCreateDialogue(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTopicId || !dlgTitle.trim()) return;
    const validLines = dlgLines.filter((l) => l.korean_text.trim());
    if (validLines.length === 0) return;

    try {
      const res = await fetch("/api/dialogues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: selectedTopicId,
          title: dlgTitle,
          context: dlgContext,
          lines: validLines,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu hội thoại");
      setDialogues((prev) => [data, ...prev]);
      setDlgTitle("");
      setDlgContext("");
      setDlgLines([
        { speaker: "A", korean_text: "", romanization: "", vietnamese_text: "" },
        { speaker: "B", korean_text: "", romanization: "", vietnamese_text: "" },
      ]);
      setShowDialogueModal(false);
      onRefreshTopics();
      notify({ type: "success", title: "Đã thêm bài hội thoại" });
    } catch (err) {
      notify({ type: "error", title: "Lỗi thêm hội thoại", message: err instanceof Error ? err.message : "Thử lại sau." });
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

  async function handleToggleCompleted(id: number) {
    const res = await fetch("/api/dialogues", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "toggle" }),
    });
    if (res.ok) {
      const updated = await res.json();
      setDialogues((prev) =>
        prev.map((d) => (d.id === id ? { ...d, completed_count: updated.completed_count } : d))
      );
      onRefreshTopics();
    }
  }

  function openCreateGrammarModal() {
    setEditingGrammarId(null);
    setGPattern("");
    setGMeaning("");
    setGExplain("");
    setGExKr("");
    setGExVi("");
    setShowGrammarModal(true);
  }

  function openEditGrammarModal(g: Grammar) {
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
    if (!activeTopic || !gPattern.trim() || !gMeaning.trim()) return;

    const payload = {
      topic_id: activeTopic.id,
      level: activeTopic.level,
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
      const saved = await res.json();
      if (!res.ok) throw new Error(saved.error || "Không thể lưu ngữ pháp");

      if (editingGrammarId) {
        setGrammars((prev) => prev.map((g) => (g.id === editingGrammarId ? saved : g)));
      } else {
        setGrammars((prev) => [...prev, saved]);
      }
      setShowGrammarModal(false);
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

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3c3c3c]">Lộ trình Speaking</h1>
          <p className="text-sm font-semibold text-[#777]">
            Chọn một chủ đề trên lộ trình để nghe mẫu và luyện đọc theo
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onGoAiChat}
            className="duo-btn-purple flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold"
          >
            <Sparkles className="h-4 w-4" />
            AI tạo hội thoại
          </button>
          <button
            onClick={() => setShowTopicModal(true)}
            className="duo-btn-green flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold"
          >
            <Plus className="h-4 w-4" />
            Tạo chủ đề
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left: Duolingo Winding Skill Path */}
        <div className="duo-card p-6 lg:col-span-5">
          <h2 className="mb-5 text-center text-sm font-black uppercase tracking-wider text-[#777]">
            Cây kỹ năng chủ đề
          </h2>

          <div className="flex flex-col items-center gap-6 py-2">
            {topics.map((topic, idx) => {
              const theme = COLOR_MAP[topic.color] || COLOR_MAP.green;
              const isSelected = topic.id === selectedTopicId;
              // Zig-zag offset like Duolingo path
              const offsets = ["translate-x-0", "translate-x-4 sm:translate-x-8", "translate-x-0", "-translate-x-4 sm:-translate-x-8"];
              const offsetClass = offsets[idx % offsets.length];

              return (
                <div key={topic.id} className={`flex flex-col items-center transition ${offsetClass}`}>
                  <button
                    onClick={() => {
                      setSelectedTopicId(topic.id);
                      setLessonTopicId(topic.id);
                    }}
                    className={`relative flex h-20 w-20 items-center justify-center rounded-full text-3xl text-white shadow-md transition-transform hover:scale-105 active:translate-y-1 ${theme.node} ${
                      isSelected ? "ring-4 ring-[#ffc800] ring-offset-4" : ""
                    }`}
                  >
                    <span>{topic.icon}</span>
                    {Number(topic.completed_count || 0) > 0 && (
                      <span className="absolute -right-1 -top-1 flex items-center gap-0.5 rounded-full bg-[#58cc02] px-2 py-0.5 text-[11px] font-black text-white shadow ring-2 ring-white">
                        ✓ {topic.completed_count}/{topic.dialogue_count ?? 0}
                      </span>
                    )}
                  </button>
                  <span
                    className={`mt-2 max-w-[160px] text-center text-sm font-extrabold ${
                      isSelected ? "text-[#3c3c3c]" : "text-[#777]"
                    }`}
                  >
                    {topic.title}
                  </span>
                  <span className={`mt-0.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${theme.badge}`}>
                    {topic.level} • {topic.dialogue_count ?? 0} bài
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Topic Banner & Dialogues (Fixed/Sticky on Desktop, hidden on Mobile) */}
        <div className="no-scrollbar hidden space-y-4 lg:sticky lg:top-20 lg:col-span-7 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
          {activeTopic && (
            <>
              <div
                className={`rounded-3xl p-6 text-white shadow-sm ${
                  (COLOR_MAP[activeTopic.color] || COLOR_MAP.green).banner
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-white/25 px-3 py-0.5 text-xs font-black uppercase">
                      {activeTopic.level}
                    </span>
                    <h2 className="mt-2 text-2xl font-black">
                      {activeTopic.icon} {activeTopic.title}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-white/90">
                      {activeTopic.description || "Luyện nghe và nói các mẫu hội thoại thực tế."}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteTopic(activeTopic.id)}
                    className="rounded-xl bg-white/20 p-2 text-white hover:bg-white/30"
                    title="Xóa chủ đề"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowDialogueModal(true)}
                    className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-[#3c3c3c] shadow-sm hover:bg-[#f7f7f7]"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#58cc02]" />
                    Thêm bài hội thoại
                  </button>
                  <button
                    onClick={onGoAiChat}
                    className="flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 text-sm font-black text-white hover:bg-white/30"
                  >
                    <Sparkles className="h-4 w-4" />
                    AI tạo thêm bài
                  </button>
                  <button
                    onClick={openCreateGrammarModal}
                    className="flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 text-sm font-black text-white hover:bg-white/30"
                  >
                    <Plus className="h-4 w-4" />
                    Thêm ngữ pháp
                  </button>
                </div>
              </div>

              {/* Section Switcher: Dialogues vs Grammars */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTopicSection("dialogues")}
                  className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                    topicSection === "dialogues"
                      ? "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]"
                      : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
                  }`}
                >
                  🗣️ Hội thoại ({dialogues.length})
                </button>
                <button
                  onClick={() => setTopicSection("grammars")}
                  className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                    topicSection === "grammars"
                      ? "border-[#ce82ff] bg-[#f3e5ff] text-[#9b51e0]"
                      : "border-[#e5e5e5] bg-white text-[#777] hover:bg-[#f7f7f7]"
                  }`}
                >
                  🧩 Ngữ pháp chủ đề ({grammars.length})
                </button>
              </div>

              {/* Dialogue Cards or Grammar Cards */}
              {loadingDialogues ? (
                <div className="duo-card p-8 text-center font-bold text-[#777]">
                  Đang tải nội dung...
                </div>
              ) : topicSection === "grammars" ? (
                grammars.length === 0 ? (
                  <div className="duo-card p-8 text-center">
                    <BookOpenText className="mx-auto mb-2 h-10 w-10 text-[#ccc]" />
                    <p className="font-extrabold text-[#4b4b4b]">Chủ đề này chưa có ngữ pháp nào</p>
                    <button
                      onClick={openCreateGrammarModal}
                      className="duo-btn-purple mt-3 inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-black"
                    >
                      <Plus className="h-4 w-4" /> Thêm ngữ pháp cho chủ đề
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {grammars.map((g) => (
                      <div key={g.id} className="duo-card p-4 sm:p-5">
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <BookOpenText className="h-5 w-5 shrink-0 text-[#ce82ff]" />
                            <span className="text-lg font-black text-[#3c3c3c]">{g.pattern}</span>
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
                          <p className="mt-1 text-xs font-semibold text-[#666]">{g.explanation}</p>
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
                )
              ) : dialogues.length === 0 ? (
                <div className="duo-card p-8 text-center">
                  <BookOpen className="mx-auto mb-2 h-10 w-10 text-[#ccc]" />
                  <p className="font-extrabold text-[#4b4b4b]">Chưa có hội thoại nào trong chủ đề này</p>
                  <p className="mt-1 text-sm font-semibold text-[#777]">
                    Bạn có thể tự thêm nhiều bài hội thoại hoặc nhờ AI tạo mẫu ngay!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-black uppercase tracking-wider text-[#777]">
                      Danh sách bài hội thoại ({dialogues.length} bài)
                    </span>
                  </div>

                  {dialogues.map((dlg, idx) => {
                    const isExpanded = Boolean(expandedIds[dlg.id]);
                    const lessonNum = dialogues.length - idx;
                    const isDone = dlg.completed_count > 0;
                    return (
                      <div
                        key={dlg.id}
                        className={`duo-card p-4 sm:p-5 ${
                          isDone ? "border-[#bce896] bg-[#f9fff4]" : ""
                        }`}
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
                                title={isDone ? "Bấm để bỏ đánh dấu" : "Đánh dấu đã học"}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {isDone ? "Đã học" : "Chưa học"}
                              </button>
                              <span className="rounded-full bg-[#ddf4ff] px-2.5 py-0.5 text-[11px] font-black text-[#1899d6]">
                                Bài {lessonNum}
                              </span>
                              <h3 className="text-lg font-black text-[#3c3c3c]">{dlg.title}</h3>
                              {dlg.is_ai_generated === 1 && (
                                <span className="rounded-full bg-[#f3e5ff] px-2.5 py-0.5 text-[11px] font-black text-[#9b51e0]">
                                  AI tạo
                                </span>
                              )}
                            </div>
                            {dlg.context && (
                              <p className="mt-1 text-xs font-semibold text-[#777]">{dlg.context}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                setExpandedIds((prev) => ({ ...prev, [dlg.id]: !prev[dlg.id] }))
                              }
                              className="rounded-xl border-2 border-[#e5e5e5] px-2.5 py-1.5 text-xs font-extrabold text-[#777] hover:bg-[#f7f7f7]"
                              title={isExpanded ? "Thu gọn" : "Xem câu thoại"}
                            >
                              <span className="flex items-center gap-1">
                                {dlg.lines.length} câu
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" />
                                )}
                              </span>
                            </button>
                            <button
                              onClick={() => handleDeleteDialogue(dlg.id)}
                              className="rounded-xl p-2 text-[#999] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                              title="Xóa hội thoại"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onStartSpeaking(dlg)}
                              className="duo-btn-green flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-black"
                            >
                              <Mic className="h-4 w-4" />
                              Luyện nói
                            </button>
                          </div>
                        </div>

                        {/* Collapsible Preview lines */}
                        {isExpanded && (
                          <div className="mt-3 space-y-2 rounded-2xl bg-[#f7f7f7] p-3.5">
                            {dlg.lines.map((line, i) => (
                              <div
                                key={line.id ?? i}
                                className="flex items-center justify-between gap-2 rounded-xl border border-[#eaeaea] bg-white px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <span className="mr-2 text-xs font-black text-[#1cb0f6]">
                                    {line.speaker}:
                                  </span>
                                  <span className="text-sm font-bold text-[#3c3c3c]">
                                    {line.korean_text}
                                  </span>
                                  <p className="text-xs font-semibold text-[#777]">
                                    {line.vietnamese_text}
                                  </p>
                                </div>
                                <button
                                  onClick={() => speakKorean(line.korean_text)}
                                  className="shrink-0 rounded-lg p-1.5 text-[#1cb0f6] hover:bg-[#ddf4ff]"
                                  title="Nghe câu này"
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
            </>
          )}
        </div>
      </div>

      {/* Modal: Create Topic */}
      {showTopicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-black">Tạo chủ đề mới</h3>
              <button onClick={() => setShowTopicModal(false)} className="p-1 text-[#777]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                  Tên chủ đề
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="VD: Đi khám bệnh, Phỏng vấn xin việc..."
                  className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#58cc02]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                  Mô tả ngắn
                </label>
                <input
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Mục tiêu giao tiếp của chủ đề này"
                  className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#58cc02]"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                    Biểu tượng
                  </label>
                  <DuoSelect
                    value={newIcon}
                    onChange={setNewIcon}
                    size="sm"
                    accent="green"
                    options={[
                      { value: "🗣️", label: "🗣️ Giao tiếp" },
                      { value: "✈️", label: "✈️ Du lịch" },
                      { value: "🍜", label: "🍜 Ẩm thực" },
                      { value: "💼", label: "💼 Công việc" },
                      { value: "🏥", label: "🏥 Y tế" },
                      { value: "🎬", label: "🎬 Giải trí" },
                      { value: "🏠", label: "🏠 Đời sống" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                    Màu sắc
                  </label>
                  <DuoSelect
                    value={newColor}
                    onChange={(val) =>
                      setNewColor(val as "green" | "blue" | "purple" | "orange")
                    }
                    size="sm"
                    accent="green"
                    options={[
                      { value: "green", label: "🟢 Xanh lá" },
                      { value: "blue", label: "🔵 Xanh dương" },
                      { value: "purple", label: "🟣 Tím" },
                      { value: "orange", label: "🟠 Cam" },
                    ]}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                    Trình độ
                  </label>
                  <DuoSelect
                    value={newLevel}
                    onChange={setNewLevel}
                    size="sm"
                    accent="green"
                    options={TOPIK_LEVELS.map((lvl) => ({ value: lvl, label: lvl }))}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="duo-btn-green w-full rounded-2xl py-3 text-sm font-black"
              >
                Tạo chủ đề
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Create Dialogue Manually */}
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
                placeholder="Tiêu đề hội thoại (VD: Hỏi mua vé tàu KTX)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
              />
              <input
                value={dlgContext}
                onChange={(e) => setDlgContext(e.target.value)}
                placeholder="Ngữ cảnh ngắn (tùy chọn)"
                className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2 text-sm font-semibold outline-none focus:border-[#1cb0f6]"
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-[#777]">Các câu thoại</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDlgLines((prev) => [
                        ...prev,
                        {
                          speaker: prev.length % 2 === 0 ? "A" : "B",
                          korean_text: "",
                          romanization: "",
                          vietnamese_text: "",
                        },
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

              <button
                type="submit"
                className="duo-btn-green w-full rounded-2xl py-3 text-sm font-black"
              >
                Lưu hội thoại
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Create / Edit Grammar */}
      {showGrammarModal && activeTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black">
                {editingGrammarId
                  ? "Chỉnh sửa ngữ pháp"
                  : `Thêm ngữ pháp (${activeTopic.title})`}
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
              <button
                type="submit"
                className="duo-btn-purple w-full rounded-2xl py-3 text-sm font-black"
              >
                {editingGrammarId ? "Cập nhật ngữ pháp" : "Lưu ngữ pháp"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
