// Builds The ADHD Year Method (12 pages) from content/pages.md text + design/design-system.md.
// Usage: node build/year-method-build.js → out/ADHD-Year-Method-Letter.pdf, -A4.pdf, out/year-method.html
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'out'); fs.mkdirSync(OUT, { recursive: true });
const font = fs.readFileSync(path.join(__dirname, 'fonts', 'fraunces.woff2')).toString('base64');

const L = n => `<div class="lines" style="min-height:${n * 30}px"></div>`;
const box = (label, n, cls = '') => `<div class="box ${cls}"><div class="lbl">${label}</div>${L(n)}</div>`;
const why = (t, c) => `<div class="why"><b>Why we designed it this way</b> ${t} <span class="cite">${c}</span></div>`;
const page = (n, kicker, title, body, note) => `<section class="page"><header><span class="kicker">${kicker}</span><span class="pn">${n} / 12</span></header>
<h1>${title}</h1><div class="body">${body}</div>${note || ''}</section>`;
const bar = () => Array.from({ length: 12 }, () => '<i></i>').join('');
const goalPage = (n, g) => page(n, `STEP 3 OF 5 · PLAN · GOAL ${g} · 7 MIN`, `<span class="big">${g}</span> My goal: <span class="blank"></span>`, `
  ${box('A · In 12 weeks, “done” looks like <em>something I can point to, not just “I tried”: pages written, a room cleared, 10 workouts logged</em>', 2, 'acc')}
  <div class="grid g2">
    ${box('B · Why it matters to me <em>(one line is enough)</em>', 1)}
    ${box('C · What will probably get in the way <em>forgetting, boredom, tiredness, my phone…</em>', 1)}
  </div>
  <div class="box"><div class="lbl">D · My if-then plans</div>
    <div class="ifthen"><b>If</b><span></span><b>then I</b><span></span></div>
    <div class="ifthen"><b>If</b><span></span><b>then I</b><span></span></div>
    <p class="eg">If I sit down at my desk, then I open the document first. · If I feel too tired, then I do the 2-minute version. · If I skip a few days, then I go to the Restart page.</p></div>
  <div class="grid g2">
    ${box('E · My 2-minute start <em>smallest action that still counts: “Put on shoes.” “Open the file.”</em>', 1)}
    ${box('F · My same-day reward <em>a drink, an episode, a song, telling someone</em>', 1)}
  </div>
  ${box('G · What helped before <em>(copy from page 4)</em>', 1)}`,
  why('Thinking about the obstacle, then planning “if-then” (WOOP) helped schoolchildren at risk for ADHD more than other children. An immediate reward may help make a delayed goal more motivating.', '[Gawrilow 2012] [Sonuga-Barke]'));

