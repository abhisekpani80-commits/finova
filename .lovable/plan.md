
# FINNOVA — MVP Plan

An adventure, not a course. Full onboarding (Splash → Dashboard) plus one playable first mission. Client-side only. Pixar-soft illustrated look. Framer Motion for all the life.

## Experience flow

```text
Splash → Welcome → Sign Up → Choose World → Choose Companion →
Name Companion → Companion Intro → Roadmap Reveal → Tutorial →
Dashboard → First Mission (playable) → Reward Screen → back to Dashboard
```

Every transition is animated. No hard route swaps — cross-fades, camera pans, particle bursts.

## Creative direction

- **Vibe**: Nintendo warmth + Duolingo friendliness + Pixar soft-3D render + Disney story beats. Never school.
- **Palette (game-like, warm+punchy)**:
  - Sun `#FFD166` · Coral `#EF476F` · Mint `#06D6A0` · Sky `#118AB2`
  - Deep base `#1B1B3A` for space/night scenes · Cream `#FFF8EC` for cards
  - Gradient tokens: `--gradient-sunrise`, `--gradient-galaxy`, `--gradient-forest`, `--gradient-ocean` (one per world)
  - Glow shadows: `--shadow-glow-coin`, `--shadow-glow-xp`, `--shadow-companion`
- **Typography**:
  - Display: **Fredoka** (rounded, chunky, friendly) — headlines, world names, CTA
  - Body: **Nunito** (soft, legible for kids) — everything else
  - Numeric HUD (coins/XP): **Fredoka** semibold, tabular
- **Radius**: pill CTAs (`rounded-full`), chunky `rounded-3xl` cards, no sharp corners anywhere.
- **Shadows**: soft, colored, offset-y — no flat gray drop shadows.
- **Illustration**: AI-generated soft-3D PNGs (Pixar/Duolingo mascot feel) for worlds and companions. Transparent PNGs for mascots so they float over animated backdrops.

## Screens

### 1. Splash
Logo scales in with sparkle burst. Tiny companion silhouette runs across the bottom. Rotating loader copy ("Preparing your adventure…", "Building your world…", "Your companion is getting ready…"). Auto-advances after ~2.5s.

### 2. Welcome
Big Fredoka headline "Welcome to FINNOVA". Subhead: "Every great investor, entrepreneur and inventor starts somewhere." Floating coins, stars, and a parallax world silhouette. Single pill CTA: **Start Adventure**.

### 3. Sign Up
One field at a time with a bouncy progress bar (companion mascot walking along it). Fields: Name, Age, Parent Email, Password. Confetti micro-burst on each valid entry. Stored in localStorage.

### 4. Choose Your World
Full-bleed carousel of 4 animated world cards. Each card is a living scene:
- 🌳 **Money Forest** — parallax trees, drifting leaves, fireflies at dusk
- 🚀 **Galaxy Economy** — orbiting planets, twinkling stars, comet streak
- 🏝️ **Treasure Islands** — waves, palm sway, seagulls, treasure glint
- 🌆 **Future Smart City** — neon signs pulsing, drones flying, day/night cycle
Swipe/arrow nav. Ambient sound toggle (muted by default — browser autoplay). "Enter World" CTA.

### 5. Choose Companion
Six mascots on a curved shelf. Hover/tap → mascot jumps, waves, shows personality tagline ("I love solving puzzles!"). Tiny Robot, Baby Dragon, Fox, Baby Owl, Red Panda, Space Alien. Selected mascot floats to center, others fade.

### 6. Name Companion
Companion sits in center blinking. Text input with suggested names as tappable chips (Spark, Nova, Lumi, Bolt, Milo, Zippy). Live preview: as the child types, a speech bubble above the companion updates: "Hi, I'm ___!"

### 7. Companion Intro
Scripted animation sequence (staggered Framer Motion):
- Companion jumps → "Woooo!"
- Waves → "Hi!"
- Speech bubble → "My name is {name}!"
- Confetti + "I'll help you become an amazing entrepreneur!"
- CTA: "Let's go!"

### 8. Roadmap Reveal
Vertical scrollable illustrated journey map. Camera slowly pans as user scrolls. Checkpoints: Money Village → Saving Forest → Entrepreneur City → Investment Mountains → Startup Valley → Innovation Galaxy → Young Shark Arena. First glows and pulses; rest are behind clouds/fog with lock icons. Companion walks up to the first checkpoint.

