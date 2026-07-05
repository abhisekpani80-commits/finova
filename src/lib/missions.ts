export type MissionSlug =
  | "lemonade"
  | "piggy-bank"
  | "market-day"
  | "coin-flip"
  | "savings-jar"
  | "trade-or-keep"
  | "budget-blaster"
  | "tree-of-savings"
  | "emergency-fund"
  | "squirrel-stash"
  | "startup-builder"
  | "customer-catcher"
  | "pricing-pro"
  | "stock-climb"
  | "dividend-river"
  | "risk-ranger";

export type MissionWorld = "Money Village" | "Saving Forest" | "Entrepreneur City" | "Investment Mountains";

export type MissionMeta = {
  slug: MissionSlug;
  name: string;
  emoji: string;
  tagline: string;
  concept: string;
  conceptExplain: string;
  world: MissionWorld;
  accent: string;
  gradient: string;
  order: number;
  objectives: string[];
  rewardsPreview: { coins: string; xp: string; stars: string; badge: string };
  tips: Record<string, string[]>;
  duration: string;
  isPremium?: boolean;
  difficulty: 1 | 2 | 3;
  challengeType:
    | "tap"
    | "sort"
    | "shop"
    | "probability"
    | "savings"
    | "barter"
    | "speed-quiz"
    | "growth"
    | "event"
    | "strategy"
    | "slider"
    | "choice"
    | "idle"
    | "allocate";
};

export const WORLD_ORDER: MissionWorld[] = [
  "Money Village",
  "Saving Forest",
  "Entrepreneur City",
  "Investment Mountains",
];

export const WORLD_META: Record<MissionWorld, { emoji: string; accent: string; gradient: string; subtitle: string }> = {
  "Money Village": {
    emoji: "🏘️",
    accent: "#ef476f",
    gradient: "linear-gradient(160deg,#FFD166 0%,#EF476F 100%)",
    subtitle: "Where every adventure begins",
  },
  "Saving Forest": {
    emoji: "🌲",
    accent: "#06d6a0",
    gradient: "linear-gradient(160deg,#06d6a0 0%,#118ab2 100%)",
    subtitle: "Grow what you save",
  },
  "Entrepreneur City": {
    emoji: "🏙️",
    accent: "#118ab2",
    gradient: "linear-gradient(160deg,#118AB2 0%,#6c4bf4 100%)",
    subtitle: "Build businesses of tomorrow",
  },
  "Investment Mountains": {
    emoji: "⛰️",
    accent: "#6c4bf4",
    gradient: "linear-gradient(160deg,#6c4bf4 0%,#1b1b3a 100%)",
    subtitle: "Climb toward long-term wealth",
  },
};

export function getMissionsByWorld(world: MissionWorld): MissionMeta[] {
  return MISSIONS.filter((m) => m.world === world).sort((a, b) => a.order - b.order);
}

