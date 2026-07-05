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

export const Route = createFileRoute("/mission/risk-ranger")({
  head: () => ({
    meta: [
      { title: "Risk Ranger — FINNOVA" },
      { name: "description", content: "Allocate ₹100 across safe, growth, and risky buckets and ride out 5 market events." },
    ],
  }),
  component: RiskRangerMission,
});

type Step = "intro" | "allocate" | "events" | "reward";

type BucketId = "safe" | "growth" | "risky";

const BUCKETS: { id: BucketId; emoji: string; name: string; color: string; vol: number; drift: number }[] = [
  { id: "safe", emoji: "🛡️", name: "Safe", color: "#06D6A0", vol: 0.03, drift: 0.012 },
  { id: "growth", emoji: "🌱", name: "Growth", color: "#118AB2", vol: 0.10, drift: 0.025 },
  { id: "risky", emoji: "🎲", name: "Risky", color: "#ef476f", vol: 0.28, drift: 0.04 },
];

const EVENTS: { name: string; emoji: string; mult: Record<BucketId, number> }[] = [
  { name: "Boom!", emoji: "🚀", mult: { safe: 1.02, growth: 1.18, risky: 1.45 } },
  { name: "Crash!", emoji: "💥", mult: { safe: 0.99, growth: 0.88, risky: 0.55 } },
  { name: "Flat", emoji: "😐", mult: { safe: 1.01, growth: 1.0, risky: 0.96 } },
  { name: "Bull Run", emoji: "🐂", mult: { safe: 1.03, growth: 1.22, risky: 1.5 } },
  { name: "Recession", emoji: "🐻", mult: { safe: 1.005, growth: 0.82, risky: 0.5 } },
];

const START_VALUE = 100;
const TOTAL_EVENTS = 5;

function RiskRangerMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [alloc, setAlloc] = useState<Record<BucketId, number>>({ safe: 50, growth: 30, risky: 20 });
  // current value held in each bucket
  const [values, setValues] = useState<Record<BucketId, number>>({ safe: 50, growth: 30, risky: 20 });
  const [eventIdx, setEventIdx] = useState(0);
  const [lastEvent, setLastEvent] = useState<{ name: string; emoji: string } | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [stars, setStars] = useState(1);
  const mission = getMission("risk-ranger")!;

  const totalAlloc = alloc.safe + alloc.growth + alloc.risky;

  const setBucket = (id: BucketId, v: number) => {
    sfx.click();
    setAlloc((a) => ({ ...a, [id]: Math.max(0, Math.min(100, v)) }));
  };

  const lockAllocation = () => {
    // Normalize to exactly 100 if slightly off
    const t = alloc.safe + alloc.growth + alloc.risky;
    const norm = t > 0
      ? { safe: (alloc.safe / t) * START_VALUE, growth: (alloc.growth / t) * START_VALUE, risky: (alloc.risky / t) * START_VALUE }
      : { safe: START_VALUE, growth: 0, risky: 0 };
    setValues(norm);
    sfx.pop(); sfx.correct();
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 }, colors: ["#6c4bf4", "#ef476f"] });
    setStep("events");
  };

  const runEvent = () => {
    const ev = EVENTS[eventIdx];
    setValues((v) => ({
      safe: v.safe * ev.mult.safe,
      growth: v.growth * ev.mult.growth,
      risky: v.risky * ev.mult.risky,
    }));
    setLastEvent({ name: ev.name, emoji: ev.emoji });
    incrementCombo();
    if (ev.mult.risky >= 1.3) {
      sfx.win();
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.5 }, colors: ["#06D6A0", "#FFD166"] });
    } else if (ev.mult.risky <= 0.6) {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    } else {
      sfx.pop();
    }

    if (eventIdx + 1 >= TOTAL_EVENTS) {
      setTimeout(() => finalize(), 1200);
    } else {
      setTimeout(() => {
        setEventIdx((i) => i + 1);
        setLastEvent(null);
      }, 1500);
    }
  };

  const finalize = () => {
    const finalValue = values.safe + values.growth + values.risky;
    const balance = Math.min(values.safe, values.growth, values.risky) > 0; // bonus for being balanced
    const baseXp = 78;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const coins = Math.max(0, Math.round(finalValue - START_VALUE)) + (balance ? 20 : 0);
    const s = finalValue >= 130 ? 3 : finalValue >= 110 ? 2 : 1;

    addXp(baseXp);
    addStars(s);
    addCoins(coins);
    addBadge("Risk Ranger");
    completeMission("risk-ranger");
    recordMissionResult("risk-ranger", { coins, xp: totalXp, stars: s });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);

    setStars(s);
    setCoinsEarned(coins);
    setXpAmount(totalXp);
    setShowXp(true);

    confetti({ particleCount: 240, spread: 120, origin: { y: 0.4 }, colors: ["#6c4bf4", "#ef476f", "#06D6A0", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const finalValue = values.safe + values.growth + values.risky;
  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: mission.gradient }}>
      <Sparkles count={16} colors={["#ffffff", "#6c4bf4", "#ef476f"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? mission.tips.allocate} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/20 border-b border-white/30">
          <div>
            <div className="font-display text-xs tracking-widest text-white/80">MISSION · INVESTMENT MOUNTAINS</div>
            <h1 className="font-display font-bold text-xl text-white">⚖️ Risk Ranger</h1>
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
                  Market crashes can sting! Get unlimited hearts, bonus missions, and double XP with Plus.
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
                <h2 className="font-display font-bold text-3xl">Balance the Scales ⚖️</h2>
                <p className="mt-3 text-muted-foreground">
                  Split <strong>₹{START_VALUE}</strong> across <strong>Safe 🛡️</strong>, <strong>Growth 🌱</strong>, and
                  <strong> Risky 🎲</strong>. Then ride out <strong>{TOTAL_EVENTS} market events</strong>. The safest path
                  grows slow; the riskiest can soar or sink. Balance wins!
                </p>
                <button onClick={() => { sfx.pop(); setStep("allocate"); }} className="pill-cta pill-cta-hover mt-6">Allocate →</button>
              </motion.div>
            )}

            {step === "allocate" && !outOfHearts && (
              <motion.div key="allocate" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-xl w-full">
                <div className="chunky-card p-6">
                  <p className="font-display text-xs text-muted-foreground tracking-widest text-center">ALLOCATE ₹{START_VALUE}</p>
                  <h2 className="font-display font-bold text-2xl mt-1 text-center">Split your portfolio</h2>
                  <div className="mt-4 h-4 w-full rounded-full overflow-hidden flex">
                    {BUCKETS.map((b) => (
                      <div key={b.id} style={{ width: `${alloc[b.id]}%`, background: b.color }} />
                    ))}
                  </div>
                  <div className="mt-5 space-y-4">
                    {BUCKETS.map((b) => (
                      <div key={b.id}>
                        <div className="flex items-center justify-between font-display text-sm">
                          <span>{b.emoji} {b.name}</span>
                          <span className="font-bold">₹{alloc[b.id].toFixed(0)}</span>
                        </div>
                        <input
                          type="range" min={0} max={100} step={5} value={alloc[b.id]}
                          onChange={(e) => setBucket(b.id, Number(e.target.value))}
                          className="w-full mt-1"
                          style={{ accentColor: b.color }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`text-sm font-display ${totalAlloc === 100 ? "text-emerald-500" : "text-amber-500"}`}>
                      {totalAlloc === 100 ? "✅ Balanced to ₹100" : `Total: ₹${totalAlloc} (will be normalized)`}
                    </span>
                    <button onClick={lockAllocation} className="pill-cta pill-cta-hover">Lock In & Start →</button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === "events" && !outOfHearts && (
              <motion.div key="events" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-xl w-full">
                <div className="chunky-card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-display text-xs text-muted-foreground tracking-widest">EVENT {eventIdx + 1}/{TOTAL_EVENTS}</span>
                    <span className="font-display font-bold">💼 ₹{finalValue.toFixed(1)}</span>
                  </div>

                  {lastEvent ? (
                    <motion.div key={eventIdx} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-4">
                      <div className="text-6xl">{lastEvent.emoji}</div>
                      <div className="font-display font-bold text-2xl mt-1">{lastEvent.name}</div>
                    </motion.div>
                  ) : (
                    <>
                      <p className="text-center text-muted-foreground text-sm mb-3">Brace for the next market move…</p>
                      <div className="grid grid-cols-3 gap-2">
                        {BUCKETS.map((b) => (
                          <div key={b.id} className="chunky-card p-3 text-center" style={{ borderColor: `${b.color}55` }}>
                            <div className="text-2xl">{b.emoji}</div>
                            <div className="font-display font-bold text-xs">{b.name}</div>
                            <div className="font-display font-bold text-sm" style={{ color: b.color }}>₹{values[b.id].toFixed(1)}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 text-center">
                        <button onClick={runEvent} className="pill-cta pill-cta-hover">
                          {eventIdx + 1 >= TOTAL_EVENTS ? "Final Event →" : "Reveal Event →"}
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
                  ⚖️
                </motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">
                  {finalValue >= 130 ? "Master Allocator!" : "Mission Complete!"}
                </h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="💼" label="Final portfolio" value={`₹${finalValue.toFixed(1)}`} />
                  <Row emoji="🪙" label="Coins earned" value={`+${coinsEarned}`} />
                  <Row emoji="⭐" label="Stars" value={`+${stars}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Risk Ranger" />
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
