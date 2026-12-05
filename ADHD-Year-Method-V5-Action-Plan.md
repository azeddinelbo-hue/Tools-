# The ADHD Year Method — V5 Design Spec & Action Plan

**Who this is for:** the designer or developer building V5. You should not need the earlier critiques: every point from them is either built into this document or listed as rejected, with the reason, in Part H.

**How to use it:**
1. Read Part A once (10 min).
2. Apply Part B (global rules).
3. Work through Part C page by page, ticking each `[ ]`.
4. Package the files (Part D).
5. Run the checks (Part G).

**Labels used throughout:**
- **DELETE / CHANGE / ADD / KEEP** — what to do.
- **`fillable` / `print`** — which edition an item applies to. No label means both.
- `field_name` — the PDF form field name.

**Measurements** are in PDF points (pt); 1 pt = 1/72 inch. Page size is Letter, 612 × 792 pt. The A4 edition applies the same rules.

**Effort:** about 2–3 working days, plus 3 short user sessions.

---

## Part A — Context and fixed decisions

### A1. The product, in one paragraph
A 24-page yearly planner for adults with ADHD. It runs as four 13-week seasons, with one main goal per season, a 2-minute weekly record, short reviews and a page for coming back after a break. It ships as a fillable PDF plus print versions (Letter/A4, dated 2027/undated, InkSaver) and extras (.ics calendar alerts, a lock-screen wallpaper editor). It is generated from HTML by Chromium, then form fields are added with pdf-lib.

### A2. The core problem V5 fixes
The *method* is kind to ADHD; the *interface* still asks for executive work:
- remembering to come back;
- choosing where to start;
- holding information from other pages in your head;
- filling large empty boxes;
- deciding which of many "optional" parts matter.

V5 removes that work. It does **not** add features.

### A3. Fixed decisions (do not reopen)

| # | Decision | Why |
|---|---|---|
| D1 | **One template, two build flags:** `edition = fillable \| print`, `dated = true \| false`. Flags change copy and fields only, never layout. | Both editions stay equal without being designed twice. Hand-edited variants drift apart. |
| D2 | **Page 2 is the only Home.** Page 3 becomes "Year at a glance" (a map, not a dashboard). Page 21 is only for coming back. | V4 had three competing "start" pages (2, 3, 21). |
| D3 | **The first input on Home is the action.** Nothing comes before it except the title and one sentence. | Keeps the 30-second promise. In V4 the action was the 3rd input, after 7 checkboxes and 2 questions. |
| D4 | **The way back is set up on Home, right after the first action.** Recommended, never required. `fillable`: calendar buttons. `print`: a routine cue. | The planner's own line on page 7: *"An alert there will find you. This page won't."* V4 hid the weekly alert in an Extras folder, marked optional twice. |
| D5 | **One place for each fact.** Fields are linked only when they hold the *same* fact (see B6). History lives in the goal log and the reviews. In `print`, nothing must be copied by hand. | Copying across pages is working-memory load. On paper it is extra writing. |
| D6 | **One review question:** *This goal is: Finished · Keep going · Make it smaller · Try another way · Let it go.* | Merges "Reached done?" and "What now?", and adds **Finished**, which V4 lacked. |
| D7 | **Keep Moved / Paused**, as an either/or choice that can be cleared. | "Paused" instead of "failed" is a core strength. Only the bug is fixed. |
| D8 | **Writing space matches the expected answer** (B5). | Big ruled boxes read as homework and make blank lines look like failure. |
| D9 | **Leave Sam's example on page 8** (directly before the goal page it explains). Fix its logic and link to it from page 4. | Moving it renumbers every page reference for little gain. |
| D10 | **Page reorder:** the cut-out cards move to page 24, the phone page to 22, sources to 23. | Printed double-sided, the back of the cards page (V4 page 22) is page 21. Cutting cards destroyed the return page. |
| D11 | **One accent element per page** (B2). | V4 used orange for about 7 meanings, so it stopped meaning "look here". |
| D12 | **No PDF JavaScript, no reader-specific tricks.** | Behavior must be the same in every tested reader. |

---

## Part B — Global rules (apply to every page)

### B1. Colors
These were sampled from V4. Contrast was measured on the page background.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `bg` | #FBF8F3 | Page background | — |
| `card` | #FDFBF9 | Card / box fill | — |
| `ink` | #2B2926 | All body text, labels, headings | 13.5:1 ✅ |
| `muted` | #6F6A61 | Hints, eyebrows, footer | 5.1:1 ✅ (keep) |
| `tint` | #F2ECE2 | Tip boxes, table header, example cards | — |
| `rule` | #D9D3C8 | Ruled lines in the **`print`** build only | decorative |
| `field-line` **NEW** | #8F877B | Field outline or underline in the **`fillable`** build | 3.4:1 ✅ (V4 used #D9D3C8 = 1.4:1 ❌) |
| `border` | #E5E0D9 | Card borders (decorative) | — |
| `accent` | #C8643B | **Fills only:** banner, current-season pill, primary buttons. White text on it only at ≥14pt bold (3.9:1). | — |
| `accent-text` **NEW** | #A8461F | Any orange **text**: field labels, IF/THEN. | 5.6:1 ✅ (V4 orange text = 3.7:1 ❌ at 8pt) |
| `sage-fill` **CHANGE** | #5B7A63 (was #7C9A82) | Page 21 number circles, with white text | 4.8:1 ✅ (V4 = 3.1:1 ❌) |
| `sage-bg` | #F3F5F1 | Page 21 background | — |
| sage text | use `ink` | No sage-colored text | (V4 sage text = 2.8:1 ❌) |

- [ ] **B1.1** Replace every orange text use with `accent-text`.
- [ ] **B1.2** Replace the page 21 circle color with `sage-fill`.
- [ ] **B1.3** `fillable` field outlines and underlines use `field-line`.
- [ ] **B1.4** InkSaver build:
  - no full-page or large fills, including the cover;
  - `accent` fills become a 1.5pt `ink` outline;
  - `accent-text` becomes `ink` bold.

  The hierarchy must survive grayscale (B4).

### B2. Accent rule (D11)
Orange (`accent` / `accent-text`) may mark only:
1. the **one** field to fill now on the page (max one per page);
2. the current-season pill;
3. the Home banner and calendar buttons;
4. the season number next to page titles (9–20).

Everything else that is orange in V4 becomes `ink`: card headings on page 2, the success underline on goal pages, the step circles on the phone page, the "Year in one line" box. Per-page accent choices are listed in Part C.

### B3. Typography
- [ ] **B3.1 Fonts:** all V4 text is embedded as **Type 3 fonts** (a Chromium side-effect, usually from variable or webfont files). Load **static .ttf/.otf files** (not variable fonts) in the HTML.
  - Why: Type 3 renders soft on screen in some readers, prints slower and is worse for assistive tech.
  - Check: `pdffonts file.pdf` shows TrueType or CFF, with no "Type 3".
- [ ] **B3.2 Minimum sizes:**

  | Element | Minimum size |
  |---|---|
  | Body / instructions | 10pt |
  | Field labels | 9pt bold, `ink` |
  | Hints next to labels | 8.5pt `muted` (V4 ≈ 7–7.5pt) |
  | Footer navigation | 9pt `ink` (V4 ≈ 7pt `muted`) |
  | Table header | 8.5pt |
  | References on page 23 | 8.5pt |

- [ ] **B3.3** Keep the current serif for display and titles and the current sans for body. No new typefaces.
- [ ] **B3.4** Text inside fields: Helvetica 10pt (current). Do **not** use auto-size (font size 0), because it shrinks text until it's unreadable. The fields must simply be the right size (B5).

### B4. Grayscale & print
- [ ] **B4.1** Never use color alone to carry meaning. The accent field also has a 1.5pt border, and the current pill also has bold text.
- [ ] **B4.2** `print` ruled lines in `rule` at 0.5pt, line pitch **22pt** (comfortable handwriting). Fields meant for handwriting get at least 22pt height per line.

### B5. Writing space rule (D8)

| Answer type | `print` | `fillable` |
|---|---|---|
| A few words (goal name, week range, "by when") | 1 line | one-line field, 20–26pt tall |
| One sentence (smallest version, next step, cue) | 1–2 lines | multi-line field, 2 lines (≈30pt) |
| Short reflection | 3–4 lines | multi-line field, 3–4 lines, **no ruled lines inside** |
| Lists (ideas, deadlines, goal log) | keep the existing row count | one-line field per cell |

- [ ] **B5.1** In `fillable`, remove ruled lines that sit inside multi-line fields. Show only the field box in `field-line`.
  - Why: typed text never lines up with printed rules, so it looks broken.
- [ ] **B5.2** Never fill the space freed by shorter boxes with new content. Leave the white space.

### B6. Form-field standards (`fillable`)
- [ ] **B6.1 Types:**
  - one-line text only for answers of a few words;
  - every field taller than 30pt is **multi-line** (Ff bit 13);
  - either/or choices are **radio groups** with off-toggling enabled (`enableOffToggling()` in pdf-lib), so a choice can be cleared;
  - independent ticks are checkboxes.
- [ ] **B6.2 Size:**
  - checkboxes and radios are at least **20 × 20pt** (V4: 14pt) with at least 8pt gap between targets;
  - link and button tap areas are at least 20pt tall.
