import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";

const NAV = [
  { to: "/dashboard", label: "Home", emoji: "🏠" },
  { to: "/missions", label: "Quests", emoji: "🗺️" },
  { to: "/arcade", label: "Play", emoji: "🎮" },
  { to: "/shop", label: "Shop", emoji: "🛍️" },
  { to: "/leaderboard", label: "Ranks", emoji: "🏆" },
  { to: "/profile", label: "You", emoji: "⭐" },
];

export function BottomNav() {
  const { location } = useRouterState();
  const current = location.pathname;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 safe-area-bottom"
      style={{
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(20px)",
        borderTop: "2px solid rgba(0,0,0,0.06)",
        boxShadow: "0 -8px 32px rgba(0,0,0,0.08)",
      }}
    >
      <div className="flex items-center justify-around px-2 py-2 max-w-lg mx-auto">
        {NAV.map((item) => {
          const active = current.startsWith(item.to) || (item.to === "/dashboard" && current === "/dashboard");
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-2xl transition-all relative"
              style={{ minWidth: 56 }}
            >
              <motion.div
                animate={active ? { scale: 1.15 } : { scale: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="text-2xl"
              >
                {item.emoji}
              </motion.div>
              <span
                className="text-[10px] font-display font-bold tracking-wide"
                style={{ color: active ? "#ef476f" : "#94a3b8" }}
              >
                {item.label}
              </span>
              {active && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                  style={{ background: "#ef476f" }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
