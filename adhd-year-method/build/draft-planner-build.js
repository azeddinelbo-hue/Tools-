// Builds the "2026 → 2027 Reset Kit" (ADHD-friendly) as HTML, then PDF.
// Usage: node build.js  → out/reset-kit.html, out/Reset-Kit-2027-Letter.pdf, out/Reset-Kit-2027-A4.pdf
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OUT = path.join(__dirname, '..', 'out');
fs.mkdirSync(OUT, { recursive: true });

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW = ['M','T','W','T','F','S','S'];
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const mondayIndex = (y, m, d) => (new Date(y, m, d).getDay() + 6) % 7;

const lines = (n) => `<div class="lines" style="min-height:${n*30}px"></div>`;
const box = (label, n, extra = '') => `<div class="box ${extra}"><div class="lbl">${label}</div>${lines(n)}</div>`;

function page(num, title, kicker, body, tip) {
  return `<section class="page">
    <header><span class="kicker">${kicker}</span><span class="pn">${num}</span></header>
    <h1>${title}</h1>
    <div class="body">${body}</div>
    ${tip ? `<footer class="tip"><b>Brain tip</b> ${tip}</footer>` : '<footer></footer>'}
  </section>`;
}

const pages = [];
let n = 0;
const add = (...a) => pages.push(page(++n, ...a));

// --- Cover (custom) ---
pages.push(`<section class="page cover">
  <div class="cover-top">ADHD-friendly · print or tablet</div>
  <div class="cover-mid">
    <div class="yr">2026<span>→</span>2027</div>
    <div class="ttl">The Reset Kit</div>
    <p class="sub">Close one year. Open the next.<br>One small page at a time.</p>
  </div>
  <div class="cover-bot"><div>Year review</div><div>3 goals, not 30</div><div>12 habit trackers</div><div>Quarterly check-ins</div></div>
</section>`);
n++;

// --- How to use ---
add('How to use this kit', 'Start here', `
  <ol class="rules">
    <li><b>One page per sitting.</b> 10 minutes is enough. Set a timer.</li>
    <li><b>Messy counts.</b> Bullet points, single words or doodles are all fine.</li>
    <li><b>Skip anything.</b> Empty boxes are allowed. This isn't homework.</li>
    <li><b>Do the review first</b> (pages 3–8), then plan 2027 (pages 9–15).</li>
    <li><b>Use the trackers</b> for 1–3 habits at most. Fewer habits, more wins.</li>
  </ol>
  <div class="contents">
    <div><b>Part 1 · Look back</b><span>2026 month by month · Wins · Energy map · Lessons · Let it go</span></div>
    <div><b>Part 2 · Look ahead</b><span>Word of the year · 3 goals · Goal cards · Year at a glance</span></div>
    <div><b>Part 3 · Keep going</b><span>12 monthly habit trackers · Quarterly check-ins · Brain dump · Done list</span></div>
  </div>
  <div class="grid g3 mt">${box('I\'ll do this kit on (day + time)', 3)}${box('I\'ll keep it where I can see it:', 3)}${box('My reward after Part 1', 3)}</div>`,
  'Brains love finishing things. Tick a box on this page right now: <span class="cb"></span> I started.');

// --- Part 1 ---
add('2026, month by month', 'Part 1 · Look back', `
  <p class="lead">One word or one memory per month. Flip through your photos if you get stuck.</p>
  <div class="grid g3">${MONTHS.map(m => `<div class="cell"><div class="lbl">${m}</div>${lines(3)}</div>`).join('')}</div>`,
  "Can't remember a month? Write \"?\" and move on.");

add('Wins (yes, all of them)', 'Part 1 · Look back', `
  <p class="lead">Big, small and tiny all count. Did you survive a hard week? Write it down.</p>
  <div class="grid g2">
    ${box('Things I did', 7)}${box('Things I learned', 7)}
    ${box('Hard things I got through', 7)}${box('Moments I felt proud', 7)}
  </div>`,
  'Aim for 10 wins total. Your brain remembers the misses, so this page is the counterweight.');

