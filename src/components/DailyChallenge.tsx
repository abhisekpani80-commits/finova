import { motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { useGame } from "@/lib/game-store";
import { MISSIONS } from "@/lib/missions";

export function DailyChallenge() {
  const { missionsCompleted, dailyXp, dailyGoal } = useGame();
  const navigate = useNavigate();

  const nextMission = MISSIONS.find((m) => !missionsCompleted.includes(m.slug) && !m.isPremium);
  const pct = Math.min(100, (dailyXp / dailyGoal) * 100);
  const done = dailyXp >= dailyGoal;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="chunky-card p-4"
      style={{
        background: done
          ? "linear-gradient(135deg,#06d6a0,#118ab2)"
          : "linear-gradient(135deg,#ffd166,#ef476f)",
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-xs tracking-widest text-white/80">
            {done ? "✅ DAILY GOAL REACHED!" : "📅 DAILY CHALLENGE"}
          </div>
          <div className="font-display font-bold text-white text-lg mt-0.5">
            {done ? "You earned it! Come back tomorrow 🎉" : `Earn ${dailyGoal - dailyXp} more XP today`}
          </div>
        </div>
        <div className="text-3xl">{done ? "🎁" : "⚡"}</div>
      </div>

      <div className="mt-3 h-3 rounded-full bg-white/30 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-white"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 80 }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-white/70 font-display">{dailyXp} XP</span>
        <span className="text-xs text-white/70 font-display">Goal: {dailyGoal} XP</span>
      </div>

      {!done && nextMission && (
        <button
          onClick={() => navigate({ to: `/mission/${nextMission.slug}` })}
          className="mt-3 w-full py-2.5 rounded-2xl font-display font-bold text-sm bg-white"
          style={{ color: "#ef476f" }}
        >
          Play {nextMission.emoji} {nextMission.name} →
        </button>
      )}
    </motion.div>
  );
}
