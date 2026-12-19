"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, CheckCircle2, ChevronDown, Heart, Mic, RotateCcw, Trophy, Volume2, XCircle } from "lucide-react";
import { createKoreanRecognizer, speakKorean } from "@/lib/speech-client";
import { Topic, Vocabulary } from "@/types/app";

type QuizMode = "choice" | "listening" | "flashcard" | "speaking";

interface Props {
  topics: Topic[];
  initialTopicFilter?: string;
  lockedTopic?: Topic;
  onStatsUpdated: () => void;
}

export default function QuizArenaView({
  topics,
  initialTopicFilter = "all",
  lockedTopic,
  onStatsUpdated,
}: Props) {
  const [topicFilter, setTopicFilter] = useState(
    lockedTopic ? String(lockedTopic.id) : initialTopicFilter
  );
  const [topicMenuOpen, setTopicMenuOpen] = useState(false);
  const topicMenuRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<QuizMode>("choice");
  const [questionLimit, setQuestionLimit] = useState<string>("10");
  const [vocabs, setVocabs] = useState<Vocabulary[]>([]);
  const [loading, setLoading] = useState(true);

  const [started, setStarted] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<"idle" | "correct" | "wrong">("idle");
  const [flipped, setFlipped] = useState(false);
  const [listeningSpeak, setListeningSpeak] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [finished, setFinished] = useState(false);
  const [autoNextSeconds, setAutoNextSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (lockedTopic) {
      setTopicFilter(String(lockedTopic.id));
    }
  }, [lockedTopic]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (topicMenuRef.current && !topicMenuRef.current.contains(e.target as Node)) {
        setTopicMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/vocabularies?topicId=${topicFilter}`)
      .then((r) => r.json())
      .then((data) => setVocabs(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [topicFilter]);

  const quizItems = useMemo(() => {
    const sorted = [...vocabs].sort((a, b) => a.mastery_level - b.mastery_level);
    if (questionLimit === "all") return sorted;
    return sorted.slice(0, Number(questionLimit));
  }, [vocabs, questionLimit]);

  const currentItem = quizItems[qIndex];

  const options = useMemo(() => {
    if (!currentItem || vocabs.length === 0) return [];
    const others = vocabs
      .filter((v) => v.id !== currentItem.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const pool = [currentItem, ...others].sort(() => Math.random() - 0.5);
    return pool;
  }, [currentItem, vocabs]);

  function startQuiz() {
    setStarted(true);
    setQIndex(0);
    setHearts(5);
    setCorrectCount(0);
    setSelectedAnswer(null);
    setAnswerState("idle");
    setFlipped(false);
    setSpokenText("");
    setFinished(false);
  }

  async function recordResult(vocabId: number, isCorrect: boolean) {
    await fetch(`/api/vocabularies/${vocabId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isCorrect }),
    });
    onStatsUpdated();
  }

  async function handleSelectOption(chosen: Vocabulary) {
    if (answerState !== "idle" || !currentItem) return;
    setSelectedAnswer(chosen.meaning_vi);
    const isCorrect = chosen.id === currentItem.id;
    if (isCorrect) {
      setAnswerState("correct");
      setCorrectCount((c) => c + 1);
    } else {
      setAnswerState("wrong");
      setHearts((h) => Math.max(0, h - 1));
    }
    await recordResult(currentItem.id, isCorrect);
  }

  function handleSpeakQuiz() {
    if (!currentItem) return;
    const rec = createKoreanRecognizer();
    if (!rec) {
      alert("Trình duyệt chưa hỗ trợ Web Speech Recognition. Hãy dùng Chrome/Edge.");
      return;
    }
    setListeningSpeak(true);
    setSpokenText("");
    rec.onresult = async (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript || "";
      setSpokenText(text);
      setListeningSpeak(false);
      const res = await fetch("/api/ai/evaluate-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedText: currentItem.word_kr,
          recognizedText: text,
        }),
      });
      const evalData = await res.json();
      const isOk = evalData.score >= 65;
      setAnswerState(isOk ? "correct" : "wrong");
      if (isOk) setCorrectCount((c) => c + 1);
      else setHearts((h) => Math.max(0, h - 1));
      await recordResult(currentItem.id, isOk);
    };
    rec.onerror = () => setListeningSpeak(false);
    rec.onend = () => setListeningSpeak(false);
    rec.start();
  }

  const nextQuestion = useCallback(() => {
    if (qIndex + 1 >= quizItems.length || hearts === 0) {
      setFinished(true);
      setAutoNextSeconds(null);
      return;
    }
    setQIndex((i) => i + 1);
    setSelectedAnswer(null);
    setAnswerState("idle");
    setFlipped(false);
    setSpokenText("");
    setAutoNextSeconds(null);
  }, [qIndex, quizItems.length, hearts]);

  const prevQuestion = useCallback(() => {
    if (qIndex <= 0) return;
    setQIndex((i) => i - 1);
    setSelectedAnswer(null);
    setAnswerState("idle");
    setFlipped(false);
    setSpokenText("");
    setAutoNextSeconds(null);
  }, [qIndex]);

  // Auto-advance after 5s when an answer is evaluated
  useEffect(() => {
    if (answerState === "idle") {
      setAutoNextSeconds(null);
      return;
    }
    setAutoNextSeconds(5);
    const interval = setInterval(() => {
      setAutoNextSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(interval);
          nextQuestion();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [answerState, nextQuestion]);

  // Keyboard shortcuts for Flashcard mode: Space to flip, Left/Right arrows to navigate
  useEffect(() => {
    if (!started || finished || mode !== "flashcard") return;
    function handleKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        nextQuestion();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        prevQuestion();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [started, finished, mode, nextQuestion, prevQuestion]);

  if (!started) {
    return (
      <div className="space-y-6">
        {!lockedTopic && (
          <div>
            <h1 className="text-2xl font-black text-[#3c3c3c]">Đấu trường Quiz</h1>
            <p className="text-sm font-semibold text-[#777]">
              Chọn chủ đề và chế độ ôn tập để nâng cấp độ ghi nhớ từ vựng
            </p>
          </div>
        )}

        <div className="duo-card space-y-5 p-6">
          {!lockedTopic && (
            <div ref={topicMenuRef} className="relative max-w-md">
              <label className="mb-2 block text-xs font-extrabold uppercase text-[#777]">
                1. Chọn nguồn từ vựng
              </label>
              <button
                type="button"
                onClick={() => setTopicMenuOpen((o) => !o)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-b-4 bg-white px-4 py-3 text-left text-sm font-extrabold transition ${
                  topicMenuOpen
                    ? "border-[#1cb0f6] bg-[#f4fbff] text-[#1899d6]"
                    : "border-[#e5e5e5] text-[#3c3c3c] hover:bg-[#f7f7f7]"
                }`}
              >
                <span className="truncate">
                  {topicFilter === "all"
                    ? "📚 Tất cả chủ đề"
                    : (() => {
                        const found = topics.find((t) => String(t.id) === topicFilter);
                        return found ? `${found.icon} ${found.title}` : "📚 Tất cả chủ đề";
                      })()}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#777] transition-transform ${
                    topicMenuOpen ? "rotate-180 text-[#1cb0f6]" : ""
                  }`}
                />
              </button>

              {topicMenuOpen && (
                <div className="absolute left-0 right-0 z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl border-2 border-[#e5e5e5] bg-white p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setTopicFilter("all");
                      setTopicMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-extrabold transition ${
                      topicFilter === "all"
                        ? "bg-[#ddf4ff] text-[#1899d6]"
                        : "text-[#3c3c3c] hover:bg-[#f7f7f7]"
                    }`}
                  >
                    <span>📚 Tất cả chủ đề</span>
                    {topicFilter === "all" && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                  {topics.map((t) => {
                    const active = topicFilter === String(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTopicFilter(String(t.id));
                          setTopicMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${
                          active
                            ? "bg-[#ddf4ff] font-extrabold text-[#1899d6]"
                            : "text-[#3c3c3c] hover:bg-[#f7f7f7]"
                        }`}
                      >
                        <span className="truncate">
                          {t.icon} {t.title}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          <span className="rounded-full bg-[#f0f0f0] px-2 py-0.5 text-[11px] font-bold text-[#666]">
                            {t.vocab_count ?? 0} từ
                          </span>
                          {active && <Check className="h-4 w-4 text-[#1899d6]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase text-[#777]">
              {lockedTopic ? "Chọn chế độ Quiz cho bài học" : "2. Chọn chế độ Quiz"}
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { id: "choice", title: "Trắc nghiệm Hàn → Việt", desc: "Nhìn từ tiếng Hàn chọn nghĩa đúng", icon: "📝" },
                { id: "listening", title: "Nghe & Chọn nghĩa", desc: "Nghe phát âm tiếng Hàn rồi chọn đáp án", icon: "🎧" },
                { id: "flashcard", title: "Flashcard lật thẻ", desc: "Ôn nhanh mặt trước/sau + tự đánh giá", icon: "🃏" },
                { id: "speaking", title: "Speaking Quiz", desc: "Nhìn nghĩa Việt → Bấm Mic đọc tiếng Hàn", icon: "🎤" },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as QuizMode)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${
                    mode === m.id
                      ? "border-[#1cb0f6] bg-[#ddf4ff]/60"
                      : "border-[#e5e5e5] bg-white hover:bg-[#f7f7f7]"
                  }`}
                >
                  <div className="text-xl">{m.icon}</div>
                  <div className="mt-1 font-black text-[#3c3c3c]">{m.title}</div>
                  <div className="text-xs font-semibold text-[#777]">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase text-[#777]">
              {lockedTopic ? "Số câu / Số thẻ ôn tập" : "3. Chọn số câu / số thẻ"}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "5", label: "5 câu" },
                { value: "10", label: "10 câu (mặc định)" },
                { value: "20", label: "20 câu" },
                { value: "30", label: "30 câu" },
                { value: "all", label: `Làm hết (${vocabs.length} từ)` },
              ].map((opt) => {
                const active = questionLimit === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setQuestionLimit(opt.value)}
                    className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                      active
                        ? "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]"
                        : "border-[#e5e5e5] bg-white text-[#666] hover:bg-[#f7f7f7]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={startQuiz}
            disabled={loading || quizItems.length < 2}
            className="duo-btn-green w-full rounded-2xl py-3.5 text-base font-black disabled:opacity-50"
          >
            {loading
              ? "Đang chuẩn bị..."
              : quizItems.length < 2
              ? "Cần ít nhất 2 từ vựng để bắt đầu Quiz"
              : `Bắt đầu Quiz (${quizItems.length} câu)`}
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="duo-card mx-auto max-w-lg p-8 text-center">
        <Trophy className="mx-auto mb-3 h-16 w-16 text-[#ffc800]" />
        <h2 className="text-2xl font-black text-[#3c3c3c]">
          {hearts === 0 ? "Hết tim mất rồi!" : "Hoàn thành bài Quiz!"}
        </h2>
        <p className="mt-2 text-base font-bold text-[#777]">
          Bạn trả lời đúng <span className="text-[#58cc02]">{correctCount}/{quizItems.length}</span> câu
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <div>
            <label className="mb-2 block text-xs font-extrabold uppercase text-[#777]">
              {lockedTopic ? "Số câu / Số thẻ ôn tập" : "3. Chọn số câu / số thẻ"}
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: "5", label: "5 câu" },
                { value: "10", label: "10 câu (mặc định)" },
                { value: "20", label: "20 câu" },
                { value: "30", label: "30 câu" },
                { value: "all", label: `Làm hết (${vocabs.length} từ)` },
              ].map((opt) => {
                const active = questionLimit === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setQuestionLimit(opt.value)}
                    className={`rounded-2xl border-2 px-4 py-2 text-xs font-black transition ${
                      active
                        ? "border-[#58cc02] bg-[#d7ffb8] text-[#46a302]"
                        : "border-[#e5e5e5] bg-white text-[#666] hover:bg-[#f7f7f7]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={startQuiz}
            className="duo-btn-green flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-black"
          >
            <RotateCcw className="h-4 w-4" /> Chơi lại
          </button>
          <button
            onClick={() => setStarted(false)}
            className="duo-btn-outline rounded-2xl px-6 py-3 text-sm font-black"
          >
            Đổi chế độ
          </button>
        </div>
      </div>
    );
  }

  const progress = Math.round(((qIndex + 1) / quizItems.length) * 100);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Top Quiz Bar */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setStarted(false)}
          className="rounded-xl border-2 border-[#e5e5e5] px-3 py-1.5 text-xs font-extrabold text-[#777] hover:bg-[#f7f7f7]"
        >
          Thoát
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#e5e5e5]">
          <div
            className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center gap-1 font-black text-[#ff4b4b]">
          <Heart className="h-5 w-5 fill-current" />
          <span>{hearts}</span>
        </div>
      </div>

      {/* Question Card */}
      {currentItem && (
        <div key={currentItem.id} className="duo-card duo-slide-up p-6 sm:p-8">
          {mode === "flashcard" ? (
            <div className="text-center">
              <div
                onClick={() => setFlipped((f) => !f)}
                className="duo-flip-perspective cursor-pointer select-none"
              >
                <div className={`duo-flip-inner ${flipped ? "is-flipped" : ""}`}>
                  {/* Front */}
                  <div className="duo-flip-face flex flex-col items-center justify-center rounded-3xl border-2 border-b-4 border-[#1cb0f6] bg-[#f4fbff] p-8 transition hover:bg-[#eaf7ff]">
                    <p className="text-xs font-extrabold uppercase text-[#1899d6]">
                      Bấm vào thẻ hoặc nhấn Space để lật nghĩa
                    </p>
                    <p className="mt-4 text-4xl font-black text-[#3c3c3c]">{currentItem.word_kr}</p>
                    {currentItem.romanization && (
                      <p className="mt-2 text-sm font-bold text-[#1cb0f6]">
                        {currentItem.romanization}
                      </p>
                    )}
                  </div>

                  {/* Back */}
                  <div className="duo-flip-face duo-flip-back flex flex-col items-center justify-center rounded-3xl border-2 border-b-4 border-[#58cc02] bg-[#f4ffeb] p-8">
                    <p className="text-xs font-extrabold uppercase text-[#46a302]">Nghĩa tiếng Việt</p>
                    <p className="mt-3 text-2xl font-black text-[#46a302]">{currentItem.meaning_vi}</p>
                    {currentItem.example_kr && (
                      <p className="mt-3 text-sm font-bold text-[#4b4b4b]">{currentItem.example_kr}</p>
                    )}
                    {currentItem.example_vi && (
                      <p className="mt-1 text-xs font-semibold text-[#777]">{currentItem.example_vi}</p>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[11px] font-bold text-[#999]">
                ⌨️ Phím tắt: <span className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[#555]">Space</span> lật thẻ •{" "}
                <span className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[#555]">←</span>{" "}
                <span className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[#555]">→</span> chuyển thẻ
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  onClick={prevQuestion}
                  disabled={qIndex === 0}
                  className="duo-btn-outline rounded-2xl px-4 py-2.5 text-sm font-black disabled:opacity-40"
                >
                  ← Trước
                </button>
                <button
                  onClick={() => speakKorean(currentItem.word_kr)}
                  className="duo-btn-blue flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-black"
                >
                  <Volume2 className="h-4 w-4" /> Nghe
                </button>
                <button
                  onClick={async () => {
                    await recordResult(currentItem.id, false);
                    nextQuestion();
                  }}
                  className="duo-btn-outline rounded-2xl px-5 py-2.5 text-sm font-black text-[#ea2b2b]"
                >
                  Chưa nhớ
                </button>
                <button
                  onClick={async () => {
                    setCorrectCount((c) => c + 1);
                    await recordResult(currentItem.id, true);
                    nextQuestion();
                  }}
                  className="duo-btn-green rounded-2xl px-5 py-2.5 text-sm font-black"
                >
                  Đã thuộc!
                </button>
                <button
                  onClick={nextQuestion}
                  className="duo-btn-outline rounded-2xl px-4 py-2.5 text-sm font-black"
                >
                  Sau →
                </button>
              </div>
            </div>
          ) : mode === "speaking" ? (
            <div className="text-center">
              <p className="text-xs font-extrabold uppercase text-[#777]">
                Hãy đọc từ tiếng Hàn tương ứng với nghĩa sau:
              </p>
              <p className="mt-3 text-3xl font-black text-[#3c3c3c]">{currentItem.meaning_vi}</p>
              <button
                onClick={() => speakKorean(currentItem.word_kr)}
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#1cb0f6] hover:underline"
              >
                <Volume2 className="h-3.5 w-3.5" /> Gợi ý nghe mẫu
              </button>

              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleSpeakQuiz}
                  disabled={listeningSpeak || answerState !== "idle"}
                  className={`duo-btn-green flex items-center gap-2 rounded-2xl px-8 py-4 text-base font-black ${
                    listeningSpeak ? "animate-pulse" : ""
                  }`}
                >
                  <Mic className="h-5 w-5" />
                  {listeningSpeak ? "Đang nghe..." : "Bấm để đọc"}
                </button>
              </div>

              {spokenText && (
                <p className="mt-4 text-sm font-bold text-[#555]">
                  Bạn đã đọc: <span className="text-[#3c3c3c]">{spokenText}</span> (Đáp án:{" "}
                  {currentItem.word_kr})
                </p>
              )}
            </div>
          ) : (
            <div>
              <p className="mb-3 text-xs font-extrabold uppercase text-[#777]">
                {mode === "listening" ? "Nghe và chọn nghĩa tiếng Việt đúng" : "Chọn nghĩa đúng của từ sau"}
              </p>

              <div className="mb-6 flex items-center gap-4">
                <button
                  onClick={() => speakKorean(currentItem.word_kr)}
                  className="duo-btn-blue flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                >
                  <Volume2 className="h-6 w-6" />
                </button>
                {mode === "choice" ? (
                  <div>
                    <p className="text-3xl font-black text-[#3c3c3c]">{currentItem.word_kr}</p>
                    {currentItem.romanization && (
                      <p className="text-sm font-bold text-[#1cb0f6]">{currentItem.romanization}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-base font-bold text-[#777]">Bấm loa để nghe phát âm tiếng Hàn</p>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {options.map((opt) => {
                  const isPicked = selectedAnswer === opt.meaning_vi;
                  const isRight = opt.id === currentItem.id;
                  let style = "duo-btn-outline";
                  if (answerState !== "idle") {
                    if (isRight) style = "border-2 border-[#58cc02] bg-[#d7ffb8] text-[#46a302]";
                    else if (isPicked) style = "border-2 border-[#ff4b4b] bg-[#ffdfe0] text-[#ea2b2b]";
                  }
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt)}
                      disabled={answerState !== "idle"}
                      className={`rounded-2xl p-4 text-left text-base font-extrabold transition ${style}`}
                    >
                      {opt.meaning_vi}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Answer Feedback & Next Button (Auto-advance 5s) */}
          {answerState !== "idle" && (
            <div
              className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${
                answerState === "correct" ? "duo-pop bg-[#d7ffb8]" : "duo-shake bg-[#ffdfe0]"
              }`}
            >
              <div className="flex items-center gap-2">
                {answerState === "correct" ? (
                  <CheckCircle2 className="h-6 w-6 text-[#46a302]" />
                ) : (
                  <XCircle className="h-6 w-6 text-[#ea2b2b]" />
                )}
                <span
                  className={`font-black ${
                    answerState === "correct" ? "text-[#46a302]" : "text-[#ea2b2b]"
                  }`}
                >
                  {answerState === "correct"
                    ? "Chính xác!"
                    : `Chưa đúng! Đáp án: ${currentItem.word_kr} (${currentItem.meaning_vi})`}
                </span>
              </div>
              <button
                onClick={nextQuestion}
                className="duo-btn-green rounded-2xl px-6 py-2.5 text-sm font-black"
              >
                Tiếp tục {autoNextSeconds !== null ? `(${autoNextSeconds}s)` : ""}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
