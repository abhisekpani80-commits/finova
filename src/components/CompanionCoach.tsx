import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { useGame } from "@/lib/game-store";
import { getCompanion } from "@/lib/game-data";

type Props = {
  /** Ordered coaching lines to cycle through */
  lines: string[];
  /** Reset the cycle when this key changes (e.g. mission step) */
  cycleKey?: string;
  /** ms between lines */
  interval?: number;
  side?: "left" | "right";
  size?: number;
};

/**
 * Floating companion mascot with a rotating speech bubble.
 * Sits in a corner of the mission and coaches the child.
 */
export function CompanionCoach({ lines, cycleKey, interval = 4200, side = "left", size = 84 }: Props) {
  const companion = useGame((s) => s.companion);
  const c = getCompanion(companion?.id);
  const name = companion?.name ?? c.name.split(" ")[0];
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setIdx(0);
    setVisible(true);
  }, [cycleKey]);

  useEffect(() => {
    if (!lines.length || lines.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % lines.length), interval);
    return () => clearInterval(t);
  }, [lines, interval]);

  if (!lines.length || !visible) {
    if (!visible) {
      return (
        <button
          onClick={() => setVisible(true)}
          className={`fixed bottom-4 ${side === "left" ? "left-4" : "right-4"} z-40 w-12 h-12 rounded-full grid place-items-center chunky-card`}
          aria-label="Show coach"
        >
          <img src={c.img} alt="" className="w-8 h-8 object-contain" />
        </button>
      );
    }
    return null;
  }

  const line = lines[idx];

  return (
    <div
      className={`fixed bottom-4 z-40 pointer-events-none ${side === "left" ? "left-3 md:left-6" : "right-3 md:right-6"}`}
    >
      <div className={`flex items-end gap-2 ${side === "right" ? "flex-row-reverse" : ""}`}>
        <motion.div
          className="pointer-events-auto relative"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <button
            onClick={() => setVisible(false)}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white/90 border border-black/10 grid place-items-center text-[10px] font-display font-bold z-10"
            aria-label="Hide coach"
          >
            ×
          </button>
          <img
            src={c.img}
            alt=""
            style={{ width: size, height: size, filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.25))" }}
            className="object-contain"
          />
        </motion.div>
        <AnimatePresence mode="wait">
          <motion.div
            key={idx + (cycleKey ?? "")}
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 220, damping: 20 }}
            className="pointer-events-auto max-w-[16rem] md:max-w-xs chunky-card p-3 md:p-4 relative"
            style={{ borderColor: `${c.color}66` }}
          >
            <div className="font-display text-[10px] tracking-widest text-muted-foreground">
              {name.toUpperCase()} SAYS
            </div>
            <div className="font-display font-bold text-sm leading-snug mt-0.5">{line}</div>
            {lines.length > 1 && (
              <div className="mt-2 flex gap-1">
                {lines.map((_, i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 rounded-full"
                    style={{ background: i === idx ? c.color : `${c.color}33` }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** One-shot celebration reaction: mascot bounces in with a bubble */
export function CompanionCheer({ text }: { text: string }) {
  const companion = useGame((s) => s.companion);
  const c = getCompanion(companion?.id);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.4, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.6, y: -10 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="inline-flex items-center gap-2 chunky-card px-3 py-2"
      style={{ borderColor: `${c.color}66` }}
    >
      <img src={c.img} alt="" className="w-8 h-8 object-contain" />
      <span className="font-display font-bold text-sm">{text}</span>
    </motion.div>
  );
}
