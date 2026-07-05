import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { getMission, MISSIONS, type MissionMeta } from "@/lib/missions";
import { useGame } from "@/lib/game-store";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { Companion } from "@/components/Companion";
import { sfx } from "@/lib/sfx";

export const Route = createFileRoute("/missions/$slug")({
  head: ({ params }) => {
    const m = getMission(params.slug);
    return {
      meta: [
        { title: m ? `${m.name} — FINNOVA` : "Mission — FINNOVA" },
        { name: "description", content: m?.tagline ?? "A FINNOVA mission." },
      ],
    };
  },
  component: MissionDetail,
});

function MissionDetail() {
  const { slug } = Route.useParams();
  const mission = getMission(slug) as MissionMeta | undefined;
  const navigate = useNavigate();
  const { missionsCompleted, missionStats, companion } = useGame();

  if (!mission) {
    return (
      <main className="min-h-screen grid place-items-center p-8 text-center">
        <div>
          <div className="text-6xl">🗺️</div>
          <h1 className="font-display font-bold text-3xl mt-2">Mission not found</h1>
          <Link to="/missions" className="pill-cta pill-cta-hover inline-block mt-4">Back to missions</Link>
        </div>
      </main>
    );
  }

  const done = missionsCompleted.includes(mission.slug);
  const idx = MISSIONS.findIndex((x) => x.slug === mission.slug);
  const unlocked = idx === 0 || missionsCompleted.includes(MISSIONS[idx - 1].slug);
  const stat = missionStats[mission.slug];
  const next = MISSIONS[idx + 1];


  const MISSION_PATHS: Record<string, string> = {
    lemonade: "/mission/lemonade",
    "piggy-bank": "/mission/piggy-bank",
    "market-day": "/mission/market-day",
    "coin-flip": "/mission/coin-flip",
    "savings-jar": "/mission/savings-jar",
    "trade-or-keep": "/mission/trade-or-keep",
    "budget-blaster": "/mission/budget-blaster",
    "tree-of-savings": "/mission/tree-of-savings",
    "emergency-fund": "/mission/emergency-fund",
    "squirrel-stash": "/mission/squirrel-stash",
    "startup-builder": "/mission/startup-builder",
    "customer-catcher": "/mission/customer-catcher",
    "pricing-pro": "/mission/pricing-pro",
    "stock-climb": "/mission/stock-climb",
    "dividend-river": "/mission/dividend-river",
    "risk-ranger": "/mission/risk-ranger",
  };

  const start = () => {
    sfx.unlock();
    sfx.click();
    const path = MISSION_PATHS[mission.slug];
    if (path) navigate({ to: path as any });
  };

  return (
    <main className="relative min-h-screen" style={{ background: mission.gradient }}>
      <Sparkles count={22} />
      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/50 border-b border-white/60">
        <div className="max-w-4xl mx-auto p-3 md:p-4 flex items-center justify-between gap-4">
          <Link to="/missions" className="font-display text-sm underline">← All missions</Link>
          <HUD />
        </div>
      </header>

      <section className="max-w-4xl mx-auto p-4 md:p-8 relative">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
          <div>
            <div className="font-display text-xs tracking-widest text-white/90 text-outline">
              MISSION {mission.order} · MONEY VILLAGE
            </div>
            <h1 className="font-display font-bold text-4xl md:text-6xl text-white text-outline">{mission.name}</h1>
            <p className="mt-2 font-display text-white/95 text-lg text-outline">{mission.tagline}</p>
            <div className="mt-4 inline-flex items-center gap-2 chunky-card px-3 py-1.5">
              <span className="text-xl">💡</span>
              <span className="font-display font-bold text-sm">{mission.concept}</span>
            </div>
          </div>
          <div className="justify-self-center">
            <motion.div
              className="text-[8rem] leading-none"
              animate={{ y: [0, -12, 0], rotate: [-3, 3, -3] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              {mission.emoji}
            </motion.div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="chunky-card p-5">
            <div className="font-display text-xs tracking-widest text-muted-foreground">WHAT YOU'LL LEARN</div>
            <div className="font-display font-bold text-lg mt-1">{mission.concept}</div>
            <p className="text-sm mt-2 leading-relaxed">{mission.conceptExplain}</p>
          </div>

          <div className="chunky-card p-5">
            <div className="font-display text-xs tracking-widest text-muted-foreground">OBJECTIVES</div>
            <ul className="mt-2 space-y-2">
              {mission.objectives.map((o, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 w-5 h-5 rounded-full grid place-items-center text-white text-xs font-display font-bold" style={{ background: mission.accent }}>{i + 1}</span>
                  <span className="text-sm">{o}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="chunky-card p-5">
            <div className="font-display text-xs tracking-widest text-muted-foreground">REWARDS</div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm font-display">
              <div>🪙 {mission.rewardsPreview.coins}</div>
              <div>⚡ {mission.rewardsPreview.xp}</div>
              <div>⭐ {mission.rewardsPreview.stars}</div>
              <div>🏅 {mission.rewardsPreview.badge}</div>
            </div>
          </div>

          <div className="chunky-card p-5">
            <div className="font-display text-xs tracking-widest text-muted-foreground">YOUR PROGRESS</div>
            {stat ? (
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm font-display">
                <div>🎯 {stat.plays} play{stat.plays !== 1 ? "s" : ""}</div>
                <div>🪙 best {stat.bestCoins}</div>
                <div>⚡ best {stat.bestXp}</div>
                <div>⭐ best {stat.bestStars}</div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground mt-2">Not played yet. Your treasure awaits!</p>
            )}
            {done && (
              <div className="mt-3 inline-block px-3 py-1 rounded-full text-xs font-display font-bold text-white" style={{ background: "var(--mint)" }}>
                ✓ Completed
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            {companion?.id && <Companion id={companion.id} size={72} />}
            <div className="chunky-card px-3 py-2 font-display font-bold text-sm max-w-xs">
              {done ? "Ready to beat your best?" : "I'll be right beside you the whole time!"}
            </div>
          </div>
          <div className="flex gap-2">
            {next && done && (
              <button onClick={() => navigate({ to: "/missions/$slug", params: { slug: next.slug } })}
                      className="px-4 py-2 rounded-full font-display font-bold text-sm chunky-card">
                Next: {next.name} →
              </button>
            )}
            <button
              disabled={!unlocked}
              onClick={start}
              className="pill-cta pill-cta-hover disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {done ? "Play again" : unlocked ? "Start mission" : "🔒 Locked"} →
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
