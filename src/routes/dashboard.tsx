import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { MISSIONS } from "@/lib/missions";
import { getCompanion, getWorld, CHECKPOINTS } from "@/lib/game-data";
import { Companion } from "@/components/Companion";
import { HUD } from "@/components/HUD";
import { Sparkles, FloatingCoins } from "@/components/Sparkles";
import { BottomNav } from "@/components/BottomNav";
import { DailyChallenge } from "@/components/DailyChallenge";
import { StreakCalendar } from "@/components/StreakCalendar";
import { LevelUpModal } from "@/components/LevelUpModal";
import { HeartsBar } from "@/components/HeartsBar";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Adventure Home — FINNOVA" },
      { name: "description", content: "Continue your adventure, unlock new worlds, and grow your treasure." },
    ],
  }),
  component: Dashboard,
});function Dashboard() {
  const navigate = useNavigate();
  const { player, world, companion, badges, missionsCompleted, xp, level, streak, coins, stars, isPremium, checkAndResetDaily, recordLogin, claimDailyBonus, lastBonusClaim, parentVerified, verifyParent } = useGame();
  const w = getWorld(world);
  const c = getCompanion(companion?.id);
  const [showBonus, setShowBonus] = useState(false);
  const todayStr = new Date().toISOString().split("T")[0];
  const xpPct = xp % 100;

  // Parent permission modal state
  const [showParentModal, setShowParentModal] = useState(false);
  const [parentEmail, setParentEmail] = useState("");
  const [parentPass, setParentPass] = useState("");
  const [parentError, setParentError] = useState("");

  useEffect(() => {
    checkAndResetDaily();
    recordLogin();
    if (lastBonusClaim !== todayStr) {
      setShowBonus(true);
    }
  }, []);

  const claimBonus = () => {
    claimDailyBonus();
    setShowBonus(false);
  };

  const handleParentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parentEmail || !parentEmail.includes("@") || parentPass.length < 4) {
      setParentError("Please enter a valid email and a password (at least 4 characters).");
      return;
    }
    setParentError("");
    verifyParent(parentEmail);
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.6 },
      colors: ["#06D6A0", "#118AB2", "#FFD166"],
    });
    setShowParentModal(false);
  };

  // Find next unlocked mission to navigate to
  const nextMission = MISSIONS.find(m => !missionsCompleted.includes(m.slug) && !m.isPremium);
  const continueRoute = nextMission ? `/mission/${nextMission.slug}` : "/missions";

  const isFirstQuestCompleted = missionsCompleted.includes(MISSIONS[0].slug);
  const parentRequired = isFirstQuestCompleted && !parentVerified;

  return (
    <main className="min-h-screen pb-24" style={{ background: "linear-gradient(180deg,#e8f6ff 0%,#fff8ec 100%)" }}>
      <LevelUpModal />

      {/* Daily Login Bonus Modal */}
      <AnimatePresence>
        {showBonus && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}>
            <motion.div
              initial={{ scale: 0.5, rotate: -8 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="chunky-card p-8 max-w-xs w-full text-center"
            >
              <motion.div animate={{ rotate: [0, 10, -10, 6, 0], scale: [1, 1.2, 1] }} transition={{ duration: 0.9 }} className="text-7xl">
                🎁
              </motion.div>
              <h2 className="font-display text-2xl mt-4">Daily Login Bonus!</h2>
              <p className="text-muted-foreground text-sm mt-2">You showed up today — here's your reward!</p>
              <div className="mt-4 flex items-center justify-center gap-2 text-xl font-display font-bold" style={{ color: "#ffd166" }}>
                🪙 +{15 + Math.floor(streak / 3) * 5} coins!
              </div>
              <div className="text-xs text-muted-foreground mt-1">Streak bonus: {streak} days 🔥</div>
              <button onClick={claimBonus} className="pill-cta pill-cta-hover mt-5 w-full">Claim! 🙌</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Parent Permission Modal */}
      <AnimatePresence>
        {showParentModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)" }}>
            <motion.div
              initial={{ scale: 0.5, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
              className="chunky-card p-6 max-w-sm w-full text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-6xl mb-3">🛑</div>
              <h2 className="font-display font-bold text-2xl">Parent Permission Required</h2>
              <p className="text-muted-foreground text-sm mt-2">
                Great job completing the first quest! Ask your parent/grown-up to approve the passport to unlock Level 2 and the next challenges.
              </p>
              
              <form onSubmit={handleParentSubmit} className="mt-5 space-y-3 text-left">
                <div>
                  <label className="block text-xs font-display font-bold text-muted-foreground mb-1">
                    PARENT EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="grownup@example.com"
                    className="w-full p-3 rounded-2xl border-2 border-slate-200 outline-none focus:border-coral transition font-display text-sm text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-display font-bold text-muted-foreground mb-1">
                    CREATE SECRET PASSWORD
                  </label>
                  <input
                    type="password"
                    required
                    value={parentPass}
                    onChange={(e) => setParentPass(e.target.value)}
                    placeholder="At least 4 characters"
                    className="w-full p-3 rounded-2xl border-2 border-slate-200 outline-none focus:border-coral transition font-display text-sm text-slate-800"
                  />
                </div>
                {parentError && (
                  <p className="text-xs font-bold text-rose-500 font-display">{parentError}</p>
                )}
                <button type="submit" className="w-full pill-cta pill-cta-hover py-3 text-base">
                  Unlock Level 2! 🔑
                </button>
              </form>
              <button onClick={() => setShowParentModal(false)} className="mt-3 text-xs font-display underline text-muted-foreground">
                Maybe later
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top bar — Duolingo-style */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-white/80 border-b border-black/5">
        <div className="max-w-lg mx-auto px-3 py-2.5">
          {/* Row 1: avatar + streak flame + coins + hearts */}
          <div className="flex items-center justify-between gap-2">
            <Link to="/profile" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full grid place-items-center border-2 border-white shadow-md" style={{ background: w.gradient }}>
                <span className="text-base">{w.emoji}</span>
              </div>
              <div>
                <div className="font-display font-bold text-sm leading-tight">{player?.name || "Explorer"} {isPremium && "👑"}</div>
                <div className="text-[9px] text-muted-foreground font-display">Lv {level} · {w.name}</div>
              </div>
            </Link>
            <div className="flex items-center gap-1.5">
              {/* Streak flame */}
              <motion.div
                className="streak-flame text-sm px-2 py-1 rounded-full"
                style={{ background: "linear-gradient(135deg,#ffd166,#ef476f)", color: "white" }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                title={`${streak}-day streak`}
              >
                🔥 {streak}
              </motion.div>
              <div className="hud-chip text-sm">🪙 {coins}</div>
              <HeartsBar showUpgrade={false} />
            </div>
          </div>

          {/* Row 2: full-width XP bar with level badge */}
          <div className="mt-2 flex items-center gap-2">
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="crown-badge flex-shrink-0 text-[11px]"
              title="Level"
            >
              {level}
            </motion.div>
            <div className="relative h-3 flex-1 rounded-full bg-gray-200 overflow-hidden border border-black/5">
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: "linear-gradient(90deg,#06d6a0,#118ab2)" }}
                initial={{ width: 0 }}
                animate={{ width: `${xpPct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              >
                {/* Shimmer */}
                <motion.div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)" }}
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
              </motion.div>
            </div>
            <span className="text-[10px] font-display font-bold text-muted-foreground flex-shrink-0">{xpPct}%</span>
          </div>
        </div>
      </header>

      {/* Hero world banner */}
      <section className="relative overflow-hidden" style={{ height: 200 }}>
        <img src={w.img} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(0,0,0,0.1) 0%,rgba(255,255,255,0.85) 100%)" }} />
        <Sparkles count={12} />
        <FloatingCoins count={4} />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div>
            <div className="font-display text-xs text-white/80 tracking-widest">CURRENT WORLD</div>
            <h1 className="font-display font-bold text-2xl text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
              {w.name}
            </h1>
          </div>
          {companion?.id && (
            <div className="relative">
              <Companion id={companion.id} size={100} />
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="absolute -top-3 -left-4 chunky-card px-2 py-1"
              >
                <span className="font-display text-xs font-bold">{companion.name} 👋</span>
              </motion.div>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-lg mx-auto px-3 py-4 space-y-4">

        {/* Continue button */}
        <motion.button
          whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
          onClick={() => {
            if (parentRequired) {
              setShowParentModal(true);
            } else {
              navigate({ to: continueRoute as any });
            }
          }}
          className="w-full pill-cta pill-cta-hover animate-pulse-glow text-lg"
        >
          {parentRequired ? "🛑 Unlock Level 2 (Parent Approval)!" : nextMission ? `Continue — ${nextMission.emoji} ${nextMission.name}` : "🏆 All missions done!"} →
        </motion.button>

        {/* Daily challenge */}
        <DailyChallenge />

        {/* Streak calendar */}
        <div className="chunky-card p-4">
          <StreakCalendar />
        </div>

        {/* MISSION PATH — Duolingo-style winding quest tree */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-xl">🗺️ Your Quest Path</h2>
            <span className="text-xs text-muted-foreground font-display bg-white px-3 py-1 rounded-full border-2 border-black/5">
              {missionsCompleted.length}/{MISSIONS.length} done
            </span>
          </div>

          <div className="relative py-4">
            {/* Winding path nodes — zigzag left/right */}
            <div className="space-y-6">
              {MISSIONS.map((m, i) => {
                const done = missionsCompleted.includes(m.slug);
                const isFirst = i === 0;
                const unlocked = m.isPremium
                  ? isPremium
                  : isFirst || (missionsCompleted.includes(MISSIONS[i - 1]?.slug ?? "") && !parentRequired);
                const isCurrent = !done && unlocked;
                const isLocked = !unlocked;
                const offset = [0, 35, 60, 35, 0, -35, -60, -35, 0, 35, 60, 35, 0, -35, -60, -35][i] ?? 0; // winding curve
                const nodeParentRequired = !isFirst && !parentVerified;

                return (
                  <motion.div
                    key={m.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05, type: "spring", stiffness: 200 }}
                    className="relative flex flex-col items-center"
                    style={{ transform: `translateX(${offset}px)` }}
                  >
                    {/* START banner for current */}
                    {isCurrent && (
                      <motion.div
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="mb-1 px-3 py-1 rounded-xl font-display font-bold text-xs text-white"
                        style={{ background: "linear-gradient(135deg,#ef476f,#ffd166)" }}
                      >
                        ⭐ START
                      </motion.div>
                    )}

                    <motion.button
                      whileHover={unlocked && !nodeParentRequired ? { scale: 1.1, y: -2 } : {}}
                      whileTap={unlocked && !nodeParentRequired ? { scale: 0.92 } : {}}
                      onClick={() => {
                        if (nodeParentRequired && !isFirst) { setShowParentModal(true); return; }
                        if (!unlocked) { if (m.isPremium) navigate({ to: "/premium" }); return; }
                        navigate({ to: `/mission/${m.slug}` as any });
                      }}
                      className="lesson-node relative"
                      style={{
                        background: done
                          ? `linear-gradient(180deg, ${m.accent}, ${m.accent}cc)`
                          : isCurrent
                          ? "linear-gradient(180deg, #ffd166, #ef476f)"
                          : "#e2e8f0",
                        borderBottomColor: done
                          ? m.accent
                          : isCurrent
                          ? "#c2185b"
                          : "#94a3b8",
                        boxShadow: isCurrent ? "0 0 24px 6px rgba(239,71,111,0.4)" : undefined,
                        opacity: isLocked && !m.isPremium ? 0.55 : 1,
                        color: isLocked ? "#94a3b8" : "white",
                      }}
                    >
                      {/* Pulsing ring on current */}
                      {isCurrent && (
                        <motion.div
                          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                          transition={{ duration: 1.8, repeat: Infinity }}
                          className="absolute inset-0 rounded-full"
                          style={{ background: "rgba(239,71,111,0.3)" }}
                        />
                      )}

                      <span className="relative z-10 text-3xl">
                        {nodeParentRequired && !isFirst ? "🔒" : isLocked ? (m.isPremium ? "👑" : "🔒") : done ? "⭐" : m.emoji}
                      </span>

                      {/* Done checkmark */}
                      {done && (
                        <motion.div
                          initial={{ scale: 0 }} animate={{ scale: 1 }}
                          className="absolute -bottom-2 -right-2 w-7 h-7 rounded-full grid place-items-center text-sm font-bold text-white border-2 border-white"
                          style={{ background: "#06d6a0" }}
                        >
                          ✓
                        </motion.div>
                      )}
                    </motion.button>

                    {/* Mission label below node */}
                    <div className="mt-2 text-center max-w-[140px]">
                      <div className="font-display font-bold text-[11px] leading-tight">{m.name}</div>
                      <div className="text-[9px] text-muted-foreground font-display">{m.duration} · {m.concept.split("·")[0].trim()}</div>
                    </div>

                    {/* Unlock CTA below locked premium */}
                    {isLocked && m.isPremium && (
                      <button
                        onClick={() => navigate({ to: "/premium" })}
                        className="mt-1 px-3 py-1 rounded-full font-display font-bold text-[10px] text-white"
                        style={{ background: "linear-gradient(135deg,#6c4bf4,#ef476f)" }}
                      >
                        👑 Plus
                      </button>
                    )}
                    {nodeParentRequired && !isFirst && (
                      <button
                        onClick={() => setShowParentModal(true)}
                        className="mt-1 px-3 py-1 rounded-full font-display font-bold text-[10px] text-white bg-slate-400"
                      >
                        🛑 Parent
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Trophy at the end */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 1, type: "spring", stiffness: 200 }}
              className="flex flex-col items-center mt-6"
            >
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [-5, 5, -5] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-6xl"
              >
                🏆
              </motion.div>
              <div className="font-display font-bold text-sm mt-1 text-center">
                {missionsCompleted.length === MISSIONS.length ? "All quests complete!" : "Final reward"}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="chunky-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-lg">🏆 This Week</h2>
            <Link to="/leaderboard" className="text-xs font-display underline text-muted-foreground">View all</Link>
          </div>
          <ol className="space-y-2">
            {[
              { name: "Zoe 🦊", xp: 420, rank: 1 },
              { name: player?.name || "You", xp: xp, rank: 2, isMe: true },
              { name: "Miguel 🐉", xp: 310, rank: 3 },
              { name: "Ada 🦉", xp: 240, rank: 4 },
            ].sort((a, b) => b.xp - a.xp).map((f, i) => (
              <motion.li
                key={f.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-3 p-2.5 rounded-2xl"
                style={{
                  background: (f as any).isMe ? "linear-gradient(135deg,rgba(255,209,102,0.15),rgba(239,71,111,0.1))" : "white",
                  border: (f as any).isMe ? "2px solid #ffd16655" : "2px solid rgba(0,0,0,0.05)",
                }}
              >
                <span className="font-display font-bold text-base w-7 text-center">
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`}
                </span>
                <span className="font-display flex-1 text-sm font-bold">{f.name}{(f as any).isMe ? " 👈" : ""}</span>
                <span className="hud-chip text-xs">⚡ {f.xp}</span>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Badges */}
        <div className="chunky-card p-4">
          <h2 className="font-display font-bold text-lg mb-3">🏅 Badge Collection</h2>
          {badges.length === 0 ? (
            <div className="text-sm text-muted-foreground font-display text-center py-4">
              Complete your first mission to earn badges! 🎯
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <motion.div key={b} initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="px-3 py-2 rounded-full font-display text-xs font-bold flex items-center gap-1.5 text-white"
                  style={{ background: "linear-gradient(135deg,#ffd166,#ef476f)" }}>
                  🏅 {b}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Premium upsell if not premium */}
        {!isPremium && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-5 text-white relative overflow-hidden"
            style={{ background: "linear-gradient(135deg,#1b1b3a,#2a1d64,#6c4bf4)" }}
          >
            <div className="absolute top-0 right-0 bottom-0 left-0 opacity-20">
              <Sparkles count={10} colors={["#ffd166", "#ffffff"]} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">👑</span>
                <span className="font-display font-bold text-lg">FINNOVA Plus</span>
              </div>
              <p className="text-sm text-white/80 font-display mb-3">
                4 locked missions · Unlimited hearts · 2× XP · Just ₹199/month
              </p>
              <Link to="/premium" className="inline-block px-5 py-2.5 rounded-2xl font-display font-bold text-sm"
                style={{ background: "linear-gradient(135deg,#ffd166,#ef476f)", color: "white" }}>
                Unlock everything →
              </Link>
            </div>
          </motion.div>
        )}
        </div>

      <BottomNav />
    </main>
  );
}