- [ ] **B6.3 Tooltips (`/TU`):** every field keeps one, written as its visible label. Update them when labels change (all V4 fields have tooltips; keep it that way).
- [ ] **B6.4 Tab order** follows reading order: left→right, top→bottom.
- [ ] **B6.5 Linked fields** (same name on several pages) are allowed **only** for these. Nothing else is linked.

  | Field | Pages (V5) | Fact |
  |---|---|---|
  | `sN_goal1_name` | goal page (9/12/15/18) · p3 · previous review's "next season's goal" (11/14/17) | current season goal |
  | `sN_smallest` | goal page · p3 | smallest version |
  | `sN_focus` | p6 · goal page | season focus idea |
  | `sN_r_moved` | review page (11/14/17/20) · p20 year record | what moved that season |

- [ ] **B6.6 Characters:** test accented characters (é ñ ü ç). Emoji will not display in Helvetica. Accept this and don't claim emoji support.

### B7. Navigation (all pages except the cover)
- [ ] **B7.1 Footer**, bottom right:
  - **CHANGE** "Start · Right now · Returning after a break?" to **Home · Year · Back after a break**;
  - 9pt `ink`, each a pill or tap area at least 20pt tall;
  - links: Home → p2, Year → p3, Back after a break → p21.
- [ ] **B7.2 Season pills** (S1 S2 S3 S4 Year) on pages 9–20 link to the **same type of page** for that season:
  - on goal pages: S1→9, S2→12, S3→15, S4→18;
  - on weekly pages: S1→10, S2→13, S3→16, S4→19;
  - on review pages: S1→11, S2→14, S3→17, S4→20;
  - Year → 20 everywhere.

  (V4 linked all pills to goal pages, even on weekly and review pages.) The current page's pill is `accent` fill with bold white text.
- [ ] **B7.3** In `print`, links can't work. Every place that says "page X" must print the page number.
- [ ] **B7.4** All "page X" references come from the template (generated, not typed). After the D10 reorder, check every reference (Part G).

### B8. Accessibility (`fillable`)
- [ ] **B8.1** `<html lang="en">` so the PDF gets `/Lang`. (V4: missing.)
- [ ] **B8.2** Generate the PDF tagged: Playwright `page.pdf({ tagged: true, outline: true })` (Puppeteer: `tagged: true`). Then confirm the pdf-lib step keeps `/StructTreeRoot`. (V4: untagged.)
- [ ] **B8.3** Use real heading elements in the HTML (`h1` page title, `h2` box titles) so tags carry structure.
- [ ] **B8.4** Don't claim "accessible" or WCAG conformance in marketing. The claim allowed is: "screen-reader labels on every field."

### B9. "Optional" rule
- [ ] **B9.1** If a whole page is optional, say so **once**, in the eyebrow (e.g. "LOOK BACK · 5 MIN · OPTIONAL"). Remove per-field "optional" tags on that page.
- [ ] **B9.2** On required pages, mark at most 1–2 items "(optional)", in `muted` hint style.
- [ ] **B9.3** Delete repeated reassurance where the page already makes it obvious. Each page keeps at most **one** reassurance sentence.

### B10. Voice rules for all copy
- Plain, adult, practical. No therapy-speak, no hype, no clinical words ("evidence collection", "transition", "information").
- Instructions as short imperatives. Questions in first person ("What can wait this year?").
- No "Hope", "journey", "you've got this", or motivational slogans.
- Use the same word for the same thing everywhere: **goal** (not target or outcome), **smallest version**, **weekly record**, **review**, **season**.

### B11. Eyebrow time estimates (update to match new content)

| Page | V4 | V5 |
|---|---|---|
| 4 | 10 MIN · OPTIONAL | 5 MIN · OPTIONAL |
| 5 | 10 MIN | 5 MIN |
| 6 | 5 MIN · OPTIONAL | 5 MIN · OPTIONAL (no change) |
| 7 | 10 MIN | 5 MIN |
| Goal pages | 10 MIN | 10 MIN (no change) |
| Weekly pages | 2 MIN | 2 MIN (no change) |
| Reviews | 2 MIN OR 20 | 2 MIN · MORE IF YOU WANT |

---

## Part C — Page by page

> Page numbers are **V5** numbers. V4 numbers are in brackets where they differ.

---

### START HERE.pdf (separate 1-page document)

**Purpose:** open the right file in under a minute. It is *not* a required step: the main planner must work without it.

**V4 now:**
- Title "Open the planner. Go to page 2. Write one thing you can do today. You're started."
- File line, then "KEEP YOUR ENTRIES" (2 bullets, including "Make a duplicate first…").
- "WANT A DIFFERENT VERSION?" table (4 rows).
- "OPTIONAL EXTRAS" (3 bullets).
- "HONEST NOTES".

**Do:**
- [ ] **CHANGE** the title block to three numbered steps, then one line:
  1. **Open *START WITH THIS ONE.pdf*** in Adobe Acrobat Reader (free on computer, iPad and phone).
  2. **Go to page 2.**
  3. **Write one small thing you can do today.**

  *That's it. You've started.*

  The step text comes from what passes the reader test (G2). If Acrobat fails somewhere, name the reader that passed.
- [ ] **CHANGE** "KEEP YOUR ENTRIES" to **"Keep your plan saved"**:
  - Bullet 1: "Type, then save (Ctrl+S or Cmd+S, or Save in the app)."
  - Bullet 2 (keep): "Keep one working copy where you'll see it: pin it, or put it on your desktop or home screen."
- [ ] **DELETE** "Make a duplicate first if you want a clean spare." (It adds file management. The Undated edition covers reuse.)
- [ ] **ADD**, under step 3, in bold: **"Come back next week:** open *Weekly-Check-2027.ics* to add a weekly reminder, or use the calendar button on page 2."
- [ ] **ADD** a divider, then the label **"Only if you need it"**, above the versions table.
- [ ] **KEEP** the versions table, with these changes:
  - row "Print it" → "Print it at home → **Print-and-Annotate, InkSaver** (recommended: saves ink)";
  - new row: "Print only some pages → Pages 2, 3 and the 3 pages for your current season are enough to start."
- [ ] **CHANGE** the extras list:
  - remove the "Optional-Weekly-Check-2027.ics" line (it is now promoted);
  - keep the wallpaper editor, Season-Reminders-2027.ics and Reminder-Setup-Guide.pdf.
- [ ] **CHANGE** "If a file doesn't work on your device, message us and we'll fix it." to "Something not working? Email **[support address]** and we'll fix it."
  - **The real address is required. If there is none, delete the sentence.**
- [ ] **KEEP** "Honest notes" (research-informed, not clinically tested, not medical advice, © line).

**Check:** a first-time reader reaches page 2 of the right file without reading past the first block.

---

### Page 1 — Cover

**Purpose:** set the tone, then send people to page 2.

**V4 now:**
- Dark background.
- Eyebrow "FOR ADHD BRAINS · 2027".
- Title "The ADHD Year Method".
- 3 lines: "Start anywhere. / Take one useful action. / Return whenever you need to."
- Paragraph: "A flexible, research-informed yearly planner for adults with ADHD. Start in 30 seconds. Use as much or as little as helps."
- Meta row: "24 PAGES · FILLABLE PDF · INFORMED BY PUBLISHED RESEARCH · PRINT OR TABLET".
- No links.

**Do:**
- [ ] **CHANGE** the eyebrow to "FOR ADULTS WITH ADHD · 2027". Undated: "FOR ADULTS WITH ADHD".
- [ ] **KEEP** the title and the 3 lines.
- [ ] **CHANGE** "Start in 30 seconds." in the paragraph to "Your first step takes 30 seconds."
- [ ] **ADD** a button under the paragraph: **"Start → page 2"**.
  - `fillable`: `accent` pill, white bold 14pt, links to p2.
  - `print`: the same text without the pill styling.
- [ ] **CHANGE** the meta row per edition:
  - `fillable`: "24 PAGES · FILLABLE PDF · INFORMED BY PUBLISHED RESEARCH";
  - `print`: "24 PAGES · PRINT & WRITE · INFORMED BY PUBLISHED RESEARCH".

  Delete "PRINT OR TABLET" from the fillable meta row; the other files are listed in START HERE.
- [ ] InkSaver: light background, `ink` title, no dark fill (B1.4).

**Why:** the cover had no way in. A buyer opening the PDF had to guess where to go.

---

### Page 2 — Home

**Purpose:** the only start and return point. Write one action, go do it, set up a way back.

**V4 now** (eyebrow "START HERE", title "Start in 30 seconds.", subtitle "Write one thing you can do today. Then close this planner and do it."):
- Box "What's bothering me most right now? optional · tick any" with 7 checkboxes (`bothering_money` … `bothering_something_else`) and `bothering_note`.
- Box "What would make this week better? optional" (`better_week`).
- Accent box "One thing I can do today" (`next_action`, one-line 41pt, linked to p3).
- Banner "Close this planner. Do it now. The rest can wait."
- "WHEN YOU HAVE MORE ENERGY" with 4 cards:
  - 3 minutes → "Right now" p3;
  - 10 minutes → p9;
  - More time → p4–8;
  - Been away? → p21.
- The bottom ~35% of the page is empty.

**Do:**
- [ ] **CHANGE** eyebrow "START HERE" → "HOME".
- [ ] **KEEP** the title "Start in 30 seconds." (it describes this exercise, which really is 30 seconds).
- [ ] **CHANGE** the subtitle to "Write one small thing you can do today. Then go do it."
- [ ] **DELETE** the "What's bothering me most" box: 7 checkboxes + `bothering_note`. (The categories live on page 5.)
- [ ] **DELETE** the "What would make this week better?" box (`better_week`).
- [ ] **MOVE** the "One thing I can do today" box up to be the **first** element after the subtitle. It stays the page's accent box.
  - Label: `accent-text` bold 10pt.
  - Field `next_action`: one-line, 30pt tall, **12pt** text. Unlink it from p3 (p3 no longer has this field).
