"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookMarked,
  Gamepad2,
  GraduationCap,
  LogIn,
  LogOut,
  Map,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import AiChatView from "@/components/AiChatView";
import AuthModal from "@/components/AuthModal";
import { useFeedback } from "@/components/FeedbackProvider";
import LearningPathView from "@/components/LearningPathView";
import QuizArenaView from "@/components/QuizArenaView";
import SettingsModal from "@/components/SettingsModal";
import SpeakingStudioModal from "@/components/SpeakingStudioModal";
import TopikLevelView from "@/components/TopikLevelView";
import VocabBankView from "@/components/VocabBankView";
import { AuthUser, Dialogue, Topic } from "@/types/app";

type TabId = "path" | "level" | "ai" | "vocab" | "quiz";

export default function HomePage() {
  const { notify } = useFeedback();
  const [activeTab, setActiveTab] = useState<TabId>("path");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [activeDialogue, setActiveDialogue] = useState<Dialogue | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [quizTopicFilter, setQuizTopicFilter] = useState<string>("all");

  const loadTopics = useCallback(() => {
    fetch("/api/topics")
      .then(async (r) => {
        if (!r.ok) throw new Error("Không thể tải danh sách chủ đề");
        return r.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setTopics(data);
      })
      .catch((err) => {
        notify({
          type: "error",
          title: "Lỗi tải dữ liệu",
          message: err instanceof Error ? err.message : "Vui lòng thử reload lại trang.",
        });
      })
      .finally(() => setLoadingTopics(false));
  }, [notify]);

  const loadUser = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => setUser(data?.user ?? null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadUser();
    loadTopics();
  }, [loadUser, loadTopics]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    loadTopics();
    notify({ type: "info", title: "Đã đăng xuất" });
  }

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode; activeBg: string }> = [
    {
      id: "path",
      label: "Học tập",
      icon: <Map className="h-5 w-5" />,
      activeBg: "border-[#84d8ff] bg-[#ddf4ff] text-[#1899d6]",
    },
    {
      id: "level",
      label: "Level TOPIK",
      icon: <GraduationCap className="h-5 w-5" />,
      activeBg: "border-[#ffbe76] bg-[#fff4e0] text-[#cc7800]",
    },
    {
      id: "ai",
      label: "AI Hội thoại",
      icon: <Sparkles className="h-5 w-5" />,
      activeBg: "border-[#dfbeff] bg-[#f3e5ff] text-[#9b51e0]",
    },
    {
      id: "vocab",
      label: "Từ vựng",
      icon: <BookMarked className="h-5 w-5" />,
      activeBg: "border-[#bce896] bg-[#d7ffb8] text-[#46a302]",
    },
    {
      id: "quiz",
      label: "Quiz",
      icon: <Gamepad2 className="h-5 w-5" />,
      activeBg: "border-[#ffe17d] bg-[#fff5cc] text-[#cc9a00]",
    },
  ];

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-10">
      {/* Fixed Left Sidebar (Desktop) */}
      <aside className="hidden bg-white md:fixed md:inset-y-0 md:left-0 md:z-40 md:flex md:w-64 md:flex-col md:justify-between md:border-r-2 md:border-[#e5e5e5] md:p-5">
        <div>
          <div className="mb-8 flex items-center gap-2.5 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#58cc02] text-xl font-black text-white shadow-[0_4px_0_#46a302]">
              한
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-[#58cc02]">HanjaDuo</div>
              <div className="text-[11px] font-extrabold text-[#999]">KOREAN SPEAKING</div>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-sm font-black uppercase tracking-wide transition ${
                    isActive
                      ? item.activeBg
                      : "border-transparent text-[#777] hover:bg-[#f7f7f7]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={() => setShowSettings(true)}
          className="flex w-full items-center gap-3 rounded-2xl border-2 border-[#e5e5e5] px-4 py-3 text-sm font-extrabold text-[#4b4b4b] hover:bg-[#f7f7f7]"
        >
          <Settings className="h-5 w-5 text-[#777]" />
          <span>Cài đặt & AI Key</span>
        </button>
      </aside>

      {/* Fixed Top Header */}
      <header className="fixed left-0 right-0 top-0 z-30 border-b-2 border-[#e5e5e5] bg-white/95 px-4 py-3 backdrop-blur md:left-64 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          {/* Mobile Brand */}
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#58cc02] text-base font-black text-white">
              한
            </div>
            <span className="font-black text-[#58cc02]">HanjaDuo</span>
          </div>

          {/* Desktop Quick Feature Access */}
          <div className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-black transition ${
                    isActive
                      ? item.activeBg
                      : "border-transparent text-[#777] hover:bg-[#f7f7f7]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Account & Settings */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#bce896] bg-[#d7ffb8]/70 px-3 py-1.5 text-xs font-black text-[#46a302]">
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[100px] truncate">{user.display_name}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-xl border-2 border-[#e5e5e5] p-1.5 text-[#777] hover:bg-[#fff5f5] hover:text-[#ea2b2b]"
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="duo-btn-blue flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-black"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập</span>
              </button>
            )}

            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 rounded-xl border-2 border-[#e5e5e5] px-3 py-1.5 text-xs font-extrabold text-[#4b4b4b] hover:bg-[#f7f7f7]"
              aria-label="Cài đặt"
              title="Cài đặt & AI Key"
            >
              <Settings className="h-4 w-4 text-[#777]" />
              <span className="hidden sm:inline">Cài đặt AI</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main key={user?.id ?? "guest"} className="px-4 pt-20 sm:px-8 md:pl-72">
        <div className="mx-auto max-w-6xl py-4">

          {/* Views */}
          {loadingTopics ? (
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-8 w-52 animate-pulse rounded-xl bg-[#eaeaea]" />
              </div>
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="duo-card flex flex-col items-center gap-6 p-6 lg:col-span-5">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex flex-col items-center gap-2">
                      <div className="h-20 w-20 animate-pulse rounded-full bg-[#eaeaea]" />
                      <div className="h-4 w-28 animate-pulse rounded-lg bg-[#f0f0f0]" />
                    </div>
                  ))}
                </div>
                <div className="space-y-4 lg:col-span-7">
                  <div className="h-40 animate-pulse rounded-3xl bg-[#eaeaea]" />
                  <div className="h-44 animate-pulse rounded-2xl bg-[#f0f0f0]" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "path" && (
                <LearningPathView
                  topics={topics}
                  onRefreshTopics={loadTopics}
                  onStartSpeaking={(dlg) => setActiveDialogue(dlg)}
                  onGoAiChat={() => setActiveTab("ai")}
                />
              )}

              {activeTab === "level" && (
                <TopikLevelView
                  onStartSpeaking={(dlg) => setActiveDialogue(dlg)}
                />
              )}

              {activeTab === "ai" && (
                <AiChatView
                  topics={topics}
                  onSavedToTopic={() => {
                    loadTopics();
                  }}
                />
              )}

              {activeTab === "vocab" && (
                <VocabBankView
                  topics={topics}
                  onGoQuiz={(topicId) => {
                    setQuizTopicFilter(topicId);
                    setActiveTab("quiz");
                  }}
                />
              )}

              {activeTab === "quiz" && (
                <QuizArenaView
                  topics={topics}
                  initialTopicFilter={quizTopicFilter}
                  onStatsUpdated={() => {}}
                />
              )}
            </>
          )}
          </div>
        </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t-2 border-[#e5e5e5] bg-white/95 px-1.5 py-1.5 backdrop-blur md:hidden">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-black transition ${
                isActive ? "bg-[#ddf4ff] text-[#1899d6]" : "text-[#777]"
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      {activeDialogue && (
        <SpeakingStudioModal
          dialogue={activeDialogue}
          onClose={() => {
            setActiveDialogue(null);
            loadTopics();
          }}
          onStatsUpdated={() => {}}
        />
      )}

      {showSettings && (
        <SettingsModal
          onClose={() => setShowSettings(false)}
          onSaved={() => {}}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuthenticated={(u) => {
            setUser(u);
            loadTopics();
          }}
        />
      )}
    </div>
  );
}
