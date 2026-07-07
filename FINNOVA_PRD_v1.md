# FINNOVA — Product Requirements Document
**Version:** 1.0  
**Owner:** Abhisek Pani  
**Last Updated:** July 2026  
**Status:** Draft for build planning

---

## 1. Problem Statement

Indian children aged 9–15 have near-zero structured exposure to money, business, or entrepreneurial thinking before adulthood. What exists today is one of two failures:

1. **Lecture-based finance content** (YouTube explainers, textbook chapters) — kids don't engage because there's no stake, no decision, no consequence.
2. **Generic edtech gamification** (badges + quizzes bolted onto lessons) — kids see through the wrapper immediately; it still feels like homework.

**The gap:** No product makes a child *feel* the consequence of a financial decision they made themselves, at an age where that lesson compounds for 40+ years.

---

## 2. Hypothesis (Not a Conclusion)

> If we let kids run a simulated business with real trade-offs and visible consequences, they will absorb financial literacy as a side effect of play — not as the stated goal.

This is a hypothesis, not a fact. It needs to survive contact with real kids before we scale it. Section 10 defines exactly how we'll test it before committing to full build.

**What would falsify this hypothesis:**
- Kids treat the simulation like a chore and disengage within 2 sessions (would mean the "fun-first" framing failed)
- Parents don't perceive value without visible "lessons" (would mean we need explicit labeling that undercuts the fun-first design)
- Kids can win without understanding the underlying concept (would mean the simulation isn't actually teaching anything — it's just a game with a finance skin)

---

## 3. The Core Design Tension (Read This Before Anything Else)

**9–11 and 12–15 are not the same user.** Treating them as one age band is the single biggest risk in this PRD.

| Dimension | Ages 9–11 | Ages 12–15 |
|---|---|---|
| Motivation | Guided discovery, delight, companion bond | Status, competition, autonomy, peer comparison |
| Tolerance for "cute" | High | Low — reads as childish, causes uninstall |
| Failure tolerance | Needs protection from real failure | Wants real stakes, real leaderboard, real risk |
| Session trigger | Parent-prompted or companion notification | Peer-driven (friend beat me, group chat flex) |
| Money mental model | Concrete (coins, allowance) | Abstract (starting to understand credit, investing, career) |

**Decision:** One backend, one economy engine, one account system. **Two front-end experience modes** selected at signup based on age, sharing the same underlying simulation logic but differing completely in visual language, copy tone, and social mechanics.

- **Mode: Explorer** (ages 9–11) — companion-led, narrative, protected failure
- **Mode: Founder** (ages 12–15) — leaderboard-led, peer competition, real stakes framing, no mascot

This is a testable design decision, not a certainty. If early cohort data shows 12-year-olds prefer Explorer mode, the age cutoff moves — but the *two-mode split itself* should hold regardless of where the exact line falls, because the underlying tension (protection vs. status) doesn't disappear at any single age.

---

## 4. Goals

### Primary Goal
Prove that a simulation-first (not lecture-first) product produces measurably higher engagement and concept retention than existing finance-for-kids content.

### Secondary Goals
- Build a defensible engagement moat (weekly live competition) that a curriculum-only competitor cannot copy by just writing better content
- Create a B2C→B2B2C path: prove engagement with individual users first, then use that data to sell school partnerships (schools want proof, not promises)

### Explicit Non-Goals (for V1)
- Not building a full LMS with teacher dashboards — that's a school-sales feature for later, not core product
- Not attempting real-money integration (UPI, actual investing) — regulatory and safety risk too high for V1
- Not trying to cover the full FINNOVA curriculum PDF's four modules in one release — that's V3 thinking disguised as V1 scope

---

## 5. Target Users

### Primary: The Child
- Explorer Mode: Ages 9–11, urban/semi-urban India, English or Hindi-medium, owns or shares a parent's smartphone
- Founder Mode: Ages 12–15, same geography, more likely to have their own device, active on social media already

