import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useGame } from "@/lib/game-store";
import { Sparkles } from "@/components/Sparkles";
import { HUD } from "@/components/HUD";
import { BottomNav } from "@/components/BottomNav";
import { CoinSpinner } from "@/components/minigames/CoinSpinner";
import { DailyTrivia } from "@/components/minigames/DailyTrivia";
import { TreasureHunt } from "@/components/minigames/TreasureHunt";
import { MemoryMatch } from "@/components/minigames/MemoryMatch";

export const Route = createFileRoute("/arcade")({
  head: () => ({
    meta: [
      { title: "Arcade — FINNOVA" },
      { name: "description", content: "Play mini-games and earn extra coins!" },
    ],
  }),
  component: Arcade,
});

type GameId = "spinner" | "trivia" | "treasure" | "memory" | null;

const GAMES = [
  { id: "spinner" as const, name: "Coin Spinner", emoji: "🎡", desc: "Spin the wheel for coins", color: "#FFD166" },
  { id: "trivia" as const, name: "Daily Trivia", emoji: "🧠", desc: "5 money questions, beat the clock", color: "#06d6a0" },
  { id: "treasure" as const, name: "Treasure Hunt", emoji: "🗺️", desc: "Tap treasures before time runs out", color: "#ef476f" },
  { id: "memory" as const, name: "Memory Match", emoji: "🃏", desc: "Match the concept pairs", color: "#118ab2" },
];

function Arcade() {
  const { miniGameHighScores } = useGame();
  const [active, setActive] = useState<GameId>(null);

  return (
    <main className="min-h-screen pb-24" style={{ background: "linear-gradient(180deg,#fef9c3 0%,#e8f6ff 100%)" }}>
      <Sparkles count={16} colors={["#FFD166", "#06d6a0", "#ef476f", "#118ab2"]} />

      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b border-black/5">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">PLAY</div>
            <h1 className="font-display font-bold text-xl">🎮 Arcade</h1>
          </div>
          <HUD />
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4">
        <AnimatePresence mode="wait">
          {!active ? (
            <motion.div key="hub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}>
              <p className="text-sm text-muted-foreground font-display mb-4 text-center">
                Take a break from quests and play for bonus coins! 🎉
              </p>
              <div className="grid grid-cols-2 gap-3">
                {GAMES.map((g, i) => {
                  const highScore = miniGameHighScores[
                    g.id === "spinner" ? "coin-spinner" :
                    g.id === "trivia" ? "daily-trivia" :
                    g.id === "treasure" ? "treasure-hunt" : "memory-match"
                  ] ?? 0;
                  return (
                    <motion.button
                      key={g.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActive(g.id)}
                      className="chunky-card p-5 text-center"
                      style={{ borderColor: `${g.color}55` }}
                    >
                      <motion.div
                        animate={{ y: [0, -6, 0], rotate: [-3, 3, -3] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.2 }}
                        className="text-5xl mb-2"
                      >
                        {g.emoji}
                      </motion.div>
                      <div className="font-display font-bold text-sm">{g.name}</div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">{g.desc}</div>
                      {highScore > 0 && (
                        <div className="text-[10px] font-display font-bold mt-2" style={{ color: g.color }}>
                          🏆 Best: {highScore}
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div key="active" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
              <button
                onClick={() => setActive(null)}
                className="text-xs font-display text-muted-foreground mb-3 flex items-center gap-1"
              >
                ← All games
              </button>
              {active === "spinner" && <CoinSpinner />}
              {active === "trivia" && <DailyTrivia />}
              {active === "treasure" && <TreasureHunt />}
              {active === "memory" && <MemoryMatch />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <BottomNav />
    </main>
  );
}
