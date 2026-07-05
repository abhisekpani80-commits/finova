import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { sfx } from "@/lib/sfx";

type Treasure = { id: number; emoji: string; value: number; x: number; y: number };

const TREASURE_TYPES = [
  { emoji: "💰", value: 5 },
  { emoji: "💎", value: 10 },
  { emoji: "👑", value: 15 },
  { emoji: "🪙", value: 3 },
  { emoji: "🎁", value: 8 },
];

export function TreasureHunt() {
  const { addCoins, addXp, recordMiniGameScore, miniGameHighScores } = useGame();
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [treasures, setTreasures] = useState<Treasure[]>([]);
  const [idCounter, setIdCounter] = useState(0);
  const highScore = miniGameHighScores["treasure-hunt"] ?? 0;

  const start = () => {
    setStarted(true); setFinished(false); setTimeLeft(20); setScore(0);
    setTreasures([]); setIdCounter(0);
    sfx.click();
  };

  useEffect(() => {
    if (!started || finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      const coins = Math.round(score / 2);
      addCoins(coins);
      addXp(Math.round(score / 4));
      recordMiniGameScore("treasure-hunt", score);
      sfx.chest();
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.4 }, colors: ["#FFD166", "#ef476f", "#06d6a0"] });
      return;
    }
    const t = setTimeout(() => setTimeLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, started, finished]);

  useEffect(() => {
    if (!started || finished) return;
    const spawn = setInterval(() => {
      setIdCounter((c) => {
        const type = TREASURE_TYPES[Math.floor(Math.random() * TREASURE_TYPES.length)];
        setTreasures((tr) => [...tr, {
          id: c + 1,
          emoji: type.emoji,
          value: type.value,
          x: 8 + Math.random() * 84,
          y: 12 + Math.random() * 70,
        }].slice(-6));
        return c + 1;
      });
    }, 700);
    return () => clearInterval(spawn);
  }, [started, finished]);

  const collect = (id: number, value: number) => {
    setTreasures((tr) => tr.filter((t) => t.id !== id));
    setScore((s) => s + value);
    sfx.coin();
    confetti({ particleCount: 15, spread: 40, origin: { y: 0.6 }, colors: ["#FFD166", "#06d6a0"] });
  };

  if (!started) {
    return (
      <div className="chunky-card p-6 text-center">
        <h3 className="font-display font-bold text-xl">🗺️ Treasure Hunt</h3>
        <p className="text-xs text-muted-foreground font-display mt-1">Tap treasures before time runs out!</p>
        <div className="text-5xl my-4">🗺️</div>
        <button onClick={start} className="pill-cta pill-cta-hover w-full">Start Hunt →</button>
        <div className="text-[10px] font-display text-muted-foreground mt-2">Best score: {highScore}</div>
      </div>
    );
  }

  if (finished) {
    return (
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="chunky-card p-6 text-center">
        <div className="text-6xl mb-2">💎</div>
        <h3 className="font-display font-bold text-2xl">Hunt Over!</h3>
        <div className="font-display font-bold text-3xl mt-2" style={{ color: "#FFD166" }}>{score} pts</div>
        <p className="text-xs text-muted-foreground font-display mt-1">+{Math.round(score / 2)} coins · +{Math.round(score / 4)} XP</p>
        <button onClick={start} className="pill-cta pill-cta-hover w-full mt-4">Play again →</button>
      </motion.div>
    );
  }

  return (
    <div className="chunky-card p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="hud-chip text-xs">💎 {score}</span>
        <span className="hud-chip text-xs" style={{ color: timeLeft <= 5 ? "#ef476f" : undefined }}>⏱ {timeLeft}s</span>
      </div>
      <div className="relative w-full rounded-3xl overflow-hidden" style={{ height: 280, background: "linear-gradient(180deg,#fef3c7,#fde68a)" }}>
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 30% 40%, #06d6a033, transparent), radial-gradient(circle at 70% 70%, #118ab233, transparent)" }} />
        <AnimatePresence>
          {treasures.map((t) => (
            <motion.button
              key={t.id}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
              onClick={() => collect(t.id, t.value)}
              className="absolute text-4xl"
              style={{ left: `${t.x}%`, top: `${t.y}%`, filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.25))" }}
            >
              {t.emoji}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <p className="text-center text-xs text-muted-foreground font-display mt-2">Tap as many treasures as you can! 💎</p>
    </div>
  );
}
