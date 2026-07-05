import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type WorldId = "forest" | "galaxy" | "islands" | "city";
export type CompanionId = "robot" | "dragon" | "fox" | "owl" | "panda" | "alien";

type State = {
  hydrated: boolean;
  player: { name: string; age: string; parentEmail: string } | null;
  world: WorldId | null;
  companion: { id: CompanionId; name: string } | null;
  coins: number;
  xp: number;
  level: number;
  streak: number;
  stars: number;
  badges: string[];
  missionsCompleted: string[];
  missionStats: Record<string, MissionStat>;
  soundEnabled: boolean;
  onboardingComplete: boolean;
  // Hearts system
  hearts: number;
  maxHearts: number;
  lastHeartRefill: number; // timestamp
  // Daily XP goal
  dailyXp: number;
  dailyGoal: number;
  lastDailyReset: number; // timestamp of last midnight reset
  // Combo multiplier
  comboCount: number;
  // Premium
  isPremium: boolean;
  // Streak calendar - array of date strings "YYYY-MM-DD"
  streakDays: string[];
  lastLoginDate: string;
  // Level up tracking
  justLeveledUp: boolean;
  prevLevel: number;
  // Daily login bonus
  lastBonusClaim: string;
  parentVerified: boolean;
  // Companion customization shop
  ownedItems: string[];
  equippedItems: { hat?: string; cape?: string; glasses?: string; bg?: string };
  // Achievements
  achievements: string[];
  // Mini-game high scores
  miniGameHighScores: Record<string, number>;
};

export type MissionStat = {
  plays: number;
  bestCoins: number;
  bestXp: number;
  bestStars: number;
  totalCoins: number;
  totalXp: number;
  lastPlayedAt: number;
};

type Actions = {
  setPlayer: (p: State["player"]) => void;
  setWorld: (w: WorldId) => void;
  setCompanion: (id: CompanionId, name: string) => void;
  addCoins: (n: number) => void;
  addXp: (n: number) => void;
  addStars: (n: number) => void;
  addBadge: (b: string) => void;
  completeMission: (id: string) => void;
  recordMissionResult: (id: string, r: { coins: number; xp: number; stars: number }) => void;
  setSoundEnabled: (v: boolean) => void;
  finishOnboarding: () => void;
  reset: () => void;
  // Hearts
  loseHeart: () => void;
  refillHearts: () => void;
  // Combo
  incrementCombo: () => void;
  resetCombo: () => void;
  // Premium
  setPremium: (v: boolean) => void;
  // Daily
  checkAndResetDaily: () => void;
  // Level up
  clearLevelUp: () => void;
  // Streak
  recordLogin: () => void;
  // Daily bonus
  claimDailyBonus: () => void;
  verifyParent: (email: string) => void;
  // Shop
  buyItem: (id: string, cost: number) => boolean;
  equipItem: (slot: "hat" | "cape" | "glasses" | "bg", id: string | undefined) => void;
  // Achievements
  unlockAchievement: (id: string) => void;
  // Mini-games
  recordMiniGameScore: (id: string, score: number) => void;
};

const today = () => new Date().toISOString().split("T")[0];

