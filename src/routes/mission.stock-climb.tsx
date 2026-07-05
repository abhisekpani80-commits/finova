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

export const Route = createFileRoute("/mission/stock-climb")({
  head: () => ({
    meta: [
      { title: "Stock Climb — FINNOVA" },
      { name: "description", content: "Diversify your picks and climb the investment mountain." },
    ],
  }),
  component: StockClimbMission,
});

type Step = "intro" | "choice" | "reward";

// Each stock has a volatility. Single picks swing wildly; diversified picks average out.
type Stock = { id: string; emoji: string; name: string; mean: number; spread: number };

const STOCKS: Stock[] = [
  { id: "tech", emoji: "💻", name: "TechCo", mean: 0.08, spread: 0.45 },
  { id: "energy", emoji: "⚡", name: "VoltOil", mean: 0.05, spread: 0.35 },
  { id: "food", emoji: "🍔", name: "Yum Inc", mean: 0.04, spread: 0.18 },
  { id: "auto", emoji: "🚗", name: "ZoomMotors", mean: 0.06, spread: 0.5 },
  { id: "health", emoji: "💊", name: "CarePlus", mean: 0.04, spread: 0.22 },
  { id: "toys", emoji: "🧸", name: "PlayWorld", mean: 0.05, spread: 0.4 },
];

const TOTAL_ROUNDS = 5;
const SUMMIT_VALUE = 180; // reach 1.8x portfolio to summit

function rollReturn(s: Stock) {
  // mean +/- spread, clamped so a single pick can swing from ~-37% to +53%
  const r = (Math.random() * 2 - 1) * s.spread + s.mean;
  return Math.max(-0.5, Math.min(0.6, r));
}

function StockClimbMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [round, setRound] = useState(0); // 0..TOTAL_ROUNDS-1
  const [portfolio, setPortfolio] = useState(100); // start at ₹100
  const [selected, setSelected] = useState<string[]>([]);
  const [lastRoundResult, setLastRoundResult] = useState<{ avg: number; picks: { emoji: string; ret: number }[] } | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const mission = getMission("stock-climb")!;

  const toggle = (id: string) => {
    sfx.click();
    setSelected((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (cur.length >= 3) return cur; // pick 1-3 only
      return [...cur, id];
    });
  };

  const playRound = () => {
    if (selected.length === 0) return;
    const picks = selected.map((id) => {
      const s = STOCKS.find((x) => x.id === id)!;
      return { emoji: s.emoji, ret: rollReturn(s) };
    });
    const avg = picks.reduce((sum, p) => sum + p.ret, 0) / picks.length;
    const next = Math.max(10, portfolio * (1 + avg));
    setPortfolio(next);
    setLastRoundResult({ avg, picks });
    incrementCombo();

    if (avg >= 0.05) {
      sfx.correct();
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 }, colors: ["#6c4bf4", "#06D6A0"] });
    } else if (avg < -0.05) {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    } else {
      sfx.pop();
    }

    setSelected([]);

    if (round + 1 >= TOTAL_ROUNDS) {
      finalize(next);
    } else {
      setTimeout(() => {
        setRound((r) => r + 1);
        setLastRoundResult(null);
      }, 1500);
    }
  };

  const finalize = (finalValue: number) => {
    const reached = finalValue >= SUMMIT_VALUE;
    const baseXp = 72;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const coins = Math.round(finalValue - 100) + (reached ? 30 : 0);
    const stars = reached ? 3 : finalValue >= 130 ? 2 : 1;

    addXp(baseXp);
    addStars(stars);
    addCoins(coins);
    addBadge("Summit Climber");
    completeMission("stock-climb");
    recordMissionResult("stock-climb", { coins, xp: totalXp, stars });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);

    setCoinsEarned(coins);
    setXpAmount(totalXp);
    setShowXp(true);

    confetti({
      particleCount: 220,
      spread: 110,
      origin: { y: 0.4 },
      colors: ["#6c4bf4", "#1b1b3a", "#06D6A0", "#FFD166"],
    });
    setTimeout(() => setStep("reward"), 1200);
  };

  // Climber vertical position: 0% at ₹100 base → 100% near summit value.
  const climberPct = Math.max(0, Math.min(100, ((portfolio - 100) / (SUMMIT_VALUE - 100)) * 100));

  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: mission.gradient }}>
      <Sparkles count={18} colors={["#ffffff", "#6c4bf4", "#FFD166"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? mission.tips.choice} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/20 border-b border-white/30">
          <div>
            <div className="font-display text-xs tracking-widest text-white/80">MISSION · INVESTMENT MOUNTAINS</div>
            <h1 className="font-display font-bold text-xl text-white">📈 Stock Climb</h1>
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
                  Crashing stocks cost hearts. Get unlimited hearts, bonus missions, and double XP with Plus!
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
                <h2 className="font-display font-bold text-3xl">Climb the Market! 🏔️</h2>
                <p className="mt-3 text-muted-foreground">
                  You start with <strong>₹100</strong>. Each round pick <strong>1 to 3 stocks</strong>. One stock = big swings
                  (could crash 📉). Many stocks = steady climb 📈. Reach <strong>₹{SUMMIT_VALUE}</strong> to summit!
                </p>
                <button onClick={() => { sfx.pop(); setStep("choice"); }} className="pill-cta pill-cta-hover mt-6">Start Climbing →</button>
              </motion.div>
            )}

            {step === "choice" && !outOfHearts && (
              <motion.div key="choice" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                {/* Mountain visual */}
                <div className="relative w-full h-44 rounded-3xl overflow-hidden mb-4" style={{ background: "linear-gradient(180deg,#1b1b3a 0%,#6c4bf4 100%)" }}>
                  <div className="absolute inset-0 grid place-items-end justify-center pb-2 text-[10rem] leading-none opacity-40">🏔️</div>
                  {/* summit marker */}
                  <div className="absolute left-1/2 -translate-x-1/2 top-1 text-xs font-display font-bold text-yellow-300">🏁 Summit ₹{SUMMIT_VALUE}</div>
                  <motion.div
                    className="absolute left-1/2"
                    animate={{ bottom: `${climberPct}%`, x: "-50%" }}
                    transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  >
                    <span className="text-4xl drop-shadow-lg">🧗</span>
                  </motion.div>
                  <div className="absolute bottom-2 left-3 font-display font-bold text-white text-sm">Base ₹100</div>
                  <div className="absolute top-2 right-3 chunky-card px-3 py-1 text-sm font-display font-bold">
                    💼 ₹{portfolio.toFixed(0)} · Round {round + 1}/{TOTAL_ROUNDS}
                  </div>
                </div>

                <div className="chunky-card p-6">
                  {lastRoundResult ? (
                    <div className="text-center">
                      <div className={`text-3xl font-display font-bold ${lastRoundResult.avg >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                        {lastRoundResult.avg >= 0 ? "▲" : "▼"} {(lastRoundResult.avg * 100).toFixed(1)}%
                      </div>
                      <div className="mt-2 flex justify-center gap-2">
                        {lastRoundResult.picks.map((p, i) => (
                          <span key={i} className="text-2xl" title={`${(p.ret * 100).toFixed(0)}%`}>{p.emoji}</span>
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {lastRoundResult.picks.length > 1 ? "Diversified — swings averaged out nicely!" : "Single stock — wild ride!"}
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="font-display text-xs text-muted-foreground tracking-widest text-center">ROUND {round + 1} · PICK 1–3 STOCKS</p>
                      <h2 className="font-display font-bold text-xl mt-1 text-center">Choose your holdings</h2>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        {STOCKS.map((s) => {
                          const on = selected.includes(s.id);
                          return (
                            <motion.button
                              key={s.id}
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.96 }}
                              onClick={() => toggle(s.id)}
                              className="chunky-card p-3 text-center"
                              style={{ borderColor: on ? "#06d6a0" : undefined, background: on ? "#06d6a022" : undefined }}
                            >
                              <div className="text-3xl">{s.emoji}</div>
                              <div className="font-display font-bold text-xs mt-1">{s.name}</div>
                            </motion.button>
                          );
                        })}
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {selected.length === 0 ? "Pick at least one" : selected.length === 1 ? "⚠️ All eggs in one basket!" : `✅ ${selected.length} stocks — diversified`}
                        </span>
                        <button onClick={playRound} disabled={selected.length === 0} className="pill-cta pill-cta-hover disabled:opacity-40">
                          {round + 1 >= TOTAL_ROUNDS ? "Final Round →" : "Climb →"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" initial={{ rotate: 0 }} animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>
                  🏔️
                </motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">
                  {portfolio >= SUMMIT_VALUE ? "Summit Reached!" : "Climb Complete!"}
                </h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="💼" label="Final portfolio" value={`₹${portfolio.toFixed(0)}`} />
                  <Row emoji="🪙" label="Coins earned" value={`+${coinsEarned}`} />
                  <Row emoji="⭐" label="Stars" value={`+${portfolio >= SUMMIT_VALUE ? 3 : portfolio >= 130 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Summit Climber" />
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
