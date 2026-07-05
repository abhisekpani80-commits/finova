import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { MISSIONS, WORLD_ORDER, WORLD_META, type MissionWorld } from "@/lib/missions";
import { useGame } from "@/lib/game-store";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/missions/")({
  head: () => ({
    meta: [
      { title: "Missions — FINNOVA" },
      { name: "description", content: "Every quest across 4 worlds: what you'll learn and what you'll earn." },
    ],
  }),
  component: MissionsIndex,
});

function MissionsIndex() {
  const navigate = useNavigate();
  const { missionsCompleted, missionStats, isPremium, parentVerified } = useGame();
  const [world, setWorld] = useState<MissionWorld>("Money Village");

  const worldMissions = MISSIONS.filter((m) => m.world === world);

  return (
    <main className="relative min-h-screen pb-24" style={{ background: WORLD_META[world].gradient }}>
      <Sparkles count={16} />
      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/70 border-b border-black/5">
        <div className="max-w-5xl mx-auto p-3 md:p-4 flex items-center justify-between gap-4">
          <Link to="/dashboard" className="font-display text-sm underline">← Home</Link>
          <div className="font-display font-bold text-white text-outline">Quest Map</div>
          <HUD />
        </div>
      </header>

      <section className="max-w-5xl mx-auto p-4 md:p-8">
        <h1 className="font-display font-bold text-3xl md:text-5xl text-white text-outline">Choose your world</h1>
        <p className="text-white/90 mt-1 max-w-xl font-display text-outline">
          Each world teaches new money skills. Complete one to unlock the next!
        </p>

        {/* World tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {WORLD_ORDER.map((w) => {
            const meta = WORLD_META[w];
            const active = w === world;
            const count = MISSIONS.filter((m) => m.world === w).length;
            const done = MISSIONS.filter((m) => m.world === w && missionsCompleted.includes(m.slug)).length;
            return (
              <motion.button
                key={w}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setWorld(w)}
                className="flex-shrink-0 px-4 py-3 rounded-2xl font-display font-bold text-sm transition-all text-left"
                style={{
                  background: active ? "white" : "rgba(255,255,255,0.2)",
                  color: active ? meta.accent : "white",
                  border: active ? `3px solid ${meta.accent}` : "2px solid rgba(255,255,255,0.3)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div className="text-2xl">{meta.emoji}</div>
                <div className="mt-1">{w}</div>
                <div className="text-[10px] opacity-70 font-display">{done}/{count} done</div>
              </motion.button>
            );
          })}
        </div>

        {/* Mission cards */}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {worldMissions.map((m, i) => {
            const done = missionsCompleted.includes(m.slug);
            const unlocked = i === 0 || missionsCompleted.includes(worldMissions[i - 1]?.slug ?? "");
            const stat = missionStats[m.slug];
            const locked = !unlocked && !(isPremium && m.isPremium);
            return (
              <motion.button
                key={m.slug}
                whileHover={unlocked ? { y: -4 } : undefined}
                whileTap={unlocked ? { scale: 0.98 } : undefined}
                disabled={!unlocked}
                onClick={() => navigate({ to: "/missions/$slug", params: { slug: m.slug } })}
                className="chunky-card p-5 text-left relative"
                style={{ borderColor: `${m.accent}55`, opacity: unlocked ? 1 : 0.6 }}
              >
                <div className="flex items-start justify-between">
                  <div className="font-display text-xs tracking-widest text-muted-foreground">
                    MISSION {m.order}
                  </div>
                  <motion.div className="text-4xl" animate={done ? {} : { y: [0, -4, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                    {m.emoji}
                  </motion.div>
                </div>
                <div className="font-display font-bold text-lg mt-1">{m.name}</div>
                <div className="text-sm text-muted-foreground">{m.tagline}</div>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-display px-2 py-0.5 rounded-full" style={{ background: `${m.accent}22`, color: m.accent }}>
                    💡 {m.concept}
                  </span>
                  <span className="text-xs font-display text-muted-foreground">{"⭐".repeat(m.difficulty)}</span>
                </div>
                <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground font-display">
                  <span>⏱ {m.duration}</span>
                  {stat && <span>· 🎯 {stat.plays} plays</span>}
                  {stat && <span>· ⭐ best {stat.bestStars}</span>}
                </div>
                <div className="mt-3 px-3 py-1.5 rounded-full font-display font-bold text-white text-sm inline-block"
                  style={{ background: unlocked ? m.accent : "#94a3b8" }}>
                  {done ? "✓ Review" : unlocked ? "View →" : "🔒 Locked"}
                </div>
                {m.isPremium && !isPremium && (
                  <span className="absolute top-3 right-3 text-xs">👑</span>
                )}
                {done && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-display font-bold text-white" style={{ background: "var(--mint)" }}>
                    ✓ DONE
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      <BottomNav />
    </main>
  );
}
