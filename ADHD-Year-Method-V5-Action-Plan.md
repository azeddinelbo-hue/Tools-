# The ADHD Year Method — V5 Final Action Plan

**Goal of V5:** fix what breaks, make one home page, and add a way back to the planner. Keep the 24 pages, the method and the look.
**Not the goal:** a redesign, new pages, a separate paper design, an app or new features.
**Estimated effort:** 2–3 working days, plus 2–3 short user sessions.
**Done means:** every item in section 7 passes.

---

## 0. Decisions (final, do not reopen)

| # | Decision | Why |
|---|---|---|
| D1 | **One source, two build flags** (`fillable` / `print`). The flags change copy and fields only, never layout. | Both editions stay equal without being designed twice. The PDFs come from HTML (Chromium + pdf-lib), so one flag is cheap. |
| D2 | **Page 2 = Home.** Page 3 becomes "Year at a glance". | Three competing "start" pages become one. |
| D3 | **The action field is the first input on page 2.** Nothing comes above it except the title. | Keeps the 30-second promise. |
| D4 | **The way back is set up in the planner, not hidden in Extras.** It's on page 2, right after the first action. Recommended, not required. | The planner's biggest weakness, in its own words on page 7. |
| D5 | **Fields are shared only when they hold the same fact.** History lives in the goal log and the reviews. | Linked fields stay useful without overwriting the past. |
| D6 | **One review question:** *This goal is: Finished · Keep going · Make it smaller · Try another way · Let it go.* | Merges "Reached done?" and "What now?", and adds Finished. |
| D7 | **Keep Moved / Paused** as an either/or choice that can be cleared. | "Paused" is one of the product's best ideas. Only the bug gets fixed. |
| D8 | **Writing space matches the expected answer.** Quick answers get 1 line, reflections 3–4 lines, lists keep their rows. | Fixes the "homework" feeling without starving handwriting. |
| D9 | **Leave Sam's example on page 8** (right before the goal page it explains). Fix its logic and link to it from page 4. | Moving it would renumber every page reference for little gain. |
| D10 | **Move the cut-out cards to page 24.** The phone page moves to 22, sources to 23. | Printed double-sided, page 22's back is page 21. Cutting the cards destroys the return page. |

### Where V5 departs from the V4 critique

- **Two separately designed editions:** no. One layout with two flags (D1).
- **Rewrite about 25 phrases:** no. Only the copy changes listed in section 4.
- **"Proof you can do things" → "What helped last year?":** keep the original title. It's direct, and it is the point of the page.
- **"Historical fields are a P0":** demoted. The linked goal fields hold the *current* goal, and the goal log keeps the old ones.
- **Separate test tables for digital and print:** merged into one checklist (section 7).

---

## 1. Bug fixes (blockers): what was checked and how

Checked = I confirmed it by inspecting the V4 file (fields, links, rendering).

| ID | Defect | Checked | Fix |
|---|---|---|---|
| B1 | "What does success look like?" is one line and cuts off real answers. | Yes (rendered) | Make it multi-line. Audit every field taller than 30pt and make those multi-line too. |
| B2 | Multi-line fields sit over printed ruled lines, so typed text doesn't line up with them. | Yes | `fillable` build: no ruled lines inside multi-line fields (light box only). `print` build: keep the lines. |
| B3 | Moved and Paused can both be ticked. | Yes (independent checkboxes) | Make them a radio group per week, with clearing enabled (`enableOffToggling()` in pdf-lib). |
| B4 | Week 13 has no text fields. | Yes | Add "What moved" and "Next step" fields. Keep the "rest, review or adjust" note as a hint. |
| B5 | Page 21 links S1–S4 go to the **goal** pages, while the text says "open the weekly record". | Yes (→ p9/12/15/18) | Point them to the weekly records (p10/13/16/19). Year → p20. |
| B6 | The "Put me:" lines on the cards aren't fillable. | Yes (12 fields = 6×IF/THEN) | Add 6 fields. |
| B7 | Checkboxes are 14pt, too small to tap with the page fitted to a phone. | Yes | 20pt minimum, at least 8pt apart. |
| B8 | The PDF is untagged and has no document language set. | Yes | Set `<html lang="en">`. Generate with `page.pdf({ tagged: true, outline: true })`. Check that the pdf-lib step keeps `/StructTreeRoot` and `/Lang`. |
| B9 | "The extra day is free" (page 3) is wrong. The seasons run to 2 Jan 2028. | Yes (by date math) | Replace it (see section 4). |
| B10 | Sam's example contradicts itself: the smallest version isn't smaller, "work blocks" appear from nowhere, and the review grades sleep after he switched goals. | Yes | Replace it with the example in section 5. |
| B11 | The research table still says "About 70%", a rule V4 no longer uses. | Yes | Delete it. Limit becomes "Correlational." |
| B12 | The cover has no link to the start page. | Yes (no links on p1) | Add "Start → page 2" (a link in `fillable`, a page number in `print`). |
| B13 | Saving across readers is untested. | No | Test it (section 7). Only name readers that pass. |

