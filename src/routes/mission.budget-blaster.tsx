import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { HUD } from "@/components/HUD";
import { Sparkles } from "@/components/Sparkles";
import { CompanionCoach } from "@/components/CompanionCoach";
import { sfx } from "@/lib/sfx";
import { getMission } from "@/lib/missions";
import { LevelUpModal } from "@/components/LevelUpModal";
import { HeartsBar } from "@/components/HeartsBar";
import { Companion } from "@/components/Companion";

export const Route = createFileRoute("/mission/budget-blaster")({
  head: () => ({
    meta: [
      { title: "Budget Blaster — FINNOVA" },
      { name: "description", content: "Speed budgeting challenge! Allocate income in 30 seconds!" },
    ],
  }),
  component: BudgetBlasterMission,
});

type Step = "intro" | "quiz" | "reward";

const QUESTIONS = [
  {
    q: "You earn ₹100. What's the BEST split?",
    options: ["50 spend, 30 save, 20 give", "90 spend, 10 save", "100 spend, 0 save", "50 spend, 50 save"],
    correct: 0,
    explain: "The 50/30/20 rule: 50% needs, 30% wants, 20% savings!",
  },
  {
    q: "Which is a NEED (not a want)?",
    options: ["New sneakers", "School lunch", "Video game", "Movie tickets"],
    correct: 1,
    explain: "Food is always a need — you can't skip school lunch!",
  },
  {
    q: "You have ₹50. Rent needs ₹40. How much is left to save?",
    options: ["₹20", "₹10", "₹5", "₹15"],
    correct: 1,
    explain: "₹50 - ₹40 = ₹10 left. Always pay needs first!",
  },
  {
    q: "Best thing to do with leftover pocket money?",
    options: ["Buy candy", "Save it", "Throw it away", "Give it all away"],
    correct: 1,
    explain: "Saving leftover money builds your wealth over time!",
  },
  {
    q: "Income of ₹200. Budget for savings using 20% rule:",
    options: ["₹20", "₹50", "₹40", "₹100"],
    correct: 2,
    explain: "20% of ₹200 = ₹40. Great savings habit!",
  },
  {
    q: "Which word means 'money coming in'?",
    options: ["Expense", "Income", "Budget", "Saving"],
    correct: 1,
    explain: "Income = money you receive. Expense = money you spend!",
  },
  {
    q: "You MUST pay ______ before spending on fun.",
    options: ["Games", "Needs first", "Wants", "Anything"],
    correct: 1,
    explain: "Always cover needs first — food, shelter, transport!",
  },
  {
    q: "Saving ₹5 every day for a year gives you:",
    options: ["₹500", "₹1,825", "₹365", "₹1,000"],
    correct: 1,
    explain: "₹5 × 365 days = ₹1,825! Small amounts add up!",
  },
];

const TIME_LIMIT = 30;

function BudgetBlasterMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, isPremium, incrementCombo, resetCombo, comboCount } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [selected, setSelected] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const mission = getMission("budget-blaster")!;

  useEffect(() => {
    if (step !== "quiz") return;
    const tick = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(tick);
          finish(correct);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [step]);

  const select = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const q = QUESTIONS[qIdx];
    const isRight = idx === q.correct;

    if (isRight) {
      sfx.correct(); sfx.coin();
      incrementCombo();
      setCorrect(c => c + 1);
      addCoins(6);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ["#ffd166", "#ef476f"] });
    } else {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    }

    setShowAnswer(true);
    setTimeout(() => {
      setShowAnswer(false);
      setSelected(null);
      if (qIdx + 1 >= QUESTIONS.length) {
        finish(isRight ? correct + 1 : correct);
      } else {
        setQIdx(q => q + 1);
      }
    }, 900);
  };

  const finish = (finalCorrect: number) => {
    const xp = 40 + finalCorrect * 8;
    const stars = finalCorrect >= QUESTIONS.length - 1 ? 3 : finalCorrect >= QUESTIONS.length / 2 ? 2 : 1;
    addXp(xp);
    addStars(stars);
    addBadge("Budget Boss");
    completeMission("budget-blaster");
    recordMissionResult("budget-blaster", { coins: finalCorrect * 6, xp, stars });
    sfx.chest(); setTimeout(() => sfx.win(), 400);
    confetti({ particleCount: 220, spread: 110, origin: { y: 0.4 }, colors: ["#FFD166", "#EF476F", "#06D6A0"] });
    setStep("reward");
  };

  const pct = (timeLeft / TIME_LIMIT) * 100;
  const timeCritical = timeLeft <= 8;
  const q = QUESTIONS[qIdx];

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#2d0036 0%,#6c4bf4 50%,#ef476f 100%)" }}>
      <Sparkles count={20} colors={["#ffd166", "#ef476f", "#6c4bf4"]} />
      <LevelUpModal />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between backdrop-blur-md bg-black/30 border-b border-white/10">
          <div>
            <div className="font-display text-xs tracking-widest text-white/60">MISSION 7 · PLUS 👑</div>
            <h1 className="font-display font-bold text-xl text-white">Budget Blaster 💥</h1>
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
                <div className="text-6xl mb-3">💥</div>
                <h2 className="font-display font-bold text-2xl">Budget Blaster!</h2>
                <p className="mt-2 text-muted-foreground text-sm">
                  8 questions, 30 seconds on the clock. Answer as fast and correctly as you can! Think money, think fast!
                </p>
                <div className="mt-4 p-3 rounded-2xl text-sm font-display" style={{ background: "rgba(108,75,244,0.15)", color: "#6c4bf4" }}>
                  ⚡ Speed + Accuracy = Maximum XP!
                </div>
                <button onClick={() => setStep("quiz")} className="pill-cta pill-cta-hover mt-6 w-full">Start the blast! 💥</button>
              </motion.div>
            )}

            {step === "quiz" && (
              <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-sm w-full">
                {/* Timer bar */}
                <div className="mb-3">
                  <div className="flex justify-between font-display text-xs text-white/70 mb-1">
                    <span>Q{qIdx + 1}/{QUESTIONS.length}</span>
                    <motion.span
                      animate={timeCritical ? { scale: [1, 1.2, 1], color: ["#ffd166", "#ef476f", "#ffd166"] } : {}}
                      transition={{ duration: 0.5, repeat: Infinity }}
                      className="font-bold"
                    >
                      ⏱ {timeLeft}s
                    </motion.span>
                  </div>
                  <div className="h-3 rounded-full bg-white/20 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      animate={{ width: `${pct}%` }}
                      style={{ background: timeCritical ? "#ef476f" : "linear-gradient(90deg,#06d6a0,#ffd166)" }}
                      transition={{ ease: "linear" }}
                    />
                  </div>
                </div>

                {/* Question */}
                <motion.div
                  key={qIdx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="chunky-card p-5"
                >
                  <p className="font-display font-bold text-lg mb-5">{q.q}</p>

                  <div className="space-y-2.5">
                    {q.options.map((opt, i) => {
                      let bg = "white";
                      let border = "rgba(0,0,0,0.08)";
                      if (showAnswer && selected === i) {
                        bg = i === q.correct ? "rgba(6,214,160,0.15)" : "rgba(239,71,111,0.15)";
                        border = i === q.correct ? "#06d6a0" : "#ef476f";
                      } else if (showAnswer && i === q.correct) {
                        bg = "rgba(6,214,160,0.08)";
                        border = "#06d6a066";
                      }

                      return (
                        <motion.button
                          key={i}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => select(i)}
                          disabled={selected !== null}
                          className="w-full text-left px-4 py-3 rounded-2xl font-display font-bold text-sm border-2 transition-all"
                          style={{ background: bg, borderColor: border }}
                        >
                          <span className="mr-2 opacity-50">{String.fromCharCode(65 + i)}.</span>{opt}
                          {showAnswer && i === q.correct && <span className="ml-2 text-green-500">✓</span>}
                        </motion.button>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {showAnswer && (
                      <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="mt-3 p-2 rounded-xl text-xs font-display text-center"
                        style={{ background: selected === q.correct ? "rgba(6,214,160,0.1)" : "rgba(239,71,111,0.1)",
                          color: selected === q.correct ? "#06d6a0" : "#ef476f" }}>
                        {q.explain}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-sm w-full text-center">
                <div className="text-8xl mb-3">💥</div>
                <h2 className="font-display font-bold text-3xl text-white text-outline">Budget Boss!</h2>
                <div className="chunky-card p-5 mt-5 space-y-2">
                  <div className="flex justify-between font-display"><span>✅ Score</span><span className="font-bold">{correct}/{QUESTIONS.length}</span></div>
                  <div className="flex justify-between font-display"><span>🪙 Coins</span><span className="font-bold">+{correct * 6}</span></div>
                  <div className="flex justify-between font-display"><span>⚡ XP</span><span className="font-bold">+{40 + correct * 8}</span></div>
                  <div className="flex justify-between font-display"><span>🏅 Badge</span><span className="font-bold">Budget Boss</span></div>
                </div>
                <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6 w-full">Back to Adventure →</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