function makePages(Y){
const pages = [];
pages.push(`<section class="page cover">
  <div class="kicker">FOR ADHD BRAINS${Y.yr}</div>
  <div class="mid"><h1>The ADHD<br>Year Method</h1>
  <p>Planners plan your days.<br>This plans your year, the way your brain actually works.</p></div>
  <div class="foot"><span>12 pages</span><span>About 45 minutes</span><span>Informed by published research</span><span>Print or tablet</span></div></section>`);

pages.push(page(2, 'START HERE', 'This isn’t a planner.', `
  <p class="lead">You’ve probably bought planners before. Most of them ended up in a drawer by February. That wasn’t a willpower problem. Most planners are built for brains that remember the plan, feel distant deadlines and show up every day.</p>
  <p class="lead">This one isn’t. It’s 12 pages, you finish it once, and then your plan lives where you actually look: your phone, your mirror, your desk.</p>
  <h3>How to use it</h3>
  <ol class="steps"><li><b>One sitting or three.</b> Steps 1–2 (15 min) · Step 3 (20 min) · Steps 4–5 (10 min).</li>
  <li><b>Messy is fine.</b> Single words count. Skip any box.</li>
  <li><b>Set a timer.</b> When it rings, stop or keep going. Both are fine.</li>
  <li><b>Finish with the takeaways</b> (pages 11–12). That’s where the method starts working.</li></ol>
  <div class="box ex"><div class="lbl">A finished goal page, for a feel (Sam’s)</div>
  <p class="eg2"><b>Goal:</b> Write my book. <b>Done in 12 weeks:</b> chapters 1–3 saved in one file.<br><b>Gets in the way:</b> forgetting, tired after work. <b>If</b> I sit at my desk after dinner, <b>then I</b> open the file. <b>2-minute start:</b> write one sentence. <b>Reward:</b> tea and one episode.<br>Some weeks Sam only opens the file. That still colours a box. Every 4 weeks Sam checks: are chapters appearing? If not, make the step bigger.</p></div>
  <div class="tick"><span class="cb"></span> I started. <em>(Yes, that counts.)</em></div>`,
  why('A short, finishable task is easier to start than an open-ended one. Getting started can be particularly challenging for people with ADHD.', '[Procrastination study, 2023]')));

pages.push(page(3, 'THE SCIENCE, IN 5 MINUTES', 'It’s not you. It’s the design.', `
  <p class="lead sm">Research on ADHD suggests five reasons ordinary planners stop working, and to what helps instead. Every page in this kit uses one of them.</p>
  ${[['A year doesn’t feel real.', 'ADHD changes how time is felt: the future feels far away and blurry.', 'So we plan only the next 12 weeks in detail, and make them visible.', '[Time-perception meta-analysis, 2023]'],
     ['Far-away rewards don’t pull.', 'ADHD brains give less weight to rewards that come later.', 'So every goal gets a small reward the same day.', '[Sonuga-Barke; Marx et al. 2021]'],
     ['The plan gets forgotten when it’s needed.', 'Working memory holds less for less time. Writing a plan down isn’t enough if it isn’t where the action happens.', 'So your plan goes on your phone and on cards in the right places.', '[Barkley]'],
     ['Starting feels heavy.', 'Lower confidence and dread make it hard to begin.', 'So we start from proof of what you can do, and use 2-minute first steps.', '[Procrastination study, 2023]'],
     ['Guilt ends plans.', 'Adults with ADHD tend to be harder on themselves, linked to more stress. One gap turns into giving up.', 'So there are no dates, and there’s a restart page.', '[Beaton et al. 2022]']]
    .map((r, i) => `<div class="finding"><span class="num">${i + 1}</span><div><b>${r[0]}</b> ${r[1]} <span class="so">→ ${r[2]}</span> <span class="cite">${r[3]}</span></div></div>`).join('')}
  <div class="finding tool"><span class="num">+</span><div><b>One tool that helps a lot: if-then plans.</b> “If X happens, then I do Y.” In studies with children with ADHD, they improved self-control, sometimes to the level of their peers. <span class="cite">[Gawrilow &amp; Gollwitzer 2008–2012]</span></div></div>`,
  `<div class="small">Inspired by published research. This is not medical advice or treatment. Full sources on page 12.</div>`));

pages.push(page(4, 'STEP 1 OF 5 · LOOK BACK · 5 MIN', 'Proof you can do things.', `
  <p class="lead sm">Before planning, collect evidence. Write down things that went well in ${Y.past}: big, small or tiny. Getting through a hard month counts.</p>
  ${box('Something I did or finished', 3)}${box('Something hard I got through', 3)}${box('Something I did more of than I expected', 3)}
  ${box('What helped? <em>a person, a time of day, a place, a deadline, music…</em>', 2, 'acc')}
  <p class="note">Look at the “What helped” line. You’ll use it on your goal pages.</p>`,
  why('Expecting to succeed is linked to starting more easily, and low expectation is linked to procrastination in ADHD. This page is your evidence.', '[Procrastination study, 2023]')));

pages.push(page(5, 'STEP 2 OF 5 · CHOOSE · 10 MIN', 'Up to three goals. Not thirty.', `
  <ol class="steps tight"><li><b>Empty your head:</b> list everything you <em>could</em> want in ${Y.next} (left). No filtering.</li>
  <li><b>Rate your confidence:</b> next to each, how sure are you that you could do it in 12 weeks, 0–100%.</li>
  <li><b>Pick 1–3 that feel doable</b> (around 70% or higher is a rule of thumb, not a law) and copy them into the boxes on the right.</li></ol>
  <div class="grid g2 split"><div class="box tall"><div class="lbl">Everything I could do in ${Y.next} <em>· %</em></div>${L(11)}</div>
  <div>${box('Goal 1', 2, 'acc')}${box('Goal 2', 2)}${box('Goal 3', 2)}</div></div>
  <p class="note"><b>Below 70%?</b> Ask: what version could I do in 12 weeks? “Run a marathon” → “Walk 20 minutes, 3 times a week.” A big goal isn’t dropped, just cut to its first 12-week stage. One goal is a complete plan.</p>`,
  why('Expecting to succeed is linked to less procrastination, so we start from goals that feel doable. Fewer goals also means less to hold in mind.', '[Procrastination study, 2023]')));

[1, 2, 3].forEach(g => pages.push(goalPage(5 + g, g)));

pages.push(page(9, 'STEP 4 OF 5 · SEE TIME · 5 MIN', 'Forget the year. See the next 12 weeks.', `
  <p class="lead sm">Write each goal on a row. Each week you act on it, even once and even for 2 minutes, colour one box. Colour means you showed up, not that you’re done. Boxes are not dates. A blank box means a pause, not a loss.</p>
  ${[1, 2, 3].map(g => `<div class="row"><div class="lbl">Goal ${g}: <span class="blank"></span></div><div class="bar">${bar()}</div></div>`).join('')}
  <div class="weeks"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span></div>
  <div class="line1">My first week starts: <span class="blank"></span></div>
  <div class="box"><div class="lbl">Every 3–4 weeks: a one-minute check <em>Is it working?</em></div>
  <p class="eg2"><b>Am I closer to my “done” from page 6–8?</b> &nbsp; <i class="cb"></i>Yes &nbsp; <i class="cb"></i>A bit &nbsp; <i class="cb"></i>No<br>Showing up but not moving? Don’t restart, <b>adjust</b>: make the step bigger, change the if-then, or change the reward.</p></div>
  <div class="box acc"><div class="lbl">Week 12: your next season</div>
  <p class="eg2">When the boxes are full or the 12 weeks are over, come back to Steps 3 and 4. Keep a goal, shrink it, or swap it. You’ll do this about 4 times in 2027.</p>
  <div class="checks"><span><i class="cb"></i>Did I reach my “done”?</span><span><i class="cb"></i>Keep, shrink or swap?</span><span><i class="cb"></i>New reward?</span><span><i class="cb"></i>New wallpaper?</span></div></div>`,
  why('ADHD makes time harder to feel. A shorter horizon may make goals feel more immediate, and coloured boxes make effort visible. Changing things each season adds novelty, which many people with ADHD seek. (12 weeks is our design choice, not a tested number.)', '[Time-perception meta-analysis 2023; Brain 2018]')));

pages.push(page(10, 'STEP 5 OF 5 · READ THIS LATER', 'Fell off? Start here.', `
  <p class="lead">You will have weeks where nothing happens. Everyone does. The plan expects it. <b>Pause is part of the plan.</b></p>
  <div class="restart"><div><span class="num sage">1</span><b>Don’t catch up.</b> Skip the gap. Nothing is owed.</div>
  <div><span class="num sage">2</span><b>Do the 2-minute version today.</b> It’s on your goal page.</div>
  <div><span class="num sage">3</span><b>Colour this week’s box.</b> You’re back.</div></div>
  <h3>Write it now, while you feel good</h3>
  ${box('A kind thing I’ll say to myself when I fall off', 2)}${box('Someone I can tell when I restart', 1)}
  <div class="log"><div class="lbl">Restart log <em>no dates · tick one each time you come back</em></div><div class="ticks">${Array.from({ length: 12 }, () => '<i class="cb big"></i>').join('')}</div><p class="note">Coming back is the skill.</p></div>`,
  why('Adults with ADHD tend to be harder on themselves, linked to more stress. Self-kindness may help people stay with a plan.', '[Beaton et al. 2022]'))
  .replace('class="page"', 'class="page restartpage"'));

pages.push(page(11, 'TAKEAWAY 1 · CUT OUT', 'Put the plan where it happens.', `
  <p class="lead sm">Copy your if-then plans onto these cards. Cut them out. Put each one exactly where the “if” happens: the mirror, the laptop, the fridge, the front door, inside your wallet.</p>
  <div class="cards">${Array.from({ length: 6 }, () => `<div class="card"><div><b>IF</b><span></span></div><div><b>THEN I</b><span></span></div><em>Put me: ______________</em></div>`).join('')}</div>
  <p class="note">Tablet user? Screenshot a card and set it as a reminder at the right time or place.</p>`,
  why('ADHD affects doing what you know at the moment it matters. Barkley argues cues work best at the place and moment they’re needed.', '[Barkley]')));

pages.push(page(12, 'TAKEAWAY 2 · YOUR PHONE', 'Your goals, where you actually look.', `
  <div class="two"><div>
  <ol class="steps tight"><li>Open the wallpaper file included.</li><li>Type your word for the year, your 1–3 goals and one if-then.</li><li>Set it as your lock screen. You’ll see your plan every time you unlock your phone.</li></ol>
  <p class="note"><b>Word ideas:</b> steady · enough · finish · gentle · show up · simple · brave</p>
  <p class="done">That’s it. You planned a year. <i class="cb big"></i></p></div>
  <div class="phone"><div class="word">your word</div><div class="g"><b>1</b> ________</div><div class="g"><b>2</b> ________</div><div class="g"><b>3</b> ________</div><div class="it">If ______, then I ______.</div></div></div>
  <div class="sources"><b>Sources</b> Time perception: meta-analysis, <i>Developmental Neuropsychology</i>, 2023 · Delay aversion: Sonuga-Barke; Marx et al., <i>J. Attention Disorders</i>, 2021 · Point of performance: R. A. Barkley, <i>20 Principles for Managing ADHD</i>, CADDRA, 2025 · Procrastination &amp; expectancy: Temporal Motivation Theory study of 202 adults, 2023 · If-then plans: Gawrilow &amp; Gollwitzer, <i>Cognitive Therapy and Research</i>, 2008; Gawrilow, Gollwitzer &amp; Oettingen, <i>JSCP</i>, 2011 · WOOP: Gawrilow et al., <i>Motivation and Emotion</i>, 2012 · Self-compassion: Beaton et al., <i>J. Clinical Psychology</i>, 2022 · Novelty seeking: fMRI study in adult ADHD, <i>Brain</i>, 2018.</div>`,
  `<div class="small"><b>Inspired by published research. Not medical advice, diagnosis or treatment.</b> Many findings come from small studies, some with children. Talk to a professional for ADHD care. © 2026 · For personal use only.</div>`));

return pages;}
const css = `
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
:root{--paper:#FBF8F3;--ink:#2B2A28;--soft:#8A857C;--line:#D9D3C8;--fill:#F2ECE2;--acc:#C8643B;--accs:#F3C9A8;--sage:#7C9A82}
*{box-sizing:border-box;margin:0;padding:0}
@page{margin:0}
body{font-family:Inter,sans-serif;color:var(--ink);font-size:10.5pt;line-height:1.45;-webkit-print-color-adjust:exact}
.page{width:100%;height:var(--h);padding:.55in .6in .5in;background:var(--paper);page-break-after:always;overflow:hidden;display:flex;flex-direction:column;gap:12px}
header{display:flex;justify-content:space-between}
.kicker{font:500 8pt Inter;letter-spacing:.12em;color:var(--soft)}.pn{font:600 8pt Inter;color:var(--soft)}
h1{font:600 27pt/1.1 Fraunces,serif;letter-spacing:-.01em}
h3{font:600 8.5pt Inter;text-transform:uppercase;letter-spacing:.08em;color:var(--soft);margin-top:4px}
.body{flex:1;display:flex;flex-direction:column;gap:12px;min-height:0}
.lead{font-size:12pt;max-width:70ch}.lead.sm{font-size:10.5pt}
.cb{display:inline-block;width:14px;height:14px;border:1.3px solid var(--ink);border-radius:50%;vertical-align:-3px;margin-right:6px}.cb.big{width:20px;height:20px;margin:0}
.box{flex:1 1 auto;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:8px;padding:10px 12px;background:#fff8}
.box.acc{border-color:var(--acc);border-width:1.4px}.box.acc .lbl{color:var(--acc)}
.lbl{font:600 8.5pt Inter;margin-bottom:2px}.lbl em,.row em{font:400 8pt Inter;color:var(--soft);font-style:normal;margin-left:4px}
.lines{flex:1;background:repeating-linear-gradient(transparent 0 29px,var(--line) 29px 30px)}
.grid{display:grid;gap:10px;flex:1 1 auto}.g2{grid-template-columns:1fr 1fr}.grid.split{grid-template-columns:1fr 1fr;align-items:start}.grid.split>div{display:flex;flex-direction:column;gap:10px;height:100%}.grid.split{align-items:stretch}
.why{background:var(--fill);border-radius:8px;padding:9px 12px;font-size:9pt;color:#4a4742}.why b{font:600 8pt Inter;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);margin-right:6px}
.cite{font:600 7pt Inter;color:var(--soft);white-space:nowrap}
.small{font-size:8pt;color:var(--soft)}
.note{font-size:9.5pt;color:#4a4742}
.steps{list-style:none;counter-reset:s;display:flex;flex-direction:column;gap:12px;font-size:11pt}.steps li{counter-increment:s;padding-left:34px;position:relative}
.steps li:before{content:counter(s);position:absolute;left:0;top:-1px;width:23px;height:23px;border-radius:50%;background:var(--acc);color:#fff;font:600 10pt/23px Inter;text-align:center}
.steps.tight{gap:6px}
.ex{flex:none;background:var(--fill);border:none}.tick{margin-top:auto;font-size:12pt;padding:14px;border:1px dashed var(--line);border-radius:10px}.tick em{color:var(--soft)}
.finding{display:flex;flex:1;align-items:center;gap:14px;font-size:11pt;padding:8px 0;border-bottom:1px solid var(--line)}
.finding .num,.num{flex:none;width:23px;height:23px;border-radius:50%;background:var(--acc);color:#fff;font:600 10pt/23px Inter;text-align:center}
.num.sage{background:var(--sage);margin-right:10px;display:inline-block}
.so{color:var(--acc);font-weight:600}.finding.tool{border:none;background:var(--fill);border-radius:8px;padding:9px 12px}.finding.tool .num{background:var(--ink)}
.big{font:600 40pt/1 Fraunces;color:var(--acc);margin-right:8px;vertical-align:-4px}
h1 .blank{display:inline-block;width:240px;border-bottom:1px solid var(--ink)}
.ifthen{flex:1;display:flex;align-items:flex-end;gap:6px;height:30px}.ifthen span{flex:1;border-bottom:1px solid var(--line);height:22px}.ifthen b{font:italic 600 10pt Fraunces}
.eg{font-size:8.5pt;color:var(--soft);margin-top:6px}.eg2{font-size:9.5pt;margin:4px 0 8px}
.row{margin-top:2px;flex:1}.row .lbl{display:flex;align-items:flex-end;gap:6px;margin-bottom:5px;font-size:9.5pt}.row .blank,.line1 .blank{flex:1;border-bottom:1px solid var(--line);display:inline-block;min-width:200px;height:14px}
.bar{display:grid;grid-template-columns:repeat(12,1fr);gap:6px}.bar i{height:60px;border:1.3px solid var(--ink);border-radius:8px}
.weeks{display:grid;grid-template-columns:repeat(12,1fr);gap:6px;font:500 8pt Inter;color:var(--soft);text-align:center;margin-top:-6px}
.checks{display:flex;gap:18px;font-size:9.5pt;flex-wrap:wrap}.checks .cb{margin-right:6px}
.line1{display:flex;gap:8px;align-items:flex-end}
.restartpage{background:#F3F5F1}.restart{display:flex;flex-direction:column;gap:12px;font-size:11.5pt}
.restart>div{flex:1;display:flex;align-items:center;background:#fff;border:1px solid #d5ddd3;border-radius:10px;padding:12px 14px}
.log .ticks{display:flex;gap:10px;margin:8px 0;flex-wrap:wrap}.restartpage .cb{border-color:var(--sage)}
.cards{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:0}
.card{border:1.3px dashed var(--soft);padding:16px 16px 14px;display:flex;flex-direction:column;justify-content:space-between;background:#fff}
.card>div{display:flex;gap:8px;align-items:flex-end;font-size:10pt}.card b{font:600 11pt Fraunces;color:var(--acc)}.card span{flex:1;border-bottom:1px solid var(--line);height:26px}.card em{font-size:8.5pt;color:var(--soft)}
.two{display:grid;grid-template-columns:1fr 2.3in;gap:24px;align-items:start}
.phone{background:var(--ink);color:var(--paper);border-radius:26px;padding:56px 18px 40px;height:4.4in;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.phone .word{font:400 32pt/1 Fraunces;color:var(--accs);margin-bottom:12px}.phone .g{font-size:10.5pt}.phone b{color:var(--accs)}.phone .it{margin-top:auto;font:italic 9pt Fraunces}
.done{font:600 17pt Fraunces;margin-top:16px}
.sources{font-size:8.5pt;color:var(--soft);line-height:1.5;margin-top:auto}.sources b{color:var(--ink)}
.cover{background:var(--ink);color:var(--paper);padding:.9in .8in;justify-content:space-between}.cover .kicker{color:var(--accs)}
.cover .mid h1{font:400 66pt/1.02 Fraunces;color:var(--accs);margin-bottom:26px}.cover .mid p{font-size:15pt;max-width:19em;color:#e9e3d8}
.cover .foot{display:flex;gap:22px;font:500 8.5pt Inter;letter-spacing:.06em;text-transform:uppercase;color:var(--soft);border-top:1px solid #4a4742;padding-top:14px}`;


