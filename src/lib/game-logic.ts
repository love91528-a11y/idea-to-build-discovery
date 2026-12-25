import type { Difficulty, PlayerId, Question } from "./game-data";

export type Stats = {
  stars: Record<PlayerId, number>;
  completedCount: Record<PlayerId, number>;
};

export const STORAGE_KEY = "happy_game_house_v1";

export const EMPTY_STATS: Stats = {
  stars: { brother: 0, yangyang: 0 },
  completedCount: { brother: 0, yangyang: 0 },
};

function toCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

export function parseStats(raw: string | null): Stats {
  if (!raw) return EMPTY_STATS;
  try {
    const parsed = JSON.parse(raw) as {
      stars?: Record<string, unknown>;
      completedCount?: Record<string, unknown>;
    } | null;
    return {
      stars: {
        brother: toCount(parsed?.stars?.["brother"]),
        yangyang: toCount(parsed?.stars?.["yangyang"]),
      },
      completedCount: {
        brother: toCount(parsed?.completedCount?.["brother"]),
        yangyang: toCount(parsed?.completedCount?.["yangyang"]),
      },
    };
  } catch {
    return EMPTY_STATS;
  }
}

/** 完成一題：只有這位玩家得到 1 顆星星。 */
export function completeQuestion(stats: Stats, player: PlayerId): Stats {
  return {
    stars: { ...stats.stars, [player]: stats.stars[player] + 1 },
    completedCount: { ...stats.completedCount, [player]: stats.completedCount[player] + 1 },
  };
}

export type DrawResult = { question: Question | null; usedIds: string[] };

/**
 * 隨機抽一題，同一輪內不重複；整組題目都抽過之後才重新開始，
 * 而且重新開始的第一題不會跟剛剛那題一樣。
 */
export function drawQuestion(
  questions: Question[],
  game: string,
  difficulty: Difficulty,
  usedIds: string[],
  random: () => number = Math.random,
): DrawResult {
  const pool = questions.filter((q) => q.game === game && q.difficulty === difficulty);
  if (pool.length === 0) return { question: null, usedIds: [] };

  let used = usedIds;
  let candidates = pool.filter((q) => !used.includes(q.id));
  if (candidates.length === 0) {
    const lastId = used[used.length - 1];
    used = [];
    candidates = pool.length > 1 ? pool.filter((q) => q.id !== lastId) : pool;
  }
  const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length));
  const question = candidates[index] ?? null;
  return { question, usedIds: question ? [...used, question.id] : used };
}
