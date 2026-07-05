import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Companion } from "@/components/Companion";
import { Sparkles } from "@/components/Sparkles";
import roadmap from "@/assets/roadmap.jpg";
import { CHECKPOINTS } from "@/lib/game-data";
import { useGame } from "@/lib/game-store";

export const Route = createFileRoute("/onboarding/roadmap")({
  head: () => ({
    meta: [
      { title: "Your Journey Map - FINNOVA" },
      {
        name: "description",
        content: "The first FINNOVA roadmap appears as a real adventure map full of destinations.",
      },
    ],
  }),
  component: RoadmapReveal,
});

function RoadmapReveal() {
  const navigate = useNavigate();
  const companion = useGame((s) => s.companion);

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(1000px 720px at 14% 14%, rgba(255,209,102,0.22), transparent 58%), radial-gradient(1000px 760px at 84% 18%, rgba(17,138,178,0.22), transparent 60%), linear-gradient(180deg, #17356a 0%, #0f244d 44%, #09162f 100%)",
      }}
    >
      <motion.img
        src={roadmap}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-24"
        animate={{ scale: [1, 1.05, 1], x: [0, -10, 0], y: [0, 12, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,15,34,0.26),rgba(8,15,34,0.82))]" />
      <Sparkles count={34} colors={["#ffd166", "#ffffff", "#118ab2"]} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8 md:px-10">
        <section className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col justify-center">
            <div className="story-chip w-fit">The map is unfolding</div>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-bold leading-[0.95] md:text-6xl">
              Your journey is a world map, not a progress bar.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-7 text-white/78">
              Every lesson is a destination with its own look, mood, and reward.
              The first stop is already glowing for you.
            </p>

            <div className="mt-8 overflow-hidden rounded-[2.4rem] p-5 scene-glass md:p-6">
              <div className="text-xs font-semibold uppercase tracking-[0.28em] text-white/56">
                First destination
              </div>
              <h2 className="mt-3 font-display text-3xl font-bold">
                {CHECKPOINTS[0].name}
              </h2>
              <p className="mt-3 max-w-lg text-white/78">{CHECKPOINTS[0].mood}</p>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => navigate({ to: "/mission/lemonade" })}
                  className="pill-cta pill-cta-hover animate-pulse-glow"
                >
                  Start the first mission
                </button>
                <span className="text-sm text-white/64">
                  Lantern stalls, quick wins, and your very first trade.
                </span>
              </div>
            </div>
          </div>

          <div className="relative">
            <motion.div
              className="absolute inset-x-[18%] top-[8%] h-44 rounded-full blur-3xl"
              style={{ background: "rgba(255, 209, 102, 0.26)" }}
              animate={{ opacity: [0.28, 0.75, 0.28], scale: [1, 1.08, 1] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative overflow-hidden rounded-[2.7rem] p-4 scene-glass">
              <div className="relative rounded-[2rem] border border-white/14 bg-[rgba(8,13,31,0.40)] p-5 md:p-6">
                <div className="absolute left-[22%] top-16 bottom-14 w-[2px] bg-[linear-gradient(180deg,rgba(255,255,255,0.0),rgba(255,255,255,0.55),rgba(255,255,255,0.0))]" />

                <div className="space-y-4">
                  {CHECKPOINTS.map((checkpoint, index) => {
                    const active = checkpoint.current;
                    const side = index % 2 === 0 ? "ml-0 mr-auto" : "ml-auto mr-0";
                    return (
                      <motion.div
                        key={checkpoint.id}
                        initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30, y: 18 }}
                        whileInView={{ opacity: 1, x: 0, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.35, delay: index * 0.05 }}
                        className={`relative w-full max-w-[21rem] ${side}`}
                      >
                        <div
                          className="rounded-[1.9rem] border px-4 py-4 backdrop-blur-md"
                          style={{
                            borderColor: active ? `${checkpoint.accent}88` : "rgba(255,255,255,0.12)",
                            background: active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.08)",
                            boxShadow: active ? `0 0 0 2px ${checkpoint.accent}44, 0 24px 70px -36px rgba(0,0,0,0.72)` : undefined,
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className="grid h-12 w-12 place-items-center rounded-full font-display text-sm font-bold"
                              style={{ background: checkpoint.accent, color: "#09162f" }}
                            >
                              {checkpoint.icon}
                            </div>
                            <div>
                              <div className="font-display text-lg font-bold">{checkpoint.name}</div>
                              <div className="text-xs uppercase tracking-[0.22em] text-white/52">
                                {checkpoint.subtitle}
                              </div>
                            </div>
                          </div>
                          <p className="mt-3 text-sm leading-6 text-white/74">{checkpoint.mood}</p>

                          {active && (
                            <motion.div
                              animate={{ opacity: [0.55, 1, 0.55] }}
                              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                              className="mt-3 rounded-full border border-white/18 bg-white/10 px-3 py-2 font-display text-sm font-bold"
                            >
                              Glowing now
                            </motion.div>
                          )}

                          {!checkpoint.unlocked && (
                            <div className="mt-3 rounded-full border border-white/12 bg-black/16 px-3 py-2 font-display text-sm font-bold text-white/65">
                              Locked until you reach it
                            </div>
                          )}
                        </div>

                        {active && companion?.id && (
                          <div className="absolute -bottom-6 -right-2">
                            <Companion id={companion.id} size={78} />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
