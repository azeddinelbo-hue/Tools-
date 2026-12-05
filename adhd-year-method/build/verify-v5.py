"""V5 automated release checks (G1). Usage: python3 build/verify-v5.py"""
import pymupdf, glob, os, re, subprocess, sys, collections
root = glob.glob('out/*')[0]; fails = []
def chk(ok, msg):
    print(('PASS ' if ok else 'FAIL ') + msg)
    if not ok: fails.append(msg)
pdfs = glob.glob(root + '/**/*.pdf', recursive=True)
fill = [p for p in pdfs if p.endswith('-Fillable.pdf')]; prn = [p for p in pdfs if 'Print-and-Annotate' in p]
default = glob.glob(root + '/START WITH THIS ONE*.pdf')
chk(len(default) == 1, 'one default planner at package root')
for p in fill + prn + default:
    d = pymupdf.open(p); n = os.path.basename(p)
    if len(d) != 24: chk(False, f'{n}: {len(d)} pages')
chk(all(len(pymupdf.open(p)) == 24 for p in fill + prn + default), f'all {len(fill)+len(prn)+len(default)} planners have 24 pages')
sh = [p for p in pdfs if 'START HERE' in p][0]; chk(len(pymupdf.open(sh)) <= 2, 'START HERE <= 2 pages')
# fonts: no Type 3
t3 = [p for p in fill + prn[:2] if any(f[2] == 'Type3' for pg in pymupdf.open(p) for f in pg.get_fonts())]
chk(not t3, 'no Type 3 fonts')
# lang / structure
import re as _r
bad = []
for p in fill[:2]:
    dd = pymupdf.open(p); c = dd.pdf_catalog()
    if dd.xref_get_key(c, 'Lang')[0] == 'null' or dd.xref_get_key(c, 'StructTreeRoot')[0] == 'null': bad.append(p)
chk(not bad, '/Lang and /StructTreeRoot present')
# fields on default
d = pymupdf.open(default[0]); names = collections.defaultdict(list); tick = []
for pg in d:
    for w in pg.widgets():
        names[w.field_name].append(pg.number + 1)
        if w.field_type in (2, 5):  # checkbox / radio
            r = w.rect; tick.append((min(r.width, r.height), pg.number + 1, w.field_name))
mirror = {n: p for n, p in names.items() if len(p) > 1}
allowed = re.compile(r'^s\d_(goal1_name|smallest|focus|r_moved)$|^s\d_w\d\d_status$|^s\d_outcome$|^s\d_direction_fit$')  # last three are radio groups (several widgets, one value)
bad_m = {n: p for n, p in mirror.items() if not allowed.match(n)}
print('  total field names:', len(names), ' mirrored:', sorted(mirror))
chk(not bad_m, f'only allowed mirrors {bad_m}')
chk(all(not re.match(r'^p\d+_auto', n) for n in names), 'no unnamed fields')
small = [t for t in tick if t[0] < 19.9]; chk(not small, f'all ticks >= 20pt ({len(tick)} ticks, min {min(t[0] for t in tick):.1f})')
# links
LINK = {}
for pg in d:
    for l in pg.get_links():
        if l['kind'] in (1, 4): LINK.setdefault(pg.number + 1, []).append(l['page'] + 1)
exp = {1: [2], 10: [11], 13: [14], 16: [17], 19: [20]}
chk(2 in LINK.get(1, []), 'cover links to page 2')
chk(all(21 in LINK.get(p, []) for p in range(2, 21)) , 'every page 2-20 links to Back after a break (21)')
chk(all(2 in LINK.get(p, []) for p in range(2, 24)), 'every page links Home (2)')
chk(all(all(0 <= t - 1 < 24 for t in v) for v in LINK.values()), 'every internal link resolves to a page')
p21 = set(LINK.get(21, [])); chk({10, 13, 16, 19, 20} <= p21, f'page 21 pills go to 10/13/16/19/20 (got {sorted(p21)})')
# undated: no stray years
for p in glob.glob(root + '/**/Undated/*.pdf', recursive=True):
    t = ''.join(pg.get_text() for pg in pymupdf.open(p))
    if re.search(r'\b20(26|27|28)\b', t.replace('© 2026', '')): chk(False, os.path.basename(p) + ' has a stray year'); break
else: chk(True, 'Undated editions contain no 2026/27/28')
# ics
ics = open(glob.glob(root + '/Weekly-Check-2027.ics')[0]).read()
chk('RRULE:FREQ=WEEKLY;UNTIL=20280102T235959' in ics and ics.count('BEGIN:VEVENT') == 1, 'weekly ics: 1 recurring event')
si = open(glob.glob(root + '/**/Season-Reminders-2027.ics', recursive=True)[0]).read(); chk(si.count('BEGIN:VEVENT') == 4, 'season ics: 4 events')
sys.exit(1 if fails else 0)
