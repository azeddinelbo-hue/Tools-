// The ADHD Year Method V5: 24-page annual system. ONE template, two flags: edition = fillable | print, dated = true | false.
// Builds PDFs (Letter/A4, 2027/Undated, print / InkSaver / fillable), the lock-screen wallpaper editor, .ics files and START HERE.
// Usage: node build/year-method-build.js   (needs playwright; pdf-lib via npm i; fonts: python3 build/make-fonts.py once)
// Field model: every typed line / tick carries data-n (field name) or data-g+data-v (radio group + value) and data-tu (description).
// The same data-n on two elements becomes ONE field with two widgets (a "mirror"); mirrors are allowed only for the facts in B6.5.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { PDFDocument, PDFName, PDFHexString, PDFString, rgb } = require('pdf-lib');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const PKG = path.join(OUT, 'The ADHD Year Method');
const dir = (...a) => { const d = path.join(PKG, ...a); fs.mkdirSync(d, { recursive: true }); return d; };
const b64 = (f) => fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const font = b64('fraunces.woff2'); // wallpaper canvas only
const N = 24, MORE = 'More versions';
const ICS_URL = process.env.ICS_URL || ''; // public https address of Weekly-Check-2027.ics (Apple/Outlook button). Empty = text instruction only.
const GCAL = 'https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=Weekly%20check%20%E2%80%94%20ADHD%20Year%20Method&amp;details=Open%20your%20planner.%20Tick%20Moved%20or%20Paused.%20Write%20one%20line.&amp;recur=RRULE:FREQ%3DWEEKLY';

// ---------- state set per build ----------
let F = true;      // fillable edition
let DATED = true;  // dated 2027 edition

// ---------- helpers ----------
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const dn = (n, tu) => `${n ? ` data-n="${n}"` : ''}${tu ? ` data-tu="${esc(tu)}"` : ''}`;
const cb = (n = '', tu = '') => `<i class="cb"${dn(n, tu)}></i>`;
const rd = (g, v, tu) => `<i class="cb" data-g="${g}" data-v="${v}" data-tu="${esc(tu)}"></i>`;
// text line / box. lines>1 => multi-line (class ml), h (px) overrides height, fs = font size in the PDF field, def = default text (example card)
const fl = (o) => { const { cls = '', n = '', tu = '', lines = 1, def = '', fs: fz = 0, h = 0 } = o; const ml = lines > 1; const style = ml ? ` style="height:${lines * 30}px"` : h ? ` style="height:${h}px"` : '';
  return `<div class="fl ${cls}${ml ? ' ml' : ''}"${style}${dn(n, tu)}${fz ? ` data-fs="${fz}"` : ''}${def ? ` data-def="${esc(def)}"` : ''}>${def && !F ? `<span class="def">${def}</span>` : ''}</div>`; };
const fld = (label, hint, n, lines = 1, cls = '') => `<div class="f"><div class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</div>${fl({ cls, n, tu: label, lines })}</div>`;
const area = (label, hint, lines, cls, n) => `<div class="box ${cls || ''}"><h2 class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</h2><div class="lines" style="height:${lines * 30}px"${dn(n, label)}></div></div>`;
const opts = (a, g, tu) => `<div class="opts">${a.map(t => `<span>${rd(g, slug(t), `${tu}: ${t}`)}${t}</span>`).join('')}</div>`;
const chips = (a, g, tu) => `<div class="opts chips">${a.map(t => `<span>${cb(`${g}_${slug(t)}`, `${tu}: ${t}`)}${t}</span>`).join('')}</div>`;
const pg = (n, label) => `<a href="#p${n}">${label || 'page ' + n}</a>`;
const pgs = (arr) => arr.map(n => pg(n, n)).join(' · ');
// page map (generated references: change here, every reference follows)
const PG = { home: 2, year: 3, look: 4, dir: 5, seasons: 6, later: 7, example: 8, goal: [9, 12, 15, 18], rec: [10, 13, 16, 19], rev: [11, 14, 17, 20], back: 21, phone: 22, src: 23, cards: 24 };
const SEASONS = [1, 2, 3, 4];
const nav = (active, tgt) => `<span class="yb">${SEASONS.map(n => `<a href="#p${tgt[n - 1]}" class="${active === n ? 'on' : ''}">S${n}</a>`).join('')}<a href="#p20" class="${active === 'Y' ? 'on' : ''}">Year</a></span>`;
const foot = `<div class="pf"><a href="#p2">Home</a><a href="#p3">Year</a><a href="#p21">Back after a break</a></div>`;
const page = (n, kicker, title, body, note = '', nv = '', type = '') => `<section class="page ${type}" id="p${n}"><header><span class="kicker">${kicker}</span>${nv}<span class="pn">${n} / ${N}</span></header>
<h1>${title}</h1><div class="body">${body}</div>${note}${foot}</section>`;
const why = (t) => `<div class="why"><b>Why we designed it this way</b> ${t}</div>`;
const AREAS = ['Money', 'Health', 'Work', 'Home', 'Relationships', 'Rest', 'Something else'];

// 2027 calendar model: 4 seasons of 13 weeks from Mon 4 Jan 2027 (364 days, ends Sun 2 Jan 2028). 1-3 Jan are setup days.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const D0 = Date.UTC(2027, 0, 4), DAY = 864e5;
const dd = (ms) => { const d = new Date(ms); return { m: MON[d.getUTCMonth()], d: d.getUTCDate(), y: d.getUTCFullYear() }; };
const wk = (n, i) => { const a = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY), b = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY + 6 * DAY); return a.m === b.m ? `${a.m} ${a.d}–${b.d}` : `${a.m} ${a.d}–${b.m} ${b.d}`; };
const range = (n) => { const a = dd(D0 + (n - 1) * 91 * DAY), b = dd(D0 + (n * 91 - 1) * DAY); return n === 4 ? `${a.d} ${a.m} 2027 – ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} – ${b.d} ${b.m}`; };

// "Come back next week": the way back, set up on Home
const appleBtn = () => !DATED ? '' : ICS_URL ? `<a class="btn" href="${ICS_URL}">Add to Apple or Outlook calendar</a>` : `<span class="small">Apple or Outlook: open <b>Weekly-Check-2027.ics</b> from your download folder.</span>`;
const comeBack = () => `<div class="box"><h2 class="lbl">Come back next week</h2>
  <div class="f"><div class="lbl">My weekly check happens when… <em>e.g. Sunday coffee, Monday on the bus</em></div>${fl({ n: 'weekly_when', tu: 'My weekly check happens when' })}</div>
  ${F ? `<div class="btns"><a class="btn" href="${GCAL}">Add to Google Calendar</a>${appleBtn()}</div>` : `<div class="f"><div class="lbl">I’ll keep this planner by… <em>e.g. the kettle, my laptop</em></div>${fl({ n: 'keep_where', tu: 'I will keep this planner by' })}</div>`}</div>`;

