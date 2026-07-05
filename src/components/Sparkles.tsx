import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

type Props = { count?: number; className?: string; colors?: string[] };

export function Sparkles({ count = 20, className = "", colors = ["#FFD166", "#EF476F", "#06D6A0", "#118AB2", "#ffffff"] }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 6 + Math.random() * 12,
        delay: Math.random() * 3,
        duration: 3 + Math.random() * 4,
        color: colors[i % colors.length],
      })),
    [count, colors, mounted],
  );
  if (!mounted) return null;
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((s) => (
        <motion.div
          key={s.i}
          className="absolute rounded-full"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            background: s.color,
            boxShadow: `0 0 ${s.size * 1.5}px ${s.color}`,
          }}
          animate={{ opacity: [0, 1, 0], scale: [0.4, 1.1, 0.4], y: [0, -30, 0] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

export function FloatingCoins({ count = 8 }: { count?: number }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        i,
        left: Math.random() * 100,
        delay: Math.random() * 4,
        duration: 6 + Math.random() * 4,
        size: 20 + Math.random() * 20,
      })),
    [count, mounted],
  );
  if (!mounted) return null;
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((c) => (
        <motion.div
          key={c.i}
          className="absolute rounded-full grid place-items-center font-display font-bold text-amber-900"
          style={{
            left: `${c.left}%`,
            bottom: -40,
            width: c.size,
            height: c.size,
            background: "radial-gradient(circle at 30% 30%, #ffe58a, #f4b400)",
            boxShadow: "inset 0 -3px 0 #b8860b, 0 4px 12px rgba(212,145,0,0.4)",
            fontSize: c.size * 0.5,
          }}
          animate={{ y: ["0vh", "-110vh"], rotate: [0, 360] }}
          transition={{ duration: c.duration, delay: c.delay, repeat: Infinity, ease: "linear" }}
        >
          $
        </motion.div>
      ))}
    </div>
  );
}
