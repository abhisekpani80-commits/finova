import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { useGame } from "@/lib/game-store";
import { BottomNav } from "@/components/BottomNav";
import { Sparkles } from "@/components/Sparkles";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — FINNOVA" },
      { name: "description", content: "See how you rank against other FINNOVA explorers this week." },
    ],
  }),
  component: Leaderboard,
});

type Tab = "week" | "all" | "friends";

const FRIENDS_WEEK = [
  { name: "Zoe 🦊", xp: 420, avatar: "🦊" },
  { name: "Miguel 🐉", xp: 310, avatar: "🐉" },
  { name: "Ada 🦉", xp: 240, avatar: "🦉" },
  { name: "Kai 🤖", xp: 180, avatar: "🤖" },
  { name: "Lina 🐼", xp: 120, avatar: "🐼" },
];

const FRIENDS_ALL = [
  { name: "Ada 🦉", xp: 3120, avatar: "🦉" },
  { name: "Zoe 🦊", xp: 2840, avatar: "🦊" },
  { name: "Miguel 🐉", xp: 2310, avatar: "🐉" },
  { name: "Kai 🤖", xp: 1980, avatar: "🤖" },
  { name: "Lina 🐼", xp: 1420, avatar: "🐼" },
];

function Leaderboard() {
  const { player, xp, streak } = useGame();
  const [tab, setTab] = useState<Tab>("week");

  const friends = tab === "all" ? FRIENDS_ALL : FRIENDS_WEEK;
  const me = { name: player?.name || "You", xp, avatar: "⭐", isMe: true };
  const rows = [...friends, me].sort((a, b) => b.xp - a.xp);

  const medal = (i: number) => (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`);

  return (
    <main className="min-h-screen pb-24" style={{ background: "linear-gradient(180deg,#fff8ec 0%,#e8f6ff 100%)" }}>
      <Sparkles count={12} />
      <header className="sticky top-0 z-20 backdrop-blur-md bg-white/80 border-b border-black/5">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">RANKS</div>
            <h1 className="font-display font-bold text-xl">🏆 Leaderboard</h1>
          </div>
          <div className="hud-chip text-sm">🔥 {streak}</div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-4">
        {/* Tabs */}
        <div className="flex gap-2 p-1.5 rounded-2xl mb-5" style={{ background: "rgba(0,0,0,0.05)" }}>
          {([
            ["week", "This Week"],
            ["all", "All Time"],
            ["friends", "Friends"],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-2 rounded-xl font-display font-bold text-sm transition-all"
              style={{
                background: tab === key ? "white" : "transparent",
                color: tab === key ? "#ef476f" : "#94a3b8",
                boxShadow: tab === key ? "0 4px 12px rgba(0,0,0,0.08)" : "none",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Podium for top 3 */}
        <div className="grid grid-cols-3 gap-2 mb-5 items-end">
          {[1, 0, 2].map((podiumIdx) => {
            const r = rows[podiumIdx];
            if (!r) return <div key={podiumIdx} />;
            const heights = ["h-24", "h-32", "h-20"];
            const colors = ["#94a3b8", "#ffd166", "#cd7f32"];
            return (
              <motion.div
                key={podiumIdx}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: podiumIdx * 0.1, type: "spring", stiffness: 200 }}
                className="flex flex-col items-center"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: podiumIdx * 0.2 }}
                  className="text-4xl mb-1"
                >
                  {r.avatar}
                </motion.div>
                <div className={`font-display font-bold text-xs truncate max-w-full text-center ${(r as any).isMe ? "text-coral" : ""}`}>
                  {(r as any).isMe ? "You" : r.name.split(" ")[0]}
                </div>
                <div className="text-[10px] font-display text-muted-foreground">⚡ {r.xp}</div>
                <div
                  className={`w-full ${heights[podiumIdx]} rounded-t-2xl mt-1 grid place-items-center font-display font-bold text-white`}
                  style={{ background: `linear-gradient(180deg,${colors[podiumIdx]},${colors[podiumIdx]}cc)`, boxShadow: `0 6px 0 ${colors[podiumIdx]}88` }}
                >
                  <span className="text-3xl">{medal(podiumIdx)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Full list */}
        <div className="chunky-card p-3 space-y-2">
          {rows.map((f, i) => (
            <motion.div
              key={f.name + i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-2.5 rounded-2xl"
              style={{
                background: (f as any).isMe ? "linear-gradient(135deg,rgba(255,209,102,0.2),rgba(239,71,111,0.12))" : "white",
                border: (f as any).isMe ? "2px solid #ffd16666" : "2px solid rgba(0,0,0,0.04)",
              }}
            >
              <span className="font-display font-bold text-base w-7 text-center">{medal(i)}</span>
              <span className="text-2xl">{f.avatar}</span>
              <span className="font-display flex-1 text-sm font-bold">
                {f.name}{(f as any).isMe ? " 👈" : ""}
              </span>
              <span className="hud-chip text-xs">⚡ {f.xp}</span>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground font-display mt-4">
          Keep playing missions to climb the ranks! 🚀
        </p>
      </div>

      <BottomNav />
    </main>
  );
}
