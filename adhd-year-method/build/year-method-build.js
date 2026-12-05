// The ADHD Year Method V6: 24-page annual system. ONE template, two flags: edition = digital (F) | print, dated = true | false.
// Digital and print are separate products with their own copy, page map (22-24) and folder.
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
const GCAL = 'https://calendar.google.com/calendar/render?action=TEMPLATE&amp;text=Weekly%20check%20%E2%80%94%20ADHD%20Year%20Method&amp;details=Open%20your%20planner.%20Tick%20Tried%20or%20Paused.%20Write%20one%20line.&amp;recur=RRULE:FREQ%3DWEEKLY';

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
const pg = (n, label) => F ? `<a href="#p${n}">${label || 'page ' + n}</a>` : (label || 'page ' + n);
const pgs = (arr) => arr.map(n => pg(n, n)).join(' · ');
// page map (generated references: change here, every reference follows)
const PGD = { home: 2, year: 3, look: 4, dir: 5, seasons: 6, later: 7, example: 8, goal: [9, 12, 15, 18], rec: [10, 13, 16, 19], rev: [11, 14, 17, 20], back: 21, remind: 22, wall: 23, src: 24, cards: 0 };
const PGP = { home: 2, year: 3, look: 4, dir: 5, seasons: 6, later: 7, example: 8, goal: [9, 12, 15, 18], rec: [10, 13, 16, 19], rev: [11, 14, 17, 20], back: 21, remind: 0, wall: 0, src: 23, cards: 24 };
let PG = PGD;
const SEASONS = [1, 2, 3, 4];
const nav = (active, tgt) => F ? `<span class="yb">${SEASONS.map(n => `<a href="#p${tgt[n - 1]}" class="${active === n ? 'on' : ''}">S${n}</a>`).join('')}<a href="#p20" class="${active === 'Y' ? 'on' : ''}">Year</a></span>` : `<span class="yb plain">${active === 'Y' ? 'Year review' : 'Season ' + active + ' of 4'}</span>`;
const FOOT = (n) => F ? `<div class="pf"><a href="#p2">Home</a><a href="#p3">Year map</a><a href="#p21">Back after a break</a></div>` : n === 24 ? '' : `<div class="pf plain">Home, page 2 · Year map, page 3 · Back after a break, page 21</div>`;
const page = (n, kicker, title, body, note = '', nv = '', type = '') => `<section class="page ${type}" id="p${n}"><header><span class="kicker">${kicker}</span>${nv}<span class="pn">${n} / ${N}</span></header>
<h1>${title}</h1><div class="body">${body}</div>${note}${FOOT(n)}</section>`;
const why = (t) => `<div class="why"><b>Why we designed it this way</b> ${t}</div>`;
const AREAS = ['Money', 'Health', 'Work', 'Home', 'Relationships', 'Rest', 'Something else'];

// 2027 calendar model: 4 seasons of 13 weeks from Mon 4 Jan 2027 (364 days, ends Sun 2 Jan 2028). 1-3 Jan are setup days.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const D0 = Date.UTC(2027, 0, 4), DAY = 864e5;
const dd = (ms) => { const d = new Date(ms); return { m: MON[d.getUTCMonth()], d: d.getUTCDate(), y: d.getUTCFullYear() }; };
const wk = (n, i) => { const a = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY), b = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY + 6 * DAY); return a.m === b.m ? `${a.d} to ${b.d} ${a.m}` : `${a.d} ${a.m} to ${b.d} ${b.m}`; };
const range = (n) => { const a = dd(D0 + (n - 1) * 91 * DAY), b = dd(D0 + (n * 91 - 1) * DAY); return n === 4 ? `${a.d} ${a.m} 2027 to ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} to ${b.d} ${b.m}`; };

// Edition-specific helpers (F = digital edition, !F = print edition)
const SM = () => DATED ? ['Jan–Apr', 'Apr–Jul', 'Jul–Oct', 'Oct–Jan'] : [1, 2, 3, 4].map(n => `Season ${n}`);
const seas = (n) => `Season ${n}${DATED ? ' · ' + range(n) : ''}`;
const icsText = () => DATED ? `Apple Calendar or Outlook: use <b>${ICS_URL ? `<a href="${ICS_URL}">Weekly-Check-2027.ics</a>` : 'Weekly-Check-2027.ics'}</b>. See page ${PG.remind} for help.` : `Apple Calendar or Outlook: add a weekly repeating event. See page ${PG.remind} for help.`;
const gbtn = () => `<div class="btns"><a class="btn" href="${GCAL}">Add a weekly reminder in Google Calendar</a></div>`;

