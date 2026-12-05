# Usage scenarios: does the year actually work?

Checked 5 Dec 2026 against the built PDFs (page numbers from the Undated Letter edition; text located with `pdftotext`).
This is a desk check of the printed content. It is **not** a test with real users.

| Scenario | Where the PDF answers it | Result |
|---|---|---|
| Starts in January and completes a full year | Direction p4–8 → Season 1 p9–11 → Season 2 p12–14 → Season 3 p15–17 → Season 4 p18–19 → Annual review and Year record p20 | Pass |
| Starts in September (Undated edition) | p2 "Season 1 starts today"; seasons are counted from the start date; Reminder-Setup-Guide.pdf for repeating alerts | Pass |
| Completes a goal early | Goal pages (p9, 12, 15, 18): "Finished a goal early? Move the next Not Now item into a free slot" | Pass |
| Disappears for three months | p21: skip missed tracking, reassess real commitments (p7), "Away for 8 weeks or more": do only the decisions on the next review page and start a new season today | Pass |
| Priorities change completely | Review pages (p11, 14, 17, 20): "Rewrite page 5 and re-pick this season's goals" | Pass |
| Misses an entire season | p21 ("or missed a whole season"): same resume rule, no worksheets to backfill | Pass |
| Achieves nothing in a season | Review pages: "That is information: choose a decision and continue"; p21: "Earlier records stay on page 20. Nothing is lost." | Pass |
| Completes the year | p20: Season 4 closed on the same page, Year record, "Finished the year? Use this direction again or write a new one. Your Not Now list carries over." | Pass, with a limit: starting a second year means printing or duplicating the workbook again (the Undated edition is made for that). |
| Real deadlines vs guilt-free tracking | p7 commitments table; p21 step 2; "Skip missed tracking. Reassess outstanding commitments." | Pass |
| 364-day year | p2 note: the extra day (two in a leap year) is free | Pass |

## Not covered (needs real people)
- Whether people with ADHD actually finish the first 30 minutes (pages 4–8) and open the tracker in week 2.
- Whether 13 weeks, three goals and the four review decisions fit different people. They are design choices, not tested numbers (page 24 says so).
- Suggested next test: 3–5 target users each run the first 30 minutes and Season 1 week 1, then report where they stalled.

## Technical checks run
- 24 pages in every PDF; no content overflow on Letter or A4 (checked the content area and footer position).
- Fillable PDFs: 547 fields (389 text, 158 checkboxes) on 20 of 24 pages (no fields on the cover, "How it's built", the example and the references). Values persisted through save, reload, save, reload with pdf-lib, and rendered in poppler. Not tested in Acrobat, Preview or GoodNotes.
- Links: 124 internal link annotations per PDF (contents, season pills, footers), 11 distinct targets.
- Calendar files: season file = 4 events (all on Mondays: 4 Jan, 5 Apr, 5 Jul, 4 Oct 2027); weekly file = 1 event with `RRULE:FREQ=WEEKLY;COUNT=52`; one morning alert each.
- Wallpaper editor: default, empty, maximum-length and unbroken-word inputs at 390 px and 1280 px wide; no overflow, 89 px minimum side margins, text stays out of the clock zone (top 500 px) and button zone (bottom 350 px); download is a 1170 × 2532 PNG. Not tested on a physical phone lock screen.
