// The ADHD Year Method V3: 24-page annual system. Builds HTML -> PDFs (Letter/A4, 2027/Undated, ink-saver, fillable),
// the lock-screen wallpaper editor, and a 2027 season-reminder calendar file.
// Usage: node build/year-method-build.js   (needs playwright; pdf-lib via npm i)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { PDFDocument, PDFName, rgb } = require('pdf-lib');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const PKG = path.join(OUT, 'The ADHD Year Method');
const dir = (...a) => { const d = path.join(PKG, ...a); fs.mkdirSync(d, { recursive: true }); return d; };
const font = fs.readFileSync(path.join(__dirname, 'fonts', 'fraunces.woff2')).toString('base64');
const N = 24;

// ---------- helpers ----------
const cb = (on) => `<i class="cb${on ? ' on' : ''}"></i>`;
const fl = (cls = '') => `<div class="fl ${cls}"></div>`;
const fld = (label, hint, cls = '') => `<div class="f"><div class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</div>${fl(cls)}</div>`;
const area = (label, hint, min = 2, cls = '') => `<div class="box ${cls}"><div class="lbl">${label}${hint ? ` <em>${hint}</em>` : ''}</div><div class="lines" style="min-height:${min * 30}px"></div></div>`;
const opts = (a, on = -1) => `<div class="opts">${a.map((t, i) => `<span>${cb(i === on)}${t}</span>`).join('')}</div>`;
const SEASONS = [[1, 'p9'], [2, 'p12'], [3, 'p15'], [4, 'p18']];
const nav = (active) => `<span class="yb">${SEASONS.map(([n, id]) => `<a href="#${id}" class="${active === n ? 'on' : ''}">S${n}</a>`).join('')}<a href="#p20" class="${active === 'Y' ? 'on' : ''}">Year</a></span>`;
const page = (n, kicker, title, body, note = '', nv = '') => `<section class="page" id="p${n}"><header><span class="kicker">${kicker}</span>${nv}<span class="pn">${n} / ${N}</span></header>
<h1>${title}</h1><div class="body">${body}</div>${note}<div class="pf"><a href="#p2">Contents</a> · <a href="#p21">Lost? Restart help</a></div></section>`;
const why = (t) => `<div class="why"><b>Why we designed it this way</b> ${t}</div>`;
const ex = (t) => `<span class="eg">${t}</span>`;

