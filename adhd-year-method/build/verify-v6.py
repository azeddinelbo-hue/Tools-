"""V6 automated release checks (G1). Usage: python3 build/verify-v6.py"""
import pymupdf, glob, os, re, sys, collections
root = glob.glob('out/*')[0]; fails = []
def chk(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
dig = glob.glob(root + '/Digital edition/**/*Digital.pdf', recursive=True); prn = glob.glob(root + '/Print edition/**/*Print*.pdf', recursive=True)
prn = [p for p in prn if 'START HERE' not in p]; dig = [p for p in dig if 'START HERE' not in p]
dd = glob.glob(root + '/Digital edition/START WITH*.pdf'); pd = glob.glob(root + '/Print edition/START WITH*.pdf')
chk(len(dd) == 1 and len(pd) == 1, 'one default file per edition')
allp = dig + prn
chk(all(len(pymupdf.open(p)) == 24 for p in allp), f'all {len(allp)} planner files have 24 pages')
for g in glob.glob(root + '/*/START HERE*.pdf'): chk(len(pymupdf.open(g)) <= 2, os.path.basename(g) + ' <= 2 pages')
chk(not [p for p in allp if any(f[2] == 'Type3' for pg in pymupdf.open(p) for f in pg.get_fonts())], 'no Type 3 fonts')
bad = []
for p in dig[:2] + prn[:2]:
    d = pymupdf.open(p); c = d.pdf_catalog()
    if d.xref_get_key(c, 'Lang')[0] == 'null' or d.xref_get_key(c, 'StructTreeRoot')[0] == 'null': bad.append(p)
chk(not bad, '/Lang and /StructTreeRoot present')
txt = lambda p: ''.join(pg.get_text() for pg in pymupdf.open(p))
# print edition: no fields, no links, no digital words
pw = [p for p in prn if sum(len(list(pg.widgets())) + len(pg.get_links()) for pg in pymupdf.open(p))]
chk(not pw, 'print files have no form fields and no links')
DIGW = ['Google', '.ics', 'allpaper', 'Wallpaper', 'Acrobat', 'Save your', 'Fillable', 'lock screen', 'Chrome', 'Apple', 'Outlook', 'clickable']
hit = [(os.path.basename(p), w) for p in prn for w in DIGW if w.lower() in txt(p).lower()]
chk(not hit, f'print copy has no digital functionality {hit[:3]}')
PRW = ['sticky', 'bookmark', 'pencil', 'cut ', 'Print this page', 'scissors', 'printer']
hit = [(os.path.basename(p), w) for p in dig for w in PRW if w.lower() in txt(p).lower()]
chk(not hit, f'digital copy has no print-only wording {hit[:3]}')
OLD = ['30 seconds', 'Moved', '2-minute', '2 min', 'Proof you can', 'Well done', 'Close the season', 'Go do it', 'Nothing needs catching up', 'Smallest version', 'Next step (optional)', 'smaller version']
hit = [(os.path.basename(p), w) for p in allp for w in OLD if w in txt(p)]
chk(not hit, f'no replaced V5 copy remains {hit[:4]}')
# digital default fields
d = pymupdf.open(dd[0]); names = collections.defaultdict(list); tick = []
for pg in d:
    for w in pg.widgets():
        names[w.field_name].append(pg.number + 1)
        if w.field_type in (2, 5): tick.append(min(w.rect.width, w.rect.height))
mirror = {n for n, p in names.items() if len(p) > 1}
allowed = re.compile(r'^s\d_(goal1_name|smallest|focus|r_moved|outcome|direction_fit)$|^s\d_w\d\d_status$|^dir_area$')
chk(not [n for n in mirror if not allowed.match(n)], f'only allowed multi-widget fields; {len(names)} fields')
chk(not any('_auto' in n for n in names), 'no unnamed fields')
chk(min(tick) >= 19.9, f'{len(tick)} ticks, min {min(tick):.1f} pt')
# review pages must not carry a next-season goal field
chk(all(names['s2_goal1_name'].count(p) == 0 for p in (11,)) and names['s2_goal1_name'] == [3, 12], f"s2_goal1_name only on p3/p12: {names['s2_goal1_name']}")
LINK = collections.defaultdict(set)
for pg in d:
    for l in pg.get_links():
        if l['kind'] in (1, 4): LINK[pg.number + 1].add(l['page'] + 1)
chk(2 in LINK[1], 'cover links to page 2')
chk(all({2, 3, 21} <= LINK[p] for p in range(2, 25)), 'every page links Home, Year map, Back after a break')
chk({10, 13, 16, 19} <= LINK[2] and {9, 12, 15, 18} <= LINK[2] and 4 in LINK[2] and 21 in LINK[2], 'Home links: weekly 10/13/16/19, goals 9/12/15/18, 4, 21')
chk({10, 13, 16, 19} <= LINK[21], 'page 21 links to the four weekly records')
chk(all(LINK[3] >= {9 + 3 * i for i in range(4)} for _ in [0]) and {10, 13, 16, 19, 11, 14, 17, 20} <= LINK[3], 'year map links goal/weekly/review')
doi = sum(1 for pg in d for l in pg.get_links() if l['kind'] == 2 and 'doi.org' in l.get('uri', ''))
chk(doi == 7, f'{doi} clickable DOI links (7 references carry a DOI; ref 5 has none)')
# page-number text on print
t = txt(pd[0]); chk('Start on page 2.' in t and 'Year map, page 3.' in t and 'Pages 4 to 7.' in t, 'print Home navigation uses printed page numbers')
chk('One thing for today' in txt(dd[0]) and 'One thing for today' in t, 'new Home title in both editions')
# undated: no stray years
for p in glob.glob(root + '/**/Undated/*.pdf', recursive=True):
    if re.search(r'\b20(26|27|28)\b', txt(p).replace('© 2026', '')): chk(False, os.path.basename(p) + ' stray year'); break
else: chk(True, 'Undated editions contain no 2026/27/28')
ics = open(root + '/Digital edition/Weekly-Check-2027.ics').read()
chk('RRULE:FREQ=WEEKLY;UNTIL=20280102T235959' in ics and 'Tick Tried or Paused' in ics and ics.count('BEGIN:VEVENT') == 1, 'weekly ics')
chk(open(glob.glob(root + '/**/Season-Reminders-2027.ics', recursive=True)[0]).read().count('BEGIN:VEVENT') == 4, 'season ics: 4 events')
chk(not glob.glob(root + '/Print edition/**/*.ics', recursive=True) and not glob.glob(root + '/Print edition/**/*Wallpaper*', recursive=True), 'print folder has no .ics or wallpaper')
sys.exit(1 if fails else 0)
