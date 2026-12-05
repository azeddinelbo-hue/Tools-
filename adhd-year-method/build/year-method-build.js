// The ADHD Year Method V4: 24-page annual system. Builds HTML -> PDFs (Letter/A4, 2027/Undated, ink-saver, fillable),
// the lock-screen wallpaper editor, season-reminder calendar files and the START HERE guide.
// Usage: node build/year-method-build.js   (needs playwright; pdf-lib via npm i)
// Field model: every typed line / tick in the HTML carries data-n (field name) or data-g+data-v (radio group + value)
// and data-tu (description). The same data-n on two elements becomes ONE field with two widgets (a "mirror").
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { PDFDocument, PDFName, PDFHexString, rgb } = require('pdf-lib');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const PKG = path.join(OUT, 'The ADHD Year Method');
const dir = (...a) => { const d = path.join(PKG, ...a); fs.mkdirSync(d, { recursive: true }); return d; };
const font = fs.readFileSync(path.join(__dirname, 'fonts', 'fraunces.woff2')).toString('base64');
const N = 24;
const MORE = 'More versions';

// ---------- helpers ----------
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const dn = (n, tu) => `${n ? ` data-n="${n}"` : ''}${tu ? ` data-tu="${esc(tu)}"` : ''}`;
const cb = (on, n = '', tu = '') => `<i class="cb${on ? ' on' : ''}"${dn(n, tu)}></i>`;
const rd = (g, v, tu) => `<i class="cb" data-g="${g}" data-v="${v}" data-tu="${esc(tu)}"></i>`;
const fl = (cls = '', n = '', tu = '') => `<div class="fl ${cls}"${dn(n, tu)}></div>`;
const fld = (label, hint, cls = '', n = '') => `<div class="f"><div class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</div>${fl(cls, n, label)}</div>`;
const area = (label, hint, min = 2, cls = '', n = '') => `<div class="box ${cls}"><div class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</div><div class="lines" style="min-height:${min * 30}px"${dn(n, label)}></div></div>`;
// radio group (mutually exclusive) and chips (tick any)
const opts = (a, g, tu) => `<div class="opts">${a.map(t => `<span>${rd(g, slug(t), `${tu}: ${t}`)}${t}</span>`).join('')}</div>`;
const chips = (a, g, tu) => `<div class="opts chips">${a.map(t => `<span>${cb(0, `${g}_${slug(t)}`, `${tu}: ${t}`)}${t}</span>`).join('')}</div>`;
const SEASONS = [[1, 'p9'], [2, 'p12'], [3, 'p15'], [4, 'p18']];
const nav = (active) => `<span class="yb">${SEASONS.map(([n, id]) => `<a href="#${id}" class="${active === n ? 'on' : ''}">S${n}</a>`).join('')}<a href="#p20" class="${active === 'Y' ? 'on' : ''}">Year</a></span>`;
const page = (n, kicker, title, body, note = '', nv = '', type = '') => `<section class="page ${type}" id="p${n}"><header><span class="kicker">${kicker}</span>${nv}<span class="pn">${n} / ${N}</span></header>
<h1>${title}</h1><div class="body">${body}</div>${note}<div class="pf"><a href="#p2">Start</a> · <a href="#p3">Right now</a> · <a href="#p21">Returning after a break?</a></div></section>`;
const why = (t) => `<div class="why"><b>Why we designed it this way</b> ${t}</div>`;
const AREAS = ['Money', 'Health', 'Work', 'Home', 'Relationships', 'Rest', 'Something else'];

// 2027 calendar model: 4 seasons of 13 weeks from Mon 4 Jan 2027 (364 days, ends Sun 2 Jan 2028). 1-3 Jan are setup days.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const D0 = Date.UTC(2027, 0, 4), DAY = 864e5;
const dd = (ms) => { const d = new Date(ms); return { m: MON[d.getUTCMonth()], d: d.getUTCDate(), y: d.getUTCFullYear() }; };
const wk = (n, i) => { const a = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY), b = dd(D0 + ((n - 1) * 13 + i) * 7 * DAY + 6 * DAY); return a.m === b.m ? `${a.m} ${a.d}–${b.d}` : `${a.m} ${a.d}–${b.m} ${b.d}`; };
const range = (n) => { const a = dd(D0 + (n - 1) * 91 * DAY), b = dd(D0 + (n * 91 - 1) * DAY); return `${a.d} ${a.m} – ${b.d} ${b.m}${b.y !== 2027 ? ' ' + b.y : ''}`; };

