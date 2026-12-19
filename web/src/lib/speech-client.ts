"use client";

let currentAudio: HTMLAudioElement | null = null;

export function speakKorean(text: string, rate = 0.95): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !text.trim()) {
      resolve();
      return;
    }

    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const isSlow = rate <= 0.72;
    const url = `/api/tts?text=${encodeURIComponent(text.trim())}&slow=${isSlow ? "1" : "0"}`;

    const audio = new Audio(url);
    currentAudio = audio;
    // If using Google's built-in slow speed, keep playbackRate near 0.92; otherwise apply requested rate
    audio.playbackRate = isSlow ? Math.max(0.8, rate / 0.7) : Math.max(0.5, Math.min(1.5, rate));

    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      fallbackWebSpeech(text, rate).then(resolve);
    };

    audio.play().catch(() => {
      fallbackWebSpeech(text, rate).then(resolve);
    });
  });
}

function fallbackWebSpeech(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR";
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const koVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("ko")) ||
      voices.find((v) => v.lang.toLowerCase().includes("kr"));
    if (koVoice) {
      utterance.voice = koVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createKoreanRecognizer(): SpeechRecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = "ko-KR";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.continuous = false;
  return rec;
}
