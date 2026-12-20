export const TOPIK_LEVELS = [
  "TOPIK 1 - Sơ cấp 1",
  "TOPIK 1 - Sơ cấp 2",
  "TOPIK 2 - Trung cấp",
  "TOPIK 2 - Cao cấp",
] as const;

export type TopikLevel = (typeof TOPIK_LEVELS)[number];

export interface AuthUser {
  id: number;
  username: string;
  display_name: string;
}

export interface UserStats {
  id: number;
  xp: number;
  streak: number;
  hearts: number;
  daily_goal: number;
  today_xp: number;
  last_practice_date: string;
}

export interface Topic {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: "green" | "blue" | "purple" | "orange";
  level: string;
  order_index: number;
  dialogue_count?: number;
  vocab_count?: number;
  completed_count?: number;
}

export interface DialogueLine {
  id?: number;
  dialogue_id?: number;
  order_index?: number;
  speaker: string;
  korean_text: string;
  romanization: string;
  vietnamese_text: string;
}

export interface Dialogue {
  id: number;
  topic_id: number;
  title: string;
  context: string;
  is_ai_generated: number;
  completed_count: number;
  lines: DialogueLine[];
}

export interface Vocabulary {
  id: number;
  topic_id: number | null;
  level: string;
  topic_title?: string;
  topic_icon?: string;
  word_kr: string;
  meaning_vi: string;
  romanization: string;
  example_kr: string;
  example_vi: string;
  mastery_level: number;
  correct_count: number;
  wrong_count: number;
}

export interface Grammar {
  id: number;
  topic_id: number | null;
  topic_title?: string;
  topic_icon?: string;
  level: string;
  pattern: string;
  meaning_vi: string;
  explanation: string;
  example_kr: string;
  example_vi: string;
}

export interface SpeechEvaluation {
  score: number;
  expectedText: string;
  recognizedText: string;
  words: Array<{
    expected: string;
    matched: boolean;
    similarity: number;
  }>;
  feedback: string;
  xpEarned?: number;
}
