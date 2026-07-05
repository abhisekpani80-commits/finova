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

export const Route = createFileRoute("/mission/tree-of-savings")({
  head: () => ({
    meta: [
      { title: "Tree of Savings — FINNOVA" },
      { name: "description", content: "Plant coins and watch compound interest grow your tree." },
    ],
  }),
  component: TreeOfSavingsMission,
});

type Step = "intro" | "plant" | "grow" | "reward";

const RATE = 0.1; // 10% weekly interest

function treeEmoji(balance: number, principal: number) {
  const ratio = balance / principal;
  if (ratio < 1.15) return "🌱";
  if (ratio < 1.5) return "🌿";
  if (ratio < 2) return "🎍";
  if (ratio < 3) return "🌳";
  return "🌳✨";
}

function TreeOfSavingsMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [principal, setPrincipal] = useState(20);
  const [balance, setBalance] = useState(20);
  const [reinvest, setReinvest] = useState(true);
  const [week, setWeek] = useState(0);
  const [interestEarned, setInterestEarned] = useState(0);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("tree-of-savings")!;

  const outOfHearts = !isPremium && hearts === 0;

  const advanceWeek = () => {
    if (week >= 12) {
      finish();
      return;
    }
    sfx.coin();
    const interest = Math.round(balance * RATE);
    if (reinvest) {
      setBalance((b) => b + interest);
    } else {
      setInterestEarned((e) => e + interest);
    }
    setWeek((w) => w + 1);
    incrementCombo();
    if ((week + 1) % 4 === 0) {
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.4 }, colors: ["#06d6a0", "#118ab2"] });
    }
  };

  const finish = () => {
    const totalInterest = reinvest ? balance - principal : interestEarned;
    const coinsEarned = Math.round(totalInterest);
    const baseXp = 60;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;

    addXp(baseXp);
    addStars(3);
    addCoins(coinsEarned);
    addBadge("Compound Climber");
    completeMission("tree-of-savings");
    recordMissionResult("tree-of-savings", { coins: coinsEarned, xp: totalXp, stars: 3 });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);
    setXpAmount(totalXp);
    setShowXp(true);
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#06d6a0", "#118ab2", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const startPlant = () => {
    sfx.click();
    setBalance(principal);
    setWeek(0);
    setInterestEarned(0);
    setStep("grow");
  };

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#d1f7e6 0%,#06d6a0 100%)" }}>
      <Sparkles count={18} colors={["#06d6a0", "#118ab2", "#FFD166"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && !outOfHearts && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · SAVING FOREST</div>
            <h1 className="font-display font-bold text-xl">Tree of Savings</h1>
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
                <p className="mt-3 text-muted-foreground text-sm">Get unlimited hearts with FINNOVA Plus!</p>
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
                <h2 className="font-display font-bold text-3xl">Grow a money tree! 🌳</h2>
                <p className="mt-3 text-muted-foreground">Plant coins, advance the weeks, and watch compound interest turn a small seed into a mighty tree.</p>
                <button onClick={() => setStep("plant")} className="pill-cta pill-cta-hover mt-6">Let's plant →</button>
              </motion.div>
            )}

            {step === "plant" && !outOfHearts && (
              <motion.div key="plant" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-xl w-full">
                <div className="chunky-card p-6 md:p-8 text-center">
                  <p className="font-display text-xs text-muted-foreground tracking-widest">STEP 1</p>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mt-1">How much will you plant?</h2>
                  <div className="mt-6 text-7xl font-display font-bold" style={{ color: "#06d6a0" }}>🪙 {principal}</div>
                  <input type="range" min={5} max={50} step={5} value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="w-full mt-6 accent-[#06d6a0]" />
                  <div className="flex justify-between font-display text-sm mt-1 text-muted-foreground">
                    <span>5</span><span>50 coins</span>
                  </div>
                  <div className="mt-6 chunky-card p-3 bg-mint/10 text-sm">
                    The bank pays <strong>10% interest every week</strong>. Reinvest and your tree snowballs!
                  </div>
                  <button onClick={startPlant} className="pill-cta pill-cta-hover mt-6">Plant the seed 🌱 →</button>
                </div>
              </motion.div>
            )}

            {step === "grow" && !outOfHearts && (
              <motion.div key="grow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-2xl">
                <div className="chunky-card p-6 text-center">
                  <div className="flex items-center justify-between mb-4">
                    <div className="hud-chip text-sm">📅 Week {week}/12</div>
                    <button onClick={() => { setReinvest((r) => !r); sfx.click(); }}
                      className="px-3 py-1.5 rounded-full font-display text-xs font-bold"
                      style={{ background: reinvest ? "#06d6a0" : "#94a3b8", color: "white" }}>
                      {reinvest ? "♻️ Reinvest ON" : "💸 Cash Out"}
                    </button>
                  </div>

                  <motion.div key={treeEmoji(balance, principal)} initial={{ scale: 0.6 }} animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }} className="text-8xl my-4">
                    {treeEmoji(balance, principal)}
                  </motion.div>

                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div className="chunky-card p-3">
                      <div className="font-display text-[10px] tracking-widest text-muted-foreground">BALANCE</div>
                      <div className="font-display font-bold text-2xl" style={{ color: "#06d6a0" }}>🪙 {balance}</div>
                    </div>
                    <div className="chunky-card p-3">
                      <div className="font-display text-[10px] tracking-widest text-muted-foreground">INTEREST EARNED</div>
                      <div className="font-display font-bold text-2xl" style={{ color: "#118ab2" }}>+{reinvest ? balance - principal : interestEarned}</div>
                    </div>
                  </div>

                  <button onClick={advanceWeek} className="pill-cta pill-cta-hover mt-5 w-full">
                    {week >= 12 ? "Finish 🎉" : `Advance to week ${week + 1} →`}
                  </button>
                  {week >= 12 && <p className="text-xs text-muted-foreground font-display mt-2">Your tree is fully grown! Time to harvest.</p>}
                </div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>🌳</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Mission Complete!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${Math.round(reinvest ? balance - principal : interestEarned)}`} />
                  <Row emoji="⭐" label="Stars" value="+3" />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Compound Climber" />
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
      <motion.span className="font-display font-bold text-lg"
        initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }}
        style={{ color: "var(--coral)" }}>{value}</motion.span>
    </div>
  );
}
