import { motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";

export type RewardRow = { emoji: string; label: string; value: string };

export function TreasureReward({
  title = "Mission Complete!",
  rows,
  ctaLabel = "Continue Adventure →",
  to = "/dashboard",
}: {
  title?: string;
  rows: RewardRow[];
  ctaLabel?: string;
  to?: string;
}) {
  const navigate = useNavigate();
  return (
    <motion.div
      key="reward"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md w-full text-center mx-auto"
    >
      <motion.div
        className="text-8xl inline-block"
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.2, 1], rotate: [-8, 8, -6, 6, 0] }}
        transition={{ duration: 1 }}
      >
        🎁
      </motion.div>
      <motion.div
        aria-hidden
        className="mx-auto -mt-24 h-40 w-40 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,209,102,0.7) 0%, rgba(255,209,102,0) 70%)" }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 1, 0.6], scale: [0, 1.4, 1] }}
        transition={{ duration: 1, delay: 0.2 }}
      />
      <h2 className="font-display font-bold text-4xl mt-3 text-outline text-white">{title}</h2>
      <div className="chunky-card p-6 mt-6 space-y-2">
        {rows.map((r, i) => (
          <div key={r.label} className="flex items-center justify-between">
            <span className="font-display flex items-center gap-2">
              <span className="text-2xl">{r.emoji}</span>
              {r.label}
            </span>
            <motion.span
              className="font-display font-bold text-lg"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 + i * 0.1, type: "spring" }}
              style={{ color: "var(--coral)" }}
            >
              {r.value}
            </motion.span>
          </div>
        ))}
      </div>
      <button
        onClick={() => navigate({ to })}
        className="pill-cta pill-cta-hover mt-6"
      >
        {ctaLabel}
      </button>
    </motion.div>
  );
}