---

## 2. Page-by-page changes

**Footer, all pages:** "Start · Right now · Returning after a break?" becomes **Home · Year · Back after a break**. Show them as pills like S1–S4 at 9pt or larger, top-right, next to the season pills, so they aren't missed at the bottom edge.

| Page | V5 change |
|---|---|
| **START HERE** | Top of the page reads, in this order: **1.** Open *START WITH THIS ONE.pdf* in Adobe Acrobat Reader (free). **2.** Go to page 2. **3.** Write one thing. Done. The versions table stays, below a line marked "Only if you need it". Delete "Make a duplicate first". Add the real support email or delete "message us". |
| **1 Cover** | Add the start link (B12). "Start in 30 seconds." → "Your first step takes 30 seconds." Everything else stays. |
| **2 Home** | Order: title → **One thing I can do today** (first field) → "Go do it. The rest can wait." → **Come back next week** block (see the next table) → *My goal this season* + *Smallest version* (linked fields, shown when filled) → 4 navigation cards. **Remove** the 7 life categories (page 5 has them) and "What would make this week better?". |
| **3 Year at a glance** | Keep the 4 season rows (goal + smallest version, linked) and the season dates. Each row links to that season's goal and weekly record. **Remove:** Next action / When / Deadline (now on Home and page 7), "Things that moved" (the weekly record has it), and "tick the season you're in". |
| **4 Look back** | Keep the title. 8 lines per box → **3**. "What helped?" → **3** lines. Add under the title: "Want to see a filled-in plan first? Page 8." |
| **5 Direction** | 8 lines per box → **3**. "What am I deliberately not pursuing?" → **"What can wait this year?"** Keep its accent box. Delete "The last question matters most." |
| **6 Seasons** | "One year from now…" 6 lines → **2**. "Only Season 1 matters now." → **"Only the season you're in needs a plan."** Season boxes: the current season gets 3 lines, the others 1 line each, shown quieter. |
| **7 Waits / Can't wait** | Keep both lists. Mark "Look again in" as *optional*. **Remove** the "I put these in my calendar" checkbox. Footer line: "Real deadlines go in your calendar too. It can remind you. This page can't." |
| **8 Example** | Replace with the corrected example in section 5. Title: "Here's what a simple plan looks like." |
| **9/12/15/18 Goal** | Make success, regular action and reminder multi-line (B1). **Remove** "How I'll start again after a gap" (the smallest version and page 21 cover it) and **both** "Another goal" fields. Move "Reward" into the card as one small line, "Small reward right after (optional)". Pages 12/15/18 start with: *"Same goal as last season? Write its name and leave the rest. Your earlier plan still stands."* **Page 18 only:** "Before choosing something new, is there something worth finishing?" |
| **10/13/16/19 Weekly** | Put **"Missed weeks stay blank. No catch-up."** directly under the title, not at the bottom. Fix B3, B4 and B7. Bottom note: "Each week: tick Moved or Paused, write one line. Next step is optional." Delete "Your 2 minutes". |
| **11/14/17 Review** | Top box: "What moved this season?" plus the single **This goal is:** question (D6). Reflection boxes: 15 lines → **4** each. "Achieved nothing? That is information" → **"Didn't go to plan? That's useful to know. Pick one option above and carry on."** **Page 14:** half-year question → "What would make the next few months better?" **Page 17:** "Pick something realistic" → "One thing I could finish before the year ends." |
| **20 Year** | Delete "Finish what's open…" (it now lives on page 18). Year record: `fillable` links each season's line to that season's "What moved" (same fact). `print` says "One line per season, from each review." Remove "The year in one line" box. Keep the other 5. |
| **21 Back after a break** | "Nothing is lost and nothing needs catching up." → **"Missed weeks stay blank. Nothing needs catching up."** Remove the step-3 checkbox (it goes stale). The "Times I came back" tally becomes the tick. Fix the links (B5). Rename the 4 cards to match D6 (*Keep going / Make it smaller / Try another way / Let it go*). "A kind thing I'll say to myself" and "Someone I can tell" go from 10 lines → **2** each. Add a `print` note: "Write in pencil. This page is used again." |
| **22 Phone** (was 23) | Put the same weekly-check links as Home at the top. Keep the wallpaper as a clearly marked bonus. Delete the "I set my season alerts" checkbox. |
| **23 Sources** (was 24) | Fix B11. Rename the "Change things up each season" row to "A fresh goal each season". Limit: "Brain-imaging study. Doesn't test this planner." |
| **24 Cards** (was 22) | Fix B6. Make card 1 a filled example: *IF I open my laptop / THEN I open the project file first / Put me: on the laptop lid.* `print` note: "Print this page on its own before cutting." |