const initial: State = {
  hydrated: false,
  player: null,
  world: null,
  companion: null,
  coins: 0,
  xp: 0,
  level: 1,
  streak: 1,
  stars: 0,
  badges: [],
  missionsCompleted: [],
  missionStats: {},
  soundEnabled: true,
  onboardingComplete: false,
  hearts: 5,
  maxHearts: 5,
  lastHeartRefill: 0,
  dailyXp: 0,
  dailyGoal: 50,
  lastDailyReset: 0,
  comboCount: 0,
  isPremium: false,
  streakDays: [],
  lastLoginDate: "",
  justLeveledUp: false,
  prevLevel: 1,
  lastBonusClaim: "",
  parentVerified: false,
  ownedItems: [],
  equippedItems: {},
  achievements: [],
  miniGameHighScores: {},
};

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useGame = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,
      setPlayer: (p) => set({ player: p }),
      setWorld: (w) => set({ world: w }),
      setCompanion: (id, name) => set({ companion: { id, name } }),
      addCoins: (n) => set({ coins: get().coins + n }),
      addXp: (n) => {
        const state = get();
        const comboBonus = state.comboCount >= 3 ? 2 : 1;
        const actualN = n * comboBonus;
        const xp = state.xp + actualN;
        // Curve: each level needs more XP. level = 1 + floor(sqrt(xp / 50))
        // L1=0, L2=50, L3=200, L4=450, L5=800, L10=4050, L20=18050
        const newLevel = 1 + Math.floor(Math.sqrt(xp / 50));
        const prevLevel = state.level;
        const justLeveledUp = newLevel > prevLevel;
        const dailyXp = state.dailyXp + actualN;
        set({ xp, level: newLevel, justLeveledUp, prevLevel, dailyXp });
      },
      addStars: (n) => set({ stars: get().stars + n }),
      addBadge: (b) =>
        set((s) => (s.badges.includes(b) ? s : { badges: [...s.badges, b] })),
      completeMission: (id) =>
        set((s) =>
          s.missionsCompleted.includes(id)
            ? s
            : { missionsCompleted: [...s.missionsCompleted, id] },
        ),
      recordMissionResult: (id, r) =>
        set((s) => {
          const prev = s.missionStats[id] ?? {
            plays: 0, bestCoins: 0, bestXp: 0, bestStars: 0,
            totalCoins: 0, totalXp: 0, lastPlayedAt: 0,
          };
          const next: MissionStat = {
            plays: prev.plays + 1,
            bestCoins: Math.max(prev.bestCoins, r.coins),
            bestXp: Math.max(prev.bestXp, r.xp),
            bestStars: Math.max(prev.bestStars, r.stars),
            totalCoins: prev.totalCoins + r.coins,
            totalXp: prev.totalXp + r.xp,
            lastPlayedAt: Date.now(),
          };
          return { missionStats: { ...s.missionStats, [id]: next } };
        }),
      setSoundEnabled: (v) => set({ soundEnabled: v }),
      finishOnboarding: () => set({ onboardingComplete: true }),
      reset: () => set({ ...initial, hydrated: true }),

      // Hearts
      loseHeart: () => {
        const { hearts, isPremium } = get();
        if (isPremium) return; // Premium = unlimited hearts
        if (hearts > 0) set({ hearts: hearts - 1 });
      },
      refillHearts: () => set({ hearts: get().maxHearts, lastHeartRefill: Date.now() }),

      // Combo
      incrementCombo: () => set({ comboCount: get().comboCount + 1 }),
      resetCombo: () => set({ comboCount: 0 }),

      // Premium
      setPremium: (v) => set({ isPremium: v, hearts: v ? 999 : get().maxHearts }),

      // Daily reset
      checkAndResetDaily: () => {
        const todayStr = today();
        const state = get();
        const lastReset = new Date(state.lastDailyReset);
        const lastResetDay = lastReset.toISOString().split("T")[0];
        if (lastResetDay !== todayStr) {
          set({
            dailyXp: 0,
            lastDailyReset: Date.now(),
            hearts: state.isPremium ? 999 : state.maxHearts,
          });
        }
      },

      // Level up
      clearLevelUp: () => set({ justLeveledUp: false }),

      // Streak
      recordLogin: () => {
        const todayStr = today();
        const state = get();
        if (state.lastLoginDate === todayStr) return; // Already recorded today

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        const isConsecutive = state.lastLoginDate === yesterdayStr;
        const newStreak = isConsecutive ? state.streak + 1 : 1;
        const newStreakDays = [...state.streakDays.slice(-29), todayStr]; // keep last 30 days

        set({
          streak: newStreak,
          streakDays: newStreakDays,
          lastLoginDate: todayStr,
        });
      },

      // Daily bonus
      claimDailyBonus: () => {
        const todayStr = today();
        const state = get();
        if (state.lastBonusClaim === todayStr) return;
        const bonus = 15 + Math.floor(state.streak / 3) * 5; // Scale with streak
        set({
          coins: state.coins + bonus,
          lastBonusClaim: todayStr,
        });
      },
      verifyParent: (email) => {
        const state = get();
        set({
          parentVerified: true,
          player: state.player ? { ...state.player, parentEmail: email } : { name: "Explorer", age: "9", parentEmail: email },
        });
      },

      // Shop — buy an item if affordable and not owned. Returns true on success.
      buyItem: (id, cost) => {
        const state = get();
        if (state.ownedItems.includes(id)) return true; // already owned
        if (state.coins < cost) return false;
        set({
          coins: state.coins - cost,
          ownedItems: [...state.ownedItems, id],
        });
        return true;
      },

      // Shop — equip / unequip an item in a slot
      equipItem: (slot, id) => {
        const state = get();
        // If id is undefined, unequip the slot
        const nextEquipped = { ...state.equippedItems };
        if (id === undefined) {
          delete nextEquipped[slot];
        } else {
          nextEquipped[slot] = id;
        }
        set({ equippedItems: nextEquipped });
      },

      // Achievements — idempotent unlock
      unlockAchievement: (id) => {
        const state = get();
        if (state.achievements.includes(id)) return;
        set({ achievements: [...state.achievements, id] });
      },

      // Mini-games — record a score if it beats the previous best
      recordMiniGameScore: (id, score) => {
        const state = get();
        const prev = state.miniGameHighScores[id] ?? 0;
        if (score <= prev) return;
        set({ miniGameHighScores: { ...state.miniGameHighScores, [id]: score } });
      },
    }),
    {
      name: "finnova-game",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (noopStorage as unknown as Storage),
      ),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    },
  ),
);
