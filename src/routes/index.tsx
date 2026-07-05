import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Sparkles } from "@/components/Sparkles";

export const Route = createFileRoute("/")({
  component: Splash,
});

const messages = [
  "A portal is waking up",
  "A world is leaning closer",
  "A companion is hurrying over",
];

function Splash() {
  const navigate = useNavigate();
  const [msg, setMsg] = useState(0);

  useEffect(() => {
    const cycle = setInterval(() => setMsg((current) => (current + 1) % messages.length), 1000);
    const next = setTimeout(() => navigate({ to: "/welcome" }), 3200);
    return () => {
      clearInterval(cycle);
      clearTimeout(next);
    };
  }, [navigate]);

  return (
    <main
      className="relative grid min-h-screen place-items-center overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(860px 620px at 50% 24%, rgba(255,209,102,0.18), transparent 52%), radial-gradient(780px 620px at 22% 76%, rgba(239,71,111,0.16), transparent 52%), linear-gradient(180deg, #0b1028 0%, #171f48 48%, #2a1d64 100%)",
      }}
    >
      <Sparkles count={60} colors={["#ffd166", "#ef476f", "#06d6a0", "#ffffff"]} />

      <motion.div
        className="absolute left-[12%] top-[18%] h-28 w-28 rounded-full blur-3xl"
        style={{ background: "rgba(255, 209, 102, 0.28)" }}
        animate={{ x: [0, 18, 0], y: [0, -14, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[10%] bottom-[18%] h-44 w-44 rounded-full blur-3xl"
        style={{ background: "rgba(17, 138, 178, 0.22)" }}
        animate={{ x: [0, -20, 0], y: [0, 16, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.84, rotate: -6 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 16 }}
          className="relative mx-auto h-[18rem] w-[18rem] md:h-[22rem] md:w-[22rem]"
        >
          <motion.div
            className="absolute inset-[14%] rounded-full"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.96) 0%, rgba(255,209,102,0.82) 18%, rgba(239,71,111,0.48) 42%, rgba(17,138,178,0.18) 60%, transparent 74%)",
            }}
            animate={{ scale: [1, 1.08, 1], rotate: [0, 10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute inset-0 rounded-full border border-white/16"
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-[8%] rounded-full border border-white/10"
            animate={{ rotate: -360 }}
            transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-0 grid place-items-center">
            <div className="rounded-full border border-white/14 bg-white/10 px-6 py-4 backdrop-blur-md">
              <div className="text-xs font-semibold uppercase tracking-[0.38em] text-white/58">
                Portal opening
              </div>
              <h1 className="mt-3 font-display text-5xl font-bold md:text-7xl">FINNOVA</h1>
            </div>
          </div>
        </motion.div>

        <div className="mt-6 h-7">
          <AnimatePresence mode="wait">
            <motion.p
              key={msg}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
              className="font-display text-lg text-white/84 md:text-xl"
            >
              {messages[msg]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