All page references in the copy ("page 7", "page 3 lists the dates" and so on) must be updated after the D10 swap. Generate them from the template rather than typing them.

---

## 3. The way back (D4): exact spec

**On Home, under the action:**

| `fillable` build | `print` build |
|---|---|
| **Come back next week.** *Pick one:* [Add to Google Calendar] · [Add to Apple/Outlook calendar] | **Come back next week.** My weekly check happens when ________ *(e.g. Sunday coffee)*. Keep this planner by ________. |

- **Google link:** `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Weekly%20check%20%E2%80%94%20ADHD%20Year%20Method&details=Open%20your%20planner.%20Tick%20Moved%20or%20Paused.%20Write%20one%20line.&recur=RRULE:FREQ%3DWEEKLY`
  It works from any PDF reader because it's a normal web link. Test that the `recur` setting comes through.
- **Apple/Outlook:** host `Optional-Weekly-Check-2027.ics` at a public web address and link to that. Links from a PDF to a local file don't work reliably, especially on iOS.
- **Alert text** (in the .ics and Google event): "Open your planner. Tick Moved or Paused. Write one line." Not just the product name.
- Rename the file to `Weekly-Check-2027.ics` (drop "Optional"). The season alerts stay in Extras.

---

## 4. Copy changes (complete list; anything not listed stays)

| Where | V4 | V5 |
|---|---|---|
| START HERE | You're started. | That's it. You've started. |
| Cover | Start in 30 seconds. | Your first step takes 30 seconds. |
| p2 | Close this planner. Do it now. The rest can wait. | Go do it. The rest can wait. |
| p2 hint | — | Too big? Make it smaller: open the file, send one message, put it by the door. |
| p2 | When you have more energy | When you have more time |
| p3 | YOUR PAGE FOR HARD DAYS / Right now | Your year at a glance |
| p3 | 1–3 Jan are setup days · the extra day is free | 1–3 Jan are setup days. Each season is 13 weeks, Monday to Sunday. Season 4 ends Sun 2 Jan 2028. |
| p3 + reviews (`fillable`) | copies from / copies to the goal page | fills in from your goal page |
| p3 + reviews (`print`) | copies from / copies to the goal page | same as page X — no need to rewrite |
| p5 | What am I deliberately not pursuing? | What can wait this year? |
| p6 | Only Season 1 matters now. | Only the season you're in needs a plan. |
| p8 | A finished plan, for a feel. | Here's what a simple plan looks like. |
| Weekly | Your 2 minutes: tick… No catch-up. | (top) Missed weeks stay blank. No catch-up. (bottom) Each week: tick Moved or Paused, write one line. Next step is optional. |
| Reviews | Reached "done"? + What now? | This goal is: Finished · Keep going · Make it smaller · Try another way · Let it go |
| Reviews | Achieved nothing? That is information… | Didn't go to plan? That's useful to know. Pick one option above and carry on. |
| p14 | How am I doing against what I want this year (page 6)? | What would make the next few months better? |
| p17 | Pick something realistic. | One thing I could finish before the year ends. |
| p21 | Nothing is lost and nothing needs catching up. | Missed weeks stay blank. Nothing needs catching up. |
| p21 | What is the plan telling you? | What would help now? |
| Footer | Start · Right now · Returning after a break? | Home · Year · Back after a break |

**Keep word for word:** Smallest version · Missed weeks stay blank · No catch-up · Ideas for later · Waiting isn't abandoning · Paused · Proof you can do things · Put the plan where it happens · the research limits column.

---

## 5. Corrected example (page 8)