### Secondary: The Parent (actual paying customer)
- Middle-income Indian household, already spending on tuition/extracurriculars
- Motivated by: visible skill-building, fear of child being "left behind," genuine belief financial literacy matters
- Skeptical of: another subscription, another screen-time app, unclear ROI

**Critical distinction:** the child is the user, the parent is the customer. Every monetization decision must answer to the parent's trust, every engagement decision must answer to the child's attention. These sometimes conflict — flagged where relevant below.

---

## 6. Core Product: The Business Simulation Engine

This is the product. Everything else (companion, UI skin, story) is presentation layer on top of this engine.

### 6.1 The Three Loops

**Core loop (daily, ~15 min):** Run your business today — set price, decide inventory/output, respond to one random event, see today's outcome.

**Meta loop (weeks):** Business grows in complexity — unlock new business types, hire help, expand — building toward a visible long-term goal.

**Social loop (ongoing):** Compete against real peers — friend leaderboard (Explorer) or public regional leaderboard (Founder) — with a weekly live market event as the anchor ritual.

Without the social loop, this is just a single-player game that gets abandoned after a week — this is the standard failure mode of solo simulation apps. The weekly live event is the retention mechanic, not a nice-to-have feature.

### 6.2 Five Progressive Stages (Shared Logic, Mode-Specific Skin)

| Stage | Business Type | New Mechanic Introduced | Concept Taught |
|---|---|---|---|
| 1 | Lemonade Stand | Pricing, location choice | Supply/demand, margin |
| 2 | Market Stall | Inventory risk, hiring | Fixed vs variable cost, waste |
| 3 | Small Shop | Rent (fixed overhead), marketing spend | CAC, reputation, consistency |
| 4 | Online Business | Zero marginal cost, platform fees | Scale economics, IP, passive income |
| 5 | Investor Mode | Portfolio allocation across AI-run businesses | Risk/return, diversification, compounding |

Each stage ≈ 3 sessions × 20 min = 60 min. Five stages = 5 hours of core content, matching your original ask. Detailed session-by-session breakdown is in the separate content design doc (already produced in this conversation) — this PRD references it rather than duplicating it.

### 6.3 Mode Differences at the Same Mechanical Layer

| Element | Explorer (9–11) | Founder (12–15) |
|---|---|---|
| Guide | Companion character (chosen, named) | "Mentor" — text-based, minimal presence, more peer-tone |
| Failure state | Soft — companion reframes loss as learning | Real — shown on leaderboard, visible to peers |
| Social proof | Friend list only, private | Public regional leaderboard, shareable results |
| Visual language | Bright, illustrated, game-like | Cleaner, more "app-like," closer to a trading/business dashboard aesthetic |
| Copy tone | "Your companion is proud of you!" | "You beat 340 people in your city this week." |
| Notification style | Companion messages | Leaderboard movement alerts, streak-at-risk alerts |

**Open question needing real data, not assumption:** does a 12-year-old identify with Founder mode or feel it's "for older kids I'm not yet"? This needs testing with actual 12–13 year olds before locking the age cutoff — my instinct says 12 is borderline and might default to Explorer, but that's a hypothesis, not a fact I'm asserting confidently.

---

## 7. Monetization

### Model: Freemium subscription, parent-paid

| Tier | Price | Access |
|---|---|---|
| Free | ₹0 | Stage 1 only, no weekly live events, ads for parents (not kids) shown on parent dashboard/reports |
| Premium | ₹149–199/month | All 5 stages, weekly live market events, full leaderboard, no ads |
| Annual | ₹1,499/year (≈₹125/mo) | Same as Premium, discount for commitment |

