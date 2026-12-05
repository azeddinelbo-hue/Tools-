# V5 verification record

## G1 automated (pass): `build/verify-v5.py`, `build/test-v5-behaviour.js`, `build/test-wallpaper.js`
- Build prints no OVERFLOW, DROPPED or UNNAMED; 24 pages in all 13 planner files; START HERE ≤ 2 pages.
- Fonts embedded as CID TrueType (no Type 3); `/Lang` and `/StructTreeRoot` present.
- 333 named fields; mirrors only for goal name, smallest, focus, what-moved; ticks 148, min 20.0 pt.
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
