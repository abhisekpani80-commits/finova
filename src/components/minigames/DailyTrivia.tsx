import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { getRandomTrivia, type TriviaQuestion } from "@/lib/trivia-questions";
import { sfx } from "@/lib/sfx";

export function DailyTrivia() {
  const { addCoins, addXp, recordMiniGameScore, miniGameHighScores } = useGame();
  const [questions, setQuestions] = useState<TriviaQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const highScore = miniGameHighScores["daily-trivia"] ?? 0;

  const start = () => {
    setQuestions(getRandomTrivia(5));
    setIdx(0); setSelected(null); setScore(0); setStreak(0);
    setStarted(true); setFinished(false); setTimeLeft(15);
    sfx.click();
  };

  const current = questions[idx];

  useEffect(() => {
    if (!started || finished || selected !== null) return;
    if (timeLeft <= 0) { handleAnswer(-1); return; }
    const t = setTimeout(() => setTimeLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, started, finished, selected]);

  const handleAnswer = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
    const correct = choice === current.correctIndex;
    if (correct) {
      const points = 10 + streak * 5 + timeLeft;
      setScore((s) => s + points);
      setStreak((x) => x + 1);
      sfx.correct();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 }, colors: ["#06d6a0", "#FFD166"] });
    } else {
      setStreak(0);
      sfx.wrong();
    }
    setTimeout(() => {
      if (idx + 1 >= questions.length) {
        // finished
        setFinished(true);
        const coins = score + (correct ? 10 + streak * 5 + timeLeft : 0);
        addCoins(Math.round(coins / 5));
        addXp(Math.round(coins / 10));
        recordMiniGameScore("daily-trivia", coins);
        sfx.chest();
        confetti({ particleCount: 150, spread: 100, origin: { y: 0.4 }, colors: ["#06d6a0", "#118ab2", "#FFD166"] });
      } else {
        setIdx((i) => i + 1);
        setSelected(null);
        setTimeLeft(15);
      }
    }, 1800);
  };

  if (!started) {
    return (
      <div className="chunky-card p-6 text-center">
        <h3 className="font-display font-bold text-xl">🧠 Daily Trivia</h3>
        <p className="text-xs text-muted-foreground font-display mt-1">5 questions · 15s each · streak bonus!</p>
        <div className="text-5xl my-4">🧠</div>
        <button onClick={start} className="pill-cta pill-cta-hover w-full">Start Quiz →</button>
        <div className="text-[10px] font-display text-muted-foreground mt-2">Best score: {highScore}</div>
      </div>
    );
  }

  if (finished) {
    return (
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="chunky-card p-6 text-center">
        <div className="text-6xl mb-2">🎉</div>
        <h3 className="font-display font-bold text-2xl">Quiz Complete!</h3>
        <div className="font-display font-bold text-3xl mt-2" style={{ color: "#06d6a0" }}>{score} pts</div>
        <p className="text-xs text-muted-foreground font-display mt-1">+{Math.round(score / 5)} coins · +{Math.round(score / 10)} XP</p>
        <button onClick={start} className="pill-cta pill-cta-hover w-full mt-4">Play again →</button>
      </motion.div>
    );
  }

  return (
    <div className="chunky-card p-6">
      <div className="flex items-center justify-between mb-3">
        <span className="hud-chip text-xs">Q {idx + 1}/{questions.length}</span>
        <span className="hud-chip text-xs">⭐ {score}</span>
        <span className="hud-chip text-xs" style={{ color: timeLeft <= 5 ? "#ef476f" : undefined }}>⏱ {timeLeft}s</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <div className="font-display font-bold text-base mb-3">{current?.question}</div>
          <div className="grid grid-cols-1 gap-2">
            {current?.options.map((opt, i) => {
              const isCorrect = i === current.correctIndex;
              const isSelected = i === selected;
              const showResult = selected !== null;
              return (
                <motion.button
                  key={i}
                  whileHover={!showResult ? { x: 4 } : undefined}
                  whileTap={!showResult ? { scale: 0.98 } : undefined}
                  onClick={() => handleAnswer(i)}
                  disabled={showResult}
                  className="p-3 rounded-2xl font-display text-sm text-left border-2 transition-all"
                  style={{
                    background: showResult && isCorrect ? "#06d6a022" : showResult && isSelected ? "#ef476f22" : "white",
                    borderColor: showResult && isCorrect ? "#06d6a0" : showResult && isSelected ? "#ef476f" : "#e2e8f0",
                  }}
                >
                  <span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
                  {opt}
                  {showResult && isCorrect && <span className="float-right">✓</span>}
                  {showResult && isSelected && !isCorrect && <span className="float-right">✗</span>}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {selected !== null && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="mt-3 p-2.5 rounded-xl text-xs font-display"
                style={{ background: selected === current.correctIndex ? "#06d6a015" : "#ef476f15" }}>
                {selected === current.correctIndex ? "✅ " : "💡 "}{current.explain}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
      {streak >= 2 && <div className="mt-2 text-center text-xs font-display font-bold" style={{ color: "#ef476f" }}>🔥 {streak} streak!</div>}
    </div>
  );
}
