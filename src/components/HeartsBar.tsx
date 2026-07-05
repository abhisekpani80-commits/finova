import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { useGame } from "@/lib/game-store";

export function HeartsBar({ showUpgrade = true }: { showUpgrade?: boolean }) {
  const { hearts, maxHearts, isPremium } = useGame();
  const displayHearts = isPremium ? 5 : Math.min(hearts, 5);
  const filled = isPremium ? 5 : hearts;

  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <motion.span
          key={i}
          animate={i < filled ? { scale: [1, 1.2, 1] } : { scale: 1 }}
          transition={{ delay: i * 0.08 }}
          className="text-lg"
          style={{ filter: i < filled ? "none" : "grayscale(1) opacity(0.35)" }}
        >
          ❤️
        </motion.span>
      ))}
      {isPremium && (
        <span className="text-xs font-display font-bold ml-1" style={{ color: "#ffd166" }}>∞</span>
      )}
      {!isPremium && hearts === 0 && showUpgrade && (
        <Link to="/premium" className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-display font-bold text-white" style={{ background: "linear-gradient(90deg,#ef476f,#6c4bf4)" }}>
          Get ∞ 👑
        </Link>
      )}
    </div>
  );
}
