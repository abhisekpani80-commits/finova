import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { Companion } from "@/components/Companion";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { CompanionCoach } from "@/components/CompanionCoach";
import { sfx } from "@/lib/sfx";
import { getMission } from "@/lib/missions";
import { XPCelebration } from "@/components/XPCelebration";
import { LevelUpModal } from "@/components/LevelUpModal";
import { HeartsBar } from "@/components/HeartsBar";

export const Route = createFileRoute("/mission/startup-builder")({
  head: () => ({
    meta: [
      { title: "Startup Builder — FINNOVA" },
      { name: "description", content: "Pick a product, hire a team, and stay profitable over 5 turns." },
    ],
  }),
  component: StartupBuilderMission,
});

type Step = "intro" | "pick" | "build" | "reward";

type ProductId = "app" | "bake" | "craft";
type Product = {
  id: ProductId;
  emoji: string;
  name: string;
  baseRevenue: number;
  blurb: string;
};

const PRODUCTS: Product[] = [
  { id: "app", emoji: "📱", name: "Mobile App", baseRevenue: 30, blurb: "High revenue, needs a sharp team." },
  { id: "bake", emoji: "🧁", name: "Bakery", baseRevenue: 24, blurb: "Steady, reliable daily sales." },
  { id: "craft", emoji: "🎨", name: "Craft Shop", baseRevenue: 18, blurb: "Low cost, smaller upside." },
];

type HireId = "dev" | "sales" | "marketer";
type HireOption = {
  id: HireId;
  emoji: string;
  name: string;
  cost: number;
  output: number;
  blurb: string;
};

const HIRES: HireOption[] = [
  { id: "dev", emoji: "🧑‍💻", name: "Builder", cost: 6, output: 10, blurb: "Makes more product to sell." },
  { id: "sales", emoji: "🧑‍💼", name: "Sales Pro", cost: 8, output: 13, blurb: "Sells at a higher price." },
  { id: "marketer", emoji: "📣", name: "Marketer", cost: 5, output: 7, blurb: "Brings in extra customers." },
];

function StartupBuilderMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [product, setProduct] = useState<Product | null>(null);
  const [turn, setTurn] = useState(1);
  const [team, setTeam] = useState<HireOption[]>([]);
  const [log, setLog] = useState<Array<{ turn: number; revenue: number; cost: number; profit: number }>>([]);
  const [lastProfit, setLastProfit] = useState<number | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("startup-builder")!;

  const totalCost = team.reduce((s, h) => s + h.cost, 0);
  const totalOutput = team.reduce((s, h) => s + h.output, 0);
  const projectedRevenue = (product?.baseRevenue ?? 0) + totalOutput;
  const projectedProfit = projectedRevenue - totalCost;

  const finalize = (finalLog: typeof log) => {
    const totalProfit = finalLog.reduce((s, r) => s + Math.max(0, r.profit), 0);
    const profitableTurns = finalLog.filter((r) => r.profit > 0).length;
    const allProfitable = profitableTurns === 5;
    const baseXp = 60 + totalProfit + (allProfitable ? 20 : 0);
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const coinsEarned = Math.max(20, totalProfit);
    const stars = allProfitable ? 3 : profitableTurns >= 3 ? 2 : 1;

    addXp(baseXp);
    addStars(stars);
    addCoins(coinsEarned);
    addBadge("Founder");
    completeMission("startup-builder");
    recordMissionResult("startup-builder", { coins: coinsEarned, xp: totalXp, stars });
    finishOnboarding();
    sfx.chest(); setTimeout(() => sfx.win(), 400);

    setXpAmount(totalXp);
    setShowXp(true);
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#118AB2", "#6c4bf4", "#06D6A0", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const pickProduct = (p: Product) => {
    sfx.pop(); sfx.correct();
    setProduct(p);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ["#118AB2", "#6c4bf4"] });
    setStep("build");
  };

  const hire = (h: HireOption) => {
    const newTeam = [...team, h];
    const cost = newTeam.reduce((s, x) => s + x.cost, 0);
    const output = newTeam.reduce((s, x) => s + x.output, 0);
    const revenue = (product?.baseRevenue ?? 0) + output;
    const profit = revenue - cost;

    sfx.coin();
    const entry = { turn, revenue, cost, profit };
    const newLog = [...log, entry];
    setLog(newLog);
    setLastProfit(profit);
    setTeam(newTeam);

    if (profit > 0) {
      incrementCombo();
    } else {
      resetCombo();
      if (!isPremium) loseHeart();
      sfx.wrong();
    }

    if (turn >= 5) {
      setTimeout(() => finalize(newLog), 700);
    } else {
      setTurn((t) => t + 1);
      setTeam([]);
    }
  };

  const outOfHearts = !isPremium && hearts === 0;
  const lastEntry = log[log.length - 1];

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#cfe9f4 0%,#118ab2 100%)" }}>
      <Sparkles count={18} colors={["#118AB2", "#6c4bf4", "#ffffff", "#FFD166"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · ENTREPRENEUR CITY</div>
            <h1 className="font-display font-bold text-xl">Startup Builder 🚀</h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            <HUD />
            <HeartsBar />
          </div>
        </header>

        <div className="flex-1 grid place-items-center p-6">
          <AnimatePresence mode="wait">
            {outOfHearts ? (
              <motion.div key="failed" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="chunky-card p-8 max-w-sm w-full text-center">
                <div className="text-7xl mb-3">💔</div>
                <h2 className="font-display font-bold text-3xl">Out of Hearts!</h2>
                <p className="mt-3 text-muted-foreground text-sm">
                  Your startup ran out of steam. Get unlimited hearts, bonus missions, and double XP with Plus!
                </p>
                <button onClick={() => navigate({ to: "/premium" })} className="w-full pill-cta pill-cta-hover mt-6" style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}>
                  Get Unlimited Hearts 👑
                </button>
                <button onClick={() => navigate({ to: "/dashboard" })} className="w-full py-3 rounded-2xl font-display font-bold text-sm bg-gray-100 text-gray-700 mt-3 border-2">
                  Back to Map 🏠
                </button>
              </motion.div>
            ) : step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-lg text-center">
                {companion?.id && <div className="mx-auto mb-2"><Companion id={companion.id} size={140} /></div>}
                <h2 className="font-display font-bold text-3xl">Build a startup!</h2>
                <p className="mt-3 text-muted-foreground">
                  Pick a product, hire a team across 5 turns, and keep profit positive every turn. Profit = revenue − costs!
                </p>
                <button onClick={() => setStep("pick")} className="pill-cta pill-cta-hover mt-6">Let's build →</button>
              </motion.div>
            )}

            {step === "pick" && !outOfHearts && (
              <motion.div key="pick" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                <div className="chunky-card p-6 md:p-8 text-center">
                  <p className="font-display text-xs text-muted-foreground tracking-widest">CHOOSE YOUR PRODUCT</p>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mt-1">What will you sell?</h2>
                  <div className="mt-6 grid md:grid-cols-3 gap-4">
                    {PRODUCTS.map((p) => (
                      <motion.button key={p.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => pickProduct(p)} className="chunky-card p-5 text-left" style={{ borderColor: "#118ab233" }}>
                        <div className="text-5xl">{p.emoji}</div>
                        <div className="font-display font-bold text-lg mt-2">{p.name}</div>
                        <div className="text-sm text-muted-foreground">{p.blurb}</div>
                        <div className="mt-2 text-xs font-display font-bold" style={{ color: "var(--coral)" }}>Base revenue: ${p.baseRevenue}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === "build" && product && !outOfHearts && (
              <motion.div key="build" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                <div className="chunky-card p-6 md:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-xs text-muted-foreground tracking-widest">TURN {turn} / 5 · {product.emoji} {product.name}</p>
                      <h2 className="font-display font-bold text-2xl">Hire one team member</h2>
                    </div>
                    <div className="hud-chip">🔥 x{comboCount}</div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Revenue</div><div className="font-display font-bold text-green-600">${projectedRevenue}</div></div>
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Costs</div><div className="font-display font-bold text-red-500">${totalCost}</div></div>
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Profit</div><div className="font-display font-bold" style={{ color: projectedProfit > 0 ? "#06d6a0" : "#ef476f" }}>${projectedProfit}</div></div>
                  </div>

                  <div className="mt-4 grid md:grid-cols-3 gap-3">
                    {HIRES.map((h) => {
                      const newProfit = projectedRevenue + h.output - (totalCost + h.cost);
                      return (
                        <motion.button key={h.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => hire(h)} className="chunky-card p-4 text-left">
                          <div className="text-4xl">{h.emoji}</div>
                          <div className="font-display font-bold mt-1">{h.name}</div>
                          <div className="text-xs text-muted-foreground">{h.blurb}</div>
                          <div className="mt-2 flex justify-between text-xs font-display font-bold">
                            <span className="text-red-500">−${h.cost}</span>
                            <span className="text-green-600">+${h.output}</span>
                          </div>
                          <div className="mt-1 text-[10px] text-muted-foreground">Profit → ${newProfit} {newProfit > 0 ? "✅" : "⚠️"}</div>
                        </motion.button>
                      );
                    })}
                  </div>

                  {lastEntry && (
                    <div className="mt-4 text-sm text-center">
                      Last turn: revenue ${lastEntry.revenue} − costs ${lastEntry.cost} = <strong style={{ color: lastEntry.profit > 0 ? "#06d6a0" : "#ef476f" }}>${lastEntry.profit}</strong> {lastProfit !== null && lastProfit > 0 ? "🎉" : ""}
                    </div>
                  )}
                  {log.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1 justify-center">
                      {log.map((r, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-display font-bold" style={{ background: r.profit > 0 ? "#06d6a033" : "#ef476f33", color: r.profit > 0 ? "#06d6a0" : "#ef476f" }}>
                          T{r.turn}: ${r.profit}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" initial={{ rotate: 0 }} animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>🚀</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Startup Launched!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${Math.max(20, log.reduce((s, r) => s + Math.max(0, r.profit), 0))}`} />
                  <Row emoji="⭐" label="Stars" value={`+${log.filter((r) => r.profit > 0).length === 5 ? 3 : log.filter((r) => r.profit > 0).length >= 3 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Founder" />
                </div>
                <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6">Continue Adventure →</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}

function Row({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-display flex items-center gap-2"><span className="text-2xl">{emoji}</span>{label}</span>
      <motion.span className="font-display font-bold text-lg" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }} style={{ color: "var(--coral)" }}>
        {value}
      </motion.span>
    </div>
  );
}
