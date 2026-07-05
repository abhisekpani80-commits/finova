import { motion } from "framer-motion";
import { useGame } from "@/lib/game-store";

export function StreakCalendar() {
  const { streak, streakDays } = useGame();
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const today = new Date();
  const todayDay = (today.getDay() + 6) % 7; // Monday = 0

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🔥</span>
        <div>
          <div className="font-display font-bold text-xl">{streak} day streak!</div>
          <div className="text-xs text-muted-foreground font-display">Keep it going!</div>
        </div>
      </div>
      <div className="flex gap-2 justify-between">
        {days.map((d, i) => {
          const isPast = i < todayDay;
          const isToday = i === todayDay;
          const dayDate = new Date(today);
          dayDate.setDate(today.getDate() - (todayDay - i));
          const dateStr = dayDate.toISOString().split("T")[0];
          const done = streakDays.includes(dateStr);
          return (
            <motion.div
              key={i}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div className="text-[10px] font-display font-bold text-muted-foreground">{d}</div>
              <div
                className="w-full aspect-square rounded-xl flex items-center justify-center text-sm"
                style={{
                  background: done
                    ? "linear-gradient(135deg,#ffd166,#ef476f)"
                    : isToday
                    ? "rgba(239,71,111,0.12)"
                    : "rgba(0,0,0,0.05)",
                  border: isToday ? "2px solid #ef476f" : "2px solid transparent",
                }}
              >
                {done ? "🔥" : isPast && !done ? "💤" : isToday ? "👆" : ""}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