One goal, one story, from start to finish.

- **Direction (p5):** Matters most: steady income. Can wait: new side projects.
- **Season 1 goal (p9):** *What I want:* publish my portfolio. *Success:* 3 projects online. *Regularly:* 20 min after lunch. *Smallest version:* open the folder and pick one image. *Reminder:* if I finish lunch, then I open the portfolio folder. *Reward:* a favourite song right after.

**Weekly record (p10):**

| Week | Moved? | What moved | Next step |
|---|---|---|---|
| Jan 4–10 | Moved | Picked images for project 1 | Write its caption |
| Jan 11–17 | Moved | Project 1 online | Start project 2 |
| Jan 18–24 | Paused | — | Smallest version: pick one image |
| Jan 25–31 | Moved | Project 2 half done | Keep going |

*Week 3 was a pause. Sam skipped the catch-up and restarted with the smallest version.*

- **Season 1 review (p11):** What moved: 3 projects online by week 11. *This goal is:* **Finished.** Next season: send the portfolio to 5 studios.
- **Year record (p20):** Season 1, "Portfolio online, 3 projects."

---

## 6. Build rules (apply to every variant)

Variants: Letter and A4 × fillable and print-and-annotate × dated and undated, plus InkSaver.

1. One template; `edition` = `fillable` | `print`; `dated` = true | false. No variant is edited by hand.
2. Page numbers and page references come from the template.
3. Field rules:
   - one-line fields only where the answer is a few words;
   - 10pt text, never auto-shrunk below 9pt;
   - radio groups for either/or choices;
   - every field keeps its tooltip.
4. Linked fields are allowed only for: current season goal, smallest version, season focus, and season "what moved" ↔ year record.
5. `print` build: no form fields, ruled lines kept, InkSaver = no dark cover and no filled backgrounds. Hierarchy comes from weight and size, not only orange.
6. Orange marks only **the field to fill now** and **the current season pill**. Headings and other emphasis go to dark text.

---

## 7. Release checklist (all must pass)

**A. Automated** (script on every build, about 1 min):
- [ ] Field count per page as expected. No duplicate names except the linked fields in rule 6.4.
- [ ] Every link goes to the intended page (check B5 and B12 specifically).
- [ ] `/Lang` present and `/StructTreeRoot` present.
- [ ] Fill every field with a 120-character test string, render it, and confirm nothing is cut off (B1).

**B. Reader test** (about 1.5 h). Readers: Acrobat Reader desktop · Acrobat Reader iPad · iOS Files/Preview · Chrome's built-in PDF viewer. In each:
- [ ] Type, save, close, reopen: entries still there.
- [ ] A long answer wraps and is readable.
- [ ] Moved/Paused is either/or and can be cleared.
- [ ] Links on pages 2, 3 and 21 work.
- [ ] Print to PDF: typed text appears.

Readers that fail are **not** named as supported in START HERE. They're pointed to the print-and-annotate version instead.

**C. Real paper** (about 45 min). Print pages 2, 9, 10, 11 and 21 on Letter **and** A4, in grayscale, double-sided:
- [ ] Handwriting fits.
- [ ] The hierarchy reads without color.
- [ ] Nothing important is printed behind page 24.

**D. People** (3 adults with ADHD, about 30 min each, no explanation given; at least 1 on paper). Watch:
- [ ] Time to the first written action: target under 60 s after opening.
- [ ] Do a weekly check: target a single page, no help.
- [ ] "You've been away 2 months, start again": target done from page 21 with no help.

Fix whatever two or more people get stuck on. Then ship.

---

## 8. Out of scope for V5 (say no)

New pages · an app or web version · streaks, badges, points or mood tracking · a separate paper design · page JavaScript · rebuilding the wallpaper editor · a new method · further AI critique rounds before section 7D.

---

## 9. Order of work

| Step | Work | Time |
|---|---|---|
| 1 | Template flags + page reordering (D1, D10) | 1–2 h |
| 2 | Bug fixes B1–B12 | 3–4 h |
| 3 | Home, Year and the way back (D2–D4, section 3) | 3–4 h |
| 4 | Writing space + copy changes (sections 2 and 4) | 2–3 h |
| 5 | Example (section 5) + sources | 1 h |
| 6 | Build all variants + checklist A–C | 3 h |
| 7 | User sessions (D) + one fix round | 1–2 days elapsed |

**First action:** open the template source and add the `edition` flag. Every other change depends on it.
