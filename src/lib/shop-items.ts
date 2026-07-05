export type Rarity = "common" | "rare" | "legendary";

export type ShopSlot = "hat" | "cape" | "glasses" | "bg";

export type ShopItem = {
  id: string;
  name: string;
  emoji: string;
  slot: ShopSlot;
  cost: number;
  rarity: Rarity;
  isPremium?: boolean;
  description: string;
  rarityColor: string;
  rarityBg: string;
  rarityBorder: string;
};

export const RARITY_STYLES: Record<Rarity, { color: string; bg: string; border: string; label: string }> = {
  common: { color: "#94a3b8", bg: "#f1f5f9", border: "#cbd5e1", label: "Common" },
  rare: { color: "#118ab2", bg: "#e0f2fe", border: "#7dd3fc", label: "Rare" },
  legendary: { color: "#6c4bf4", bg: "#ede9fe", border: "#c4b5fd", label: "Legendary" },
};

export const SHOP_ITEMS: ShopItem[] = [
  // HATS
  { id: "hat-crown", name: "Golden Crown", emoji: "👑", slot: "hat", cost: 100, rarity: "legendary", description: "Rule the adventure!", ...RARITY_STYLES.legendary },
  { id: "hat-top", name: "Top Hat", emoji: "🎩", slot: "hat", cost: 40, rarity: "rare", description: "Dapper and smart.", ...RARITY_STYLES.rare },
  { id: "hat-cap", name: "Baseball Cap", emoji: "🧢", slot: "hat", cost: 20, rarity: "common", description: "Cool and casual.", ...RARITY_STYLES.common },
  { id: "hat-grad", name: "Graduation Cap", emoji: "🎓", slot: "hat", cost: 50, rarity: "rare", description: "Smartest in class!", ...RARITY_STYLES.rare },
  { id: "hat-cowboy", name: "Cowboy Hat", emoji: "🤠", slot: "hat", cost: 30, rarity: "common", description: "Yeehaw partner!", ...RARITY_STYLES.common },
  { id: "hat-wizard", name: "Wizard Hat", emoji: "🧙", slot: "hat", cost: 80, rarity: "legendary", isPremium: true, description: "Magical powers!", ...RARITY_STYLES.legendary },

  // CAPES
  { id: "cape-hero", name: "Hero Cape", emoji: "🦸", slot: "cape", cost: 60, rarity: "rare", description: "Save the day!", ...RARITY_STYLES.rare },
  { id: "cape-scarf", name: "Cozy Scarf", emoji: "🧣", slot: "cape", cost: 25, rarity: "common", description: "Warm and fuzzy.", ...RARITY_STYLES.common },
  { id: "cape-super", name: "Superhero Cape", emoji: "🦹", slot: "cape", cost: 45, rarity: "rare", description: "Up, up, and away!", ...RARITY_STYLES.rare },
  { id: "cape-dragon", name: "Dragon Wings", emoji: "🐲", slot: "cape", cost: 90, rarity: "legendary", isPremium: true, description: "Fly high!", ...RARITY_STYLES.legendary },

  // GLASSES
  { id: "glasses-cool", name: "Cool Shades", emoji: "🕶️", slot: "glasses", cost: 30, rarity: "common", description: "Deal with it.", ...RARITY_STYLES.common },
  { id: "glasses-nerd", name: "Nerd Glasses", emoji: "🤓", slot: "glasses", cost: 15, rarity: "common", description: "Smart look!", ...RARITY_STYLES.common },
  { id: "glasses-monocle", name: "Monocle", emoji: "🧐", slot: "glasses", cost: 55, rarity: "rare", description: "Very fancy.", ...RARITY_STYLES.rare },
  { id: "glasses-heart", name: "Heart Glasses", emoji: "💖", slot: "glasses", cost: 70, rarity: "legendary", isPremium: true, description: "See with love!", ...RARITY_STYLES.legendary },

  // BACKGROUNDS
  { id: "bg-rainbow", name: "Rainbow", emoji: "🌈", slot: "bg", cost: 40, rarity: "rare", description: "A colorful backdrop.", ...RARITY_STYLES.rare },
  { id: "bg-sparkle", name: "Sparkle", emoji: "✨", slot: "bg", cost: 20, rarity: "common", description: "Shine bright!", ...RARITY_STYLES.common },
  { id: "bg-moon", name: "Moonlight", emoji: "🌙", slot: "bg", cost: 50, rarity: "rare", description: "Night time vibes.", ...RARITY_STYLES.rare },
  { id: "bg-galaxy", name: "Galaxy", emoji: "🌌", slot: "bg", cost: 100, rarity: "legendary", isPremium: true, description: "Out of this world!", ...RARITY_STYLES.legendary },
];

export function getShopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}

export function getItemsBySlot(slot: ShopSlot): ShopItem[] {
  return SHOP_ITEMS.filter((item) => item.slot === slot);
}
