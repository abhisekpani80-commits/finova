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

export const Route = createFileRoute("/mission/dividend-river")({
  head: () => ({
    meta: [
      { title: "Dividend River — FINNOVA" },
      { name: "description", content: "Build passive income: buy dividend stocks, collect payouts, reinvest." },
    ],
  }),
  component: DividendRiverMission,
});

type Step = "intro" | "flow" | "reward";

type DivStock = { id: string; emoji: string; name: string; price: number; yieldPct: number };

const DIV_STOCKS: DivStock[] = [
  { id: "bank", emoji: "🏦", name: "SteadyBank", price: 10, yieldPct: 0.08 },
  { id: "utility", emoji: "💡", name: "PowerGrid", price: 12, yieldPct: 0.06 },
  { id: "reit", emoji: "🏠", name: "RentEstate", price: 15, yieldPct: 0.10 },
  { id: "telco", emoji: "📡", name: "TeleNet", price: 8, yieldPct: 0.07 },
];

const START_CASH = 60;
const MAX_PERIODS = 10;
const POOL_GOAL = 80;

function DividendRiverMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [cash, setCash] = useState(START_CASH);
  const [shares, setShares] = useState<Record<string, number>>({});
  const [pool, setPool] = useState(0); // accumulated dividends
  const [period, setPeriod] = useState(0);
  const [lastPayout, setLastPayout] = useState(0);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [stars, setStars] = useState(1);
  const mission = getMission("dividend-river")!;

  const totalShares = Object.values(shares).reduce((a, b) => a + b, 0);

  // Dividend payout per period = sum(shares * price * yieldPct)
  const computePayout = (s: Record<string, number>) =>
    Object.entries(s).reduce((sum, [id, n]) => {
      const stk = DIV_STOCKS.find((d) => d.id === id)!;
      return sum + n * stk.price * stk.yieldPct;
    }, 0);

  const buy = (id: string) => {
    const stk = DIV_STOCKS.find((d) => d.id === id)!;
    if (cash < stk.price) { sfx.buzz(); return; }
    sfx.coin();
    setCash((c) => c - stk.price);
    setShares((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
  };

  const advancePeriod = () => {
    if (period >= MAX_PERIODS) return;
    const payout = computePayout(shares);
    setPool((p) => p + payout);
    setLastPayout(payout);
    setPeriod((p) => p + 1);
    if (payout > 0) {
      incrementCombo();
      sfx.correct();
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 }, colors: ["#06D6A0", "#118AB2"] });
    } else {
      sfx.pop();
    }

    if (period + 1 >= MAX_PERIODS) {
      setTimeout(() => finalize(), 700);
    }
  };

  const reinvest = () => {
    if (pool < 1) { sfx.buzz(); return; }
    // Convert pool into cash and auto-buy balanced shares
    sfx.chest();
    const gained = Math.floor(pool);
    setCash((c) => c + gained);
    setPool(0);
    setLastPayout(0);
    confetti({ particleCount: 50, spread: 80, origin: { y: 0.6 }, colors: ["#118AB2", "#06D6A0"] });
  };

  const finalize = () => {
    const reached = pool + cash >= POOL_GOAL;
    const baseXp = 66;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const coins = Math.round(pool + cash);
    const s = reached ? 3 : pool + cash >= 50 ? 2 : 1;

    addXp(baseXp);
    addStars(s);
    addCoins(coins);
    addBadge("River Builder");
    completeMission("dividend-river");
    recordMissionResult("dividend-river", { coins, xp: totalXp, stars: s });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);

    setStars(s);
    setCoinsEarned(coins);
    setXpAmount(totalXp);
    setShowXp(true);

    confetti({ particleCount: 220, spread: 110, origin: { y: 0.4 }, colors: ["#118AB2", "#06D6A0", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const poolPct = Math.max(0, Math.min(100, (pool / POOL_GOAL) * 100));
  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: mission.gradient }}>
      <Sparkles count={16} colors={["#ffffff", "#06D6A0", "#118AB2"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? mission.tips.idle} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/20 border-b border-white/30">
          <div>
            <div className="font-display text-xs tracking-widest text-white/80">MISSION · INVESTMENT MOUNTAINS</div>
            <h1 className="font-display font-bold text-xl text-white">💧 Dividend River</h1>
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
                <p className="mt-3 text-muted-foreground text-sm">Get unlimited hearts, bonus missions, and double XP with Plus!</p>
                <button onClick={() => navigate({ to: "/premium" })} className="w-full pill-cta pill-cta-hover mt-6" style={{ background: "linear-gradient(135deg,#118ab2,#06d6a0)" }}>
                  Get Unlimited Hearts 👑
                </button>
                <button onClick={() => navigate({ to: "/dashboard" })} className="w-full py-3 rounded-2xl font-display font-bold text-sm bg-gray-100 text-gray-700 mt-3 border-2">
                  Back to Map 🏠
                </button>
              </motion.div>
            ) : step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-lg text-center">
                {companion?.id && <div className="mx-auto mb-2"><Companion id={companion.id} size={140} /></div>}
                <h2 className="font-display font-bold text-3xl">Build a River of Income 💧</h2>
                <p className="mt-3 text-muted-foreground">
                  You have <strong>₹{START_CASH}</strong>. Buy dividend stocks, advance periods to collect payouts, and
                  reinvest to grow. Fill the pool to <strong>₹{POOL_GOAL}</strong> before {MAX_PERIODS} periods end!
                </p>
                <button onClick={() => { sfx.pop(); setStep("flow"); }} className="pill-cta pill-cta-hover mt-6">Open the River →</button>
              </motion.div>
            )}

            {step === "flow" && !outOfHearts && (
              <motion.div key="flow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                {/* River + Pool visual */}
                <div className="relative w-full h-44 rounded-3xl overflow-hidden mb-4" style={{ background: "linear-gradient(180deg,#0e7490 0%,#06d6a0 100%)" }}>
                  <motion.div
                    className="absolute inset-x-0 top-0 h-8 text-2xl text-center"
                    animate={{ x: [-20, 20, -20] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >💧 💧 💧</motion.div>
                  {/* pool fills from bottom */}
                  <motion.div
                    className="absolute inset-x-0 bottom-0 bg-cyan-300/60"
                    animate={{ height: `${poolPct}%` }}
                    transition={{ type: "spring", stiffness: 90, damping: 16 }}
                  />
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-5xl">🪣</div>
                  <div className="absolute top-2 left-3 chunky-card px-3 py-1 text-sm font-display font-bold">
                    🪣 ₹{pool.toFixed(1)} / ₹{POOL_GOAL}
                  </div>
                  <div className="absolute top-2 right-3 chunky-card px-3 py-1 text-sm font-display font-bold">
                    ⏱ Period {period}/{MAX_PERIODS}
                  </div>
                </div>

                <div className="chunky-card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-display font-bold">💰 Cash: ₹{cash}</div>
                    <div className="font-display text-sm text-muted-foreground">Shares: {totalShares} · Last payout: ₹{lastPayout.toFixed(1)}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {DIV_STOCKS.map((s) => (
                      <motion.button
                        key={s.id}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => buy(s.id)}
                        disabled={cash < s.price}
                        className="chunky-card p-3 text-left disabled:opacity-40"
                        style={{ borderColor: "#06d6a055" }}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-3xl">{s.emoji}</span>
                          <div>
                            <div className="font-display font-bold text-sm">{s.name}</div>
                            <div className="text-xs text-muted-foreground">₹{s.price} · {(s.yieldPct * 100).toFixed(0)}%/pd</div>
                            <div className="text-xs font-display font-bold text-emerald-600">Owned: {shares[s.id] ?? 0}</div>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button onClick={reinvest} disabled={pool < 1} className="flex-1 py-3 rounded-2xl font-display font-bold text-sm bg-amber-100 text-amber-800 border-2 border-amber-300 disabled:opacity-40">
                      🔁 Reinvest pool → cash
                    </button>
                    <button onClick={advancePeriod} disabled={period >= MAX_PERIODS} className="flex-1 pill-cta pill-cta-hover disabled:opacity-40">
                      {period >= MAX_PERIODS ? "Done" : "Advance Period →"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" initial={{ rotate: 0 }} animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>
                  🪣
                </motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">
                  {pool + cash >= POOL_GOAL ? "River Overflowing!" : "River Built!"}
                </h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪣" label="Pool + cash" value={`₹${(pool + cash).toFixed(0)}`} />
                  <Row emoji="🪙" label="Coins earned" value={`+${coinsEarned}`} />
                  <Row emoji="⭐" label="Stars" value={`+${stars}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="River Builder" />
                </div>
                <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6">
                  Continue Adventure →
                </button>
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
      <motion.span
        className="font-display font-bold text-lg"
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }}
        style={{ color: "var(--coral)" }}
      >
        {value}
      </motion.span>
    </div>
  );
}
