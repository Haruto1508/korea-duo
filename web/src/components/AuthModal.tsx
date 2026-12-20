"use client";

import { useState } from "react";
import { Lock, LogIn, User, UserPlus, X } from "lucide-react";
import { useFeedback } from "@/components/FeedbackProvider";
import { AuthUser } from "@/types/app";

interface Props {
  onClose: () => void;
  onAuthenticated: (user: AuthUser) => void;
}

export default function AuthModal({ onClose, onAuthenticated }: Props) {
  const { notify } = useFeedback();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          displayName: mode === "register" ? displayName : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại");
        return;
      }

      onAuthenticated(data.user);
      notify({
        type: "success",
        title: mode === "login" ? "Đăng nhập thành công!" : "Tạo tài khoản thành công!",
        message: `Xin chào ${data.user.display_name}. Tiến độ học của bạn sẽ được lưu riêng cho tài khoản "${data.user.username}".`,
      });
      onClose();
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
      <div className="duo-pop w-full max-w-md rounded-3xl border-2 border-[#e5e5e5] bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black text-[#3c3c3c]">
            {mode === "login" ? "Đăng nhập lưu tiến độ" : "Tạo tài khoản mới"}
          </h2>
          <button onClick={onClose} className="rounded-xl p-1.5 text-[#777] hover:bg-[#f0f0f0]">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-[#f7f7f7] p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-xl py-2 text-xs font-black transition ${
              mode === "login"
                ? "bg-white text-[#1cb0f6] shadow-sm"
                : "text-[#777] hover:text-[#3c3c3c]"
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded-xl py-2 text-xs font-black transition ${
              mode === "register"
                ? "bg-white text-[#58cc02] shadow-sm"
                : "text-[#777] hover:text-[#3c3c3c]"
            }`}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#777]">
              <User className="h-3.5 w-3.5" /> Tên đăng nhập (Username)
            </label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="VD: minho_99"
              className="w-full rounded-2xl border-2 border-[#e5e5e5] px-4 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase text-[#777]">
                Tên hiển thị (tùy chọn)
              </label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="VD: Thái Vinh"
                className="w-full rounded-2xl border-2 border-[#e5e5e5] px-4 py-2.5 text-sm font-bold outline-none focus:border-[#58cc02]"
              />
            </div>
          )}

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#777]">
              <Lock className="h-3.5 w-3.5" /> Mật khẩu
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 4 ký tự"
              className="w-full rounded-2xl border-2 border-[#e5e5e5] px-4 py-2.5 text-sm font-bold outline-none focus:border-[#1cb0f6]"
            />
          </div>

          {error && (
            <div className="rounded-xl border-2 border-[#ffdfe0] bg-[#fff5f5] px-3.5 py-2 text-xs font-bold text-[#ea2b2b]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black disabled:opacity-50 ${
              mode === "login" ? "duo-btn-blue" : "duo-btn-green"
            }`}
          >
            {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {submitting
              ? "Đang xử lý..."
              : mode === "login"
              ? "Đăng nhập"
              : "Tạo tài khoản & Đăng nhập"}
          </button>
        </form>
      </div>
    </div>
  );
}
