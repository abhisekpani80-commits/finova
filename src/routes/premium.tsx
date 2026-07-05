import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { Sparkles } from "@/components/Sparkles";
import { BottomNav } from "@/components/BottomNav";

export const Route = createFileRoute("/premium")({
  head: () => ({
    meta: [
      { title: "FINNOVA Plus — Unlock Everything" },
      { name: "description", content: "Upgrade to FINNOVA Plus and unlock unlimited learning, hearts, and rewards." },
    ],
  }),
  component: PremiumPage,
});

const FREE_FEATURES = [
  { emoji: "🎮", label: "3 free missions", included: true },
  { emoji: "❤️", label: "5 hearts per day", included: true },
  { emoji: "⭐", label: "Basic badge collection", included: true },
  { emoji: "📊", label: "Basic parent view", included: true },
  { emoji: "🔒", label: "4 bonus missions locked", included: false },
  { emoji: "🔒", label: "Companion accessories", included: false },
  { emoji: "🔒", label: "Unlimited hearts", included: false },
  { emoji: "🔒", label: "2× XP boost always ON", included: false },
  { emoji: "🔒", label: "Daily bonus rewards", included: false },
  { emoji: "🔒", label: "Weekly parent reports", included: false },
  { emoji: "🔒", label: "Exclusive legendary badges", included: false },
  { emoji: "🔒", label: "Priority leaderboard", included: false },
];

const PLUS_FEATURES = [
  { emoji: "🎮", label: "ALL 7 missions unlocked", highlight: true },
  { emoji: "♾️", label: "Unlimited hearts — never stop learning", highlight: true },
  { emoji: "⚡", label: "2× XP every single day", highlight: true },
  { emoji: "🎁", label: "Daily bonus coin rewards", highlight: false },
  { emoji: "🏆", label: "Exclusive legendary badges", highlight: false },
  { emoji: "👑", label: "Gold crown on your profile", highlight: false },
  { emoji: "🧣", label: "Companion hat & accessory unlocks", highlight: false },
  { emoji: "📧", label: "Weekly learning report for parents", highlight: false },
  { emoji: "🚀", label: "Priority rank boosts in leaderboard", highlight: false },
  { emoji: "🌟", label: "Early access to new worlds & missions", highlight: true },
];

const TESTIMONIALS = [
  { name: "Priya's Mom", text: "My daughter cried when her hearts ran out. Got Plus that same night. Best ₹199 I've spent!", avatar: "👩" },
  { name: "Arjun, age 10", text: "I finished ALL 7 missions in one weekend with Plus! Got every badge!", avatar: "👦" },
  { name: "Parent of Meera", text: "The weekly report shows exactly what concepts she's learning. Her teacher was impressed!", avatar: "👩‍💼" },
];

