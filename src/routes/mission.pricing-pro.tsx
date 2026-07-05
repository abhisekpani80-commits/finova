import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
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

export const Route = createFileRoute("/mission/pricing-pro")({
  head: () => ({
    meta: [
      { title: "Pricing Pro — FINNOVA" },
      { name: "description", content: "Find the profit-maximizing price across three customer segments." },
    ],
  }),
  component: PricingProMission,
});

type Step = "intro" | "price" | "reward";

type Segment = { id: string; name: string; emoji: string; bonus: number; cost: number };

const SEGMENTS: Segment[] = [
  { id: "bargain", name: "Bargain Hunters", emoji: "🛒", bonus: 20, cost: 15 },
  { id: "main", name: "Everyday Shoppers", emoji: "🧑", bonus: 0, cost: 25 },
  { id: "premium", name: "Premium Buyers", emoji: "💎", bonus: -20, cost: 40 },
];

// demand = max(0, 100 - price*8 + segment_bonus); profit = price*demand - cost
function demandFor(price: number, bonus: number) {
  return Math.max(0, Math.round(100 - price * 8 + bonus));
}
function profitFor(price: number, seg: Segment) {
  return price * demandFor(price, seg.bonus) - seg.cost;
}
function bestPrice(seg: Segment) {
  let best = 1, bestP = -Infinity;
  for (let p = 1; p <= 10; p++) {
    const pr = profitFor(p, seg);
    if (pr > bestP) { bestP = pr; best = p; }
  }
  return best;
}

function PricingProMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, incrementCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [price, setPrice] = useState(5);
  const [segIdx, setSegIdx] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("pricing-pro")!;
  const seg = SEGMENTS[segIdx];

  const lockPrice = () => {
    if (locked) return;
    setLocked(true);
    const profit = profitFor(price, seg);
    const target = bestPrice(seg);
    const onTarget = price === target;
    if (onTarget) { sfx.correct(); sfx.coin(); incrementCombo(); }
    else sfx.pop();
    confetti({ particleCount: onTarget ? 80 : 40, spread: 70, origin: { y: 0.6 }, colors: onTarget ? ["#06D6A0", "#ffd166"] : ["#ffd166", "#ef476f"] });

    const newResults = [...results, profit];
    setResults(newResults);

    setTimeout(() => {
      if (segIdx + 1 < SEGMENTS.length) {
        setSegIdx(segIdx + 1);
        setPrice(5);
        setLocked(false);
      } else {
        finalize(newResults);
      }
    }, 1100);
  };

  const finalize = (all: number[]) => {
    const totalProfit = all.reduce((s, p) => s + Math.max(0, p), 0);
    const hits = all.filter((p, i) => price === bestPrice(SEGMENTS[i]) || p >= 0).length;
    const baseXp = 55 + totalProfit;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const coinsEarned = Math.max(25, totalProfit);
    const stars = hits >= 3 ? 3 : hits >= 2 ? 2 : 1;

    addXp(baseXp);
    addStars(stars);
    addCoins(coinsEarned);
    addBadge("Pricing Pro");
    completeMission("pricing-pro");
    recordMissionResult("pricing-pro", { coins: coinsEarned, xp: totalXp, stars });
    finishOnboarding();
    sfx.chest(); setTimeout(() => sfx.win(), 400);

    setXpAmount(totalXp);
    setShowXp(true);
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#ffd166", "#ef476f", "#06D6A0", "#118AB2"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const outOfHearts = !isPremium && hearts === 0;
  const currentDemand = demandFor(price, seg.bonus);
  const currentProfit = profitFor(price, seg);
  const target = bestPrice(seg);
  const bars = Array.from({ length: 10 }, (_, i) => profitFor(i + 1, seg));
  const maxBar = Math.max(...bars, 1);
  const onTarget = price === target;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#fff3c1 0%,#ef476f 100%)" }}>
      <Sparkles count={18} colors={["#ffd166", "#ef476f", "#ffffff", "#06D6A0"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={`${step}-${segIdx}`} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · ENTREPRENEUR CITY</div>
            <h1 className="font-display font-bold text-xl">Pricing Pro 💲</h1>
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
                <p className="mt-3 text-muted-foreground text-sm">No hearts left to keep pricing. Get unlimited hearts and bonus XP with Plus!</p>
                <button onClick={() => navigate({ to: "/premium" })} className="w-full pill-cta pill-cta-hover mt-6" style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}>Get Unlimited Hearts 👑</button>
                <button onClick={() => navigate({ to: "/dashboard" })} className="w-full py-3 rounded-2xl font-display font-bold text-sm bg-gray-100 text-gray-700 mt-3 border-2">Back to Map 🏠</button>
              </motion.div>
            ) : step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-lg text-center">
                {companion?.id && <div className="mx-auto mb-2"><Companion id={companion.id} size={140} /></div>}
                <h2 className="font-display font-bold text-3xl">Find the perfect price!</h2>
                <p className="mt-3 text-muted-foreground">
                  Set a price for 3 customer segments. Demand falls as price rises. Profit = price × demand − cost. Find the peak for each!
                </p>
                <button onClick={() => setStep("price")} className="pill-cta pill-cta-hover mt-6">Start pricing →</button>
              </motion.div>
            )}

            {step === "price" && !outOfHearts && (
              <motion.div key={`price-${segIdx}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                <div className="chunky-card p-6 md:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-display text-xs text-muted-foreground tracking-widest">SEGMENT {segIdx + 1} / 3 · {seg.emoji} {seg.name}</p>
                      <h2 className="font-display font-bold text-2xl">Set your price</h2>
                    </div>
                    <div className="hud-chip">🔥 x{comboCount}</div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Price</div><div className="font-display font-bold text-2xl" style={{ color: "var(--coral)" }}>${price}</div></div>
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Demand</div><div className="font-display font-bold text-2xl text-blue-600">{currentDemand}</div></div>
                    <div className="chunky-card p-2"><div className="text-xs text-muted-foreground">Profit</div><div className="font-display font-bold text-2xl" style={{ color: currentProfit > 0 ? "#06d6a0" : "#ef476f" }}>${currentProfit}</div></div>
                  </div>

                  {/* Demand/profit bar chart across price points */}
                  <div className="mt-5">
                    <div className="flex items-end justify-between gap-1 h-32">
                      {bars.map((b, i) => {
                        const p = i + 1;
                        const isCurrent = p === price;
                        const isBest = p === target;
                        const h = Math.max(4, (b / maxBar) * 100);
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                            <div className="text-[9px] font-display font-bold" style={{ color: b > 0 ? "#06d6a0" : "#ef476f" }}>{b}</div>
                            <motion.div
                              className="w-full rounded-t-md"
                              style={{ background: isCurrent ? "var(--coral)" : isBest ? "#06d6a0" : "#cbb6e8", height: `${h}%`, opacity: isCurrent ? 1 : 0.85 }}
                              animate={{ height: `${h}%` }}
                            />
                            <div className="text-[9px] mt-1 text-muted-foreground">${p}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <input type="range" min={1} max={10} step={1} value={price} disabled={locked} onChange={(e) => setPrice(Number(e.target.value))} className="w-full mt-4 accent-[var(--coral)]" />
                  <div className="flex justify-between font-display text-xs mt-1 text-muted-foreground">
                    <span>$1 Cheap</span><span>$5 Mid</span><span>$10 Premium</span>
                  </div>

                  <div className="mt-4 text-center text-sm">
                    {locked ? (
                      <span className="font-display font-bold" style={{ color: onTarget ? "#06d6a0" : "#ef476f" }}>
                        {onTarget ? "🎯 Perfect price!" : `Best was $${target}. Try to read the curve!`}
                      </span>
                    ) : (
                      <span>Slide to find the price with the tallest bar.</span>
                    )}
                  </div>

                  <div className="mt-5 text-center">
                    <button onClick={lockPrice} disabled={locked} className="pill-cta pill-cta-hover disabled:opacity-60">
                      {segIdx + 1 < SEGMENTS.length ? "Lock price →" : "Lock final price →"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" initial={{ rotate: 0 }} animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>💲</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Pricing Mastered!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${Math.max(25, results.reduce((s, p) => s + Math.max(0, p), 0))}`} />
                  <Row emoji="⭐" label="Stars" value={`+${results.filter((p) => p > 0).length >= 3 ? 3 : results.filter((p) => p > 0).length >= 2 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Pricing Pro" />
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
