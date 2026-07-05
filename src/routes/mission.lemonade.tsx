import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import lemonade from "@/assets/mission-lemonade.jpg";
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

export const Route = createFileRoute("/mission/lemonade")({
  head: () => ({
    meta: [
      { title: "The Lemonade Stand — FINNOVA" },
      { name: "description", content: "Your first mission: turn 5 coins into a thriving lemonade stand." },
    ],
  }),
  component: LemonadeMission,
});

type Step = "intro" | "choice" | "price" | "sell" | "reward";

function LemonadeMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [price, setPrice] = useState(2);
  const [sold, setSold] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [customers, setCustomers] = useState<Array<{ id: number; left: number; top: number }>>([]);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("lemonade")!;

  const say = (t: string) => t;

  // Selling minigame
  useEffect(() => {
    if (step !== "sell") return;
    let id = 0;
    const spawn = setInterval(() => {
      id += 1;
      setCustomers((c) => [...c, { id, left: 10 + Math.random() * 80, top: 20 + Math.random() * 60 }]);
    }, 700);
    const tick = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => { clearInterval(spawn); clearInterval(tick); };
  }, [step]);

  useEffect(() => {
    if (step === "sell" && timeLeft === 0) {
      const baseXp = 40 + sold * 4;
      const comboBonus = comboCount >= 3 ? 2 : 1;
      const totalXp = baseXp * comboBonus;
      const coinsEarned = sold * price;
      const stars = 2;

      addXp(baseXp); // Note: addXp in store multiplies by comboCount
      addStars(stars);
      addCoins(coinsEarned);
      addBadge("First Sale");
      completeMission("lemonade");
      recordMissionResult("lemonade", { coins: coinsEarned, xp: totalXp, stars });
      finishOnboarding();
      sfx.chest(); setTimeout(() => sfx.win(), 400);

      setXpAmount(totalXp);
      setShowXp(true);

      confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"] });
      setTimeout(() => {
        setStep("reward");
      }, 1200);
    }
  }, [timeLeft, step]);

  const clickCustomer = (id: number) => {
    setCustomers((c) => c.filter((x) => x.id !== id));
    setSold((s) => s + 1);
    incrementCombo();
  };

  const choose = (correct: boolean) => {
    if (correct) {
      sfx.correct(); sfx.coin();
      addCoins(10);
      incrementCombo();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 }, colors: ["#FFD166", "#EF476F"] });
      setTimeout(() => setStep("price"), 700);
    } else {
      sfx.wrong();
      resetCombo();
      if (!isPremium) loseHeart();
    }
  };

  const confirmPrice = () => {
    sfx.pop(); sfx.correct();
    addStars(1);
    confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 }, colors: ["#06D6A0", "#118AB2"] });
    setStep("sell");
  };

  // If player runs out of hearts
  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#FFEFC1 0%,#FFD166 100%)" }}>
      <div className="absolute inset-0 opacity-60">
        <img src={lemonade} alt="" className="w-full h-full object-cover" width={1536} height={1024} />
      </div>
      <Sparkles count={20} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · MONEY VILLAGE</div>
            <h1 className="font-display font-bold text-xl">The Lemonade Stand</h1>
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
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="chunky-card p-8 max-w-lg text-center">
                {companion?.id && <div className="mx-auto mb-2"><Companion id={companion.id} size={140} /></div>}
                <h2 className="font-display font-bold text-3xl">Ready, partner?</h2>
                <p className="mt-3 text-muted-foreground">{say("You've got $5 in your pocket. Let's turn it into a real business!")}</p>
                <button onClick={() => setStep("choice")} className="pill-cta pill-cta-hover mt-6">Let's do it →</button>
              </motion.div>
            )}

            {step === "choice" && !outOfHearts && (
              <motion.div key="choice" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl w-full">
                <div className="chunky-card p-6 md:p-8 text-center">
                  <p className="font-display text-xs text-muted-foreground tracking-widest">CHALLENGE 1</p>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mt-1">You have $5. What do you buy?</h2>
                  <div className="mt-6 grid md:grid-cols-2 gap-4">
                    <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => choose(true)} className="chunky-card p-5 text-left" style={{ borderColor: "#06d6a044" }}>
                      <div className="text-5xl">🍋</div>
                      <div className="font-display font-bold text-lg mt-2">Buy lemons & sugar</div>
                      <div className="text-sm text-muted-foreground">Make lemonade and sell it.</div>
                    </motion.button>
                    <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => choose(false)} className="chunky-card p-5 text-left">
                      <div className="text-5xl">🧸</div>
                      <div className="font-display font-bold text-lg mt-2">Buy a fun toy</div>
                      <div className="text-sm text-muted-foreground">Feels great now, but that's it.</div>
                    </motion.button>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground italic">Hint: think about what grows your money.</p>
                </div>
              </motion.div>
            )}

            {step === "price" && !outOfHearts && (
              <motion.div key="price" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-xl w-full">
                <div className="chunky-card p-6 md:p-8">
                  <p className="font-display text-xs text-muted-foreground tracking-widest text-center">CHALLENGE 2</p>
                  <h2 className="font-display font-bold text-2xl md:text-3xl mt-1 text-center">Set your price per cup</h2>
                  <div className="mt-8 grid place-items-center">
                    <motion.div key={price} initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="text-7xl font-display font-bold" style={{ color: "var(--coral)" }}>
                      ${price}
                    </motion.div>
                  </div>
                  <input
                    type="range" min={1} max={5} step={1} value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full mt-6 accent-[var(--coral)]"
                  />
                  <div className="flex justify-between font-display text-sm mt-1 text-muted-foreground">
                    <span>Cheap</span><span>Fair</span><span>Expensive</span>
                  </div>
                  <div className="mt-6 text-center text-sm">
                    Too high and nobody buys. Too low and you don't earn much. <br />
                    <strong>${price}</strong> per cup feels {price <= 2 ? "friendly 🤝" : price === 3 ? "just right ⭐" : "a little steep 😅"}.
                  </div>
                  <div className="mt-6 text-center">
                    <button onClick={confirmPrice} className="pill-cta pill-cta-hover">Open the stand →</button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === "sell" && !outOfHearts && (
              <motion.div key="sell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-3xl">
                <div className="chunky-card p-4 md:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-display">Serve customers! 🍹</div>
                    <div className="flex gap-3">
                      <div className="hud-chip">🥤 {sold}</div>
                      <div className="hud-chip">⏱ {timeLeft}s</div>
                    </div>
                  </div>
                  <div className="relative w-full aspect-[3/2] rounded-3xl overflow-hidden" style={{ background: "linear-gradient(180deg,#87ceeb,#ffd166)" }}>
                    <img src={lemonade} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
                    {customers.map((c) => (
                      <motion.button
                        key={c.id}
                        initial={{ scale: 0, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        onClick={() => clickCustomer(c.id)}
                        className="absolute text-5xl md:text-6xl drop-shadow-lg"
                        style={{ left: `${c.left}%`, top: `${c.top}%` }}
                      >
                        🧑‍🦱
                      </motion.button>
                    ))}
                    {timeLeft <= 3 && (
                      <div className="absolute inset-0 grid place-items-center text-6xl font-display font-bold text-white text-outline pointer-events-none">
                        {timeLeft}
                      </div>
                    )}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-3">Tap each customer to serve a cup 🍋</p>
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div
                  className="text-8xl"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: [-8, 8, -6, 6, 0] }}
                  transition={{ duration: 0.8 }}
                >
                  🎁
                </motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Mission Complete!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${sold * price}`} />
                  <Row emoji="⭐" label="Stars" value="+2" />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="First Sale" />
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