export const MISSIONS: MissionMeta[] = [
  {
    slug: "lemonade",
    name: "The Lemonade Stand",
    emoji: "🍋",
    tagline: "Turn $5 into a thriving business.",
    concept: "Investing vs Spending",
    conceptExplain:
      "Spending money makes something fun happen once. Investing money — like buying lemons to make lemonade — turns a little money into MORE money.",
    world: "Money Village",
    accent: "#06d6a0",
    gradient: "linear-gradient(160deg,#FFD166 0%,#EF476F 100%)",
    order: 1,
    challengeType: "tap",
    difficulty: 1,
    objectives: [
      "Pick the smart way to use your $5",
      "Set a fair price for your lemonade",
      "Serve as many customers as you can",
    ],
    rewardsPreview: { coins: "up to +50", xp: "+40 XP", stars: "+2 ⭐", badge: "First Sale 🏅" },
    tips: {
      intro: [
        "Every big business started tiny — even yours!",
        "The secret: use money to MAKE more money.",
      ],
      choice: [
        "A toy is fun once. But lemons + sugar can be turned into DOZENS of cups of lemonade!",
        "That's called INVESTING — spending on something that pays you back.",
      ],
      price: [
        "Too cheap = you barely earn. Too expensive = no one buys.",
        "The sweet spot is called a 'fair price'. It makes customers AND you happy.",
      ],
      sell: [
        "Every tap = one cup sold. Small wins add up fast!",
        "This is called REVENUE — money coming in from your business.",
      ],
      reward: [
        "You did it! You just ran your first business.",
        "Save some, spend some, and reinvest the rest — that's how empires grow.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "piggy-bank",
    name: "Piggy Bank Pursuit",
    emoji: "🐷",
    tagline: "Sort needs from wants and grow your first savings.",
    concept: "Needs vs Wants · Saving",
    conceptExplain:
      "'Needs' are things you truly can't live without — food, bus fare, warm clothes. 'Wants' are lovely extras. Saving means keeping some money for later, not spending it all today.",
    world: "Money Village",
    accent: "#ef476f",
    gradient: "linear-gradient(160deg,#EF476F 0%,#FFD166 100%)",
    order: 2,
    challengeType: "sort",
    difficulty: 1,
    objectives: [
      "Spot the difference between needs and wants",
      "Decide when to save and when to spend",
      "Fill your piggy bank",
    ],
    rewardsPreview: { coins: "up to +30", xp: "+66 XP", stars: "up to +3 ⭐", badge: "Piggy Bank Pro 🏅" },
    tips: {
      intro: [
        "Not every dollar is meant to be spent right away.",
        "Some money is happier waiting in a piggy bank!",
      ],
      sort: [
        "If you'd be in trouble without it, it's usually a NEED.",
        "If it just feels great, it's a WANT — and often better to save for it.",
      ],
      reward: [
        "You saved a bunch! Small savings become BIG savings over time.",
        "That growth is called compound saving — money that grows itself.",
      ],
    },
    duration: "2 min",
  },
  {
    slug: "market-day",
    name: "Market Day Match",
    emoji: "🧺",
    tagline: "Shop smart with a tight $10 budget.",
    concept: "Budgeting",
    conceptExplain:
      "A budget is a plan for your money. You decide what's most important BEFORE you shop, so you don't run out before you get what you actually need.",
    world: "Money Village",
    accent: "#ffd166",
    gradient: "linear-gradient(160deg,#06D6A0 0%,#118AB2 100%)",
    order: 3,
    challengeType: "shop",
    difficulty: 2,
    objectives: [
      "Stay under your $10 budget",
      "Grab all 3 essentials (bread, milk, apples)",
      "Skip the shiny extras that don't fit",
    ],
    rewardsPreview: { coins: "up to +40", xp: "+64 XP", stars: "up to +3 ⭐", badge: "Smart Shopper 🏅" },
    tips: {
      intro: [
        "$10 sounds like a lot… until you start shopping!",
        "Plan first, tap second.",
      ],
      shop: [
        "Grab your family's essentials FIRST — the fancy stuff last.",
        "If it doesn't fit the budget, it doesn't fit the basket.",
      ],
      reward: [
        "You just made a real BUDGET work — that's a grown-up superpower.",
        "Any coins left over? Those go straight into savings!",
      ],
    },
    duration: "2 min",
  },
  {
    slug: "coin-flip",
    name: "Coin Flip Challenge",
    emoji: "🪙",
    tagline: "Learn about chance, risk, and smart bets.",
    concept: "Risk & Probability",
    conceptExplain:
      "Every decision with money has some risk. Smart people don't bet everything — they spread their risk and only gamble what they can afford to lose.",
    world: "Money Village",
    accent: "#ffd166",
    gradient: "linear-gradient(160deg,#FFD166 0%,#118AB2 100%)",
    order: 4,
    challengeType: "probability",
    difficulty: 2,
    objectives: [
      "Understand heads vs tails probability",
      "Make smart bets without losing everything",
      "Build your coin balance across 5 rounds",
    ],
    rewardsPreview: { coins: "up to +60", xp: "+50 XP", stars: "up to +3 ⭐", badge: "Lucky Flipper 🏅" },
    tips: {
      intro: [
        "Coins don't know what side they landed on last time!",
        "Each flip is 50/50 — but how much you bet is YOUR choice.",
      ],
      flip: [
        "Betting everything is exciting but risky. Pros bet only a small part.",
        "The key to wealth: don't lose what you can't afford to lose.",
      ],
      reward: [
        "You learned about RISK! Even pros get it wrong sometimes.",
        "The skill is managing risk — not avoiding it completely.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "savings-jar",
    name: "The Savings Jar",
    emoji: "🫙",
    tagline: "Set a goal, save week by week, and reach it!",
    concept: "Goal-Based Saving",
    conceptExplain:
      "Setting a savings goal makes it easier to resist spending. Every coin you put away today gets you closer to something amazing tomorrow.",
    world: "Money Village",
    accent: "#06d6a0",
    gradient: "linear-gradient(160deg,#06D6A0 0%,#6c4bf4 100%)",
    order: 5,
    challengeType: "savings",
    difficulty: 2,
    objectives: [
      "Pick a savings goal",
      "Resist temptations that try to steal your coins",
      "Fill the jar and reach your goal",
    ],
    rewardsPreview: { coins: "up to +45", xp: "+55 XP", stars: "up to +3 ⭐", badge: "Super Saver 🏅" },
    tips: {
      intro: [
        "A savings goal gives your money a PURPOSE.",
        "When you know why you're saving, it's easier to say no to temptations!",
      ],
      save: [
        "Every coin in the jar is a tiny victory!",
        "Temptations are sneaky — but your goal is stronger.",
      ],
      reward: [
        "You reached your goal! That feeling? That's called DELAYED GRATIFICATION.",
        "People who learn to wait for what they want become very successful.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "trade-or-keep",
    name: "Trade or Keep?",
    emoji: "🤝",
    tagline: "Is this trade fair? You decide!",
    concept: "Value & Bartering",
    conceptExplain:
      "Before money existed, people traded things! A fair trade means both sides get something of equal value. Knowing what things are truly worth is a superpower.",
    world: "Money Village",
    accent: "#118ab2",
    gradient: "linear-gradient(160deg,#118AB2 0%,#6c4bf4 100%)",
    order: 6,
    challengeType: "barter",
    isPremium: true,
    difficulty: 3,
    objectives: [
      "Judge whether a trade is fair",
      "Understand value vs price",
      "Make 5 smart trade decisions",
    ],
    rewardsPreview: { coins: "up to +70", xp: "+60 XP", stars: "up to +3 ⭐", badge: "Master Trader 🏅" },
    tips: {
      intro: [
        "Before money, people swapped things they had for things they needed.",
        "A good trader knows: is what I'm getting WORTH what I'm giving?",
      ],
      trade: [
        "Value isn't always about price — it's about what YOU need most.",
        "If the other person wants your item more than you do, you have the power!",
      ],
      reward: [
        "You just mastered the art of BARTERING!",
        "Every business deal in history started with this same skill.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "budget-blaster",
    name: "Budget Blaster",
    emoji: "💥",
    tagline: "30 seconds. Allocate your income. Go!",
    concept: "Income Allocation",
    conceptExplain:
      "Smart people split their money into buckets: spending, saving, and giving. This is called the 50/30/20 rule — 50% needs, 30% wants, 20% savings.",
    world: "Money Village",
    accent: "#ef476f",
    gradient: "linear-gradient(160deg,#EF476F 0%,#6c4bf4 100%)",
    order: 7,
    challengeType: "speed-quiz",
    isPremium: true,
    difficulty: 3,
    objectives: [
      "Allocate ₹100 across spending, saving, and giving",
      "Answer 8 budget questions in 30 seconds",
      "Score 80% or higher for full stars",
    ],
    rewardsPreview: { coins: "up to +80", xp: "+70 XP", stars: "up to +3 ⭐", badge: "Budget Boss 🏅" },
    tips: {
      intro: [
        "A budget is like a game plan for your money!",
        "Ready? You have 30 seconds — trust your instincts!",
      ],
      quiz: [
        "Speed and accuracy both matter here.",
        "If unsure — think: does this item cost less than half my budget?",
      ],
      reward: [
        "You're a BUDGET BOSS! Most adults can't do that that fast.",
        "Practice this skill and money will never feel scary again.",
      ],
    },
    duration: "2 min",
  },
  // ─────────────────────────────────────────────────────────────
  // SAVING FOREST (world 2) — saving & compound growth
  // ─────────────────────────────────────────────────────────────
  {
    slug: "tree-of-savings",
    name: "Tree of Savings",
    emoji: "🌳",
    tagline: "Plant coins and watch them grow week by week.",
    concept: "Compound Interest",
    conceptExplain:
      "When you save money in a bank, it earns a little extra called interest. Then that interest earns MORE interest. Over time, your money grows like a tree — faster and faster!",
    world: "Saving Forest",
    accent: "#06d6a0",
    gradient: "linear-gradient(160deg,#06d6a0 0%,#118ab2 100%)",
    order: 8,
    challengeType: "growth",
    difficulty: 2,
    objectives: [
      "Plant your starting coins",
      "Watch interest stack over 12 weeks",
      "Reinvest to grow the tree taller",
    ],
    rewardsPreview: { coins: "up to +55", xp: "+60 XP", stars: "up to +3 ⭐", badge: "Compound Climber 🏅" },
    tips: {
      intro: [
        "A coin planted today becomes many coins tomorrow!",
        "Banks pay you INTEREST just for keeping money with them.",
      ],
      grow: [
        "Reinvesting means your interest earns its OWN interest!",
        "The longer you wait, the faster it grows — that's the magic of compounding.",
      ],
      reward: [
        "You just saw COMPOUND INTEREST in action!",
        "This is how the richest people in the world grow their money — slowly, then suddenly.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "emergency-fund",
    name: "Emergency Fund Fort",
    emoji: "🛡️",
    tagline: "Build a safety net before surprises strike!",
    concept: "Emergency Funds",
    conceptExplain:
      "An emergency fund is money you save for surprises — a broken bike, a lost phone, a doctor visit. Smart people keep 3 months of expenses saved, so surprises don't become disasters.",
    world: "Saving Forest",
    accent: "#118ab2",
    gradient: "linear-gradient(160deg,#118ab2 0%,#06d6a0 100%)",
    order: 9,
    challengeType: "event",
    difficulty: 2,
    objectives: [
      "Save 3 months of living costs",
      "Survive surprise expenses",
      "Don't let the fort fall below zero",
    ],
    rewardsPreview: { coins: "up to +50", xp: "+58 XP", stars: "up to +3 ⭐", badge: "Fort Keeper 🏅" },
    tips: {
      intro: [
        "Surprises happen — broken things, sick days, lost stuff.",
        "A strong fort (savings) keeps you safe when they hit!",
      ],
      event: [
        "Don't spend your emergency fund on fun stuff!",
        "If your fort walls crack, rebuild fast before the next surprise.",
      ],
      reward: [
        "Your fort held strong! That's FINANCIAL RESILIENCE.",
        "Adults with emergency funds sleep better — now you know why.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "squirrel-stash",
    name: "Squirrel Stash",
    emoji: "🐿️",
    tagline: "Sort acorns into the right goal jars!",
    concept: "Goal-Based Saving",
    conceptExplain:
      "Smart savers split money into jars: one for short-term goals (a toy), one for medium goals (a bike), one for long-term goals (college). This is called 'envelope budgeting'.",
    world: "Saving Forest",
    accent: "#06d6a0",
    gradient: "linear-gradient(160deg,#06d6a0 0%,#6c4bf4 100%)",
    order: 10,
    challengeType: "sort",
    difficulty: 1,
    objectives: [
      "Drag each acorn to the matching jar",
      "Fill all 3 goal jars before time runs out",
      "Avoid the temptation acorns",
    ],
    rewardsPreview: { coins: "up to +45", xp: "+55 XP", stars: "up to +3 ⭐", badge: "Stash Master 🏅" },
    tips: {
      intro: [
        "Squirrels don't put all their nuts in one tree!",
        "Splitting savings by goal helps you reach them faster.",
      ],
      sort: [
        "Short-term jar = small goals soon. Long-term jar = big goals later.",
        "Temptation acorns look shiny but they slow you down!",
      ],
      reward: [
        "You organized your savings like a pro!",
        "This is how people save for cars, homes, and dreams — one jar at a time.",
      ],
    },
    duration: "2 min",
  },
  // ─────────────────────────────────────────────────────────────
  // ENTREPRENEUR CITY (world 3) — building businesses
  // ─────────────────────────────────────────────────────────────
  {
    slug: "startup-builder",
    name: "Startup Builder",
    emoji: "🚀",
    tagline: "Pick a product, hire a team, balance the books.",
    concept: "Profit & Costs",
    conceptExplain:
      "A business earns revenue (money in) and pays costs (money out). Profit = revenue minus costs. Great entrepreneurs keep costs low and revenue high, so profit grows.",
    world: "Entrepreneur City",
    accent: "#118ab2",
    gradient: "linear-gradient(160deg,#118ab2 0%,#6c4bf4 100%)",
    order: 11,
    challengeType: "strategy",
    difficulty: 3,
    objectives: [
      "Choose a product to sell",
      "Hire the right team within budget",
      "Stay profitable over 5 turns",
    ],
    rewardsPreview: { coins: "up to +75", xp: "+70 XP", stars: "up to +3 ⭐", badge: "Founder 🏅" },
    tips: {
      intro: [
        "Every business has REVENUE (money in) and COSTS (money out).",
        "PROFIT = revenue minus costs. Keep profit positive!",
      ],
      strategy: [
        "Hiring more people raises costs but also output — find the balance.",
        "Don't overspend on marketing if your product isn't ready.",
      ],
      reward: [
        "You ran a profitable startup for 5 turns — that's huge!",
        "Real founders make these calls every single day.",
      ],
    },
    duration: "4 min",
  },
  {
    slug: "customer-catcher",
    name: "Customer Catcher",
    emoji: "🎯",
    tagline: "Catch the right customers with the right sign!",
    concept: "Marketing & Targeting",
    conceptExplain:
      "Marketing is showing the right product to the right people. If you sell skateboards, kids are your audience — not grandparents! Targeting the right customer is everything.",
    world: "Entrepreneur City",
    accent: "#ef476f",
    gradient: "linear-gradient(160deg,#ef476f 0%,#ffd166 100%)",
    order: 12,
    challengeType: "tap",
    difficulty: 2,
    objectives: [
      "Tap customers that match your product",
      "Avoid the wrong audience",
      "Build a combo streak for bonus points",
    ],
    rewardsPreview: { coins: "up to +60", xp: "+62 XP", stars: "up to +3 ⭐", badge: "Marketer 🏅" },
    tips: {
      intro: [
        "Not every customer is YOUR customer!",
        "Show your product only to people who'd love it.",
      ],
      tap: [
        "Match the sign to the crowd — wrong audience = miss.",
        "Combos multiply your score — chain the right catches!",
      ],
      reward: [
        "You learned the #1 rule of marketing: know your audience!",
        "The biggest brands win by targeting, not by chasing everyone.",
      ],
    },
    duration: "2 min",
  },
  {
    slug: "pricing-pro",
    name: "Pricing Pro",
    emoji: "💲",
    tagline: "Find the price that earns the most profit.",
    concept: "Pricing Strategy",
    conceptExplain:
      "Price too low = lots of sales but tiny profit. Price too high = big profit per sale but few buyers. The sweet spot maximizes TOTAL profit — price times quantity sold.",
    world: "Entrepreneur City",
    accent: "#ffd166",
    gradient: "linear-gradient(160deg,#ffd166 0%,#ef476f 100%)",
    order: 13,
    challengeType: "slider",
    difficulty: 2,
    objectives: [
      "Test prices across 3 customer types",
      "Read the demand curve",
      "Lock in the profit-maximizing price",
    ],
    rewardsPreview: { coins: "up to +65", xp: "+64 XP", stars: "up to +3 ⭐", badge: "Pricing Pro 🏅" },
    tips: {
      intro: [
        "Price × Quantity = Revenue. Profit = Revenue − Cost.",
        "The perfect price maximizes profit, not just sales!",
      ],
      slider: [
        "Watch how demand falls as price rises.",
        "Somewhere in the middle, profit peaks — find it!",
      ],
      reward: [
        "You found the sweet spot — that's pricing genius!",
        "Companies like Apple and Netflix tune their prices exactly this way.",
      ],
    },
    duration: "3 min",
  },
  // ─────────────────────────────────────────────────────────────
  // INVESTMENT MOUNTAINS (world 4) — investing & risk
  // ─────────────────────────────────────────────────────────────
  {
    slug: "stock-climb",
    name: "Stock Climb",
    emoji: "📈",
    tagline: "Climb the market — diversify or risk the fall!",
    concept: "Diversification",
    conceptExplain:
      "A stock is a tiny piece of a company. If you buy only one stock and it falls, you fall with it. Spread your money across many stocks = DIVERSIFICATION. Less risk, smoother climb.",
    world: "Investment Mountains",
    accent: "#6c4bf4",
    gradient: "linear-gradient(160deg,#6c4bf4 0%,#1b1b3a 100%)",
    order: 14,
    challengeType: "choice",
    difficulty: 3,
    objectives: [
      "Pick stocks to climb the mountain",
      "Avoid putting everything in one basket",
      "Reach the summit before a crash",
    ],
    rewardsPreview: { coins: "up to +80", xp: "+72 XP", stars: "up to +3 ⭐", badge: "Summit Climber 🏅" },
    tips: {
      intro: [
        "Stocks rise and fall — nobody knows for sure!",
        "Putting all coins in one stock is super risky.",
      ],
      choice: [
        "DIVERSIFY: spread bets so one fall doesn't sink you.",
        "Steady climbers win the mountain — gamblers fall off.",
      ],
      reward: [
        "You reached the summit the smart way!",
        "Investors who diversify sleep well and grow rich slowly.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "dividend-river",
    name: "Dividend River",
    emoji: "💧",
    tagline: "Watch passive income flow into your account.",
    concept: "Passive Income & Dividends",
    conceptExplain:
      "Some stocks pay you a small share of profits every few months — called a DIVIDEND. The more shares you own, the more money flows in, even while you sleep. That's passive income!",
    world: "Investment Mountains",
    accent: "#118ab2",
    gradient: "linear-gradient(160deg,#118ab2 0%,#06d6a0 100%)",
    order: 15,
    challengeType: "idle",
    difficulty: 2,
    objectives: [
      "Buy dividend-paying stocks",
      "Reinvest to grow the river",
      "Fill the income pool before time ends",
    ],
    rewardsPreview: { coins: "up to +70", xp: "+66 XP", stars: "up to +3 ⭐", badge: "River Builder 🏅" },
    tips: {
      intro: [
        "Imagine earning money while you sleep. That's DIVIDEND income!",
        "Buy shares → collect payouts → reinvest → grow.",
      ],
      idle: [
        "Reinvesting dividends is the snowball that built Warren Buffett's fortune.",
        "The longer your river flows, the deeper it gets.",
      ],
      reward: [
        "You built a river of passive income!",
        "Financial freedom = your passive income covers your needs.",
      ],
    },
    duration: "3 min",
  },
  {
    slug: "risk-ranger",
    name: "Risk Ranger",
    emoji: "⚖️",
    tagline: "Balance your portfolio across safe and risky.",
    concept: "Risk vs Reward",
    conceptExplain:
      "Safe investments grow slowly but rarely fall. Risky investments can soar or crash. Smart investors BALANCE: enough safe to sleep well, enough risky to grow fast. This mix is called asset allocation.",
    world: "Investment Mountains",
    accent: "#6c4bf4",
    gradient: "linear-gradient(160deg,#6c4bf4 0%,#ef476f 100%)",
    order: 16,
    challengeType: "allocate",
    difficulty: 3,
    isPremium: true,
    objectives: [
      "Allocate ₹100 across safe, growth, and risky buckets",
      "Survive 5 market events (boom, crash, flat)",
      "End with the highest balanced return",
    ],
    rewardsPreview: { coins: "up to +90", xp: "+78 XP", stars: "up to +3 ⭐", badge: "Risk Ranger 🏅" },
    tips: {
      intro: [
        "Risk and reward are best friends — and worst enemies.",
        "Too safe = slow growth. Too risky = scary falls.",
      ],
      allocate: [
        "Young investors can take more risk; older investors play safer.",
        "Rebalance after big events — don't let one bucket dominate!",
      ],
      reward: [
        "You balanced risk like a hedge fund pro!",
        "Asset allocation drives 90% of long-term returns. You just learned the biggest secret.",
      ],
    },
    duration: "4 min",
  },
];

export const getMission = (slug: string) => MISSIONS.find((m) => m.slug === slug);
