import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { sfx } from "@/lib/sfx";

const SEGMENTS = [
  { emoji: "🪙", value: 5, color: "#FFD166" },
  { emoji: "🪙", value: 10, color: "#FFD166" },
  { emoji: "💨", value: 0, color: "#94a3b8" },
  { emoji: "🪙", value: 15, color: "#FFD166" },
  { emoji: "⭐", value: 20, color: "#06d6a0" },
  { emoji: "💨", value: 0, color: "#94a3b8" },
  { emoji: "🪙", value: 5, color: "#FFD166" },
  { emoji: "💰", value: 30, color: "#ef476f" },
];

export function CoinSpinner() {
  const { addCoins, recordMiniGameScore, miniGameHighScores, isPremium } = useGame();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<typeof SEGMENTS[number] | null>(null);
  const [spinsToday, setSpinsToday] = useState(0);
  const highScore = miniGameHighScores["coin-spinner"] ?? 0;

  const spin = () => {
    if (spinning) return;
    if (!isPremium && spinsToday >= 1) return;
    setSpinning(true);
    setResult(null);
    sfx.click();

    const targetIdx = Math.floor(Math.random() * SEGMENTS.length);
    const segmentAngle = 360 / SEGMENTS.length;
    const targetRotation = 360 * 5 + (360 - targetIdx * segmentAngle - segmentAngle / 2);
    setRotation((r) => r + targetRotation);

    setTimeout(() => {
      const seg = SEGMENTS[targetIdx];
      setResult(seg);
      setSpinning(false);
      setSpinsToday((s) => s + 1);
      if (seg.value > 0) {
        addCoins(seg.value);
        recordMiniGameScore("coin-spinner", seg.value);
        sfx.chest();
        confetti({ particleCount: 100, spread: 90, origin: { y: 0.5 }, colors: [seg.color, "#FFD166"] });
      } else {
        sfx.wrong();
      }
    }, 3000);
  };

  const freeSpinsLeft = isPremium ? "∞" : Math.max(0, 1 - spinsToday);

  return (
    <div className="chunky-card p-6 text-center">
      <h3 className="font-display font-bold text-xl">🎡 Coin Spinner</h3>
      <p className="text-xs text-muted-foreground font-display mt-1">Spin the wheel for coin rewards!</p>

      <div className="relative mx-auto my-6" style={{ width: 240, height: 240 }}>
        {/* Pointer */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-2 z-10 text-3xl" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }}>🔻</div>
        {/* Wheel */}
        <motion.div
          className="absolute inset-0 rounded-full border-8 border-white shadow-2xl overflow-hidden"
          animate={{ rotate: rotation }}
          transition={{ duration: 3, ease: [0.17, 0.67, 0.32, 1.0] }}
          style={{ background: `conic-gradient(${SEGMENTS.map((s, i) => `${s.color} ${(i / SEGMENTS.length) * 360}deg ${((i + 1) / SEGMENTS.length) * 360}deg`).join(",")})` }}
        >
          {SEGMENTS.map((seg, i) => {
            const angle = (i / SEGMENTS.length) * 360 + (360 / SEGMENTS.length) / 2;
            return (
              <div key={i} className="absolute left-1/2 top-1/2 text-2xl"
                style={{ transform: `rotate(${angle}deg) translateY(-90px)` }}>
                {seg.emoji}
              </div>
            );
          })}
        </motion.div>
        {/* Center hub */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border-4 border-amber-400 grid place-items-center font-display font-bold text-amber-600 z-10">
          🎯
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div key={result.value + "-" + Date.now()} initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="mb-4">
            <div className="font-display font-bold text-2xl">
              {result.value > 0 ? (
                <span style={{ color: result.color }}>{result.emoji} +{result.value} coins!</span>
              ) : (
                <span className="text-muted-foreground">💨 Missed! Try again tomorrow!</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={spin}
        disabled={spinning || (!isPremium && spinsToday >= 1)}
        className="pill-cta pill-cta-hover w-full disabled:opacity-50"
      >
        {spinning ? "Spinning..." : !isPremium && spinsToday >= 1 ? "Come back tomorrow!" : `Spin! (${freeSpinsLeft} left)`}
      </button>
      <div className="text-[10px] font-display text-muted-foreground mt-2">Best win: {highScore} 🪙</div>
    </div>
  );
}