**Why this price band, not lower or higher:**  
Below ₹150/month reads as "not serious" to Indian parents (anchoring against ₹500+ tuition apps). Above ₹250/month competes directly with test-prep subscriptions parents prioritize higher. This is a hypothesis based on comparable pricing (Byju's, Vedantu tier pricing), not validated data — needs a pricing survey or soft-launch A/B before hard-committing.

**Counter-argument I considered and rejected:** "Make it free with ads, monetize via school B2B only." Rejected because B2B education sales cycles are 6–12 months minimum and you need consumer revenue and consumer proof points to even get a school meeting. B2C-first, B2B2C-later is the only sequence that works given zero current distribution.

---

## 8. What This Is NOT Building (V1 Scope Discipline)

Explicitly excluded from V1, to prevent scope creep toward the V3 fantasy document:

- No 6 companions with 42 animation states — **2 companions max for Explorer mode**, static illustration + 3 expression states, not full animation rigs
- No 4 fully illustrated worlds — **1 world for V1**, prove the loop works before spending on art
- No real payments/investing integration
- No teacher/school dashboard
- No multiplayer trading between users (only leaderboard comparison, not direct interaction — reduces moderation/safety burden significantly)

---

## 9. Safety & Trust Requirements (Non-Negotiable, Not a Nice-to-Have)

Since this targets minors:

- No open chat or messaging between children — leaderboard shows first name + last initial only, never full identity
- Parent email verification required at signup, not just collected
- Parent dashboard shows time spent, concepts covered — builds trust, reduces "another screen time app" objection
- No in-app purchases with real money reachable by the child directly — only parent-authenticated subscription changes
- Data handling must comply with India's DPDP Act provisions for children's data — this needs actual legal review, not assumption, before any public launch collecting data from under-18 users

---

## 10. Validation Plan — Before Full V1 Build

Given this is a hypothesis (Section 2), the sequence should be:

1. **Paper prototype test (1 week, near-zero cost):** Run Stage 1 (Lemonade Stand) as a physical/Google Sheets simulation with 10–15 real kids across both age bands. Measure: do they make different pricing decisions after seeing consequences? Do they ask to play again?
2. **Single-stage digital prototype (2–3 weeks):** Build only Stage 1 in Lovable, real backend for tracking, no companion polish. Ship to 20–30 kids via your existing "Pani Sir" student access. Measure session length, day-2 return rate.
3. **Only then** commit to the full 5-stage build with proper art and the Explorer/Founder split.

**Why this order, and what it protects against:** You already have a direct channel to real students through your teaching work — this is a genuine asset FINNOVA-the-idea doesn't have on its own. Using it to validate before building the full V3 vision prevents repeating the exact failure mode already flagged earlier in this conversation: an AI-generated ambitious spec with zero contact with a real 10-year-old's actual attention span.

---

## 11. Success Metrics (V1 Validation Phase)

| Metric | Target | Why This Number |
|---|---|---|
| Day 2 return rate | >40% | Below this, the core loop isn't sticky regardless of content quality |
| Stage 1 completion rate | >60% of starters | Below this, onboarding or Stage 1 pacing is broken |
| Session length | >12 min average | Below this, kids are skimming, not engaging with decisions |
| "Would you play again tomorrow?" (asked directly) | >70% yes | Direct qualitative signal, cheap to collect, hard to fake |

If these aren't hit at the prototype stage, the fix is to the simulation design, not to add more art or more companions. More polish on a broken loop doesn't fix the loop.

---

## 12. Open Questions Requiring Your Decision (Not Mine)

1. Does FINNOVA (the startup/Vaidehi) own this direction, or is this a separate product you build independently and license/pitch to her? This changes equity, ownership, and how much of your own time is justified — this PRD doesn't resolve that, it assumes the product decision is separable from the business-structure decision.
2. Explorer/Founder age cutoff at 12 is my working hypothesis, not a validated number — needs testing per Section 10.
3. Given you're running ExamOS + agency + this — what's the actual weekly hour budget for FINNOVA specifically? The validation plan in Section 10 assumes you can get 20-30 kids to test within your existing "Pani Sir" access — if that's not realistically available in the next 30 days, the whole sequencing changes.