### 9. Tutorial + First Mission (playable)
Short guided mission inside **Money Village**: "The Lemonade Stand".
- 3 mini-interactions:
  1. **Choice quiz**: "You have $5. Do you buy lemons or a toy?" — tap right answer, companion cheers, +10 coins fly to HUD.
  2. **Drag-to-price**: slider sets lemonade price, shows projected profit — earns ⭐.
  3. **Tap-to-sell**: tap customers as they appear for 15s — earns XP bar fill.
- **Reward screen**: treasure chest shakes → opens with light burst → shows Coins, XP, ⭐, and first Badge ("First Sale"). Level-up animation.

### 10. Dashboard
Game HUD, not admin panel. Layout:
- Top bar: avatar + name, streak 🔥, coins 🪙, XP bar, gem count
- Center hero: current world backdrop (animated), companion idle-animating, "Continue Adventure" CTA on next checkpoint
- Left: today's quest card, daily challenge card
- Right: treasure chest (opens once/day), upcoming unlock preview
- Bottom: mini roadmap strip, achievements row, friend leaderboard (stubbed with fun fake friends), pet companion status
- Ambient floating particles, day/night tint based on local time

## Technical implementation

Stack already in place: TanStack Start, React 19, Tailwind v4, shadcn.

**Add:**
- `framer-motion` for all animation
- `@fontsource/fredoka`, `@fontsource/nunito` (imported in `src/start.ts` or root)
- `canvas-confetti` for celebration bursts
- `zustand` for game state (player, companion, world, coins, XP, streak, unlocked checkpoints) with `persist` middleware → localStorage

**Design system (`src/styles.css`):**
- Extend `@theme` with world palettes, gradient tokens, glow shadows, custom radii
- Map Fredoka/Nunito to `--font-display` / `--font-body`
- Add `@utility` classes: `.hud-chip`, `.pill-cta`, `.world-card`, `.mascot-shadow`
- Custom keyframes: `float`, `bob`, `sparkle`, `coin-pop`, `xp-fill`, `chest-shake`

**Route tree (`src/routes/`):**
```text
__root.tsx              (fonts, providers, ambient audio context)
index.tsx               → Splash (auto-advances to /welcome)
welcome.tsx
signup.tsx
onboarding.world.tsx    → Choose World
onboarding.companion.tsx → Choose + Name + Intro (sub-steps in one route, animated)
onboarding.roadmap.tsx  → Roadmap reveal
mission.lemonade.tsx    → First mission (multi-step)
dashboard.tsx           → Home HUD
```
Every route sets its own head() with distinct title/description/OG copy.

**State (Zustand store, persisted):**
```ts
{ player: {name, age, avatar}, companion: {species, name}, world: 'forest'|'galaxy'|'islands'|'city',
  progress: {coins, xp, level, streak, badges[], unlockedCheckpoints[]},
  onboardingStep, missionsCompleted[] }
```

**Assets:**
- 4 world hero illustrations (generated, Pixar-soft, 1536×1024)
- 6 companion mascots (generated, transparent PNG, expressive)
- Roadmap background (generated, tall vertical panorama)
- Lemonade mission scene (generated)
- Small SVG particles (coin, star, sparkle, leaf) authored inline

**Animation patterns:**
- Page transitions via `AnimatePresence` on the router outlet with cross-fade + slight y-slide
- Companion floats using infinite `y: [0,-8,0]` loop
- Coins fly from action point → HUD counter via `motion.div` with computed path
- Treasure chest: shake → burst → scale-in reward card (staggered children)
- Roadmap scroll: `useScroll` + `useTransform` for parallax layers

## Out of scope for this MVP

- Real auth / parent accounts / email verification
- Actual lesson content beyond the one Lemonade mission
- Sound design (add ambient audio toggle wired but silent — libraries out of scope for first pass)
- Additional missions on the roadmap (locked, teaser only)
- Multiplayer/leaderboard backend (stubbed with mock data)

## Definition of done

- A child can go from cold open to finishing the Lemonade Stand mission and landing on the Dashboard with earned coins/XP/badge persisted across refresh.
- Every screen has at least one motion element that makes it feel alive.
- No screen reads as a "form" or "lesson list". No default shadcn card looks unchanged.
- All copy uses adventure language ("mission", "companion", "world"), never "module/lesson/course".
