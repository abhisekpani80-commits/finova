import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Sparkles } from "@/components/Sparkles";
import { WORLDS } from "@/lib/game-data";
import { useGame } from "@/lib/game-store";

export const Route = createFileRoute("/onboarding/world")({
  head: () => ({
    meta: [
      { title: "Choose Your World - FINNOVA" },
      {
        name: "description",
        content: "Enter the portal room and choose the world where your adventure begins.",
      },
    ],
  }),
  component: WorldPicker,
});

function WorldPicker() {
  const [selected, setSelected] = useState(0);
  const setWorld = useGame((s) => s.setWorld);
  const navigate = useNavigate();
  const active = WORLDS[selected];

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{ background: active.gradient }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      >
        <img src={active.img} alt="" className="h-full w-full object-cover opacity-28" width={1536} height={1024} />
      </motion.div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_36%),linear-gradient(180deg,rgba(12,18,48,0.45),rgba(12,18,48,0.82))]" />
      <Sparkles count={46} />

      <motion.div
        className="absolute left-[8%] top-[18%] h-56 w-56 rounded-full blur-3xl"
        style={{ background: `${active.accent}55` }}
        animate={{ x: [0, 18, 0], y: [0, -12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[7%] bottom-[18%] h-64 w-64 rounded-full blur-3xl"
        style={{ background: "rgba(255,255,255,0.14)" }}
        animate={{ x: [0, -20, 0], y: [0, 14, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 md:px-10">
        <div className="story-chip w-fit">The portal room is listening</div>
        <div className="mt-5 grid flex-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="flex flex-col justify-center">
            <h1 className="max-w-xl font-display text-4xl font-bold leading-[0.95] md:text-6xl">
              Choose the world that makes your heart race a little faster.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-7 text-white/78">
              Each gate changes the sky, the atmosphere, and the feeling of the journey.
              This should feel like walking toward a place you cannot wait to enter.
            </p>

            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mt-8 overflow-hidden rounded-[2.4rem] p-5 scene-glass md:p-6"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.28em] text-white/56">
                Portal chosen
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">{active.name}</h2>
              <p className="mt-3 max-w-lg text-white/78">{active.arrivalLine}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {active.atmosphere.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/18 bg-white/10 px-4 py-2 font-display text-sm font-bold backdrop-blur-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => {
                    setWorld(active.id);
                    navigate({ to: "/onboarding/companion" });
                  }}
                  className="pill-cta pill-cta-hover"
                >
                  {active.portalLabel}
                </button>
                <p className="max-w-sm text-sm text-white/68">
                  {active.desc}
                </p>
              </div>
            </motion.div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            {WORLDS.map((world, index) => {
              const isActive = index === selected;
              return (
                <motion.button
                  key={world.id}
                  whileHover={{ y: -6, scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setSelected(index)}
                  className="group relative min-h-[15.5rem] overflow-hidden rounded-[2.3rem] border text-left"
                  style={{
                    borderColor: isActive ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.12)",
                    boxShadow: isActive ? `0 0 0 2px ${world.accent}, 0 24px 70px -30px rgba(0,0,0,0.65)` : "0 20px 60px -30px rgba(0,0,0,0.55)",
                  }}
                >
                  <motion.img
                    src={world.img}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    animate={{ scale: isActive ? 1.08 : 1.02 }}
                    transition={{ duration: 0.6 }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, rgba(11,16,40,0.08), rgba(11,16,40,0.78)), ${world.gradient}`,
                      mixBlendMode: "multiply",
                    }}
                  />
                  <motion.div
                    className="absolute inset-x-[18%] top-[20%] h-24 rounded-full blur-3xl"
                    style={{ background: `${world.accent}66` }}
                    animate={{ opacity: isActive ? [0.25, 0.55, 0.25] : [0.16, 0.3, 0.16] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                  />

                  <div className="relative flex h-full flex-col justify-between p-5">
                    <div className="story-chip w-fit">
                      Gate {index + 1}
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-bold">{world.name}</h3>
                      <p className="mt-2 max-w-xs text-sm text-white/76">{world.tagline}</p>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs">
                        {world.atmosphere.slice(0, 2).map((detail) => (
                          <span
                            key={detail}
                            className="rounded-full border border-white/18 bg-black/18 px-3 py-1.5 font-semibold backdrop-blur-sm"
                          >
                            {detail}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </section>
        </div>
      </div>
    </main>
  );
}
