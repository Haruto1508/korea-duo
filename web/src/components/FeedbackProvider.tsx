"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

type NoticeType = "success" | "error" | "info";

interface NoticeState {
  type: NoticeType;
  title: string;
  message?: string;
}

interface ConfirmState {
  title: string;
  message: string;
  confirmLabel?: string;
}

interface FeedbackContextValue {
  notify: (notice: NoticeState) => void;
  confirmAction: (opts: ConfirmState) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback must be used within FeedbackProvider");
  }
  return ctx;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const confirmResolverRef = useRef<((val: boolean) => void) | null>(null);

  const notify = useCallback((next: NoticeState) => {
    setNotice(next);
  }, []);

  const confirmAction = useCallback((opts: ConfirmState) => {
    setConfirmState(opts);
    return new Promise<boolean>((resolve) => {
      confirmResolverRef.current = resolve;
    });
  }, []);

  function resolveConfirm(result: boolean) {
    setConfirmState(null);
    confirmResolverRef.current?.(result);
    confirmResolverRef.current = null;
  }

  return (
    <FeedbackContext.Provider value={{ notify, confirmAction }}>
      {children}

      {/* Notification Modal (Success / Error / Info) */}
      {notice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="duo-pop w-full max-w-sm rounded-3xl border-2 border-[#e5e5e5] bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f7f7f7]">
              {notice.type === "success" && <CheckCircle2 className="h-9 w-9 text-[#58cc02]" />}
              {notice.type === "error" && <XCircle className="h-9 w-9 text-[#ff4b4b]" />}
              {notice.type === "info" && <Info className="h-9 w-9 text-[#1cb0f6]" />}
            </div>

            <h3 className="text-xl font-black text-[#3c3c3c]">{notice.title}</h3>
            {notice.message && (
              <p className="mt-2 text-sm font-semibold text-[#666]">{notice.message}</p>
            )}

            <button
              onClick={() => setNotice(null)}
              className={`mt-5 w-full rounded-2xl py-3 text-sm font-black ${
                notice.type === "error"
                  ? "duo-btn-red"
                  : notice.type === "info"
                  ? "duo-btn-blue"
                  : "duo-btn-green"
              }`}
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal (Delete / Destructive Actions) */}
      {confirmState && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="duo-pop w-full max-w-sm rounded-3xl border-2 border-[#e5e5e5] bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff4e0]">
              <AlertTriangle className="h-8 w-8 text-[#ff9600]" />
            </div>

            <h3 className="text-xl font-black text-[#3c3c3c]">{confirmState.title}</h3>
            <p className="mt-2 text-sm font-semibold text-[#666]">{confirmState.message}</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                onClick={() => resolveConfirm(false)}
                className="duo-btn-outline rounded-2xl py-2.5 text-sm font-black"
              >
                Hủy
              </button>
              <button
                onClick={() => resolveConfirm(true)}
                className="duo-btn-red rounded-2xl py-2.5 text-sm font-black"
              >
                {confirmState.confirmLabel || "Xác nhận"}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}
