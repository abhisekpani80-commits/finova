import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { Companion } from "@/components/Companion";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { TreasureReward } from "@/components/TreasureReward";
import { CompanionCoach } from "@/components/CompanionCoach";
import { sfx } from "@/lib/sfx";
import { getMission } from "@/lib/missions";
import { XPCelebration } from "@/components/XPCelebration";
import { LevelUpModal } from "@/components/LevelUpModal";
import { HeartsBar } from "@/components/HeartsBar";

export const Route = createFileRoute("/mission/piggy-bank")({
  head: () => ({
    meta: [
      { title: "Piggy Bank Pursuit — FINNOVA" },
      { name: "description", content: "Sort needs from wants and grow your very first savings." },
    ],
  }),
  component: PiggyBankMission,
});

type Item = { id: string; emoji: string; label: string; kind: "save" | "spend" };

const ITEMS: Item[] = [
  { id: "1", emoji: "🍎", label: "Healthy snack", kind: "spend" },
  { id: "2", emoji: "🪙", label: "Birthday coin", kind: "save" },
  { id: "3", emoji: "🎮", label: "Fancy new game", kind: "save" },
  { id: "4", emoji: "🚌", label: "Bus fare", kind: "spend" },
  { id: "5", emoji: "🍭", label: "Extra candy", kind: "save" },
  { id: "6", emoji: "💰", label: "Allowance", kind: "save" },
];

type Step = "intro" | "sort" | "reward";

function PiggyBankMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("piggy-bank")!;

  const item = ITEMS[idx];
  const total = ITEMS.length;

  const answer = (choice: "save" | "spend") => {
    if (!item) return;
    const isRight = choice === item.kind;
    if (isRight) {
      sfx.correct(); sfx.coin();
      incrementCombo();
      setCorrect((c) => c + 1);
      addCoins(5);
      confetti({ particleCount: 30, spread: 55, origin: { y: 0.6 }, colors: ["#FFD166", "#EF476F"] });
    } else {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    }
    setFeedback(isRight ? "right" : "wrong");
    setTimeout(() => {
      setFeedback(null);
      if (idx + 1 >= total) finish(isRight ? correct + 1 : correct);
      else setIdx(idx + 1);
    }, 550);
  };

  const finish = (finalCorrect: number) => {
    const baseXp = 30 + finalCorrect * 6;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const stars = finalCorrect >= total - 1 ? 3 : finalCorrect >= total / 2 ? 2 : 1;
    const coinsEarned = finalCorrect * 5;

    addXp(baseXp);
    addStars(stars);
    addBadge("Piggy Bank Pro");
    completeMission("piggy-bank");
    recordMissionResult("piggy-bank", { coins: coinsEarned, xp: totalXp, stars });
    sfx.chest(); setTimeout(() => sfx.win(), 400);

    setXpAmount(totalXp);
    setShowXp(true);

    confetti({
      particleCount: 220,
      spread: 110,
      origin: { y: 0.4 },
      colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"],
    });

    setTimeout(() => {
      setStep("reward");
    }, 1200);
  };

  useEffect(() => {
    if (step === "sort" && idx >= total) finish(correct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ background: "linear-gradient(180deg,#ffe1f0 0%,#ffd166 100%)" }}
    >
      <Sparkles count={22} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}
      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">
              MISSION · MONEY VILLAGE
            </div>
            <h1 className="font-display font-bold text-xl">Piggy Bank Pursuit</h1>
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
                  You need hearts to keep playing this quest. You can get unlimited hearts, bonus missions, and double XP with Plus!
                </p>
                <button onClick={() => navigate({ to: "/premium" })} className="w-full pill-cta pill-cta-hover mt-6" style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}>
                  Get Unlimited Hearts 👑
                </button>
                <button onClick={() => navigate({ to: "/dashboard" })} className="w-full py-3 rounded-2xl font-display font-bold text-sm bg-gray-100 text-gray-700 mt-3 border-2">
                  Back to Map 🏠
                </button>
              </motion.div>
            ) : step === "intro" && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="chunky-card p-8 max-w-lg text-center"
              >
                {companion?.id && (
                  <div className="mx-auto mb-2">
                    <Companion id={companion.id} size={140} />
                  </div>
                )}
                <div className="text-6xl">🐷</div>
                <h2 className="font-display font-bold text-3xl mt-2">Save it or spend it?</h2>
                <p className="mt-3 text-muted-foreground">
                  Some money is best saved. Some is spent on things you truly need. Help me decide!
                </p>
                <button
                  onClick={() => setStep("sort")}
                  className="pill-cta pill-cta-hover mt-6"
                >
                  Start sorting →
                </button>
              </motion.div>
            )}

            {step === "sort" && item && !outOfHearts && (
              <motion.div
                key={`sort-${item.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-2xl w-full"
              >
                <div className="chunky-card p-6 md:p-8 text-center">
                  <p className="font-display text-xs text-muted-foreground tracking-widest">
                    ITEM {idx + 1} OF {total}
                  </p>
                  <motion.div
                    key={item.id}
                    initial={{ scale: 0.6, rotate: -8 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 180 }}
                    className="text-8xl mt-2"
                  >
                    {item.emoji}
                  </motion.div>
                  <div className="font-display font-bold text-2xl mt-2">{item.label}</div>

                  <div className="mt-8 grid grid-cols-2 gap-4">
                    <motion.button
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => answer("save")}
                      className="chunky-card p-6"
                      style={{ borderColor: "#06d6a066" }}
                    >
                      <div className="text-5xl">🐷</div>
                      <div className="font-display font-bold text-lg mt-2">Save</div>
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => answer("spend")}
                      className="chunky-card p-6"
                      style={{ borderColor: "#ef476f66" }}
                    >
                      <div className="text-5xl">🛍️</div>
                      <div className="font-display font-bold text-lg mt-2">Spend</div>
                    </motion.button>
                  </div>

                  <div className="mt-5 h-3 rounded-full bg-secondary overflow-hidden max-w-sm mx-auto">
                    <motion.div
                      className="h-full"
                      style={{ background: "linear-gradient(90deg,#06d6a0,#ffd166)" }}
                      animate={{ width: `${((idx + 1) / total) * 100}%` }}
                      transition={{ type: "spring", stiffness: 80 }}
                    />
                  </div>

                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="mt-4 font-display font-bold text-2xl"
                        style={{ color: feedback === "right" ? "#06d6a0" : "#ef476f" }}
                      >
                        {feedback === "right" ? "Great pick! +5 🪙" : "Hmm, tricky one!"}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <TreasureReward
                title="Piggy Bank Filled!"
                rows={[
                  { emoji: "🪙", label: "Coins earned", value: `+${correct * 5}` },
                  { emoji: "⭐", label: "Stars", value: `+${correct >= total - 1 ? 3 : correct >= total / 2 ? 2 : 1}` },
                  { emoji: "⚡", label: "XP", value: `+${xpAmount}` },
                  { emoji: "🏅", label: "Badge", value: "Piggy Bank Pro" },
                ]}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
