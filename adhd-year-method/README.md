# The ADHD Year Method

**One direction. Four seasons. One week at a time.** A 24-page yearly planning system for adults with ADHD: start in 30 seconds, one main goal per 13-week season, a two-minute weekly record, and a one-page way back after any break. Informed by published research (not clinically tested; not medical advice).

**Status (5 Dec 2026): V4 built and checked** (burden-reduction pass on V3). Next: real-user test (3-5 adults, no coaching), then listing images and pins, then publish (Etsy listing by 15 Dec).

## What the customer gets (`out/The ADHD Year Method/`)
```
START HERE.pdf                                   one page: open the default file, page 2, write one thing
START WITH THIS ONE - ... (fillable, Letter).pdf the ONE default planner (2027, US Letter, fillable)
More versions/
  Print-and-Annotate/{2027,Undated}/   Letter + A4, each with an InkSaver version (8 files)
  Fillable/{2027,Undated}/             Letter + A4, typeable (4 files)
  Extras/  Lockscreen-Wallpaper-Editor.html   focus + cue (+ Discreet), 1170x2532 PNG
           Season-Reminders-2027.ics          4 season-start alerts
           Optional-Weekly-Check-2027.ics     optional weekly alert
           Reminder-Setup-Guide.pdf           how to set repeating reminders (Undated)
```

## Structure of the workbook (24 pages, unchanged since V3)
| Pages | Content |
|---|---|
| 1-3 | Cover, **Start in 30 seconds** (one required field), **Right now** (next action, main goal per season, wins, season dates) |
| 4-8 | Year (all optional): look back, direction (3 prompts), season focus, Ideas for later + deadlines, a filled-in example |
| 9-11, 12-14, 15-17 | Season 1-3: one main goal + goal log, weekly record (dated rows, Moved / Paused, what moved, next step), 2-minute review |
| 18-19 | Season 4: goal and weekly record |
| 20 | Season 4 review, Year record, optional year in view |
| 21 | Start here whenever you return (3 actions on the page) |
| 22-23 | If-then cards (start with one), optional wallpaper and alerts |
| 24 | Research table (research-informed vs our design choice) and verified references |

**V4 rules:** enter each fact once (mirrored fields), one active main goal, history never overwritten, resume by default (the calendar never restarts), every optional thing is visually quieter. Details and checks: `docs/usage-scenarios.md`.

## Rebuild
```bash
cd adhd-year-method && npm i      # pdf-lib; Playwright must be installed globally
node build/year-method-build.js   # writes out/The ADHD Year Method/
```
`build/year-method-build.js` is the **source of truth for the product text**. It prints `OVERFLOW pages ...`, `DROPPED` or `UNNAMED fields` if something is wrong. Tests: `node build/audit-fields.js <pdf>`, `node build/test-persistence.js <in.pdf> <out.pdf>`, `node build/test-wallpaper.js`. MuPDF check: `pip install pymupdf`.

## Other files
| File | Status |
|---|---|
| `docs/usage-scenarios.md` | Scenario desk-check and the technical checks that were run |
| `offer-plan.md` | Offer and market research. **Partly superseded**: product is now 24 pages, headline is the V3 line above |
| `content/pages.md` | V1 12-page text. **Superseded** by the build script |
| `research/`, `design/` | Research notes and design system (still the basis for the look). Note: `research/adhd-research.md` cites an unverified Barkley title; page 24 of the product uses the verified list |
| `build/specimen.js`, `build/shoot.js`, `build/draft-planner-build.js` | Older helpers |

## Known limits
- Real-user testing not done. Fillable PDF not tested in Acrobat/Preview/GoodNotes (pdf-lib, poppler and MuPDF only); real tab navigation untested. Wallpaper not tested on a physical phone.
- A goal log holds 4 changes per season. Long tracker entries scroll inside their cell. Emoji cannot be scripted into the fields (standard PDF font).
- One reference (Gawrilow, Gollwitzer & Oettingen 2011, JSCP 30(6)) has no DOI and no page numbers because sources disagree.
