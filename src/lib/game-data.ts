import worldForest from "@/assets/world-forest.jpg";
import worldGalaxy from "@/assets/world-galaxy.jpg";
import worldIslands from "@/assets/world-islands.jpg";
import worldCity from "@/assets/world-city.jpg";
import mascotRobot from "@/assets/mascot-robot.png";
import mascotDragon from "@/assets/mascot-dragon.png";
import mascotFox from "@/assets/mascot-fox.png";
import mascotOwl from "@/assets/mascot-owl.png";
import mascotPanda from "@/assets/mascot-panda.png";
import mascotAlien from "@/assets/mascot-alien.png";
import type { CompanionId, WorldId } from "./game-store";

export const WORLDS: Array<{
  id: WorldId;
  name: string;
  emoji: string;
  tagline: string;
  desc: string;
  img: string;
  gradient: string;
  accent: string;
  atmosphere: string[];
  arrivalLine: string;
  portalLabel: string;
}> = [
  {
    id: "forest",
    name: "Money Forest",
    emoji: "🌳",
    tagline: "Grow what you save.",
    desc: "A living forest where every coin you plant sprouts new growth.",
    img: worldForest,
    gradient: "linear-gradient(160deg, #06d6a0 0%, #118ab2 100%)",
    accent: "#06d6a0",
    atmosphere: ["fireflies", "golden wind", "coin blossoms", "whispering trees"],
    arrivalLine: "Fireflies gather when brave explorers arrive.",
    portalLabel: "Step into the forest gate",
  },
  {
    id: "galaxy",
    name: "Galaxy Economy",
    emoji: "🚀",
    tagline: "Explore the economy of tomorrow.",
    desc: "Hop between planets where robots trade ideas across the stars.",
    img: worldGalaxy,
    gradient: "linear-gradient(160deg, #6c4bf4 0%, #1b1b3a 100%)",
    accent: "#6c4bf4",
    atmosphere: ["nebulas", "meteor trails", "floating labs", "soft synth lights"],
    arrivalLine: "Stars tilt closer when a new captain enters.",
    portalLabel: "Board the galaxy gate",
  },
  {
    id: "islands",
    name: "Treasure Islands",
    emoji: "🏝️",
    tagline: "Chart a course to hidden treasure.",
    desc: "Trade, explore, and discover the value of every map you draw.",
    img: worldIslands,
    gradient: "linear-gradient(160deg, #ffd166 0%, #ef476f 100%)",
    accent: "#ef476f",
    atmosphere: ["sunset waves", "singing parrots", "secret caves", "glittering water"],
    arrivalLine: "The tide carries a new legend to shore.",
    portalLabel: "Sail through the island gate",
  },
  {
    id: "city",
    name: "Future Smart City",
    emoji: "🌆",
    tagline: "Build the businesses of tomorrow.",
    desc: "Launch startups, invent ideas, and shape a city that thinks.",
    img: worldCity,
    gradient: "linear-gradient(160deg, #ef476f 0%, #6c4bf4 100%)",
    accent: "#ef476f",
    atmosphere: ["flying traffic", "hologram rain", "neon plazas", "drone lanterns"],
    arrivalLine: "The skyline flickers alive for bold inventors.",
    portalLabel: "Leap through the city gate",
  },
];

export const COMPANIONS: Array<{
  id: CompanionId;
  name: string;
  emoji: string;
  trait: string;
  quote: string;
  img: string;
  color: string;
  intro: string;
  trick: string;
  greeting: string;
}> = [
  {
    id: "robot",
    name: "Tiny Robot",
    emoji: "🤖",
    trait: "Curious and clever",
    quote: "I love solving puzzles!",
    img: mascotRobot,
    color: "#118ab2",
    intro: "Builds tiny gadgets from loose gears and bright ideas.",
    trick: "Projects a spinning map of your next big idea.",
    greeting: "Systems ready. Adventure mode: ON.",
  },
  {
    id: "dragon",
    name: "Baby Dragon",
    emoji: "🐉",
    trait: "Protector of treasure",
    quote: "I get stronger as you learn!",
    img: mascotDragon,
    color: "#06d6a0",
    intro: "Hatches sparkling plans and guards every brave choice.",
    trick: "Sneezes a puff of glitter that turns into a treasure trail.",
    greeting: "I can smell treasure and courage.",
  },
  {
    id: "fox",
    name: "Clever Fox",
    emoji: "🦊",
    trait: "Sharp business mind",
    quote: "Let's make a great deal!",
    img: mascotFox,
    color: "#ef476f",
    intro: "Dashes ahead to sniff out deals, clues, and shortcuts.",
    trick: "Flips a coin, catches it, and grins like a champion.",
    greeting: "Fast paws, faster plans. Ready?",
  },
  {
    id: "owl",
    name: "Baby Owl",
    emoji: "🦉",
    trait: "Wise and patient",
    quote: "I know financial secrets!",
    img: mascotOwl,
    color: "#c98a2f",
    intro: "Glides in with secret knowledge tucked beneath each wing.",
    trick: "Unfurls glowing books that orbit like moons.",
    greeting: "The map already likes you.",
  },
  {
    id: "panda",
    name: "Red Panda",
    emoji: "🐼",
    trait: "Playful collector",
    quote: "Coins are my favorite!",
    img: mascotPanda,
    color: "#ef476f",
    intro: "Trips into treasure piles, then somehow lands smiling on top.",
    trick: "Juggles coins until one bursts into confetti.",
    greeting: "I saved you the shiny stuff.",
  },
  {
    id: "alien",
    name: "Space Alien",
    emoji: "👽",
    trait: "Learning Earth's economy",
    quote: "Beep! Teach me too!",
    img: mascotAlien,
    color: "#06d6a0",
    intro: "Floats upside down and treats every mission like a cosmic mystery.",
    trick: "Summons tiny hovering satellites that cheer for you.",
    greeting: "Earth money adventure detected.",
  },
];

