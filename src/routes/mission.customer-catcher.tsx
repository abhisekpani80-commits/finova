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

export const Route = createFileRoute("/mission/customer-catcher")({
  head: () => ({
    meta: [
      { title: "Customer Catcher — FINNOVA" },
      { name: "description", content: "Tap the customers that match your product's audience." },
    ],
  }),
  component: CustomerCatcherMission,
});

type Step = "intro" | "catch" | "reward";

type AudienceId = "kids" | "teens" | "adults";
type Product = { id: string; emoji: string; name: string; audience: AudienceId; audienceLabel: string };

const PRODUCTS: Product[] = [
  { id: "skateboard", emoji: "🛹", name: "Skateboard", audience: "kids", audienceLabel: "Kids" },
  { id: "phone", emoji: "📱", name: "Smartphone", audience: "teens", audienceLabel: "Teens" },
  { id: "coffee", emoji: "☕", name: "Coffee", audience: "adults", audienceLabel: "Adults" },
];

const PEOPLE: Record<AudienceId, { emoji: string; label: string }> = {
  kids: { emoji: "🧒", label: "Kid" },
  teens: { emoji: "🧑", label: "Teen" },
  adults: { emoji: "🧑‍💼", label: "Adult" },
};

type Customer = { id: number; left: number; top: number; audience: AudienceId; ttl: number };

function CustomerCatcherMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, finishOnboarding, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [product, setProduct] = useState<Product | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [combo, setCombo] = useState(0);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("customer-catcher")!;

  const pickProduct = (p: Product) => {
    sfx.pop(); sfx.correct();
    setProduct(p);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, colors: ["#ef476f", "#ffd166"] });
    setStep("catch");
  };

  // Spawn + timer loop
  useEffect(() => {
    if (step !== "catch") return;
    let id = 0;
    const audiences: AudienceId[] = ["kids", "teens", "adults"];
    const spawn = setInterval(() => {
      id += 1;
      const audience = audiences[Math.floor(Math.random() * 3)];
      setCustomers((c) => [...c.slice(-6), { id, left: 8 + Math.random() * 84, top: 12 + Math.random() * 64, audience, ttl: 2500 }]);
    }, 750);
    const tick = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => { clearInterval(spawn); clearInterval(tick); };
  }, [step]);

  // Expire old customers
  useEffect(() => {
    if (step !== "catch") return;
    const t = setInterval(() => {
      const now = Date.now();
      setCustomers((c) => c.filter((x) => now - x.id < x.ttl + 1000000000 && x.ttl > 0));
    }, 600);
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => {
    if (step === "catch" && timeLeft === 0) {
      const baseXp = 50 + score * 4;
      const comboBonus = comboCount >= 3 ? 2 : 1;
      const totalXp = baseXp * comboBonus;
      const coinsEarned = score * 3;
      const stars = score >= 25 ? 3 : score >= 15 ? 2 : 1;

      addXp(baseXp);
      addStars(stars);
      addCoins(coinsEarned);
      addBadge("Marketer");
      completeMission("customer-catcher");
      recordMissionResult("customer-catcher", { coins: coinsEarned, xp: totalXp, stars });
      finishOnboarding();
      sfx.chest(); setTimeout(() => sfx.win(), 400);

      setXpAmount(totalXp);
      setShowXp(true);
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.4 }, colors: ["#ef476f", "#ffd166", "#06D6A0", "#118AB2"] });
      setTimeout(() => setStep("reward"), 1200);
    }
  }, [timeLeft, step]);

  const tapCustomer = (c: Customer) => {
    setCustomers((list) => list.filter((x) => x.id !== c.id));
    const correct = product?.audience === c.audience;
    if (correct) {
      const gained = 1 + Math.floor(combo / 3);
      setScore((s) => s + gained);
      setCombo((x) => x + 1);
      incrementCombo();
      sfx.correct(); sfx.coin();
    } else {
      setCombo(0);
      setScore((s) => Math.max(0, s - 1));
      resetCombo();
      if (!isPremium) loseHeart();
      sfx.wrong();
    }
  };

  const outOfHearts = !isPremium && hearts === 0;
  const multiplier = 1 + Math.floor(combo / 3);

  return (
    <main className="relative min-h-screen overflow-hidden" style={{ background: "linear-gradient(180deg,#ffe3ea 0%,#ef476f 100%)" }}>
      <Sparkles count={18} colors={["#ef476f", "#ffd166", "#ffffff", "#118AB2"]} />
      <LevelUpModal />
      <XPCelebration amount={xpAmount} combo={comboCount} visible={showXp} onDone={() => setShowXp(false)} />
      {step !== "reward" && <CompanionCoach lines={mission.tips[step] ?? []} cycleKey={step} />}

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="p-4 flex items-center justify-between gap-3 backdrop-blur-md bg-white/50 border-b border-white/60">
          <div>
            <div className="font-display text-xs tracking-widest text-muted-foreground">MISSION · ENTREPRENEUR CITY</div>
            <h1 className="font-display font-bold text-xl">Customer Catcher 🎯</h1>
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
                  Too many wrong customers! Get unlimited hearts, bonus missions, and double XP with Plus!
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
                <h2 className="font-display font-bold text-3xl">Know your audience!</h2>
                <p className="mt-3 text-muted-foreground">Pick a product, then tap only the customers who'd love it. Wrong taps cost a heart — chain right ones for a combo!</p>
                <div className="mt-6 grid md:grid-cols-3 gap-3">
                  {PRODUCTS.map((p) => (
                    <motion.button key={p.id} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => pickProduct(p)} className="chunky-card p-4" style={{ borderColor: "#ef476f33" }}>
                      <div className="text-4xl">{p.emoji}</div>
                      <div className="font-display font-bold mt-1">{p.name}</div>
                      <div className="text-xs text-muted-foreground">→ {p.audienceLabel}</div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === "catch" && product && !outOfHearts && (
              <motion.div key="catch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full max-w-3xl">
                <div className="chunky-card p-4 md:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-display">Sell {product.emoji} {product.name}</div>
                    <div className="flex gap-2">
                      <div className="hud-chip">🎯 {product.audienceLabel}</div>
                      <div className="hud-chip">⭐ {score}</div>
                      <div className="hud-chip">🔥 x{multiplier}</div>
                      <div className="hud-chip">⏱ {timeLeft}s</div>
                    </div>
                  </div>
                  <div className="relative w-full aspect-[3/2] rounded-3xl overflow-hidden" style={{ background: "linear-gradient(180deg,#ffe3ea,#ffd166)" }}>
                    <AnimatePresence>
                      {customers.map((c) => {
                        const p = PEOPLE[c.audience];
                        const correct = c.audience === product.audience;
                        return (
                          <motion.button
                            key={c.id}
                            initial={{ scale: 0, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0, opacity: 0 }}
                            onClick={() => tapCustomer(c)}
                            className="absolute flex flex-col items-center"
                            style={{ left: `${c.left}%`, top: `${c.top}%` }}
                          >
                            <span className="text-5xl md:text-6xl drop-shadow-lg">{p.emoji}</span>
                            <span className="text-[10px] font-display font-bold px-2 rounded-full bg-white/80" style={{ color: correct ? "#06d6a0" : "#ef476f" }}>{p.label}</span>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                    {timeLeft <= 3 && (
                      <div className="absolute inset-0 grid place-items-center text-6xl font-display font-bold text-white text-outline pointer-events-none">{timeLeft}</div>
                    )}
                  </div>
                  <p className="text-center text-sm text-muted-foreground mt-3">Tap only {product.audienceLabel.toLowerCase()} for {product.emoji}. Chain 3+ for a combo bonus!</p>
                </div>
              </motion.div>
            )}

            {step === "reward" && !outOfHearts && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md w-full text-center">
                <motion.div className="text-8xl" initial={{ rotate: 0 }} animate={{ rotate: [-8, 8, -6, 6, 0] }} transition={{ duration: 0.8 }}>🎯</motion.div>
                <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">Campaign Complete!</h2>
                <div className="chunky-card p-6 mt-6 space-y-2">
                  <Row emoji="🪙" label="Coins earned" value={`+${score * 3}`} />
                  <Row emoji="⭐" label="Stars" value={`+${score >= 25 ? 3 : score >= 15 ? 2 : 1}`} />
                  <Row emoji="⚡" label="XP" value={`+${xpAmount}`} />
                  <Row emoji="🏅" label="Badge" value="Marketer" />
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
      <motion.span className="font-display font-bold text-lg" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: "spring" }} style={{ color: "var(--coral)" }}>
        {value}
      </motion.span>
    </div>
  );
}
