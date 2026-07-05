import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useEffect } from "react";
import { useGame } from "@/lib/game-store";

export function LevelUpModal() {
  const { justLeveledUp, level, clearLevelUp } = useGame();

  useEffect(() => {
    if (justLeveledUp) {
      confetti({
        particleCount: 180,
        spread: 120,
        origin: { y: 0.5 },
        colors: ["#FFD166", "#EF476F", "#06D6A0", "#6c4bf4"],
      });
      const t = setTimeout(clearLevelUp, 3500);
      return () => clearTimeout(t);
    }
  }, [justLeveledUp, clearLevelUp]);

  const titles: Record<number, string> = {
    1: "Coin Sprout", 2: "Money Seed", 3: "Budget Scout", 4: "Market Explorer",
    5: "Savings Champion", 6: "Trade Master", 7: "Coin Wizard", 8: "Money Hero",
    9: "Finance Knight", 10: "Economy Legend",
  };
  const title = titles[level] || `Level ${level} Legend`;

  return (
    <AnimatePresence>
      {justLeveledUp && (
        <motion.div
          key="lvlup"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}
          onClick={clearLevelUp}
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -8 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="chunky-card p-8 max-w-sm w-full text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -6, 6, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-7xl mb-4"
            >
              🌟
            </motion.div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">LEVEL UP!</div>
            <h2 className="font-display font-bold text-4xl mt-1" style={{ color: "#ef476f" }}>
              Level {level}
            </h2>
            <div
              className="mt-3 px-4 py-2 rounded-full font-display font-bold text-white inline-block"
              style={{ background: "linear-gradient(135deg,#ffd166,#ef476f)" }}
            >
              🏆 {title}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              You're getting so good at this! Keep going!
            </p>
            <button
              onClick={clearLevelUp}
              className="pill-cta pill-cta-hover mt-6 text-base px-6 py-3"
            >
              Keep Adventuring →
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
