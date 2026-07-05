import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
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

export const Route = createFileRoute("/mission/market-day")({
  head: () => ({
    meta: [
      { title: "Market Day — FINNOVA" },
      { name: "description", content: "Shop smart with a tight budget and stock the market stall." },
    ],
  }),
  component: MarketDayMission,
});

type Good = { id: string; emoji: string; label: string; price: number; essential?: boolean };

const GOODS: Good[] = [
  { id: "bread", emoji: "🍞", label: "Bread", price: 3, essential: true },
  { id: "milk", emoji: "🥛", label: "Milk", price: 2, essential: true },
  { id: "apple", emoji: "🍎", label: "Apples", price: 2, essential: true },
  { id: "cake", emoji: "🍰", label: "Fancy Cake", price: 6 },
  { id: "toy", emoji: "🪅", label: "Piñata", price: 5 },
  { id: "flowers", emoji: "🌷", label: "Flowers", price: 3 },
];

const BUDGET = 10;
const ESSENTIALS = GOODS.filter((g) => g.essential).map((g) => g.id);

type Step = "intro" | "shop" | "reward";

function MarketDayMission() {
  const navigate = useNavigate();
  const { companion, addCoins, addXp, addStars, addBadge, completeMission, recordMissionResult, loseHeart, incrementCombo, resetCombo, comboCount, hearts, isPremium } = useGame();
  const [step, setStep] = useState<Step>("intro");
  const [cart, setCart] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [result, setResult] = useState<{ score: number; xp: number; stars: number } | null>(null);
  const [showXp, setShowXp] = useState(false);
  const [xpAmount, setXpAmount] = useState(0);
  const mission = getMission("market-day")!;

  const spent = useMemo(
    () => cart.reduce((s, id) => s + (GOODS.find((g) => g.id === id)?.price ?? 0), 0),
    [cart],
  );
  const remaining = BUDGET - spent;

  const toggle = (g: Good) => {
    if (cart.includes(g.id)) {
      sfx.pop();
      setCart(cart.filter((c) => c !== g.id));
      resetCombo();
      return;
    }
    if (spent + g.price > BUDGET) {
      sfx.buzz();
      setShake(true);
      setTimeout(() => setShake(false), 400);
      resetCombo();
      if (!isPremium) loseHeart();
      return;
    }
    sfx.coin();
    incrementCombo();
    setCart([...cart, g.id]);
  };

  const finish = () => {
    const gotEssentials = ESSENTIALS.filter((e) => cart.includes(e)).length;
    const overspent = spent > BUDGET;
    const extras = cart.length - gotEssentials;

    const coinsWon = 10 + gotEssentials * 5 + remaining;
    const baseXp = 40 + gotEssentials * 8;
    const comboBonus = comboCount >= 3 ? 2 : 1;
    const totalXp = baseXp * comboBonus;
    const stars = gotEssentials === 3 && !overspent && extras <= 1 ? 3 : gotEssentials >= 2 ? 2 : 1;

    addCoins(coinsWon);
    addXp(baseXp);
    addStars(stars);
    addBadge("Smart Shopper");
    completeMission("market-day");
    recordMissionResult("market-day", { coins: coinsWon, xp: totalXp, stars });
    sfx.chest(); setTimeout(() => sfx.win(), 400);

    setXpAmount(totalXp);
    setShowXp(true);

    confetti({
      particleCount: 220,
      spread: 110,
      origin: { y: 0.4 },
      colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"],
    });

    setResult({ score: coinsWon, xp: totalXp, stars });
    setTimeout(() => {
      setStep("reward");
    }, 1200);
  };

  const outOfHearts = !isPremium && hearts === 0;

  return (
    <main
      className="relative min-h-screen overflow-hidden"
      style={{ background: "linear-gradient(180deg,#c8f0ff 0%,#06d6a0 100%)" }}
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
            <h1 className="font-display font-bold text-xl">Market Day Match</h1>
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
                <div className="text-6xl">🧺</div>
                <h2 className="font-display font-bold text-3xl mt-2">Shop the market!</h2>
                <p className="mt-3 text-muted-foreground">
                  You have <strong>$10</strong>. Grab what your family truly needs — don't blow the
                  budget on shiny extras.
                </p>
                <button
                  onClick={() => setStep("shop")}
                  className="pill-cta pill-cta-hover mt-6"
                >
                  Open the stall →
                </button>
              </motion.div>
            )}

            {step === "shop" && !outOfHearts && (
              <motion.div
                key="shop"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-3xl w-full"
              >
                <motion.div
                  className="chunky-card p-4 md:p-6"
                  animate={shake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="font-display text-xs text-muted-foreground tracking-widest">
                        BUDGET
                      </div>
                      <div className="font-display font-bold text-2xl">
                        ${remaining} <span className="text-sm text-muted-foreground">left of ${BUDGET}</span>
                      </div>
                    </div>
                    <div className="hud-chip">🧺 {cart.length} items</div>
                  </div>

                  <div className="mt-4 h-3 rounded-full bg-secondary overflow-hidden">
                    <motion.div
                      className="h-full"
                      style={{
                        background:
                          spent > BUDGET
                            ? "linear-gradient(90deg,#ef476f,#ef476f)"
                            : "linear-gradient(90deg,#06d6a0,#ffd166)",
                      }}
                      animate={{ width: `${Math.min(100, (spent / BUDGET) * 100)}%` }}
                      transition={{ type: "spring", stiffness: 90 }}
                    />
                  </div>

                  <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
                    {GOODS.map((g) => {
                      const picked = cart.includes(g.id);
                      const wouldOverspend = !picked && spent + g.price > BUDGET;
                      return (
                        <motion.button
                          key={g.id}
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => toggle(g)}
                          className="chunky-card p-4 text-left relative"
                          style={{
                            borderColor: picked ? "var(--mint)" : undefined,
                            opacity: wouldOverspend ? 0.55 : 1,
                          }}
                        >
                          <div className="text-4xl">{g.emoji}</div>
                          <div className="font-display font-bold mt-2">{g.label}</div>
                          <div className="text-sm text-muted-foreground">${g.price}</div>
                          {picked && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute -top-2 -right-2 w-7 h-7 rounded-full grid place-items-center text-white font-display font-bold"
                              style={{ background: "var(--mint)" }}
                            >
                              ✓
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={finish}
                      disabled={cart.length === 0}
                      className="pill-cta pill-cta-hover disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Check out →
                    </button>
                  </div>
                  <p className="text-center text-xs text-muted-foreground mt-3 italic">
                    Hint: bread, milk, and apples are what the family needs most.
                  </p>
                </motion.div>
              </motion.div>
            )}

            {step === "reward" && result && !outOfHearts && (
              <TreasureReward
                title="Well shopped!"
                rows={[
                  { emoji: "🪙", label: "Coins earned", value: `+${result.score}` },
                  { emoji: "⭐", label: "Stars", value: `+${result.stars}` },
                  { emoji: "⚡", label: "XP", value: `+${result.xp}` },
                  { emoji: "🏅", label: "Badge", value: "Smart Shopper" },
                ]}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