function makePages(Y) {
  const P = [];
  const pL = F ? 'Fillable PDF' : 'Print at home';
  // 1 Cover
  P.push(`<section class="page cover" id="p1"><div class="kicker">FOR ADULTS WITH ADHD${Y.yr}</div>
  <div class="mid"><h1>The ADHD<br>Year Method</h1><p class="tag">Start with one small step.<br>Come back whenever you need to.</p>
  <p class="sub">A flexible yearly planner for adults with ADHD, with room for changing plans and weeks that don’t go as expected.</p>
  ${F ? '<a class="startbtn" href="#p2">Start here</a>' : '<p class="startp">Start on page 2.</p>'}</div>
  <div class="foot"><span>${N} pages</span><span>${pL}</span><span>Informed by published research</span></div></section>`);

  // 2 Home
  const dest = F
    ? [['Check this week', SM().map((l, i) => pg(PG.rec[i], `${l} p. ${PG.rec[i]}`)).join('')], ['Choose a goal', SM().map((l, i) => pg(PG.goal[i], `${l} p. ${PG.goal[i]}`)).join('')], ['Plan the year', pg(4, 'Page 4')], ['Back after a break', pg(21, 'Page 21')]]
    : [['Check this week', 'Year map, page 3.'], ['Choose a goal', 'Find your season on page 3.'], ['Plan the year', 'Pages 4 to 7.'], ['Back after a break', 'Page 21.']];
  P.push(page(2, 'HOME', 'One thing for today', `
  <p class="lead">Write one small thing you could do today.</p>
  <div class="ask acc"><div class="lbl accl">My next step</div>${fl({ cls: 'acc', n: 'next_action', tu: 'My next step', fs: 12, h: 38 })}
   <p class="small">If it feels too big, make it smaller. For example, open the file you need or put your shoes by the door.</p></div>
  <p>Try that step when you can. ${F ? 'Save your changes. Replace this answer whenever your next step changes.' : 'Use pencil or a sticky note here so you can change your answer tomorrow.'}</p>
  <div class="box"><h2 class="lbl">Come back next week</h2>
   ${F ? `<p>Set one weekly reminder. When it appears, open your saved planner and note what happened that week.</p>${gbtn()}<p class="small">${icsText()}</p>`
       : `<p>Keep this planner somewhere you already look. Pick a moment you can use each week, such as after Sunday breakfast.</p>${fld('Where I’ll keep it / when I’ll check it', '', 'keep_where', 1)}<p class="small">Use a bookmark or sticky tab to mark your current week.</p>`}</div>
  <h3>Find what you need</h3>
  <div class="dest">${dest.map(d => `<div><b>${d[0]}</b><span class="mp">${d[1]}</span></div>`).join('')}</div>`, '', '', 'start'));

  // 3 Year map
  P.push(page(3, 'YEAR MAP', 'Your year at a glance', `
  <p class="lead ls">${F ? 'The goal and smallest step you enter on each goal page also appear here. Choose the dates you’re in.' : 'Find the dates you’re in. The three page numbers take you to your goal, weekly record and review. You don’t need to copy your goal here.'}</p>
  <div class="smap">${SEASONS.map(n => `<div class="sm"><span class="sn2">${n}</span><div class="smd"><b>Season ${n}</b><span>${DATED ? range(n) : ''}</span></div>
   ${F ? `<div class="f"><div class="lbl">My goal</div>${fl({ n: `s${n}_goal1_name`, tu: `Season ${n} main goal` })}</div><div class="f"><div class="lbl">My smallest step</div>${fl({ n: `s${n}_smallest`, tu: `Season ${n} smallest step` })}</div>` : ''}
   <div class="smgo">${pg(PG.goal[n - 1], `Goal, p. ${PG.goal[n - 1]}`)}<span>·</span>${pg(PG.rec[n - 1], `Weekly record, p. ${PG.rec[n - 1]}`)}<span>·</span>${pg(PG.rev[n - 1], `Review, p. ${PG.rev[n - 1]}`)}</div></div>`).join('')}</div>
  <p class="small">${DATED ? '1 to 3 January are setup days. The four seasons run Monday to Sunday, 13 weeks each. Use the last week of each season to review, rest or keep going. The final season ends on 2 January 2028.' : 'The four seasons are 13 weeks each. Use the last week of each season to review, rest or keep going.'}</p>`, '', '', 'glance'));

  // 4 Look back
  P.push(page(4, 'YEAR · LOOK BACK · OPTIONAL', 'What helped last year?', `
  <p class="lead ls">You can answer one question or skip this page. A few words are enough.</p>
  <p class="small">Want an example? See ${pg(8, 'page 8')}.</p>
  ${area('Something that made things easier', 'A person, a place, music, a deadline or a time of day.', 2, 'acc', 'back_helped')}
  ${area('Something that went well', '', 2, '', 'back_did')}
  ${area('Something I handled', '', 2, '', 'back_hard')}
  ${area('Something that surprised me', '', 2, '', 'back_more')}
  ${area('Something I’d like to make easier this year', '', 2, '', 'back_less')}`));

  // 5 Direction
  P.push(page(5, 'YEAR · DIRECTION', 'What would make this year better?', `
  <p class="lead ls">If you’re not sure where to start, choose one area. You can change your mind later.</p>
  ${opts(AREAS, 'dir_area', 'Area for this year')}
  ${area('What matters to me this year?', '', 3, '', 'dir_matters')}
  ${area('What would I like to change?', '', 3, '', 'dir_change')}
  ${area('What can wait for now?', '', 3, '', 'dir_not')}`,
  `<p class="small">You can write “I don’t know yet” and come back to this page another time.</p>`));

  // 6 Season ideas
  P.push(page(6, 'YEAR · SEASON IDEAS · OPTIONAL', 'Ideas for the year', `
  ${area('One year from now, I’d be glad if…', '', 2, '', 'year_glad')}
  <p class="lead ls">Plan only the season you’re in. These are ideas, not commitments. Leave future seasons blank if you prefer.</p>
  ${SEASONS.map(n => area(seas(n), '', 2, 'quiet', `s${n}_focus`)).join('')}`));

  // 7 Ideas and obligations
  P.push(page(7, 'YEAR · IDEAS AND OBLIGATIONS', 'What matters, and what can wait?', `
  <p class="lead ls">Choose one main goal to work on. Your usual responsibilities still matter.</p>
  <div class="box"><h2 class="lbl">Ideas for later</h2><p class="small">Write an idea here if you don’t want to lose it. You can come back to it at the next season review.</p>
   <div class="ctab"><div class="ch two"><span>Idea</span><span>Look again in (if useful)</span></div>${Array.from({ length: 6 }, (_, i) => `<div class="cr two">${fl({ n: `idea_${i + 1}`, tu: `Idea ${i + 1}` })}${fl({ n: `idea_${i + 1}_when`, tu: `Idea ${i + 1}: look again in` })}</div>`).join('')}</div></div>
  <div class="box"><h2 class="lbl">Things I need to take care of</h2>
   <div class="ctab"><div class="ch"><span>What</span><span>Due date</span><span>First step</span></div>${Array.from({ length: 5 }, (_, i) => `<div class="cr">${fl({ n: `due_${i + 1}_what`, tu: `Thing ${i + 1}: what` })}${fl({ n: `due_${i + 1}_when`, tu: `Thing ${i + 1}: due date` })}${fl({ n: `due_${i + 1}_step`, tu: `Thing ${i + 1}: first step` })}</div>`).join('')}</div>
   <p class="small">${F ? 'Keep time-sensitive commitments in the calendar you already use. Add an alert if you need one.' : 'Put important due dates in the diary or calendar you already check. Keep this list short.'}</p></div>
  <p class="small">If you miss a deadline, check what still needs to be done. You don’t need to fill in missed planner entries.</p>`));

  // 8 Worked example
  const ex = (title, rows) => `<div class="box ex"><div class="lbl">${title}</div><div class="kv">${rows.map(r => `<b>${r[0]}</b><span>${r[1]}</span>`).join('')}</div></div>`;
  P.push(page(8, 'WORKED EXAMPLE', 'A simple plan, filled in', `
  <p class="lead ls">Sam wants to publish a portfolio so they can apply for work. This is one way to use the pages.</p>
  ${ex('Year direction', [['What matters', 'Steady income.'], ['What I want to change', 'Finish more of the projects I start.'], ['What can wait', 'New side projects.']])}
  ${ex('Season goal', [['My goal', 'Publish my portfolio.'], ['I’ll know it’s done when', 'Three projects are online.'], ['What I’ll usually do', 'Work for 20 minutes after lunch.'], ['My smallest step', 'Choose one project image.'], ['What will remind me', 'When I finish lunch, open the portfolio folder.'], ['A small reward', 'Listen to a favourite song after the work session.']])}
  <div class="box ex"><div class="lbl">Weekly record</div>
   <div class="etab"><div class="eh"><span>Week</span><span>Status</span><span>What happened</span><span>Idea for next time</span></div>
   ${[['4 to 10 Jan', 'Tried', 'Chose images for project 1.', 'Write the caption.'], ['11 to 17 Jan', 'Tried', 'Published project 1.', 'Start project 2.'], ['18 to 24 Jan', 'Paused', '', ''], ['25 to 31 Jan', 'Tried', 'Chose images for project 2.', 'Finish its layout.']].map(r => `<div class="er"><span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('')}</div>
   <p class="hw hs">Sam paused in week 3 and picked up again in week 4.</p></div>
  ${ex('Season review', [['What I did, finished or learned', 'All three projects were online by week 11.'], ['Decision', 'Finished.'], ['Next season’s goal', 'Send the portfolio to five studios.']])}
  ${ex('Finished goal record', [['Publish my portfolio', 'Weeks 1 to 11 · Three projects online.']])}
  <p class="small">Your answers can be much shorter than these.</p>`));

  // season pages
  const goals = (n, p) => page(p, `SEASON ${n} · GOAL`, `<span class="big">${n}</span> Season ${n}: my goal`, `
   <div class="g2 head">${DATED ? `<div class="f"><div class="lbl">Season ${n}</div><div class="static">${range(n)}</div></div>` : fld(`Season ${n} starts`, '', `s${n}_start`)}${F ? fld('Idea from my year plan', '', `s${n}_focus`, 2, 'quiet') : '<p class="small">If you already wrote an idea for this season on page 6, you can use it.</p>'}</div>
   <p class="lead ls">${n === 4 ? '<b>Is there something you’d like to finish before choosing a new goal?</b> ' : ''}${n === 1 ? 'Choose one goal you want to work on. Your other responsibilities still count.' : 'Keeping the same goal? You can use your earlier plan and change only what needs changing.'}</p>
   <div class="gc">${fld('My main goal', '', `s${n}_goal1_name`, 1, 'acc')}
    ${fld('I’ll know it’s done when…', 'For example, three projects are online.', `s${n}_success`, 2)}
    ${fld('What I’ll usually do', 'For example, work for 20 minutes after lunch.', `s${n}_regular`, 2)}
    ${fld('My smallest step', 'For example, choose one image.', `s${n}_smallest`, 1)}
    ${fld('What will remind me', 'For example, when I finish lunch, I’ll open the project folder.', `s${n}_cue`, 2)}
    <p class="small">${F ? `For help setting reminders, see ${pg(PG.remind, 'page ' + PG.remind)}.` : `If a note would help, make a reminder card on page ${PG.cards}.`}</p>
    ${fld('A small reward, if it helps', 'For example, a favourite song after the work session.', `s${n}_reward`)}</div>
   <div class="box log"><h2 class="lbl">Goals I finished or changed</h2><p class="small">Before replacing a goal, keep a short note of what happened. Approximate dates are fine.</p>
    <div class="lg lh"><span>Goal</span><span>Weeks</span><span>What happened</span></div>
    ${[1, 2, 3, 4].map(r => `<div class="lg">${fl({ n: `s${n}_log${r}_goal`, tu: `Goals finished or changed ${r}: goal` })}${fl({ n: `s${n}_log${r}_weeks`, tu: `Goals finished or changed ${r}: weeks, e.g. 1 to 11` })}${fl({ n: `s${n}_log${r}_outcome`, tu: `Goals finished or changed ${r}: what happened` })}</div>`).join('')}
    <p class="small">${F ? 'If you need more room, keep an extra note with your planner.' : 'If you need more room, use the margin or a separate note.'}</p></div>`, '', nav(n, PG.goal), 'plan');

  const tracker = (n, p) => page(p, `SEASON ${n} · WEEKLY RECORD`, `<span class="big">${n}</span> Season ${n}: weekly record`, `
   <p class="lead ls"><b>Missed weeks stay blank. No catch-up.</b></p>
   <p class="ts">Find this week. Mark Tried if you did something toward your goal, even if it didn’t work out. Mark Paused if you set the goal aside. You can leave both blank.</p>
   <p class="ts">Write a few words about what happened. The last column is only for an idea you want to keep. Your next action belongs on page 2.</p>
   <div class="trk"><div class="tr th"><span>Week</span><span>Dates</span><span>Tried</span><span>Paused</span><span class="l">What happened</span><span class="l">Idea for next time <em>(optional)</em></span></div>
   ${Array.from({ length: 13 }, (_, i) => { const p2 = String(i + 1).padStart(2, '0'), pre = `s${n}_w${p2}`; return `<div class="tr"><span>${i + 1}</span><span class="dt">${DATED ? wk(n, i) : fl({ cls: 'g', n: `${pre}_date`, tu: `Season ${n} week ${i + 1}: dates` })}</span><span>${rd(`${pre}_status`, 'tried', `Season ${n} week ${i + 1}: tried`)}</span><span>${rd(`${pre}_status`, 'paused', `Season ${n} week ${i + 1}: paused`)}</span><div class="tc">${fl({ cls: 'g m', n: `${pre}_what`, tu: `Season ${n} week ${i + 1}: what happened`, h: 38 })}</div><div class="tc">${fl({ cls: 'g m', n: `${pre}_next`, tu: `Season ${n} week ${i + 1}: idea for next time`, h: 38 })}</div></div>`; }).join('')}</div>
   <p class="small">Week 13: rest, review or keep going. Review on ${pg(PG.rev[n - 1], 'page ' + PG.rev[n - 1])}. ${n === 4 ? 'Busy weeks? Use the smallest step from your goal page. ' : ''}Back after a break? ${pg(21, 'Page 21')}.</p>`, '', nav(n, PG.rec), 'track');

  const review = (n, p, extra) => page(p, `SEASON ${n} · REVIEW`, `<span class="big">${n}</span> Before the next season`, `
   <p class="lead ls">A short answer to the first question is enough.</p>
   <div class="box acc rv"><h2 class="lbl">What did I do, finish or learn this season?</h2>${fl({ n: `s${n}_r_moved`, tu: `Season ${n}: what I did, finished or learned`, lines: 2 })}
    <div class="drow"><span class="lbl">Choose one, if useful:</span>${opts(['Finished', 'Keep going', 'Make it smaller', 'Try another way', 'Let it go'], `s${n}_outcome`, `Season ${n} goal outcome`)}</div></div>
   <div class="grid g2">${area('What helped?', '', 3, '', `s${n}_r_worked`)}${area('What changed, or got in the way?', '', 3, '', `s${n}_r_changed`)}</div>
   ${extra}`,
   `<p class="small">${F ? `Your first answer also appears in your year record.` : `Keep this review as a record. You don’t need to copy it to the year review.`}</p><p class="small">${F ? pg(PG.goal[n], 'Choose or keep your next goal') + '.' : `Choose or keep your next goal on page ${PG.goal[n]}.`}</p>`, nav(n, PG.rev), 'review');
  P.push(goals(1, 9), tracker(1, 10), review(1, 11, `<div class="box"><h2 class="lbl">Does my yearly direction still fit?</h2>${opts(['Yes', 'I want to change it'], 's1_direction_fit', 'Direction still fits')}<p class="small">If you never chose a direction, skip this question.</p></div>`));
  P.push(goals(2, 12), tracker(2, 13), review(2, 14, `<div class="box"><h2 class="lbl">What would make the next few months better?</h2><div class="lines" style="height:60px"${dn('s2_halfyear', 'What would make the next few months better?')}></div>${opts(['Keep my direction', 'Adjust it', 'Start fresh'], 's2_direction_fit', 'Direction for the second half')}</div>`));
  P.push(goals(3, 15), tracker(3, 16), review(3, 17, `<div class="box"><div class="lbl">One thing I could finish before the year ends <em>You can choose something you already started.</em></div>${fl({ n: 's3_yearend_outcome', tu: 'One thing I could finish before the year ends' })}</div>`));
  P.push(goals(4, 18), tracker(4, 19));

  // 20 Season 4 review + annual review
  P.push(page(20, 'SEASON 4 · REVIEW · THE YEAR', 'What I did this year', `
  <div class="box acc rv"><h2 class="lbl">Season 4 review</h2>${fld('What did I do, finish or learn this season?', '', 's4_r_moved', 2)}
   <div class="drow"><span class="lbl">Choose one, if useful:</span>${opts(['Finished', 'Keep going', 'Make it smaller', 'Try another way', 'Let it go'], 's4_outcome', 'Season 4 goal outcome')}</div></div>
  <div class="box"><h2 class="lbl">Highlights from the year</h2>
   <p class="small">${F ? 'Your first answer from each season review also appears here. You don’t need to enter it twice.' : 'Look back at the season reviews if you want to. Add only a few words you’d like to remember. You can leave this section blank.'}</p>
   <div class="yrec">${SEASONS.map(n => `<div class="yr"><span class="sn">${n}</span><div class="f grow"><div class="lbl">${seas(n)}</div>${fl({ n: F ? `s${n}_r_moved` : `hl_s${n}`, tu: `Season ${n}: highlight` })}</div></div>`).join('')}</div></div>
  <h3>A few things I want to remember</h3>
  <div class="grid g2">${area('A first step I took', '', 2, '', 'yr_first')}${area('A result I’m glad of', '', 2, '', 'yr_result')}</div>
  <div class="grid g2">${area('A time I started again', '', 2, '', 'yr_back')}${area('Something that helped me work', '', 2, '', 'yr_learned')}</div>
  ${area('Where I’d like to start next year', '', 2, '', 'next_year')}`,
  `<p class="small">When you’re ready for a new year, keep what worked and bring forward any ideas you still want to use.</p>`, nav('Y', PG.rev), 'review'));

  // 21 Back after a break
  P.push(page(21, 'ANY TIME', 'Back after a break?', `
  <p class="lead">Leave the missed weeks alone. Check what needs attention today.</p>
  <div class="restart">
   <div><span class="num sage">1</span><div class="f grow"><div class="lbl">One thing I need to take care of</div>${fl({ n: 'restart_attention', tu: 'One thing I need to take care of' })}</div></div>
   <div class="accsage"><span class="num sage">2</span><div class="f grow"><div class="lbl">My smallest useful step</div>${fl({ n: 'restart_smallest', tu: 'My smallest useful step', cls: 'acc' })}</div></div></div>
  <p class="small">${F ? 'Try that step first. You can replace these answers the next time you return.' : 'Try that step first. Use a sticky note or pencil if you want to write an answer. You can also do this without writing.'}</p>
  <div class="log"><div class="lbl">Times I came back <em>optional</em></div><div class="ticks">${Array.from({ length: 12 }, (_, i) => cb(`restart_log_${String(i + 1).padStart(2, '0')}`, `Time I came back ${i + 1}`)).join('')}</div></div>
  <h3>When you’re ready</h3>
  <p class="lead ls">${F ? 'Open this week’s record:' : 'Find your dates on page 3, then turn to the weekly record. Start with this week.'}</p>
  ${F ? `<div class="yb big">${SM().map((l, i) => pg(PG.rec[i], `${l} p. ${PG.rec[i]}`)).join('')}</div>` : ''}
  <p class="lead ls">If something was due while you were away, check what still needs to be done.</p>
  <p class="lead ls">If your goal feels too big, make it smaller. If it no longer matters, choose something else.</p>
  <div class="grid g2">${area('Something that helps me get started again', 'optional', 2, '', 'kind_words')}${area('Someone I can ask for support', 'optional', 2, '', 'tell_someone')}</div>`, '', '', 'restartpage'));

  // 22 digital: reminders / print: physical cue
  if (F) {
    P.push(page(22, 'REMINDERS', 'A reminder for next week', `
    <p class="lead">A weekly reminder can help you remember to open the planner. You only need one to begin.</p>
    <h3>Weekly reminder</h3>
    ${gbtn()}
    <p>Choose the day and time that suits you, and check that the event repeats weekly before saving.</p>
    <p>${DATED ? 'If you use Apple Calendar or Outlook, open <b>Weekly-Check-2027.ics</b> from your downloaded files. Check the time and repeat settings before saving it.' : 'If you use Apple Calendar or Outlook, add a weekly repeating event. Check the time and repeat settings before saving it.'}</p>
    <p>When the reminder appears, open your saved planner. Find this week’s record and write a few words about what happened.</p>
    <p>Missed a reminder? Use the next one. No extra work is required.</p>
    <h3>Season reminders</h3>
    <p>${DATED ? 'If you’d like a prompt at the beginning of each season, import <b>Season-Reminders-2027.ics</b>. Open the year map when an alert appears.' : 'If you’d like a prompt at the beginning of each season, add an alert on each season’s start date. Open the year map when an alert appears.'}</p>
    <p>Keep one saved copy of your planner somewhere easy to find.</p>`));
    P.push(page(23, 'PHONE · OPTIONAL', 'Keep your goal in sight', `
    <p class="lead ls">If you would like a reminder on your phone, make a lock-screen image with your goal and one cue. You can skip this and use the planner on its own.</p>
    <div class="two"><div>
     <ol class="steps"><li>On a computer, open <b>Lockscreen-Wallpaper-Editor.html</b> in Chrome.</li><li>Enter your current focus and one reminder. Choose Discreet if you prefer a single word on your lock screen.</li><li>Download the image and send it to your phone. Set it as your lock screen in your phone’s settings.</li></ol>
     <p class="note">Update the image if your goal or reminder changes.</p></div>
     <div class="phone"><div class="o"><i>Current focus</i><span>Finish the first draft.</span></div><div class="o"><i>When I sit at my desk</i><span>Write one paragraph before opening social media.</span></div></div></div>`));
  } else {
    P.push(page(22, 'RETURN CUE', 'Keep your planner where you’ll see it', `
    <p class="lead">If you keep forgetting the planner, try moving it somewhere you already look, such as your desk or the table where you have breakfast.</p>
    <p class="lead">Use the place and weekly moment you chose on page 2. Change them there if they stop working.</p>
    <p class="lead">Mark your current week with a bookmark or sticky tab. Move it forward as the weeks pass.</p>
    <p class="lead">If a visible note helps, use one reminder card from page 24. You can also write the reminder on an ordinary sticky note.</p>`));
  }

  // research (digital 24 / print 23)
  const ref = (a, t, j, doi) => `<li>${a} ${t} <i>${j}</i>${doi ? ` ${F ? `<a class="doi" href="https://doi.org/${doi}">doi.org/${doi}</a>` : `<span class="doi">doi.org/${doi}</span>`}` : ''}</li>`;
  P.push(page(PG.src, 'RESEARCH AND SOURCES', 'What the research says', `
  <p class="lead ls">The ideas below are informed by published research. The planner itself has not been clinically tested.</p>
  <table class="ct"><tr><th>Idea</th><th>What the research suggests</th><th>What it does not establish</th></tr>
  <tr><td>Shorter planning periods [1]</td><td>People with ADHD may experience time differently.</td><td>That 13 weeks is the best planning period.</td></tr>
  <tr><td>A small reward soon after an action [2]</td><td>Some studies find a stronger preference for immediate rewards among people with ADHD.</td><td>That rewards make this planner more effective.</td></tr>
  <tr><td>A reminder where you need it [4–6, 9]</td><td>If-then plans helped self-control in studies of children with ADHD. Barkley’s framework also recommends support at the point of action.</td><td>That this particular approach works for all adults.</td></tr>
  <tr><td>A goal that feels doable [3]</td><td>Lower expectations of success are associated with procrastination.</td><td>That increasing confidence alone will reduce procrastination.</td></tr>
  <tr><td>Starting again without self-criticism [7]</td><td>Lower self-compassion was associated with poorer mental health in adults with ADHD.</td><td>That this workbook improves mental health.</td></tr>
  <tr><td>Revisiting goals [8]</td><td>A brain-imaging study reported differences in novelty processing in adults with ADHD.</td><td>That seasonal planning or changes in layout improve motivation.</td></tr></table>
  <div class="box"><h2 class="lbl">Our design choices</h2><p class="small">One main goal, four 13-week seasons, a week for review or rest and a short weekly record are flexible ways to organise this workbook. Research has not established these as optimal for ADHD.</p></div>
  <h3>References</h3>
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
  `<div class="small">This workbook is for personal planning. It is not medical advice, diagnosis or treatment. Several studies involved small samples or children. For ADHD care, speak with a qualified healthcare professional.<br>© 2026. For personal use only.</div>`));

  // print 24: cut-out cards
  if (!F) P.push(page(24, 'CUT-OUT REMINDER CARDS', 'A reminder where you need it', `
  <p class="lead ls">Write one reminder and put it where the action happens. You can use a sticky note instead.</p>
  <p class="small">Print this page on one side only if you want to cut the cards out.</p>
  <div class="cards">${Array.from({ length: 6 }, (_, i) => i === 0
    ? `<div class="card"><div><b>When I…</b><span class="def2">open my laptop</span></div><div><b>I’ll…</b><span class="def2">open the project folder first</span></div><div><em>Put it…</em><span class="def2">beside my laptop</span></div><span class="exl">Example</span></div>`
    : `<div class="card"><div><b>When I…</b>${fl({ n: `card${i + 1}_if`, tu: `Card ${i + 1}: when I` })}</div><div><b>I’ll…</b>${fl({ n: `card${i + 1}_then`, tu: `Card ${i + 1}: I will` })}</div><div><em>Put it…</em>${fl({ n: `card${i + 1}_where`, tu: `Card ${i + 1}: put it` })}</div></div>`).join('')}</div>`));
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
.tr{display:grid;grid-template-columns:30px 76px 54px 54px 1.6fr 1.6fr;border-top:1px solid var(--border);font:600 8.5pt InT;min-height:46px}.tr.th{border-top:none;background:var(--tint);padding:5px 0;min-height:0}.tr>span{display:flex;align-items:center;justify-content:center;color:var(--muted)}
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
.dest{display:flex;flex-direction:column;gap:8px}.dest>div{display:flex;gap:14px;align-items:center;border:1px solid var(--border);border-radius:10px;padding:8px 14px;background:var(--card);min-height:46px}.dest b{width:150px;flex:none;font:600 10.5pt InT}.dest .mp{font-size:10pt}
.kv{display:grid;grid-template-columns:170px 1fr;gap:3px 12px;font-size:10pt}.kv b{font:500 8.5pt InT;color:var(--muted);padding-top:3px}.kv span{font:italic 400 10.5pt FrT;color:#3b3935}
.ts{font-size:10pt;max-width:78ch}.quiet .lbl,.quiet.lbl{color:var(--muted);font-weight:500}.box.quiet{background:transparent}
.yb.plain{font:600 9pt InT;color:var(--muted);letter-spacing:.04em}.pf.plain{justify-content:flex-start;font:400 9pt InT;color:var(--muted);padding-top:6px;border-top:1px solid var(--rule)}.startp{font:600 18pt FrT;color:#F3C9A8}
.smgo>span{color:var(--muted)}.print .smgo{font:500 9.5pt InT}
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
const doc = (Y, h, ink, fillable) => { F = fillable; DATED = Y.dated; PG = fillable ? PGD : PGP; return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', `:root{--h:${h};`)}${ink ? INK : ''}</style></head><body class="${fillable ? 'fillable' : 'print'}">${makePages(Y).join('')}</body></html>`; };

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
    await render(Y, size, h, vw, vh, false, false, base + '-Print', dir('Print edition', MORE, ed));
    await render(Y, size, h, vw, vh, true, false, base + '-Print-InkSaver', dir('Print edition', MORE, ed));
    await render(Y, size, h, vw, vh, false, true, base + '-Digital', dir('Digital edition', MORE, ed));
  }
  await b.close();
  // the ONE default file at the package root
  const DIG = dir('Digital edition'), PRT = dir('Print edition');
  fs.copyFileSync(path.join(DIG, MORE, '2027', 'ADHD-Year-Method-2027-Letter-Digital.pdf'), path.join(DIG, 'START WITH THIS ONE - ADHD Year Method 2027 (digital, Letter).pdf'));
  fs.copyFileSync(path.join(PRT, MORE, '2027', 'ADHD-Year-Method-2027-Letter-Print.pdf'), path.join(PRT, 'START WITH THIS ONE - ADHD Year Method 2027 (print, Letter).pdf'));

  // Wallpaper editor (standalone HTML, exports 1170x2532 PNG)
  fs.writeFileSync(path.join(dir('Digital edition', MORE, 'Extras'), 'Lockscreen-Wallpaper-Editor.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lock-screen wallpaper editor</title>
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
  fs.writeFileSync(path.join(dir('Digital edition', MORE, 'Extras'), 'Season-Reminders-2027.ics'), cal(
    ev('s1', '20270104', 'Season 1 starts: open the Year Method (page 9)', '', 'Season 1 starts. Open your planner to page 9 and write one main goal. Nothing else is required.'),
    ev('s2', '20270405', 'Season 2 starts: review first (page 11), then page 12', '', 'Season 2 starts. Open your planner to page 11 for the 2-minute review, then page 12 to choose this season’s goal.'),
    ev('s3', '20270705', 'Season 3 starts: half-year check (page 14), then page 15', '', 'Season 3 starts. Open your planner to page 14 for the review, then page 15 to choose this season’s goal.'),
    ev('s4', '20271004', 'Season 4 starts: review (page 17), then page 18', '', 'Season 4 starts. Open your planner to page 17 for the review, then page 18. Is there something worth finishing?')));
  fs.writeFileSync(path.join(DIG, 'Weekly-Check-2027.ics'), cal(
    ev('wk', '20270110', 'Weekly check — ADHD Year Method', 'RRULE:FREQ=WEEKLY;UNTIL=20280102T235959', 'Open your planner. Tick Tried or Paused. Write one line.', true)));

  // Standalone guides (Letter): START HERE and Reminder-Setup-Guide
  const guide = async (file, body) => {
    const gb = await chromium.launch(); const gp = await gb.newPage({ viewport: { width: 816, height: 1056 } });
    await gp.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', ':root{--h:11in;')}.page{height:auto;min-height:11in;page-break-after:auto}table{border-collapse:collapse;width:100%;font-size:10pt}td,th{text-align:left;padding:6px 10px 6px 0;border-bottom:1px solid var(--rule);vertical-align:top}th{font:600 8.5pt InT;color:var(--muted)}pre{font:9.5pt/1.5 'DejaVu Sans Mono',monospace;background:var(--tint);padding:12px;border-radius:8px}ul{padding-left:18px;display:flex;flex-direction:column;gap:6px}ol.big3{list-style:none;counter-reset:q;display:flex;flex-direction:column;gap:14px;font:600 20pt/1.2 FrT}ol.big3 li{counter-increment:q;padding-left:48px;position:relative}ol.big3 li:before{content:counter(q);position:absolute;left:0;top:2px;width:34px;height:34px;border-radius:50%;background:var(--ink);color:#fff;font:600 15pt/34px InT;text-align:center}hr{border:none;border-top:1px solid var(--rule);margin:6px 0}</style></head><body>${body}</body></html>`);
    await gp.evaluate(() => document.fonts.ready);
    await gp.pdf({ path: file, format: 'Letter', printBackground: true, tagged: true, outline: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await gb.close();
  };
  await guide(path.join(DIG, 'START HERE - Digital.pdf'), `<section class="page"><header><span class="kicker">START HERE · DIGITAL EDITION</span></header>
   <ol class="big3"><li>Open <b>START WITH THIS ONE</b> in Adobe Acrobat Reader (free on computer, iPad and phone).</li><li>Go to page 2.</li><li>Write one small thing you could do today.</li></ol>
   <p class="lead" style="font:600 18pt FrT">That’s it. You’ve started.</p>
   <p class="lead"><b>Come back next week:</b> open <b>Weekly-Check-2027.ics</b> to add a weekly reminder, or use the calendar button on page 2.</p>
   <h3>Keep your plan saved</h3>
   <ul><li>Type, then save (Ctrl+S or Cmd+S, or Save in the app).</li><li>Keep one working copy where you’ll see it: pin it, or put it on your desktop or home screen.</li></ul>
   <hr><h3>Only if you need it</h3>
   <table><tr><th>I want to…</th><th>Open (inside “${MORE}”)</th></tr>
   <tr><td>Use A4 paper size</td><td>The file with <b>A4</b> in its name</td></tr>
   <tr><td>Start in any month, or reuse next year</td><td>The <b>Undated</b> folder</td></tr>
   <tr><td>Set up a phone lock-screen image</td><td><b>Extras › Lockscreen-Wallpaper-Editor.html</b></td></tr>
   <tr><td>Get a reminder at the start of each season</td><td><b>Extras › Season-Reminders-2027.ics</b></td></tr>
   <tr><td>Set reminders by hand</td><td><b>Extras › Reminder-Setup-Guide.pdf</b></td></tr></table>
   <h3>Honest notes</h3>
   <p class="note">Informed by published research, not clinically tested. Not medical advice, diagnosis or treatment. Keep what helps and skip what doesn’t. © 2026 · For personal use only.</p></section>`);
  await guide(path.join(dir('Print edition'), 'START HERE - Print.pdf'), `<section class="page"><header><span class="kicker">START HERE · PRINT EDITION</span></header>
   <ol class="big3"><li>Print <b>START WITH THIS ONE</b> (24 pages). Pencil is best.</li><li>Turn to page 2.</li><li>Write one small thing you could do today.</li></ol>
   <p class="lead" style="font:600 18pt FrT">That’s it. You’ve started.</p>
   <p class="lead"><b>Come back next week:</b> keep the planner somewhere you already look, and mark your current week with a bookmark or sticky tab.</p>
   <h3>Printing</h3>
   <ul><li>Letter or A4: use the file that matches your paper.</li><li>Low on ink? Use the <b>InkSaver</b> files.</li><li>Pages 2, 3 and the three pages for your current season are enough to start.</li><li>Page 24 (reminder cards): print it on one side only if you want to cut the cards out.</li></ul>
   <hr><h3>Only if you need it</h3>
   <table><tr><th>I want to…</th><th>Open (inside “${MORE}”)</th></tr>
   <tr><td>Use A4 paper size</td><td>The file with <b>A4</b> in its name</td></tr>
   <tr><td>Start in any month, or reuse next year</td><td>The <b>Undated</b> folder</td></tr>
   <tr><td>Save ink</td><td>The files with <b>InkSaver</b> in their name</td></tr></table>
   <h3>Honest notes</h3>
   <p class="note">Informed by published research, not clinically tested. Not medical advice, diagnosis or treatment. Keep what helps and skip what doesn’t. © 2026 · For personal use only.</p></section>`);
  await guide(path.join(dir('Digital edition', MORE, 'Extras'), 'Reminder-Setup-Guide.pdf'), `<section class="page"><header><span class="kicker">EXTRAS</span></header><h1>Set your own reminders</h1>
   <p class="lead">The plan only works if you come back to it. A weekly alert is the one that matters most. The four season alerts are a bonus.</p>
   <h3>1. Weekly check (recommended)</h3>
   <pre>Title:  Weekly check: open the planner
Note:   Tick Tried or Paused. Write one line.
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
   <tr><td>The 2027 edition</td><td>Open <b>Weekly-Check-2027.ics</b> (Digital edition folder) and <b>Season-Reminders-2027.ics</b> (Extras), or use “Import” in your calendar.</td></tr></table>
   <h3>If you miss an alert</h3>
   <p class="note">Nothing breaks. Open page 21, do the smallest useful thing, and carry on from this week.</p></section>`);
  console.log('done');
})();
