# V6 verification record

## G1 automated (pass): `build/verify-v6.py`, `build/test-v6-behaviour.js`, `build/test-wallpaper.js`
- Build prints no OVERFLOW, DROPPED or UNNAMED; 24 pages in all 13 planner files; START HERE ≤ 2 pages.
- Fonts embedded as CID TrueType (no Type 3); `/Lang` and `/StructTreeRoot` present.
- 309 named fields (digital); mirrors only for goal name, smallest, focus, what-moved; ticks 148, min 20.0 pt.
- Links: cover → p2; every page → Home (2) and Back after a break (21); p21 pills → 10/13/16/19/20; all resolve.
- Undated: no 2026/27/28 (except © line). `.ics`: 1 weekly recurring + 4 season events.
- Persistence: text, 120-character answers, radio value survive two save/reload cycles; radio clears; mirrors share one value.
- Wallpaper edge cases pass.

## Known limits
- Weekly "What happened" boxes show ~2 lines at 9 pt; longer text scrolls inside the box.
- Single-line fields (goal name, reward) show one line; long text scrolls.
- pdf-lib cannot render CJK/emoji in its own test fill; viewers do their own rendering (untested here).
- Home has no season-goal fields (needs JavaScript to know the current season).

## Not verified here (must be done by a person)
G2 reader tests · G3 real-paper tests · G4 user sessions · phone wallpaper on a device · real tab order in a viewer.

## V6 copy checks (verify-v6.py)
- Print files: zero form fields and zero links; no Google/.ics/wallpaper/Acrobat/save wording; no .ics or wallpaper in the Print folder.
- Digital files: no sticky/bookmark/pencil/cut-out wording; 7 clickable DOI links (reference 5 has no DOI).
- No replaced V5 copy remains (30 seconds, Moved, 2-minute, Proof you can, Well done, etc.).
- Review pages carry no next-season goal field; s2_goal1_name exists only on pages 3 and 12.
