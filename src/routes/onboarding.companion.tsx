import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useState } from "react";
import { Companion } from "@/components/Companion";
import { Sparkles } from "@/components/Sparkles";
import { COMPANIONS, COMPANION_NAMES, getWorld } from "@/lib/game-data";
import { useGame, type CompanionId } from "@/lib/game-store";

export const Route = createFileRoute("/onboarding/companion")({
  head: () => ({
    meta: [
      { title: "Meet Your Companion - FINNOVA" },
      {
        name: "description",
        content: "Meet the companion who will bring the first FINNOVA adventure to life.",
      },
    ],
  }),
  component: CompanionFlow,
});

type Stage = "meet" | "name" | "intro";

function CompanionFlow() {
  const navigate = useNavigate();
  const world = useGame((s) => s.world);
  const setCompanion = useGame((s) => s.setCompanion);
  const activeWorld = getWorld(world);
  const [stage, setStage] = useState<Stage>("meet");
  const [picked, setPicked] = useState<CompanionId>("robot");
  const [name, setName] = useState("");

  const chosen = COMPANIONS.find((companion) => companion.id === picked) ?? COMPANIONS[0];

  const confirmName = () => {
    const finalName = name.trim() || "Spark";
    setName(finalName);
    setCompanion(picked, finalName);
    confetti({
      particleCount: 130,
      spread: 92,
      origin: { y: 0.66 },
      colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"],
    });
    setStage("intro");
  };

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{ background: activeWorld.gradient }}
    >
      <motion.img
        src={activeWorld.img}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-28"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,16,38,0.36),rgba(12,16,38,0.78))]" />
      <Sparkles count={48} />

      <div className="relative z-10 min-h-screen px-6 py-8 md:px-10">
        <AnimatePresence mode="wait">
          {stage === "meet" && (
            <motion.section
              key="meet"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.35 }}
              className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-8 lg:grid-cols-[0.95fr_1.05fr]"
            >
              <div className="flex flex-col justify-center">
                <div className="story-chip w-fit">A friend is stepping forward</div>
                <h1 className="mt-5 max-w-xl font-display text-4xl font-bold leading-[0.95] md:text-6xl">
                  Meet the character who will turn lessons into adventures.
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-7 text-white/78">
                  This should feel like meeting personalities, not browsing avatars.
                  Each companion enters with a trick, a mood, and a reason to keep going.
                </p>

                <div className="mt-8 overflow-hidden rounded-[2.4rem] p-5 scene-glass md:p-6">
                  <div className="text-xs font-semibold uppercase tracking-[0.28em] text-white/56">
                    Signature move
                  </div>
                  <motion.h2
                    key={chosen.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mt-3 font-display text-3xl font-bold"
                  >
                    {chosen.name}
                  </motion.h2>
                  <motion.p
                    key={`${chosen.id}-intro`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.03 }}
                    className="mt-3 max-w-xl text-white/78"
                  >
                    {chosen.intro}
                  </motion.p>
                  <motion.div
                    key={`${chosen.id}-trick`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.06 }}
                    className="mt-5 rounded-[1.5rem] border px-4 py-4"
                    style={{ borderColor: `${chosen.color}66`, background: "rgba(255,255,255,0.08)" }}
                  >
                    <div className="font-display text-sm font-bold uppercase tracking-[0.22em] text-white/58">
                      What they do
                    </div>
                    <p className="mt-2 text-lg text-white/90">{chosen.trick}</p>
                  </motion.div>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button onClick={() => setStage("name")} className="pill-cta pill-cta-hover">
                      Choose {chosen.name}
                    </button>
                    <span className="text-sm text-white/66">{chosen.quote}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center">
                <div className="relative overflow-hidden rounded-[2.7rem] p-4 scene-glass">
                  <motion.div
                    className="absolute inset-x-[22%] top-[14%] h-40 rounded-full blur-3xl"
                    style={{ background: `${chosen.color}66` }}
                    animate={{ opacity: [0.3, 0.76, 0.3], scale: [1, 1.08, 1] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <div className="relative rounded-[2rem] border border-white/14 bg-[rgba(8,14,34,0.38)] p-6">
                    <motion.div
                      key={chosen.id}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35 }}
                      className="flex min-h-[23rem] items-center justify-center"
                    >
                      <Companion id={chosen.id} size={260} />
                    </motion.div>

                    <motion.div
                      key={`${chosen.id}-greeting`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: 0.04 }}
                      className="mx-auto max-w-md rounded-[1.8rem] border bg-white/12 px-5 py-4 text-center backdrop-blur-sm"
                      style={{ borderColor: `${chosen.color}55` }}
                    >
                      <div className="font-display text-xl font-bold">{chosen.greeting}</div>
                      <div className="mt-2 text-sm text-white/70">{chosen.trait}</div>
                    </motion.div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      {COMPANIONS.map((companion) => {
                        const active = companion.id === chosen.id;
                        return (
                          <button
                            key={companion.id}
                            onClick={() => setPicked(companion.id)}
                            className="rounded-[1.6rem] border bg-white/10 px-3 py-3 text-left backdrop-blur-sm transition"
                            style={{
                              borderColor: active ? `${companion.color}88` : "rgba(255,255,255,0.14)",
                              boxShadow: active ? `0 0 0 2px ${companion.color}55` : undefined,
                            }}
                          >
                            <div className="flex items-center gap-3">
                              <Companion id={companion.id} size={64} bob={active} />
                              <div>
                                <div className="font-display text-base font-bold">{companion.name}</div>
                                <div className="text-xs text-white/64">{companion.trait}</div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {stage === "name" && (
            <motion.section
              key="name"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.35 }}
              className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center"
            >
              <div className="grid w-full gap-8 lg:grid-cols-[0.9fr_1.1fr]">
                <div className="flex items-center justify-center">
                  <div className="relative">
                    <motion.div
                      className="absolute inset-x-[16%] top-[18%] h-28 rounded-full blur-3xl"
                      style={{ background: `${chosen.color}77` }}
                      animate={{ opacity: [0.32, 0.72, 0.32], scale: [1, 1.1, 1] }}
                      transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
                    />
                    <Companion id={chosen.id} size={260} />
                  </div>
                </div>

                <div className="overflow-hidden rounded-[2.6rem] p-5 scene-glass md:p-6">
                  <div className="text-xs font-semibold uppercase tracking-[0.28em] text-white/56">
                    Give your sidekick a name
                  </div>
                  <h1 className="mt-4 font-display text-4xl font-bold leading-tight">
                    Whisper the name your companion will hear every time you win.
                  </h1>
                  <p className="mt-4 max-w-xl text-white/76">
                    Pick one you want to say out loud with a smile tomorrow.
                  </p>

                  <div className="mt-6 rounded-[1.8rem] border border-white/14 bg-[rgba(9,14,32,0.42)] p-5">
                    <input
                      autoFocus
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value.slice(0, 16))}
                      onKeyDown={(e) => e.key === "Enter" && confirmName()}
                      placeholder="A name full of adventure"
                      className="magic-input magic-input-focus"
                    />

                    <div className="mt-4 flex flex-wrap gap-2">
                      {COMPANION_NAMES.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => setName(suggestion)}
                          className="rounded-full border border-white/18 bg-white/10 px-4 py-2 font-display text-sm font-bold backdrop-blur-sm"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 rounded-[1.6rem] border bg-white/8 px-4 py-4" style={{ borderColor: `${chosen.color}55` }}>
                      <div className="font-display text-sm font-bold uppercase tracking-[0.22em] text-white/56">
                        Preview
                      </div>
                      <p className="mt-2 text-lg text-white/88">
                        "{name.trim() || "Spark"}, adventure mode is ready."
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button onClick={() => setStage("meet")} className="secondary-cta secondary-cta-hover">
                        Back
                      </button>
                      <button onClick={confirmName} className="pill-cta pill-cta-hover">
                        Lock in the name
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {stage === "intro" && (
            <motion.section
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl items-center justify-center"
            >
              <div className="text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.84, y: 26 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 170, damping: 16 }}
                  className="relative mx-auto mb-6 w-fit"
                >
                  <motion.div
                    className="absolute inset-x-[20%] top-[16%] h-28 rounded-full blur-3xl"
                    style={{ background: `${chosen.color}88` }}
                    animate={{ opacity: [0.32, 0.72, 0.32], scale: [1, 1.12, 1] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <Companion id={chosen.id} size={290} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mx-auto max-w-2xl rounded-[2rem] border border-white/14 bg-white/10 px-6 py-6 backdrop-blur-md"
                >
                  <div className="story-chip mx-auto w-fit" style={{ background: `${chosen.color}22`, borderColor: `${chosen.color}55` }}>
                    Your team is complete
                  </div>
                  <h1 className="mt-5 font-display text-4xl font-bold leading-tight md:text-5xl">
                    {name} has joined your journey.
                  </h1>
                  <p className="mt-4 text-lg leading-7 text-white/82">
                    {chosen.greeting} Together, you are heading toward {activeWorld.name},
                    where the first real mission is already waiting on the map.
                  </p>
                </motion.div>

                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  onClick={() => navigate({ to: "/onboarding/roadmap" })}
                  className="pill-cta pill-cta-hover mt-8 animate-pulse-glow"
                >
                  Show us the map
                </motion.button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
