# Usage scenarios and checks (V4)

Desk-check of the PDF text and layout plus scripted tests. **This is not user testing.** Nobody with ADHD has used the workbook yet. That is the next milestone.

## Design targets (product targets, not clinical thresholds)
| Metric | Target | Result |
|---|---|---|
| Reading before the first action | < 50 words | **PASS**: about 32 words on page 2 above the first field. START HERE: about 21 words |
| Required fields before the first useful action | 1–3 | **PASS**: 1 (`next_action`, page 2). The other two prompts are optional |
| Pages in a normal week | 1 | **PASS**: the weekly record (pages 10, 13, 16, 19) |
| Weekly maintenance | < 2 min | **PASS** by design: at most 2 ticks and 2 short fields per row. Not timed with users |
| Pages for a restart | 1 | **PASS**: page 21 holds the three restart actions itself |
| Mandatory external tools | 0 | **PASS**: wallpaper, `.ics` and cards are optional |
| Active primary goals | 1 | **PASS**: one main goal per season. Two optional one-line goals, no tracker columns |

## One place for each fact
Enter once, mirrored elsewhere (same PDF field, several widgets): next action (pages 2 + 3), goal name and smallest version (goal page + page 3), season focus (page 6 + goal page), next season's main goal (review page + next goal page). The weekly record holds no goal names, so changing a goal never relabels history. Old goals go into the goal log (4 rows per season).

## Scenarios
| # | Scenario | Pass condition | Where | Result |
|---|---|---|---|---|
| 1 | Starts in January | Full annual cycle | p. 2–3, 4–20; dates on p. 3 | PASS |
| 2 | Starts in September (Undated) | Next 12 months | p. 3 note; "Season n starts" field on each goal page | PASS |
| 3 | Finishes a goal early | Can add another | Goal log on pages 9/12/15/18: copy old goal, write new one | PASS (4 changes per season; the page says to jot a note after that) |
| 4 | Disappears for 3 months | Restarts without catching up | p. 21: three actions on the page; missed weeks stay blank | PASS |
| 5 | Priorities change completely | Rewrite direction | Review pages note → page 5; goal pages | PASS |
| 6 | Misses a whole season | Enters the current season | p. 21 + season dates on p. 3. Dated edition never moves the calendar. Undated: tick "fresh start" only if chosen | PASS |
| 7 | Achieves nothing in a season | Evaluates, records kept | Review pages ("achieved nothing" note); Year record p. 20 | PASS |
| 8 | Completes the year | Moves to next year | p. 20 note + "Where I'll start next year" field | PASS |
| 9 | Opens the planner without reading | Knows what to do | p. 2: headline, one prompt that matters, "Close this planner. Do it now." | PASS (desk check only) |
| 10 | Has no idea what the goals are | Still a useful first action | p. 2 chips + free "one thing today"; p. 5 chips; only one goal needed | PASS (desk check only) |
| 11 | Changes their mind three times | Earlier progress intact | Goal log + history-free tracker. Scripted test: three goal renames, tracker text unchanged | PASS |
| 12 | Returns after four months, remembers nothing | Resumes without the method | p. 21 only | PASS (desk check only) |
| 13 | Uses 20% of the workbook | Still useful | p. 2 + p. 3 alone give a next action, a main goal and a record of wins | PASS (desk check only) |

## Technical checks run
| Check | Result |
|---|---|
| Build, 12 PDFs, all 24 pages, Letter and A4, no content overflow | PASS |
| `START HERE.pdf` 1 page; `Reminder-Setup-Guide.pdf` 1 page | PASS |
| Field audit (`build/audit-fields.js`): 432 fields on the default file (288 text, 133 checkboxes, 11 radio groups), all named `{section}_{item}`, all with a description (`/TU`), none generic | PASS |
| Every drawn tick or line is a real control (the build prints DROPPED/UNNAMED if not) | PASS |
| Tick targets at least 14 pt (drawn circle stays 10.5 pt, hit area is larger) | PASS. 14 pt is a PDF minimum, not proof of comfortable touch use |
| Radio groups exclusive (selecting "Partly" then "Yes" leaves "Yes") | PASS |
| Mirrored fields: write once, both widgets show it after save → reload → save → reload | PASS (pdf-lib, MuPDF render) |
| Messy answers: 215-character tracker entry, accented/typographic characters, empty fields | PASS. Long text is clipped in the cell and scrolls inside the field |
| Emoji written by script | KNOWN LIMIT: the standard PDF font cannot encode it. Typed text in real viewers: untested |
| Grey bands in empty write-in areas (MuPDF) | FIXED. Cause: the CSS gradient used for ruled lines. Now real line elements |
| Annotation order = reading order; `/Tabs /S` on all pages; fields listed before links | PASS by script. Real tab traversal in a viewer: **not tested** |
| Internal links: 143 per PDF, all 12 PDFs, every named destination lands on its page | PASS |
| Undated edition: no year other than © 2026 and publication years in the references | PASS |
| `.ics`: season file 4 events (Mondays 4 Jan, 5 Apr, 5 Jul, 4 Oct 2027), one alert each; weekly file 1 event `FREQ=WEEKLY;COUNT=52` | PASS |
| Wallpaper editor (`build/test-wallpaper.js`): default, empty, max length, long unbroken word, discreet; 390 px and 1280 px; side margin ≥ 80 px, clear of clock and button zones, PNG 1170 × 2532 | PASS |
| Calendar model: S4 ends 2 Jan 2028; 1–3 Jan 2027 named as setup days | PASS (stated on page 3) |

## Not verified
- Real users. Run pages 2, 3, 9 and one weekly row with 3–5 adults, with no coaching.
- Fillable PDFs in Acrobat, Preview, GoodNotes, iOS. Tested with pdf-lib, poppler and MuPDF only.
- Wallpaper on a physical phone.
- Real tab navigation in a PDF viewer.
