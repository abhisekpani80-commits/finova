import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FloatingCoins, Sparkles } from "@/components/Sparkles";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Welcome to FINNOVA" },
      {
        name: "description",
        content: "Step through the gates of FINNOVA and begin a world-sized money adventure.",
      },
    ],
  }),
  component: Welcome,
});

function Welcome() {
  return (
    <main
      className="relative min-h-screen overflow-hidden text-white flex items-center justify-center p-6 text-center"
      style={{
        background:
          "radial-gradient(1000px 700px at 50% 50%, rgba(255,209,102,0.18), transparent 60%), linear-gradient(180deg, #170f36 0%, #2a1f69 50%, #ef476f 100%)",
      }}
    >
      <Sparkles count={40} colors={["#ffd166", "#ef476f", "#06d6a0", "#ffffff"]} />
      <FloatingCoins count={8} />

      <div className="relative z-10 max-w-md w-full space-y-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 180, damping: 18 }}
          className="mx-auto w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border border-white/20 backdrop-blur-md"
        >
          <span className="text-5xl">🌟</span>
        </motion.div>

        <div className="space-y-3">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="font-display text-4xl md:text-5xl font-bold tracking-tight"
          >
            Welcome to FINNOVA!
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="font-display text-base text-white/70"
          >
            Your magical money adventure is about to begin.
          </motion.p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/signup" className="pill-cta pill-cta-hover animate-pulse-glow text-lg px-8 py-4">
            Start Adventure 🚀
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
