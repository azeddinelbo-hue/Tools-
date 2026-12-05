# The ADHD Year Method

**One direction. Four seasons. One week at a time.** A 24-page yearly planner for adults with ADHD: start in 30 seconds on Home (page 2), one main goal per 13-week season, a two-minute weekly record, a one-page way back after any break. Informed by published research (not clinically tested; not medical advice).

**Status (V5): built; automated checks (G1) pass.** Not yet done: reader tests (G2), real-paper tests (G3), user sessions (G4). See "Before you sell".

## What the customer gets (`out/The ADHD Year Method/`)
```
START HERE.pdf                      3 steps: open default file, page 2, write one thing
START WITH THIS ONE - ... .pdf      the ONE default planner (2027, Letter, fillable)
Weekly-Check-2027.ics               one weekly reminder (top level, the main habit)
More versions/
  Print-and-Annotate/{2027,Undated}/  Letter + A4, each with InkSaver (8 files)
  Fillable/{2027,Undated}/            Letter + A4 (4 files)
  Extras/  Lockscreen-Wallpaper-Editor.html, Season-Reminders-2027.ics, Reminder-Setup-Guide.pdf
```

## Pages
1 Cover (Start → p2) · 2 Home · 3 Year at a glance · 4–7 Year (optional) · 8 Sam's example · 9/12/15/18 season goal · 10/13/16/19 weekly record · 11/14/17 review · 20 Season 4 review + year · 21 Back after a break · 22 Phone bonus · 23 Sources · 24 Cards.
Moved/Paused are radio groups (tap again to clear). Ticks are ≥ 20 pt. Linked fields: goal name, smallest version, focus, "what moved" (written once, shown twice).

## Rebuild and check
```bash
cd adhd-year-method && npm i      # pdf-lib; Playwright must be installed
node build/year-method-build.js   # writes out/ ; prints OVERFLOW / DROPPED / UNNAMED if wrong
python3 build/verify-v5.py        # needs: pip install pymupdf
node build/test-v5-behaviour.js   # persistence, mirrors, radio clearing
node build/test-wallpaper.js
```
`build/year-method-build.js` is the source of truth for product text. Fonts: static TTFs in `build/fonts/` (made by `build/make-fonts.py`).

## Before you sell (cannot be checked in this container)
1. **G2 readers:** open the default file in Acrobat Reader, Preview, Chrome, iPad Acrobat, GoodNotes; type, save, reopen.
2. **G3 paper:** print one page on Letter and A4 and write on it.
3. **G4:** watch 3–5 adults start with no coaching.
4. Supply: a hosted `.ics` URL (the Apple/Outlook button is text-only until `ICS_URL` is set at build) and a support email if you want one on START HERE.
5. Phone wallpaper tested by script (Chrome canvas), not on a phone.
