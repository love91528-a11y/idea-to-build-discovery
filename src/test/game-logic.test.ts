import { describe, expect, it } from "vitest";
import { DIFFICULTIES, GAMES, PLAYERS, QUESTIONS } from "@/lib/game-data";
import { EMPTY_STATS, completeQuestion, drawQuestion, parseStats } from "@/lib/game-logic";

describe("題庫", () => {
  it("10 種遊戲、每種難度都有題目", () => {
    expect(GAMES).toHaveLength(10);
    for (const game of GAMES) {
      for (const difficulty of DIFFICULTIES) {
        const count = QUESTIONS.filter((q) => q.game === game.id && q.difficulty === difficulty).length;
        expect(count, `${game.name} ${difficulty}`).toBeGreaterThan(0);
      }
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