function PremiumPage() {
  const navigate = useNavigate();
  const { isPremium, setPremium, player } = useGame();
  const [showSuccess, setShowSuccess] = useState(false);
  const [plan, setPlan] = useState<"monthly" | "yearly">("monthly");

  const handleUpgrade = () => {
    // Mock payment — in real app, open Stripe/Razorpay
    setPremium(true);
    confetti({
      particleCount: 300,
      spread: 140,
      origin: { y: 0.4 },
      colors: ["#FFD166", "#EF476F", "#06D6A0", "#6c4bf4"],
    });
    setTimeout(() => {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6, x: 0.2 } });
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6, x: 0.8 } });
    }, 400);
    setShowSuccess(true);
  };

  if (showSuccess) {
    return (
      <main className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 pb-24"
        style={{ background: "linear-gradient(180deg,#1b1b3a 0%,#2a1d64 50%,#ef476f 100%)" }}>
        <Sparkles count={60} colors={["#ffd166", "#ef476f", "#06d6a0", "#ffffff"]} />
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 18 }}
          className="chunky-card p-8 max-w-sm w-full text-center"
        >
          <motion.div
            animate={{ rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.3, 1] }}
            transition={{ duration: 1 }}
            className="text-8xl"
          >
            👑
          </motion.div>
          <h1 className="font-display font-bold text-3xl mt-4" style={{ color: "#ffd166" }}>
            You're PLUS now!
          </h1>
          <p className="mt-2 text-muted-foreground font-display">
            Welcome to the top of the adventure, {player?.name || "Explorer"}! 🎉
          </p>
          <div className="mt-6 space-y-2">
            {["All 7 missions unlocked! 🎮", "Hearts are now unlimited! ♾️", "2× XP is ON! ⚡"].map(f => (
              <motion.div
                key={f}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="px-4 py-2.5 rounded-2xl font-display text-sm font-bold text-white text-left"
                style={{ background: "linear-gradient(135deg,#06d6a0,#118ab2)" }}
              >
                ✓ {f}
              </motion.div>
            ))}
          </div>
          <button onClick={() => navigate({ to: "/dashboard" })} className="pill-cta pill-cta-hover mt-6 w-full">
            Go Explore → 🚀
          </button>
        </motion.div>
        <BottomNav />
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-32 relative overflow-hidden"
      style={{ background: "linear-gradient(180deg,#1b1b3a 0%,#2a1d64 40%,#170f36 100%)" }}>
      <Sparkles count={30} colors={["#ffd166", "#6c4bf4", "#ef476f"]} />

      {/* Glowing orbs */}
      <motion.div className="absolute top-[10%] left-[-10%] w-80 h-80 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(108,75,244,0.25)" }}
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity }} />
      <motion.div className="absolute top-[20%] right-[-10%] w-72 h-72 rounded-full blur-3xl pointer-events-none"
        style={{ background: "rgba(239,71,111,0.2)" }}
        animate={{ x: [0, -25, 0], y: [0, 15, 0] }}
        transition={{ duration: 10, repeat: Infinity }} />

      <div className="relative z-10 max-w-lg mx-auto px-4 pt-6">
        {/* Back button */}
        <button onClick={() => navigate({ to: "/dashboard" })} className="text-white/70 font-display text-sm mb-4 flex items-center gap-1">
          ← Back to adventure
        </button>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-7xl mb-4"
          >
            👑
          </motion.div>
          <h1 className="font-display font-bold text-4xl text-white">
            FINNOVA <span style={{ color: "#ffd166" }}>Plus</span>
          </h1>
          <p className="mt-2 text-white/70 font-display text-lg">
            Your child's full financial adventure — unlocked.
          </p>

          {/* FOMO banner */}
          <motion.div
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="mt-4 px-4 py-2.5 rounded-2xl inline-block font-display text-sm font-bold"
            style={{ background: "linear-gradient(135deg,#ef476f,#ffd166)", color: "white" }}
          >
            🔥 4 missions locked · Unlimited fun waiting inside
          </motion.div>
        </motion.div>

        {/* Plan toggle */}
        <div className="flex gap-2 p-1.5 rounded-2xl mb-6 mx-auto max-w-xs" style={{ background: "rgba(255,255,255,0.08)" }}>
          {(["monthly", "yearly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlan(p)}
              className="flex-1 py-2 rounded-xl font-display font-bold text-sm transition-all"
              style={{
                background: plan === p ? "white" : "transparent",
                color: plan === p ? "#1b1b3a" : "rgba(255,255,255,0.6)",
              }}
            >
              {p === "monthly" ? "Monthly" : "Yearly"}
              {p === "yearly" && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                  style={{ background: "#06d6a0", color: "white" }}>
                  -40%
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Price card */}
        <motion.div
          layout
          className="chunky-card p-6 mb-6 text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg,#2a1d64,#3a0f5c)" }}
        >
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
            style={{ background: "linear-gradient(90deg,#ffd166,#ef476f,#6c4bf4)" }} />

          <AnimatePresence mode="wait">
            <motion.div key={plan} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="font-display text-xs tracking-widest text-white/60 mb-2">
                {plan === "yearly" ? "BILLED ANNUALLY" : "BILLED MONTHLY"}
              </div>
              <div className="flex items-baseline justify-center gap-2">
                <span className="font-display font-bold text-6xl text-white">
                  ₹{plan === "monthly" ? "199" : "119"}
                </span>
                <span className="font-display text-white/60">/month</span>
              </div>
              {plan === "yearly" && (
                <div className="mt-2 font-display text-sm text-white/70">
                  <span className="line-through opacity-50">₹2,388</span>
                  {" "}
                  <span style={{ color: "#06d6a0" }} className="font-bold">₹1,428/year — Save ₹960!</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <motion.button
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleUpgrade}
            className="mt-6 w-full py-4 rounded-2xl font-display font-bold text-xl text-white"
            style={{
              background: "linear-gradient(135deg,#ffd166,#ef476f)",
              boxShadow: "0 8px 0 rgba(0,0,0,0.3), 0 16px 40px rgba(239,71,111,0.5)",
            }}
          >
            🚀 Unlock Everything Now
          </motion.button>
          <p className="mt-3 text-xs text-white/40 font-display">
            Cancel anytime · No questions asked · Instant access
          </p>
        </motion.div>

        {/* What they're missing — FOMO section */}
        <div className="mb-6">
          <h2 className="font-display font-bold text-white text-xl mb-1">
            ⚠️ What's locked right now
          </h2>
          <p className="font-display text-sm text-white/60 mb-4">
            Every day without Plus = missions your child CAN'T play.
          </p>
          <div className="space-y-2">
            {[
              { emoji: "🪙", label: "Coin Flip Challenge", sub: "Probability & smart risk — a life skill", locked: true },
              { emoji: "🫙", label: "The Savings Jar", sub: "Goal-based saving — the habit of champions", locked: true },
              { emoji: "🤝", label: "Trade or Keep?", sub: "Value & bartering — real-world negotiation", locked: true },
              { emoji: "💥", label: "Budget Blaster", sub: "Speed budgeting — the 50/30/20 rule", locked: true },
              { emoji: "♾️", label: "Unlimited Hearts", sub: "Never stop mid-lesson again", locked: true },
              { emoji: "⚡", label: "2× XP Forever", sub: "Level up twice as fast, every single day", locked: true },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <span className="text-2xl" style={{ filter: "grayscale(0.4) opacity(0.7)" }}>{item.emoji}</span>
                <div className="flex-1">
                  <div className="font-display font-bold text-white text-sm">{item.label}</div>
                  <div className="font-display text-xs text-white/50">{item.sub}</div>
                </div>
                <span className="text-lg">🔒</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Comparison table */}
        <div className="chunky-card p-5 mb-6" style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}>
          <h2 className="font-display font-bold text-white text-lg mb-4">Free vs Plus</h2>
          <div className="space-y-2">
            {FREE_FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-lg">{f.included ? "✅" : "🔒"}</span>
                <span
                  className="font-display text-sm flex-1"
                  style={{ color: f.included ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.35)" }}
                >
                  {f.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Plus features highlight */}
        <div className="mb-6 px-4 py-5 rounded-3xl" style={{ background: "linear-gradient(135deg,rgba(108,75,244,0.3),rgba(239,71,111,0.2))", border: "2px solid rgba(255,209,102,0.3)" }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">👑</span>
            <h2 className="font-display font-bold text-white text-lg">Plus gives you ALL of this:</h2>
          </div>
          <div className="space-y-2.5">
            {PLUS_FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-3"
              >
                <span className="text-xl">{f.emoji}</span>
                <span
                  className="font-display text-sm font-bold"
                  style={{ color: f.highlight ? "#ffd166" : "rgba(255,255,255,0.8)" }}
                >
                  {f.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <h2 className="font-display font-bold text-white text-xl mb-4">💬 Parents & kids love it</h2>
        <div className="space-y-3 mb-8">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="px-4 py-4 rounded-2xl"
              style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{t.avatar}</span>
                <span className="font-display font-bold text-white text-sm">{t.name}</span>
                <span className="text-xs ml-auto">⭐⭐⭐⭐⭐</span>
              </div>
              <p className="font-display text-sm text-white/70 italic">"{t.text}"</p>
            </motion.div>
          ))}
        </div>

        {/* Final CTA */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="text-center mb-6"
        >
          <motion.button
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleUpgrade}
            className="w-full py-5 rounded-3xl font-display font-bold text-xl text-white"
            style={{
              background: "linear-gradient(135deg,#ffd166,#ef476f,#6c4bf4)",
              boxShadow: "0 10px 0 rgba(0,0,0,0.25), 0 20px 60px rgba(239,71,111,0.4)",
            }}
          >
            👑 Start FINNOVA Plus — ₹{plan === "monthly" ? "199" : "119"}/mo
          </motion.button>
          <p className="mt-3 text-xs text-white/40 font-display">
            🔒 Secure checkout · Cancel anytime · 7-day free trial
          </p>
        </motion.div>

        {isPremium && (
          <div className="text-center py-3 rounded-2xl font-display text-sm font-bold text-white mb-4"
            style={{ background: "linear-gradient(135deg,#06d6a0,#118ab2)" }}>
            ✓ You're already a Plus member! 👑
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}