function makePages(Y) {
  const P = [];
  // 1 Cover
  P.push(`<section class="page cover" id="p1"><div class="kicker">FOR ADHD BRAINS${Y.yr}</div>
  <div class="mid"><h1>The ADHD<br>Year Method</h1><p class="tag">One direction.<br>Four seasons.<br>One week at a time.</p>
  <p class="sub">A flexible, research-informed yearly planning system for adults with ADHD, with space for changing priorities, imperfect weeks and fresh starts.</p></div>
  <div class="foot"><span>${N} pages</span><span>Fillable PDF</span><span>Informed by published research</span><span>Print or tablet</span></div></section>`);

  // 2 Quick start
  P.push(page(2, 'START HERE', 'A different kind of yearly planner.', `
  <p class="lead">Most planners expect a brain that remembers the plan and shows up every day. Not every ADHD brain works the same way, so <b>keep what helps and skip what doesn’t.</b> Set your direction once. Adapt it throughout the year.</p>
  <div class="hz">
   <div><span class="hl">YEAR</span><b>Direction</b><p>Once a year, about 30 min.</p><a href="#p4">Pages 4–8</a></div>
   <div><span class="hl">SEASON</span><b>Focus</b><p>Every 13 weeks, about 20 min. Up to 3 goals.</p><a href="#p9">Pages 9–19</a></div>
   <div><span class="hl">WEEK</span><b>Action</b><p>2 minutes: show up, note progress, pick the next action.</p><a href="#p10">Trackers</a></div>
  </div>
  <div class="box acc"><div class="lbl">Make the plan come back to you <em>${Y.sugg}</em></div>
   <div class="g4">${[1, 2, 3, 4].map(i => fld(`Season ${i} starts`, '')).join('')}</div>
   <div class="g2"><div class="f"><div class="lbl">My 2-minute weekly check: day and time <em>(alert optional)</em></div>${fl()}</div><div class="opts one">${cb()} I set my 4 season alerts${Y.ics}</div></div></div>
  <h3>Where am I?</h3>
  <div class="where"><a href="#p4"><b>Starting the year</b> pages 4–8</a><a href="#p9"><b>New season</b> pages 9, 12, 15, 18</a><a href="#p10"><b>Every week</b> tracker pages</a><a href="#p11"><b>Season over</b> review pages</a><a href="#p21"><b>Fell off?</b> page 21</a><a href="#p8"><b>Want an example?</b> page 8</a></div>
  <p class="small">Four seasons of 13 weeks are 364 days. The extra day (two in a leap year) is free: use it for the year-end review, or leave it empty.</p>
  <div class="tick">${cb()} I started. <em>(Yes, that counts.)</em></div>`));

  // 3 How it's built
  P.push(page(3, 'HOW IT’S BUILT', 'Planning can work differently for different brains.', `
  <p class="lead sm">Six design choices, each informed by research on ADHD. They are design choices, not a clinically tested treatment. Details and sources are on page 24.</p>
  ${[['Three horizons', 'Year for direction, season for focus, week for action. A shorter horizon may make goals feel more immediate.', 'Research-informed. The 13-week length is our design choice.'],
     ['At most three active goals', 'Less to hold in mind. Everything else waits on the Not Now list, so waiting isn’t abandoning.', 'Our design choice.'],
     ['An outcome and a minimum action', 'The outcome says what “done” is. The minimum action is for hard days, not the default.', 'Our design choice.'],
     ['If-then plans and cues at the point of use', 'In studies with children with ADHD, if-then plans helped self-control. Reminders may work best where the action happens.', 'Research-informed.'],
     ['A same-day reward', 'An immediate reward may help make a delayed goal more motivating.', 'Research-informed.'],
     ['Adjust, don’t just restart', 'Review decisions: continue, simplify, change, or release. Self-criticism is linked to worse mental health, so there is no catching up.', 'Research-informed. The four decisions are our design choice.']]
    .map((r, i) => `<div class="finding"><span class="num">${i + 1}</span><div><b>${r[0]}.</b> ${r[1]} <span class="tg">${r[2]}</span></div></div>`).join('')}`,
  `<div class="small">Informed by published research. Not medical advice, diagnosis or treatment. Many findings come from small studies, some with children.</div>`));

  // 4 Reflection
  P.push(page(4, 'YEAR · STEP 1 OF 5 · LOOK BACK · 10 MIN', 'Proof you can do things.', `
  <p class="lead sm">Before planning, collect evidence from ${Y.past}: big, small or tiny. Getting through a hard stretch counts.</p>
  <div class="grid g2">${area('Something I did or finished', '', 3)}${area('Something hard I got through', '', 3)}</div>
  <div class="grid g2">${area('Something I did more of than I expected', '', 3)}${area('What I want less of this year', '', 3)}</div>
  ${area('What helped? <em>a person, a time of day, a place, a deadline, music…</em>', 'You’ll use this on your goal pages.', 2, 'acc')}`,
  why('Expecting to succeed is linked to starting more easily, and low expectation is linked to procrastination in ADHD. This page is your evidence.')));

  // 5 Direction
  P.push(page(5, 'YEAR · STEP 2 OF 5 · DIRECT · 10 MIN', 'Where is this year heading?', `
  <p class="lead sm">Direction comes before goals. Short answers are fine. You can change them in any review.</p>
  ${[['What matters most to me this year?', 'health and financial stability'], ['What would make this year meaningful?', 'steady income, more energy'], ['What do I want to change?', 'inconsistent work and sleep'], ['What do I want to keep?', 'friendships, free time'], ['What am I deliberately not pursuing?', 'starting several new projects']]
    .map(([q, e]) => area(q, `e.g. ${e}`, 2, q.startsWith('What am I') ? 'acc' : '')).join('')}`,
  `<div class="small">The last question matters most. Choosing what not to do protects the rest.</div>`));

  // 6 Outcomes
  P.push(page(6, 'YEAR · STEP 3 OF 5 · OUTCOMES · 10 MIN', 'Keep the year in sight. Focus on this season.', `
  ${area('One year from now, I’d be glad if…', '', 2)}
  <p class="lead sm">Give each season one provisional focus. <b>Only Season 1 gets planned in detail.</b> Change any of these at any review.</p>
  ${SEASONS.map(([n]) => `<div class="srow"><span class="sn${n === 1 ? ' acc' : ''}">${n}</span><div class="box${n === 1 ? ' acc' : ''}"><div class="lbl">Season ${n} focus <em>${['now: plan in detail', 'provisional', 'provisional', 'provisional'][n - 1]}</em></div><div class="lines" style="min-height:60px"></div></div></div>`).join('')}
  <div class="opts one">${cb()} Each season focus supports my direction on page 5.</div>`));

  // 7 Not Now + commitments
  P.push(page(7, 'YEAR · STEP 4 OF 5 · PROTECT · 10 MIN', 'What waits, and what can’t.', `
  ${area('Not Now list', 'Good ideas that wait. Waiting isn’t abandoning. Review at each season change.', 5)}
  <div class="box"><div class="lbl">Real commitments and deadlines <em>These stay no matter how the plan changes.</em></div>
   <div class="ctab"><div class="ch"><span>What</span><span>By when</span><span>First step</span></div>${Array.from({ length: 6 }, () => `<div class="cr">${fl()}${fl()}${fl()}</div>`).join('')}</div></div>
  <div class="note"><b>Missed tracking?</b> Skip it. <b>Missed a real commitment?</b> Reassess it here, today.</div>`));

  // 8 Example
  P.push(page(8, 'EXAMPLE · SAM’S YEAR, FILLED IN', 'A finished plan, for a feel.', `
  <div class="box ex"><div class="lbl">Direction (page 5)</div><p class="hw">Matters most: health and steady income. Change: inconsistent work and sleep. Keep: friends and free time. Not pursuing: starting new projects.</p></div>
  <div class="box ex"><div class="lbl">Season 1, Goal 1 (page 9)</div><p class="hw"><b>Goal:</b> a steady sleep and work routine. <b>Done in 13 weeks:</b> in bed by 11:30 on 5 nights a week.<br>
   <b>Normal action:</b> phone on the charger at 10:45. <b>Minimum action:</b> phone on the charger in the hall. <b>Progress measure:</b> nights in bed by 11:30. <b>Recovery action:</b> next evening, charger first, nothing else.<br>
   <b>If</b> it’s 10:45 <b>then I</b> put the phone on the hall charger. <b>Reward:</b> a good coffee next morning.</p></div>
  <div class="box ex"><div class="lbl">Weekly tracker (page 10)</div>
   <div class="etab"><div class="eh"><span>Week</span><span>Showed up?</span><span>Progress</span><span>Next action</span></div>
   ${[['1', 1, '4 nights', 'Find a charger spot'], ['2', 1, '5 nights', 'Keep going'], ['3', 0, '—', 'Restart: charger first'], ['4', 1, '3 nights', 'Add the 10:45 alarm']].map(r => `<div class="er"><span>${r[0]}</span><span>${r[1] ? '✓ Yes' : 'Pause'}</span><span>${r[2]}</span><span>${r[3]}</span></div>`).join('')}</div>
   <p class="hw sm">Week 3 was a pause. Sam skipped the catch-up and restarted with the minimum action.</p></div>
  <div class="box ex"><div class="lbl">Season 1 review (page 11)</div><p class="hw">Reached “done”? <b>Partly</b> (4 of 5 nights). Decision: <b>Simplify.</b> Keep sleep, drop work blocks to 2 a week next season. One line added to the Year record (page 20).</p></div>`));

  // seasons
  const goalCard = (g, s) => `<div class="gc"><div class="gh"><span class="big sm">${g}</span><div class="f grow"><div class="lbl">Goal ${g}</div>${fl()}</div></div>
   <div class="r one">${fld('Done in 13 weeks looks like', 'something I can point to', 'acc')}</div>
   <div class="r">${fld('Normal action', 'e.g. 25 min, 3 times a week')}${fld('Minimum action', 'for hard days only')}</div>
   <div class="r">${fld('Progress I’ll measure', 'pages, nights, workouts…')}${fld('Recovery action', 'my way back in')}</div>
   <div class="r">${fld('If ______ then I ______', '')}${fld('Same-day reward', '')}</div></div>`;
  const goals = (n, pg) => page(pg, `SEASON ${n} · PLAN · 15 MIN`, `<span class="big">${n}</span> Season ${n}: goals`, `
   <div class="g2 head"><div class="f"><div class="lbl">Season ${n} starts</div>${fl()}</div><div class="f"><div class="lbl">Season focus (page 6)</div>${fl()}</div></div>
   <p class="lead sm">Up to three active goals. Everything else stays on the Not Now list (page 7). <b>Finished a goal early?</b> Move the next Not Now item into a free slot and start it in the tracker.</p>
   ${[1, 2, 3].map(g => goalCard(g)).join('')}`, '', nav(n));
  const tracker = (n, pg) => page(pg, `SEASON ${n} · WEEKLY · 2 MIN A WEEK`, `<span class="big">${n}</span> Season ${n}: weekly tracker`, `
   <div class="trk"><div class="tr th"><span>Wk</span>${[1, 2, 3].map(g => `<div class="tc"><div class="f grow"><div class="lbl">Goal ${g}: showed up? progress</div>${fl()}</div></div>`).join('')}<div class="tc"><b class="lbl">Next action</b></div></div>
   ${Array.from({ length: 13 }, (_, i) => `<div class="tr${i === 12 ? ' flex' : ''}"><span>${i === 12 ? '13' : i + 1}</span>${[1, 2, 3].map(() => `<div class="tc">${cb()}${fl('g')}</div>`).join('')}<div class="tc">${i === 12 ? `<em>Flex week: recover, reflect, transition (${n === 4 ? 'page 20' : 'next page'})</em>` : fl('g')}</div></div>`).join('')}</div>
   <div class="rule"><b>Your 2 minutes:</b> 1 Showed up? Tick the circle, leave it blank for a pause. 2 What moved? Write the number. 3 Next action: one small step. <b>Missed a weekly review? Skip it. Start with the current week. No catch-up.</b></div>`, '', nav(n));
  const decide = (g) => `<div class="gc dc"><div class="f grow"><div class="lbl">Goal ${g}</div>${fl()}</div><div class="drow"><span class="lbl">Reached “done”?</span>${opts(['Yes', 'Partly', 'Not yet'])}</div><div class="drow"><span class="lbl">Decision</span>${opts(['Continue', 'Simplify', 'Change approach', 'Replace or release'])}</div></div>`;
  const review = (n, pg, ttl, extra) => page(pg, `SEASON ${n} · REVIEW · 20 MIN IN THE FLEX WEEK`, `<span class="big">${n}</span> ${ttl}`, `
   <p class="lead sm">Short on energy? Do only the decisions, then add one line to the Year record (page 20). <b>Priorities changed completely?</b> Rewrite page 5 and re-pick this season’s goals. <b>Achieved nothing?</b> That is information: choose a decision and continue.</p>
   ${[1, 2, 3].map(decide).join('')}
   <div class="grid g2">${area('What worked, what didn’t', '', 2)}${area('What changed in my life or commitments', '', 2)}</div>
   ${extra}
   ${area('Next season: up to 3 goals', 'Pull from the Not Now list (page 7). Carry over only what still fits.', 2, 'acc')}`, '', nav(n));
  P.push(goals(1, 9), tracker(1, 10), review(1, 11, 'Season 1 review and transition', `<div class="box"><div class="lbl">Does my annual direction (page 5) still fit?</div>${opts(['Yes', 'Adjust it'])}</div>`));
  P.push(goals(2, 12), tracker(2, 13), review(2, 14, 'Season 2 review and midyear reset', `<div class="box"><div class="lbl">Half-year check <em>Progress against my annual outcomes (page 6)</em></div><div class="lines" style="min-height:60px"></div>${opts(['Direction still fits', 'Adjust direction', 'Re-plan the rest of the year'])}</div>`));
  P.push(goals(3, 15), tracker(3, 16), review(3, 17, 'Season 3 review and year-end focus', `<div class="box"><div class="lbl">Year-end focus <em>What is realistic for the last 13 weeks? Choose achievable outcomes.</em></div><div class="lines" style="min-height:60px"></div></div>`));
  P.push(goals(4, 18), tracker(4, 19));

  // 20 Annual review + year record
  P.push(page(20, 'YEAR · REVIEW · 30 MIN', 'Annual review and year record', `
  <p class="lead sm"><b>First, close Season 4</b> (your flex week). Do only the decisions if energy is low. Then the year.</p>
  ${[1, 2, 3].map(decide).join('')}
  <div class="box"><div class="lbl">Year record <em>One row per season, filled in at each review. Completed cycles add up here.</em></div>
   <div class="yrec">${SEASONS.map(([n]) => `<div class="yr"><span class="sn">${n}</span><div class="f grow"><div class="lbl">Focus and what happened</div>${fl()}</div>${opts(['Reached', 'Partly', 'Not yet'])}</div>`).join('')}</div></div>
  <div class="grid g2">${area('What I’m proud of', '', 1)}${area('What I learned about how I work', '', 1)}</div>
  <div class="grid g2">${area('What I keep for next year', '', 1)}${area('What I leave behind', '', 1)}</div>
  ${area('The year in one line', '', 1, 'acc')}
  <div class="note"><b>Finished the year?</b> Use this direction again or write a new one. Your Not Now list carries over. <b>Priorities changed completely?</b> Rewrite page 5.</div>`, '', nav('Y')));

  // 21 Restart
  P.push(page(21, 'ANY TIME · READ THIS LATER', 'Fell off? Start here.', `
  <p class="lead">You will have weeks, sometimes months, where nothing happens. Everyone does. The plan expects it. <b>Pause is part of the plan.</b></p>
  <h3>Back after a gap? Resume here</h3>
  <div class="restart">
   <div><span class="num sage">1</span><span><b>Skip missed tracking.</b> Don’t backfill. Start with the current week.</span></div>
   <div><span class="num sage">2</span><span><b>Reassess commitments.</b> Open page 7. Anything with a real deadline gets a next action today.</span></div>
   <div><span class="num sage">3</span><span><b>Do the minimum action</b> for one goal and tick this week.</span></div>
   <div class="long"><span class="num sage">!</span><span><b>Away for 8 weeks or more, or missed a whole season?</b> Don’t resume mid-season. Do only the decisions on the next review page, write today’s date as the start of a new season, and begin there. Earlier records stay on page 20. Nothing is lost.</span></div></div>
  <h3>What is the plan telling you?</h3>
  <div class="dec"><div><b>The plan works.</b> Continue.</div><div><b>It’s overwhelming.</b> Simplify.</div><div><b>It isn’t producing results.</b> Change the approach.</div><div><b>It no longer matters.</b> Replace or release it.</div></div>
  <div class="grid g2">${area('A kind thing I’ll say to myself when I fall off', '', 2)}${area('Someone I can tell when I restart', '', 2)}</div>
  <div class="log"><div class="lbl">Restart log <em>no dates · tick one each time you come back</em></div><div class="ticks">${Array.from({ length: 12 }, () => cb()).join('')}</div><p class="note">Coming back is the skill.</p></div>`,
  why('Self-criticism is linked to worse mental health in adults with ADHD, so this page asks for adjusting, not catching up.')).replace('class="page"', 'class="page restartpage"'));

  // 22 Cards
  P.push(page(22, 'CUT OUT · REMINDER CARDS', 'Put the plan where it happens.', `
  <p class="lead sm">Copy your if-then plans onto these cards. Cut them out. Put each one exactly where the “if” happens: the mirror, the laptop, the fridge, the front door, inside your wallet.</p>
  <div class="cards">${Array.from({ length: 6 }, () => `<div class="card"><div><b>IF</b>${fl()}</div><div><b>THEN I</b>${fl()}</div><em>Put me: ______________</em></div>`).join('')}</div>
  <div class="note">Tablet user? Screenshot a card and set it as a reminder at the right time or place.</div>`));

  // 23 Wallpaper + reminders
  P.push(page(23, 'YOUR PHONE', 'Your season, where you actually look.', `
  <div class="two"><div>
  <ol class="steps tight"><li>Open <b>Lockscreen-Wallpaper-Editor.html</b> in any browser (in the Extras folder).</li><li>Type your word, the season, <b>one</b> main outcome, your next action and one if-then.</li><li>Tap Download, then set the image as your lock screen.</li><li><b>Update it at the start of every season</b>, or when priorities change.</li></ol>
  <p class="note">A picture you see every day fades into the background. Changing it each season brings it back.</p>
  <p class="note"><b>Season alerts:</b> ${Y.icsLong}</p>
  <p class="note"><b>Word ideas:</b> steady · enough · finish · gentle · show up · simple · brave</p>
  <p class="done">Your direction is set. Your first season is ready. ${cb()}</p></div>
  <div class="phone"><div class="word">STEADY</div><div class="s">My current season</div><div class="o"><i>My main outcome</i><span>Finish the first draft.</span></div><div class="o"><i>My next action</i><span>Write one paragraph.</span></div><div class="it">If I feel overwhelmed, I’ll write one sentence.</div><div class="pp">Progress, not perfection.</div></div></div>`));

  // 24 References
  const ref = (a, t, j, doi) => `<li>${a} ${t} <i>${j}</i>${doi ? ` <a href="https://doi.org/${doi}">doi.org/${doi}</a>` : ''}</li>`;
  P.push(page(24, 'SOURCES · FOR THE CURIOUS', 'What the research says, and what it doesn’t.', `
  <table class="ct"><tr><th>Basis</th><th>Design choice</th><th>What research supports</th><th>Limits</th></tr>
  <tr><td><b>Research-informed</b></td><td>Shorter horizons, visible time</td><td>Time-perception differences in ADHD are reported across studies [1].</td><td>No study tests a 13-week season.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Same-day reward</td><td>Stronger preference for small, immediate rewards in ADHD [2].</td><td>Lab choice tasks, not planners.</td></tr>
  <tr><td><b>Research-informed</b></td><td>If-then plans, cues at point of use</td><td>Helped self-control in children with ADHD [4, 5, 6]. Barkley’s framework stresses supports at the point of performance [9].</td><td>Mostly children, small samples.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Goals that feel doable</td><td>Lower expectancy partly explains ADHD–procrastination links [3].</td><td>Correlational. “About 70%” is our rule of thumb, not an established threshold.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Adjust, don’t catch up</td><td>Low self-compassion contributes to worse mental health in adults with ADHD [7].</td><td>Survey study; no test of this workbook.</td></tr>
  <tr><td><b>Research-informed</b></td><td>Change each season</td><td>Novelty processing differs in adult ADHD [8].</td><td>Brain-imaging study; indirect link to planning.</td></tr>
  <tr><td><b>Our design choice</b></td><td>13-week seasons, 3-goal cap, flex week, four review decisions, 2-minute weekly check</td><td>No research test of these specifics.</td><td>Sensible defaults. Change them if they don’t fit you.</td></tr></table>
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
.lines{flex:1;background:repeating-linear-gradient(transparent 0 29px,var(--line) 29px 30px)}
.fl{height:26px;border-bottom:1px solid var(--line);flex:1}.f{display:flex;flex-direction:column}.f.grow{flex:1}.fl.acc{border-color:var(--acc)}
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
.tr{display:grid;grid-template-columns:30px 1fr 1fr 1fr 1.25fr;flex:1;border-top:1px solid var(--line);font:600 8.5pt Inter}.tr.th{border-top:none;background:var(--fill);flex:none;padding:4px 0}.tr>span{display:flex;align-items:center;justify-content:center;color:var(--soft)}
.tc{display:flex;align-items:center;gap:4px;padding:0 6px;border-left:1px solid var(--line)}.tc .cb{margin:0}.tc .fl{height:20px}.tr.flex{background:var(--fill)}.tc em{font:400 8pt Inter;color:var(--soft)}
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
.cover .foot{display:flex;gap:20px;flex-wrap:wrap;font:500 8.5pt Inter;letter-spacing:.06em;text-transform:uppercase;color:#a39d91;border-top:1px solid #4a4742;padding-top:14px}`;
const INK = `.page,.restartpage{background:#fff!important}.cover{background:#fff!important;color:var(--ink)}.cover .kicker,.cover .foot{color:var(--soft)}.cover .mid h1{color:var(--acc)}.cover .sub{color:var(--ink)}.cover .foot{border-color:var(--line)}
.why,.ex,.rule,.tr.th,.tr.flex{background:#fff!important;border:1px solid var(--line)}.phone{background:#fff;color:var(--ink);border:2px solid var(--ink)}.phone .word,.phone .o i{color:var(--acc)}.phone .s,.phone .it,.phone .pp{color:var(--soft)}`;

const EDITIONS = {
  '2027': { yr: ' · 2027', past: '2026', sugg: 'Suggested: 4 Jan · 5 Apr · 5 Jul · 4 Oct 2027', ics: ' (or import Season-Reminders-2027.ics from Extras)', icsLong: 'import <b>Season-Reminders-2027.ics</b> (Extras) for the four season starts. A weekly alert is optional: <b>Optional-Weekly-Check-2027.ics</b>.' },
  'Undated': { yr: '', past: 'the past year', sugg: 'Starting mid-year? Season 1 starts today.', ics: '', icsLong: 'follow <b>Reminder-Setup-Guide.pdf</b> (Extras) to add four season alerts. A weekly alert is optional.' },
};
const doc = (Y, h, ink) => `<!doctype html><html><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', `:root{--h:${h};`)}${ink ? INK : ''}</style></head><body>${makePages(Y).join('')}</body></html>`;

async function addFields(pdfPath, rects, pageHpt) {
  const pdf = await PDFDocument.load(fs.readFileSync(pdfPath)); const form = pdf.getForm(); const pages = pdf.getPages();
  let k = 0;
  for (const r of rects) {
    const pg = pages[r.page]; const H = pg.getHeight();
    const x = r.x * .75, w = r.w * .75, h = r.h * .75, y = H - (r.y + r.h) * .75;
    const name = `f${r.page + 1}_${k++}`;
    if (r.kind === 'cb') { const c = form.createCheckBox(name); c.addToPage(pg, { x, y, width: w, height: h, borderWidth: 0, backgroundColor: undefined }); }
    else { const t = form.createTextField(name); if (r.multi) t.enableMultiline(); t.addToPage(pg, { x, y: y + 1, width: w, height: Math.max(h - 1, 12), borderWidth: 0, backgroundColor: undefined, textColor: rgb(.17, .16, .15) }); try { t.setFontSize(10); } catch (e) {} }
  }
  // clean checkbox appearance: Off = nothing (the printed circle shows), On = filled dot
  for (const f of form.getFields()) if (f.constructor.name === 'PDFCheckBox') for (const w of f.acroField.getWidgets()) {
    const r = w.getRectangle(), bb = [0, 0, r.width, r.height], c = Math.min(r.width, r.height) / 2 - 3.2, k = 0.5523 * c, cx = r.width / 2, cy = r.height / 2;
    const mk = (content) => pdf.context.register(pdf.context.stream(content, { Type: 'XObject', Subtype: 'Form', BBox: bb }));
    const on = mk(`0.17 0.16 0.15 rg ${cx + c} ${cy} m ${cx + c} ${cy + k} ${cx + k} ${cy + c} ${cx} ${cy + c} c ${cx - k} ${cy + c} ${cx - c} ${cy + k} ${cx - c} ${cy} c ${cx - c} ${cy - k} ${cx - k} ${cy - c} ${cx} ${cy - c} c ${cx + k} ${cy - c} ${cx + c} ${cy - k} ${cx + c} ${cy} c f`);
    const off = mk('');
    const onName = f.acroField.getOnValue() || PDFName.of('Yes');
    const n = pdf.context.obj({}); n.set(PDFName.of('Off'), off); n.set(onName, on);
    const ap = pdf.context.obj({}); ap.set(PDFName.of('N'), n); w.dict.set(PDFName.of('AP'), ap);
  }
  // no visible borders/backgrounds: the printed lines and circles are the visual; fields are invisible overlays
  for (const f of form.getFields()) for (const w of f.acroField.getWidgets()) { w.dict.set(PDFName.of('MK'), pdf.context.obj({})); w.dict.set(PDFName.of('Border'), pdf.context.obj([0, 0, 0])); w.dict.delete(PDFName.of('BS')); }
  fs.writeFileSync(pdfPath, await pdf.save());
}

(async () => {
  const b = await chromium.launch();
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  for (const [ed, Y] of Object.entries(EDITIONS)) for (const [size, h, vw, vh] of [['Letter', '11in', 816, 1056], ['A4', '297mm', 794, 1123]]) for (const ink of [false, true]) {
    const name = `ADHD-Year-Method-${ed}-${size}${ink ? '-InkSaver' : ''}`;
    const p = await b.newPage({ viewport: { width: vw, height: vh } }); await p.setContent(doc(Y, h, ink)); await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((e, i) => { const b = e.querySelector('.body'); const pf = e.querySelector('.pf'); const bad = e.scrollHeight > e.clientHeight + 1 || (b && b.scrollHeight > b.clientHeight + 1) || (pf && pf.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom - 8); return bad ? i + 1 : 0; }).filter(Boolean));
    if (over.length) console.log(name, 'OVERFLOW pages', over.join(','));
    const rects = ink ? [] : await p.evaluate(() => [...document.querySelectorAll('.page')].flatMap((pg, pi) => { const t = pg.getBoundingClientRect().top; return [...pg.querySelectorAll('.lines,.fl,.cb')].filter(e => !e.closest('.ex,.etab,.phone,.ticks,.log,.opts') || e.classList.contains('fl') && !e.closest('.ex,.etab')).map(e => { const r = e.getBoundingClientRect(); return { page: pi, x: r.left, y: r.top - t, w: r.width, h: r.height, kind: e.classList.contains('cb') ? 'cb' : 'text', multi: e.classList.contains('lines') }; }).filter(r => r.w > 9 && r.h > 9); }));
    const pdfOut = path.join(dir('Print-and-Annotate', ed), name + '.pdf');
    await p.pdf({ path: pdfOut, format: size, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    if (!ink) { const fp = path.join(dir('Fillable', ed), name + '-Fillable.pdf'); fs.copyFileSync(pdfOut, fp); await addFields(fp, rects); }
    await p.close();
  }
  await b.close();

  // Wallpaper editor (standalone HTML, exports 1170x2532 PNG)
  fs.writeFileSync(path.join(dir('Extras'), 'Lockscreen-Wallpaper-Editor.html'), `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lock-screen wallpaper editor</title>
<style>@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
body{margin:0;font:15px Inter,system-ui,sans-serif;background:#FBF8F3;color:#2B2A28;display:flex;flex-wrap:wrap;gap:28px;padding:24px;justify-content:center}
form{display:flex;flex-direction:column;gap:12px;width:320px}label{font-weight:600;font-size:13px;display:flex;flex-direction:column;gap:4px}
input{font:inherit;padding:9px 10px;border:1px solid #D9D3C8;border-radius:8px;background:#fff}button{font:600 15px Inter,system-ui;background:#C8643B;color:#fff;border:0;border-radius:10px;padding:12px;cursor:pointer}
canvas{width:300px;height:649px;border-radius:26px;box-shadow:0 2px 12px #0003}h1{font:600 24px Fraunces,serif;margin:0}p{margin:0;color:#6F6A61;font-size:13px}</style></head><body>
<form id="f"><h1>Lock-screen wallpaper</h1><p>Type, check the preview, download. Update it at the start of each season.</p>
<label>Word for the year<input name="word" value="STEADY" maxlength="14"></label><label>My current season<input name="season" value="Season 1" maxlength="30"></label>
<label>My main outcome (just one)<input name="outcome" value="Finish the first draft." maxlength="70"></label><label>My next action<input name="action" value="Write one paragraph." maxlength="70"></label>
<label>If-then<input name="ifthen" value="If I feel overwhelmed, I’ll write one sentence." maxlength="90"></label><label>Closing line<input name="close" value="Progress, not perfection." maxlength="40"></label>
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
function draw(){const v=Object.fromEntries(new FormData(f));x.fillStyle='#2B2A28';x.fillRect(0,0,W,2532);x.textAlign='center';x.textBaseline='alphabetic';
 const word=(v.word||'').trim().toUpperCase();if(word){const o=oneLine(word,'Fraunces','400',190,70,980);x.fillStyle='#F3C9A8';x.font='400 '+o.sz+'px Fraunces';x.fillText(o.t,CX,900);}
 const season=(v.season||'').trim();if(season){const o=oneLine(season,'Fraunces','italic 400',44,28,980);x.fillStyle='#cfc8bb';x.font='italic '+o.sz+'px Fraunces';x.fillText(o.t,CX,985);}
 let y=1170;
 [['MY MAIN OUTCOME',v.outcome],['MY NEXT ACTION',v.action]].forEach(([k,t])=>{t=(t||'').trim();if(!t)return;
  x.fillStyle='#F3C9A8';x.font='600 30px Inter, sans-serif';x.fillText(k,CX,y);
  const r=fit(t,'Fraunces','500',[64,56,50,44,40],900,2);x.fillStyle='#FBF8F3';x.font='500 '+r.sz+'px Fraunces';
  let yy=y+80;r.L.forEach(l=>{x.fillText(l,CX,yy);yy+=Math.round(r.sz*1.22);});y=yy+50;});
 const it=(v.ifthen||'').trim();if(it){const r=fit(it,'Fraunces','italic 400',[44,40,36,32,28],880,3);x.fillStyle='#e9e3d8';x.font='italic '+r.sz+'px Fraunces';
  let yy=y+20;r.L.forEach(l=>{x.fillText(l,CX,yy);yy+=Math.round(r.sz*1.3);});}
 const cl=(v.close||'').trim().toUpperCase();if(cl){const o=oneLine(cl,'Inter, sans-serif','600',28,18,900);x.fillStyle='#8d867a';x.font='600 '+o.sz+'px Inter, sans-serif';x.fillText(o.t,CX,2120);}}
document.fonts.load('400 190px Fraunces').then(draw);f.addEventListener('input',draw);
document.getElementById('dl').onclick=()=>{const a=document.createElement('a');a.download='my-lockscreen.png';a.href=c.toDataURL('image/png');a.click();};
</script></body></html>`);

  // Calendar files (2027): 4 season starts (default) + 1 optional recurring weekly check
  const ev = (uid, d, sum, rrule) => `BEGIN:VEVENT\nUID:${uid}@adhd-year-method\nDTSTAMP:20261205T000000Z\nDTSTART;VALUE=DATE:${d}\n${rrule ? rrule + '\n' : ''}SUMMARY:${sum}\nBEGIN:VALARM\nTRIGGER:PT9H\nACTION:DISPLAY\nDESCRIPTION:${sum}\nEND:VALARM\nEND:VEVENT`;
  const cal = (...e) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ADHD Year Method//EN', ...e, 'END:VCALENDAR'].join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(dir('Extras'), 'Season-Reminders-2027.ics'), cal(
    ev('s1', '20270104', 'Season 1 starts: open the Year Method (page 9)'), ev('s2', '20270405', 'Season 2 starts: review first (page 11), then page 12'),
    ev('s3', '20270705', 'Season 3 starts: midyear check (page 14), then page 15'), ev('s4', '20271004', 'Season 4 starts: review (page 17), then page 18')));
  fs.writeFileSync(path.join(dir('Extras'), 'Optional-Weekly-Check-2027.ics'), cal(
    ev('wk', '20270104', 'Weekly 2 minutes: showed up? what moved? next action', 'RRULE:FREQ=WEEKLY;COUNT=52')));

  // Standalone guides (Letter): START HERE and Reminder-Setup-Guide
  const guide = async (file, body) => {
    const pg = await (await chromium.launch()).newPage({ viewport: { width: 816, height: 1056 } });
    await pg.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css.replace(':root{', ':root{--h:11in;')}.page{height:auto;min-height:11in;page-break-after:auto}table{border-collapse:collapse;width:100%;font-size:10pt}td,th{text-align:left;padding:6px 10px 6px 0;border-bottom:1px solid var(--line);vertical-align:top}th{font:600 8pt Inter;color:var(--soft)}pre{font:9.5pt/1.5 'DejaVu Sans Mono',monospace;background:var(--fill);padding:12px;border-radius:8px}ul{padding-left:18px;display:flex;flex-direction:column;gap:6px}</style></head><body>${body}</body></html>`);
    await pg.evaluate(() => document.fonts.ready);
    await pg.pdf({ path: file, format: 'Letter', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await pg.context().browser().close();
  };
  await guide(path.join(PKG, 'START HERE.pdf'), `<section class="page"><header><span class="kicker">START HERE</span></header><h1>The ADHD Year Method</h1>
   <p class="lead">One direction. Four seasons. One week at a time. This page tells you which file to open.</p>
   <h3>Which file do I open?</h3>
   <table><tr><th>I want to…</th><th>Open</th></tr>
   <tr><td>Type on a computer or tablet (PDF reader with forms)</td><td><b>Fillable/</b> folder</td></tr>
   <tr><td>Write with a stylus in GoodNotes, Notability or similar</td><td><b>Print-and-Annotate/</b> folder</td></tr>
   <tr><td>Print it</td><td><b>Print-and-Annotate/</b>. Choose <b>InkSaver</b> to skip the dark cover and tinted backgrounds.</td></tr>
   <tr><td>Start in January 2027</td><td>The <b>2027</b> folder</td></tr>
   <tr><td>Start in any other month, or reuse next year</td><td>The <b>Undated</b> folder. Season 1 starts the day you begin.</td></tr>
   <tr><td>Use US Letter or A4 paper</td><td>The file name says <b>Letter</b> or <b>A4</b>.</td></tr></table>
   <h3>The first 30 minutes</h3>
   <ul><li><b>Pages 4–8</b> set your direction for the year: look back, direction, outcomes, Not Now list, commitments. Page 8 is a finished example.</li>
   <li><b>Page 9</b> plans Season 1 (up to three goals). Page 10 is the weekly tracker: two minutes a week.</li>
   <li><b>Page 2</b> has a contents map with links. Every page links back to it, and to <b>page 21</b> if you fall off.</li></ul>
   <h3>Extras</h3>
   <ul><li><b>Lockscreen-Wallpaper-Editor.html</b>: open it in any browser, type your season and one outcome, download a lock-screen image. Update it each season.</li>
   <li><b>Season-Reminders-2027.ics</b>: four season-start alerts for your calendar (2027 edition). <b>Optional-Weekly-Check-2027.ics</b> adds a weekly alert, only if you want it.</li>
   <li><b>Reminder-Setup-Guide.pdf</b>: how to set your own repeating reminders (Undated edition).</li></ul>
   <h3>Honest notes</h3>
   <p class="note">Informed by published research, not clinically tested. Not medical advice, diagnosis or treatment. Not every ADHD brain works the same way: keep what helps and skip what doesn’t. Sources are on page 24. If a file doesn’t work on your device, message us and we’ll fix it. © 2026 · For personal use only.</p></section>`);
  await guide(path.join(dir('Extras'), 'Reminder-Setup-Guide.pdf'), `<section class="page"><header><span class="kicker">EXTRAS</span></header><h1>Set your own reminders</h1>
   <p class="lead">The plan only works if you come back to it. Two small alerts are enough. Skip the weekly one if notifications already wear you out.</p>
   <h3>1. Four season alerts (recommended)</h3>
   <p class="note">Write your four season start dates on page 2. Seasons are 13 weeks (91 days) apart. Example: if Season 1 starts on 6 Sept, the next ones start on 6 Dec, 7 Mar and 6 Jun.</p>
   <pre>Title:  Season starts: do the review, then plan the season
Repeat: every 13 weeks (or add each date by hand)
Alert:  morning of the day</pre>
   <h3>2. Weekly 2-minute check (optional)</h3>
   <pre>Title:  Weekly 2 minutes: showed up? what moved? next action
Repeat: weekly, on the day and time you chose on page 2</pre>
   <h3>Where to set them</h3>
   <table><tr><th>App</th><th>How</th></tr>
   <tr><td>Google Calendar</td><td>Create event → set the date → “Does not repeat” menu → <b>Custom…</b> → repeat every <b>13 weeks</b> (or every 1 week) → add a notification.</td></tr>
   <tr><td>Apple Calendar / Reminders</td><td>New event or reminder → Repeat → <b>Custom</b> → Frequency <b>Weekly</b>, every <b>13</b> weeks (or 1) → set an alert.</td></tr>
   <tr><td>Android clock or reminders</td><td>New reminder → set the date and time → Repeat → <b>Custom</b> → every 13 weeks (or weekly).</td></tr>
   <tr><td>The 2027 edition</td><td>Import <b>Season-Reminders-2027.ics</b> (and optionally <b>Optional-Weekly-Check-2027.ics</b>) by opening the file or using “Import” in your calendar.</td></tr></table>
   <h3>If you miss an alert</h3>
   <p class="note">Nothing breaks. Open page 21, do the minimum action, and start from the current week.</p></section>`);
  console.log('done');
})();
