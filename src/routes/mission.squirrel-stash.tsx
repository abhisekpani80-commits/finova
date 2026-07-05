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

export const Route = createFileRoute("/mission/squirrel-stash")({
  head: () => ({
    meta: [
      { title: "Squirrel Stash — FINNOVA" },
      { name: "description", content: "Sort acorns into goal jars and build your savings." },
    ],
  }),
  component: SquirrelStashMission,
});

type Step = "intro" | "sort" | "reward";

type Acorn = { id: number; label: string; type: "short" | "medium" | "long" | "temptation" };
type Jar = "short" | "medium" | "long";

const ACORN_POOL: Acorn["label"][] = [
  "Comic book", "New bike", "College fund", "Candy", "Sneakers",
  "Summer camp", "Birthday gift", "Video game", "School trip", "Ice cream",
  "Art supplies", "Concert ticket", "Savings bond", "Skateboard", "Tuition",
  "Toy car", "New phone case", "Emergency kit", "Pizza party", "Charity",
];

function getAcornType(label: string): Acorn["type"] {
  const short = ["Comic book", "Candy", "Sneakers", "Ice cream", "Toy car", "New phone case", "Pizza party", "Video game"];
  const med = ["New bike", "Summer camp", "Birthday gift", "School trip", "Art supplies", "Concert ticket", "Skateboard"];
  const lng = ["College fund", "Savings bond", "Tuition", "Emergency kit", "Charity"];
  if (short.includes(label)) return "short";
  if (lng.includes(label)) return "long";
  if (med.includes(label)) return "medium";
  return "medium";
}

function SquirrelStashMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [acorn, setAcorn] = useState<Acorn | null>(null);
  const [timeLeft, setTimeLeft] = useState(20);
  const [jars, setJars] = useState<Record<Jar, number>>({ short: 0, medium: 0, long: 0 });
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const [usedLabels, setUsedLabels] = useState<Set<string>>(new Set());
  const mission = getMission("squirrel-stash")!;

  const outOfHearts = !isPremium && hearts === 0;
  let idCounter = 0;

  function spawnAcorn() {
    const available = ACORN_POOL.filter((l) => !usedLabels.has(l));
    if (available.length === 0) { setAcorn(null); return; }
    const label = available[Math.floor(Math.random() * available.length)];
    const type = Math.random() < 0.2 ? ("temptation" as const) : getAcornType(label);
    idCounter++;
    setAcorn({ id: idCounter, label, type });
    setUsedLabels((u) => new Set(u).add(label));
  }

  useEffect(() => {
    if (step !== "sort") return;
    spawnAcorn();
    const tick = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(tick);
  }, [step]);

  useEffect(() => {
    if (step === "sort" && timeLeft === 0) {
      finish();
    }
  }, [timeLeft, step]);

  const handleSort = (jar: Jar) => {
    if (!acorn) return;
    const isTemptation = acorn.type === "temptation";
    const match = acorn.type === jar;

    if (isTemptation) {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
      setWrong((w) => w + 1);
    } else if (match) {
      sfx.correct();
      sfx.coin();
      incrementCombo();
      setCorrect((c) => c + 1);
      setJars((j) => ({ ...j, [jar]: j[jar] + 1 }));
      confetti({ particleCount: 20, spread: 40, origin: { y: 0.6 }, colors: ["#06d6a0", "#FFD166"] });
    } else {
      sfx.wrong();
      resetCombo();
      setWrong((w) => w + 1);
    }
    setAcorn(null);
    setTimeout(spawnAcorn, 400);
  };

  const finish = () => {
    const coinsEarned = correct * 5;
    const stars = correct >= 12 ? 3 : correct >= 8 ? 2 : 1;
    const baseXp = 55;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    addXp(baseXp);
    addStars(stars);
    addCoins(coinsEarned);
    addBadge("Stash Master");
    completeMission("squirrel-stash");
    recordMissionResult("squirrel-stash", { coins: coinsEarned, xp: totalXp, stars });
    finishOnboarding();
    sfx.chest();
    setTimeout(() => sfx.win(), 400);
    setXpAmount(totalXp);
    setShowXp(true);
    confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#06d6a0", "#118ab2", "#FFD166"] });
    setTimeout(() => setStep("reward"), 1200);
  };

  const jarMeta: Record<Jar, { emoji: string; label: string; color: string }> = {
    short: { emoji: "🕹️", label: "Short-term (fun soon)", color: "#ef476f" },
    medium: { emoji: "🚲", label: "Medium-term (save up)", color: "#ffd166" },
    long: { emoji: "🎓", label: "Long-term (big dreams)", color: "#06d6a0" },
  };

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#fef9c3 0%,#06d6a0 100%)" }}>
      <Sparkles count={18} colors={["#06d6a0", "#ffd166", "#ef476f"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && !outOfHearts && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · SAVING FOREST</div>
            <h1 className="font-display font-bold text-xl">Squirrel Stash</h1>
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
                <h2 className="font-display font-bold text-3xl">Sort the stash! 🐿️</h2>
                <p className="mt-3 text-muted-foreground">Tap the correct jar for each acorn. Beware of temptations — they look fun but belong in the trash!</p>
                <button onClick={() => setStep("sort")} className="pill-cta pill-cta-hover mt-6">Start sorting →</button>
              </motion.div>
            )}

            {step === "sort" && !outOfHearts && (
              <motion.div key="sort" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="hud-chip text-sm">✅ {correct} sorted</span>
                  <span className="hud-chip text-sm">⏱ {timeLeft}s</span>
                  <span className="hud-chip text-sm">❌ {wrong} missed</span>
                </div>

                {/* Current acorn */}
                {acorn && (
                  <motion.div key={acorn.id} initial={{ scale: 0, y: -30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }}
                    className="chunky-card p-5 text-center mb-4"
                    style={{ borderColor: acorn.type === "temptation" ? "#ef476f66" : "#06d6a066" }}>
                    <div className="text-5xl mb-2">{acorn.type === "temptation" ? "🍩" : "🥜"}</div>
                    <div className="font-display font-bold text-lg">{acorn.label}</div>
                    <div className="text-xs text-muted-foreground font-display mt-1">
                      {acorn.type === "temptation" ? "⚠️ Is this really a need?" : "Which jar does this belong in?"}
                    </div>
                  </motion.div>
                )}

                {/* 3 Jars */}
                <div className="grid grid-cols-3 gap-3">
                  {(Object.keys(jarMeta) as Jar[]).map((j) => (
                    <motion.button key={j} whileHover={{ y: -4, scale: 1.03 }} whileTap={{ scale: 0.95 }}
                      onClick={() => handleSort(j)}
                      className="chunky-card p-4 text-center transition-all"
                      style={{ borderColor: `${jarMeta[j].color}44` }}>
                      <div className="text-3xl">{jarMeta[j].emoji}</div>
                      <div className="font-display font-bold text-xs mt-1">{jarMeta[j].label.split("(")[0].trim()}</div>
                      <div className="mt-2 text-lg font-display font-bold" style={{ color: jarMeta[j].color }}>{jars[j]}</div>
                    </motion.button>
                  ))}
                </div>
                <p className="text-center text-xs text-muted-foreground font-display mt-3">
                  Tap the jar that matches the acorn's time horizon ⏰
                </p>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>🐿️</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Stash Complete!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${correct * 5}`} />
                  <Row emoji="⭐" label="Stars" value={`+${correct >= 12 ? 3 : correct >= 8 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Stash Master" />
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
