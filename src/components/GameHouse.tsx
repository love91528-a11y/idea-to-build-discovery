import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Home,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Star,
  Trophy,
  Volume2,
} from "lucide-react";
import {
  DIFFICULTIES,
  GAMES,
  PLAYERS,
  QUESTIONS,
  type Difficulty,
  type Game,
  type Player,
  type PlayerId,
  type Question,
} from "@/lib/game-data";
import {
  EMPTY_STATS,
  STORAGE_KEY,
  completeQuestion,
  drawQuestion,
  parseStats,
  type Stats,
} from "@/lib/game-logic";
import { cn } from "@/lib/utils";

const sticker = "border-2 border-border shadow-sticker";
const pressable =
  "transition-transform active:translate-y-1 active:shadow-none focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "zh-TW";
  utter.rate = 0.95;
  window.speechSynthesis.speak(utter);
}

export function GameHouse() {
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [loaded, setLoaded] = useState(false);
  const [playerId, setPlayerId] = useState<PlayerId>("brother");
  const [difficulty, setDifficulty] = useState<Difficulty>("普通");
  const [gameId, setGameId] = useState<string | null>(null);

  const [usedByKey, setUsedByKey] = useState<Record<string, string[]>>({});
  const [question, setQuestion] = useState<Question | null>(null);
  const [roundCompleted, setRoundCompleted] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [burst, setBurst] = useState(0);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // 星星存在這台裝置上，哥哥和央央各自一份。
  useEffect(() => {
    try {
      setStats(parseStats(window.localStorage.getItem(STORAGE_KEY)));
    } catch {
      // 無法讀取就從 0 開始
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // 存不進去就算了
    }
  }, [stats, loaded]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => setSecondsLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      speak("時間到！");
    }
  }, [isRunning, secondsLeft]);

  const player = useMemo(() => PLAYERS.find((p) => p.id === playerId) ?? PLAYERS[0], [playerId]);
  const game = useMemo(() => GAMES.find((g) => g.id === gameId) ?? null, [gameId]);

  const showQuestion = (next: Question | null) => {
    setQuestion(next);
    setRevealed(false);
    setHidden(false);
    setIsRunning(false);
    setSecondsLeft(next?.timerSec ?? 0);
  };

  const draw = (forGame: string, forDifficulty: Difficulty, forPlayer: PlayerId) => {
    const key = `${forPlayer}|${forGame}|${forDifficulty}`;
    const result = drawQuestion(QUESTIONS, forGame, forDifficulty, usedByKey[key] ?? []);
    setUsedByKey((prev) => ({ ...prev, [key]: result.usedIds }));
    showQuestion(result.question);
  };

  const choosePlayer = (next: Player) => {
    setPlayerId(next.id);
    setDifficulty(next.defaultDifficulty);
  };

  const openGame = (next: Game) => {
    setGameId(next.id);
    setRoundCompleted(0);
    draw(next.id, difficulty, playerId);
  };

  const changeDifficulty = (next: Difficulty) => {
    setDifficulty(next);
    if (gameId) draw(gameId, next, playerId);
  };

  const goHome = () => {
    setGameId(null);
    setIsRunning(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const skip = () => {
    if (gameId) draw(gameId, difficulty, playerId);
  };

  const complete = () => {
    if (!gameId) return;
    setStats((prev) => completeQuestion(prev, playerId));
    setRoundCompleted((n) => n + 1);
    setBurst((n) => n + 1);
    draw(gameId, difficulty, playerId);
  };

  const resetStars = () => {
    if (window.confirm("要把哥哥和央央的星星都歸零嗎？")) setStats(EMPTY_STATS);
  };

  const toggleTimer = () => {
    if (!question?.timerSec) return;
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (secondsLeft === 0) setSecondsLeft(question.timerSec);
    setIsRunning(true);
  };

  if (!player) return null;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-5 px-4 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-3">
        <h1 className="flex min-w-0 items-center gap-2 text-2xl font-black tracking-tight sm:text-3xl">
          <span aria-hidden>🏠</span>
          <span className="truncate">歡樂遊戲屋</span>
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          {PLAYERS.map((p) => (
            <div
              key={p.id}
              data-testid={`stars-${p.id}`}
              className={cn(
                "flex items-center gap-1 rounded-full border-2 border-border px-3 py-1 text-sm font-bold",
                p.soft,
              )}
            >
              <span aria-hidden>{p.avatar}</span>
              <span className="sr-only">{p.name}的星星</span>
              <Star className="size-4 fill-sun text-sun-foreground" aria-hidden />
              <span>{stats.stars[p.id]}</span>
            </div>
          ))}
        </div>
      </header>

      {game && question ? (
        <GameScreen
          player={player}
          game={game}
          question={question}
          difficulty={difficulty}
          roundCompleted={roundCompleted}
          revealed={revealed}
          hidden={hidden}
          secondsLeft={secondsLeft}
          isRunning={isRunning}
          burst={burst}
          onHome={goHome}
          onDifficulty={changeDifficulty}
          onToggleReveal={() => setRevealed((v) => !v)}
          onToggleHidden={() => setHidden((v) => !v)}
          onToggleTimer={toggleTimer}
          onResetTimer={() => {
            setIsRunning(false);
            setSecondsLeft(question.timerSec ?? 0);
          }}
          onSkip={skip}
          onComplete={complete}
        />
      ) : (
        <>
          <section aria-labelledby="pick-player" className="flex flex-col gap-3">
            <h2 id="pick-player" className="text-lg font-black">
              今天誰來玩？
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {PLAYERS.map((p) => {
                const active = p.id === playerId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => choosePlayer(p)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-3xl p-4 text-center",
                      sticker,
                      pressable,
                      active ? p.solid : "bg-card",
                    )}
                  >
                    <span className="text-5xl" aria-hidden>
                      {p.avatar}
                    </span>
                    <span className="text-xl font-black">{p.name}</span>
                    <span className="rounded-full border-2 border-border bg-card px-2 py-0.5 text-xs font-bold">
                      {p.badge}
                    </span>
                    <span className="mt-1 flex items-center gap-1 text-sm font-bold">
                      <Trophy className="size-4" aria-hidden />
                      完成 {stats.completedCount[p.id]} 題
                    </span>
                  </button>
                );
              })}
            </div>
            <p className={cn("rounded-2xl border-2 border-border px-4 py-2 text-sm font-medium", player.soft)}>
              {player.hint}
            </p>
          </section>

          <section aria-labelledby="pick-difficulty" className="flex flex-col gap-3">
            <h2 id="pick-difficulty" className="text-lg font-black">
              難度
            </h2>
            <DifficultyPicker value={difficulty} onChange={changeDifficulty} />
          </section>

          <section aria-labelledby="pick-game" className="flex flex-col gap-3">
            <h2 id="pick-game" className="text-lg font-black">
              選一個遊戲
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GAMES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => openGame(g)}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-3xl bg-card p-4 text-left",
                    sticker,
                    pressable,
                  )}
                >
                  <span className="text-4xl" aria-hidden>
                    {g.emoji}
                  </span>
                  <span className="text-lg font-black">{g.name}</span>
                  <span className="text-sm text-muted-foreground">{g.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <button
            type="button"
            onClick={resetStars}
            className="mx-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-muted-foreground underline-offset-4 hover:underline"
          >
            <RefreshCw className="size-4" aria-hidden />
            星星歸零
          </button>
        </>
      )}
    </main>
  );
}

