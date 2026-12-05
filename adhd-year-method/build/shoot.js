// Screenshots planner brand pages: above-the-fold + a longer scroll capture.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });

const targets = process.argv.slice(2).length ? JSON.parse(process.argv[2]) : [
  ['clever-fox', 'https://cleverfoxplanner.com/'],
  ['panda', 'https://pandaplanner.com/'],
  ['full-focus', 'https://fullfocus.co/'],
  ['passion', 'https://passionplanner.com/'],
  ['erin-condren', 'https://www.erincondren.com/'],
  ['yearcompass', 'https://www.yearcompass.com/'],
  ['etsy-adhd-search', 'https://www.etsy.com/search?q=adhd%20planner'],
  ['etsy-adhd-listing', 'https://www.etsy.com/listing/1736957243/adhd-digital-planner-goodnotes-planner'],
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    locale: 'en-US',
  });
  for (const [name, url] of targets) {
    const page = await ctx.newPage();
    try {
      const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(5000);
      // try closing common popups
      for (const sel of ['button[aria-label*="lose" i]', '[class*="close" i] button', 'button:has-text("No thanks")', 'button:has-text("Accept")', 'button:has-text("Close")']) {
        try { await page.locator(sel).first().click({ timeout: 800 }); } catch {}
      }
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(OUT, `${name}-fold.png`) });
      // scroll to trigger lazy images, then capture up to 4 screens tall
      for (let y = 0; y < 3600; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(300); }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, `${name}-long.png`), clip: { x: 0, y: 0, width: 1440, height: 3600 }, fullPage: true });
      const text = await page.evaluate(() => document.body.innerText.slice(0, 6000));
      fs.writeFileSync(path.join(OUT, `${name}.txt`), `URL: ${page.url()}\nSTATUS: ${res && res.status()}\nTITLE: ${await page.title()}\n\n${text}`);
      console.log('ok', name, res && res.status(), page.url());
    } catch (e) {
      console.log('FAIL', name, e.message.split('\n')[0]);
    }
    await page.close();
  }
  await browser.close();
})();
