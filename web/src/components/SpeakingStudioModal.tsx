"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { createKoreanRecognizer, speakKorean, SpeechRecognitionLike } from "@/lib/speech-client";
import { Dialogue, SpeechEvaluation } from "@/types/app";

interface Props {
  dialogue: Dialogue;
  onClose: () => void;
  onStatsUpdated: () => void;
}

export default function SpeakingStudioModal({ dialogue, onClose, onStatsUpdated }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [practicedIndices, setPracticedIndices] = useState<number[]>([]);
  const [speechRate, setSpeechRate] = useState(0.95);
  const [showRomanization, setShowRomanization] = useState(true);
  const [roleplaySpeaker, setRoleplaySpeaker] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceBars, setVoiceBars] = useState<number[]>(() => Array(20).fill(18));
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeechEvaluation | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [manualTranscript, setManualTranscript] = useState("");
  const [speechError, setSpeechError] = useState("");

  const recognizerRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognizedRef = useRef<string>("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordedSecondsRef = useRef<number>(0);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);

  const lines = dialogue.lines || [];
  const currentLine = lines[currentIndex];
  const speakers = Array.from(new Set(lines.map((l) => l.speaker)));

  function stopVisualizer() {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setVoiceBars(Array(20).fill(18));
  }

  useEffect(() => {
    return () => {
      stopVisualizer();
      recognizerRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  // Auto-play AI's turn in Roleplay mode
  useEffect(() => {
    if (!currentLine || !roleplaySpeaker) return;
    if (currentLine.speaker !== roleplaySpeaker) {
      speakKorean(currentLine.korean_text, speechRate);
    }
  }, [currentIndex, roleplaySpeaker, currentLine, speechRate]);

  if (!currentLine) return null;

  const progress =
    lines.length > 0 ? Math.round((practicedIndices.length / lines.length) * 100) : 0;

  async function submitEvaluation(transcript: string, audioBlob?: Blob) {
    setIsEvaluating(true);
    setSpeechError("");
    try {
      let audioBase64 = "";
      let mimeType = "audio/webm";
      if (audioBlob && audioBlob.size > 0) {
        mimeType = audioBlob.type || "audio/webm";
        const buffer = await audioBlob.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = "";
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        audioBase64 = btoa(binary);
      }

      const res = await fetch("/api/ai/evaluate-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineId: currentLine.id,
          dialogueId: dialogue.id,
          expectedText: currentLine.korean_text,
          recognizedText: transcript,
          audioBase64,
          mimeType,
        }),
      });
      const data = await res.json();
      setEvaluation(data);
      setPracticedIndices((prev) => (prev.includes(currentIndex) ? prev : [...prev, currentIndex]));
      onStatsUpdated();
    } catch {
      setSpeechError("Có lỗi khi chấm điểm phát âm. Hãy thử lại.");
    } finally {
      setIsEvaluating(false);
    }
  }

  async function startRecording() {
    setEvaluation(null);
    setSpeechError("");
    setIsPlayingBack(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setRecordingSeconds(0);
    recordedSecondsRef.current = 0;
    recognizedRef.current = "";
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      // Start Web Audio API live voice visualizer
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        audioCtxRef.current = ctx;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const nextBars = Array.from({ length: 20 }, (_, i) => {
            const val = dataArray[i % dataArray.length] || 0;
            return Math.max(15, Math.min(100, Math.round((val / 200) * 100)));
          });
          setVoiceBars(nextBars);
          animFrameRef.current = requestAnimationFrame(updateBars);
        };
        updateBars();
      } catch {
        // Fallback if Web Audio API is unavailable
      }

      timerRef.current = setInterval(() => {
        recordedSecondsRef.current += 1;
        setRecordingSeconds(recordedSecondsRef.current);
      }, 1000);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stopVisualizer();
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrl(url);
        setAudioDuration(Math.max(1, recordedSecondsRef.current));
        submitEvaluation(recognizedRef.current, blob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();

      // Start Web Speech API in parallel for instant Hangul transcript
      const rec = createKoreanRecognizer();
      if (rec) {
        recognizerRef.current = rec;
        rec.onresult = (event) => {
          const text = event.results?.[0]?.[0]?.transcript || "";
          recognizedRef.current = text;
        };
        rec.onerror = () => {
          // Audio blob will still be evaluated if Gemini key exists, or user can see notice
        };
        try {
          rec.start();
        } catch {
          // Ignore if already started
        }
      }

      setIsRecording(true);
    } catch {
      setSpeechError(
        "Không truy cập được Micro. Hãy cấp quyền Micro trên trình duyệt hoặc nhập câu tiếng Hàn bên dưới để kiểm tra."
      );
    }
  }

  function stopRecording() {
    setIsRecording(false);
    stopVisualizer();
    try {
      recognizerRef.current?.stop();
    } catch {
      // Ignore
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  function formatTime(sec: number) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function togglePlayback() {
    const audio = playbackAudioRef.current;
    if (!audio) return;
    if (isPlayingBack) {
      audio.pause();
      setIsPlayingBack(false);
    } else {
      audio.play().catch(() => {});
      setIsPlayingBack(true);
    }
  }

  function goToLine(idx: number) {
    if (idx > currentIndex) {
      setPracticedIndices((prev) => (prev.includes(currentIndex) ? prev : [...prev, currentIndex]));
    }
    setCurrentIndex(idx);
    setEvaluation(null);
    setSpeechError("");
    setManualTranscript("");
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
      setRecordedAudioUrl(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Top Duolingo Progress Header */}
        <div className="flex items-center gap-4 border-b-2 border-[#e5e5e5] px-5 py-4">
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-[#777] hover:bg-[#f0f0f0]"
            aria-label="Đóng"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#e5e5e5]">
            <div
              className="h-full rounded-full bg-[#58cc02] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-extrabold text-[#58cc02]">
            {currentIndex + 1} / {lines.length}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {/* Dialogue Title & Mode Switcher */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-[#3c3c3c]">{dialogue.title}</h2>
              {dialogue.context && <p className="text-sm font-semibold text-[#777]">{dialogue.context}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowRomanization((v) => !v)}
                className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                  showRomanization
                    ? "border-[#1cb0f6] bg-[#ddf4ff] text-[#1899d6]"
                    : "border-[#e5e5e5] bg-white text-[#777]"
                }`}
              >
                Phiên âm
              </button>

              <div className="flex items-center gap-2 rounded-xl border-2 border-[#e5e5e5] bg-[#f7f7f7] px-3 py-1.5">
                <span className="text-xs font-extrabold text-[#777]">Tốc độ:</span>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.05}
                  value={speechRate}
                  onChange={(e) => setSpeechRate(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-[#1cb0f6]"
                  aria-label="Thanh kéo tốc độ nói"
                />
                <span className="min-w-[38px] text-right text-xs font-black text-[#1899d6]">
                  {speechRate.toFixed(2).replace(/\.00$/, ".0")}x
                </span>
              </div>
            </div>
          </div>

          {/* Roleplay selector */}
          {speakers.length > 1 && (
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl bg-[#f7f7f7] p-3">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[#777]">
                Chế độ:
              </span>
              <button
                onClick={() => setRoleplaySpeaker(null)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                  roleplaySpeaker === null
                    ? "bg-[#58cc02] text-white"
                    : "bg-white text-[#4b4b4b] border border-[#e5e5e5]"
                }`}
              >
                Đọc theo tất cả
              </button>
              {speakers.map((sp) => (
                <button
                  key={sp}
                  onClick={() => setRoleplaySpeaker(sp)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    roleplaySpeaker === sp
                      ? "bg-[#ce82ff] text-white"
                      : "bg-white text-[#4b4b4b] border border-[#e5e5e5]"
                  }`}
                >
                  Đóng vai: {sp}
                </button>
              ))}
            </div>
          )}

          {/* Active Sentence Card */}
          <div className="duo-card mb-6 p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="rounded-full bg-[#ddf4ff] px-3 py-1 text-xs font-black text-[#1899d6]">
                {currentLine.speaker}
                {roleplaySpeaker === currentLine.speaker && " (Lượt của bạn)"}
              </span>
              <button
                onClick={() => speakKorean(currentLine.korean_text, speechRate)}
                className="duo-btn-blue flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold"
              >
                <Volume2 className="h-4 w-4" />
                Nghe mẫu
              </button>
            </div>

            <p className="mb-2 text-2xl font-black leading-snug text-[#3c3c3c] sm:text-3xl">
              {currentLine.korean_text}
            </p>
            {showRomanization && currentLine.romanization && (
              <p className="mb-2 text-base font-bold text-[#1cb0f6]">{currentLine.romanization}</p>
            )}
            <p className="text-base font-semibold text-[#777]">{currentLine.vietnamese_text}</p>
          </div>

          {/* Recording Controls */}
          <div className="mb-6 flex flex-col items-center gap-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                disabled={isEvaluating}
                className="duo-btn-green flex items-center gap-3 rounded-2xl px-8 py-4 text-lg font-black disabled:opacity-60"
              >
                <Mic className="h-6 w-6" />
                {isEvaluating ? "Đang chấm điểm..." : "Nhấn để đọc theo"}
              </button>
            ) : (
              <div className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-[#ffdfe0] bg-[#fff5f5] p-4">
                {/* Live Voice Level Visualizer */}
                <div className="flex items-center gap-3">
                  <span className="inline-block h-3 w-3 animate-ping rounded-full bg-[#ff4b4b]" />
                  <span className="text-sm font-black text-[#ea2b2b]">
                    Đang ghi nhận giọng đọc... {formatTime(recordingSeconds)}
                  </span>
                </div>
                <div className="flex h-12 items-center justify-center gap-1.5">
                  {voiceBars.map((h, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 rounded-full bg-[#ff4b4b] transition-all duration-75"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                <button
                  onClick={stopRecording}
                  className="duo-btn-red flex items-center gap-2.5 rounded-2xl px-7 py-3 text-base font-black"
                >
                  <Square className="h-4 w-4 fill-current" />
                  Dừng & Chấm điểm
                </button>
              </div>
            )}

            {recordedAudioUrl && (
              <div className="w-full rounded-2xl border-2 border-[#e5e5e5] bg-[#f7f7f7] p-4">
                <audio
                  ref={playbackAudioRef}
                  src={recordedAudioUrl}
                  onLoadedMetadata={(e) => {
                    const d = e.currentTarget.duration;
                    if (Number.isFinite(d) && d > 0) setAudioDuration(d);
                  }}
                  onTimeUpdate={(e) => {
                    const el = e.currentTarget;
                    setAudioCurrentTime(el.currentTime);
                    if (Number.isFinite(el.duration) && el.duration > 0) {
                      setAudioDuration(el.duration);
                    }
                  }}
                  onEnded={() => {
                    setIsPlayingBack(false);
                    setAudioCurrentTime(0);
                  }}
                  className="hidden"
                />
                <div className="mb-2 text-xs font-extrabold text-[#4b4b4b]">
                  Nghe lại giọng của bạn:
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlayback}
                    className="duo-btn-blue flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    title={isPlayingBack ? "Tạm dừng" : "Phát nghe lại"}
                  >
                    {isPlayingBack ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="h-5 w-5 fill-current" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={audioDuration > 0 ? audioDuration : 1}
                    step={0.01}
                    value={Math.min(audioCurrentTime, audioDuration > 0 ? audioDuration : 1)}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setAudioCurrentTime(val);
                      if (playbackAudioRef.current) {
                        playbackAudioRef.current.currentTime = val;
                      }
                    }}
                    className="h-2.5 flex-1 cursor-pointer accent-[#1cb0f6]"
                    aria-label="Thanh kéo nghe lại ghi âm"
                  />
                  <span className="min-w-[74px] text-right text-xs font-black text-[#4b4b4b]">
                    {formatTime(audioCurrentTime)} / {formatTime(audioDuration)}
                  </span>
                </div>
              </div>
            )}

            {speechError && (
              <div className="w-full rounded-2xl border-2 border-[#ffdfe0] bg-[#fff5f5] p-4 text-sm font-bold text-[#ea2b2b]">
                {speechError}
              </div>
            )}

            {/* Evaluation Result Banner */}
            {evaluation && (
              <div
                className={`w-full rounded-2xl border-2 p-5 ${
                  evaluation.score >= 75
                    ? "border-[#58cc02] bg-[#d7ffb8]/50"
                    : "border-[#ffc800] bg-[#fff5cc]/60"
                }`}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`h-6 w-6 ${
                        evaluation.score >= 75 ? "text-[#58a700]" : "text-[#e5a900]"
                      }`}
                    />
                    <span className="text-xl font-black text-[#3c3c3c]">
                      Điểm phát âm: {evaluation.score}%
                    </span>
                  </div>
                </div>

                {/* Word-by-word highlight */}
                <div className="mb-3 flex flex-wrap gap-2">
                  {evaluation.words.map((w, idx) => (
                    <span
                      key={idx}
                      className={`rounded-xl px-3 py-1 text-sm font-extrabold ${
                        w.matched
                          ? "bg-[#58cc02] text-white"
                          : "bg-[#ffdfe0] text-[#ea2b2b]"
                      }`}
                    >
                      {w.expected}
                    </span>
                  ))}
                </div>

                {evaluation.recognizedText && (
                  <p className="mb-1 text-xs font-bold text-[#555]">
                    Hệ thống nghe được: <span className="text-[#3c3c3c]">{evaluation.recognizedText}</span>
                  </p>
                )}
                <p className="flex items-start gap-1.5 text-sm font-bold text-[#3c3c3c]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#1cb0f6]" />
                  <span>{evaluation.feedback}</span>
                </p>
              </div>
            )}

            {/* Quick manual fallback if browser mic isn't used */}
            <details className="w-full text-xs text-[#777]">
              <summary className="cursor-pointer font-bold hover:text-[#3c3c3c]">
                Hoặc kiểm tra bằng cách nhập/dán chữ Hangul
              </summary>
              <div className="mt-2 flex gap-2">
                <input
                  value={manualTranscript}
                  onChange={(e) => setManualTranscript(e.target.value)}
                  placeholder="Nhập câu tiếng Hàn bạn vừa đọc..."
                  className="flex-1 rounded-xl border-2 border-[#e5e5e5] px-3 py-2 text-sm font-semibold text-[#3c3c3c] outline-none focus:border-[#1cb0f6]"
                />
                <button
                  onClick={() => submitEvaluation(manualTranscript)}
                  disabled={!manualTranscript.trim() || isEvaluating}
                  className="duo-btn-blue rounded-xl px-4 py-2 text-xs font-extrabold disabled:opacity-50"
                >
                  Chấm
                </button>
              </div>
            </details>
          </div>

          {/* Mini Dialogue Timeline */}
          <div className="space-y-2 border-t-2 border-[#f0f0f0] pt-4">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#777]">
              Toàn bộ câu trong hội thoại
            </p>
            <div className="grid gap-2">
              {lines.map((l, idx) => (
                <button
                  key={l.id ?? idx}
                  onClick={() => goToLine(idx)}
                  className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-left transition ${
                    idx === currentIndex
                      ? "border-[#1cb0f6] bg-[#ddf4ff]/50"
                      : "border-[#e5e5e5] bg-white hover:bg-[#f7f7f7]"
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <span className="mr-2 text-xs font-black text-[#1899d6]">{l.speaker}:</span>
                    <span className="text-sm font-bold text-[#3c3c3c]">{l.korean_text}</span>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#777]">Câu {idx + 1}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#e5e5e5] bg-[#f7f7f7] px-4 py-3 sm:px-5 sm:py-4">
          <button
            onClick={() => goToLine(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="duo-btn-outline rounded-xl px-5 py-2.5 text-sm font-extrabold disabled:opacity-40"
          >
            Câu trước
          </button>
          <button
            onClick={() => goToLine(currentIndex)}
            className="flex items-center gap-1.5 text-sm font-extrabold text-[#777] hover:text-[#3c3c3c]"
          >
            <RotateCcw className="h-4 w-4" /> Làm lại câu này
          </button>
          {currentIndex < lines.length - 1 ? (
            <button
              onClick={() => goToLine(currentIndex + 1)}
              className="duo-btn-green rounded-xl px-6 py-2.5 text-sm font-extrabold"
            >
              Câu tiếp theo
            </button>
          ) : (
            <button
              onClick={async () => {
                await fetch("/api/dialogues", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: dialogue.id, action: "complete" }),
                });
                onClose();
              }}
              className="duo-btn-green rounded-xl px-6 py-2.5 text-sm font-extrabold"
            >
              Hoàn thành bài ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
