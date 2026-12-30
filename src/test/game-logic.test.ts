import { describe, expect, it } from "vitest";
import { DIFFICULTIES, GAMES, PLAYERS, QUESTIONS } from "@/lib/game-data";
import { EMPTY_STATS, completeQuestion, drawQuestion, parseStats } from "@/lib/game-logic";

describe("題庫", () => {
  it("13 種遊戲、每種難度都有題目", () => {
    expect(GAMES).toHaveLength(13);
    for (const game of GAMES) {
      for (const difficulty of DIFFICULTIES) {
        const count = QUESTIONS.filter((q) => q.game === game.id && q.difficulty === difficulty).length;
        expect(count, `${game.name} ${difficulty}`).toBeGreaterThan(0);
      }
    }
  });

  it("題號不重複，所有題目都對應已登錄遊戲與既有難度", () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const question of QUESTIONS) {
      expect(GAMES.some((game) => game.id === question.game)).toBe(true);
      expect(DIFFICULTIES).toContain(question.difficulty);
    }
  });

  it.each(["opposites", "numbers", "sorting"])("新增 %s 各難度有三道完整題目且能不重複抽完", (game) => {
    for (const difficulty of DIFFICULTIES) {
      const pool = QUESTIONS.filter((q) => q.game === game && q.difficulty === difficulty);
      expect(pool).toHaveLength(3);
      let used: string[] = [];
      const seen = new Set<string>();
      for (const question of pool) {
        expect(question.title.trim().length).toBeGreaterThan(0);
        expect(question.prompt.trim().length).toBeGreaterThan(0);
        expect(question.answer?.trim().length).toBeGreaterThan(0);
        const result = drawQuestion(QUESTIONS, game, difficulty, used);
        expect(result.question?.game).toBe(game);
        expect(result.question?.difficulty).toBe(difficulty);
        expect(seen.has(result.question?.id ?? "")).toBe(false);
        seen.add(result.question?.id ?? "");
        used = result.usedIds;
      }
      expect(seen.size).toBe(3);
      const next = drawQuestion(QUESTIONS, game, difficulty, used);
      expect(next.question?.id).not.toBe(used[used.length - 1]);
    }
  });
});

describe("預設難度", () => {
  it("央央預設簡單、哥哥預設普通", () => {
    expect(PLAYERS.find((p) => p.id === "yangyang")?.defaultDifficulty).toBe("簡單");
    expect(PLAYERS.find((p) => p.id === "brother")?.defaultDifficulty).toBe("普通");
  });
});

describe("隨機不重複抽題", () => {
  it("整組抽完之前不會重複，抽完後第一題不跟上一題一樣", () => {
    const poolSize = QUESTIONS.filter((q) => q.game === "charades" && q.difficulty === "簡單").length;
    let used: string[] = [];
    const seen: string[] = [];
    for (let i = 0; i < poolSize; i++) {
      const result = drawQuestion(QUESTIONS, "charades", "簡單", used);
      expect(result.question?.difficulty).toBe("簡單");
      expect(result.question?.game).toBe("charades");
      seen.push(result.question?.id ?? "");
      used = result.usedIds;
    }
    expect(new Set(seen).size).toBe(poolSize);

    for (let i = 0; i < 20; i++) {
      const next = drawQuestion(QUESTIONS, "charades", "簡單", used);
      expect(next.question?.id).not.toBe(seen[seen.length - 1]);
      expect(next.usedIds).toHaveLength(1);
    }
  });
});

describe("星星", () => {
  it("完成一題得 1 顆星星，兩位玩家各自獨立", () => {
    const after = completeQuestion(EMPTY_STATS, "yangyang");
    expect(after.stars).toEqual({ brother: 0, yangyang: 1 });
    expect(completeQuestion(after, "brother").stars).toEqual({ brother: 1, yangyang: 1 });
  });

  it("讀回存檔，壞掉的存檔當作 0", () => {
    const saved = JSON.stringify(completeQuestion(EMPTY_STATS, "brother"));
    expect(parseStats(saved).stars.brother).toBe(1);
    expect(parseStats("not json")).toEqual(EMPTY_STATS);
    expect(parseStats(null)).toEqual(EMPTY_STATS);
  });
});
