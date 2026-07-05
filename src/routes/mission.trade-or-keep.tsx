import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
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

export const Route = createFileRoute("/mission/trade-or-keep")({
  head: () => ({
    meta: [
      { title: "Trade or Keep? — FINNOVA" },
      { name: "description", content: "Decide if each trade is fair and master the art of value!" },
    ],
  }),
  component: TradeOrKeepMission,
});

type Step = "intro" | "trade" | "reward";

const TRADES = [
  {
    youHave: { emoji: "🍎", label: "3 apples", value: 6 },
    theyOffer: { emoji: "🥐", label: "2 croissants", value: 8 },
    fair: true,
    explain: "Croissants cost more than apples — it's a good deal!",
  },
  {
    youHave: { emoji: "🎈", label: "Fancy balloon", value: 5 },
    theyOffer: { emoji: "🪨", label: "A pebble", value: 0 },
    fair: false,
    explain: "A pebble is worth nothing — keep your balloon!",
  },
  {
    youHave: { emoji: "📚", label: "Story book", value: 10 },
    theyOffer: { emoji: "🎨", label: "Painting set", value: 12 },
    fair: true,
    explain: "A painting set costs more — you gain value!",
  },
  {
    youHave: { emoji: "🍪", label: "5 cookies", value: 5 },
    theyOffer: { emoji: "🍫", label: "1 chocolate", value: 3 },
    fair: false,
    explain: "5 cookies > 1 chocolate. Keep your cookies!",
  },
  {
    youHave: { emoji: "🧸", label: "Old teddy", value: 8 },
    theyOffer: { emoji: "🚂", label: "Toy train", value: 8 },
    fair: true,
    explain: "Equal value — it's a perfectly fair swap!",
  },
];

function TradeOrKeepMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, isPremium, incrementCombo, resetCombo, comboCount } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [tradeIdx, setTradeIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<{ right: boolean; msg: string } | null>(null);
  const mission = getMission("trade-or-keep")!;

  const trade = TRADES[tradeIdx];

  const decide = (doTrade: boolean) => {
    const isRight = doTrade === trade.fair;

    if (isRight) {
      sfx.correct(); sfx.coin();
      incrementCombo();
      setCorrect(c => c + 1);
      addCoins(8);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ["#118ab2", "#ffd166"] });
    } else {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    }

    setFeedback({ right: isRight, msg: trade.explain });

    setTimeout(() => {
      setFeedback(null);
      if (tradeIdx + 1 >= TRADES.length) {
        const finalCorrect = isRight ? correct + 1 : correct;
        const xp = 40 + finalCorrect * 8;
        const stars = finalCorrect >= TRADES.length - 1 ? 3 : finalCorrect >= 3 ? 2 : 1;
        addXp(xp);
        addStars(stars);
        addBadge("Master Trader");
        completeMission("trade-or-keep");
        recordMissionResult("trade-or-keep", { coins: finalCorrect * 8, xp, stars });
        sfx.chest(); setTimeout(() => sfx.win(), 400);
        confetti({ particleCount: 220, spread: 110, origin: { y: 0.4 }, colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"] });
        setStep("reward");
      } else {
        setTradeIdx(t => t + 1);
      }
    }, 1200);
  };

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#0d1b2a 0%,#1b2838 50%,#118ab2 100%)" }}>
      <Sparkles count={18} colors={["#118ab2", "#ffd166", "#ffffff"]} />
      <LevelUpModal />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between backdrop-blur-md bg-black/30 border-b border-white/10">
          <div>
            <div className="font-display text-xs tracking-widest text-white/60">MISSION 6 · PLUS 👑</div>
            <h1 className="font-display font-bold text-xl text-white">Trade or Keep? 🤝</h1>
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
                <div className="text-6xl mb-3">🤝</div>
                <h2 className="font-display font-bold text-2xl">Fair Trade?</h2>
                <p className="mt-2 text-muted-foreground text-sm">
                  Look at each trade. Is it fair? Should you trade or keep what you have? 5 trades to judge!
                </p>
                <div className="mt-4 p-3 rounded-2xl text-sm font-display text-left" style={{ background: "rgba(17,138,178,0.15)", color: "#118ab2" }}>
                  💡 Fair trade = you get equal or more value than you give!
                </div>
                <button onClick={() => setStep("trade")} className="pill-cta pill-cta-hover mt-6 w-full">Judge the trades →</button>
              </motion.div>
            )}

            {step === "trade" && (
              <motion.div key={`trade-${tradeIdx}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="max-w-sm w-full">
                {/* Progress */}
                <div className="flex gap-2 mb-4">
                  {TRADES.map((_, i) => (
                    <div key={i} className="flex-1 h-2 rounded-full"
                      style={{ background: i < tradeIdx ? "#06d6a0" : i === tradeIdx ? "#ffd166" : "rgba(255,255,255,0.15)" }} />
                  ))}
                </div>

                <div className="chunky-card p-5">
                  <p className="font-display text-xs text-muted-foreground text-center tracking-widest mb-5">
                    TRADE {tradeIdx + 1} OF {TRADES.length}
                  </p>

                  <div className="flex items-center gap-4">
                    {/* You have */}
                    <motion.div
                      initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                      className="flex-1 text-center chunky-card p-4"
                      style={{ borderColor: "#ef476f44" }}
                    >
                      <div className="text-xs font-display text-muted-foreground mb-1">YOU HAVE</div>
                      <div className="text-5xl">{trade.youHave.emoji}</div>
                      <div className="font-display font-bold text-sm mt-1">{trade.youHave.label}</div>
                    </motion.div>

                    <div className="text-3xl font-bold text-white">⇄</div>

                    {/* They offer */}
                    <motion.div
                      initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                      transition={{ delay: 0.1 }}
                      className="flex-1 text-center chunky-card p-4"
                      style={{ borderColor: "#06d6a044" }}
                    >
                      <div className="text-xs font-display text-muted-foreground mb-1">THEY OFFER</div>
                      <div className="text-5xl">{trade.theyOffer.emoji}</div>
                      <div className="font-display font-bold text-sm mt-1">{trade.theyOffer.label}</div>
                    </motion.div>
                  </div>

                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="mt-4 p-3 rounded-2xl text-sm font-display text-center font-bold"
                        style={{ background: feedback.right ? "rgba(6,214,160,0.15)" : "rgba(239,71,111,0.15)", color: feedback.right ? "#06d6a0" : "#ef476f" }}
                      >
                        {feedback.right ? "✓ " : "✗ "}{feedback.msg}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!feedback && (
                    <div className="grid grid-cols-2 gap-3 mt-5">
                      <motion.button
                        whileTap={{ scale: 0.95 }} onClick={() => decide(true)}
                        className="chunky-card py-3 font-display font-bold text-center text-lg"
                        style={{ borderColor: "#06d6a066", background: "rgba(6,214,160,0.05)" }}>
                        🤝 Trade!
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.95 }} onClick={() => decide(false)}
                        className="chunky-card py-3 font-display font-bold text-center text-lg"
                        style={{ borderColor: "#ef476f66" }}>
                        🙅 Keep it
                      </motion.button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-sm w-full text-center">
                <div className="text-8xl mb-3">🏆</div>
                <h2 className="font-display font-bold text-3xl text-white text-outline">Master Trader!</h2>
                <div className="chunky-card p-5 mt-5 space-y-2">
                  <div className="flex justify-between font-display"><span>✅ Correct</span><span className="font-bold">{correct}/{TRADES.length}</span></div>
                  <div className="flex justify-between font-display"><span>🪙 Coins earned</span><span className="font-bold">+{correct * 8}</span></div>
                  <div className="flex justify-between font-display"><span>🏅 Badge</span><span className="font-bold">Master Trader</span></div>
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
