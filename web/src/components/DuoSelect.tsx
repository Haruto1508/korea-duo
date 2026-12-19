"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface DuoSelectOption {
  value: string;
  label: string;
  badge?: string;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  options: DuoSelectOption[];
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
  accent?: "blue" | "purple" | "green";
}

const ACCENT_STYLES = {
  blue: {
    openBtn: "border-[#1cb0f6] bg-[#f4fbff] text-[#1899d6]",
    activeItem: "bg-[#ddf4ff] text-[#1899d6]",
    chevron: "text-[#1cb0f6]",
  },
  purple: {
    openBtn: "border-[#ce82ff] bg-[#fbf5ff] text-[#9b51e0]",
    activeItem: "bg-[#f3e5ff] text-[#9b51e0]",
    chevron: "text-[#9b51e0]",
  },
  green: {
    openBtn: "border-[#58cc02] bg-[#f4ffeb] text-[#46a302]",
    activeItem: "bg-[#d7ffb8] text-[#46a302]",
    chevron: "text-[#46a302]",
  },
};

export default function DuoSelect({
  value,
  onChange,
  options,
  placeholder = "Chọn...",
  className = "",
  size = "md",
  accent = "blue",
}: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const theme = ACCENT_STYLES[accent];

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const selected = options.find((o) => o.value === value);
  const paddingCls = size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm";

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-b-4 bg-white text-left font-extrabold transition ${paddingCls} ${
          open ? theme.openBtn : "border-[#e5e5e5] text-[#3c3c3c] hover:bg-[#f7f7f7]"
        }`}
      >
        <span className="truncate">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${
            open ? `rotate-180 ${theme.chevron}` : "text-[#777]"
          }`}
        />
      </button>

      {open && (
        <div className="duo-pop absolute left-0 right-0 z-40 mt-1.5 max-h-60 min-w-[180px] overflow-y-auto rounded-2xl border-2 border-[#e5e5e5] bg-white p-1.5 shadow-xl">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                  isSelected
                    ? `${theme.activeItem} font-extrabold`
                    : "text-[#3c3c3c] hover:bg-[#f7f7f7]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="flex shrink-0 items-center gap-1.5">
                  {opt.badge && (
                    <span className="rounded-full bg-[#f0f0f0] px-2 py-0.5 text-[10px] font-bold text-[#666]">
                      {opt.badge}
                    </span>
                  )}
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
