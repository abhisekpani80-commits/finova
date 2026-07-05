import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useGame } from "@/lib/game-store";
import { Companion } from "@/components/Companion";
import { Sparkles } from "@/components/Sparkles";
import { BottomNav } from "@/components/BottomNav";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { MISSIONS } from "@/lib/missions";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile — FINNOVA" },
      { name: "description", content: "See your stats, badges, and achievements." },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { player, companion, level, xp, coins, streak, badges, missionsCompleted, missionStats, achievements, ownedItems, equippedItems, streakDays } = useGame();

  const totalCoinsEarned = Object.values(missionStats).reduce((s, m) => s + m.totalCoins, 0);
  const daysActive = streakDays.length;
  const xpForNext = Math.ceil((Math.sqrt((level) / 1) * Math.sqrt(50)) + 50); // rough estimate
  const totalMissions = MISSIONS.length;

  const categoryLabels: Record<string, string> = {
    missions: "🎯 Missions",
    streaks: "🔥 Streaks",
    collection: "🎁 Collection",
    mastery: "📊 Mastery",
    shop: "🛍️ Shop",
  };

  return (
    <main className="min-h-screen pb-24" style={{ background: "linear-gradient(180deg,#fff8ec 0%,#e8f6ff 100%)" }}>
      <Sparkles count={14} colors={["#ffd166", "#ef476f", "#06d6a0"]} />

      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b border-black/5">
        <div className="max-w-lg mx-auto px-4 py-3 text-center">
          <div className="font-display text-[10px] tracking-widest text-muted-foreground">YOUR PROFILE</div>
          <h1 className="font-display font-bold text-xl">⭐ {player?.name || "Explorer"}</h1>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Avatar & Level Ring */}
        <div className="chunky-card p-6 text-center relative overflow-hidden">
          <motion.div
            className="absolute inset-0 opacity-20"
            animate={{ background: ["linear-gradient(135deg,#ffd16633,transparent)", "linear-gradient(135deg,#06d6a033,transparent)", "linear-gradient(135deg,#ffd16633,transparent)"] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <div className="relative z-10">
            <div className="mx-auto" style={{ width: 100, height: 100 }}>
              {companion?.id && <Companion id={companion.id} size={100} bob />}
            </div>
            <div className="mt-3">
              <div className="font-display font-bold text-2xl">{player?.name || "Explorer"}</div>
              <div className="font-display text-sm text-muted-foreground">Level {level}</div>
            </div>
            {/* XP progress bar */}
            <div className="mt-3 max-w-xs mx-auto">
              <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg,#06d6a0,#118ab2)", width: `${Math.min(100, (xp % 100))}%` }}
                  transition={{ type: "spring", stiffness: 120 }}
                />
              </div>
              <div className="text-[10px] text-muted-foreground font-display mt-1">{xp} XP</div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard emoji="🪙" label="Coins" value={coins.toString()} accent="#ffd166" />
          <StatCard emoji="🔥" label="Streak" value={`${streak} days`} accent="#ef476f" />
          <StatCard emoji="📋" label="Missions" value={`${missionsCompleted.length}/${totalMissions}`} accent="#118ab2" />
          <StatCard emoji="📅" label="Days Active" value={daysActive.toString()} accent="#06d6a0" />
          <StatCard emoji="🏅" label="Badges" value={badges.length.toString()} accent="#ef476f" />
          <StatCard emoji="🏆" label="Achievements" value={`${achievements.length}/${ACHIEVEMENTS.length}`} accent="#6c4bf4" />
        </div>

        {/* Equipped Items */}
        {Object.keys(equippedItems).length > 0 && (
          <div className="chunky-card p-4">
            <div className="font-display text-xs tracking-widest text-muted-foreground mb-2">EQUIPPED</div>
            <div className="flex gap-2">
              {Object.entries(equippedItems).map(([slot, id]) => (
                <div key={slot} className="px-3 py-2 rounded-2xl bg-gray-50 border-2 text-center">
                  <div className="text-xs text-muted-foreground font-display capitalize">{slot}</div>
                  <div className="text-lg">{id === "hat-crown" ? "👑" : id === "hat-top" ? "🎩" : "🛍️"}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Badges */}
        <div className="chunky-card p-4">
          <h2 className="font-display font-bold text-base mb-3">🏅 Badges ({badges.length})</h2>
          {badges.length === 0 ? (
            <p className="text-sm text-muted-foreground font-display text-center py-3">Complete missions to earn badges!</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <motion.div key={b} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="px-3 py-2 rounded-full font-display text-xs font-bold flex items-center gap-1.5 text-white"
                  style={{ background: "linear-gradient(135deg,#ffd166,#ef476f)" }}>
                  🏅 {b}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="chunky-card p-4">
          <h2 className="font-display font-bold text-base mb-3">🏆 Achievements ({achievements.length}/{ACHIEVEMENTS.length})</h2>
          {Object.entries(categoryLabels).map(([cat, label]) => {
            const achs = ACHIEVEMENTS.filter((a) => a.category === cat);
            return (
              <div key={cat} className="mb-3 last:mb-0">
                <div className="font-display text-xs tracking-widest text-muted-foreground mb-2">{label}</div>
                <div className="space-y-1.5">
                  {achs.map((a) => {
                    const unlocked = achievements.includes(a.id);
                    return (
                      <motion.div
                        key={a.id}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2.5 p-2 rounded-xl"
                        style={{
                          background: unlocked ? a.tierBg : "transparent",
                          border: `1px solid ${unlocked ? a.tierBorder : "#e2e8f0"}`,
                          opacity: unlocked ? 1 : 0.5,
                        }}
                      >
                        <span className="text-xl">{a.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-display text-xs font-bold truncate">{a.name}</div>
                          <div className="text-[10px] text-muted-foreground truncate">{a.description}</div>
                        </div>
                        <span className="text-[9px] font-display font-bold uppercase px-1.5 py-0.5 rounded-full"
                          style={{ color: unlocked ? a.tierColor : "#94a3b8", background: unlocked ? a.tierBg : "#f1f5f9" }}>
                          {a.tier}
                        </span>
                        {unlocked && <span className="text-xs">✓</span>}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Shareable Card */}
        <div className="chunky-card p-5 text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#1b1b3a,#2a1d64,#6c4bf4)" }}>
          <Sparkles count={8} colors={["#ffd166", "#ffffff"]} />
          <div className="relative z-10">
            <div className="text-4xl mb-2">🌟</div>
            <div className="font-display font-bold text-white text-lg">{player?.name || "Explorer"}</div>
            <div className="font-display text-white/70 text-sm">Level {level} · {missionsCompleted.length} Quests · {streak}🔥 Streak</div>
            <div className="flex items-center justify-center gap-2 mt-3">
              {badges.slice(0, 3).map((b) => (
                <span key={b} className="px-2 py-1 rounded-full text-[10px] font-display font-bold text-white/90 bg-white/15">
                  🏅 {b}
                </span>
              ))}
            </div>
            <button
              onClick={() => window.print()}
              className="mt-4 px-4 py-2 rounded-2xl font-display font-bold text-sm text-white/80 bg-white/15 border border-white/20"
            >
              📸 Save Card
            </button>
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  );
}

function StatCard({ emoji, label, value, accent }: { emoji: string; label: string; value: string; accent: string }) {
  return (
    <div className="chunky-card p-3 text-center">
      <div className="text-2xl">{emoji}</div>
      <div className="font-display font-bold text-lg" style={{ color: accent }}>{value}</div>
      <div className="font-display text-[10px] text-muted-foreground tracking-widest">{label}</div>
    </div>
  );
}
