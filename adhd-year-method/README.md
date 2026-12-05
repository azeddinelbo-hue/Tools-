# The ADHD Year Method

A 12-page digital product that helps adults with ADHD plan the next year. It turns a year goal into cues that work in daily life: if-then plans, a 12-week bar, a lock-screen wallpaper and a restart page. Every part is based on published ADHD research.

**Status (5 Dec 2026):** research, offer, design system and page text are done. Next: approve the text → build the PDF → listing images → publish on Etsy and Gumroad by **15 Dec**.

## Final direction, in brief
- **Positioning:** *"Planners plan your days. This plans your year, the way ADHD brains actually work."* A year-planning method, not another ADHD planner.
- **For:** adults with ADHD who buy a planner every January and leave it empty by February.
- **Product:** one PDF, 12 pages, about 45 minutes: proof page → 1–3 goals (≥70% confidence) → goal pages (obstacle, if-then, 2-minute start, same-day reward) → 12-week bar → restart page → if-then cards + phone wallpaper.
- **Why it's different:** research cited on every page; the plan works outside the paper; few pages on purpose; no dated pages. The "reset" and "gentle" angles are already crowded on Etsy, so we avoid them.
- **Offer:** $9 ($5.99 launch until 31 Dec). Free goal lock-screen wallpaper as the Pinterest entry point.
- **Look:** "the calm field guide": warm paper, ink, one terracotta accent, sage for restart; Fraunces + Inter; a short research note on every page.
- **Success test:** 10 sales or 3 reviews by 15 Jan 2027. One product only until then.

## Files
| File | What it is |
|---|---|
| [`offer-plan.md`](offer-plan.md) | **The offer**: product (simple), positioning, buyer, competition, messaging, pricing, channels, risks, metrics, plus the Etsy and Pinterest findings (Part C) |
| [`research/adhd-research.md`](research/adhd-research.md) | ADHD research: 7 planning struggles → evidence → design decisions, with sources |
| [`research/visual-research.md`](research/visual-research.md) | Analysis of leading planner brands' visuals, wording and offers |
| [`design/design-system.md`](design/design-system.md) | Design system: principles, colours, type, layout, components, voice, marketing visuals |
| [`design/design-system.png`](design/design-system.png) | Visual specimen of the design system |
| [`content/pages.md`](content/pages.md) | **The final text for all 12 pages**, plus open items before design |
| `build/specimen.js` | Renders the design-system specimen (Node + Playwright) |
| `build/shoot.js` | Takes screenshots of competitor sites for the visual research |
| `build/draft-planner-build.js` | Earlier 30-page draft generator. **Superseded** by the 12-page method; kept for its HTML-to-PDF pipeline |
| `build/fonts/fraunces.woff2` | Fraunces font (SIL Open Font License) |

## Research trail (how we got here)
1. Market scan → New Year planning is the seasonal window; generic planners are saturated.
2. Offer v1 → "ADHD New Year Reset Kit".
3. ADHD research → the real problem is acting on a plan at the right moment, not knowing what to do → a method, not a planner.
4. Visual research (brand sites) → calm-premium style; evidence and "actually works" as proof.
5. Etsy and Pinterest screenshots → "reset", "gentle" and "free planner" are crowded → research + lock screen + "12 pages. On purpose."
6. Design system → page text.

*Inspired by published research. Not medical advice or treatment.*
