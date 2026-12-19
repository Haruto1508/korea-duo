"use client";

import { useEffect, useState } from "react";
import { KeyRound, Save, X } from "lucide-react";

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

export default function SettingsModal({ onClose, onSaved }: Props) {
  const [geminiKey, setGeminiKey] = useState("");
  const [maskedKey, setMaskedKey] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        setHasKey(d.hasGeminiKey);
        setMaskedKey(d.maskedKey || "");
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (geminiKey.trim()) {
        await fetch("/api/settings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ geminiApiKey: geminiKey.trim() }),
        });
      }
      setMsg("Đã lưu cài đặt!");
      onSaved();
      setTimeout(onClose, 600);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#3c3c3c]">Cài đặt học tập & AI</h2>
          <button onClick={onClose} className="rounded-xl p-1.5 text-[#777] hover:bg-[#f0f0f0]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-extrabold text-[#4b4b4b]">
              <KeyRound className="h-4 w-4 text-[#1cb0f6]" />
              Gemini API Key (tùy chọn)
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder={hasKey ? `Đang dùng key: ${maskedKey}` : "AIza..."}
              className="w-full rounded-xl border-2 border-[#e5e5e5] px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#1cb0f6]"
            />
            <p className="mt-1 text-xs font-semibold text-[#777]">
              Dùng để AI tự tạo hội thoại theo chat và nghe trực tiếp giọng đọc của bạn để nhận xét.
            </p>
          </div>

          {msg && <p className="text-sm font-extrabold text-[#58cc02]">{msg}</p>}

          <button
            type="submit"
            disabled={saving}
            className="duo-btn-green flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black"
          >
            <Save className="h-4 w-4" />
            {saving ? "Đang lưu..." : "Lưu cài đặt"}
          </button>
        </form>
      </div>
    </div>
  );
}
