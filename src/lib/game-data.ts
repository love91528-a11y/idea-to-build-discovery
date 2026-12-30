import questionsJson from "@/data/questions.json";

export type PlayerId = "brother" | "yangyang";
export type Difficulty = "簡單" | "普通" | "困難";

export type Player = {
  id: PlayerId;
  name: string;
  badge: string;
  avatar: string;
  defaultDifficulty: Difficulty;
  hint: string;
  solid: string;
  soft: string;
};

export type Game = {
  id: string;
  name: string;
  emoji: string;
  desc: string;
};

export type Question = {
  id: string;
  game: string;
  difficulty: Difficulty;
  title: string;
  emoji: string;
  prompt: string;
  category?: string;
  items?: string[];
  answer?: string;
  timerSec?: number;
};

export const PLAYERS: Player[] = [
  {
    id: "brother",
    name: "哥哥",
    badge: "進階挑戰",
    avatar: "👦",
    defaultDifficulty: "普通",
    hint: "建議以普通、困難為主（多步驟指令、複合動作、腦筋急轉彎）",
    solid: "bg-sky",
    soft: "bg-sky-soft",
  },
  {
    id: "yangyang",
    name: "央央",
    badge: "基礎挑戰",
    avatar: "👧",
    defaultDifficulty: "簡單",
    hint: "建議以簡單、普通為主（單一動作、常見動物、圖片辨識）",
    solid: "bg-rose",
    soft: "bg-rose-soft",
  },
];

export const GAMES: Game[] = [
  { id: "charades", name: "比手畫腳", emoji: "🎭", desc: "看卡通圖片表演讓大家猜" },
  { id: "body", name: "身體挑戰", emoji: "🤸", desc: "安全又好玩的居家肢體動作" },
  { id: "listen", name: "聽指令反應", emoji: "👂", desc: "聽語音或文字快速做反應" },
  { id: "memory", name: "記憶力大考驗", emoji: "🧠", desc: "記住物品、數字或動作順序" },
  { id: "find", name: "快來找一找", emoji: "🔍", desc: "在家裡找出符合條件的物品" },
  { id: "notsmile", name: "不能笑挑戰", emoji: "😂", desc: "模仿表情與情境，憋住不笑！" },
  { id: "sound", name: "聲音模仿大師", emoji: "🐵", desc: "模仿動物、交通與環境聲音" },
  { id: "riddle", name: "腦筋急轉彎", emoji: "💡", desc: "動動腦猜謎，再揭曉答案" },
  { id: "story", name: "故事接龍", emoji: "📖", desc: "抽故事開頭，輪流編下去" },
  { id: "speed", name: "速度挑戰", emoji: "⏱️", desc: "限時內完成指定小任務" },
  { id: "opposites", name: "相反詞小高手", emoji: "↔️", desc: "說出相反詞，再揭曉答案" },
  { id: "numbers", name: "數字小偵探", emoji: "🔢", desc: "數一數、算一算，找出數字答案" },
  { id: "sorting", name: "分類小達人", emoji: "🧺", desc: "找出同一類，說說分類理由" },
];

export const DIFFICULTIES: Difficulty[] = ["簡單", "普通", "困難"];

/** 題庫在 src/data/questions.json，新增題目只要照同樣格式加一筆即可。 */
export const QUESTIONS = questionsJson as Question[];
