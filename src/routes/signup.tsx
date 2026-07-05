import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { useState } from "react";
import { Sparkles } from "@/components/Sparkles";
import { useGame } from "@/lib/game-store";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Prepare Your Passport - FINNOVA" },
      {
        name: "description",
        content: "Create a quick explorer passport before the first portal opens.",
      },
    ],
  }),
  component: SignupPage,
});

const steps = [
  {
    key: "name",
    label: "What should the map call you?",
    placeholder: "A brave explorer name",
    type: "text",
    title: "Explorer Passport",
    helper: "Your world whispers this name when you arrive.",
    color: "#ffd166",
  },
  {
    key: "age",
    label: "How many birthdays strong are you?",
    placeholder: "Your age",
    type: "number",
    title: "Adventure Level",
    helper: "We tune the challenge so it feels just right.",
    color: "#06d6a0",
  },
] as const;

function SignupPage() {
  const navigate = useNavigate();
  const setPlayer = useGame((s) => s.setPlayer);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");

  const current = steps[step];
  const val = values[current.key] ?? "";
  const progress = ((step + 1) / steps.length) * 100;

  const next = () => {
    if (!val || (current.key === "age" && (isNaN(Number(val)) || Number(val) <= 0))) {
      setErr("One more tiny detail before the gate opens.");
      return;
    }

    setErr("");
    confetti({
      particleCount: 44,
      spread: 68,
      origin: { y: 0.7 },
      colors: ["#FFD166", "#EF476F", "#06D6A0", "#118AB2"],
    });

    if (step === steps.length - 1) {
      setPlayer({
        name: values.name,
        age: values.age,
        parentEmail: "",
      });
      navigate({ to: "/onboarding/world" });
      return;
    }

    setStep((prev) => prev + 1);
  };

  return (
    <main
      className="relative min-h-screen overflow-hidden text-white"
      style={{
        background:
          "radial-gradient(900px 620px at 12% 16%, rgba(255,209,102,0.22), transparent 58%), radial-gradient(900px 620px at 86% 24%, rgba(6,214,160,0.16), transparent 56%), linear-gradient(180deg, #0f1430 0%, #1b2859 50%, #203a78 100%)",
      }}
    >
      <Sparkles count={42} colors={["#ffd166", "#ffffff", "#06d6a0", "#118ab2"]} />

      <motion.div
        className="absolute left-[6%] top-[12%] h-44 w-44 rounded-full blur-3xl"
        style={{ background: "rgba(255, 209, 102, 0.24)" }}
        animate={{ x: [0, 14, 0], y: [0, -8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[5%] top-[16%] h-56 w-56 rounded-full blur-3xl"
        style={{ background: "rgba(17, 138, 178, 0.18)" }}
        animate={{ x: [0, -14, 0], y: [0, 10, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-6 py-10 md:px-10">
        <div className="grid w-full gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="flex flex-col justify-center">
            <div className="story-chip w-fit">Your gatekeeper is almost ready</div>
            <h1 className="mt-5 max-w-xl font-display text-4xl font-bold leading-[0.95] md:text-6xl">
              This is a passport scene, not paperwork.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-7 text-white/80">
              A few quick details let FINNOVA remember your explorer, tune the journey,
              and send progress home without interrupting the magic.
            </p>

            <div className="mt-8 space-y-3">
              {steps.map((item, index) => {
                const active = index === step;
                const complete = index < step;
                return (
                  <motion.div
                    key={item.key}
                    animate={{ x: active ? 8 : 0, opacity: complete || active ? 1 : 0.7 }}
                    className="flex items-center gap-3 rounded-[1.5rem] border border-white/12 bg-white/8 px-4 py-3 backdrop-blur-sm"
                  >
                    <div
                      className="grid h-9 w-9 place-items-center rounded-full font-display text-sm font-bold"
                      style={{
                        background: complete || active ? item.color : "rgba(255,255,255,0.18)",
                        color: complete || active ? "#1b1b3a" : "white",
                      }}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-display text-base font-bold">{item.title}</div>
                      <div className="text-sm text-white/62">{item.helper}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          <section className="relative overflow-hidden rounded-[2.6rem] p-4 scene-glass md:p-6">
            <motion.div
              className="absolute inset-x-[22%] top-[12%] h-44 rounded-full blur-3xl"
              style={{ background: `${current.color}55` }}
              animate={{ opacity: [0.35, 0.8, 0.35], scale: [1, 1.06, 1] }}
              transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative rounded-[2rem] border border-white/14 bg-[rgba(10,16,38,0.44)] p-5 md:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.28em] text-white/56">
                    Gate progress
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {steps.map((item, index) => (
                      <motion.span
                        key={item.key}
                        animate={{
                          width: index === step ? 40 : 12,
                          backgroundColor: index <= step ? item.color : "rgba(255,255,255,0.22)",
                        }}
                        className="block h-3 rounded-full"
                      />
                    ))}
                  </div>
                </div>
                <div className="rounded-full border border-white/14 bg-white/10 px-4 py-2 font-display text-sm font-bold">
                  {Math.round(progress)}% ready
                </div>
              </div>

              <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${current.color}, #ffffff)` }}
                  animate={{ width: `${progress}%` }}
                  transition={{ type: "spring", stiffness: 90, damping: 18 }}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.key}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -28 }}
                  transition={{ duration: 0.35 }}
                  className="mt-8"
                >
                  <div className="story-chip w-fit" style={{ background: `${current.color}26`, borderColor: `${current.color}55` }}>
                    {current.title}
                  </div>
                  <h2 className="mt-5 max-w-xl font-display text-3xl font-bold leading-tight md:text-4xl">
                    {current.label}
                  </h2>
                  <p className="mt-3 max-w-xl text-base leading-7 text-white/72">{current.helper}</p>

                  <div className="mt-6">
                    <input
                      autoFocus
                      type={current.type}
                      value={val}
                      onChange={(e) => setValues({ ...values, [current.key]: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && next()}
                      placeholder={current.placeholder}
                      className="magic-input magic-input-focus"
                    />
                    {err && <p className="mt-3 font-semibold text-[#ffd166]">{err}</p>}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                  disabled={step === 0}
                  className="secondary-cta secondary-cta-hover disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Back
                </button>
                <button onClick={next} className="pill-cta pill-cta-hover">
                  {step === steps.length - 1 ? "Open the portal" : "Keep going"}
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
