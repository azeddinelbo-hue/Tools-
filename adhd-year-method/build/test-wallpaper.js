// Wallpaper editor test: default, empty, max-length, long unbroken word, discreet; mobile (390px) and desktop (1280px); safe zones; PNG size.
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const file = 'file://' + path.resolve(__dirname, '..', 'out', 'The ADHD Year Method', 'Digital edition', 'More versions', 'Extras', 'Lockscreen-Wallpaper-Editor.html');
const cases = {
  default: {}, empty: { word: '', focus: '', cue: '', close: '' },
  maxlen: { word: 'M'.repeat(14), focus: 'Finish the portfolio and publish it after two friends read it twice. '.slice(0, 70), cue: 'When I sit at my desk: write one paragraph before opening social media or any chat app.'.slice(0, 100), close: 'Progress, not perfection. Ever.'.slice(0, 40) },
  longword: { word: 'WWWWWWWWWWWWWW', focus: 'Supercalifragilisticexpialidocious'.repeat(2).slice(0, 70), cue: 'x'.repeat(100), close: 'W'.repeat(40) },
  discreet: { discreet: true },
};
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const [vw, vh] of [[390, 844], [1280, 800]]) {
    const pg = await b.newPage({ viewport: { width: vw, height: vh } }); await pg.goto(file); await pg.evaluate(() => document.fonts.ready);
    const overflowX = await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const formW = await pg.evaluate(() => document.getElementById('f').getBoundingClientRect().width);
    console.log(`viewport ${vw}: horizontal overflow=${overflowX}, form width=${Math.round(formW)}`); if (overflowX) fail++;
    for (const [name, vals] of Object.entries(cases)) {
      await pg.evaluate((v) => { const f = document.getElementById('f'); for (const el of f.elements) { if (el.name === 'discreet') el.checked = !!v.discreet; else if (el.name && el.type === 'text') el.value = el.name in v ? v[el.name] : el.defaultValue; } f.dispatchEvent(new Event('input')); }, vals);
      const r = await pg.evaluate(() => { const c = document.getElementById('c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (Math.abs(d[i] - 43) + Math.abs(d[i + 1] - 42) + Math.abs(d[i + 2] - 40) > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } return { x0, x1, y0, y1, w: c.width, h: c.height }; });
      const ok = r.w === 1170 && r.h === 2532 && (r.x1 < 0 || (r.x0 >= 80 && r.x1 <= 1090 && r.y0 >= 500 && r.y1 <= 2182));
      if (!ok) fail++; console.log(`  ${vw}px ${name}: ink x ${r.x0}-${r.x1}, y ${r.y0}-${r.y1} ${ok ? 'OK' : 'FAIL'}`);
    }
    if (vw === 390) { await pg.screenshot({ path: process.argv[2] || '/tmp/wallpaper-390.png', fullPage: true }); const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#dl')]); const p = await dl.path(); const buf = fs.readFileSync(p); console.log(`  PNG ${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)} (${dl.suggestedFilename()})`); if (buf.readUInt32BE(16) !== 1170 || buf.readUInt32BE(20) !== 2532) fail++; }
    await pg.close();
  }
  await b.close(); console.log(fail ? `FAILURES: ${fail}` : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
