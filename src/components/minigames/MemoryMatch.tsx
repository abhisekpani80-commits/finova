import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { useGame } from "@/lib/game-store";
import { sfx } from "@/lib/sfx";

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

const PAIRS = [
  { emoji: "🍔", pair: "🥗", label: "want / need" },
  { emoji: "🥗", pair: "🍔", label: "need / want" },
  { emoji: "💸", pair: "🏦", label: "spend / save" },
  { emoji: "🏦", pair: "💸", label: "save / spend" },
  { emoji: "📈", pair: "📉", label: "gain / loss" },
  { emoji: "📉", pair: "📈", label: "loss / gain" },
];

function makeDeck(): Card[] {
  const cards = [...PAIRS].map((p, i) => ({ id: i * 2, emoji: p.emoji, flipped: false, matched: false }));
  return cards.sort(() => Math.random() - 0.5);
}

export function MemoryMatch() {
  const { addCoins, addXp, recordMiniGameScore, miniGameHighScores } = useGame();
  const [cards, setCards] = useState<Card[]>(makeDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const highScore = miniGameHighScores["memory-match"] ?? 0;

  const matchedCount = cards.filter((c) => c.matched).length;
  const allMatched = matchedCount === cards.length;

  const start = () => {
    setCards(makeDeck()); setFlipped([]); setMoves(0); setStarted(true); setFinished(false);
    sfx.click();
  };

  useEffect(() => {
    if (started && allMatched && !finished) {
      setFinished(true);
      const score = Math.max(50, 200 - moves * 10);
      addCoins(Math.round(score / 5));
      addXp(Math.round(score / 4));
      recordMiniGameScore("memory-match", score);
      sfx.chest();
      setTimeout(() => confetti({ particleCount: 200, spread: 120, origin: { y: 0.4 }, colors: ["#FFD166", "#ef476f", "#06d6a0", "#118ab2"] }), 200);
    }
  }, [allMatched, started, finished]);

  const flip = (id: number) => {
    if (flipped.length === 2) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;
    sfx.pop();

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, flipped: true } : c)));

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = newFlipped;
      const cardA = cards.find((c) => c.id === a);
      const cardB = cards.find((c) => c.id === b);
      // pair match: same emoji OR paired emojis
      const isPair = PAIRS.some((p) =>
        (p.emoji === cardA?.emoji && p.pair === cardB?.emoji) ||
        (p.emoji === cardB?.emoji && p.pair === cardA?.emoji)
      ) || cardA?.emoji === cardB?.emoji;

      setTimeout(() => {
        if (isPair) {
          sfx.correct();
          setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
          confetti({ particleCount: 30, spread: 50, origin: { y: 0.5 }, colors: ["#06d6a0", "#FFD166"] });
        } else {
          sfx.wrong();
          setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c)));
        }
        setFlipped([]);
      }, 900);
    }
  };

  if (!started) {
    return (
      <div className="chunky-card p-6 text-center">
        <h3 className="font-display font-bold text-xl">🃏 Memory Match</h3>
        <p className="text-xs text-muted-foreground font-display mt-1">Match the money concept pairs!</p>
        <div className="text-5xl my-4">🃏</div>
        <button onClick={start} className="pill-cta pill-cta-hover w-full">Start Matching →</button>
        <div className="text-[10px] font-display text-muted-foreground mt-2">Best score: {highScore}</div>
      </div>
    );
  }

  if (finished) {
    const score = Math.max(50, 200 - moves * 10);
    return (
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="chunky-card p-6 text-center">
        <div className="text-6xl mb-2">🏆</div>
        <h3 className="font-display font-bold text-2xl">All Matched!</h3>
        <div className="font-display font-bold text-3xl mt-2" style={{ color: "#06d6a0" }}>{score} pts</div>
        <p className="text-xs text-muted-foreground font-display mt-1">{moves} moves · +{Math.round(score / 5)} coins · +{Math.round(score / 4)} XP</p>
        <button onClick={start} className="pill-cta pill-cta-hover w-full mt-4">Play again →</button>
      </motion.div>
    );
  }

  return (
    <div className="chunky-card p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="hud-chip text-xs">🎯 {matchedCount / 2}/{cards.length / 2} pairs</span>
        <span className="hud-chip text-xs">🎲 {moves} moves</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            whileHover={!card.flipped && !card.matched ? { scale: 1.05 } : undefined}
            whileTap={{ scale: 0.95 }}
            onClick={() => flip(card.id)}
            disabled={card.flipped || card.matched}
            className="aspect-square rounded-2xl grid place-items-center text-3xl border-2"
            style={{
              background: card.matched ? "#06d6a022" : card.flipped ? "white" : "linear-gradient(135deg,#6c4bf4,#118ab2)",
              borderColor: card.matched ? "#06d6a0" : card.flipped ? "#e2e8f0" : "transparent",
              boxShadow: card.matched ? "0 0 12px #06d6a055" : "0 4px 0 rgba(0,0,0,0.1)",
            }}
          >
            <motion.div animate={{ rotateY: card.flipped || card.matched ? 0 : 180 }} transition={{ duration: 0.3 }}>
              {(card.flipped || card.matched) ? card.emoji : "❓"}
            </motion.div>
          </motion.button>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground font-display mt-2">Find pairs: want/need, save/spend, gain/loss 🧠</p>
    </div>
  );
}