function makePages(Y) {
  const P = [];
  // 1 Cover
  P.push(`<section class="page cover" id="p1"><div class="kicker">FOR ADHD BRAINS${Y.yr}</div>
  <div class="mid"><h1>The ADHD<br>Year Method</h1><p class="tag">Start anywhere.<br>Take one useful action.<br>Return whenever you need to.</p>
  <p class="sub">A flexible, research-informed yearly planner for adults with ADHD. Start in 30 seconds. Use as much or as little as helps.</p></div>
  <div class="foot"><span>${N} pages</span><span>Fillable PDF</span><span>Informed by published research</span><span>Print or tablet</span></div></section>`);

  // 2 Start in 30 seconds
  P.push(page(2, 'START HERE', 'Start in 30 seconds.', `
  <p class="lead">Write one thing you can do today. Then close this planner and do it.</p>
  <div class="ask"><div class="lbl">What’s bothering me most right now? <em>optional · tick any</em></div>${chips(AREAS, 'bothering', 'What is bothering me most')}${fl('', 'bothering_note', 'What is bothering me most: a few words')}</div>
  <div class="ask"><div class="lbl">What would make this week better? <em>optional</em></div>${fl('', 'better_week', 'What would make this week better')}</div>
  <div class="ask acc"><div class="lbl">One thing I can do today</div>${fl('big acc', 'next_action', 'My next action')}</div>
  <div class="go">Close this planner. Do it now. The rest can wait.</div>
  <h3>When you have more energy</h3>
  <div class="energy"><a href="#p3"><b>3 minutes</b>Open “Right now” (page 3)</a><a href="#p9"><b>10 minutes</b>Plan one goal (page 9)</a><a href="#p4"><b>More time</b>The year’s direction (pages 4–8)</a><a href="#p21"><b>Been away?</b>Start here (page 21)</a></div>`, '', '', 'start'));

  // 3 Right now
  P.push(page(3, 'RIGHT NOW · YOUR PAGE FOR HARD DAYS', 'Right now', `
  <p class="lead sm">Only the first box changes often. The goal table copies from your goal pages.</p>
  <div class="box acc"><div class="lbl">My next action</div>${fl('big acc', 'next_action', 'My next action')}<div class="g2">${fld('When', 'today, after lunch', '', 'when')}${fld('A deadline I can’t miss', '', '', 'deadline')}</div></div>
  <div class="box"><div class="lbl">My main goal this season <em>copies from the goal page · tick the season you’re in</em></div>
   <div class="nowt">${SEASONS.map(([n, id]) => `<div class="nr">${rd('now_season', 's' + n, `Current season: Season ${n}`)}<a href="#${id}" class="sn">${n}</a><div class="f grow"><div class="lbl">Goal</div>${fl('', `s${n}_goal1_name`, `Season ${n} main goal`)}</div><div class="f grow"><div class="lbl">Smallest version</div>${fl('', `s${n}_smallest`, `Season ${n} smallest version`)}</div></div>`).join('')}</div></div>
  <div class="box"><div class="lbl">Things that moved <em>a first step, a result or coming back all count</em></div>${[1, 2, 3].map(i => fl('', `win_${i}`, `Thing that moved ${i}`)).join('')}</div>
  ${Y.dated ? `<div class="box dts"><div class="lbl">Your 2027 seasons <em>13 weeks each · 1–3 Jan are setup days · the extra day is free</em></div><div class="g4">${[1, 2, 3, 4].map(n => `<div><b>Season ${n}</b><span>${range(n)}</span></div>`).join('')}</div></div>`
         : `<p class="small">Seasons are 13 weeks (364 days over four seasons). Starting mid-year? Season 1 starts today. Write each start date on its goal page.</p>`}`, '', '', 'now'));

  // 4 Reflection
  P.push(page(4, 'YEAR · STEP 1 OF 4 · LOOK BACK · 10 MIN · OPTIONAL', 'Proof you can do things.', `
  <p class="lead sm">Collect evidence from ${Y.past}, big or tiny. Getting through a hard stretch counts. <b>Looking back feels heavy? Skip this page.</b> Nothing later depends on it.</p>
  <div class="grid g2">${area('Something I did or finished', 'work, home, health, people', 3, '', 'back_did')}${area('Something hard I got through', '', 3, '', 'back_hard')}</div>
  <div class="grid g2">${area('Something I did more of than I expected', '', 3, '', 'back_more')}${area('What I want less of this year', '', 3, '', 'back_less')}</div>
  ${area('What helped?', 'a person, a time of day, a place, a deadline, music…', 2, 'acc', 'back_helped')}`,
  why('Expecting to succeed is linked to starting more easily, and low expectation is linked to procrastination in ADHD. This page is your evidence.')));

  // 5 Direction (3 prompts)
  P.push(page(5, 'YEAR · STEP 2 OF 4 · DIRECTION · 10 MIN', 'Where is this year heading?', `
  <p class="lead sm">Stuck? Tick a word and write one line. Short is fine. You can change it in any review.</p>
  <div class="box"><div class="lbl">What matters most to me this year? <em>e.g. health and steady income</em></div>${chips(AREAS, 'matters', 'What matters most this year')}<div class="lines" style="min-height:60px"${dn('dir_matters', 'What matters most to me this year')}></div></div>
  ${area('What do I want to change?', 'e.g. inconsistent work and sleep', 2, '', 'dir_change')}
  ${area('What am I deliberately not pursuing?', 'e.g. starting several new projects', 2, 'acc', 'dir_not')}`,
  `<div class="small">The last question matters most. Choosing what not to do protects the rest.</div>`));

  // 6 Season focus
  P.push(page(6, 'YEAR · STEP 3 OF 4 · SEASONS · 5 MIN · OPTIONAL', 'What might each season focus on?', `
  ${area('One year from now, I’d be glad if…', 'optional', 2, '', 'year_glad')}
  <p class="lead sm"><b>Only Season 1 matters now.</b> The others can stay blank, and you can change any of them later.</p>
  ${SEASONS.map(([n]) => `<div class="srow"><span class="sn${n === 1 ? ' acc' : ''}">${n}</span>${area(`Season ${n} focus`, n === 1 ? 'now' : 'later · optional', 2, n === 1 ? 'acc' : '', `s${n}_focus`)}</div>`).join('')}`));

  // 7 Ideas for later + commitments
  P.push(page(7, 'YEAR · STEP 4 OF 4 · PROTECT · 10 MIN', 'What waits, and what can’t.', `
  <div class="box"><div class="lbl">Ideas for later <em>Good ideas can wait. Waiting isn’t abandoning.</em></div>
   <div class="ctab"><div class="ch two"><span>Idea</span><span>Look again in</span></div>${Array.from({ length: 7 }, (_, i) => `<div class="cr two">${fl('', `idea_${i + 1}`, `Idea ${i + 1}`)}${fl('', `idea_${i + 1}_when`, `Idea ${i + 1}: look again in`)}</div>`).join('')}</div></div>
  <div class="box"><div class="lbl">Deadlines that don’t move <em>These stay no matter how the plan changes.</em></div>
   <div class="ctab"><div class="ch"><span>What</span><span>By when</span><span>First step</span></div>${Array.from({ length: 5 }, (_, i) => `<div class="cr">${fl('', `due_${i + 1}_what`, `Deadline ${i + 1}: what`)}${fl('', `due_${i + 1}_when`, `Deadline ${i + 1}: by when`)}${fl('', `due_${i + 1}_step`, `Deadline ${i + 1}: first step`)}</div>`).join('')}</div>
   <div class="opts one">${cb(0, 'deadlines_in_calendar', 'I put these deadlines in my calendar')} I put these in my calendar. <em>An alert there will find you. This page won’t.</em></div></div>
  <div class="note"><b>Missed tracking?</b> Skip it. <b>Missed a real deadline?</b> Check what’s still due here, today.</div>`));

  // 8 Example
  P.push(page(8, 'EXAMPLE · SAM’S YEAR, FILLED IN', 'A finished plan, for a feel.', `
  <div class="box ex"><div class="lbl">Direction (page 5)</div><p class="hw">Matters most: health and steady income. Change: inconsistent work and sleep. Not pursuing: starting new projects.</p></div>
  <div class="box ex"><div class="lbl">Season 1, main goal (page 9)</div><p class="hw"><b>What I want:</b> a steady sleep routine. <b>Success:</b> in bed by 11:30 on 5 nights a week.<br>
   <b>Regularly:</b> phone on the charger at 10:45. <b>Smallest version:</b> phone on the charger in the hall. <b>To remember:</b> if it’s 10:45, I put the phone on the hall charger.<br>
   <b>Optional reward:</b> a good coffee next morning.</p></div>
  <div class="box ex"><div class="lbl">Weekly record (page 10)</div>
   <div class="etab"><div class="eh"><span>Week</span><span>Moved?</span><span>What moved</span><span>Next step</span></div>
   ${[['Jan 4–10', 1, '4 nights', 'Find a charger spot'], ['Jan 11–17', 1, '5 nights', 'Keep going'], ['Jan 18–24', 0, '—', 'Smallest version: charger first'], ['Jan 25–31', 1, '3 nights', 'Add a 10:45 alarm']].map(r => `<div class="er"><span>${r[0]}</span><span>${r[1] ? '✓ Moved' : 'Paused'}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('')}</div>
   <p class="hw sm">The third week was a pause. Sam skipped the catch-up and restarted with the smallest version.</p></div>
  <div class="box ex"><div class="lbl">Season 1 review (page 11)</div><p class="hw">Reached “done”? <b>Partly</b> (4 of 5 nights). What now? <b>Simplify:</b> keep sleep, drop work blocks to 2 a week. One line goes into the Year record (page 20).</p></div>
  <div class="box ex"><div class="lbl">Changed their mind? (goal log, page 9)</div><p class="hw">Week 9: swapped “steady sleep” for “finish the portfolio” after the sleep goal got easy. The old goal went into the log. The weekly record stayed as it was.</p></div>`));

  // seasons
  const goals = (n, pg) => page(pg, `SEASON ${n} · PLAN · 10 MIN`, `<span class="big">${n}</span> Season ${n}: my goal`, `
   <div class="g2 head">${Y.dated ? `<div class="f"><div class="lbl">Season ${n}</div><div class="static">${range(n)}</div></div>` : fld(`Season ${n} starts`, '', '', `s${n}_start`)}${fld('What I might focus on', 'from page 6', '', `s${n}_focus`)}</div>
   <p class="lead sm"><b>One main goal.</b> Everything else waits on Ideas for later (page 7).</p>
   <div class="gc"><div class="gh"><span class="big sm">1</span>${fld('What do I want?', 'my main goal', '', `s${n}_goal1_name`)}</div>
    <div class="r one">${fld('What does success look like?', 'something I can point to', 'acc tall', `s${n}_success`)}</div>
    <div class="r">${fld('What will I do regularly?', 'e.g. 20 min after dinner', '', `s${n}_regular`)}${fld('My smallest version', 'for hard days', '', `s${n}_smallest`)}</div>
    <div class="r one">${fld('What will help me remember?', 'an alarm, a place, “if … then …”', '', `s${n}_cue`)}</div></div>
   <div class="opt"><span class="tag">Optional</span>${fld('A reward I’ll give myself', '', '', `s${n}_reward`)}${fld('How I’ll start again after a gap', '', '', `s${n}_again`)}</div>
   <div class="opt"><span class="tag">Optional</span>${fld('Another goal', 'one line', '', `s${n}_goal2`)}${fld('Another goal', 'one line', '', `s${n}_goal3`)}</div>
   <div class="box log"><div class="lbl">Goal log <em>Finished early or changed your mind? Copy the old goal here, then write the new one above. Your weekly record stays as it is. More than four changes? Jot a note and carry on.</em></div>
    <div class="lg lh"><span>Goal</span><span>From wk</span><span>To wk</span><span>What happened</span></div>
    ${[1, 2, 3, 4].map(r => `<div class="lg">${fl('', `s${n}_log${r}_goal`, `Goal log ${r}: goal`)}${fl('', `s${n}_log${r}_from`, `Goal log ${r}: from week`)}${fl('', `s${n}_log${r}_to`, `Goal log ${r}: to week`)}${fl('', `s${n}_log${r}_outcome`, `Goal log ${r}: what happened`)}</div>`).join('')}</div>`, '', nav(n), 'plan');

  const tracker = (n, pg) => page(pg, `SEASON ${n} · WEEKLY · 2 MIN`, `<span class="big">${n}</span> Season ${n}: weekly record`, `
   <div class="trk"><div class="tr th"><span>Wk</span><span>${Y.dated ? 'Dates' : 'Week of'}</span><span>Moved</span><span>Paused</span><span class="l">What moved? <em>a number, a few words or a milestone</em></span><span class="l">Next step</span></div>
   ${Array.from({ length: 13 }, (_, i) => { const p2 = String(i + 1).padStart(2, '0'), pre = `s${n}_w${p2}`; return `<div class="tr${i === 12 ? ' flex' : ''}"><span>${i + 1}</span><span class="dt">${Y.dated ? wk(n, i) : fl('g', `${pre}_date`, `Season ${n} week ${i + 1}: dates`)}</span><span>${cb(0, `${pre}_moved`, `Season ${n} week ${i + 1}: moved`)}</span><span>${cb(0, `${pre}_paused`, `Season ${n} week ${i + 1}: paused`)}</span><div class="tc">${i === 12 ? `<em>A week to rest, review or adjust</em>` : fl('g m', `${pre}_what`, `Season ${n} week ${i + 1}: what moved`)}</div><div class="tc">${i === 12 ? `<em>Review: page ${n === 4 ? 20 : [11, 14, 17][n - 1]}</em>` : fl('g m', `${pre}_next`, `Season ${n} week ${i + 1}: next step`)}</div></div>`; }).join('')}</div>
   <div class="g2 pk"><div class="rule"><b>Your 2 minutes:</b> tick Moved or Paused · write what moved · write one next step. <b>Missed weeks stay blank. No catch-up.</b></div>${fld('Back after a break? I picked up again at week', '', '', `s${n}_pickup`)}</div>`, '', nav(n), 'track');

  const review = (n, pg, ttl, extra, nextLabel) => page(pg, `SEASON ${n} · REVIEW · 2 MIN OR 20`, `<span class="big">${n}</span> ${ttl}`, `
   <p class="lead sm"><b>Short on energy?</b> Do only the first box.</p>
   <div class="box acc rv"><div class="lbl">The 2-minute review</div>${fld('What moved this season?', '', 'acc', `s${n}_r_moved`)}
    <div class="drow"><span class="lbl">Reached “done”?</span>${opts(['Yes', 'Partly', 'Not yet'], `s${n}_reached`, `Season ${n} reached done`)}</div>
    <div class="drow"><span class="lbl">What now?</span>${opts(['Continue', 'Simplify', 'Change approach', 'Change it or let it go'], `s${n}_decision`, `Season ${n} decision`)}</div></div>
   <div class="grid g2">${area('What worked, what didn’t', '', 2, '', `s${n}_r_worked`)}${area('What changed in my life or commitments', '', 2, '', `s${n}_r_changed`)}</div>
   ${extra}
   <div class="box"><div class="lbl">${nextLabel} <em>copies to the next goal page</em></div>${fl('big', `s${n + 1}_goal1_name`, `Season ${n + 1} main goal`)}</div>
   <div class="note"><b>Priorities changed completely?</b> Rewrite page 5 and choose this season’s goal again. <b>Achieved nothing?</b> That is information: choose “what now” and carry on.</div>`, '', nav(n), 'review');
  P.push(goals(1, 9), tracker(1, 10), review(1, 11, 'Season 1 review and transition', `<div class="box"><div class="lbl">Does my yearly direction (page 5) still fit?</div>${opts(['Yes', 'Adjust it'], 's1_direction_fit', 'Direction still fits')}</div>`, 'Next season: my main goal'));
  P.push(goals(2, 12), tracker(2, 13), review(2, 14, 'Season 2 review and midyear reset', `<div class="box"><div class="lbl">Half-year check <em>How am I doing against what I want this year (page 6)?</em></div><div class="lines" style="min-height:60px"${dn('s2_halfyear', 'Half-year check')}></div>${opts(['Direction still fits', 'Adjust direction', 'Re-plan the rest of the year'], 's2_direction_fit', 'Half-year direction check')}</div>`, 'Next season: my main goal'));
  P.push(goals(3, 15), tracker(3, 16), review(3, 17, 'Season 3 review and year-end focus', `<div class="box"><div class="lbl">One achievable outcome before the year ends <em>Pick something realistic.</em></div>${fl('big', 's3_yearend_outcome', 'One achievable outcome before the year ends')}</div>`, 'Next season: my main goal'));
  P.push(goals(4, 18), tracker(4, 19));

  // 20 Season 4 review + year record + optional annual reflection
  P.push(page(20, 'SEASON 4 · REVIEW · THEN THE YEAR', 'Close the season. Look at the year.', `
  <div class="box acc rv"><div class="lbl">Season 4: the 2-minute review <em>Finish what’s open before starting anything new.</em></div>${fld('What moved this season?', '', 'acc', 's4_r_moved')}
   <div class="drow"><span class="lbl">Reached “done”?</span>${opts(['Yes', 'Partly', 'Not yet'], 's4_reached', 'Season 4 reached done')}</div>
   <div class="drow"><span class="lbl">What now?</span>${opts(['Continue', 'Simplify', 'Change approach', 'Change it or let it go'], 's4_decision', 'Season 4 decision')}</div></div>
  <div class="box"><div class="lbl">Year record <em>What I did and learned each season. It fills in as you go.</em></div>
   <div class="yrec">${SEASONS.map(([n]) => `<div class="yr"><span class="sn">${n}</span><div class="f grow"><div class="lbl">Season ${n}</div>${fl('', `yr_s${n}`, `Year record: season ${n}`)}</div></div>`).join('')}</div></div>
  <div class="lead sm"><b>Optional: the year in view.</b> Skip it if you’re done.</div>
  <div class="grid g2">${area('A first step I took', '', 1, '', 'yr_first')}${area('A result I’m glad of', '', 1, '', 'yr_result')}</div>
  <div class="grid g2">${area('A time I came back after a break', '', 1, '', 'yr_back')}${area('What I learned about how I work', '', 1, '', 'yr_learned')}</div>
  <div class="grid g2">${area('The year in one line', '', 1, 'acc', 'yr_line')}${area('Where I’ll start next year', '', 1, '', 'next_year')}</div>
  <div class="note"><b>Finished the year?</b> Use this direction again or write a new one on page 5. Your Ideas for later carry over. <b>Priorities changed completely?</b> Rewrite page 5.</div>`, '', nav('Y'), 'review'));

  // 21 Returning
  P.push(page(21, 'ANY TIME · NO CATCH-UP NEEDED', 'Start here whenever you return.', `
  <p class="lead">Weeks or months can go by. Everyone has them. <b>Nothing is lost and nothing needs catching up.</b> Do these three things, right here.</p>
  <div class="restart">
   <div><span class="num sage">1</span><div class="f grow"><div class="lbl">What needs my attention today?</div>${fl('', 'restart_attention', 'What needs my attention today')}</div></div>
   <div><span class="num sage">2</span><div class="f grow"><div class="lbl">The smallest useful thing I can do</div>${fl('', 'restart_smallest', 'The smallest useful thing I can do')}</div></div>
   <div><span class="num sage">3</span><span>${cb(0, 'restart_done', 'I did it')} <b>I did it.</b> That counts as coming back.</span></div></div>
  <h3>When you’re ready</h3>
  <p class="lead sm">${Y.dated ? 'Open the weekly record for the season you’re in (page 3 lists the dates), find this week and carry on. Missed weeks stay blank.' : 'Open your latest weekly record, write this week’s date and carry on. Missed weeks stay blank. Your seasons only shift if you choose to start a new one.'} Then check what’s still due on <a href="#p7">page 7</a>.</p>
  <div class="opts one">${nav(0).replace('class="yb"', 'class="yb big"')}${Y.dated ? '' : `<span>${cb(0, 'new_season', 'I am starting a new season now')} I’m choosing a fresh start. I’ll write today’s date on that season’s goal page.</span>`}</div>
  <h3>What is the plan telling you?</h3>
  <div class="dec"><div><b>It works.</b> Continue.</div><div><b>It’s overwhelming.</b> Simplify.</div><div><b>It isn’t producing results.</b> Change the approach.</div><div><b>It no longer matters.</b> Change it or let it go.</div></div>
  <div class="grid g2">${area('A kind thing I’ll say to myself', '', 1, '', 'kind_words')}${area('Someone I can tell when I restart', '', 1, '', 'tell_someone')}</div>
  <div class="log"><div class="lbl">Times I came back <em>no dates · tick one each time</em></div><div class="ticks">${Array.from({ length: 12 }, (_, i) => cb(0, `restart_log_${String(i + 1).padStart(2, '0')}`, `Time I came back ${i + 1}`)).join('')}</div></div>`, '', '', 'restartpage'));

  // 22 Cards
  P.push(page(22, 'CUT OUT · REMINDER CARDS · OPTIONAL', 'Put the plan where it happens.', `
  <p class="lead sm"><b>Start with one card.</b> The others are optional. Write an “if … then …” from your goal page, cut it out and put it exactly where the “if” happens: the mirror, the laptop, the fridge, the front door.</p>
  <div class="cards">${Array.from({ length: 6 }, (_, i) => `<div class="card"><div><b>IF</b>${fl('', `card${i + 1}_if`, `Card ${i + 1}: if`)}</div><div><b>THEN I</b>${fl('', `card${i + 1}_then`, `Card ${i + 1}: then I`)}</div><em>Put me: ______________</em></div>`).join('')}</div>
  <div class="note">Tablet user? Screenshot a card and set it as a reminder at the right time or place.</div>`));

  // 23 Wallpaper + reminders
  P.push(page(23, 'YOUR PHONE · OPTIONAL', 'Your goal, where you actually look.', `
  <div class="two"><div>
  <ol class="steps tight"><li>Open <b>Lockscreen-Wallpaper-Editor.html</b> in any browser (${MORE} › Extras).</li><li>Type your current focus and one cue. Tick <b>Discreet</b> if you’d rather show only one word.</li><li>Tap Download, then set the image as your lock screen.</li><li><b>Update it only when your goal changes.</b></li></ol>
  <p class="note"><b>Season alerts (optional):</b> ${Y.icsLong} <b>When one appears,</b> open page 3 or your tracker and do the next step.</p>
  <p class="note">${cb(0, 'alerts_set', 'I set my season alerts')} I set my season alerts. <em>Optional.</em></p>
  <p class="note"><b>Word ideas:</b> steady · enough · finish · gentle · show up · simple · brave</p>
  <p class="done">Optional. Skip this page and the planner still works.</p></div>
  <div class="phone"><div class="word">STEADY</div><div class="o"><i>Current focus</i><span>Finish the first draft.</span></div><div class="o"><i>When I sit at my desk</i><span>Write one paragraph before opening social media.</span></div><div class="pp">Progress, not perfection.</div></div></div>`));

  // 24 References
  const ref = (a, t, j, doi) => `<li>${a} ${t} <i>${j}</i>${doi ? ` <a href="https://doi.org/${doi}">doi.org/${doi}</a>` : ''}</li>`;
  P.push(page(24, 'SOURCES · OPTIONAL READING', 'What the research says, and what it doesn’t.', `
  <table class="ct"><tr><th>Basis</th><th>Design choice</th><th>What research supports</th><th>Limits</th></tr>
  <tr><td><b>Research-informed</b></td><td>Shorter horizons, visible time</td><td>Time-perception differences in ADHD are reported across studies [1].</td><td>No study tests a 13-week season.</td></tr>
  <tr><td><b>Research-informed</b></td><td>An immediate reward (optional)</td><td>Stronger preference for small, immediate rewards in ADHD [2].</td><td>Lab choice tasks, not planners.</td></tr>
  <tr><td><b>Research-informed</b></td><td>If-then plans, cues where the action happens</td><td>Helped self-control in children with ADHD [4, 5, 6]. Barkley’s framework stresses supports where the action happens [9].</td><td>Mostly children, small samples.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Goals that feel doable</td><td>Lower expectancy partly explains ADHD–procrastination links [3].</td><td>Correlational. “About 70%” is our rule of thumb, not a threshold.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Adjust, don’t catch up</td><td>Low self-compassion contributes to worse mental health in adults with ADHD [7].</td><td>Survey study; no test of this workbook.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Change things up each season</td><td>Novelty processing differs in adult ADHD [8].</td><td>Brain-imaging study; indirect link to planning.</td></tr>
  <tr><td><b>Our design choice</b></td><td>13-week seasons, one main goal, a week to rest/review/adjust, four review decisions, 2-minute weekly record</td><td>No research test of these specifics.</td><td>Sensible defaults. Change them if they don’t fit you.</td></tr></table>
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
  return P;
}

const css = `
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
:root{--paper:#FBF8F3;--ink:#2B2A28;--soft:#6F6A61;--line:#D9D3C8;--fill:#F2ECE2;--acc:#C8643B;--accs:#F3C9A8;--sage:#7C9A82}
*{box-sizing:border-box;margin:0;padding:0}@page{margin:0}
body{font-family:Inter,sans-serif;color:var(--ink);font-size:10.5pt;line-height:1.4;-webkit-print-color-adjust:exact}
a{color:inherit}
.page{width:100%;height:var(--h);padding:.5in .55in .4in;background:var(--paper);page-break-after:always;overflow:hidden;display:flex;flex-direction:column;gap:10px}
header{display:flex;justify-content:space-between;align-items:center}
.kicker{font:500 8pt Inter;letter-spacing:.12em;color:var(--soft)}.pn{font:600 8pt Inter;color:var(--soft)}
.yb{display:flex;gap:4px}.yb a{font:600 7.5pt Inter;padding:2px 8px;border:1px solid var(--line);border-radius:10px;color:var(--soft);text-decoration:none}.yb a.on{background:var(--acc);border-color:var(--acc);color:#fff}
h1{font:600 25pt/1.1 Fraunces,serif;letter-spacing:-.01em}
h3{font:600 8.5pt Inter;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-top:2px}
.body{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0}
.pf{font:500 7.5pt Inter;color:var(--soft);text-align:right}.pf a{text-decoration:none}
.lead{font-size:11.5pt;max-width:72ch}.lead.sm{font-size:10.5pt}
.note,.rule{font-size:9.5pt;color:#4a4742}.rule{background:var(--fill);border-radius:8px;padding:8px 12px}
.small{font-size:8.5pt;color:var(--soft)}
.cb{display:inline-block;width:14px;height:14px;border:1.3px solid var(--ink);border-radius:50%;vertical-align:-3px;margin-right:5px;flex:none}.cb.on{background:var(--ink)}
.box{flex:1 1 auto;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:8px;padding:9px 12px;background:#fff8}
.box.acc{border-color:var(--acc);border-width:1.4px}.box.acc>.lbl{color:var(--acc)}
.lbl{font:600 8.5pt Inter;margin-bottom:2px}.lbl em,.f em{font:400 8pt Inter;color:var(--soft);font-style:normal;margin-left:4px}
.lines{flex:1;overflow:hidden;position:relative}.rl{display:block;height:30px;border-bottom:1px solid var(--line)}
.fl{height:26px;border-bottom:1px solid var(--line);flex:1}.fl.big{height:40px;min-height:40px;flex:none}.f{display:flex;flex-direction:column}.f.grow{flex:1}.fl.acc{border-color:var(--acc)}
.grid{display:grid;gap:10px;flex:1 1 auto}.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:2px 0 10px}.g4 .fl,.g2 .fl{min-height:30px}
.head{flex:none}
.opts{display:flex;gap:14px;flex-wrap:wrap;font-size:9.5pt;align-items:center}.opts.one{padding-top:2px}
.why{background:var(--fill);border-radius:8px;padding:8px 12px;font-size:9pt;color:#4a4742}.why b{font:600 8pt Inter;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);margin-right:6px}
.steps{list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:11px;font-size:11pt}.steps li{counter-increment:s;padding-left:34px;position:relative}
.steps li:before{content:counter(s);position:absolute;left:0;top:-1px;width:23px;height:23px;border-radius:50%;background:var(--acc);color:#fff;font:600 10pt/23px Inter;text-align:center}.steps.tight{gap:9px}
.num{flex:none;width:23px;height:23px;border-radius:50%;background:var(--acc);color:#fff;font:600 10pt/23px Inter;text-align:center}.num.sage{background:var(--sage);margin-right:10px;display:inline-block}
.finding{display:flex;flex:1;align-items:center;gap:14px;font-size:11pt;padding:6px 0;border-bottom:1px solid var(--line)}
.tg{display:block;font:600 7.5pt Inter;letter-spacing:.05em;color:var(--acc);margin-top:2px}.big{font:600 34pt/1 Fraunces;color:var(--acc);margin-right:8px;vertical-align:-4px}.big.sm{font-size:22pt;margin:0 10px 0 0}
.hz{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.hz>div{border:1px solid var(--line);border-radius:10px;padding:14px 14px;background:#fff8}.hz .hl{display:block;font:600 7.5pt Inter;letter-spacing:.12em;color:var(--acc)}.hz b{font:600 15pt Fraunces}.hz p{font-size:9pt;margin:2px 0 4px}.hz a{font-size:8.5pt;color:var(--acc)}
.hz+.box{flex:none}.where{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.where a{border:1px solid var(--line);border-radius:8px;padding:10px 12px;text-decoration:none;font-size:10pt;display:flex;flex-direction:column;justify-content:center;gap:2px}.where b{font-size:9.5pt}
.tick{margin-top:auto;font-size:12pt;padding:10px 14px;border:1px dashed var(--line);border-radius:10px}.tick em{color:var(--soft)}
.srow{display:flex;gap:10px;flex:1}.srow .box{flex:1}.sn{flex:none;width:30px;height:30px;border-radius:50%;border:1.3px solid var(--ink);font:600 12pt/28px Fraunces;text-align:center;margin-top:4px}.sn.acc{background:var(--acc);border-color:var(--acc);color:#fff}
.ctab{display:flex;flex-direction:column;flex:1;gap:2px}.ch,.cr{display:grid;grid-template-columns:1.6fr .8fr 1.2fr;gap:12px}.ch{font:600 8pt Inter;color:var(--soft)}.cr{flex:1;align-items:end}
.ex{background:var(--fill);border:none;flex:none}.hw{font:italic 10.5pt/1.5 Fraunces;color:#3b3935}.hw.sm{font-size:9.5pt;margin-top:4px}
.etab{display:flex;flex-direction:column;font-size:9.5pt;margin-top:2px}.eh,.er{display:grid;grid-template-columns:.5fr .8fr .8fr 2fr;padding:3px 0;border-bottom:1px solid var(--line)}.eh{font:600 8pt Inter;color:var(--soft)}.er{font-family:Fraunces;font-style:italic}
.gc{flex:1;border:1px solid var(--line);border-radius:10px;padding:6px 12px;display:flex;flex-direction:column;gap:2px;background:#fff8}.gh{display:flex;align-items:flex-end}.gc .r{display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1}.gc .f{flex:1}.gc .f .fl{min-height:20px;height:20px}.gc.dc .r,.gc.dc .f{flex:none}.gc .r.one{grid-template-columns:1fr}
.dc{flex:none}.drow{display:flex;gap:12px;align-items:center;padding:1px 0}.drow .lbl{width:110px;margin:0}
.trk{flex:1;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#fff8}
.tr{display:grid;grid-template-columns:30px 74px 50px 50px 1.6fr 1.6fr;flex:1;border-top:1px solid var(--line);font:600 8.5pt Inter}.tr.th{border-top:none;background:var(--fill);flex:none;padding:4px 0}.tr>span{display:flex;align-items:center;justify-content:center;color:var(--soft)}
.tc{display:flex;align-items:center;gap:4px;padding:0 6px;border-left:1px solid var(--line)}.tc .cb{margin:0}.tc .fl{height:100%;min-height:26px;max-height:40px;border-bottom:1px solid var(--line)}.trk .cb{width:19px;height:19px;margin:0}.tr .dt{font:500 8pt Inter;color:var(--soft)}.tr .dt .fl{width:100%;height:22px;min-height:0}.tr.th .l{justify-content:flex-start;padding-left:6px}.tr.th em{font:400 7pt Inter;margin-left:3px}.pk{align-items:end;flex:none}.tr.flex{background:var(--fill)}.tc em{font:400 8pt Inter;color:var(--soft)}
.yrec{display:flex;flex-direction:column;gap:6px;flex:1}.yr{display:flex;gap:10px;align-items:flex-end;flex:1}
.restartpage{background:#F3F5F1}.restartpage .cb{border-color:var(--sage)}
.restart{display:flex;flex-direction:column;gap:8px;font-size:10.5pt}.restart>div{background:#fff;border:1px solid #d5ddd3;border-radius:10px;padding:8px 12px;display:flex;align-items:center}
.dec{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:10pt}.dec>div{background:#fff;border:1px solid #d5ddd3;border-radius:10px;padding:8px 12px}
.log .ticks{display:flex;gap:10px;margin:6px 0;flex-wrap:wrap}
.cards{flex:1;display:grid;grid-template-columns:1fr 1fr}.card{border:1.3px dashed var(--soft);padding:14px 16px;display:flex;flex-direction:column;justify-content:space-between;background:#fff}
.card>div{display:flex;gap:8px;align-items:flex-end;font-size:10pt}.card b{font:600 11pt Fraunces;color:var(--acc)}.card em{font-size:8.5pt;color:var(--soft)}
.two{display:grid;grid-template-columns:1fr 2.4in;gap:24px;align-items:start}
.phone{background:var(--ink);color:var(--paper);border-radius:26px;padding:44px 20px 34px;height:5.2in;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.phone .word{font:400 30pt/1 Fraunces;color:var(--accs);letter-spacing:.04em}.phone .s{font:italic 9pt Fraunces;color:#cfc8bb;margin-bottom:12px}
.phone .o{display:flex;flex-direction:column;gap:2px;margin-top:8px}.phone .o i{font:600 7pt Inter;letter-spacing:.1em;text-transform:uppercase;color:var(--accs);font-style:normal}.phone .o span{font:500 12pt Fraunces}
.phone .it{margin-top:auto;font:italic 9pt Fraunces;color:#e9e3d8}.phone .pp{font:600 7pt Inter;letter-spacing:.1em;text-transform:uppercase;color:#8d867a}
.done{font:600 15pt Fraunces;margin-top:10px}
.ct{border-collapse:collapse;font-size:9.5pt;width:100%}.ct th{font:600 8pt Inter;text-align:left;color:var(--soft);padding:3px 6px 3px 0;border-bottom:1px solid var(--ink)}.ct td{padding:3px 8px 3px 0;border-bottom:1px solid var(--line);vertical-align:top}
.refs{font-size:9pt;line-height:1.4;padding-left:18px;color:#3b3935;display:flex;flex-direction:column;gap:3px}.refs a{color:var(--acc);word-break:break-all}
.cover{background:var(--ink);color:var(--paper);padding:.9in .8in;justify-content:space-between}.cover .kicker{color:var(--accs)}
.cover .mid h1{font:400 62pt/1.02 Fraunces;color:var(--accs);margin-bottom:22px}.cover .tag{font:400 22pt/1.25 Fraunces;margin-bottom:22px}.cover .sub{font-size:12pt;max-width:26em;color:#d6cfc2}
.cover .foot{display:flex;gap:20px;flex-wrap:wrap;font:500 8.5pt Inter;letter-spacing:.06em;text-transform:uppercase;color:#a39d91;border-top:1px solid #4a4742;padding-top:14px}
.f>.fl{flex:none}.ask .fl{flex:none;height:30px}.ask{border:1px solid var(--line);border-radius:10px;padding:10px 14px;background:#fff8;display:flex;flex-direction:column;gap:8px}.ask.acc{border-color:var(--acc);border-width:1.4px}.ask.acc>.lbl{color:var(--acc)}
.chips{gap:8px 16px}.chips span{display:inline-flex;align-items:center}
.go{background:var(--acc);color:#fff;border-radius:10px;padding:14px 18px;font:600 15pt Fraunces}
.energy{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.energy a{border:1px solid var(--line);border-radius:10px;padding:10px 12px;text-decoration:none;font-size:9.5pt;display:flex;flex-direction:column;gap:3px;background:#fff8}.energy b{font:600 11.5pt Fraunces;color:var(--acc)}
.start .ask.acc .fl.big{height:56px}
.nowt{display:flex;flex-direction:column;gap:6px}.nr{display:grid;grid-template-columns:22px 26px 1fr 1fr;gap:10px;align-items:end}.nr .sn{width:24px;height:24px;font-size:10pt;line-height:22px;margin:0 0 3px;text-decoration:none;color:var(--ink)}
.dts .g4{margin:4px 0 0}.dts .g4 div{display:flex;flex-direction:column;font-size:9.5pt}.dts b{font:600 10.5pt Fraunces}
.static{font:600 12pt Fraunces;padding-top:6px}
.opt{display:grid;grid-template-columns:auto 1fr 1fr;gap:12px;align-items:end;padding:0 2px}.opt .tag{font:600 7pt Inter;letter-spacing:.1em;text-transform:uppercase;color:var(--soft);align-self:center}.opt .lbl,.opt em{color:var(--soft)}.opt .fl{border-color:#e6e1d6;height:20px}
.log .lg{display:grid;grid-template-columns:2fr .55fr .55fr 2fr;gap:10px;align-items:end;margin-top:2px}.log .lg .fl{height:22px}.log .lh{font:600 7.5pt Inter;color:var(--soft);margin-top:4px}.log.box{flex:none}
.cr.two{grid-template-columns:2.4fr 1fr}.ch.two{grid-template-columns:2.4fr 1fr}
.rv .f{margin-bottom:4px}.rv .fl{height:30px}
.restart .f{flex:1}.restart .fl{height:28px}.restart>div{gap:0}
.yb.big{gap:8px}.yb.big a{font-size:10pt;padding:6px 16px;border-radius:14px}
.start .opts.chips{margin-bottom:2px}
.cb[data-g]{border-radius:50%}
.sn{text-decoration:none}
.gc{justify-content:space-around;gap:6px;padding:10px 14px}.gc .r{flex:none}.gc .f{flex:none}.gc .f .fl{height:34px}.gc .gh .f{flex:1}.gc .f .fl.tall{height:58px}
.now .box{flex:none}.now .fl{height:36px;flex:none}.now .fl.big{height:64px}.now .body{gap:12px}
.review .box:not(.grid .box){flex:none}.review .grid .box{flex:1 1 auto}.rv .fl{height:34px}
.opt .fl{height:22px}.plan .body{gap:10px}.log .lg .fl{height:24px}
.nr .cb{margin:0 0 5px}.steps+.note{margin-top:8px}
.lines .rl:last-child{border-bottom:none}`;
const INK = `.page,.restartpage{background:#fff!important}.cover{background:#fff!important;color:var(--ink)}.cover .kicker,.cover .foot{color:var(--soft)}.cover .mid h1{color:var(--acc)}.cover .sub{color:var(--ink)}.cover .foot{border-color:var(--line)}
.why,.ex,.rule,.tr.th,.tr.flex{background:#fff!important;border:1px solid var(--line)}.phone{background:#fff;color:var(--ink);border:2px solid var(--ink)}.phone .word,.phone .o i{color:var(--acc)}.phone .s,.phone .it,.phone .pp{color:var(--soft)}
.go{background:#fff!important;color:var(--ink);border:2px solid var(--acc)}.energy a,.ask{background:#fff}`;

const EDITIONS = {
  '2027': { yr: ' · 2027', dated: true, past: '2026', icsLong: 'import <b>Season-Reminders-2027.ics</b> (four season starts). A weekly alert is optional: <b>Optional-Weekly-Check-2027.ics</b>.' },
  'Undated': { yr: '', dated: false, past: 'the past year', icsLong: 'follow <b>Reminder-Setup-Guide.pdf</b> to add four season alerts. A weekly alert is optional.' },
};
const doc = (Y, h, ink) => `<!doctype html><html><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', `:root{--h:${h};`)}${ink ? INK : ''}</style></head><body>${makePages(Y).join('')}</body></html>`;

// Turns the measured rectangles into AcroForm fields: text (single/multi-line), checkboxes, radio groups, mirrored fields.
async function addFields(pdfPath, rects) {
  const pdf = await PDFDocument.load(fs.readFileSync(pdfPath)); const form = pdf.getForm(); const pages = pdf.getPages();
  const texts = new Map(), checks = new Map(), radios = new Map(), tips = [];
  const MIN = 14 / .75; // minimum tick target: 14 pt, in CSS px
  for (const r of rects) {
    const pg = pages[r.page]; const H = pg.getHeight();
    let { x, y, w, h } = r; const cs = Math.min(w, h);
    if (r.kind !== 'text') { const S = Math.max(MIN, cs); x += w / 2 - S / 2; y += h / 2 - S / 2; w = S; h = S; }
    const X = x * .75, W = w * .75, HH = h * .75, Y = H - (y + h) * .75;
    const o = { x: X, y: Y, width: W, height: HH, borderWidth: 0 };
    if (r.kind === 'cb') { const c = form.createCheckBox(r.n); c.addToPage(pg, o); checks.set(r.n, c); r._cs = cs; tips.push([c, r.tu]); c._cs = cs; }
    else if (r.kind === 'radio') { let g = radios.get(r.g); if (!g) { g = form.createRadioGroup(r.g); radios.set(r.g, g); tips.push([g, r.tu.split(': ')[0]]); } g.addOptionToPage(r.v, pg, o); g._cs = cs; }
    else {
      let t = texts.get(r.n);
      if (!t) { t = form.createTextField(r.n); if (r.multi) t.enableMultiline(); texts.set(r.n, t); tips.push([t, r.tu]); }
      t.addToPage(pg, { x: X, y: Y + 1, width: W, height: Math.max(HH - 1, 12), borderWidth: 0, textColor: rgb(.17, .16, .15) });
      try { t.setFontSize(r.multi && r.h < 45 ? 9 : 10); } catch (e) {}
    }
  }
  // accessible descriptions
  for (const [f, tu] of tips) if (tu) f.acroField.dict.set(PDFName.of('TU'), PDFHexString.fromText(tu));
  // Off = empty (the printed circle shows), On = filled dot, sized to the printed circle
  for (const f of form.getFields()) { const cn = f.constructor.name; if (cn !== 'PDFCheckBox' && cn !== 'PDFRadioGroup') continue;
    for (const w of f.acroField.getWidgets()) {
      const r = w.getRectangle(), bb = [0, 0, r.width, r.height], cs = (f._cs || 14) * .75, c = cs / 2 - 2.6, k = 0.5523 * c, cx = r.width / 2, cy = r.height / 2;
      const mk = (content) => pdf.context.register(pdf.context.stream(content, { Type: 'XObject', Subtype: 'Form', BBox: bb }));
      const on = mk(`0.17 0.16 0.15 rg ${cx + c} ${cy} m ${cx + c} ${cy + k} ${cx + k} ${cy + c} ${cx} ${cy + c} c ${cx - k} ${cy + c} ${cx - c} ${cy + k} ${cx - c} ${cy} c ${cx - c} ${cy - k} ${cx - k} ${cy - c} ${cx} ${cy - c} c ${cx + k} ${cy - c} ${cx + c} ${cy - k} ${cx + c} ${cy} c f`);
      const off = mk('');
      const onName = w.getOnValue() || PDFName.of('Yes');
      const n = pdf.context.obj({}); n.set(PDFName.of('Off'), off); n.set(onName, on);
      const ap = pdf.context.obj({}); ap.set(PDFName.of('N'), n); w.dict.set(PDFName.of('AP'), ap);
    } }
  // no visible borders/backgrounds: the printed lines and circles are the visual; fields are invisible overlays
  for (const f of form.getFields()) for (const w of f.acroField.getWidgets()) { w.dict.set(PDFName.of('MK'), pdf.context.obj({})); w.dict.set(PDFName.of('Border'), pdf.context.obj([0, 0, 0])); w.dict.delete(PDFName.of('BS')); }
  // reading order: widgets were added in DOM order; declare structure order for tabbing
  for (const pg of pages) pg.node.set(PDFName.of('Tabs'), PDFName.of('S'));
  // form fields first in the annotation list, links after, so tabbing visits the fields before the footer links
  for (const pg of pages) { const an = pg.node.lookup(PDFName.of('Annots')); if (!an) continue; const items = []; for (let k = 0; k < an.size(); k++) items.push(an.get(k));
    const isW = (ref) => { const st = pdf.context.lookup(ref).get(PDFName.of('Subtype')); return st && st.toString() === '/Widget'; };
    pg.node.set(PDFName.of('Annots'), pdf.context.obj([...items.filter(isW), ...items.filter(r => !isW(r))])); }
  fs.writeFileSync(pdfPath, await pdf.save());
}

// Rule rows replace the old CSS gradient (MuPDF rendered the gradient as two grey bands)
const FILL_LINES = () => { const els = [...document.querySelectorAll('.lines')]; els.forEach(el => { el.innerHTML = ''; }); const hs = els.map(el => el.getBoundingClientRect().height); els.forEach((el, k) => { el.innerHTML = '<div style="position:absolute;inset:0;overflow:hidden">' + '<i class="rl"></i>'.repeat(Math.max(Math.ceil(hs[k] / 30), 1)) + '</div>'; }); };

(async () => {
  const b = await chromium.launch();
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  for (const [ed, Y] of Object.entries(EDITIONS)) for (const [size, h, vw, vh] of [['Letter', '11in', 816, 1056], ['A4', '297mm', 794, 1123]]) for (const ink of [false, true]) {
    const name = `ADHD-Year-Method-${ed}-${size}${ink ? '-InkSaver' : ''}`;
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); await p.setContent(doc(Y, h, ink)); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(FILL_LINES);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((e, i) => { const b = e.querySelector('.body'); const pf = e.querySelector('.pf'); const bad = e.scrollHeight > e.clientHeight + 1 || (b && b.scrollHeight > b.clientHeight + 1) || (pf && pf.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom - 8); return bad ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log(name, 'OVERFLOW pages', over.join(','));
    const rects = ink ? [] : await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((pg, pi) => { const t = pg.getBoundingClientRect().top; return [...pg.querySelectorAll('.lines,.fl,.cb')].filter(e => !e.closest('.ex,.etab,.phone')).map((e, k) => { const r = e.getBoundingClientRect(); const d = e.dataset; const isCb = e.classList.contains('cb'); return { page: pi, x: r.left, y: r.top - t, w: r.width, h: r.height, kind: isCb ? (d.g ? 'radio' : 'cb') : 'text', multi: e.classList.contains('lines') || e.classList.contains('m'), n: d.n || `p${pi + 1}_auto${k}`, g: d.g, v: d.v, tu: d.tu || '' }; }).map(r => (r.w > 9 && r.h > 9) ? r : { ...r, dropped: true }); }));
    if (!ink) { const dr = rects.filter(r => r.dropped); if (dr.length) console.log(name, 'DROPPED (too small) fields', dr.map(r => r.n + '@p' + (r.page + 1)).join(',')); rects.splice(0, rects.length, ...rects.filter(r => !r.dropped)); }
    if (!ink) { const auto = rects.filter(r => !r.g && r.n.includes('_auto')); if (auto.length) console.log(name, 'UNNAMED fields', auto.map(r => r.n).join(',')); }
    const pdfOut = path.join(dir(MORE, 'Print-and-Annotate', ed), name + '.pdf');
    await p.pdf({ path: pdfOut, format: size, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    if (!ink) { const fp = path.join(dir(MORE, 'Fillable', ed), name + '-Fillable.pdf'); fs.copyFileSync(pdfOut, fp); await addFields(fp, rects); }
    await p.close();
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
<label>Closing line<input name="close" value="Progress, not perfection." maxlength="40"></label>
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

  // Calendar files (2027): 4 season starts (default) + 1 optional recurring weekly check
  const ev = (uid, d, sum, rrule, desc) => `BEGIN:VEVENT\nUID:${uid}@adhd-year-method\nDTSTAMP:20261205T000000Z\nDTSTART;VALUE=DATE:${d}\n${rrule ? rrule + '\n' : ''}SUMMARY:${sum}\nDESCRIPTION:${desc}\nBEGIN:VALARM\nTRIGGER:PT9H\nACTION:DISPLAY\nDESCRIPTION:${sum}\nEND:VALARM\nEND:VEVENT`;
  const cal = (...e) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ADHD Year Method//EN', ...e, 'END:VCALENDAR'].join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(dir(MORE, 'Extras'), 'Season-Reminders-2027.ics'), cal(
    ev('s1', '20270104', 'Season 1 starts: open the Year Method (page 9)', '', 'Write your one main goal on page 9. Nothing else is required.'), ev('s2', '20270405', 'Season 2 starts: review first (page 11), then page 12', '', 'Do the 2-minute review on page 11, then check the goal on page 12.'),
    ev('s3', '20270705', 'Season 3 starts: midyear check (page 14), then page 15', '', 'Do the 2-minute review on page 14, then check the goal on page 15.'), ev('s4', '20271004', 'Season 4 starts: review (page 17), then page 18', '', 'Do the 2-minute review on page 17, then check the goal on page 18.')));
  fs.writeFileSync(path.join(dir(MORE, 'Extras'), 'Optional-Weekly-Check-2027.ics'), cal(
    ev('wk', '20270104', 'Weekly 2 minutes: what moved? next step?', 'RRULE:FREQ=WEEKLY;COUNT=52', 'Open your tracker. Tick Moved or Paused, write what moved, write one next step. Skip it if the week got away from you.')));

  // Standalone guides (Letter): START HERE and Reminder-Setup-Guide
  const guide = async (file, body) => {
    const pg = await (await chromium.launch()).newPage({ viewport: { width: 816, height: 1056 } });
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css.replace(':root{', ':root{--h:11in;')}.page{height:auto;min-height:11in;page-break-after:auto}table{border-collapse:collapse;width:100%;font-size:10pt}td,th{text-align:left;padding:6px 10px 6px 0;border-bottom:1px solid var(--line);vertical-align:top}th{font:600 8pt Inter;color:var(--soft)}pre{font:9.5pt/1.5 'DejaVu Sans Mono',monospace;background:var(--fill);padding:12px;border-radius:8px}ul{padding-left:18px;display:flex;flex-direction:column;gap:6px}</style></head><body>${body}</body></html>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.pdf({ path: file, format: 'Letter', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await pg.context().browser().close();
  };
  await guide(path.join(PKG, 'START HERE.pdf'), `<section class="page"><header><span class="kicker">START HERE</span></header><h1>Open the planner.<br>Go to page 2.<br>Write one thing you can do today.</h1>
   <p class="lead" style="font:600 18pt Fraunces">You’re started.</p>
   <p class="lead">The file to open is <b>START WITH THIS ONE</b> (2027, US Letter, fillable). Everything else is optional.</p>
   <h3>Keep your entries</h3>
   <ul><li>Open the file in a PDF app that fills forms (Adobe Acrobat Reader is free). Type, then <b>save</b>.</li>
   <li>Keep <b>one working copy</b> where you’ll see it: pin it, or put it on your desktop or home screen. Make a duplicate first if you want a clean spare.</li></ul>
   <h3>Want a different version?</h3>
   <table><tr><th>I want to…</th><th>Open (inside “${MORE}”)</th></tr>
   <tr><td>Use A4 paper</td><td>Fillable or Print-and-Annotate, file name says <b>A4</b></td></tr>
   <tr><td>Start in any month, or reuse next year</td><td>The <b>Undated</b> folder. Season 1 starts the day you begin.</td></tr>
   <tr><td>Print it</td><td><b>Print-and-Annotate</b>. Choose <b>InkSaver</b> to skip the dark cover.</td></tr>
   <tr><td>Write with a stylus (GoodNotes, Notability…)</td><td><b>Print-and-Annotate</b></td></tr></table>
   <h3>Optional extras (${MORE} › Extras)</h3>
   <ul><li><b>Lockscreen-Wallpaper-Editor.html</b>: type your focus, download a lock-screen image.</li>
   <li><b>Season-Reminders-2027.ics</b>: four calendar alerts. <b>Optional-Weekly-Check-2027.ics</b>: a weekly one, only if you want it.</li>
   <li><b>Reminder-Setup-Guide.pdf</b>: set your own alerts.</li></ul>
   <h3>Honest notes</h3>
   <p class="note">Informed by published research, not clinically tested. Not medical advice, diagnosis or treatment. Keep what helps and skip what doesn’t. If a file doesn’t work on your device, message us and we’ll fix it. © 2026 · For personal use only.</p></section>`);
  await guide(path.join(dir(MORE, 'Extras'), 'Reminder-Setup-Guide.pdf'), `<section class="page"><header><span class="kicker">EXTRAS</span></header><h1>Set your own reminders</h1>
   <p class="lead">The plan only works if you come back to it. Two small alerts are enough. Skip the weekly one if notifications already wear you out.</p>
   <h3>1. Four season alerts (recommended)</h3>
   <p class="note">Write each season’s start date on its goal page (pages 9, 12, 15, 18). Seasons are 13 weeks (91 days) apart. Example: if Season 1 starts on 6 Sept, the next ones start on 6 Dec, 7 Mar and 6 Jun.</p>
   <pre>Title:  Season starts: do the review, then plan the season
Repeat: every 13 weeks (or add each date by hand)
Alert:  morning of the day</pre>
   <h3>2. Weekly 2-minute check (optional)</h3>
   <pre>Title:  Weekly 2 minutes: what moved? next step?
Repeat: weekly, on a day and time that already has a routine</pre>
   <h3>Where to set them</h3>
   <table><tr><th>App</th><th>How</th></tr>
   <tr><td>Google Calendar</td><td>Create event → set the date → “Does not repeat” menu → <b>Custom…</b> → repeat every <b>13 weeks</b> (or every 1 week) → add a notification.</td></tr>
   <tr><td>Apple Calendar / Reminders</td><td>New event or reminder → Repeat → <b>Custom</b> → Frequency <b>Weekly</b>, every <b>13</b> weeks (or 1) → set an alert.</td></tr>
   <tr><td>Android clock or reminders</td><td>New reminder → set the date and time → Repeat → <b>Custom</b> → every 13 weeks (or weekly).</td></tr>
   <tr><td>The 2027 edition</td><td>Import <b>Season-Reminders-2027.ics</b> (and optionally <b>Optional-Weekly-Check-2027.ics</b>) by opening the file or using “Import” in your calendar.</td></tr></table>
   <h3>If you miss an alert</h3>
   <p class="note">Nothing breaks. Open page 21, do the smallest useful thing, and carry on from this week.</p></section>`);
  console.log('done');
})();
