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

export const Route = createFileRoute("/mission/savings-jar")({
  head: () => ({
    meta: [
      { title: "The Savings Jar — FINNOVA" },
      { name: "description", content: "Set a savings goal and resist temptations to fill your jar!" },
    ],
  }),
  component: SavingsJarMission,
});

type Step = "intro" | "save" | "reward";

const GOAL_AMOUNT = 50;
const WEEKLY_ALLOWANCE = 15;
const WEEKS = 5;

const TEMPTATIONS = [
  { emoji: "🍦", label: "Ice Cream", cost: 8, resist: true },
  { emoji: "🎮", label: "New Game Level", cost: 12, resist: true },
  { emoji: "🏠", label: "Save for goal", cost: 0, resist: false },
  { emoji: "🍿", label: "Movie Snacks", cost: 6, resist: true },
  { emoji: "🎁", label: "Save for goal", cost: 0, resist: false },
  { emoji: "🧁", label: "Fancy Cupcake", cost: 5, resist: true },
  { emoji: "📚", label: "Learning book", cost: 3, resist: false },
  { emoji: "🧸", label: "Toy car", cost: 10, resist: true },
  { emoji: "🏦", label: "Put in savings", cost: 0, resist: false },
  { emoji: "🍭", label: "Candy bag", cost: 4, resist: true },
];

function SavingsJarMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, isPremium, incrementCombo, resetCombo, comboCount } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [week, setWeek] = useState(0);
  const [saved, setSaved] = useState(0);
  const [temptIdx, setTemptIdx] = useState(0);
  const [feedback, setFeedback] = useState<"good" | "bad" | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount] = useState(0);
  const mission = getMission("savings-jar")!;

  const pct = Math.min(100, (saved / GOAL_AMOUNT) * 100);
  const temptation = TEMPTATIONS[temptIdx % TEMPTATIONS.length];

  const decide = (save: boolean) => {
    const correct = save === temptation.resist;

    if (correct) {
      sfx.correct(); sfx.coin();
      incrementCombo();
      const gain = save ? WEEKLY_ALLOWANCE : WEEKLY_ALLOWANCE - temptation.cost;
      setSaved(s => Math.min(GOAL_AMOUNT, s + (save ? WEEKLY_ALLOWANCE : 5)));
      addCoins(5);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ["#06d6a0", "#ffd166"] });
      setFeedback("good");
    } else {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
      setSaved(s => Math.max(0, s - (temptation.cost / 2)));
      setFeedback("bad");
    }

    setTimeout(() => {
      setFeedback(null);
      const nextTempt = temptIdx + 1;
      const nextWeek = week + 1;

      if (nextWeek >= WEEKS || saved >= GOAL_AMOUNT) {
        const finalSaved = Math.min(GOAL_AMOUNT, saved + (correct ? WEEKLY_ALLOWANCE : 0));
        const xp = 35 + (finalSaved >= GOAL_AMOUNT ? 20 : Math.floor(finalSaved / GOAL_AMOUNT * 15));
        const stars = finalSaved >= GOAL_AMOUNT ? 3 : finalSaved >= GOAL_AMOUNT * 0.7 ? 2 : 1;
        addXp(xp);
        addStars(stars);
        addBadge("Super Saver");
        completeMission("savings-jar");
        recordMissionResult("savings-jar", { coins: Math.floor(finalSaved), xp, stars });
        sfx.chest(); setTimeout(() => sfx.win(), 400);
        confetti({ particleCount: 220, spread: 110, origin: { y: 0.4 }, colors: ["#FFD166", "#EF476F", "#06D6A0"] });
        setStep("reward");
      } else {
        setWeek(nextWeek);
        setTemptIdx(nextTempt);
      }
    }, 700);
  };

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#0f4c75 0%,#1b6ca8 50%,#06d6a0 100%)" }}>
      <Sparkles count={20} colors={["#06d6a0", "#ffd166", "#ffffff"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between backdrop-blur-md bg-black/20 border-b border-white/10">
          <div>
            <div className="font-display text-xs tracking-widest text-white/60">MISSION 5 · MONEY VILLAGE</div>
            <h1 className="font-display font-bold text-xl text-white">The Savings Jar 🫙</h1>
          </div>
          <div className="flex flex-col items-end gap-1">
            <HUD />
            <HeartsBar />
          </div>
        </header>

        <div className="flex-1 grid place-items-center p-4">
          <AnimatePresence mode="wait">
            {step === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-sm w-full text-center">
                {companion?.id && <div className="mx-auto mb-3"><Companion id={companion.id} size={110} /></div>}
                <div className="text-6xl mb-3">🫙</div>
                <h2 className="font-display font-bold text-2xl">Fill the Jar!</h2>
                <p className="mt-2 text-muted-foreground text-sm">
                  Your goal: save <strong>50 coins</strong> over 5 weeks. Each week you get an allowance — but temptations will try to steal your savings!
                </p>
                <button onClick={() => setStep("save")} className="pill-cta pill-cta-hover mt-6 w-full">Start saving →</button>
              </motion.div>
            )}

            {step === "save" && (
              <motion.div key={`week-${week}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-sm w-full">
                {/* Jar fill */}
                <div className="chunky-card p-5 mb-4 text-center">
                  <div className="font-display text-xs text-muted-foreground tracking-widest mb-2">YOUR SAVINGS JAR</div>
                  <div className="relative w-24 h-32 mx-auto mb-3">
                    {/* Jar outline */}
                    <div className="absolute inset-0 rounded-b-3xl rounded-t-lg border-4 border-gray-300 overflow-hidden bg-white/20">
                      <motion.div
                        className="absolute bottom-0 left-0 right-0 rounded-b-2xl"
                        style={{ background: "linear-gradient(180deg,#06d6a0,#118ab2)" }}
                        animate={{ height: `${pct}%` }}
                        transition={{ type: "spring", stiffness: 60 }}
                      />
                    </div>
                  </div>
                  <div className="font-display font-bold text-2xl">{Math.floor(saved)}/{GOAL_AMOUNT} 🪙</div>
                  <div className="font-display text-sm text-muted-foreground">Week {week + 1} of {WEEKS}</div>
                </div>

                {/* Temptation card */}
                <div className="chunky-card p-5">
                  <div className="font-display text-xs text-muted-foreground tracking-widest text-center mb-3">
                    THIS WEEK YOU CAN...
                  </div>
                  <motion.div
                    key={temptIdx}
                    initial={{ scale: 0.7, rotate: -5 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="text-center mb-4"
                  >
                    <div className="text-7xl">{temptation.emoji}</div>
                    <div className="font-display font-bold text-xl mt-2">{temptation.label}</div>
                    {temptation.cost > 0 && (
                      <div className="text-sm text-muted-foreground">Costs {temptation.cost} coins</div>
                    )}
                  </motion.div>

                  <AnimatePresence>
                    {feedback && (
                      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                        className="text-center font-display font-bold text-xl mb-3"
                        style={{ color: feedback === "good" ? "#06d6a0" : "#ef476f" }}>
                        {feedback === "good" ? "Smart choice! 🌟" : "Oops! Savings dipped 😅"}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-2 gap-3">
                    <motion.button
                      whileTap={{ scale: 0.95 }} onClick={() => decide(true)}
                      className="chunky-card py-3 font-display font-bold text-center"
                      style={{ borderColor: "#06d6a066", background: "rgba(6,214,160,0.05)" }}>
                      🫙 Save it
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.95 }} onClick={() => decide(false)}
                      className="chunky-card py-3 font-display font-bold text-center"
                      style={{ borderColor: "#ef476f66" }}>
                      {temptation.emoji} Get it!
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-sm w-full text-center">
                <div className="text-8xl mb-3">🫙</div>
                <h2 className="font-display font-bold text-3xl text-white text-outline">
                  {saved >= GOAL_AMOUNT ? "Jar Filled!" : "Great effort!"}
                </h2>
                <div className="chunky-card p-5 mt-5 space-y-2">
                  <div className="flex justify-between font-display">
                    <span>🪙 Total saved</span>
                    <span className="font-bold" style={{ color: "#06d6a0" }}>{Math.floor(saved)}/{GOAL_AMOUNT}</span>
                  </div>
                  <div className="flex justify-between font-display"><span>⚡ XP earned</span><span className="font-bold">+{35 + Math.floor(pct / 10) * 2}</span></div>
                  <div className="flex justify-between font-display"><span>🏅 Badge</span><span className="font-bold">Super Saver</span></div>
                </div>
                <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6 w-full">Continue →</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
