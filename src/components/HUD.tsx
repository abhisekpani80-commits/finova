import { motion } from "framer-motion";
import { useGame } from "@/lib/game-store";
import { getCompanion } from "@/lib/game-data";

export function HUD() {
  const { coins, xp, level, companion } = useGame();
  const c = getCompanion(companion?.id);
  const xpPct = xp % 100;

  return (
    <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
      <div className="hud-chip text-xs md:text-sm">
        <img src={c.img} alt="" className="w-5 h-5 md:w-6 md:h-6 rounded-full object-contain" />
        <span>Lv {level}</span>
      </div>
      <div className="hud-chip text-xs md:text-sm" style={{ borderColor: "#ffd16644" }}>
        <span>🪙</span>
        <motion.span key={coins} initial={{ scale: 1.4, color: "#ef476f" }} animate={{ scale: 1, color: "inherit" }} className="tabular-nums">
          {coins}
        </motion.span>
      </div>
      <div className="hidden md:flex items-center gap-2 min-w-[120px]">
        <div className="relative h-2 flex-1 rounded-full bg-white border border-black/10 overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: "linear-gradient(90deg,#06d6a0,#118ab2)" }}
            animate={{ width: `${xpPct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
          />
        </div>
        <span className="font-display text-xs text-muted-foreground">XP</span>
      </div>
    </div>
  );
}