add('Energy map', 'Part 1 · Look back', `
  <p class="lead">What gave you energy in 2026, and what took it away?</p>
  <div class="grid g2">${box('⚡ Gave me energy', 10, 'up')}${box('🪫 Drained me', 10, 'down')}</div>
  <div class="grid g2 mt nogrow">${box('People I want more of', 3)}${box('Places, apps and habits to reduce', 3)}</div>`,
  "Patterns matter more than any single item. Circle anything that shows up twice.");

add('Lessons', 'Part 1 · Look back', `
  <div class="stack">
    ${box('What worked for me (keep doing)', 4)}
    ${box("What didn't work (stop or change)", 4)}
    ${box('What I know about my brain now', 4)}
    ${box('Advice to me, one year ago', 3)}
  </div>`, '');

add('Let it go', 'Part 1 · Look back', `
  <p class="lead">Unfinished projects, guilt, abandoned plans, "shoulds". Write each one down, then cross it out.</p>
  <div class="letgo">${'<div class="lg"><span class="cb"></span><div class="ln"></div></div>'.repeat(14)}</div>`,
  'Crossing out an old goal is a decision, not a failure. It frees up space for 2027.');

add('2026 in one sentence', 'Part 1 · Look back', `
  <div class="big-q"><div class="lbl">If 2026 were a book chapter, its title would be…</div>${lines(2)}</div>
  <div class="big-q"><div class="lbl">In one sentence, 2026 was the year I…</div>${lines(3)}</div>
  <div class="big-q"><div class="lbl">The biggest surprise of 2026 was…</div>${lines(2)}</div>
  <div class="big-q"><div class="lbl">One thing from 2026 I'm taking into 2027…</div>${lines(2)}</div>
  <div class="rating"><div class="lbl">Rate 2026 (no judgement)</div><div class="dots">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<span>${i}</span>`).join('')}</div></div>
  <div class="done-badge">Part 1 done <span class="cb"></span></div>`,
  'Celebrate this one: you just finished an entire year review.');

// --- Part 2 ---
add('Word of the year', 'Part 2 · Look ahead', `
  <p class="lead">One word to come back to when you feel lost. Some examples: <i>steady, enough, finish, gentle, bold, simple, show up.</i></p>
  <div class="word"><div class="lbl">My 2027 word</div><div class="wordline"></div></div>
  <div class="grid g2">${box('Why this word', 5)}${box('When I feel off track, this word reminds me to…', 5)}</div>`, '');

add('How I want 2027 to feel', 'Part 2 · Look ahead', `
  <p class="lead">Picture 31 December 2027. What is true?</p>
  <div class="grid g2">
    ${box('My days feel…', 4)}${box('My body feels…', 4)}
    ${box('My work / study feels…', 4)}${box('My relationships feel…', 4)}
    ${box('My money feels…', 4)}${box('My home feels…', 4)}
  </div>`, "Feelings first, goals second. A goal that doesn't create the feeling isn't the right goal.");

add('Three goals. Not thirty.', 'Part 2 · Look ahead', `
  <p class="lead">Brain-dump every goal on the left. Then circle only 3 and copy them to the right.</p>
  <div class="split">
    <div class="box"><div class="lbl">Everything I could do in 2027</div>${lines(16)}</div>
    <div class="three">${[1,2,3].map(i=>`<div class="g"><div class="num">${i}</div>${lines(2)}</div>`).join('')}</div>
  </div>`,
  'Three goals you actually finish beat ten you abandon in February.');

[1,2,3].forEach(i => add(`Goal card ${i}`, 'Part 2 · Look ahead', `
  <div class="goal-head"><div class="num">${i}</div><div class="wordline"></div></div>
  <div class="grid g2">
    ${box('Why it matters to me', 4)}
    ${box('Done looks like… (be specific)', 4)}
    ${box('The tiniest first step (under 5 minutes)', 3)}
    ${box('Likely obstacle → my if-then plan', 3)}
  </div>
  <div class="milestones"><div class="lbl">Milestones</div>
    <div class="q4">${['Q1 · Jan–Mar','Q2 · Apr–Jun','Q3 · Jul–Sep','Q4 · Oct–Dec'].map(q=>`<div><span>${q}</span>${lines(3)}</div>`).join('')}</div>
  </div>`,
  i === 1 ? 'If-then plans work: "If I skip a day, then I do 2 minutes the next morning."' : ''));

// Year at a glance 2027
const miniCal = (y, m) => {
  let cells = '';
  const off = mondayIndex(y, m, 1);
  for (let k = 0; k < off; k++) cells += '<i></i>';
  for (let d = 1; d <= daysIn(y, m); d++) cells += `<i>${d}</i>`;
  return `<div class="mini"><div class="mt">${MONTHS[m]}</div><div class="mg">${DOW.map(d=>`<b>${d}</b>`).join('')}${cells}</div></div>`;
};
add('2027 at a glance', 'Part 2 · Look ahead', `
  <div class="grid g3 cal">${MONTHS.map((_, m) => miniCal(2027, m)).join('')}</div>`,
  'Circle birthdays, trips and deadlines now. Future you will thank you.');

// --- Part 3: monthly habit trackers ---
MONTHS.forEach((m, mi) => {
  const days = daysIn(2027, mi);
  const head = Array.from({ length: days }, (_, d) => `<b class="${mondayIndex(2027, mi, d + 1) >= 5 ? 'we' : ''}">${d + 1}</b>`).join('');
  const row = Array.from({ length: days }, (_, d) => `<i class="${mondayIndex(2027, mi, d + 1) >= 5 ? 'we' : ''}"></i>`).join('');
  add(`${m} 2027`, 'Part 3 · Habit tracker', `
    <div class="ht" style="--days:${days}">
      <div class="hh"><span>Habit</span>${head}</div>
      ${[1,2,3,4,5,6,7].map(()=>`<div class="hr"><span class="hn"></span>${row}</div>`).join('')}
    </div>
    <div class="grid g3 mt nogrow">
      ${box('This month, my focus is…', 3)}${box('Best moment', 3)}${box('Next month I\'ll adjust…', 3)}
    </div>
    <div class="mood"><div class="lbl">Energy this month</div><div class="dots">${['😴','😐','🙂','😄','⚡'].map(e=>`<span>${e}</span>`).join('')}</div></div>`,
    mi === 0 ? 'Missed a day? Never miss twice. A gap is not a reset.' : '');
});

// Quarterly check-ins
add('Quarterly check-ins', 'Part 3 · Keep going', `
  <div class="grid g2">${['Q1 · end of March','Q2 · end of June','Q3 · end of September','Q4 · end of December'].map(q=>`
    <div class="box"><div class="lbl">${q}</div>
      <div class="mini-q">Goals still right? <span class="yn">yes / tweak / drop</span></div>
      <div class="mini-q">Best thing so far</div>${lines(2)}
      <div class="mini-q">One change for next quarter</div>${lines(2)}
    </div>`).join('')}</div>`,
  'Put 4 reminders in your phone calendar right now: 31 Mar, 30 Jun, 30 Sep, 31 Dec.');

add('Brain dump', 'Part 3 · Keep going', `<div class="dotgrid"></div>`, 'Get it out of your head so it stops looping.');

add('Done list', 'Part 3 · Keep going', `
  <p class="lead">A to-do list shows what's left. A done list shows what you did. Keep adding to it all year.</p>
  <div class="letgo two">${'<div class="lg"><span class="cb on"></span><div class="ln"></div></div>'.repeat(30)}</div>`,
  "Read this page on a bad day.");

// --- CSS ---
const css = `
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'fonts','fraunces.woff2')).toString('base64')}) format('woff2');font-weight:300 900}
:root{--paper:#FBF8F3;--ink:#2B2A28;--soft:#8A857C;--line:#D9D3C8;--accent:#C8643B;--sage:#7C9A82;--fill:#F2ECE2}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--paper)}
body{font-family:Inter,sans-serif;color:var(--ink);font-size:10.5pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:var(--pw);height:var(--ph);padding:0.55in 0.6in 0.5in;display:flex;flex-direction:column;page-break-after:always;overflow:hidden;background:var(--paper);position:relative}
header{display:flex;justify-content:space-between;font-size:8pt;letter-spacing:.12em;text-transform:uppercase;color:var(--soft);margin-bottom:10pt}
.pn{font-variant-numeric:tabular-nums}
h1{font-family:Fraunces,serif;font-weight:600;font-size:28pt;line-height:1.1;margin-bottom:12pt;letter-spacing:-.01em}
.body{flex:1;display:flex;flex-direction:column;min-height:0}
.lead{color:var(--soft);margin-bottom:12pt;line-height:1.45;max-width:5.6in}
footer.tip{margin-top:10pt;padding:9pt 12pt;background:var(--fill);border-radius:8pt;font-size:9pt;line-height:1.4;color:#5a564f}
footer.tip b{color:var(--accent);margin-right:6pt;text-transform:uppercase;font-size:7.5pt;letter-spacing:.1em}
.lbl{font-size:8.5pt;font-weight:600;letter-spacing:.04em;color:var(--ink);margin-bottom:4pt}
.lines{flex:1;background:linear-gradient(to bottom,transparent 29px,var(--line) 29px) 0 0/100% 30px repeat-y}
.ln{height:22pt;border-bottom:1px solid var(--line)}
.box,.cell{display:flex;flex-direction:column}
.body>.grid,.body>.stack,.body>.letgo{flex:1}
.grid{grid-auto-rows:1fr}.grid.nogrow{flex:none}
.stack>*{flex:1}
.box{border:1px solid var(--line);border-radius:8pt;padding:9pt 11pt 8pt;background:#fff8}
.box.up .lbl{color:var(--sage)} .box.down .lbl{color:var(--accent)}
.grid{display:grid;gap:10pt}
.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:1fr 1fr 1fr}
.mt{margin-top:10pt}
.stack{display:flex;flex-direction:column;gap:10pt}
.cell{border:1px solid var(--line);border-radius:8pt;padding:8pt 10pt;background:#fff8}

.cb{display:inline-block;width:11pt;height:11pt;border:1.3px solid var(--ink);border-radius:3pt;vertical-align:-2pt;flex:none}
.cb.on{border-color:var(--sage)}
.rules{list-style:none;counter-reset:r;display:flex;flex-direction:column;gap:11pt;margin-bottom:24pt}
.rules li{counter-increment:r;padding-left:30pt;position:relative;line-height:1.45}
.rules li::before{content:counter(r);position:absolute;left:0;top:-1pt;width:20pt;height:20pt;border-radius:50%;background:var(--accent);color:#fff;font-size:9pt;font-weight:600;display:flex;align-items:center;justify-content:center}
.contents{display:flex;flex-direction:column;gap:8pt}
.contents div{border-top:1px solid var(--line);padding-top:8pt;display:grid;grid-template-columns:1.6in 1fr;gap:10pt}
.contents span{color:var(--soft);line-height:1.4}
.letgo{display:grid;grid-auto-rows:1fr;column-gap:20pt}
.letgo.two{grid-template-columns:1fr 1fr}
.lg{display:flex;align-items:flex-end;gap:8pt}.lg .ln{flex:1}
.lg .cb{margin-bottom:4pt}
.big-q{margin-bottom:18pt}.big-q .lbl{font-family:Fraunces,serif;font-size:14pt;font-weight:400;margin-bottom:6pt}
.big-q .lines{background-size:100% 38px;background-image:linear-gradient(to bottom,transparent 37px,var(--line) 37px)}
.rating .lbl,.mood .lbl{margin-bottom:8pt}
.dots{display:flex;gap:8pt}.dots span{width:30pt;height:30pt;border:1.3px solid var(--line);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10pt;color:var(--soft)}
.done-badge{margin-top:auto;align-self:flex-end;font-family:Fraunces,serif;font-size:14pt;display:flex;gap:8pt;align-items:center;color:var(--sage)}
.word{margin:20pt 0 26pt}.wordline{height:52pt;border-bottom:2px solid var(--ink)}
.split{display:grid;grid-template-columns:1.25fr 1fr;gap:14pt;flex:1}
.three{display:flex;flex-direction:column;gap:12pt}
.g{border:1.5px solid var(--accent);border-radius:10pt;padding:10pt 12pt;flex:1;display:flex;flex-direction:column;justify-content:center}
.num{font-family:Fraunces,serif;font-size:26pt;font-weight:700;color:var(--accent);line-height:1}
.goal-head{display:flex;gap:14pt;align-items:flex-end;margin-bottom:14pt}.goal-head .num{font-size:40pt}.goal-head .wordline{flex:1;height:40pt}
.milestones{margin-top:12pt}.q4{display:grid;grid-template-columns:repeat(4,1fr);gap:8pt}
.q4 span{font-size:8pt;color:var(--soft);font-weight:600}.q4>div{display:flex;flex-direction:column}
.cal{gap:14pt 18pt}.mini .mt{font-family:Fraunces,serif;font-weight:600;font-size:12pt;margin-bottom:5pt;color:var(--accent)}
.mg{display:grid;grid-template-columns:repeat(7,1fr);gap:2pt;font-size:8pt;text-align:center}
.mg b{color:var(--soft);font-weight:600;font-size:7pt}.mg i{font-style:normal;padding:3pt 0}
.ht{flex:1;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:8pt;padding:8pt;background:#fff8}
.hh,.hr{display:grid;grid-template-columns:1.3in repeat(var(--days),1fr);align-items:center}
.hh span{font-size:8pt;font-weight:600}.hh b{font-size:6.5pt;text-align:center;font-weight:500;color:var(--soft)}
.hh b.we{color:var(--accent)}
.hr{flex:1;border-top:1px solid var(--line)}
.hn{height:100%;border-right:1px solid var(--line)}
.hr i{display:block;width:9pt;height:9pt;margin:auto;border:1px solid #c9c2b5;border-radius:50%}
.hr i.we{background:var(--fill)}
.mood{margin-top:12pt}
.mini-q{font-size:9pt;color:var(--soft);margin-top:6pt}.yn{float:right;color:var(--ink);letter-spacing:.04em}
.dotgrid{flex:1;background-image:radial-gradient(circle,#c9c2b5 1px,transparent 1.2px);background-size:16pt 16pt;border-radius:8pt}
/* cover */
.cover{background:var(--ink);color:var(--paper);justify-content:space-between;padding:0.8in}
.cover-top{font-size:9pt;letter-spacing:.18em;text-transform:uppercase;color:#bdb6aa}
.yr{font-family:Fraunces,serif;font-size:66pt;font-weight:400;letter-spacing:-.02em;line-height:1}
.yr span{color:var(--accent);margin:0 .12em}
.ttl{font-family:Fraunces,serif;font-size:40pt;font-weight:600;margin-top:10pt;color:#F3C9A8}
.sub{margin-top:18pt;font-size:13pt;line-height:1.5;color:#d8d1c5}
.cover-bot{display:grid;grid-template-columns:1fr 1fr;gap:8pt;font-size:10pt;color:#d8d1c5}
.cover-bot div{border-top:1px solid #4a4843;padding-top:7pt}
`;

function html(size) {
  const [pw, ph] = size === 'A4' ? ['210mm', '297mm'] : ['8.5in', '11in'];
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>2026 → 2027 Reset Kit</title>
<style>@page{size:${size === 'A4' ? 'A4' : 'Letter'};margin:0}:root{--pw:${pw};--ph:${ph}}${css}</style></head>
<body>${pages.join('\n')}</body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const size of ['Letter', 'A4']) {
    const file = path.join(OUT, `reset-kit-${size}.html`);
    fs.writeFileSync(file, html(size));
    const p = await browser.newPage();
    await p.goto('file://' + file, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(OUT, `Reset-Kit-2027-${size}.pdf`), format: size, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await p.close();
  }
  await browser.close();
  console.log('pages:', pages.length);
})();