export const COMPANION_NAMES = ["Spark", "Nova", "Lumi", "Bolt", "Milo", "Zippy"];

export const CHECKPOINTS = [
  {
    id: "money-village",
    name: "Money Village",
    icon: "01",
    unlocked: true,
    current: true,
    subtitle: "Your first market day",
    mood: "Lantern shops, friendly stalls, and your first brave sale.",
    accent: "#ef476f",
  },
  {
    id: "saving-forest",
    name: "Saving Forest",
    icon: "02",
    unlocked: false,
    current: false,
    subtitle: "Plant coins, grow patience",
    mood: "Golden leaves rustle above jars of future dreams.",
    accent: "#06d6a0",
  },
  {
    id: "entrepreneur-city",
    name: "Entrepreneur City",
    icon: "03",
    unlocked: false,
    current: false,
    subtitle: "Invent and build",
    mood: "Bright rooftops buzz with ideas waiting to launch.",
    accent: "#118ab2",
  },
  {
    id: "investment-mountains",
    name: "Investment Mountains",
    icon: "04",
    unlocked: false,
    current: false,
    subtitle: "Think long term",
    mood: "Snowy peaks hide patient treasure above the clouds.",
    accent: "#6c4bf4",
  },
  {
    id: "startup-valley",
    name: "Startup Valley",
    icon: "05",
    unlocked: false,
    current: false,
    subtitle: "Team up and test ideas",
    mood: "Balloons drift above workshops full of prototypes.",
    accent: "#ffd166",
  },
  {
    id: "innovation-galaxy",
    name: "Innovation Galaxy",
    icon: "06",
    unlocked: false,
    current: false,
    subtitle: "Dream beyond the map",
    mood: "Whole planets glow with inventions still to come.",
    accent: "#6c4bf4",
  },
  {
    id: "young-shark-arena",
    name: "Young Shark Arena",
    icon: "07",
    unlocked: false,
    current: false,
    subtitle: "Show what you built",
    mood: "A legendary stage for your boldest ideas.",
    accent: "#ef476f",
  },
];

export function getWorld(id: WorldId | null) {
  return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
}

export function getCompanion(id: CompanionId | null | undefined) {
  return COMPANIONS.find((c) => c.id === id) ?? COMPANIONS[0];
}

/**
 * Derive checkpoint unlock status from player progress.
 * `worldCompletion` maps world name → # of missions completed there.
 * Returns: "done" | "current" | "locked"
 */
export function getCheckpointStatus(
  checkpointId: string,
  worldCompletion: Record<string, number>,
): "done" | "current" | "locked" {
  const CHECKPOINT_WORLD: Record<string, string> = {
    "money-village": "Money Village",
    "saving-forest": "Saving Forest",
    "entrepreneur-city": "Entrepreneur City",
    "investment-mountains": "Investment Mountains",
    "startup-valley": "Entrepreneur City",
    "innovation-galaxy": "Investment Mountains",
    "young-shark-arena": "Investment Mountains",
  };
  const world = CHECKPOINT_WORLD[checkpointId] ?? "Money Village";
  const count = worldCompletion[world] ?? 0;

  if (checkpointId === "money-village") {
    return count > 0 ? "done" : "current";
  }
  if (count === 0) return "locked";
  return count >= 2 ? "done" : "current";
}
