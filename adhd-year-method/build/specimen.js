// Renders the design-system specimen board → design/design-system.png
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const font = fs.readFileSync(path.join(__dirname, 'fonts', 'fraunces.woff2')).toString('base64');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:300 900}
:root{--paper:#FBF8F3;--ink:#2B2A28;--soft:#8A857C;--line:#D9D3C8;--fill:#F2ECE2;--accent:#C8643B;--accent-soft:#F3C9A8;--sage:#7C9A82}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;background:var(--paper);color:var(--ink);font-family:Inter,sans-serif;padding:64px}
h1{font-family:Fraunces;font-weight:600;font-size:52px;letter-spacing:-.01em}
.sub{color:var(--soft);font-size:18px;margin:8px 0 48px}
.sec{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--soft);margin:0 0 16px;font-weight:600}
.row{display:flex;gap:32px;margin-bottom:56px;align-items:flex-start}
.sw{width:170px}.sw div{height:110px;border-radius:12px;border:1px solid var(--line)}
.sw b{display:block;margin-top:10px;font-size:14px}.sw span{font-size:12px;color:var(--soft)}
.type{flex:1}.type>div{display:flex;align-items:baseline;gap:24px;border-bottom:1px solid var(--line);padding:12px 0}
.type small{width:170px;font-size:12px;color:var(--soft);flex:none}
.card{background:#fff8;border:1px solid var(--line);border-radius:14px;padding:22px}
.lbl{font-size:12px;font-weight:600;margin-bottom:6px}
.lines{height:60px;background:linear-gradient(transparent 29px,var(--line) 29px) 0 0/100% 30px}
.goal{width:520px}.goal .hd{display:flex;align-items:flex-end;gap:14px;margin-bottom:16px}
.num{font-family:Fraunces;font-weight:700;color:var(--accent);font-size:48px;line-height:1}
.hd .ln{flex:1;border-bottom:2px solid var(--ink);height:40px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.g2 .card{padding:14px;border-radius:10px}
.note{background:var(--fill);border-radius:10px;padding:12px 14px;font-size:13px;color:#5a564f;margin-top:14px;line-height:1.45}
.note b{color:var(--accent);font-size:10px;letter-spacing:.12em;margin-right:6px}
.cite{display:inline-block;font-size:10px;font-weight:600;border:1px solid var(--line);border-radius:20px;padding:1px 7px;color:var(--soft);margin-left:4px}
.ifthen{width:360px;border:1.5px dashed var(--soft);border-radius:12px;padding:20px;background:#fff}
.ifthen .k{font-family:Fraunces;font-weight:600;font-size:22px;color:var(--accent)}
.ifthen .w{border-bottom:1px solid var(--line);height:30px;margin-bottom:10px}
.ifthen small{font-size:11px;color:var(--soft)}
.bar{display:flex;gap:8px;margin-top:8px}.bar i{width:34px;height:34px;border-radius:8px;border:1.3px solid var(--line)}
.bar i.on{background:var(--sage);border-color:var(--sage)}
.restart{width:420px}.step{display:flex;gap:14px;align-items:center;margin:12px 0;font-size:15px}
.step span{width:30px;height:30px;border-radius:50%;background:var(--sage);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;flex:none}
.phone{width:250px;height:520px;border-radius:40px;background:var(--ink);border:8px solid #111;padding:110px 24px 0;color:var(--paper);position:relative}
.phone .t{font-size:48px;text-align:center;font-weight:300;opacity:.9}
.phone .w{font-family:Fraunces;font-size:30px;color:var(--accent-soft);text-align:center;margin:40px 0 18px}
.phone li{list-style:none;font-size:13px;border-top:1px solid #4a4843;padding:8px 0;display:flex;gap:8px}
.phone li b{color:var(--accent-soft)}
.phone .it{font-size:11px;color:#bdb6aa;margin-top:12px;line-height:1.4}
.thumb{flex:none;width:600px;height:450px;border-radius:12px;background:var(--ink);color:var(--paper);padding:44px;position:relative;overflow:hidden}
.thumb .k{font-size:12px;letter-spacing:.16em;color:#bdb6aa}
.thumb h2{font-family:Fraunces;font-weight:500;font-size:40px;line-height:1.08;margin-top:18px;width:320px}
.thumb h2 em{color:var(--accent-soft);font-style:normal}
.thumb p{position:absolute;bottom:40px;left:44px;font-size:13px;color:#d8d1c5;width:300px;line-height:1.4}
.thumb .mini{position:absolute;right:50px;top:60px;transform:rotate(4deg) scale(.62);transform-origin:top right}
.voice{display:grid;grid-template-columns:1fr 1fr;gap:24px;width:100%}
.voice .card{font-size:15px;line-height:1.7}.voice .say b{color:var(--sage)}.voice .no b{color:var(--accent)}
.no s{color:var(--soft)}
</style></head><body>
<h1>The ADHD Year Method: design system</h1>
<p class="sub">"The calm field guide." Calm paper, one accent for the action, and a short research note on every page.</p>

<div class="sec">Colour: one accent for the action, sage only for restart and done</div>
<div class="row">
${[['paper','#FBF8F3','Background'],['ink','#2B2A28','Text · cover'],['soft','#8A857C','Labels'],['line','#D9D3C8','Lines · borders'],['fill','#F2ECE2','Notes'],['accent','#C8643B','The one action'],['accent-soft','#F3C9A8','Accent on dark'],['sage','#7C9A82','Restart · done']].map(([n,h,u])=>`<div class="sw"><div style="background:${h}"></div><b>${n}</b><span>${h} · ${u}</span></div>`).join('')}
</div>

<div class="sec">Type: Fraunces for statements, Inter for doing</div>
<div class="row"><div class="type">
<div><small>Display · Fraunces 400</small><span style="font-family:Fraunces;font-size:64px">2026 <span style="color:var(--accent)">→</span> 2027</span></div>
<div><small>Page title · Fraunces 600</small><span style="font-family:Fraunces;font-weight:600;font-size:30px">Pick up to three goals. Not thirty.</span></div>
<div><small>Kicker · Inter 500 caps</small><span style="font-size:12px;letter-spacing:.14em;color:var(--soft)">STEP 3 OF 7 · PLAN</span></div>
<div><small>Body · Inter 400</small><span style="font-size:16px;max-width:620px;line-height:1.45">Only write goals you're at least 70% sure you can do. Small and finished beats big and abandoned.</span></div>
<div><small>Citation tag</small><span>Time feels shorter and blurrier with ADHD <span class="cite">Meta-analysis 2023</span></span></div>
</div></div>

<div class="sec">Core components</div>
<div class="row">
 <div class="card goal">
  <div class="hd"><div class="num">1</div><div class="ln"></div></div>
  <div class="g2">
   <div class="card"><div class="lbl">What might get in the way</div><div class="lines"></div></div>
   <div class="card"><div class="lbl">If… then I…</div><div class="lines"></div></div>
   <div class="card"><div class="lbl">2-minute start</div><div class="lines"></div></div>
   <div class="card"><div class="lbl">Same-day reward</div><div class="lines"></div></div>
  </div>
  <div class="lbl" style="margin-top:16px">12 weeks · colour a box each week you act</div>
  <div class="bar">${Array.from({length:12},(_,i)=>`<i class="${i<4?'on':''}"></i>`).join('')}</div>
  <div class="note"><b>WHY THIS WORKS</b>If-then plans helped children with ADHD control impulses as well as their peers. <span class="cite">Gawrilow &amp; Gollwitzer 2008</span></div>
 </div>
 <div style="display:flex;flex-direction:column;gap:28px">
  <div class="ifthen"><div class="k">IF</div><div class="w"></div><div class="k">THEN I</div><div class="w"></div><small>✂ Put this where it happens: mirror, desk, fridge.</small></div>
  <div class="card restart"><div class="lbl" style="font-family:Fraunces;font-size:22px;font-weight:600">Fell off? Start here.</div>
   <div class="step"><span>1</span>Don't catch up. Skip the gap.</div>
   <div class="step"><span>2</span>Do the 2-minute version today.</div>
   <div class="step"><span>3</span>Colour today's box. You're back.</div>
   <div class="note" style="margin-top:8px"><b>WHY</b>Being kind to yourself goes with lower stress in adult ADHD. <span class="cite">Beaton 2022</span></div>
  </div>
 </div>
 <div class="phone"><div class="t">9:41</div><div class="w">steady</div>
  <ul><li><b>1</b>Walk 10 min after lunch</li><li><b>2</b>Finish the portfolio site</li><li><b>3</b>Call mum on Sundays</li></ul>
  <div class="it">If I open my laptop, then I write one line first.</div></div>
</div>

<div class="sec">Listing thumbnail: stands out against pastel clutter</div>
<div class="row">
 <div class="thumb"><div class="k">FOR ADHD BRAINS · 2027</div>
  <h2>This isn't a planner. <em>It's how you plan a year.</em></h2>
  <p>12 pages. On purpose.<br>Built on published ADHD research.</p>
  <div class="mini"><div class="phone"><div class="t">9:41</div><div class="w">steady</div><ul><li><b>1</b>Walk after lunch</li><li><b>2</b>Finish the site</li><li><b>3</b>Call mum</li></ul></div></div>
 </div>
 <div class="voice">
  <div class="card say"><div class="lbl">VOICE: SAY</div><b>pause · restart · start small · enough · next step · research shows</b><br>"Pause is part of the plan."<br>"12 pages. On purpose."<br>"Your goals, where you actually look."</div>
  <div class="card no"><div class="lbl">NEVER</div><b><s>crush · hustle · discipline · failed · missed · streak · perfect · reset</s></b><br><s>emoji · stickers · pastel rainbow · "FREE 108 PAGES"</s></div>
 </div>
</div>
</body></html>`;

(async () => {
  fs.writeFileSync(path.join(__dirname, 'specimen.html'), html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
  await p.goto('file://' + path.join(__dirname, 'specimen.html')); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, '..', 'design', 'design-system.png'), fullPage: true }); await b.close();
})();