function makePages(Y) {
  const P = [];
  // 1 Cover
  P.push(`<section class="page cover" id="p1"><div class="kicker">FOR ADULTS WITH ADHD${Y.yr}</div>
  <div class="mid"><h1>The ADHD<br>Year Method</h1><p class="tag">Start anywhere.<br>Take one useful action.<br>Return whenever you need to.</p>
  <p class="sub">A flexible, research-informed yearly planner for adults with ADHD. Your first step takes 30 seconds. Use as much or as little as helps.</p>
  <a class="startbtn" href="#p2">Start → page 2</a></div>
  <div class="foot"><span>${N} pages</span><span>${F ? 'Fillable PDF' : 'Print &amp; write'}</span><span>Informed by published research</span></div></section>`);

  // 2 Home
  P.push(page(2, 'HOME', 'Start in 30 seconds.', `
  <p class="lead">Write one small thing you can do today. Then go do it.</p>
  <div class="ask acc"><div class="lbl accl">One thing I can do today</div>${fl({ cls: 'acc', n: 'next_action', tu: 'My next action', fs: 12, h: 38 })}
   <p class="small">Too big? Make it smaller: open the file, send one message, put it by the door.</p></div>
  <div class="go">Go do it. The rest can wait.</div>
  ${F ? '<p class="small">Save the file so it keeps what you typed.</p>' : ''}
  ${comeBack()}
  <h3>When you have more time</h3>
  <div class="energy">
   <div><b>2 minutes</b><span>Weekly record</span><span class="mp">${PG.rec.map((p, i) => `<a href="#p${p}">S${i + 1}</a>`).join('')}</span><span class="small">${F ? '' : 'pages ' + PG.rec.join(' · ')}</span></div>
   <div><b>10 minutes</b><span>Plan this season’s goal</span><span class="mp">${PG.goal.map((p, i) => `<a href="#p${p}">S${i + 1}</a>`).join('')}</span><span class="small">${F ? '' : 'pages ' + PG.goal.join(' · ')}</span></div>
   <a href="#p4"><b>More time</b><span>The year’s direction (pages 4–7)</span></a>
   <a href="#p21"><b>Been away?</b><span>Start again (page 21)</span></a></div>`, '', '', 'start'));

  // 3 Year at a glance
  P.push(page(3, 'YEAR AT A GLANCE', 'Your year at a glance.', `
  <p class="lead ls">${F ? 'Each season’s goal fills in from its goal page.' : 'Find your season, then go to its pages.'}</p>
  <div class="smap">${SEASONS.map(n => `<div class="sm"><span class="sn2">${n}</span><div class="smd"><b>Season ${n}</b><span>${DATED ? range(n) : ''}</span></div>
   ${F ? `<div class="f"><div class="lbl">Goal</div>${fl({ n: `s${n}_goal1_name`, tu: `Season ${n} main goal` })}</div><div class="f"><div class="lbl">Smallest version</div>${fl({ n: `s${n}_smallest`, tu: `Season ${n} smallest version` })}</div>` : ''}
   <div class="smgo"><a href="#p${PG.goal[n - 1]}">Goal</a><a href="#p${PG.rec[n - 1]}">Weekly</a><a href="#p${PG.rev[n - 1]}">Review</a><span class="small">${F ? '' : `pages ${PG.goal[n - 1]} · ${PG.rec[n - 1]} · ${PG.rev[n - 1]}`}</span></div></div>`).join('')}</div>
  <p class="small">${DATED ? '1–3 Jan are setup days. Each season is 13 weeks, Monday to Sunday. Week 13 is for rest, review or catching your breath. Season 4 ends Sunday 2 Jan 2028.' : 'Each season is 13 weeks. Week 13 is for rest, review or catching your breath.'}</p>`, '', '', 'glance'));

  // 4 Look back
  P.push(page(4, 'YEAR · STEP 1 OF 4 · LOOK BACK · 5 MIN · OPTIONAL', 'Proof you can do things.', `
  <p class="lead ls">Write down a few things from ${Y.past}, big or tiny. Getting through a hard stretch counts. <b>Looking back feels heavy? Skip this page.</b> Nothing later depends on it.</p>
  <p class="small">Want to see a filled-in plan first? ${pg(8, 'Page 8')}.</p>
  ${area('What helped?', 'a person, a time of day, a place, a deadline, music…', 3, 'acc', 'back_helped')}
  <div class="grid g2">${area('Something I did or finished', 'work, home, health, people', 3, '', 'back_did')}${area('Something hard I got through', 'if you want to remember it', 3, '', 'back_hard')}</div>
  <div class="grid g2">${area('Something that surprised me', '', 3, '', 'back_more')}${area('Something I’d like to make easier this year', '', 3, '', 'back_less')}</div>`,
  why('Expecting to succeed is linked to starting more easily, and low expectation is linked to procrastination in ADHD. This page is your evidence.')));

  // 5 Direction
  P.push(page(5, 'YEAR · STEP 2 OF 4 · DIRECTION · 5 MIN', 'Where is this year heading?', `
  <p class="lead ls">Stuck? Tick a word and write one line. Short is fine, and <i>I don’t know yet</i> is a fine answer. You can change it in any review.</p>
  <div class="box"><h2 class="lbl">What matters most to me this year? <em>e.g. health and steady income</em></h2>${chips(AREAS, 'matters', 'What matters most this year')}<div class="lines" style="height:90px"${dn('dir_matters', 'What matters most to me this year')}></div></div>
  ${area('What do I want to change?', 'e.g. inconsistent work and sleep', 3, '', 'dir_change')}
  ${area('What can wait this year?', 'e.g. starting new side projects', 3, 'acc', 'dir_not')}`,
  `<div class="small">Choosing what can wait protects the rest.</div>`));

  // 6 Season ideas
  P.push(page(6, 'YEAR · STEP 3 OF 4 · SEASONS · 5 MIN · OPTIONAL', 'What might each season focus on?', `
  <p class="small">Your direction (${pg(5, 'page 5')}) stays all year. A season focus is one step toward it.</p>
  ${area('One year from now, I’d be glad if…', '', 2, '', 'year_glad')}
  <p class="lead ls"><b>Only the season you’re in needs a plan.</b> The others can stay blank, and you can change any of them later.</p>
  ${SEASONS.map(n => area(`Season ${n} focus`, DATED ? range(n) : '', 2, '', `s${n}_focus`)).join('')}`));

  // 7 What can wait
  P.push(page(7, 'YEAR · STEP 4 OF 4 · PROTECT · 5 MIN', 'What can wait, and what can’t.', `
  <p class="lead ls">Your season goal is the one thing you’re improving. Real deadlines still happen. Keep them here so they don’t get lost.</p>
  <div class="box"><h2 class="lbl">Ideas for later <em>Good ideas can wait. Waiting isn’t abandoning.</em></h2>
   <div class="ctab"><div class="ch two"><span>Idea</span><span>Look again in (optional)</span></div>${Array.from({ length: 7 }, (_, i) => `<div class="cr two">${fl({ n: `idea_${i + 1}`, tu: `Idea ${i + 1}` })}${fl({ n: `idea_${i + 1}_when`, tu: `Idea ${i + 1}: look again in` })}</div>`).join('')}</div></div>
  <div class="box"><h2 class="lbl">Real deadlines <em>Bills, forms, appointments: things that happen whatever the plan says.</em></h2>
   <div class="ctab"><div class="ch"><span>What</span><span>By when</span><span>First step</span></div>${Array.from({ length: 5 }, (_, i) => `<div class="cr">${fl({ n: `due_${i + 1}_what`, tu: `Deadline ${i + 1}: what` })}${fl({ n: `due_${i + 1}_when`, tu: `Deadline ${i + 1}: by when` })}${fl({ n: `due_${i + 1}_step`, tu: `Deadline ${i + 1}: first step` })}</div>`).join('')}</div>
   <p class="small">Put real deadlines in your calendar too. Your calendar can remind you. This page can’t.</p></div>
  <div class="note"><b>Missed tracking?</b> Skip it. <b>Missed a real deadline?</b> Check what’s still due here, today.</div>`));

  // 8 Example
  P.push(page(8, 'EXAMPLE · SAM’S YEAR, FILLED IN', 'Here’s what a simple plan looks like.', `
  <div class="box ex"><div class="lbl">Direction (page 5)</div><p class="hw">Matters most: steady income. Change: start more of what I mean to. Can wait: new side projects.</p></div>
  <div class="box ex"><div class="lbl">Season 1, main goal (page 9)</div><p class="hw"><b>What I want:</b> publish my portfolio. <b>Success:</b> 3 projects online. <b>Regularly:</b> 20 minutes after lunch.<br>
   <b>Smallest version:</b> open the folder and pick one image. <b>To remember:</b> if I finish lunch, then I open the portfolio folder.<br>
   <b>Small reward:</b> a favourite song right after.</p></div>
  <div class="box ex"><div class="lbl">Weekly record (page 10)</div>
   <div class="etab"><div class="eh"><span>Week</span><span>Moved?</span><span>What happened</span><span>Next step</span></div>
   ${[['Jan 4–10', 1, 'Picked images for project 1', 'Write its caption'], ['Jan 11–17', 1, 'Project 1 online', 'Start project 2'], ['Jan 18–24', 0, '—', 'Smallest version: pick one image'], ['Jan 25–31', 1, 'Project 2 half done', '—']].map(r => `<div class="er"><span>${r[0]}</span><span>${r[1] ? 'Moved' : 'Paused'}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('')}</div>
   <p class="hw hs">The third week was a pause. Sam skipped the catch-up and restarted with the smallest version.</p></div>
  <div class="box ex"><div class="lbl">Season 1 review (page 11)</div><p class="hw"><b>What moved:</b> 3 projects online by week 11. <b>This goal is:</b> Finished. <b>Next season’s goal:</b> send the portfolio to 5 studios.</p></div>
  <div class="box ex"><div class="lbl">Goals I finished or changed (page 9)</div><p class="hw">Publish my portfolio · weeks 1–11 · finished. Weeks 12–13 were for rest. One line went to the year record (page 20).</p></div>
  <p class="small">Your plan can be shorter than this. One line per box is plenty.</p>`));

  // seasons
  const goals = (n, p) => page(p, `SEASON ${n} · PLAN · 10 MIN`, `<span class="big">${n}</span> Season ${n}: my goal`, `
   <div class="g2 head">${DATED ? `<div class="f"><div class="lbl">Season ${n}</div><div class="static">${range(n)}</div></div>` : fld(`Season ${n} starts`, '', `s${n}_start`)}${fld('Focus idea', 'from page 6', `s${n}_focus`, 2)}</div>
   ${n === 4 ? `<div class="box acc fin"><b>Before choosing something new: is there something worth finishing?</b></div>` : ''}
   <p class="lead ls">${n === 1 ? '<b>One main goal to work on.</b> Ideas wait on page 7. Real deadlines still count: they’re on page 7 too.' : '<b>Same goal as last season?</b> Write its name and leave the rest blank. Your earlier plan still stands.'}</p>
   <div class="gc">${fld('What do I want?', 'my main goal', `s${n}_goal1_name`)}
    ${fld('What does success look like?', 'something I can point to, e.g. “3 projects online”', `s${n}_success`, 2)}
    <div class="r">${fld('What will I do regularly?', 'e.g. 20 min after lunch', `s${n}_regular`, 2)}${fld('My smallest version', 'so small it’s hard to skip, e.g. “open the folder”', `s${n}_smallest`, 2)}</div>
    ${fld('What will help me remember?', `an alarm, a place, “if … then …”. Make it a card: page ${PG.cards}`, `s${n}_cue`, 2)}
    ${fld('Small reward right after (optional)', 'e.g. a favourite song', `s${n}_reward`)}</div>
   <div class="box log"><h2 class="lbl">Goals I finished or changed <em>Finished or changed your goal? Write the old one here first, then the new one above. Rough weeks are fine.</em></h2>
    <div class="lg lh"><span>Goal</span><span>Weeks</span><span>What happened</span></div>
    ${[1, 2, 3, 4].map(r => `<div class="lg">${fl({ n: `s${n}_log${r}_goal`, tu: `Goals finished or changed ${r}: goal` })}${fl({ n: `s${n}_log${r}_weeks`, tu: `Goals finished or changed ${r}: weeks, e.g. 1 to 11` })}${fl({ n: `s${n}_log${r}_outcome`, tu: `Goals finished or changed ${r}: what happened` })}</div>`).join('')}</div>`, '', nav(n, PG.goal), 'plan');

  const tracker = (n, p) => page(p, `SEASON ${n} · WEEKLY · 2 MIN`, `<span class="big">${n}</span> Season ${n}: weekly record`, `
   <p class="lead ls"><b>Missed weeks stay blank. No catch-up.</b>${n === 4 ? ' Busy month? Keep the smallest version.' : ''}</p>
   <div class="trk"><div class="tr th"><span>Wk</span><span>${DATED ? 'Dates' : 'Week of'}</span><span>Moved</span><span>Paused</span><span class="l">What happened <em>a number, a few words or a milestone</em></span><span class="l">Next step <em>(optional)</em></span></div>
   <div class="hintrow">Moved = you did something toward it, even tiny · Paused = not this week</div>
   ${Array.from({ length: 13 }, (_, i) => { const p2 = String(i + 1).padStart(2, '0'), pre = `s${n}_w${p2}`, last = i === 12; return `<div class="tr${last ? ' flex' : ''}"><span>${i + 1}</span><span class="dt">${DATED ? wk(n, i) : fl({ cls: 'g', n: `${pre}_date`, tu: `Season ${n} week ${i + 1}: dates` })}</span><span>${rd(`${pre}_status`, 'moved', `Season ${n} week ${i + 1}: moved`)}</span><span>${rd(`${pre}_status`, 'paused', `Season ${n} week ${i + 1}: paused`)}</span><div class="tc">${last ? '<em class="wk13">Rest, review or adjust</em>' : ''}${fl({ cls: 'g m', n: `${pre}_what`, tu: `Season ${n} week ${i + 1}: what happened`, h: last ? 28 : 40 })}</div><div class="tc">${last ? `<em class="wk13">Review: ${pg(PG.rev[n - 1], 'page ' + PG.rev[n - 1])}</em>` : ''}${fl({ cls: 'g m', n: `${pre}_next`, tu: `Season ${n} week ${i + 1}: next step`, h: last ? 28 : 40 })}</div></div>`; }).join('')}</div>
   <div class="g2 pk"><div class="rule"><b>Each week:</b> tick Moved or Paused, then write one line. That’s it. This is a record, not a to-do list: your next action lives on Home (page 2).${F ? '' : ' Tip: mark this week with a pencil dot or a sticky tab.'}</div><div class="rule been"><b>Been away?</b> ${pg(21, 'Page 21')}</div></div>`, '', nav(n, PG.rec), 'track');

  const linkNote = (nextPage) => F ? `fills in on page ${nextPage}` : `go to page ${nextPage}`;
  const review = (n, p, ttl, extra) => page(p, `SEASON ${n} · REVIEW · 2 MIN · MORE IF YOU WANT`, `<span class="big">${n}</span> ${ttl}`, `
   <p class="lead ls"><b>The first box is enough.</b></p>
   <div class="box acc rv"><h2 class="lbl">The 2-minute review</h2>${fld('What moved this season?', '', `s${n}_r_moved`, 2)}
    <div class="drow"><span class="lbl">This goal is:</span>${opts(['Finished', 'Keep going', 'Make it smaller', 'Try another way', 'Let it go'], `s${n}_outcome`, `Season ${n} goal outcome`)}</div></div>
   <p class="small">Finished? Well done. Note it in <i>Goals I finished or changed</i> (${pg(PG.goal[n - 1], 'page ' + PG.goal[n - 1])}).${F ? '' : ' Want a year record? Copy the “What moved” line to page 20.'}</p>
   <div class="grid g2">${area('What worked, what didn’t', '', 4, '', `s${n}_r_worked`)}${area('What changed in my life or commitments', '', 4, '', `s${n}_r_changed`)}</div>
   ${extra}
   ${F ? `<div class="box"><div class="lbl">Next season’s goal <em>${linkNote(PG.goal[n])}</em></div>${fl({ n: `s${n + 1}_goal1_name`, tu: `Season ${n + 1} main goal` })}</div>` : `<p class="note"><b>Next:</b> choose next season’s goal on page ${PG.goal[n]}.</p>`}
   <div class="note"><b>Priorities changed completely?</b> Rewrite page 5 and choose this season’s goal again. <b>Didn’t go to plan?</b> That’s useful to know. Pick one option above and carry on.</div>`, '', nav(n, PG.rev), 'review');
  P.push(goals(1, 9), tracker(1, 10), review(1, 11, 'Season 1 review', `<div class="box"><h2 class="lbl">Does my yearly direction (page 5) still fit? <em>No direction written? Skip this.</em></h2>${opts(['Yes', 'Adjust it'], 's1_direction_fit', 'Direction still fits')}</div>`));
  P.push(goals(2, 12), tracker(2, 13), review(2, 14, 'Season 2 review and half-year check', `<div class="box"><h2 class="lbl">Half-year check: what would make the next few months better?</h2><div class="lines" style="height:60px"${dn('s2_halfyear', 'Half-year check')}></div>${opts(['Direction still fits', 'Adjust direction', 'Start fresh for the second half'], 's2_direction_fit', 'Half-year direction check')}</div>`));
  P.push(goals(3, 15), tracker(3, 16), review(3, 17, 'Season 3 review and year-end focus', `<div class="box"><div class="lbl">One thing I could finish before the year ends <em>Finishing something already started is often easier than starting something new.</em></div>${fl({ n: 's3_yearend_outcome', tu: 'One thing I could finish before the year ends' })}</div>`));
  P.push(goals(4, 18), tracker(4, 19));

  // 20 Season 4 review + the year
  P.push(page(20, 'SEASON 4 · REVIEW · THEN THE YEAR', 'Close the season. Look at the year.', `
  <div class="box acc rv"><h2 class="lbl">Season 4: the 2-minute review</h2>${fld('What moved this season?', '', 's4_r_moved', 2)}
   <div class="drow"><span class="lbl">This goal is:</span>${opts(['Finished', 'Keep going', 'Make it smaller', 'Try another way', 'Let it go'], 's4_outcome', 'Season 4 goal outcome')}</div></div>
  <div class="box"><h2 class="lbl">Things I made happen this year <em>${F ? 'Fills in from each season’s review.' : 'One line per season, if you want.'}</em></h2>
   <div class="yrec">${SEASONS.map(n => `<div class="yr"><span class="sn">${n}</span><div class="f grow"><div class="lbl">Season ${n}${DATED ? ' · ' + range(n) : ''}</div>${fl({ n: `s${n}_r_moved`, tu: `Season ${n}: what moved` })}</div></div>`).join('')}</div></div>
  <p class="lead ls"><b>Optional: the year in view.</b> Skip it if you’re done.</p>
  <div class="grid g2">${area('A first step I took', '', 2, '', 'yr_first')}${area('A result I’m glad of', '', 2, '', 'yr_result')}</div>
  <div class="grid g2">${area('A time I came back after a break', '', 3, '', 'yr_back')}${area('What I learned about how I work', '', 3, '', 'yr_learned')}</div>
  ${area('Where I’ll start next year', '', 2, '', 'next_year')}
  <div class="note"><b>Finished the year?</b> Use this direction again or write a new one on page 5. Copy any Ideas for later (page 7) you still want into next year’s planner. <b>Priorities changed completely?</b> Rewrite page 5.</div>`, '', nav('Y', PG.rev), 'review'));

  // 21 Back after a break
  P.push(page(21, 'ANY TIME · NO CATCH-UP NEEDED', 'Back after a break? Start here.', `
  <p class="lead">Weeks or months can go by. <b>Missed weeks stay blank. Nothing needs catching up.</b> Do these two things, right here.</p>
  <div class="restart">
   <div><span class="num sage">1</span><div class="f grow"><div class="lbl">One thing that needs attention today</div>${fl({ n: 'restart_attention', tu: 'One thing that needs attention today' })}</div></div>
   <div class="accsage"><span class="num sage">2</span><div class="f grow"><div class="lbl">The smallest useful thing I can do</div>${fl({ n: 'restart_smallest', tu: 'The smallest useful thing I can do', cls: 'acc' })}</div></div></div>
  <p class="small">Try that first. Then tick a circle: that counts as coming back.</p>
  <div class="log"><div class="lbl">Times I came back <em>no dates · tick one each time</em></div><div class="ticks">${Array.from({ length: 12 }, (_, i) => cb(`restart_log_${String(i + 1).padStart(2, '0')}`, `Time I came back ${i + 1}`)).join('')}</div></div>
  <h3>When you’re ready</h3>
  <p class="lead ls">Open this week’s weekly record (${pg(3, 'page 3')} lists the dates) and carry on. Then check what’s still due on ${pg(7, 'page 7')}.</p>
  <div class="yb big">${SEASONS.map(n => `<a href="#p${PG.rec[n - 1]}">S${n}${F ? '' : ' · p' + PG.rec[n - 1]}</a>`).join('')}<a href="#p20">Year${F ? '' : ' · p20'}</a></div>
  <h3>What would help now?</h3>
  <div class="dec"><div><b>It works.</b> Keep going.</div><div><b>It’s too much.</b> Make it smaller.</div><div><b>It isn’t working.</b> Try another way.</div><div><b>It no longer matters.</b> Let it go.</div></div>
  <div class="grid g2">${area('A kind thing I’ll say to myself', '', 2, '', 'kind_words')}${area('Someone I can tell when I restart', 'optional', 2, '', 'tell_someone')}</div>
  <p class="small">${F ? 'Next time, just type over these answers.' : 'Write in pencil: you’ll use this page again.'}</p>`, '', '', 'restartpage'));

  // 22 Phone (bonus)
  P.push(page(22, 'BONUS · YOUR PHONE · OPTIONAL', 'Your goal, where you actually look.', `
  <div class="box"><h2 class="lbl">Weekly check</h2>${F ? `<div class="btns"><a class="btn" href="${GCAL}">Add to Google Calendar</a>${appleBtn()}</div>` : '<p class="note">Use your calendar’s repeat option: every week, titled “Weekly check: open the planner”.</p>'}</div>
  <div class="two"><div>
  <ol class="steps tight"><li>Open <b>Lockscreen-Wallpaper-Editor.html</b> (folder: ${MORE} › Extras) in a computer browser. Tested in Chrome. Then send the image to your phone.</li><li>Type your current focus and one cue. Tick <b>Discreet</b> if you’d rather show only one word.</li><li>Tap Download. Then set the image as your lock screen in your phone’s settings.</li><li><b>Update it when your goal or reminder changes.</b></li></ol>
  <p class="note"><b>Season alerts:</b> ${Y.icsLong} When one appears, open page 3.</p>
  <p class="note"><b>Word ideas:</b> steady · enough · finish · gentle · show up · simple · brave</p>
  <p class="done">Optional. Skip this page and the planner still works.</p></div>
  <div class="phone"><div class="word">STEADY</div><div class="o"><i>Current focus</i><span>Finish the first draft.</span></div><div class="o"><i>When I sit at my desk</i><span>Write one paragraph before opening social media.</span></div></div></div>`));

  // 23 Sources
  const ref = (a, t, j, doi) => `<li>${a} ${t} <i>${j}</i>${doi ? ` <a class="doi" href="https://doi.org/${doi}">doi.org/${doi}</a>` : ''}</li>`;
  P.push(page(23, 'SOURCES · OPTIONAL READING', 'What the research says, and what it doesn’t.', `
  <table class="ct"><tr><th>Basis</th><th>Design choice</th><th>What research supports</th><th>Limits</th></tr>
  <tr><td><b>Research-informed</b></td><td>Shorter horizons, visible time</td><td>Time-perception differences in ADHD are reported across studies [1].</td><td>No study tests a 13-week season.</td></tr>
  <tr><td><b>Research-informed</b></td><td>An immediate reward (optional)</td><td>Stronger preference for small, immediate rewards in ADHD [2].</td><td>Lab choice tasks, not planners.</td></tr>
  <tr><td><b>Research-informed</b></td><td>If-then plans, cues where the action happens</td><td>Helped self-control in children with ADHD [4, 5, 6]. Barkley’s framework stresses supports where the action happens [9].</td><td>Mostly children, small samples.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Goals that feel doable</td><td>Lower expectation of success is linked to procrastination in ADHD [3].</td><td>Correlational.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Adjust, don’t catch up</td><td>Low self-compassion contributes to worse mental health in adults with ADHD [7].</td><td>Survey study; no test of this workbook.</td></tr>
  <tr><td><b>Research-informed</b></td><td>A fresh goal each season</td><td>Novelty processing differs in adult ADHD [8].</td><td>Brain-imaging study. Doesn’t test this planner.</td></tr>
  <tr><td><b>Our design choice</b></td><td>13-week seasons, one main goal, a week to rest/review/adjust, five review options, 2-minute weekly record</td><td>No research test of these specifics.</td><td>Sensible defaults, not research findings. Skip or adapt any of them.</td></tr></table>
  <ol class="refs">
  ${ref('Metcalfe, K. B., McFeaters, C. D., &amp; Voyer, D. (2024).', 'Time-perception deficits in attention-deficit/hyperactivity disorder: A systematic review and meta-analysis.', 'Developmental Neuropsychology, 49(1), 1–24.', '10.1080/87565641.2023.2293712')}
  ${ref('Marx, I., Hacker, T., Yu, X., Cortese, S., &amp; Sonuga-Barke, E. (2021).', 'ADHD and the choice of small immediate over larger delayed rewards: A comparative meta-analysis.', 'Journal of Attention Disorders, 25(2), 171–187.', '10.1177/1087054718772138')}
  ${ref('Turgeman, M., &amp; Pollak, Y. (2023).', 'Using the temporal motivation theory to explain the relation between ADHD and procrastination.', 'Australian Psychologist, 58(6), 448–456.', '10.1080/00050067.2023.2218540')}
  ${ref('Gawrilow, C., &amp; Gollwitzer, P. M. (2008).', 'Implementation intentions facilitate response inhibition in children with ADHD.', 'Cognitive Therapy and Research, 32, 261–280.', '10.1007/s10608-007-9150-1')}
  ${ref('Gawrilow, C., Gollwitzer, P. M., &amp; Oettingen, G. (2011).', 'If-then plans benefit executive functions in children with ADHD.', 'Journal of Social and Clinical Psychology, 30(6).', '')}
  ${ref('Gawrilow, C., Morgenroth, K., Schultz, R., Oettingen, G., &amp; Gollwitzer, P. M. (2013).', 'Mental contrasting with implementation intentions enhances self-regulation of goal pursuit in schoolchildren at risk for ADHD.', 'Motivation and Emotion, 37, 134–145.', '10.1007/s11031-012-9288-3')}
  ${ref('Beaton, D. M., Sirois, F., &amp; Milne, E. (2022).', 'The role of self-compassion in the mental health of adults with ADHD.', 'Journal of Clinical Psychology, 78(12), 2497–2512.', '10.1002/jclp.23354')}
  ${ref('Sethi, A., et al. (2018).', 'A neurocomputational account of reward and novelty processing and effects of psychostimulants in attention deficit hyperactivity disorder.', 'Brain, 141, 1545–1557.', '10.1093/brain/awy048')}
  <li>Barkley, R. A., with Benton, C. M. (2022). <i>Taking Charge of Adult ADHD</i> (2nd ed.). Guilford Press.</li></ol>`,
  `<div class="small"><b>Informed by published research. Not medical advice, diagnosis or treatment.</b> Many findings come from small studies, some with children. This workbook has not been clinically tested. Talk to a professional for ADHD care. © 2026 · For personal use only.</div>`));

  // 24 Cards (back of this page is page 23: sources)
  P.push(page(24, 'CUT OUT · REMINDER CARDS · OPTIONAL', 'Put the plan where it happens.', `
  <p class="lead ls"><b>Start with one card.</b> Copy the “What will help me remember?” line from your goal page. Cut the card out and put it where the “if” happens: the mirror, the laptop, the fridge, the front door.${F ? '' : ' <b>Print this page on its own before cutting.</b>'}</p>
  <div class="cards">${Array.from({ length: 6 }, (_, i) => i === 0
    ? `<div class="card"><div><b>IF</b><span class="def2">I open my laptop</span></div><div><b>THEN I</b><span class="def2">open the project file first</span></div><div><em>Put me:</em><span class="def2">on the laptop lid</span></div><span class="exl">Example</span></div>`
    : `<div class="card"><div><b>IF</b>${fl({ n: `card${i + 1}_if`, tu: `Card ${i + 1}: if` })}</div><div><b>THEN I</b>${fl({ n: `card${i + 1}_then`, tu: `Card ${i + 1}: then I` })}</div><div><em>Put me:</em>${fl({ n: `card${i + 1}_where`, tu: `Card ${i + 1}: put me` })}</div></div>`).join('')}</div>
  <div class="note">No printer or scissors? A sticky note works too. On a tablet or phone: screenshot a card and set it as your lock screen, or type the same words into a phone reminder.</div>`));
  return P;
}

const css = `
@font-face{font-family:FrT;src:url(data:font/ttf;base64,${b64('Fraunces-400.ttf')});font-weight:400}
@font-face{font-family:FrT;src:url(data:font/ttf;base64,${b64('Fraunces-600.ttf')});font-weight:600}
@font-face{font-family:InT;src:url(data:font/ttf;base64,${b64('Inter-Regular.ttf')});font-weight:400}
@font-face{font-family:InT;src:url(data:font/ttf;base64,${b64('Inter-Medium.ttf')});font-weight:500}
@font-face{font-family:InT;src:url(data:font/ttf;base64,${b64('Inter-SemiBold.ttf')});font-weight:600}
@font-face{font-family:InT;src:url(data:font/ttf;base64,${b64('Inter-SemiBold.ttf')});font-weight:700}
:root{--bg:#FBF8F3;--card:#FDFBF9;--ink:#2B2926;--muted:#6F6A61;--tint:#F2ECE2;--rule:#D9D3C8;--fieldline:#8F877B;--border:#E5E0D9;--acc:#C8643B;--acct:#A8461F;--sage:#5B7A63;--sagebg:#F3F5F1}
*{box-sizing:border-box;margin:0;padding:0}@page{margin:0}
body{font-family:InT,sans-serif;color:var(--ink);font-size:10.5pt;line-height:1.4;-webkit-print-color-adjust:exact}
a{color:inherit}
.page{width:100%;height:var(--h);padding:.5in .55in .42in;background:var(--bg);page-break-after:always;overflow:hidden;display:flex;flex-direction:column;gap:10px}
header{display:flex;justify-content:space-between;align-items:center;min-height:24px}
.kicker{font:500 8.5pt InT;letter-spacing:.1em;color:var(--muted)}.pn{font:600 9pt InT;color:var(--muted)}
.yb{display:flex;gap:4px}.yb a{font:600 9pt InT;padding:3px 9px;border:1px solid var(--rule);border-radius:12px;color:var(--ink);text-decoration:none}.yb a.on{background:var(--acct);border-color:var(--acct);color:#fff;font-weight:700}
h1{font:600 25pt/1.1 FrT,serif;letter-spacing:-.01em}
h2.lbl{font-family:InT}
h3{font:600 9pt InT;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-top:2px}
.body{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0}
.pf{display:flex;gap:8px;justify-content:flex-end;font:500 9pt InT}.pf a{text-decoration:none;color:var(--ink);padding:5px 12px;border:1px solid var(--rule);border-radius:14px;display:inline-block;line-height:17px}
.lead{font-size:11.5pt;max-width:72ch}.lead.ls{font-size:10.5pt}
.note,.rule{font-size:9.5pt;color:#46433f}.rule{background:var(--tint);border-radius:8px;padding:8px 12px}
.small{font-size:9pt;color:var(--muted)}
.cb{display:inline-block;width:16px;height:16px;border:1.4px solid var(--ink);border-radius:50%;vertical-align:-4px;margin-right:6px;flex:none}
.box{flex:none;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;padding:9px 12px;background:var(--card);gap:3px}
.box.acc,.ask.acc{border-color:var(--acct);border-width:1.5px}.box.acc>.lbl{color:var(--acct)}.accl{color:var(--acct)}
.lbl{font:600 9pt InT;margin-bottom:2px}.lbl em,.f em{font:400 8.5pt InT;color:var(--muted);font-style:normal;margin-left:4px}
.lines{flex:none;overflow:hidden;position:relative}.rl{display:block;height:30px;border-bottom:1px solid var(--rule)}
.fl{height:28px;border-bottom:1px solid var(--rule);flex:none}.fl.acc{border-color:var(--acct)}
.f{display:flex;flex-direction:column}.f.grow{flex:1}
.def{font:italic 400 11pt FrT;color:#3b3935}
.grid{display:grid;gap:10px;flex:none}.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g2 .f{min-width:0}
.head{flex:none}
.opts{display:flex;gap:16px;flex-wrap:wrap;font-size:9.5pt;align-items:center}.opts.one{padding-top:2px}.chips{gap:10px 18px}.chips span{display:inline-flex;align-items:center}
.why{background:var(--tint);border-radius:8px;padding:8px 12px;font-size:9pt;color:#46433f}.why b{font:600 8.5pt InT;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin-right:6px}
.steps{list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:11px;font-size:10.5pt}.steps li{counter-increment:s;padding-left:34px;position:relative}
.steps li:before{content:counter(s);position:absolute;left:0;top:-1px;width:23px;height:23px;border-radius:50%;border:1.5px solid var(--ink);color:var(--ink);font:600 10pt/20px InT;text-align:center}.steps.tight{gap:9px}
.num{flex:none;width:24px;height:24px;border-radius:50%;background:var(--ink);color:#fff;font:600 10pt/24px InT;text-align:center}.num.sage{background:var(--sage);margin-right:10px;display:inline-block}
.big{font:600 34pt/1 FrT;color:var(--acct);margin-right:8px;vertical-align:-4px}
.ask{border:1px solid var(--border);border-radius:10px;padding:10px 14px;background:var(--card);display:flex;flex-direction:column;gap:6px}
.go{background:var(--acct);color:#fff;border-radius:10px;padding:14px 18px;font:600 15pt FrT}
.btns{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding-top:4px}.btn{display:inline-block;padding:6px 14px;border:1.5px solid var(--ink);border-radius:16px;font:600 9.5pt InT;text-decoration:none;min-height:27px;line-height:15px}
.energy{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.energy>*{border:1px solid var(--border);border-radius:10px;padding:10px 12px;text-decoration:none;font-size:9.5pt;display:flex;flex-direction:column;gap:4px;background:var(--card)}.energy b{font:600 12pt FrT;color:var(--ink)}
.mp{display:flex;gap:4px;flex-wrap:wrap}.mp a{font:600 9pt InT;padding:4px 9px;border:1px solid var(--fieldline);border-radius:12px;text-decoration:none;min-height:27px;display:inline-flex;align-items:center}
.smap{display:flex;flex-direction:column;gap:12px}.sm{display:grid;grid-template-columns:34px 130px 1fr 1fr;gap:12px;align-items:end;border:1px solid var(--border);border-radius:10px;padding:12px 14px;background:var(--card);min-height:76px}
.sn2{width:30px;height:30px;border-radius:50%;border:1.5px solid var(--ink);font:600 13pt/27px FrT;text-align:center;align-self:center}.smd{display:flex;flex-direction:column;align-self:center}.smd b{font:600 12pt FrT}.smd span{font-size:9pt;color:var(--muted)}
.smgo{grid-column:2 / -1;display:flex;gap:8px;align-items:center}.smgo a{font:600 9pt InT;padding:4px 12px;border:1px solid var(--fieldline);border-radius:12px;text-decoration:none;min-height:27px;display:inline-flex;align-items:center}
.sm:not(:has(.f)){grid-template-columns:34px 1fr}.sm:not(:has(.f)) .smgo{grid-column:1 / -1}
.ctab{display:flex;flex-direction:column;gap:2px}.ch,.cr{display:grid;grid-template-columns:1.6fr .8fr 1.2fr;gap:12px}.ch{font:600 8.5pt InT;color:var(--muted)}.cr{align-items:end}.cr.two,.ch.two{grid-template-columns:2.4fr 1fr}
.ex{background:var(--tint);border:none}.hw{font:italic 400 10.5pt/1.5 FrT;color:#3b3935}.hw b{font-style:italic;font-weight:600}.hw.hs{font-size:9.5pt;margin-top:4px}
.etab{display:flex;flex-direction:column;font-size:9.5pt;margin-top:2px}.eh,.er{display:grid;grid-template-columns:.7fr .7fr 1.3fr 1.6fr;padding:3px 0;border-bottom:1px solid var(--rule)}.eh{font:600 8.5pt InT;color:var(--muted)}.er{font-family:FrT;font-style:italic}
.gc{border:1px solid var(--border);border-radius:10px;padding:10px 14px;display:flex;flex-direction:column;gap:8px;background:var(--card);flex:none}.gc .r{display:grid;grid-template-columns:1fr 1fr;gap:14px}.gc .f .fl.ml{margin-top:2px}
.fin{padding:10px 14px;font-size:10.5pt}
.log .lg{display:grid;grid-template-columns:2fr .7fr 2fr;gap:10px;align-items:end;margin-top:2px}.log .lh{font:600 8.5pt InT;color:var(--muted);margin-top:4px}
.drow{display:flex;gap:12px;align-items:center;padding:3px 0}.drow .lbl{width:92px;margin:0;flex:none}
.trk{flex:none;display:flex;flex-direction:column;border:1px solid var(--border);border-radius:8px;overflow:hidden;background:var(--card)}
.tr{display:grid;grid-template-columns:30px 76px 54px 54px 1.6fr 1.6fr;border-top:1px solid var(--border);font:600 8.5pt InT;min-height:48px}.tr.th{border-top:none;background:var(--tint);padding:5px 0;min-height:0}.tr>span{display:flex;align-items:center;justify-content:center;color:var(--muted)}
.tc{display:flex;flex-direction:column;justify-content:center;gap:1px;padding:4px 6px;border-left:1px solid var(--border)}.tc .fl{width:100%}
.tr .cb{margin:0;width:20px;height:20px}.tr .dt{font:500 8.5pt InT;color:var(--muted)}.tr .dt .fl{width:100%;height:24px}.tr.th .l{justify-content:flex-start;padding-left:6px}.tr.th em{font:400 8pt InT;margin-left:3px}
.hintrow{font:400 8.5pt InT;color:var(--muted);padding:3px 10px;border-top:1px solid var(--border)}
.tr.flex{background:var(--tint)}.wk13{font:400 8pt InT;color:var(--muted);font-style:normal}.wk13 a{color:var(--ink)}
.pk{align-items:stretch;flex:none}.been a{font-weight:600}
.yrec{display:flex;flex-direction:column;gap:6px}.yr{display:flex;gap:10px;align-items:flex-end}.sn{flex:none;width:30px;height:30px;border-radius:50%;border:1.4px solid var(--ink);font:600 12pt/27px FrT;text-align:center;margin-bottom:2px}
.restartpage{background:var(--sagebg)}.restartpage .cb{border-color:var(--sage)}
.restart{display:flex;flex-direction:column;gap:8px;font-size:10.5pt}.restart>div{background:#fff;border:1px solid #d5ddd3;border-radius:10px;padding:10px 12px;display:flex;align-items:center}.restart .f{flex:1}.restart .accsage{border:1.5px solid var(--sage)}
.dec{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:10pt}.dec>div{background:#fff;border:1px solid #d5ddd3;border-radius:10px;padding:8px 12px}
.log .ticks{display:flex;gap:26px;margin:8px 0;flex-wrap:wrap}.log .ticks .cb{width:18px;height:18px;margin:0}
.yb.big{gap:10px}.yb.big a{font-size:10pt;padding:6px 16px;border-radius:14px;min-height:28px;display:inline-flex;align-items:center}
.cards{display:grid;grid-template-columns:1fr 1fr;flex:1}.card{border:1.3px dashed var(--muted);padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;background:#fff;position:relative}
.card>div{display:flex;gap:8px;align-items:flex-end;font-size:10pt}.card b{font:600 11pt FrT;color:var(--acct)}.card em{font-size:9pt;color:var(--muted);font-style:normal;white-space:nowrap}.card .fl{flex:1}.def2{font:italic 400 11pt FrT;border-bottom:1px solid var(--rule);flex:1;color:#3b3935}.exl{position:absolute;top:6px;right:10px;font:600 8pt InT;color:var(--muted);letter-spacing:.08em;text-transform:uppercase}
.two{display:grid;grid-template-columns:1fr 2.4in;gap:24px;align-items:start}
.phone{background:var(--ink);color:var(--bg);border-radius:26px;padding:44px 20px 34px;height:5.2in;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.phone .word{font:400 30pt/1 FrT;color:#F3C9A8;letter-spacing:.04em;margin-bottom:20px}
.phone .o{display:flex;flex-direction:column;gap:2px;margin-top:8px}.phone .o i{font:600 7pt InT;letter-spacing:.1em;text-transform:uppercase;color:#F3C9A8;font-style:normal}.phone .o span{font:400 12pt FrT}
.done{font:600 14pt FrT;margin-top:10px}
.ct{border-collapse:collapse;font-size:9pt;width:100%}.ct th{font:600 8.5pt InT;text-align:left;color:var(--muted);padding:3px 6px 3px 0;border-bottom:1px solid var(--ink)}.ct td{padding:3px 8px 3px 0;border-bottom:1px solid var(--rule);vertical-align:top}
.refs{font-size:8.5pt;line-height:1.4;padding-left:18px;color:#3b3935;display:flex;flex-direction:column;gap:3px}.refs a{color:var(--ink);text-decoration:underline;white-space:nowrap}
.cover{background:var(--ink);color:var(--bg);padding:.9in .8in;justify-content:space-between}.cover .kicker{color:#F3C9A8}
.cover .mid h1{font:400 62pt/1.02 FrT;color:#F3C9A8;margin-bottom:22px}.cover .tag{font:400 22pt/1.25 FrT;margin-bottom:22px}.cover .sub{font-size:12pt;max-width:26em;color:#d6cfc2;margin-bottom:22px}
.startbtn{display:inline-block;background:var(--acc);color:#fff;font:600 14pt FrT;padding:12px 24px;border-radius:26px;text-decoration:none}
.cover .foot{display:flex;gap:20px;flex-wrap:wrap;font:500 8.5pt InT;letter-spacing:.06em;text-transform:uppercase;color:#bdb7ab;border-top:1px solid #4a4742;padding-top:14px}
/* fillable edition: fields are boxes and underlines in field-line colour; no printed rules inside multi-line fields */
.fillable{--rule:#8F877B}
.fillable .lines,.fillable .fl.ml{border:1px solid var(--fieldline);border-radius:6px;background:#fff}
.fillable .fl.m{border:1px solid var(--fieldline);border-radius:5px;background:#fff}
.fillable .rl{display:none}
.fillable .fl.acc{border-color:var(--acct)}
.fillable .cr .fl,.fillable .lg .fl,.fillable .fl:not(.ml):not(.m):not(.acc){border-bottom-color:var(--fieldline)}
.print .fl.ml{background:none;border-bottom:none;position:relative}
.print .rl.s{height:30px}
.nr{}
`;
const INK = `.page,.restartpage{background:#fff!important}.cover{background:#fff!important;color:var(--ink)}.cover .kicker,.cover .foot{color:var(--muted)}.cover .mid h1{color:var(--ink)}.cover .sub{color:var(--ink)}.cover .foot{border-color:var(--rule)}
.startbtn{background:#fff;color:var(--ink);border:2px solid var(--ink)}
.why,.ex,.rule,.tr.th,.tr.flex{background:#fff!important;border:1px solid var(--rule)}.phone{background:#fff;color:var(--ink);border:2px solid var(--ink)}.phone .word,.phone .o i{color:var(--ink);font-weight:700}
.go{background:#fff!important;color:var(--ink);border:2px solid var(--ink)}.yb a.on{background:#fff;color:var(--ink);border:2px solid var(--ink)}.big{color:var(--ink)}.box.acc,.ask.acc{border:2px solid var(--ink)}.box.acc>.lbl,.accl{color:var(--ink)}.accl{font-weight:700}.fl.acc{border-color:var(--ink)}.card b{color:var(--ink)}.energy>*,.ask{background:#fff}`;

const EDITIONS = {
  '2027': { yr: ' · 2027', dated: true, past: '2026', icsLong: 'Open <b>Season-Reminders-2027.ics</b> (folder: ' + MORE + ' › Extras) for 4 alerts, one at the start of each season.' },
  'Undated': { yr: '', dated: false, past: 'last year', icsLong: 'Follow <b>Reminder-Setup-Guide.pdf</b> (' + MORE + ' › Extras) to add 4 alerts, one at the start of each season.' },
};
const doc = (Y, h, ink, fillable) => { F = fillable; DATED = Y.dated; return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', `:root{--h:${h};`)}${ink ? INK : ''}</style></head><body class="${fillable ? 'fillable' : 'print'}">${makePages(Y).join('')}</body></html>`; };

// Turns the measured rectangles into AcroForm fields: text (single/multi-line), checkboxes, radio groups (clearable), mirrored fields.
async function addFields(pdfPath, rects) {
  const pdf = await PDFDocument.load(fs.readFileSync(pdfPath)); const form = pdf.getForm(); const pages = pdf.getPages();
  const texts = new Map(), radios = new Map(), tips = [];
  const MIN = 20 / .75; // minimum tick target: 20 pt, in CSS px
  for (const r of rects) {
    const pgx = pages[r.page]; const H = pgx.getHeight();
    let { x, y, w, h } = r; const cs = Math.min(w, h);
    if (r.kind !== 'text') { const S = Math.max(MIN, cs); x += w / 2 - S / 2; y += h / 2 - S / 2; w = S; h = S; }
    const X = x * .75, W = w * .75, HH = h * .75, Y = H - (y + h) * .75;
    const o = { x: X, y: Y, width: W, height: HH, borderWidth: 0 };
    if (r.kind === 'cb') { const c = form.createCheckBox(r.n); c.addToPage(pgx, o); c._cs = cs; tips.push([c, r.tu]); }
    else if (r.kind === 'radio') { let g = radios.get(r.g); if (!g) { g = form.createRadioGroup(r.g); g.enableOffToggling(); radios.set(r.g, g); tips.push([g, r.tu.split(': ')[0]]); } g.addOptionToPage(r.v, pgx, o); g._cs = cs; }
    else {
      let t = texts.get(r.n);
      if (!t) { t = form.createTextField(r.n); texts.set(r.n, t); tips.push([t, r.tu]); }
      if (r.multi) t.enableMultiline();
      t.addToPage(pgx, { x: X, y: Y + 1, width: W, height: Math.max(HH - 1, 12), borderWidth: 0, textColor: rgb(.17, .16, .15) });
      try { t.setFontSize(r.fs || (r.multi && r.h < 45 ? 9 : 10)); } catch (e) {}
    }
  }
  for (const [f, tu] of tips) if (tu) f.acroField.dict.set(PDFName.of('TU'), PDFHexString.fromText(tu));
  // Off = empty (the printed circle shows), On = filled dot, sized to the printed circle
  for (const f of form.getFields()) { const cn = f.constructor.name; if (cn !== 'PDFCheckBox' && cn !== 'PDFRadioGroup') continue;
    for (const w of f.acroField.getWidgets()) {
      const r = w.getRectangle(), bb = [0, 0, r.width, r.height], cs = (f._cs || 16) * .75, c = cs / 2 - 2.8, k = 0.5523 * c, cx = r.width / 2, cy = r.height / 2;
      const mk = (content) => pdf.context.register(pdf.context.stream(content, { Type: 'XObject', Subtype: 'Form', BBox: bb }));
      const on = mk(`0.17 0.16 0.15 rg ${cx + c} ${cy} m ${cx + c} ${cy + k} ${cx + k} ${cy + c} ${cx} ${cy + c} c ${cx - k} ${cy + c} ${cx - c} ${cy + k} ${cx - c} ${cy} c ${cx - c} ${cy - k} ${cx - k} ${cy - c} ${cx} ${cy - c} c ${cx + k} ${cy - c} ${cx + c} ${cy - k} ${cx + c} ${cy} c f`);
      const off = mk('');
      const onName = w.getOnValue() || PDFName.of('Yes');
      const n = pdf.context.obj({}); n.set(PDFName.of('Off'), off); n.set(onName, on);
      const ap = pdf.context.obj({}); ap.set(PDFName.of('N'), n); w.dict.set(PDFName.of('AP'), ap);
    } }
  for (const f of form.getFields()) for (const w of f.acroField.getWidgets()) { w.dict.set(PDFName.of('MK'), pdf.context.obj({})); w.dict.set(PDFName.of('Border'), pdf.context.obj([0, 0, 0])); w.dict.delete(PDFName.of('BS')); }
  for (const pgx of pages) pgx.node.set(PDFName.of('Tabs'), PDFName.of('S'));
  // form fields first in the annotation list, links after, so tabbing visits the fields before the footer links
  for (const pgx of pages) { const an = pgx.node.lookup(PDFName.of('Annots')); if (!an) continue; const items = []; for (let k = 0; k < an.size(); k++) items.push(an.get(k));
    const isW = (ref) => { const st = pdf.context.lookup(ref).get(PDFName.of('Subtype')); return st && st.toString() === '/Widget'; };
    pgx.node.set(PDFName.of('Annots'), pdf.context.obj([...items.filter(isW), ...items.filter(r => !isW(r))])); }
  // document language + title (keep /StructTreeRoot from the tagged PDF)
  pdf.catalog.set(PDFName.of('Lang'), PDFString.of('en')); pdf.setTitle('The ADHD Year Method'); pdf.setLanguage && pdf.setLanguage('en');
  fs.writeFileSync(pdfPath, await pdf.save());
}

// Print edition: ruled lines (real elements; MuPDF mis-renders CSS gradients). Rows are absolutely positioned so they never change layout.
const FILL_LINES = () => { const els = [...document.querySelectorAll('.lines,.fl.ml')]; els.forEach(el => { el.innerHTML = ''; }); const hs = els.map(el => el.getBoundingClientRect().height); els.forEach((el, k) => { el.innerHTML = '<div style="position:absolute;inset:0;overflow:hidden">' + '<i class="rl"></i>'.repeat(Math.max(Math.round(hs[k] / 30), 1)) + '</div>'; el.style.position = 'relative'; }); };

(async () => {
  const b = await chromium.launch();
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const render = async (Y, size, h, vw, vh, ink, fillable, name, dest) => {
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); await p.setContent(doc(Y, h, ink, fillable)); await p.evaluate(() => document.fonts.ready);
    if (!fillable) await p.evaluate(FILL_LINES);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((e, i) => { const bd = e.querySelector('.body'); const pf = e.querySelector('.pf'); const bad = e.scrollHeight > e.clientHeight + 1 || (bd && bd.scrollHeight > bd.clientHeight + 1) || (pf && pf.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom - 8); if(bad)window.__d=(window.__d||'')+' p'+(i+1)+'[page '+(e.scrollHeight-e.clientHeight)+' body '+(bd?bd.scrollHeight-bd.clientHeight:'-')+' pf '+(pf?Math.round(pf.getBoundingClientRect().bottom-e.getBoundingClientRect().bottom):'-')+']';return bad ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log(name, 'OVERFLOW pages', over.join(','), await p.evaluate(() => window.__d));
    let rects = [];
    if (fillable) {
      rects = await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((pgx, pi) => { const t = pgx.getBoundingClientRect().top; return [...pgx.querySelectorAll('.lines,.fl,.cb')].filter(e => !e.closest('.ex,.etab,.phone')).map((e, k) => { const r = e.getBoundingClientRect(); const d = e.dataset; const isCb = e.classList.contains('cb'); const multi = e.classList.contains('lines') || e.classList.contains('ml') || e.classList.contains('m') || r.height > 40; return { page: pi, x: r.left, y: r.top - t, w: r.width, h: r.height, kind: isCb ? (d.g ? 'radio' : 'cb') : 'text', multi, fs: d.fs ? +d.fs : 0, n: d.n || `p${pi + 1}_auto${k}`, g: d.g, v: d.v, tu: d.tu || '' }; }).map(r => (r.w > 9 && r.h > 9) ? r : { ...r, dropped: true }); }));
      const dr = rects.filter(r => r.dropped); if (dr.length) console.log(name, 'DROPPED (too small) fields', dr.map(r => r.n + '@p' + (r.page + 1)).join(','));
      const auto = rects.filter(r => !r.dropped && !r.g && r.n.includes('_auto')); if (auto.length) console.log(name, 'UNNAMED fields', auto.map(r => r.n).join(','));
      rects = rects.filter(r => !r.dropped);
    }
    const pdfOut = path.join(dest, name + '.pdf');
    await p.pdf({ path: pdfOut, format: size, printBackground: true, tagged: true, outline: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    if (fillable) await addFields(pdfOut, rects);
    await p.close();
  };
  for (const [ed, Y] of Object.entries(EDITIONS)) for (const [size, h, vw, vh] of [['Letter', '11in', 816, 1056], ['A4', '297mm', 794, 1123]]) {
    const base = `ADHD-Year-Method-${ed}-${size}`;
    await render(Y, size, h, vw, vh, false, false, base, dir(MORE, 'Print-and-Annotate', ed));
    await render(Y, size, h, vw, vh, true, false, base + '-InkSaver', dir(MORE, 'Print-and-Annotate', ed));
    await render(Y, size, h, vw, vh, false, true, base + '-Fillable', dir(MORE, 'Fillable', ed));
  }
  await b.close();
  // the ONE default file at the package root
  fs.copyFileSync(path.join(PKG, MORE, 'Fillable', '2027', 'ADHD-Year-Method-2027-Letter-Fillable.pdf'), path.join(PKG, 'START WITH THIS ONE - ADHD Year Method 2027 (fillable, Letter).pdf'));

  // Wallpaper editor (standalone HTML, exports 1170x2532 PNG)
  fs.writeFileSync(path.join(dir(MORE, 'Extras'), 'Lockscreen-Wallpaper-Editor.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lock-screen wallpaper editor</title>
<style>@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
body{margin:0;font:15px Inter,system-ui,sans-serif;background:#FBF8F3;color:#2B2A28;display:flex;flex-wrap:wrap;gap:28px;padding:24px;justify-content:center}
form{display:flex;flex-direction:column;gap:12px;width:320px}label{font-weight:600;font-size:13px;display:flex;flex-direction:column;gap:4px}
input{font:inherit;padding:9px 10px;border:1px solid #D9D3C8;border-radius:8px;background:#fff}button{font:600 15px Inter,system-ui;background:#C8643B;color:#fff;border:0;border-radius:10px;padding:12px;cursor:pointer}
canvas{width:300px;height:649px;border-radius:26px;box-shadow:0 2px 12px #0003}h1{font:600 24px Fraunces,serif;margin:0}p{margin:0;color:#6F6A61;font-size:13px}</style></head><body>
<form id="f"><h1>Lock-screen wallpaper</h1><p>Type, check the preview, download. Update it only when your goal changes.</p>
<label>Word (optional)<input name="word" value="STEADY" maxlength="14"></label>
<label>Current focus<input name="focus" value="Finish the first draft." maxlength="70"></label>
<label>One cue: when I … I do …<input name="cue" value="When I sit at my desk: write one paragraph before opening social media." maxlength="100"></label>
<label>Closing line<input name="close" value="" maxlength="40"></label>
<label style="flex-direction:row;align-items:center;gap:8px;font-weight:500"><input type="checkbox" name="discreet" style="width:18px;height:18px"> Discreet: show only the word and closing line</label>
<button type="button" id="dl">Download PNG (1170 × 2532)</button></form><canvas id="c" width="1170" height="2532"></canvas>
<script>
const c=document.getElementById('c'),x=c.getContext('2d'),f=document.getElementById('f');
const W=1170,CX=585,SAFE_TOP=500,SAFE_BOTTOM=2182;
function lines(t,maxW){const out=[];let cur='';const push=()=>{if(cur){out.push(cur.trim());cur='';}};
 for(const w of t.split(' ').filter(Boolean)){let word=w;
  while(x.measureText(word).width>maxW){let k=word.length;while(k>1&&x.measureText(word.slice(0,k)).width>maxW)k--;push();out.push(word.slice(0,k));word=word.slice(k);}
  const n=cur?cur+' '+word:word;if(x.measureText(n).width>maxW&&cur){push();cur=word;}else cur=n;}
 push();return out;}
function fit(t,fam,weight,sizes,maxW,maxLines){let L=[],sz=sizes[sizes.length-1];
 for(const s of sizes){x.font=weight+' '+s+'px '+fam;L=lines(t,maxW);sz=s;if(L.length<=maxLines)break;}
 if(L.length>maxLines){L=L.slice(0,maxLines);let last=L[maxLines-1];while(last.length>1&&x.measureText(last+'…').width>maxW)last=last.slice(0,-1);L[maxLines-1]=last+'…';}
 return {L,sz};}
function oneLine(t,fam,weight,max,min,maxW){let sz=max;x.font=weight+' '+sz+'px '+fam;while(sz>min&&x.measureText(t).width>maxW){sz-=4;x.font=weight+' '+sz+'px '+fam;}
 let s=t;while(s.length>1&&x.measureText(s).width>maxW)s=s.slice(0,-1);return {t:s===t?t:s+'…',sz};}
function draw(){const v=Object.fromEntries(new FormData(f));const dis=!!v.discreet;x.fillStyle='#2B2A28';x.fillRect(0,0,W,2532);x.textAlign='center';x.textBaseline='alphabetic';
 const word=(v.word||'').trim().toUpperCase();if(word){const o=oneLine(word,'Fraunces','400',190,70,980);x.fillStyle='#F3C9A8';x.font='400 '+o.sz+'px Fraunces';x.fillText(o.t,CX,dis?1300:900);}
 let y=1100;
 if(!dis)[['CURRENT FOCUS',v.focus,'500',[64,56,50,44,40],'#FBF8F3',900,2],['ONE CUE',v.cue,'italic 400',[44,40,36,32,28],'#e9e3d8',880,3]].forEach(([k,t,wt,sizes,col,mw,ml])=>{t=(t||'').trim();if(!t)return;
  x.fillStyle='#F3C9A8';x.font='600 30px Inter, sans-serif';x.fillText(k,CX,y);
  const r=fit(t,'Fraunces',wt,sizes,mw,ml);x.fillStyle=col;x.font=wt+' '+r.sz+'px Fraunces';
  let yy=y+80;r.L.forEach(l=>{x.fillText(l,CX,yy);yy+=Math.round(r.sz*1.25);});y=yy+60;});
 const cl=(v.close||'').trim().toUpperCase();if(cl){const o=oneLine(cl,'Inter, sans-serif','600',28,18,900);x.fillStyle='#8d867a';x.font='600 '+o.sz+'px Inter, sans-serif';x.fillText(o.t,CX,2120);}}
document.fonts.load('400 190px Fraunces').then(draw);f.addEventListener('input',draw);
document.getElementById('dl').onclick=()=>{const a=document.createElement('a');a.download='my-lockscreen.png';a.href=c.toDataURL('image/png');a.click();};
</script></body></html>`);


  // Calendar files. Weekly check (top level): one recurring event; season starts (Extras): 4 all-day events.
  const ev = (uid, d, sum, rrule, desc, timed) => `BEGIN:VEVENT\nUID:${uid}@adhd-year-method\nDTSTAMP:20261205T000000Z\n${timed ? `DTSTART:${d}T180000\nDTEND:${d}T181000` : `DTSTART;VALUE=DATE:${d}`}\n${rrule ? rrule + '\n' : ''}SUMMARY:${sum}\nDESCRIPTION:${desc}\nBEGIN:VALARM\nTRIGGER:${timed ? 'PT0S' : 'PT9H'}\nACTION:DISPLAY\nDESCRIPTION:${desc}\nEND:VALARM\nEND:VEVENT`;
  const cal = (...e) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ADHD Year Method//EN', ...e, 'END:VCALENDAR'].join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(dir(MORE, 'Extras'), 'Season-Reminders-2027.ics'), cal(
    ev('s1', '20270104', 'Season 1 starts: open the Year Method (page 9)', '', 'Season 1 starts. Open your planner to page 9 and write one main goal. Nothing else is required.'),
    ev('s2', '20270405', 'Season 2 starts: review first (page 11), then page 12', '', 'Season 2 starts. Open your planner to page 11 for the 2-minute review, then page 12 to choose this season’s goal.'),
    ev('s3', '20270705', 'Season 3 starts: half-year check (page 14), then page 15', '', 'Season 3 starts. Open your planner to page 14 for the review, then page 15 to choose this season’s goal.'),
    ev('s4', '20271004', 'Season 4 starts: review (page 17), then page 18', '', 'Season 4 starts. Open your planner to page 17 for the review, then page 18. Is there something worth finishing?')));
  fs.writeFileSync(path.join(PKG, 'Weekly-Check-2027.ics'), cal(
    ev('wk', '20270110', 'Weekly check — ADHD Year Method', 'RRULE:FREQ=WEEKLY;UNTIL=20280102T235959', 'Open your planner. Tick Moved or Paused. Write one line.', true)));

  // Standalone guides (Letter): START HERE and Reminder-Setup-Guide
  const guide = async (file, body) => {
    const gb = await chromium.launch(); const gp = await gb.newPage({ viewport: { width: 816, height: 1056 } });
    await gp.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', ':root{--h:11in;')}.page{height:auto;min-height:11in;page-break-after:auto}table{border-collapse:collapse;width:100%;font-size:10pt}td,th{text-align:left;padding:6px 10px 6px 0;border-bottom:1px solid var(--rule);vertical-align:top}th{font:600 8.5pt InT;color:var(--muted)}pre{font:9.5pt/1.5 'DejaVu Sans Mono',monospace;background:var(--tint);padding:12px;border-radius:8px}ul{padding-left:18px;display:flex;flex-direction:column;gap:6px}ol.big3{list-style:none;counter-reset:q;display:flex;flex-direction:column;gap:14px;font:600 20pt/1.2 FrT}ol.big3 li{counter-increment:q;padding-left:48px;position:relative}ol.big3 li:before{content:counter(q);position:absolute;left:0;top:2px;width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;font:600 15pt/34px InT;text-align:center}hr{border:none;border-top:1px solid var(--rule);margin:6px 0}</style></head><body>${body}</body></html>`);
    await gp.evaluate(() => document.fonts.ready);
    await gp.pdf({ path: file, format: 'Letter', printBackground: true, tagged: true, outline: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await gb.close();
  };
  await guide(path.join(PKG, 'START HERE.pdf'), `<section class="page"><header><span class="kicker">START HERE</span></header>
   <ol class="big3"><li>Open <b>START WITH THIS ONE.pdf</b> in Adobe Acrobat Reader (free on computer, iPad and phone).</li><li>Go to page 2.</li><li>Write one small thing you can do today.</li></ol>
   <p class="lead" style="font:600 18pt FrT">That’s it. You’ve started.</p>
   <p class="lead"><b>Come back next week:</b> open <b>Weekly-Check-2027.ics</b> to add a weekly reminder, or use the calendar button on page 2.</p>
   <h3>Keep your plan saved</h3>
   <ul><li>Type, then save (Ctrl+S or Cmd+S, or Save in the app).</li>
   <li>Keep one working copy where you’ll see it: pin it, or put it on your desktop or home screen.</li></ul>
   <hr><h3>Only if you need it</h3>
   <table><tr><th>I want to…</th><th>Open (inside “${MORE}”)</th></tr>
   <tr><td>Use A4 paper</td><td>Fillable or Print-and-Annotate, file name says <b>A4</b></td></tr>
   <tr><td>Start in any month, or reuse next year</td><td>The <b>Undated</b> folder. Season 1 starts the day you begin.</td></tr>
   <tr><td>Print it at home</td><td><b>Print-and-Annotate, InkSaver</b> (recommended: saves ink)</td></tr>
   <tr><td>Print only some pages</td><td>Pages 2, 3 and the 3 pages for your current season are enough to start.</td></tr>
   <tr><td>Write with a stylus (GoodNotes, Notability…)</td><td><b>Print-and-Annotate</b></td></tr></table>
   <h3>Optional extras (${MORE} › Extras)</h3>
   <ul><li><b>Lockscreen-Wallpaper-Editor.html</b>: type your focus, download a lock-screen image.</li>
   <li><b>Season-Reminders-2027.ics</b>: four calendar alerts, one at the start of each season.</li>
   <li><b>Reminder-Setup-Guide.pdf</b>: set your own alerts.</li></ul>
   <h3>Honest notes</h3>
   <p class="note">Informed by published research, not clinically tested. Not medical advice, diagnosis or treatment. Keep what helps and skip what doesn’t. © 2026 · For personal use only.</p></section>`);
  await guide(path.join(dir(MORE, 'Extras'), 'Reminder-Setup-Guide.pdf'), `<section class="page"><header><span class="kicker">EXTRAS</span></header><h1>Set your own reminders</h1>
   <p class="lead">The plan only works if you come back to it. A weekly alert is the one that matters most. The four season alerts are a bonus.</p>
   <h3>1. Weekly check (recommended)</h3>
   <pre>Title:  Weekly check: open the planner
Note:   Tick Moved or Paused. Write one line.
Repeat: weekly, on a day and time that already has a routine</pre>
   <h3>2. Four season alerts (optional)</h3>
   <p class="note">Write each season’s start date on its goal page (pages 9, 12, 15, 18). Seasons are 13 weeks (91 days) apart. Example: if Season 1 starts on 6 Sept, the next ones start on 6 Dec, 7 Mar and 6 Jun.</p>
   <pre>Title:  Season starts: do the review, then choose the goal
Repeat: every 13 weeks (or add each date by hand)
Alert:  morning of the day</pre>
   <h3>Where to set them</h3>
   <table><tr><th>App</th><th>How</th></tr>
   <tr><td>Google Calendar</td><td>Create event → set the date → “Does not repeat” menu → <b>Custom…</b> → repeat every <b>1 week</b> (or every <b>13 weeks</b>) → add a notification.</td></tr>
   <tr><td>Apple Calendar / Reminders</td><td>New event or reminder → Repeat → <b>Custom</b> → Frequency <b>Weekly</b>, every <b>1</b> (or <b>13</b>) weeks → set an alert.</td></tr>
   <tr><td>Android clock or reminders</td><td>New reminder → set the date and time → Repeat → <b>Custom</b> → every week (or every 13 weeks).</td></tr>
   <tr><td>The 2027 edition</td><td>Open <b>Weekly-Check-2027.ics</b> (top folder) and <b>Season-Reminders-2027.ics</b> (Extras), or use “Import” in your calendar.</td></tr></table>
   <h3>If you miss an alert</h3>
   <p class="note">Nothing breaks. Open page 21, do the smallest useful thing, and carry on from this week.</p></section>`);
  console.log('done');
})();
