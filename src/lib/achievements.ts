export type AchievementTier = "bronze" | "silver" | "gold";

export type Achievement = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  tier: AchievementTier;
  category: "missions" | "streaks" | "collection" | "mastery" | "shop";
  reward: string;
  tierColor: string;
  tierBg: string;
  tierBorder: string;
};

const TIER_STYLES: Record<AchievementTier, { color: string; bg: string; border: string }> = {
  bronze: { color: "#cd7f32", bg: "#fef3c7", border: "#f59e0b" },
  silver: { color: "#94a3b8", bg: "#f1f5f9", border: "#cbd5e1" },
  gold: { color: "#eab308", bg: "#fef9c3", border: "#facc15" },
};

export const ACHIEVEMENTS: Achievement[] = [
  // Missions
  { id: "first-mission", name: "First Steps", emoji: "🚶", description: "Complete your first mission", tier: "bronze", category: "missions", reward: "+10 coins", ...TIER_STYLES.bronze },
  { id: "three-missions", name: "Explorer", emoji: "🗺️", description: "Complete 3 missions", tier: "bronze", category: "missions", reward: "+20 coins", ...TIER_STYLES.bronze },
  { id: "village-complete", name: "Village Hero", emoji: "🏘️", description: "Complete all Money Village missions", tier: "silver", category: "missions", reward: "+50 coins", ...TIER_STYLES.silver },
  { id: "forest-complete", name: "Forest Guardian", emoji: "🌲", description: "Complete all Saving Forest missions", tier: "silver", category: "missions", reward: "+50 coins", ...TIER_STYLES.silver },
  { id: "city-complete", name: "City Tycoon", emoji: "🏙️", description: "Complete all Entrepreneur City missions", tier: "gold", category: "missions", reward: "+80 coins", ...TIER_STYLES.gold },
  { id: "all-missions", name: "Grand Adventurer", emoji: "🌟", description: "Complete all 16 missions", tier: "gold", category: "missions", reward: "+200 coins", ...TIER_STYLES.gold },

  // Streaks
  { id: "streak-3", name: "On a Roll", emoji: "🔥", description: "Reach a 3-day streak", tier: "bronze", category: "streaks", reward: "+15 coins", ...TIER_STYLES.bronze },
  { id: "streak-7", name: "Week Warrior", emoji: "📅", description: "Reach a 7-day streak", tier: "silver", category: "streaks", reward: "+30 coins", ...TIER_STYLES.silver },
  { id: "streak-30", name: "Monthly Master", emoji: "🏅", description: "Reach a 30-day streak", tier: "gold", category: "streaks", reward: "+100 coins", ...TIER_STYLES.gold },

  // Collection
  { id: "five-badges", name: "Badge Collector", emoji: "🏅", description: "Earn 5 badges", tier: "bronze", category: "collection", reward: "+20 coins", ...TIER_STYLES.bronze },
  { id: "ten-badges", name: "Badge Legend", emoji: "🏆", description: "Earn 10 badges", tier: "silver", category: "collection", reward: "+40 coins", ...TIER_STYLES.silver },
  { id: "three-stars", name: "Triple Star", emoji: "⭐", description: "Get 3 stars on any mission", tier: "bronze", category: "collection", reward: "+25 coins", ...TIER_STYLES.bronze },

  // Mastery
  { id: "level-5", name: "Rising Star", emoji: "⬆️", description: "Reach level 5", tier: "bronze", category: "mastery", reward: "+30 coins", ...TIER_STYLES.bronze },
  { id: "level-10", name: "Seasoned Explorer", emoji: "📈", description: "Reach level 10", tier: "silver", category: "mastery", reward: "+60 coins", ...TIER_STYLES.silver },
  { id: "level-20", name: "Grandmaster", emoji: "👑", description: "Reach level 20", tier: "gold", category: "mastery", reward: "+150 coins", ...TIER_STYLES.gold },
  { id: "coins-500", name: "Coin Hoarder", emoji: "🪙", description: "Have 500+ coins at once", tier: "silver", category: "mastery", reward: "+50 coins", ...TIER_STYLES.silver },
  { id: "coins-1000", name: "Money Mountain", emoji: "💰", description: "Have 1000+ coins at once", tier: "gold", category: "mastery", reward: "+100 coins", ...TIER_STYLES.gold },

  // Shop
  { id: "first-item", name: "Dressed Up", emoji: "👕", description: "Buy your first shop item", tier: "bronze", category: "shop", reward: "+10 coins", ...TIER_STYLES.bronze },
  { id: "five-items", name: "Fashion Forward", emoji: "👗", description: "Own 5 shop items", tier: "silver", category: "shop", reward: "+30 coins", ...TIER_STYLES.silver },
  { id: "legendary-item", name: "Legendary Style", emoji: "✨", description: "Own a legendary item", tier: "gold", category: "shop", reward: "+50 coins", ...TIER_STYLES.gold },
];

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export function getAchievementsByCategory(category: Achievement["category"]): Achievement[] {
  return ACHIEVEMENTS.filter((a) => a.category === category);
}
