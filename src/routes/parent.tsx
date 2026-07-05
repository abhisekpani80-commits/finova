import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useGame } from "@/lib/game-store";
import { MISSIONS } from "@/lib/missions";
import { getCompanion, getWorld } from "@/lib/game-data";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/parent")({
  head: () => ({
    meta: [
      { title: "Parent Dashboard — FINNOVA" },
      { name: "description", content: "Track your child's financial learning progress in FINNOVA." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ParentDashboard,
});

function ParentDashboard() {
  const navigate = useNavigate();
  const {
    player, companion, world, coins, xp, level, streak, stars, badges,
    missionsCompleted, missionStats, soundEnabled, setSoundEnabled, isPremium, setPremium
  } = useGame();
  const c = getCompanion(companion?.id);
  const w = getWorld(world);

  const totalPlays = Object.values(missionStats).reduce((s, m) => s + m.plays, 0);
  const totalMinutes = totalPlays * 3; // rough estimate
  const conceptsCovered = MISSIONS.filter((m) => missionsCompleted.includes(m.slug)).map((m) => m.concept);

  // Recommendations: Find first locked or unplayed mission
  const nextRecommended = MISSIONS.find(m => !missionsCompleted.includes(m.slug));

  return (
    <main className="min-h-screen pb-24 bg-slate-50">
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">PARENT AREA</div>
            <h1 className="font-display font-bold text-xl">Learning Dashboard</h1>
          </div>
          <Link to="/dashboard" className="font-display text-xs underline">Back to play →</Link>
        </div>
      </header>

      <section className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Child Summary */}
        <div className="chunky-card p-4 flex items-center gap-4 bg-white">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex-shrink-0 flex items-center justify-center">
            <img src={c.img} alt="" className="w-12 h-12 object-contain" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">ACTIVE EXPLORER</div>
            <div className="font-display font-bold text-lg truncate">{player?.name || "Your child"} {isPremium && "👑"}</div>
            <div className="text-xs text-muted-foreground truncate">
              Age {player?.age || "—"} · World: {w.name}
            </div>
          </div>
          <div className="flex gap-2 flex-shrink-0 text-center">
            <Stat label="Level" value={level} />
            <Stat label="Coins" value={coins} tint="#FFD166" />
          </div>
        </div>

        {/* Premium Banner */}
        {!isPremium ? (
          <div className="rounded-3xl p-5 text-white relative overflow-hidden"
            style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">👑</span>
                <span className="font-display font-bold text-base">Get FINNOVA Plus Weekly Reports</span>
              </div>
              <p className="text-xs text-white/90 font-display mb-3">
                Unlock weekly concept breakdowns, email summaries, and all 7 learning games for your child.
              </p>
              <div className="flex gap-2">
                <Link to="/premium" className="px-4 py-2 rounded-xl font-display font-bold text-xs bg-white text-violet-700">
                  Upgrade (₹199/mo)
                </Link>
                <button onClick={() => setPremium(true)} className="px-4 py-2 rounded-xl font-display font-bold text-xs bg-white/20 text-white border border-white/20">
                  Quick Trial
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl p-4 text-white flex items-center justify-between"
            style={{ background: "linear-gradient(135deg,#06d6a0,#118ab2)" }}>
            <div className="font-display text-sm font-bold">👑 Plus Active — Parent Reports Unlocked!</div>
            <span className="text-xs opacity-75">Weekly updates active</span>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2">
          <div className="chunky-card p-3 text-center">
            <div className="font-display text-[9px] tracking-widest text-muted-foreground">QUESTS DONE</div>
            <div className="font-display font-bold text-xl mt-0.5">
              {missionsCompleted.length} <span className="text-xs text-muted-foreground">/ {MISSIONS.length}</span>
            </div>
          </div>
          <div className="chunky-card p-3 text-center">
            <div className="font-display text-[9px] tracking-widest text-muted-foreground">TIME SPENT</div>
            <div className="font-display font-bold text-xl mt-0.5">~{totalMinutes} min</div>
          </div>
          <div className="chunky-card p-3 text-center">
            <div className="font-display text-[9px] tracking-widest text-muted-foreground">STREAK</div>
            <div className="font-display font-bold text-xl mt-0.5">🔥 {streak} days</div>
          </div>
        </div>

        {/* Recommendations */}
        {nextRecommended && (
          <div className="chunky-card p-4 bg-white">
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">RECOMMENDED NEXT</div>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-4xl">{nextRecommended.emoji}</span>
              <div className="flex-1">
                <div className="font-display font-bold text-sm">{nextRecommended.name}</div>
                <div className="text-xs text-muted-foreground">Teaches: {nextRecommended.concept}</div>
              </div>
              <button
                onClick={() => navigate({ to: `/mission/${nextRecommended.slug}` as any })}
                className="px-3 py-1.5 rounded-xl font-display font-bold text-xs bg-slate-100 border"
              >
                Play next →
              </button>
            </div>
          </div>
        )}

        {/* Concept Breakdown */}
        <div className="chunky-card p-4">
          <h2 className="font-display font-bold text-base mb-1">Financial Concept Guide</h2>
          <p className="text-xs text-muted-foreground mb-3">Simple language to talk about money with your child:</p>
          <div className="space-y-3">
            {MISSIONS.map((m) => {
              const covered = missionsCompleted.includes(m.slug);
              return (
                <div key={m.slug} className="p-3 rounded-2xl border-2"
                  style={{
                    borderColor: covered ? `${m.accent}66` : "#e2e8f0",
                    background: covered ? `${m.accent}0a` : "transparent",
                  }}>
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-xs flex items-center gap-1.5">
                      <span>{m.emoji}</span> {m.concept}
                    </span>
                    <span className="text-[10px] font-display font-bold uppercase" style={{ color: covered ? m.accent : "#94a3b8" }}>
                      {covered ? "✓ Learned" : "○ Not started"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{m.conceptExplain}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="chunky-card p-4">
          <h2 className="font-display font-bold text-base mb-3">Activity Timeline</h2>
          <div className="relative border-l-2 pl-4 ml-2 space-y-4">
            {missionsCompleted.length === 0 ? (
              <p className="text-xs text-muted-foreground font-display">No missions completed yet.</p>
            ) : (
              missionsCompleted.map((slug) => {
                const m = MISSIONS.find(x => x.slug === slug);
                const stat = missionStats[slug];
                if (!m) return null;
                return (
                  <div key={slug} className="relative">
                    <span className="absolute -left-[25px] top-0 bg-white border-2 rounded-full w-4 h-4" />
                    <div className="text-xs font-display font-bold">{m.name} completed</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Played {stat?.plays || 1} time(s) · Best score: {stat?.bestCoins || 0} coins
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Settings */}
        <div className="chunky-card p-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-sm">Sound effects</h2>
            <div className="text-[11px] text-muted-foreground">Coins, cheers, and adventure sounds.</div>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="px-4 py-2 rounded-full font-display font-bold text-white text-xs"
            style={{ background: soundEnabled ? "var(--mint)" : "#94a3b8" }}
          >
            {soundEnabled ? "🔊 On" : "🔈 Off"}
          </button>
        </div>

      </section>

      <BottomNav />
    </main>
  );
}

function Stat({ label, value, tint }: { label: string; value: number | string; tint?: string }) {
  return (
    <div className="text-center min-w-[50px]">
      <div className="font-display font-bold text-base" style={{ color: tint }}>{value}</div>
      <div className="text-[9px] tracking-widest text-muted-foreground font-display">{label}</div>
    </div>
  );
}
