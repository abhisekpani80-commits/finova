import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface Props {
  amount: number;
  combo?: number;
  visible: boolean;
  onDone?: () => void;
}

export function XPCelebration({ amount, combo = 1, visible, onDone }: Props) {
  useEffect(() => {
    if (visible && onDone) {
      const t = setTimeout(onDone, 1200);
      return () => clearTimeout(t);
    }
  }, [visible, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="xp-cel"
          initial={{ opacity: 0, y: 20, scale: 0.6 }}
          animate={{ opacity: 1, y: -40, scale: 1 }}
          exit={{ opacity: 0, y: -80, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 300, damping: 18 }}
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] pointer-events-none text-center"
        >
          <div
            className="px-6 py-3 rounded-full font-display font-bold text-white shadow-2xl"
            style={{
              background: combo >= 3
                ? "linear-gradient(135deg,#ffd166,#ef476f)"
                : "linear-gradient(135deg,#06d6a0,#118ab2)",
              fontSize: "clamp(1.4rem, 5vw, 2rem)",
              boxShadow: "0 8px 40px rgba(0,0,0,0.25)",
            }}
          >
            {combo >= 3 && <span className="mr-2">🔥</span>}
            +{amount} XP
            {combo >= 3 && <span className="ml-2 text-sm opacity-80">x{combo} COMBO!</span>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
