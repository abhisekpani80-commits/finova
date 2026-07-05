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

export const Route = createFileRoute("/mission/emergency-fund")({
  head: () => ({
    meta: [
      { title: "Emergency Fund Fort — FINNOVA" },
      { name: "description", content: "Build a safety net before surprises strike your fort." },
    ],
  }),
  component: EmergencyFundMission,
});

type Step = "intro" | "build" | "reward";

const GOAL = 90; // 3 months × 30
const EVENTS = [
  { emoji: "🚲", label: "Broken bike!", cost: 15 },
  { emoji: "🤒", label: "Sick day!", cost: 20 },
  { emoji: "📱", label: "Cracked phone!", cost: 25 },
  { emoji: "🐶", label: "Pet vet visit!", cost: 18 },
  { emoji: "🌧️", label: "Leaky roof!", cost: 22 },
];

function EmergencyFundMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [fund, setFund] = useState(0);
  const [turn, setTurn] = useState(0);
  const [income] = useState(40);
  const [save, setSave] = useState(20);
  const [event, setEvent] = useState<typeof EVENTS[number] | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("emergency-fund")!;

  const outOfHearts = !isPremium && hearts === 0;
  const crashed = fund < 0;

  const nextTurn = () => {
    if (turn >= 6 || crashed) {
      finish();
      return;
    }
    sfx.click();
    let newFund = fund + save;
    const spend = income - save;
    let logEntry = `Turn ${turn + 1}: Saved ${save}, spent ${spend}`;

    // 60% chance of event after turn 1
    if (turn >= 1 && Math.random() < 0.6) {
      const e = EVENTS[Math.floor(Math.random() * EVENTS.length)];
      newFund -= e.cost;
      setEvent(e);
      logEntry += ` · ${e.label} -${e.cost}!`;
      sfx.wrong();
      setTimeout(() => setEvent(null), 1800);
    } else {
      setEvent(null);
    }

    setFund(newFund);
    setLog((l) => [logEntry, ...l].slice(0, 4));
    setTurn((t) => t + 1);
    incrementCombo();
    if (newFund >= 0) {
      confetti({ particleCount: 15, spread: 50, origin: { y: 0.6 }, colors: ["#118ab2", "#06d6a0"] });
    }
  };

  const finish = () => {
    const survived = !crashed && fund >= 0;
    const coinsEarned = survived ? Math.max(20, 30 + fund) : 10;
    const stars = fund >= GOAL ? 3 : fund >= GOAL / 2 ? 2 : 1;
    const baseXp = 58;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;

    addXp(baseXp);
    addStars(stars);
    addCoins(coinsEarned);
    addBadge("Fort Keeper");
    completeMission("emergency-fund");
    recordMissionResult("emergency-fund", { coins: coinsEarned, xp: totalXp, stars });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);
    setXpAmount(totalXp);
    setShowXp(true);
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#118ab2", "#06d6a0", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const fundPct = Math.min(100, (fund / GOAL) * 100);

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#cdeefb 0%,#118ab2 100%)" }}>
      <Sparkles count={18} colors={["#118ab2", "#06d6a0", "#FFD166"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && !outOfHearts && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · SAVING FOREST</div>
            <h1 className="font-display font-bold text-xl">Emergency Fund Fort</h1>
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
                <button onClick={() => navigate({ to: "/premium" })} className="w-full pill-cta pill-cta-hover mt-6" style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}>Get Unlimited Hearts 👑</button>
                <button onClick={() => navigate({ to: "/dashboard" })} className="w-full py-3 rounded-2xl font-display font-bold text-sm bg-gray-100 text-gray-700 mt-3 border-2">Back to Map 🏠</button>
              </motion.div>
            ) : step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-lg text-center">
                {companion?.id && <div className="mx-auto mb-2"><Companion id={companion.id} size={140} /></div>}
                <h2 className="font-display font-bold text-3xl">Build the fort! 🛡️</h2>
                <p className="mt-3 text-muted-foreground">Each turn you earn {income} coins. Decide how much to save. Surprise expenses will hit — only a strong fort keeps you safe!</p>
                <div className="mt-3 chunky-card p-3 text-sm">🎯 Goal: save <strong>{GOAL} coins</strong> over 6 turns.</div>
                <button onClick={() => setStep("build")} className="pill-cta pill-cta-hover mt-6">Start building →</button>
              </motion.div>
            )}

            {step === "build" && !outOfHearts && (
              <motion.div key="build" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-2xl">
                <div className="chunky-card p-6">
                  {/* Fort visual */}
                  <div className="text-center mb-4">
                    <motion.div key={Math.floor(fund / 10)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="text-7xl">
                      {crashed ? "🏚️" : fund >= GOAL ? "🏰✨" : fund >= GOAL / 2 ? "🏰" : "🛖"}
                    </motion.div>
                  </div>

                  {/* Fort HP bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs font-display mb-1">
                      <span className="text-muted-foreground">FORT STRENGTH</span>
                      <span style={{ color: crashed ? "#ef476f" : "#118ab2" }}>🪙 {fund} / {GOAL}</span>
                    </div>
                    <div className="h-4 rounded-full bg-white border-2 border-black/10 overflow-hidden">
                      <motion.div className="h-full rounded-full" animate={{ width: `${Math.max(0, fundPct)}%` }}
                        style={{ background: crashed ? "#ef476f" : "linear-gradient(90deg,#06d6a0,#118ab2)" }} />
                    </div>
                  </div>

                  {/* Slider */}
                  <div className="text-center">
                    <div className="font-display text-xs text-muted-foreground tracking-widest">SAVE THIS TURN</div>
                    <div className="font-display font-bold text-3xl" style={{ color: "#118ab2" }}>🪙 {save}</div>
                    <input type="range" min={0} max={income} step={5} value={save} onChange={(e) => setSave(Number(e.target.value))} className="w-full mt-2 accent-[#118ab2]" />
                    <div className="flex justify-between font-display text-xs text-muted-foreground">
                      <span>Spend all ({income})</span><span>Save all ({income})</span>
                    </div>
                  </div>

                  {/* Event popup */}
                  <AnimatePresence>
                    {event && (
                      <motion.div key={event.label} initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }}
                        className="mt-4 p-3 rounded-2xl text-center text-white font-display font-bold"
                        style={{ background: "linear-gradient(135deg,#ef476f,#ffd166)" }}>
                        <span className="text-3xl">{event.emoji}</span> {event.label} <span className="text-lg">−{event.cost} 🪙</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Log */}
                  <div className="mt-4 space-y-1">
                    {log.map((l, i) => (
                      <div key={i} className="text-[11px] font-display text-muted-foreground text-center">{l}</div>
                    ))}
                  </div>

                  <button onClick={nextTurn} disabled={!!event} className="pill-cta pill-cta-hover mt-5 w-full disabled:opacity-50">
                    {turn >= 6 || crashed ? "See results 🎉" : `Next turn (${turn + 1}/6) →`}
                  </button>
                  {crashed && <p className="text-center text-xs font-display mt-2" style={{ color: "#ef476f" }}>Your fort fell below zero! But you still learned the lesson. 💪</p>}
                </div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>🏰</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Fort Secure!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${Math.max(10, 30 + Math.max(0, fund))}`} />
                  <Row emoji="⭐" label="Stars" value={`+${fund >= GOAL ? 3 : fund >= GOAL / 2 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Fort Keeper" />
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
      <motion.span className="font-display font-bold text-lg" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }} style={{ color: "var(--coral)" }}>{value}</motion.span>
    </div>
  );
}
