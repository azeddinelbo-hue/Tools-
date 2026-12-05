# Design system: The ADHD Year Method

*Built from the visual research (brand sites, Etsy "adhd new year", Pinterest "ADHD planner"). Specimen: `design-system.png` (this folder).*

## 1. Design idea: "the calm field guide"
The market splits into **pastel rainbow dashboards** (most) and **calm neutral** (a few, and these stand out). We take the calm side, plus one thing nobody has: **a research feel**. Short notes in the margins, small citation tags, numbered principles. It should look like a calm, kind field guide written by someone who read the studies, not like a sticker book.

**Feeling it should give:** "Finally, someone gets how my brain works, and there's proof."

## 2. Principles (each comes from the research)
| Principle | Rule | Why |
|---|---|---|
| **One job per page** | One title, one task, at least 40% empty space | Working memory, overwhelm |
| **One accent colour** | Terracotta marks *the one thing to do*. Nothing else is coloured. | The rainbow clutter in competitors fights for attention |
| **Show the time** | Time is always drawn: 12 boxes, never a date grid | Time blindness |
| **Built to restart** | No dates, no streak counters, no "missed" | Shame → abandoning the planner |
| **Proof in the margin** | Each page carries a short "Why this works" note with a citation tag | Our differentiator: evidence |
| **Made for the real world** | The output is designed for a phone, a fridge or a mirror, not only paper | Barkley: point of performance |

## 3. Colour
| Token | Hex | Use |
|---|---|---|
| `paper` | `#FBF8F3` | Page background |
| `ink` | `#2B2A28` | Text, cover background, lines that matter |
| `soft` | `#8A857C` | Secondary text, labels |
| `line` | `#D9D3C8` | Writing lines, borders |
| `fill` | `#F2ECE2` | "Why this works" notes, subtle panels |
| `accent` | `#C8643B` (terracotta) | **Only** for the action: numbers, the current box, the CTA |
| `accent-soft` | `#F3C9A8` | Accent on dark backgrounds (cover title) |
| `sage` | `#7C9A82` | **Only** for restart and "done": progress fill, the Restart page |

Rules: at most 1 accent element group per page. Sage is never decoration. No gradients, no pastel rainbow.

## 4. Type
| Role | Font | Size (print) | Notes |
|---|---|---|---|
| Display / cover | Fraunces 400 | 60–70 pt | Years and big statements |
| Page title | Fraunces 600 | 26–28 pt | One per page, sentence case |
| Section label | Inter 600 | 8.5 pt | Above boxes |
| Kicker | Inter 500, CAPS, +12% tracking | 8 pt | "STEP 3 OF 7" |
| Body | Inter 400 | 10.5 pt, line height 1.45 | Max 70 characters per line |
| Citation tag | Inter 600 | 7 pt | `[Barkley]`, `[Gawrilow 2012]` |

Both fonts are free for commercial use (SIL Open Font License) and embedded in the PDF.

## 5. Layout
- **Page:** US Letter and A4; margins 0.55 in (top) / 0.6 in (sides).
- **Grid:** 1, 2 or 3 columns, 10 pt gutter. Max 6 boxes per page.
- **Spacing scale:** 4 · 8 · 12 · 16 · 24 · 32 pt.
- **Radius:** 8 pt boxes, 10 pt cards, full circle for steps and tick circles.
- **Writing lines:** every 30 px (about 22 pt). Comfortable on paper and on a tablet.

## 6. Components
1. **Page header:** kicker (`STEP 3 OF 7`) + page number, then Fraunces title.
2. **Box:** 1 px `line` border, 8 pt radius, label + writing lines.
3. **"Why this works" note:** `fill` panel at the bottom; one sentence + citation tag. Replaces the old "brain tip".
4. **Goal card:** big terracotta number + goal line; 4 slots: Obstacle → If… then… → 2-minute start → Same-day reward.
5. **If-then card** (cut-out, about 3.5 × 2 in): "IF ___ THEN I ___", with a small note on where to put it.
6. **12-week bar:** 12 rounded boxes in a row per goal; fill one per week you act (sage). No dates.
7. **Restart steps:** 3 sage-numbered steps. Copy: "Pause is part of the plan."
8. **Phone wallpaper** (1170 × 2532): ink background, the word for the year in Fraunces, 1–3 goals, one if-then. The text sits in the middle so the clock and buttons don't cover it.
9. **Tick circle / checkbox:** 1.3 px ink outline; sage when done.

## 7. Voice
- **Tone:** calm, direct, kind, a little dry. Short sentences. Talk to the reader as "you".
- **Say:** *pause, restart, start small, enough, next step, works with your brain, research shows*
- **Never say:** *crush, hustle, discipline, failed, missed, streak, perfect, journey*
- **The "Reset" ban:** competitors own it.
- **Copy formula per page:** what to do (title) → how, in 1 sentence → why it works (note + citation).
- **Honesty:** "Inspired by published research. Not medical advice."

## 8. Marketing visuals (Etsy and Pinterest)
- **Thumbnail:** ink background, Fraunces headline in `paper`, **phone mockup with the lock-screen goals**, one terracotta detail. It should stand out among pastel, busy thumbnails.
- **Hooks:** "12 pages. On purpose." · "This isn't a planner." · "Your goals, where you actually look."
- **Pin format:** 1000 × 1500. Headline at the top (max 7 words), one object (phone, card or page), small proof line at the bottom.
- **Never use:** emoji, stickers, coffee-and-flowers stock photos, or "FREE 108 PAGES" style.
