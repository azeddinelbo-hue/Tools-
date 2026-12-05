# The ADHD Year Method

**One direction. Four seasons. One week at a time.** A 24-page yearly planner for adults with ADHD: start in 30 seconds on Home (page 2), one main goal per 13-week season, a two-minute weekly record, a one-page way back after any break. Informed by published research (not clinically tested; not medical advice).

**Status (V6, final copy applied to both editions): built; automated checks (G1) pass.** Not yet done: reader tests (G2), real-paper tests (G3), user sessions (G4). See "Before you sell".

## What the customer gets (`out/The ADHD Year Method/`): two separate products
```
Digital edition/                       fillable PDF, clickable
  START HERE - Digital.pdf
  START WITH THIS ONE - ... (digital, Letter).pdf     the default file
  Weekly-Check-2027.ics
  More versions/{2027,Undated}/        Letter + A4
  More versions/Extras/                Lockscreen-Wallpaper-Editor.html, Season-Reminders-2027.ics, Reminder-Setup-Guide.pdf
Print edition/                         no fields, no links, no digital instructions
  START HERE - Print.pdf
  START WITH THIS ONE - ... (print, Letter).pdf       the default file
  More versions/{2027,Undated}/        Letter + A4, each with an InkSaver version
```
Pages 1–21 are the same plan in both editions (edition-specific wording and controls). Digital 22 Reminders · 23 Phone wallpaper · 24 Research. Print 22 Return cue · 23 Research · 24 Cut-out cards.
Digital: Tried/Paused are clearable radio groups; ticks >= 20 pt; mirrored fields (goal, smallest step, season idea, review answer); clickable DOIs. Print: handwriting lines, plain page numbers, bookmark/sticky-tab guidance.

## Rebuild and check
```bash
cd adhd-year-method && npm i      # pdf-lib; Playwright must be installed
node build/year-method-build.js   # writes out/ ; prints OVERFLOW / DROPPED / UNNAMED if wrong
python3 build/verify-v6.py        # needs: pip install pymupdf
node build/test-v6-behaviour.js   # digital: persistence, mirrors, radio clearing
node build/test-wallpaper.js
```
`build/year-method-build.js` is the source of truth for product text. Fonts: static TTFs in `build/fonts/` (made by `build/make-fonts.py`).

## Before you sell (cannot be checked in this container)
1. **G2 readers:** open the default digital file in Acrobat Reader, Preview, Chrome, iPad Acrobat, GoodNotes; type, save, reopen.
2. **G3 paper:** print one page on Letter and A4 and write on it.
3. **G4:** watch 3–5 adults start with no coaching.
4. Supply: a hosted `.ics` URL (the Apple/Outlook button is text-only until `ICS_URL` is set at build) and a support email if you want one on START HERE.
5. Phone wallpaper tested by script (Chrome canvas), not on a phone.