function DifficultyPicker({
  value,
  onChange,
}: {
  value: Difficulty;
  onChange: (next: Difficulty) => void;
}) {
  return (
    <div role="group" aria-label="難度" className="grid grid-cols-3 gap-2">
      {DIFFICULTIES.map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={d === value}
          onClick={() => onChange(d)}
          className={cn(
            "rounded-2xl border-2 border-border py-2 text-base font-black shadow-sticker-sm",
            pressable,
            d === value ? "bg-sun text-sun-foreground" : "bg-card",
          )}
        >
          {d}
        </button>
      ))}
    </div>
  );
}

type GameScreenProps = {
  player: Player;
  game: Game;
  question: Question;
  difficulty: Difficulty;
  roundCompleted: number;
  revealed: boolean;
  hidden: boolean;
  secondsLeft: number;
  isRunning: boolean;
  burst: number;
  onHome: () => void;
  onDifficulty: (next: Difficulty) => void;
  onToggleReveal: () => void;
  onToggleHidden: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onSkip: () => void;
  onComplete: () => void;
};

function GameScreen(props: GameScreenProps) {
  const { player, game, question, secondsLeft, isRunning } = props;
  const canHide = game.id === "charades" || game.id === "memory";
  const timerSec = question.timerSec;
  const timeUp = timerSec !== undefined && secondsLeft === 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={props.onHome}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-black border-2 border-border shadow-sticker-sm",
            pressable,
          )}
        >
          <Home className="size-4" aria-hidden />
          回首頁
        </button>
        <div className={cn("flex min-w-0 items-center gap-2 rounded-full border-2 border-border px-3 py-1.5 text-sm font-black", player.solid)}>
          <span aria-hidden>{player.avatar}</span>
          <span className="truncate">
            {player.name}・本回合完成 {props.roundCompleted} 題
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-3xl" aria-hidden>
          {game.emoji}
        </span>
        <h2 className="text-2xl font-black">{game.name}</h2>
      </div>

      <DifficultyPicker value={props.difficulty} onChange={props.onDifficulty} />

      <article className={cn("relative flex flex-col items-center gap-4 rounded-3xl bg-card p-5 text-center sm:p-8", sticker)}>
        {props.burst > 0 && (
          <span
            key={props.burst}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-6 -ml-10 animate-star-pop text-7xl"
          >
            ⭐
          </span>
        )}

        {question.category && (
          <span className="rounded-full border-2 border-border bg-secondary px-3 py-0.5 text-xs font-bold">
            {question.category}
          </span>
        )}

        {props.hidden ? (
          <div className="flex h-44 w-full items-center justify-center rounded-3xl border-2 border-dashed border-border bg-muted text-xl font-black">
            🙈 題目蓋起來了
          </div>
        ) : (
          <>
            <div className={cn("flex size-32 items-center justify-center rounded-full border-2 border-border text-7xl", player.soft)} aria-hidden>
              {question.emoji}
            </div>
            <h3 data-testid="question-title" className="text-3xl font-black leading-tight sm:text-4xl">
              {question.title}
            </h3>
            {question.items && (
              <ul className="flex flex-wrap justify-center gap-2">
                {question.items.map((item, index) => (
                  <li key={`${item}-${index}`} className="rounded-2xl border-2 border-border bg-sun px-4 py-2 text-2xl font-black text-sun-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <p className="text-lg font-medium text-muted-foreground">{question.prompt}</p>

        {question.answer && (
          <div className="flex w-full flex-col items-center gap-2">
            <button
              type="button"
              onClick={props.onToggleReveal}
              className={cn("flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-black border-2 border-border shadow-sticker-sm", pressable)}
            >
              {props.revealed ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
              {props.revealed ? "收起答案" : "看答案"}
            </button>
            {props.revealed && (
              <p className="w-full rounded-2xl border-2 border-border bg-mint px-4 py-3 text-xl font-black text-mint-foreground">
                {question.answer}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => speak(`${question.title}。${question.prompt}`)}
            className={cn("flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-black border-2 border-border shadow-sticker-sm", pressable)}
          >
            <Volume2 className="size-5" aria-hidden />
            唸題目
          </button>
          {canHide && (
            <button
              type="button"
              onClick={props.onToggleHidden}
              className={cn("flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-black border-2 border-border shadow-sticker-sm", pressable)}
            >
              {props.hidden ? <Eye className="size-5" aria-hidden /> : <EyeOff className="size-5" aria-hidden />}
              {props.hidden ? "再看一次" : "蓋起來"}
            </button>
          )}
        </div>
      </article>

      {timerSec !== undefined && (
        <section aria-label="倒數計時器" className={cn("flex items-center justify-between gap-3 rounded-3xl p-4", sticker, timeUp ? "bg-primary text-primary-foreground" : "bg-card")}>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-bold">{timeUp ? "時間到！" : "倒數計時"}</span>
            <span data-testid="timer" role="timer" className="text-5xl font-black tabular-nums">
              {secondsLeft}
              <span className="text-xl"> 秒</span>
            </span>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={props.onToggleTimer}
              className={cn("flex items-center gap-2 rounded-full bg-sun px-5 py-3 text-lg font-black text-sun-foreground border-2 border-border shadow-sticker-sm", pressable)}
            >
              {isRunning ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
              {isRunning ? "暫停" : "開始"}
            </button>
            <button
              type="button"
              onClick={props.onResetTimer}
              aria-label="重新計時"
              className={cn("flex items-center rounded-full bg-card px-4 py-3 text-foreground border-2 border-border shadow-sticker-sm", pressable)}
            >
              <RotateCcw className="size-5" aria-hidden />
            </button>
          </div>
        </section>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
        <button
          type="button"
          onClick={props.onSkip}
          className={cn("flex items-center justify-center gap-2 rounded-3xl bg-card py-4 text-lg font-black", sticker, pressable)}
        >
          <SkipForward className="size-5" aria-hidden />
          跳過
        </button>
        <button
          type="button"
          onClick={props.onComplete}
          className={cn("flex items-center justify-center gap-2 rounded-3xl bg-mint py-4 text-xl font-black text-mint-foreground", sticker, pressable)}
        >
          <CheckCircle2 className="size-6" aria-hidden />
          完成！得 1 顆星星
        </button>
      </div>
    </div>
  );
}
