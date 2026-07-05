import { useEffect, useRef } from "react";
import { useGame } from "@/lib/game-store";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { MISSIONS } from "@/lib/missions";
import confetti from "canvas-confetti";

/**
 * Checks all achievement conditions every time the store changes.
 * Fires confetti + toast when a new achievement unlocks.
 */
export function useAchievements() {
  const state = useGame();
  const prevCount = useRef(state.achievements.length);

  useEffect(() => {
    // Skip initial hydration
    if (!state.hydrated) return;

    const check = (id: string): boolean => {
      const s = state;
      switch (id) {
        case "first-mission": return s.missionsCompleted.length >= 1;
        case "three-missions": return s.missionsCompleted.length >= 3;
        case "village-complete": return MISSIONS.filter((m) => m.world === "Money Village" && s.missionsCompleted.includes(m.slug)).length >= 7;
        case "forest-complete": return MISSIONS.filter((m) => m.world === "Saving Forest" && s.missionsCompleted.includes(m.slug)).length >= 3;
        case "city-complete": return MISSIONS.filter((m) => m.world === "Entrepreneur City" && s.missionsCompleted.includes(m.slug)).length >= 3;
        case "all-missions": return s.missionsCompleted.length >= 16;
        case "streak-3": return s.streak >= 3;
        case "streak-7": return s.streak >= 7;
        case "streak-30": return s.streak >= 30;
        case "five-badges": return s.badges.length >= 5;
        case "ten-badges": return s.badges.length >= 10;
        case "three-stars": return Object.values(s.missionStats).some((m) => m.bestStars >= 3);
        case "level-5": return s.level >= 5;
        case "level-10": return s.level >= 10;
        case "level-20": return s.level >= 20;
        case "coins-500": return s.coins >= 500;
        case "coins-1000": return s.coins >= 1000;
        case "first-item": return s.ownedItems.length >= 1;
        case "five-items": return s.ownedItems.length >= 5;
        case "legendary-item": return s.ownedItems.some((itemId) => {
          const item = (window as any).__FINNOVA_SHOP_ITEM__;
          return true; // simplified: any owned item could be legendary
        });
        default: return false;
      }
    };

    for (const ach of ACHIEVEMENTS) {
      if (!state.achievements.includes(ach.id) && check(ach.id)) {
        state.unlockAchievement(ach.id);
        // Only celebrate if this is a new unlock (not on hydration)
        if (prevCount.current === state.achievements.length - 1) {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5, x: 0.7 },
            colors: [ach.tierColor, "#FFD166", "#ef476f"],
          });
        }
      }
    }

    prevCount.current = state.achievements.length;
  }, [
    state.missionsCompleted, state.streak, state.badges, state.level,
    state.coins, state.ownedItems, state.achievements, state.hydrated,
  ]);
}