- [ ] **ADD** a hint directly under the field (8.5pt `muted`): "Too big? Make it smaller: open the file, send one message, put it by the door."
- [ ] **CHANGE** the banner to **"Go do it. The rest can wait."** (`accent` fill, white serif bold ≥14pt).
- [ ] **ADD** a `fillable`-only line under the banner (8.5pt `muted`): "Save the file so it keeps what you typed."
- [ ] **ADD** a **"Come back next week"** box under the banner (neutral card, not accent):
  - Field `weekly_when` (one-line, 24pt), label "My weekly check happens when…", hint "e.g. Sunday coffee, Monday on the bus".
  - `fillable` adds two buttons under the field (`ink` outline pills, 24pt tall): **[Add to Google Calendar]** and **[Add to Apple or Outlook calendar]**. Link targets are in Part D2.
  - `print` adds a field/line `keep_where`, label "I'll keep this planner by…", hint "e.g. the kettle, my laptop".
- [ ] **CHANGE** "WHEN YOU HAVE MORE ENERGY" → **"WHEN YOU HAVE MORE TIME"**.
- [ ] **CHANGE** the 4 cards. Headings are `ink` serif (not orange); each card is entirely a tap target.

  | Card | Text | Links |
  |---|---|---|
  | 1 | **2 minutes** · "Weekly record" | S1 S2 S3 S4 mini-pills → p10, p13, p16, p19. `print`: "pages 10 · 13 · 16 · 19" |
  | 2 | **10 minutes** · "Plan this season's goal" | mini-pills → p9, 12, 15, 18. `print`: "pages 9 · 12 · 15 · 18" |
  | 3 | **More time** · "The year's direction (pages 4–7)" | → p4 |
  | 4 | **Been away?** · "Start again (page 21)" | → p21 |

- [ ] **KEEP** the bottom white space empty (B5.2).

**Final fields:** `next_action`, `weekly_when`, `keep_where` (print only; in fillable, omit).

**Why:**
- The first input was the 3rd thing on the page, behind 7 life categories that remind people of every problem they have.
- There was no way back to the planner.
- Card 1 opened another dashboard instead of the weekly record.

**Check:** a new user writes an action within 60 s of opening the page, without scrolling.

---

### Page 3 — Year at a glance (V4: "Right now")

**Purpose:** a map of the year. Which season it is, the dates, and the link to each season's pages. Not a place to write actions.

**V4 now:**
- Eyebrow "RIGHT NOW · YOUR PAGE FOR HARD DAYS", title "Right now", subtitle "Only the first box changes often. The goal table copies from your goal pages."
- Accent box: `next_action`, `when`, `deadline`.
- "My main goal this season" table: 4 rows × (radio `now_season` + numeral + `sN_goal1_name` + `sN_smallest`).
- "Things that moved" (`win_1..3`).
- "Your 2027 seasons" strip with 4 date ranges and "1–3 Jan are setup days · the extra day is free".

**Do:**
- [ ] **CHANGE** eyebrow → "YEAR AT A GLANCE", title → **"Your year at a glance."**
- [ ] **CHANGE** subtitle:
  - `fillable`: "Each season's goal fills in from its goal page.";
  - `print`: "Find your season, then go to its pages."
- [ ] **DELETE** the accent box: `next_action` (now on Home only), `when`, `deadline` (deadlines live on p7).
- [ ] **DELETE** the radio `now_season` and the "tick the season you're in" text.
- [ ] **DELETE** "Things that moved" and `win_1`, `win_2`, `win_3` (the weekly record holds this).
- [ ] **CHANGE** the goal table into a **season map** with 4 rows. Each row:

  | Column | Content |
  |---|---|
  | Season | Serif numeral 1–4 in a circle (`ink`) + "Season 1" |
  | Dates | e.g. "4 Jan – 4 Apr". Undated: "Starts ____" one-line field `sN_start` |
  | Goal | `fillable`: linked `sN_goal1_name` (one-line). `print`: no line; leave the column out |
  | Smallest version | `fillable`: linked `sN_smallest`. `print`: leave the column out |
  | Go to | Three small links: "Goal p9 · Weekly p10 · Review p11" (season-specific numbers) |

  Rows are at least 44pt tall (a comfortable tap target in fillable).
- [ ] **CHANGE** the seasons note, placed under the table in `muted` 9pt:
  - dated: "1–3 Jan are setup days. Each season is 13 weeks, Monday to Sunday. Week 13 is for rest, review or catching your breath. Season 4 ends Sunday 2 Jan 2028.";
  - undated: "Each season is 13 weeks. Week 13 is for rest, review or catching your breath."
