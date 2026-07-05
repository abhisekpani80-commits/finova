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

export const Route = createFileRoute("/mission/coin-flip")({
  head: () => ({
    meta: [
      { title: "Coin Flip Challenge — FINNOVA" },
      { name: "description", content: "Learn about risk and probability by flipping coins and betting smart!" },
    ],
  }),
  component: CoinFlipMission,
});

type Step = "intro" | "flip" | "reward";

const ROUNDS = 5;
const START_COINS = 30;

function CoinFlipMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, hearts, isPremium, incrementCombo, resetCombo, comboCount } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [round, setRound] = useState(0);
  const [playerCoins, setPlayerCoins] = useState(START_COINS);
  const [betAmount, setBetAmount] = useState(5);
  const [choice, setChoice] = useState<"heads" | "tails" | null>(null);
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState<"heads" | "tails" | null>(null);
  const [roundResult, setRoundResult] = useState<"win" | "lose" | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("coin-flip")!;

  const flip = () => {
    if (!choice || flipping) return;
    setFlipping(true);
    sfx.pop();

    setTimeout(() => {
      const outcome: "heads" | "tails" = Math.random() < 0.5 ? "heads" : "tails";
      setResult(outcome);
      const won = outcome === choice;

      if (won) {
        sfx.correct(); sfx.coin();
        incrementCombo();
        const earned = betAmount * 2;
        setPlayerCoins(c => c + betAmount); // net gain = betAmount (they already "spent" it)
        addCoins(betAmount);
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 }, colors: ["#FFD166", "#06D6A0"] });
        setRoundResult("win");
      } else {
        sfx.wrong();
        resetCombo();
        setPlayerCoins(c => Math.max(0, c - betAmount));
        if (!isPremium) loseHeart();
        setRoundResult("lose");
      }

      setTimeout(() => {
        const nextRound = round + 1;
        if (nextRound >= ROUNDS || playerCoins - (won ? 0 : betAmount) <= 0) {
          const xp = 30 + (won ? 20 : 10) + comboCount * 5;
          const finalCoins = playerCoins + (won ? betAmount : -betAmount);
          const stars = finalCoins >= START_COINS + 20 ? 3 : finalCoins >= START_COINS ? 2 : 1;
          addXp(xp);
          addStars(stars);
          addBadge("Lucky Flipper");
          completeMission("coin-flip");
          recordMissionResult("coin-flip", { coins: Math.max(0, finalCoins - START_COINS), xp, stars });
          sfx.chest(); setTimeout(() => sfx.win(), 400);
          setXpAmount(xp);
          setShowXp(true);
          confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#FFD166", "#EF476F", "#06D6A0"] });
          setTimeout(() => setStep("reward"), 1200);
        } else {
          setRound(nextRound);
          setChoice(null);
          setResult(null);
          setRoundResult(null);
          setBetAmount(5);
        }
        setFlipping(false);
      }, 1000);
    }, 800);
  };

  const finalCoins = Math.max(0, playerCoins);
  const won = finalCoins > START_COINS;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)" }}>
      <Sparkles count={25} colors={["#ffd166", "#06d6a0", "#ffffff"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-black/30 border-b border-white/10">
          <div>
            <div className="font-display text-xs tracking-widest text-white/60">MISSION 4 · MONEY VILLAGE</div>
            <h1 className="font-display font-bold text-xl text-white">Coin Flip Challenge 🪙</h1>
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
                {companion?.id && <div className="mx-auto mb-3"><Companion id={companion.id} size={120} /></div>}
                <div className="text-6xl mb-3">🪙</div>
                <h2 className="font-display font-bold text-2xl">The Coin Flip</h2>
                <p className="mt-2 text-muted-foreground text-sm">
                  You start with <strong>30 coins</strong>. Bet wisely across 5 rounds — heads or tails?
                </p>
                <div className="mt-4 p-3 rounded-2xl text-sm font-display" style={{ background: "rgba(255,209,102,0.15)", color: "#ffd166" }}>
                  💡 Pro tip: Never bet more than you can afford to lose!
                </div>
                <button onClick={() => setStep("flip")} className="pill-cta pill-cta-hover mt-6 w-full">Flip some coins →</button>
              </motion.div>
            )}

            {step === "flip" && (
              <motion.div key={`round-${round}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-sm w-full">
                {/* Progress */}
                <div className="flex justify-between items-center mb-4">
                  {Array.from({ length: ROUNDS }).map((_, i) => (
                    <div key={i} className="flex-1 h-2 rounded-full mx-0.5"
                      style={{ background: i < round ? "#06d6a0" : i === round ? "#ffd166" : "rgba(255,255,255,0.15)" }} />
                  ))}
                </div>

                <div className="chunky-card p-5" style={{ background: "rgba(255,255,255,0.95)" }}>
                  <div className="flex justify-between items-center mb-4">
                    <div className="font-display text-sm text-muted-foreground">Round {round + 1} of {ROUNDS}</div>
                    <div className="hud-chip">🪙 {playerCoins}</div>
                  </div>

                  {/* Giant coin */}
                  <div className="flex justify-center my-6">
                    <motion.div
                      animate={flipping ? { rotateY: [0, 360, 720, 1080], scale: [1, 1.2, 1] } : {}}
                      transition={{ duration: 0.8 }}
                      className="w-28 h-28 rounded-full flex items-center justify-center text-6xl shadow-2xl"
                      style={{
                        background: result
                          ? roundResult === "win"
                            ? "linear-gradient(135deg,#06d6a0,#118ab2)"
                            : "linear-gradient(135deg,#ef476f,#ffd166)"
                          : "linear-gradient(135deg,#ffd166,#c98a2f)",
                        boxShadow: "0 8px 0 rgba(0,0,0,0.2), 0 16px 40px rgba(255,209,102,0.4)",
                      }}
                    >
                      {result ? (roundResult === "win" ? "✓" : "✗") : "🪙"}
                    </motion.div>
                  </div>

                  {/* Result feedback */}
                  <AnimatePresence>
                    {roundResult && (
                      <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0 }}
                        className="text-center font-display font-bold text-xl mb-4"
                        style={{ color: roundResult === "win" ? "#06d6a0" : "#ef476f" }}>
                        {roundResult === "win" ? `It was ${result}! You WIN! +${betAmount} 🎉` : `It was ${result}. Next time! -${betAmount} 😅`}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Choose heads / tails */}
                  {!result && (
                    <>
                      <p className="font-display text-center text-sm text-muted-foreground mb-3">Pick your side:</p>
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {(["heads", "tails"] as const).map(c => (
                          <motion.button
                            key={c}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setChoice(c)}
                            className="chunky-card py-3 font-display font-bold text-lg capitalize"
                            style={{
                              borderColor: choice === c ? "#ffd166" : undefined,
                              background: choice === c ? "rgba(255,209,102,0.1)" : "white",
                            }}
                          >
                            {c === "heads" ? "👑 Heads" : "🦅 Tails"}
                          </motion.button>
                        ))}
                      </div>

                      {/* Bet slider */}
                      <div className="mt-2">
                        <div className="flex justify-between font-display text-xs text-muted-foreground mb-1">
                          <span>Bet amount</span>
                          <span className="font-bold text-sm">{betAmount} coins</span>
                        </div>
                        <input type="range" min={1} max={Math.min(playerCoins, 15)} value={betAmount}
                          onChange={e => setBetAmount(Number(e.target.value))}
                          className="w-full accent-yellow-400" />
                        <div className="flex justify-between text-[10px] text-muted-foreground font-display mt-0.5">
                          <span>Safe bet</span><span>Bold bet</span>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                        onClick={flip}
                        disabled={!choice}
                        className="pill-cta pill-cta-hover mt-4 w-full disabled:opacity-50"
                      >
                        🪙 Flip! (Bet {betAmount})
                      </motion.button>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {step === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-sm w-full text-center">
                <div className="text-8xl mb-3">{won ? "🎰" : "💪"}</div>
                <h2 className="font-display font-bold text-3xl text-white text-outline">
                  {won ? "You beat the odds!" : "Risk lesson learned!"}
                </h2>
                <div className="chunky-card p-5 mt-5 space-y-2">
                  <div className="flex justify-between font-display"><span>🪙 Final coins</span><span className="font-bold" style={{ color: won ? "#06d6a0" : "#ef476f" }}>{finalCoins} ({won ? "+" : ""}{finalCoins - START_COINS})</span></div>
                  <div className="flex justify-between font-display"><span>⚡ XP earned</span><span className="font-bold">+{30 + comboCount * 5}</span></div>
                  <div className="flex justify-between font-display"><span>🏅 Badge</span><span className="font-bold">Lucky Flipper</span></div>
                </div>
                <div className="mt-4 p-3 rounded-2xl text-sm font-display text-left" style={{ background: "rgba(255,209,102,0.15)", color: "#ffd166" }}>
                  💡 Real lesson: The best investors never bet everything. Spread the risk!
                </div>
                <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6 w-full">
                  Back to Adventure →
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
