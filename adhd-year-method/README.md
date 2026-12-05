# The ADHD Year Method

**One direction. Four seasons. One week at a time.** A 24-page yearly planning system for adults with ADHD: direction once a year, up to three goals per 13-week season, a two-minute weekly check, and built-in ways to adjust and restart. Informed by published research (not clinically tested; not medical advice).

**Status (5 Dec 2026): V3 built and checked.** Next: real-user test (3-5 people), listing images and pins, then publish (Etsy listing by 15 Dec).

## What the customer gets (`out/The ADHD Year Method/`)
```
START HERE.pdf                  which file to open
Print-and-Annotate/{2027,Undated}/   Letter + A4, each with an InkSaver version (8 files)
Fillable/{2027,Undated}/             Letter + A4, typeable (4 files)
Extras/  Lockscreen-Wallpaper-Editor.html   type, preview, download a 1170x2532 PNG
         Season-Reminders-2027.ics          4 season-start alerts
         Optional-Weekly-Check-2027.ics     optional weekly alert
         Reminder-Setup-Guide.pdf           how to set repeating reminders (Undated)
```

## Structure of the workbook
| Pages | Content |
|---|---|
| 1-3 | Cover, quick start (year / season / week, reminders, contents), how it's built |
| 4-8 | Year: look back, direction, season outcomes, Not Now list + real commitments, a filled-in example |
| 9-11, 12-14, 15-17 | Season 1-3: goals (outcome, normal action, minimum action, progress measure, recovery action), weekly tracker (13th week = flex), review and transition |
| 18-19 | Season 4: goals and tracker |
| 20 | Season 4 review, Year record, annual review |
| 21 | Restart and recovery protocol |
| 22-23 | If-then reminder cards, lock-screen wallpaper setup |
| 24 | Research table (research-informed vs our design choice) and verified references |

## Rebuild
```bash
cd adhd-year-method && npm i      # pdf-lib; Playwright must be installed globally
node build/year-method-build.js   # writes out/The ADHD Year Method/
```
`build/year-method-build.js` is the **source of truth for the product text**. It prints `OVERFLOW pages ...` if any page's content is too tall.

## Other files
| File | Status |
|---|---|
| `docs/usage-scenarios.md` | Scenario desk-check and the technical checks that were run |
| `offer-plan.md` | Offer and market research. **Partly superseded**: product is now 24 pages, headline is the V3 line above |
| `content/pages.md` | V1 12-page text. **Superseded** by the build script |
| `research/`, `design/` | Research notes and design system (still the basis for the look). Note: `research/adhd-research.md` cites an unverified Barkley title; page 24 of the product uses the verified list |
| `build/specimen.js`, `build/shoot.js`, `build/draft-planner-build.js` | Older helpers |

## Known limits
- Real-user testing not done. Fillable PDF not tested in Acrobat/Preview/GoodNotes. Wallpaper not tested on a physical phone.
- One reference (Gawrilow, Gollwitzer & Oettingen 2011, JSCP 30(6)) has no DOI and no page numbers because sources disagree.