- [ ] **DELETE** "the extra day is free" (it's wrong: the 52 weeks run to 2 Jan 2028).
- [ ] No accent element on this page.

**Why:**
- V4 page 3 mixed today's action, deadlines, 4 seasons and wins on a page labelled "for hard days". It competed with Home.
- In print, it forced the goal to be copied by hand.

**Check:** from p3 a user reaches their current season's weekly record in one tap or one page-turn.

---

### Page 4 — Look back (optional)

**Purpose:** a quick, optional reminder of what worked before.

**V4 now:**
- Eyebrow "YEAR · STEP 1 OF 4 · LOOK BACK · 10 MIN · OPTIONAL".
- Title "Proof you can do things."
- Subtitle "Collect evidence from 2026, big or tiny. Getting through a hard stretch counts. **Looking back feels heavy? Skip this page.** Nothing later depends on it."
- 4 boxes with 8 ruled lines each: "Something I did or finished" (hint "work, home, health, people"), "Something hard I got through", "Something I did more of than I expected", "What I want less of this year".
- Accent box "What helped?" (hint "a person, a time of day, a place, a deadline, music…"), 6 lines.
- Tint box "WHY WE DESIGNED IT THIS WAY: Expecting to succeed is linked to starting more easily, and low expectation is linked to procrastination in ADHD. This page is your evidence."

**Do:**
- [ ] **CHANGE** the eyebrow time: 10 MIN → 5 MIN.
- [ ] **KEEP** the title "Proof you can do things." (direct, and it is the point of the page; see H, rejected item R3).
- [ ] **CHANGE** subtitle: "Write down a few things from 2026, big or tiny. Getting through a hard stretch counts. **Looking back feels heavy? Skip this page.** Nothing later depends on it."
  - Undated: "from last year".
- [ ] **ADD** a line under the subtitle (9pt): "Want to see a filled-in plan first? **Page 8.**" (link to p8 in fillable).
- [ ] **MOVE** "What helped?" to the **top**, full width. It stays the accent box. 3 lines; `fillable` multi-line, 3 lines. Hint unchanged.
- [ ] **CHANGE** the 4 boxes to 3 lines each (`fillable` multi-line, 3 lines, no inner rules):
  - "Something I did or finished" — keep (hint keep);
  - "Something hard I got through" → "Something hard I got through *(if you want to remember it)*";
  - "Something I did more of than I expected" → **"Something that surprised me"**;
  - "What I want less of this year" → **"Something I'd like to make easier this year"**.
- [ ] **KEEP** the "Why we designed it this way" box unchanged.
- [ ] **KEEP** the field names `back_helped`, `back_did`, `back_hard`, `back_more`, `back_less`. Update their tooltips.

**Why:** 4×8 + 6 = 38 empty lines on an "optional" page read as a long assignment.

---

### Page 5 — Direction

**Purpose:** one-line direction for the year, and what can wait.

**V4 now:**
- Eyebrow "YEAR · STEP 2 OF 4 · DIRECTION · 10 MIN", title "Where is this year heading?", subtitle "Stuck? Tick a word and write one line. Short is fine. You can change it in any review."
- "What matters most to me this year?" (hint "e.g. health and steady income") + 7 checkboxes `matters_*` + `dir_matters` (8 lines).
- "What do I want to change?" (`dir_change`, 8 lines).
- Accent "What am I deliberately not pursuing?" (`dir_not`, 8 lines).
- Footer "The last question matters most. Choosing what not to do protects the rest."

**Do:**
- [ ] **CHANGE** the eyebrow time → 5 MIN.
- [ ] **KEEP** the title.
- [ ] **CHANGE** subtitle: "Stuck? Tick a word and write one line. Short is fine, and *I don't know yet* is a fine answer. You can change it in any review."
- [ ] **KEEP** the 7 category checkboxes (this is where they belong), resized to 20pt (B6.2).
- [ ] **CHANGE** all three boxes to 3 lines (`fillable` multi-line, 3 lines).
- [ ] **CHANGE** "What am I deliberately not pursuing?" → **"What can wait this year?"**, hint "e.g. starting new side projects". It stays the accent box.
- [ ] **CHANGE** the footer to "Choosing what can wait protects the rest." (delete "The last question matters most.").

**Why:**
- "Deliberately not pursuing" is formal for a key idea.
- 24 lines for three one-line answers is homework.

---

### Page 6 — Season ideas (optional)

**Purpose:** optional, rough ideas per season. Only the current season matters.

**V4 now:**
- Eyebrow "YEAR · STEP 3 OF 4 · SEASONS · 5 MIN · OPTIONAL", title "What might each season focus on?"
- "One year from now, I'd be glad if… optional" (`year_glad`, 6 lines).
- "**Only Season 1 matters now.** The others can stay blank, and you can change any of them later."
- 4 season boxes (`s1_focus`…`s4_focus`, 3 lines each). Season 1 is accent-styled "now"; the others "later · optional".

**Do:**
- [ ] **CHANGE** `year_glad` to 2 lines. Delete its "optional" tag (the page is optional; B9.1).
- [ ] **ADD** under the title (10pt): "Your direction (page 5) stays all year. A season focus is one step toward it."
- [ ] **CHANGE** "Only Season 1 matters now. The others can stay blank…" → **"Only the season you're in needs a plan. The others can stay blank, and you can change any of them later."**
- [ ] **CHANGE** all 4 season boxes to the **same neutral style** (no accent on Season 1), 2 lines each.
  - Replace the "now" / "later · optional" tags with each season's date range (dated) or nothing (undated).
- [ ] **KEEP** `sN_focus` linked to the goal pages (B6.5). See the goal-page item about the field's height there.
- [ ] No accent element on this page.

**Why:**
- "Only Season 1 matters now" is wrong for anyone starting after January.
- Four prominent boxes invite over-planning.

---

### Page 7 — What can wait, and what can't

**Purpose:** a parking spot for ideas, plus a short list of real deadlines.

**V4 now:**
- Eyebrow "YEAR · STEP 4 OF 4 · PROTECT · 10 MIN", title "What waits, and what can't."
- "Ideas for later · Good ideas can wait. Waiting isn't abandoning." with 7 rows (`idea_n`, `idea_n_when`), columns "Idea" / "Look again in".
- "Deadlines that don't move · These stay no matter how the plan changes." with 5 rows (`due_n_what`, `due_n_when`, `due_n_step`), columns What / By when / First step.
- Checkbox `deadlines_in_calendar` "I put these in my calendar. *An alert there will find you. This page won't.*"
- Footer "**Missed tracking?** Skip it. **Missed a real deadline?** Check what's still due here, today."

**Do:**
- [ ] **CHANGE** the eyebrow time → 5 MIN.
- [ ] **CHANGE** title → **"What can wait, and what can't."**
- [ ] **ADD** under the title (10pt): "Your season goal is the one thing you're improving. Real deadlines still happen. Keep them here so they don't get lost."
- [ ] **KEEP** "Ideas for later" + "Good ideas can wait. Waiting isn't abandoning." and the 7 rows.
- [ ] **CHANGE** the column header "Look again in" → "Look again in *(optional)*".
- [ ] **CHANGE** "Deadlines that don't move" → **"Real deadlines"**. Subtitle: "Bills, forms, appointments: things that happen whatever the plan says." Keep the 5 rows and 3 columns.
- [ ] **DELETE** the checkbox `deadlines_in_calendar` and its sentence. It stays ticked even after new deadlines are added, so it becomes false.
- [ ] **ADD**, in its place, plain text (no checkbox, 9pt): "Put real deadlines in your calendar too. Your calendar can remind you. This page can't."
- [ ] **KEEP** the footer line.
- [ ] No accent element on this page.

**Why:**
- The planner's "one main goal" rule ignored existing responsibilities.
- The stale checkbox lied.
- "Don't move" isn't true for every deadline.

---

### Page 8 — Example (Sam's year)

**Purpose:** show a coherent, filled-in plan right before the first goal page.

**V4 now:**
- Title "A finished plan, for a feel."
- 5 tint cards (Direction / Season 1 goal / Weekly record / Season 1 review / Changed their mind?).
- Contradictions:
  - the smallest version isn't smaller than the regular action;
  - the cue repeats the action;
  - the reward is the next morning, not immediate;
  - "work blocks" appear from nowhere;
  - the review grades the sleep goal after Sam switched to the portfolio in week 9.

**Do:**
- [ ] **CHANGE** eyebrow → "EXAMPLE · SAM'S YEAR, FILLED IN" (keep). Title → **"Here's what a simple plan looks like."**
- [ ] **CHANGE** all card content to the text in **Part E**, word for word. Keep the visual style (tint cards, italic serif for handwritten answers, small sans labels).
- [ ] **ADD**, at the bottom (9pt `muted`): "Your plan can be shorter than this. One line per box is plenty."

**Why:** an inconsistent example teaches the method wrong.

---

### Pages 9 · 12 · 15 · 18 — Season goal (one template, 4 instances)

**Purpose:** define one goal with a concrete finish line, a regular action, a smallest version and a reminder. Keep a history of goal changes.

**V4 now (page 9):**
- Eyebrow "SEASON 1 · PLAN · 10 MIN", pills, title "**1** Season 1: my goal", "Season 1 · 4 Jan – 4 Apr".
- "What I might focus on · from page 6" (`s1_focus`, linked; **only 22pt tall here**, so multi-line text from p6 is cut off).
- "**One main goal.** Everything else waits on Ideas for later (page 7)."
- Main card:
  - big orange "**1**" + "What do I want? · my main goal" (`s1_goal1_name`);
  - "What does success look like? · something I can point to" (`s1_success`: **one-line field drawn 43pt tall; cuts off real answers**);
  - "What will I do regularly? · e.g. 20 min after dinner" (`s1_regular`, one-line);
  - "My smallest version · for hard days" (`s1_smallest`, one-line);
  - "What will help me remember? · an alarm, a place, 'if … then …'" (`s1_cue`, one-line).
- Faded "OPTIONAL" rows: "A reward I'll give myself" (`s1_reward`), "How I'll start again after a gap" (`s1_again`), "Another goal" ×2 (`s1_goal2`, `s1_goal3`).
- "Goal log" box: "Finished early or changed your mind? Copy the old goal here, then write the new one above. Your weekly record stays as it is. More than four changes? Jot a note and carry on." 4 rows × Goal / From wk / To wk / What happened.

**Do (all four pages unless a page is named):**
- [ ] **KEEP** the eyebrow, pills (re-linked per B7.2), title with orange season numeral, season name and dates.
  - Season 4 dates read **"4 Oct 2027 – 2 Jan 2028"** (V4: "4 Oct – 2 Jan 2028").
- [ ] **CHANGE** "What I might focus on · from page 6" → "Focus idea · from page 6". Field `sN_focus`: **multi-line, 2 lines, ≥30pt tall**, still linked.
- [ ] **CHANGE** "**One main goal.** Everything else waits on Ideas for later (page 7)." → "**One main goal to work on.** Ideas wait on page 7. Real deadlines still count: they're on page 7 too."
- [ ] **ADD** on **pages 12, 15, 18 only**, above the card (10pt `ink`): "**Same goal as last season?** Write its name and leave the rest blank. Your earlier plan still stands."
- [ ] **ADD** on **page 18 only**, above that line, as the page's accent box: "**Before choosing something new: is there something worth finishing?**"
- [ ] **DELETE** the big orange "1" before "What do I want?" (left over from multi-goal versions; it reads as "goal 1 of several").
- [ ] **CHANGE** the card fields:

  | Label (V5) | Hint (V5) | Field | Type & size |
  |---|---|---|---|
  | What do I want? | my main goal | `sN_goal1_name` | one-line, 26pt |
  | What does success look like? | something I can point to, e.g. "3 projects online" | `sN_success` | **multi-line, 2 lines (≥36pt)**. This was the truncation bug. |
  | What will I do regularly? | e.g. 20 min after lunch, or "whenever I…" | `sN_regular` | multi-line, 2 lines |
  | My smallest version | so small it's hard to skip, e.g. "open the folder" | `sN_smallest` | multi-line, 2 lines |
  | What will help me remember? | an alarm, a place, "if … then …". Make it a card: page 24 | `sN_cue` | multi-line, 2 lines |
  | Small reward right after *(optional)* | e.g. a favourite song | `sN_reward` | one-line, 24pt, **inside the card**, normal (not faded) style |

  `print`: each 2-line field = 2 ruled lines at 22pt pitch.
- [ ] **CHANGE** the success underline from orange to `ink`. The page's accent is the season numeral only. On p18 the finish-first box is the accent.
- [ ] **DELETE** both "OPTIONAL" rows and these fields: `sN_again` ("How I'll start again after a gap": the smallest version and page 21 cover it) and `sN_goal2`, `sN_goal3` ("Another goal" contradicts "one main goal").
- [ ] **CHANGE** "Goal log" → **"Goals I finished or changed"**.
  - Instruction: "Finished or changed your goal? Write the old one here first, then the new one above. Rough weeks are fine."
  - Delete "Your weekly record stays as it is." and "More than four changes? Jot a note and carry on."
- [ ] **CHANGE** the goal-log columns from Goal / From wk / To wk / What happened to:

  | Goal | Weeks | What happened |
  |---|---|---|
  | `sN_logK_goal` | `sN_logK_weeks` (hint "e.g. 1–11") | `sN_logK_outcome` (hint "finished, changed, let go") |

  Merge the `from` and `to` fields into `weeks`. Keep 4 rows.
- [ ] Use the freed space to give the card fields room. Don't add new content.

**Why:**
- The most important answer (success) was being cut off.
- "Another goal" fields undercut the method.
- The "start again" field duplicated other pages.
- On paper, seasons 2–4 made people rewrite an unchanged plan.
- Finish-first guidance arrived after Season 4 had ended.

---

### Pages 10 · 13 · 16 · 19 — Weekly record (one template, 4 instances)

**Purpose:** the most-used page. A record of what happened each week, in about 2 minutes. It is not a to-do list.

**V4 now (page 10):**
- Eyebrow "SEASON 1 · WEEKLY · 2 MIN", pills, title "**1** Season 1: weekly record".
- Table header: Wk / Dates / Moved / Paused / "What moved? · a number, a few words or a milestone" / "Next step".
- Rows 1–12: two **independent checkboxes** (`sN_wNN_moved`, `sN_wNN_paused`, so both can be ticked) and two multi-line fields (`sN_wNN_what`, `sN_wNN_next`).
- Row 13: shaded, "A week to rest, review or adjust" / "Review: page 11". It has checkboxes but **no text fields**.
- Bottom-left tint box: "**Your 2 minutes:** tick Moved or Paused · write what moved · write one next step. **Missed weeks stay blank. No catch-up.**"
- Bottom-right: "Back after a break? I picked up again at week" (`sN_pickup`).

**Do:**
- [ ] **ADD** a subtitle directly under the title (10pt `ink` bold): **"Missed weeks stay blank. No catch-up."**
- [ ] **ADD**, on **page 19 only**, a second subtitle line (10pt regular): "Busy month? Keep the smallest version."
- [ ] **CHANGE** the table header:
  - "Moved" stays, plus a small hint row under the header (8pt `muted`): "Moved = you did something toward it, even tiny · Paused = not this week";
  - "What moved?" → **"What happened"**, hint "a number, a few words or a milestone";
  - "Next step" → **"Next step *(optional)*"**.
- [ ] **CHANGE** Moved/Paused into one **radio group per week**: `sN_wNN_status` with values `Moved` / `Paused`, off-toggling enabled, 20pt targets (B6). Delete the old `_moved` / `_paused` checkboxes.
- [ ] **ADD** text fields to row 13: `sN_w13_what`, `sN_w13_next`, same size as the other rows.
  - Print "rest, review or adjust" as an 8pt `muted` label inside the What-happened cell, above the line.
  - Keep "Review → page 11" (season-specific) as a small link in the Next-step cell, above the line.
- [ ] **CHANGE** the bottom-left tint box → "**Each week:** tick Moved or Paused, then write one line. That's it. This is a record, not a to-do list: your next action lives on Home (page 2)."
- [ ] **DELETE** "Back after a break? I picked up again at week" and the field `sN_pickup` (another record to maintain; the tally on page 21 covers coming back).
- [ ] **ADD**, in its place, bottom-right: "**Been away?** Page 21" (link).
- [ ] **ADD**, in `print` only, under the tint box (8.5pt `muted`): "Tip: mark this week with a pencil dot or a sticky tab."
- [ ] **KEEP** the date column and the row heights (≥ 40pt per row; V4 ≈ 44pt).
- [ ] Accent on this page: season numeral and current-season pill only.

**Why:**
- Moved and Paused could contradict each other.
- Week 13 couldn't be used.
- The no-catch-up rule sat below a table of possibly blank rows, so people saw the "failure" first.
- The next step got written in two places and went stale.

---

### Pages 11 · 14 · 17 — Season review (one template, 3 instances; page 20 has its own section)

**Purpose:** 2 minutes. What moved, and one decision about the goal. Anything more is extra.

**V4 now (page 11):**
- Eyebrow "SEASON 1 · REVIEW · 2 MIN OR 20", title "**1** Season 1 review and transition", "**Short on energy?** Do only the first box."
- Accent "The 2-minute review" box:
  - "What moved this season?" (`s1_r_moved`, one-line);
  - "Reached 'done'?" radio `s1_reached` (Yes / Partly / Not yet);
  - "What now?" radio `s1_decision` (Continue / Simplify / Change approach / Change it or let it go).
- Two boxes of ~15 ruled lines: "What worked, what didn't" (`s1_r_worked`) and "What changed in my life or commitments" (`s1_r_changed`).
- "Does my yearly direction (page 5) still fit?" radio `s1_direction_fit` (Yes / Adjust it).
- "Next season: my main goal · copies to the next goal page" (`s2_goal1_name`).
- Footer: "**Priorities changed completely?** Rewrite page 5 and choose this season's goal again. **Achieved nothing?** That is information: choose 'what now' and carry on."
- Page 14 differs:
  - title "Season 2 review and midyear reset";
  - boxes ~13 lines;
  - "Half-year check · How am I doing against what I want this year (page 6)?" (`s2_halfyear`) + radio `s2_direction_fit` (Direction still fits / Adjust direction / Re-plan the rest of the year), replacing the p5 direction question.
- Page 17 differs:
  - title "Season 3 review and year-end focus";
  - "One achievable outcome before the year ends · Pick something realistic." (`s3_yearend_outcome`) replaces the direction question.

**Do (all three unless named):**
- [ ] **CHANGE** eyebrow "2 MIN OR 20" → "2 MIN · MORE IF YOU WANT".
- [ ] **CHANGE** titles:
  - p11 "Season 1 review and transition" → **"Season 1 review"**;
  - p14 "Season 2 review and midyear reset" → **"Season 2 review and half-year check"**;
  - p17 keep "Season 3 review and year-end focus".
- [ ] **CHANGE** "**Short on energy?** Do only the first box." → **"The first box is enough."**
- [ ] **CHANGE** the accent box (stays the page's accent):
  - title "The 2-minute review" (keep);
  - "What moved this season?" → field `sN_r_moved` **multi-line, 2 lines**, linked to the year record (B6.5);
  - **DELETE** radios `sN_reached` and `sN_decision`;
  - **ADD** radio `sN_outcome`, label "**This goal is:**", options **Finished · Keep going · Make it smaller · Try another way · Let it go**. 20pt targets; options wrap to 2 rows if needed.
- [ ] **ADD**, under the accent box (9pt `muted`): "Finished? Well done. Note it in *Goals I finished or changed* (page 9)." Season-specific page.
  - `print` adds: "Want a year record? Copy the 'What moved' line to page 20."
- [ ] **CHANGE** the two reflection boxes to **4 lines each** (`fillable` multi-line, 4 lines, no inner rules). Keep labels "What worked, what didn't" and "What changed in my life or commitments".
- [ ] **p11 only:** keep "Does my yearly direction (page 5) still fit?" with Yes / Adjust it (20pt). Add hint "No direction written? Skip this."
- [ ] **p14 only:**
  - "Half-year check · How am I doing against what I want this year (page 6)?" → "**Half-year check:** What would make the next few months better?" (`s2_halfyear`, multi-line 2 lines);
  - radio options → "Direction still fits · Adjust direction · Start fresh for the second half".
- [ ] **p17 only:** "One achievable outcome before the year ends · Pick something realistic." → "**One thing I could finish before the year ends**" with hint "Finishing something already started is often easier than starting something new." (`s3_yearend_outcome`, one-line 26pt).
- [ ] **CHANGE** "Next season: my main goal · copies to the next goal page":
  - `fillable`: label **"Next season's goal"**, hint "fills in on page 12" (season-specific); keep the linked `s(N+1)_goal1_name`;
  - `print`: **delete the field**, and print instead "**Next:** choose next season's goal on page 12."
- [ ] **CHANGE** the footer:
  - keep "**Priorities changed completely?** Rewrite page 5 and choose this season's goal again.";
  - replace "**Achieved nothing?** That is information…" with "**Didn't go to plan?** That's useful to know. Pick one option above and carry on."

**Why:**
- Two 15-line boxes turned a 2-minute review into an essay.
- There was no "Finished" option.
- "Achieved nothing" is harsh.
- The half-year question assumed page 6 had been filled.
- On paper, the next goal had to be written twice.

---

### Page 20 — Season 4 review + the year

**Purpose:** close Season 4 the same way as other seasons, then see the year's results.

**V4 now:**
- Eyebrow "SEASON 4 · REVIEW · THEN THE YEAR", title "Close the season. Look at the year."
- Accent box "Season 4: the 2-minute review · Finish what's open before starting anything new." with `s4_r_moved`, `s4_reached`, `s4_decision`.
- "Year record · What I did and learned each season. It fills in as you go." 4 lines (`yr_s1..4`).
- "Optional: the year in view. Skip it if you're done."
- 6 boxes of 3 lines: A first step I took (`yr_first`), A result I'm glad of (`yr_result`), A time I came back after a break (`yr_back`), What I learned about how I work (`yr_learned`), accent **The year in one line** (`yr_line`), Where I'll start next year (`next_year`).
- Footer: "**Finished the year?** Use this direction again or write a new one on page 5. Your Ideas for later carry over. **Priorities changed completely?** Rewrite page 5."

**Do:**
- [ ] **KEEP** the title and eyebrow.
- [ ] **CHANGE** the accent box to the same structure as other reviews: "What moved this season?" (`s4_r_moved`, multi-line 2 lines) + radio `s4_outcome` (D6).
  - Delete `s4_reached` and `s4_decision`.
  - **Delete** "Finish what's open before starting anything new." (it is now on page 18).
- [ ] **CHANGE** "Year record" → **"Things I made happen this year"**. Four rows labelled with season name and dates.
  - `fillable`: the rows are the linked `s1_r_moved` … `s4_r_moved` widgets (delete `yr_s1..4`); hint "Fills in from each season's review."
  - `print`: 4 ruled lines; hint "One line per season, if you want."
- [ ] **KEEP** "Optional: the year in view. Skip it if you're done."
- [ ] **DELETE** "The year in one line" (`yr_line`). It's another summary task.
- [ ] **CHANGE** layout to 5 boxes:
  - row 1: first step · result;
  - row 2: came back · learned;
  - row 3: "Where I'll start next year" (`next_year`) full width.

  The page's only accent is the review box; "Where I'll start next year" stays neutral. 3 lines each.
- [ ] **CHANGE** the footer: "**Finished the year?** Use this direction again or write a new one on page 5. Copy any Ideas for later (page 7) you still want into next year's planner. **Priorities changed completely?** Rewrite page 5."

**Why:**
- The year record claimed to "fill in as you go" but nothing filled it.
- "Carry over" implied automatic transfer.
- Finish-first guidance came too late.

---

### Page 21 — Back after a break

**Purpose:** a reusable page that gets someone moving again in 2 minutes, without reconstructing anything.

**V4 now (sage theme):**
- Eyebrow "ANY TIME · NO CATCH-UP NEEDED", title "Start here whenever you return."
- Subtitle "Weeks or months can go by. Everyone has them. **Nothing is lost and nothing needs catching up.** Do these three things, right here."
- Three steps:
  1. "What needs my attention today?" (`restart_attention`);
  2. "The smallest useful thing I can do" (`restart_smallest`);
  3. checkbox `restart_done` "**I did it.** That counts as coming back."
- "WHEN YOU'RE READY: Open the weekly record for the season you're in (page 3 lists the dates), find this week and carry on. Missed weeks stay blank. Then check what's still due on page 7."
- Pills S1–S4 → **goal pages p9/12/15/18 (wrong)**, Year → p20.
- "WHAT IS THE PLAN TELLING YOU?" 4 cards: It works. Continue. / It's overwhelming. Simplify. / It isn't producing results. Change the approach. / It no longer matters. Change it or let it go.
- Two boxes of 10 lines: "A kind thing I'll say to myself" (`kind_words`), "Someone I can tell when I restart" (`tell_someone`).
- "Times I came back · no dates · tick one each time": 12 checkboxes (`restart_log_01..12`).

**Do:**
- [ ] **CHANGE** title → **"Back after a break? Start here."**
- [ ] **CHANGE** subtitle → "Weeks or months can go by. **Missed weeks stay blank. Nothing needs catching up.** Do these two things, right here." (Delete "Everyone has them" and "Nothing is lost".)
- [ ] **CHANGE** step 1 label → "One thing that needs attention today". Keep `restart_attention`, one-line 26pt.
- [ ] **KEEP** step 2 "The smallest useful thing I can do" (`restart_smallest`), one-line 26pt. This is the page's accent field (circle in `sage-fill`).
- [ ] **DELETE** step 3 and the checkbox `restart_done` (in fillable it stays ticked forever).
- [ ] **ADD**, under step 2 (10pt): "Try that first. Then tick a circle: that counts as coming back."
- [ ] **MOVE** "Times I came back · no dates · tick one each time" with its 12 circles up, directly under that line. Circles 20pt, outline `sage-fill`.
- [ ] **CHANGE** the "WHEN YOU'RE READY" text → "Open this week's weekly record (page 3 lists the dates) and carry on. Then check what's still due on page 7."
- [ ] **CHANGE** the pill links: S1 → **p10**, S2 → **p13**, S3 → **p16**, S4 → **p19**, Year → p20.
  - Pill labels: "S1 · p10" etc. in `print`; "S1" in `fillable`.
- [ ] **CHANGE** "WHAT IS THE PLAN TELLING YOU?" → **"WHAT WOULD HELP NOW?"**. The cards use the D6 words:
  - "**It works.** Keep going."
  - "**It's too much.** Make it smaller."
  - "**It isn't working.** Try another way."
  - "**It no longer matters.** Let it go."
- [ ] **CHANGE** the two boxes to **2 lines each**. "Someone I can tell when I restart" → "Someone I can tell when I restart *(optional)*". `fillable`: multi-line 2 lines.
- [ ] **ADD** a bottom note (8.5pt `muted`):
  - `print`: "Write in pencil: you'll use this page again.";
  - `fillable`: "Next time, just type over these answers."
- [ ] **CHANGE** colors per B1:
  - circles `sage-fill` #5B7A63 with white numbers;
  - no sage-colored text;
  - background `sage-bg` stays (it marks this page as different, which is good).

**Why:**
- The links sent people to goal pages while the text said "weekly record".
- The checkbox went stale.
- 20 lines of emotional prompts turned recovery into homework.
- On paper, a filled-in page couldn't be reused.

---

### Page 22 — Your phone (V4 page 23, optional)

**Purpose:** optional extra cues: the weekly calendar check (repeated from Home), season alerts and the wallpaper.

**V4 now:**
- Eyebrow "YOUR PHONE · OPTIONAL", title "Your goal, where you actually look."
- 4 orange numbered steps (open Lockscreen-Wallpaper-Editor.html "in any browser (More versions › Extras)"; type focus + cue, tick Discreet; tap Download, set as lock screen; **Update it only when your goal changes.**).
- "Season alerts (optional): import Season-Reminders-2027.ics … A weekly alert is optional: Optional-Weekly-Check-2027.ics. When one appears, open page 3 or your tracker and do the next step."
- Checkbox `alerts_set` "I set my season alerts. *Optional.*"
- "Word ideas: steady · enough · finish · gentle · show up · simple · brave".
- "Optional. Skip this page and the planner still works."
- Phone mock: "STEADY / CURRENT FOCUS Finish the first draft. / WHEN I SIT AT MY DESK Write one paragraph before opening social media. / PROGRESS, NOT PERFECTION."

**Do:**
- [ ] **ADD** a "Weekly check" block at the top. `fillable`: the same two calendar buttons as Home (Part D2). `print`: "Use your calendar's repeat option: every week, titled 'Weekly check: open the planner'."
- [ ] **CHANGE** step circles from `accent` to `ink` outline (B2).
- [ ] **CHANGE** step 1 → "Open **Lockscreen-Wallpaper-Editor.html** (folder: More versions › Extras)."
  - Then add the tested device note from Part G2, e.g. "Works in a computer browser; then send the image to your phone."
  - **Do not write "any browser" unless tested.**
- [ ] **CHANGE** step 3 → "Tap Download. Then set the image as your lock screen in your phone's settings."
- [ ] **CHANGE** step 4 → "**Update it when your goal or reminder changes.**"
- [ ] **CHANGE** the season-alerts paragraph → "**Season alerts:** open *Season-Reminders-2027.ics* (More versions › Extras) for 4 alerts, one at the start of each season. When one appears, open page 3."
- [ ] **DELETE** the weekly-alert sentence (it is now on Home and at the top of this page).
- [ ] **DELETE** the checkbox `alerts_set` and "I set my season alerts. Optional."
- [ ] **KEEP** "Word ideas" (they serve the Discreet option) and "Optional. Skip this page and the planner still works."
- [ ] **CHANGE** the phone mock: delete "PROGRESS, NOT PERFECTION." (generic slogan). Make the same change in the wallpaper editor's default template (D3).
- [ ] Update "page 3" references if needed (B7.4).

**Why:**
- The weekly alert was the product's return mechanism but was buried here.
- The steps overpromised device support.
- The checkbox went stale.

---

### Page 23 — Sources (V4 page 24, optional reading)

**Purpose:** honest research basis and limits.

**V4 now:**
- Eyebrow "SOURCES · OPTIONAL READING", title "What the research says, and what it doesn't."
- Table with 7 rows (Basis / Design choice / What research supports / Limits).
- 9 references with DOI links (some DOIs wrap mid-string).
- Disclaimer paragraph.

**Do:**
- [ ] **CHANGE** row "Goals that feel doable":
  - "What research supports": "Lower expectancy partly explains ADHD–procrastination links [3]." → "Lower expectation of success is **linked to** procrastination in ADHD [3].";
  - Limits: "Correlational. 'About 70%' is our rule of thumb, not a threshold." → **"Correlational."**
- [ ] **CHANGE** row "Change things up each season" → design choice "A fresh goal each season"; Limits → "Brain-imaging study. Doesn't test this planner."
- [ ] **CHANGE** row "Our design choice", Limits column: "Sensible defaults. Change them if they don't fit you." → "Sensible defaults, not research findings. Skip or adapt any of them."
- [ ] **CHANGE** the reference list:
  - 8.5pt minimum;
  - each DOI printed on one line as "doi.org/10.…", allowed to break only at "/";
  - each DOI a single link (V4 had duplicate link boxes for wrapped DOIs).
- [ ] **KEEP** the disclaimer paragraph and the "Research-informed" vs "Our design choice" distinction.

**Why:** the table referenced a 70% rule the planner no longer uses. Some wording implied causation.

---

### Page 24 — Reminder cards (V4 page 22, optional cut-out)

**Purpose:** put one "if… then…" cue where the action happens.

**V4 now:**
- Eyebrow "CUT OUT · REMINDER CARDS · OPTIONAL", title "Put the plan where it happens."
- "**Start with one card.** The others are optional. Write an 'if … then …' from your goal page, cut it out and put it exactly where the 'if' happens: the mirror, the laptop, the fridge, the front door."
- 6 dashed cards with IF (`cardN_if`), THEN I (`cardN_then`) and "Put me: ____" (**not fillable**).
- Footer: "Tablet user? Screenshot a card and set it as a reminder at the right time or place."

**Do:**
- [ ] **CHANGE** the instruction → "**Start with one card.** Copy the 'What will help me remember?' line from your goal page. Cut the card out and put it where the 'if' happens: the mirror, the laptop, the fridge, the front door."
- [ ] **ADD** a `print` note at the top-right, 9pt bold: "**Print this page on its own before cutting.**"
- [ ] **CHANGE** card 1 into a printed, filled example (no fields), in italic serif:
  - IF *I open my laptop*;
  - THEN I *open the project file first*;
  - Put me: *on the laptop lid*.
- [ ] Cards 2–6 stay fillable:
  - keep `card2_if` … `card6_then`;
  - **ADD** `cardN_where` fields for "Put me:" (one-line, ≥18pt);
  - delete `card1_if` and `card1_then`.
- [ ] **CHANGE** IF / THEN I labels to `accent-text` (#A8461F). Allowed here because they are the card's structure.
- [ ] **CHANGE** the footer → "No printer or scissors? A sticky note works too. On a tablet or phone: screenshot a card and set it as your lock screen, or type the same words into a phone reminder."

**Why:**
- On the old page 22, cutting the cards destroyed page 21 on the back.
- "Put me" couldn't be filled in.
- Six blank cards looked like six tasks.

---

## Part D — Package, files and extras

### D1. Folder structure (the download)
```
START HERE.pdf
START WITH THIS ONE - ADHD Year Method 2027 (fillable, Letter).pdf
Weekly-Check-2027.ics                 ← moved up from Extras, renamed
More versions/
  Fillable A4 …pdf
  Print-and-Annotate Letter …pdf / A4 …pdf
  Print-and-Annotate InkSaver Letter …pdf / A4 …pdf
  Undated/ (fillable + print, Letter + A4)
  Extras/
    Lockscreen-Wallpaper-Editor.html
    Season-Reminders-2027.ics
    Reminder-Setup-Guide.pdf
```
- [ ] **D1.1** Rename `Optional-Weekly-Check-2027.ics` → `Weekly-Check-2027.ics` and move it to the top level.
- [ ] **D1.2** Every PDF variant is built from the same template with flags (D1). None is edited by hand.

### D2. Calendar links and files
- [ ] **D2.1 Google Calendar button** (works from any PDF reader, because it's a normal web link):
  ```
  https://calendar.google.com/calendar/render?action=TEMPLATE&text=Weekly%20check%20%E2%80%94%20ADHD%20Year%20Method&details=Open%20your%20planner.%20Tick%20Moved%20or%20Paused.%20Write%20one%20line.&recur=RRULE:FREQ%3DWEEKLY
  ```
  Test that the weekly repeat is kept (G2). If it isn't, add the sentence "Set it to repeat weekly" next to the button.
- [ ] **D2.2 Apple / Outlook button:** host `Weekly-Check-2027.ics` at a public HTTPS address and link the button there. **Don't** link to the local file: links from a PDF to local files are unreliable, especially on iPhone and iPad.
  - If hosting isn't available at launch, the button text becomes "Open *Weekly-Check-2027.ics* from your download folder" (no link).
- [ ] **D2.3 Content of Weekly-Check-2027.ics:**
  - one event, `SUMMARY:Weekly check — ADHD Year Method`;
  - `DESCRIPTION:Open your planner. Tick Moved or Paused. Write one line.`;
  - first occurrence Sunday 10 Jan 2027, 18:00 floating local time, 10 minutes long;
  - `RRULE:FREQ=WEEKLY;UNTIL=20280102`;
  - one alarm at the event time.
- [ ] **D2.4 Season-Reminders-2027.ics:** keep the 4 events, but change each description to an action, e.g. "Season 2 starts. Open your planner to page 12 and choose this season's goal." Pages: 9, 12, 15, 18.
- [ ] **D2.5 Undated edition:**
  - no dated .ics;
  - Home shows only the Google button (it starts from the day it's clicked) plus the `weekly_when` field;
  - D2.2 hosting is optional.

### D3. Wallpaper editor (Lockscreen-Wallpaper-Editor.html)
- [ ] **D3.1** Delete the default tagline "PROGRESS, NOT PERFECTION."
- [ ] **D3.2** Test on: desktop Chrome/Safari, iPhone Safari (opened from Files), Android Chrome. Write the tested instruction into page 22 step 1.
- [ ] **D3.3** No other changes (out of scope).

### D4. Reminder-Setup-Guide.pdf
- [ ] **D4.1** Not reviewed for V5. Only update the file names (Weekly-Check-2027.ics) and alert wording to match D2.

### D5. Undated edition: template rules
- [ ] Dates are replaced as follows:
  - page 3 "Starts ____" per season;
  - goal pages: "Season 1 · starts ____";
  - weekly rows: "Week of ____" fields (`sN_wNN_date`, one-line, 60pt wide).
- [ ] Delete "1–3 Jan are setup days" and every 2027/2028 date.
- [ ] Page 4 says "last year" instead of "2026".

### D6. Product listing (shop page, not reviewed)
- [ ] Don't claim the planner manages ADHD or replaces treatment. Allowed: "helps you plan, start and come back."
- [ ] Use "Your first step takes 30 seconds," not "Start in 30 seconds," in marketing.
- [ ] Don't claim accessibility conformance (B8.4) or support for any reader not passed in G2.

---

## Part E — Corrected example (page 8), final text

Card titles are small sans. Answers are italic serif. Labels in answers are bold italic, as in V4.

**Card 1 — Direction (page 5)**
*Matters most: steady income. Change: start more of what I mean to. Can wait: new side projects.*

**Card 2 — Season 1, main goal (page 9)**
- ***What I want:*** *publish my portfolio.*
- ***Success:*** *3 projects online.*
- ***Regularly:*** *20 minutes after lunch.*
- ***Smallest version:*** *open the folder and pick one image.*
- ***To remember:*** *if I finish lunch, then I open the portfolio folder.*
- ***Small reward:*** *a favourite song right after.*

**Card 3 — Weekly record (page 10)**

| Week | Moved? | What happened | Next step |
|---|---|---|---|
| Jan 4–10 | ✓ Moved | Picked images for project 1 | Write its caption |
| Jan 11–17 | ✓ Moved | Project 1 online | Start project 2 |
| Jan 18–24 | Paused | — | Smallest version: pick one image |
| Jan 25–31 | ✓ Moved | Project 2 half done | — |

*The third week was a pause. Sam skipped the catch-up and restarted with the smallest version.*

**Card 4 — Season 1 review (page 11)**
*What moved: 3 projects online by week 11. **This goal is:** Finished. **Next season's goal:** send the portfolio to 5 studios.*

**Card 5 — Goals I finished or changed (page 9)**
*Publish my portfolio · weeks 1–11 · finished.* *Weeks 12–13 were for rest. One line went to the year record (page 20).*

Footer (9pt `muted`): "Your plan can be shorter than this. One line per box is plenty."

---

## Part F — Final field list (`fillable`)

| Page | Delete | Add | Change type/size |
|---|---|---|---|
| 2 | `bothering_*` (8), `better_week` | `weekly_when` | `next_action` 30pt, 12pt text, unlinked from p3 |
| 3 | `next_action`, `when`, `deadline`, `now_season`, `win_1..3` | (undated) `s1_start..s4_start` | — |
| 4 | — | — | all 5: multi-line, 3 lines |
| 5 | — | — | `dir_*` multi-line 3 lines; checkboxes 20pt |
| 6 | — | — | `year_glad` 2 lines; `sN_focus` 2 lines |
| 7 | `deadlines_in_calendar` | — | — |
| 9/12/15/18 | `sN_again`, `sN_goal2`, `sN_goal3`, `sN_logK_from`, `sN_logK_to` | `sN_logK_weeks` | `sN_focus` multi-line ≥30pt; `sN_success`, `sN_regular`, `sN_smallest`, `sN_cue` multi-line 2 lines |
| 10/13/16/19 | `sN_wNN_moved`, `sN_wNN_paused`, `sN_pickup` | `sN_wNN_status` (radio), `sN_w13_what`, `sN_w13_next`; (undated) `sN_wNN_date` | — |
| 11/14/17/20 | `sN_reached`, `sN_decision`; p20: `yr_s1..4`, `yr_line` | `sN_outcome` (radio, 5 options) | `sN_r_moved` multi-line 2 lines, linked to p20; reflections 4 lines |
| 21 | `restart_done` | — | `kind_words`, `tell_someone` 2 lines; circles 20pt |
| 22 (phone) | `alerts_set` | — | — |
| 24 (cards) | `card1_if`, `card1_then` | `card2_where` … `card6_where` | — |

All checkboxes and radios: 20pt. All tooltips updated to the new labels.

---

## Part G — Release checks (all must pass before sharing)

### G1. Automated (script, run on every build)
- [ ] The field list matches Part F. No linked (duplicate-name) fields except those in B6.5.
- [ ] Every link goes to the page listed in this spec. Check especially: page 2 cards, page 3 rows, page 21 pills, the season pills (B7.2), the cover button.
- [ ] Every "page X" text reference matches the V5 page numbers (D10 reorder).
- [ ] `/Lang` present, `/StructTreeRoot` present, `pdffonts` shows no Type 3.
- [ ] Fill every text field with a 120-character string, render all pages, and confirm no text is cut off.
- [ ] Checkboxes and radios are at least 20 × 20pt.

### G2. Reader test (about 1.5 h)
Readers: **Adobe Acrobat Reader (Windows or Mac) · Acrobat Reader (iPad) · iPhone/iPad Files app · Chrome's built-in PDF viewer · macOS Preview**. In each:
- [ ] Type, save, close, reopen: entries still there.
- [ ] Typing on p9 success shows up wrapped. Linked fields update on the other pages.
- [ ] Moved/Paused is either/or and can be cleared. The review outcome is either/or.
- [ ] Links on p1, p2, p3, p21 and the pills work. The Google button opens a weekly event.
- [ ] Print to PDF: typed text appears in full.

Record pass/fail. **START HERE names only readers that pass.** Readers that fail get the line "Using another app? The Print-and-Annotate version works in any PDF app with a pen tool."

### G3. Real paper (about 45 min)
Print pages 1, 2, 9, 10, 11, 21, 24 at home quality on **Letter and A4**, in **grayscale**, **double-sided**:
- [ ] Handwriting fits on the 22pt lines.
- [ ] The hierarchy reads without color (the accent box is still obvious).
- [ ] The InkSaver cover uses almost no ink.
- [ ] Page 24's back is page 23 (sources), not anything people write on.

### G4. People (3 adults with ADHD, about 30 min each, no explanation; at least 1 on paper, 1 on a tablet)
Tasks and targets:
- [ ] "Start using this." → a written action within **60 s** of opening the main PDF.
- [ ] "It's week 3 of Season 1. Do your weekly check." → done on **one** page, no help.
- [ ] "You finished your goal. Record that and choose a new one." → uses the Finished option + goal log, nothing lost.
- [ ] "You've been away for 2 months. Start again." → done from page 21, no help.
- [ ] Ask afterwards: "What felt like too much?" Write down the exact words.

Fix anything **two or more** people stumble on. Then ship. No more critique rounds before this test.

### G5. Stress cases (spot-check during G2–G4)

| Situation | Must be true in V5 |
|---|---|
| Only 30 seconds | Home: one field, one action |
| Everything feels urgent | p7 keeps real deadlines separate from the goal |
| Can't start the action | the hint under the action offers a smaller step |
| Changes goal mid-season | the goal log keeps the old one; the weekly record is untouched |
| Paper only | no required copying between pages |
| Phone only | pages are usable zoomed; targets ≥20pt; the print version is offered if a reader fails |
| Missed 8 weeks | p21 → this week's record in one tap or turn; blank rows are expected |
| Skipped pages 4–7 | every review still makes sense |
| Long answer | wraps and prints in full |
| No notifications wanted | `weekly_when` routine cue on Home |
| Double-sided print | cutting cards destroys nothing |

---

## Part H — Every critique point → where it's handled

This table covers both critiques: the first review, and the V4 "final comprehensive" review. The IDs point into this document.

### H1. Product-level problems
| Critique point | Handled in |
|---|---|
| Nothing brings the user back; the alert is hidden and optional | D4, p2 "Come back next week", D1.1, D2, p22 |
| Three competing entry points (p2, p3, p21) | D2, p2, p3, p21 |
| The first action is not the first input | D3, p2 |
| Cross-page memory load ("see page X") | B7, p3 map, p21 links, D5 |
| Realistic answers get cut off | B6.1, goal pages (`sN_success`), G1 |
| Digital and paper not designed independently | D1 + all `print` / `fillable` items |
| Current action and history overlap; the next step goes stale | weekly tint box text, Home owns the action, goal log |
| Empty ruled boxes = homework | B5, pages 4, 5, 6, 11/14/17, 20, 21 |
| "Optional" everywhere, no clear core | B9 |
| Progress not visible | D6 Finished, p20 "Things I made happen", p21 tally |
| The 30-second promise is overstated | p1 copy, D6 listing |
| 35-minute year setup after a 30-second promise | B11 (now 5+5+5+5, page 4 optional) |
| Fillable PDF saving is unreliable (iOS, Preview) | G2 test + START HERE names only readers that pass |
| The product is honest about its limits (can't self-initiate) | D6 listing rule |

### H2. Page-level points
| Page | Critique point | Handled in |
|---|---|---|
| START HERE | the filename comes late; "You're started" phrasing; administrative wording; duplicate copy; no contact; recommend one reader; print only some pages; InkSaver recommended | START HERE section |
| 1 | no start link; "Start in 30 seconds"; "FOR ADHD BRAINS" reductive | p1 |
| 2 | life categories trigger worry; optional question before the action; "what if I can't start"; "did I save?"; "more energy" wording; card 1 led to another dashboard | p2 |
| 3 | overloaded; "hard days" label; technical "copies" wording; when/deadline; season tick; "things that moved" vague; "extra day is free" | p3 |
| 4 | 38 lines; "Collect evidence"; hard-memory prompt; "more than expected" needs memory; negative list; example after the setup | p4 |
| 5 | existential question; "I don't know yet"; formal "not pursuing"; "last question matters most" | p5 |
| 6 | "Only Season 1" wrong later in the year; over-planning; year vs season unclear | p6 |
| 7 | metaphorical title; review dates forced; "don't move" not always true; stale checkbox; one goal vs responsibilities | p7 |
| 8 | contradictions; delayed reward; placement | p8, Part E, D9 |
| 9–18 goal | focus field cut off; "another goal" contradicts; "start again" duplicates; "for hard days" belittles; reward faded; no example for success; routine assumption; goal log wording, from/to, "more than four"; paper rewriting in seasons 2–4; finish-first too late; season 4 date label | Goal pages section |
| 10–19 weekly | Moved+Paused both tickable; "trying without progress"; current week hard to find; stale next step; week 13 unusable; no-catch-up at the bottom; "2 minutes" claim; pick-up field burden; busy year-end; 14pt targets | Weekly pages section, G4 checks the 2-minute claim |
| 11/14/17 review | 15-line boxes; no Finished; "Reached done" awkward; "Change it or let it go" combines two; "Achieved nothing" harsh; direction question assumes page 5; half-year assumes page 6; "Pick something realistic" vague; next goal written twice on paper; "transition" corporate | Review section |
| 20 | "fills in as you go" false; finish-first too late; "year in one line" extra; Ideas "carry over" implies automatic | p20 |
| 21 | wrong links; stale checkbox; "Nothing is lost" may be false; "Everyone has them"; abstract "plan telling you"; 20 emotional lines; not reusable on paper; low-contrast sage | p21, B1 |
| 22 cards → 24 | double-sided cutting; "Put me" not fillable; no example; six blank cards = six tasks; screenshot instruction vague; no-printer alternative | p24, D10 |
| 23 phone → 22 | weekly alert buried; "any browser" overpromise; device steps; "update only when goal changes"; stale checkbox; generic slogan | p22, D2, D3 |
| 24 sources → 23 | 70% rule; causation wording; DOI wrapping; novelty clarification; "change them" vague | p23 |

### H3. Visual, technical and accessibility points
| Critique point | Handled in |
|---|---|
| Orange used for too many meanings | B2, D11, per-page accent notes |
| Orange text contrast 3.7:1, sage 2.8–3.1:1, field lines 1.4:1 (found in this pass) | B1 |
| Small hints and footer (~7pt) | B3.2, B7.1 |
| Type 3 fonts (found in this pass) | B3.1 |
| Untagged, no language | B8 |
| 14pt touch targets | B6.2 |
| Typed text vs printed rules mismatch | B5.1 |
| Fixed 10pt font, overflow; don't shrink to fit | B3.4, B6.1 |
| Unicode / emoji | B6.6 |
| Linked fields could overwrite history | B6.5 (only the same fact is linked; history in goal log and reviews) |
| Grayscale and InkSaver hierarchy | B1.4, B4, G3 |
| Season pills all linked to goal pages (found in this pass) | B7.2 |
| Voice mixes consultant, academic and coach | B10 |
| Reassurance fatigue | B9.3 |

### H4. Considered and rejected (with reason)
| # | Suggestion | Decision |
|---|---|---|
| R1 | Design separate digital and paper layouts | **No.** One layout, two flags (D1). Same result, half the maintenance. |
| R2 | Make the reminder mandatory before first use | **No.** Recommended right after the first action (D4). A required setup blocks the 30-second start. |
| R3 | Retitle page 4 "What helped last year?" | **No.** "Proof you can do things" is direct and is the page's purpose (expectation of success). The softer prompts are handled inside the page. |
| R4 | Retitle page 5 "What would make this year better?" | **No.** The title is fine; the prompts below are now concrete and short. |
| R5 | Move Sam's example before page 4 | **No.** It already sits right before the goal page it explains; moving it breaks all page references (D9). A link from page 4 is added instead. |
| R6 | Make each season visually different (novelty) | **No.** Same layout means nothing to relearn. Novelty comes from new goals. The research row is reworded instead. |
| R7 | Remove the weekly Moved/Paused status | **No.** "Paused" is a core idea (D7). Fixed as a clearable radio group. |
| R8 | A 70% cut of ruled lines everywhere | **No.** Space follows the answer type (B5), and handwriting keeps 22pt lines. |
| R9 | Auto-highlight the current week | **No.** Impossible on paper and unreliable in PDF readers without JavaScript (D12). Dates + pencil-mark tip instead. |
| R10 | A "Home dashboard" showing the current season's goal on page 2 | **No.** Home can't know the season without a tick or a script. That puts a decision before action. Page 3 shows all seasons. |
| R11 | Continuity sentence on every weekly page ("Same check, nothing new") | **No.** The identical layout and pills already say it. Extra text is noise. |
| R12 | Remove the "Times I came back" tally | **No.** It's the cheapest visible progress in the product. It becomes the tick for coming back. |
| R13 | Remove the reward prompt | **No.** It becomes one optional line inside the goal card, not faded. |
| R14 | Streaks, badges, points, mood tracking, habit systems | **No** (Part I). |
| R15 | Make START HERE part of the planner | **No.** It stays a file-picker. The planner works without it. |

---

## Part I — Out of scope for V5 (say no if it comes up)
- New pages or sections.
- An app or web version.
- PDF JavaScript.
- Streaks, badges, points, mood or habit tracking.
- A separate paper design.
- Rebuilding the wallpaper editor.
- A new method.
- More critique rounds before G4.

---

## Part J — Order of work

| Step | Work | Time |
|---|---|---|
| 1 | Template flags (D1), page reorder (D10), generated page references (B7.4) | 1–2 h |
| 2 | Global rules B1–B11: colors, fonts, sizes, footer, pills, field standards, tags | 3–4 h |
| 3 | Pages 1–8 (Part C) | 3 h |
| 4 | Goal / weekly / review templates (one each) + p20, p21 | 4 h |
| 5 | Pages 22–24, START HERE, package and extras (Part D) | 2 h |
| 6 | Build all variants, then G1–G3 | 3 h |
| 7 | G4 user sessions + one fix round | 1–2 days elapsed |

**First action:** open the template source and add the `edition` and `dated` flags. Every other change depends on them.