const INK = `.page,.restartpage{background:#fff!important}.cover{background:#fff!important;color:var(--ink)}.cover .kicker{color:var(--soft)}.cover .mid p{color:var(--ink)}.cover .foot{border-color:var(--line)}
.why,.finding.tool,.ex{background:#fff!important;border:1px solid var(--line)}.phone{background:#fff;color:var(--ink);border:2px solid var(--ink)}.phone .word,.phone b{color:var(--acc)}`;
const EDITIONS = {
  '2027': { yr: ' · 2027', past: '2026', next: '2027' },
  'Undated': { yr: '', past: 'the past year', next: 'the year ahead' },
};
(async () => {
  const b = await chromium.launch();
  for (const [ed, Y] of Object.entries(EDITIONS)) for (const ink of [false, true]) for (const [size, h] of [['Letter', '11in'], ['A4', '297mm']]) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>The ADHD Year Method</title><style>${css.replace(':root{', `:root{--h:${h};`)}${ink ? INK : ''}</style></head><body>${makePages(Y).join('')}</body></html>`;
    const p = await b.newPage(); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')].map((e, i) => e.scrollHeight > e.clientHeight + 1 ? i + 1 : 0).filter(Boolean));
    const name = `ADHD-Year-Method-${ed}-${size}${ink ? '-InkSaver' : ''}`;
    if (over.length) console.log(name, 'OVERFLOW on pages', over.join(','));
    await p.pdf({ path: path.join(OUT, name + '.pdf'), format: size, printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await p.close();
  }
  // Lock-screen wallpaper template (1170 x 2532), used by page 12
  const w = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await w.setContent(`<style>@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
  body{margin:0;width:390px;height:844px;background:#2B2A28;color:#FBF8F3;font-family:Inter,sans-serif;display:flex;flex-direction:column;align-items:center;text-align:center}
  .word{margin-top:330px;font:400 56px/1 Fraunces;color:#F3C9A8}.g{margin-top:22px;font-size:17px;width:260px;text-align:left}.g b{color:#F3C9A8;margin-right:8px}
  .g span{display:inline-block;width:220px;border-bottom:1px solid #6b665e;height:16px;vertical-align:-3px}
  .it{margin-top:40px;font:italic 15px Fraunces;color:#e9e3d8;width:270px}.it span{display:inline-block;width:70px;border-bottom:1px solid #6b665e}</style>
  <div class="word">your word</div><div class="g" style="margin-top:44px"><b>1</b><span></span></div><div class="g"><b>2</b><span></span></div><div class="g"><b>3</b><span></span></div>
  <div class="it">If <span></span>, then I <span></span>.</div>`);
  await w.screenshot({ path: path.join(OUT, 'Lockscreen-Wallpaper-Template.png') });
  await b.close(); console.log('done');
})();
