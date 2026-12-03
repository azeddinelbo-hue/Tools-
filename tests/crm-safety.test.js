/* Data-safety and usability tests for CRM.html.  Run: node tests/crm-safety.test.js  (needs playwright + chromium) */
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const URL = require('url').pathToFileURL(path.join(__dirname, '..', 'CRM.html')).href;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'crm-test-'));
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const now = () => new Date().toISOString();

function mkDb(extra = {}) {
  const t = now();
  const co = { id: crypto.randomUUID(), name: 'Seed Co', logo: null, industry: '', location: '', website: '', social: [],
    contact: { person: '', role: '', email: '', phone: '' },
    research: { source: '', verified_facts: [], sources: [], observations: [], hypotheses: [], potential_opportunities: [], relevance_reasons: [] },
    status: 'not_contacted', nextAction: '', followUpDate: null, notes: '', clientFolder: '', createdAt: t, updatedAt: t, ...extra };
  return { app: 'client-lead-manager', schemaVersion: 1, exportedAt: t, companies: [co], interactions: [] };
}
const writeTmp = (name, content) => { const p = path.join(TMP, name); fs.writeFileSync(p, typeof content === 'string' ? content : JSON.stringify(content)); return p; };

let browser;
async function fresh(opts = {}) {
  const ctx = await browser.newContext({ acceptDownloads: true });
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(URL);
  return p;
}
const stored = p => p.evaluate(() => localStorage.getItem('clm.db'));
const seed = async (p, raw) => { await p.evaluate(r => localStorage.setItem('clm.db', r), raw); await p.reload(); };
const failWrites = p => p.evaluate(() => { if (!window.__setItem) { window.__setItem = Storage.prototype.setItem; } Storage.prototype.setItem = function (k, v) { if (k === 'clm.db') throw new DOMException('quota', 'QuotaExceededError'); return window.__setItem.call(this, k, v); }; });
const allowWrites = p => p.evaluate(() => { Storage.prototype.setItem = window.__setItem; });
const downloaded = async (p, trigger) => { const [dl] = await Promise.all([p.waitForEvent('download'), trigger()]); return fs.readFileSync(await dl.path(), 'utf8'); };
const newCompany = async (p, name) => { await p.click('#btnNew'); await p.fill('#newName', name); await p.click('#fName button[type=submit]'); await p.waitForSelector('#pForm'); };
const dlgOpen = (p, sel) => p.evaluate(s => document.querySelector(s).open, sel);
const failDialogShown = async p => { await p.waitForSelector('#dlgConfirm[open]'); return (await p.textContent('#cTitle')) === 'Not saved'; };

(async () => {
  browser = await chromium.launch();

  /* ---------- 1. Unreadable stored data is protected ---------- */
  for (const [label, raw] of [
    ['corrupt JSON', '{not json'],
    ['invalid field type', JSON.stringify(mkDb({ notes: 42 }))],
    ['newer schema', JSON.stringify({ ...mkDb(), schemaVersion: 99 })],
  ]) {
    const p = await fresh(); await seed(p, raw);
    ok(await p.isVisible('#storageBanner') && (await p.textContent('#storageBanner')).includes('could not be read'), `[locked/${label}] banner explains the problem`);
    await p.click('#btnNew').catch(() => {});
    ok(!(await dlgOpen(p, '#dlgName')), `[locked/${label}] New company is refused`);
    await p.click('#btnPaste');
    ok(!(await dlgOpen(p, '#dlgImport')), `[locked/${label}] Paste import is refused`);
    ok((await stored(p)) === raw, `[locked/${label}] stored data byte-for-byte unchanged`);
    ok(p.errs.length === 0, `[locked/${label}] no page errors`);
    await p.context().close();
  }
  {
    const raw = '{not json'; const p = await fresh(); await seed(p, raw);
    const txt = await downloaded(p, () => p.click('#storageBanner >> text=Download original stored data'));
    ok(txt === raw, '[locked] original stored data can be downloaded exactly');
    // recovery: restore a valid backup
    const good = mkDb({ name: 'Recovered Co' }); good.companies[0].name = 'Recovered Co';
    await p.click('#storageBanner >> text=Restore from backup'); await p.setInputFiles('#dFile', writeTmp('good.json', good));
    await p.waitForSelector('#dRestore'); await p.click('#dRestore');
    const orig = await downloaded(p, () => p.click('#cYes'));
    ok(orig === raw, '[locked] original is downloaded again before it is replaced');
    await p.waitForSelector('#dMsg, #dataBody'); await p.click('#dlgData [data-close]');
    ok(!(await p.isVisible('#storageBanner')), '[locked] banner clears after restore');
    ok((await p.textContent('tbody')).includes('Recovered Co'), '[locked] restored company is shown');
    await newCompany(p, 'After recovery'); ok(true, '[locked] saving works again after recovery');
    ok(JSON.parse(await stored(p)).companies.length === 2, '[locked] both companies persisted');
    await p.context().close();
  }

  /* ---------- 2. Restore validation is strict and non-destructive ---------- */
  {
    const p = await fresh(); await newCompany(p, 'Keep Me'); await p.click('#pBack');
    const before = await stored(p);
    const cases = [
      ['notes is a number', d => { d.companies[0].notes = 42; }, 'notes must be text'],
      ['followUpDate 2026-99-99', d => { d.companies[0].followUpDate = '2026-99-99'; }, 'followUpDate'],
      ['followUpDate 2026-02-30', d => { d.companies[0].followUpDate = '2026-02-30'; }, 'followUpDate'],
      ['createdAt garbage', d => { d.companies[0].createdAt = 'yesterday'; }, 'createdAt'],
      ['updatedAt impossible', d => { d.companies[0].updatedAt = '2026-13-01T00:00:00.000Z'; }, 'updatedAt'],
      ['logo not an image', d => { d.companies[0].logo = 'http://x/y.png'; }, 'logo'],
      ['research list has number', d => { d.companies[0].research.hypotheses = ['ok', 3]; }, 'research.hypotheses'],
      ['contact.phone is number', d => { d.companies[0].contact.phone = 5551234; }, 'contact.phone'],
      ['social url is number', d => { d.companies[0].social = [{ platform: 'x', url: 7 }]; }, 'social link'],
      ['interaction with bad date', d => { d.interactions.push({ id: crypto.randomUUID(), companyId: d.companies[0].id, datetime: '2026-99-99T10:00:00Z', channel: 'email', summary: 's', outcome: '' }); }, 'not a valid date'],
      ['interaction outcome is object', d => { d.interactions.push({ id: crypto.randomUUID(), companyId: d.companies[0].id, datetime: now(), channel: 'email', summary: 's', outcome: {} }); }, 'outcome must be text'],
    ];
    await p.click('#btnData');
    for (const [label, mut, expect] of cases) {
      const d = mkDb(); mut(d);
      await p.setInputFiles('#dFile', writeTmp('bad.json', d));
      await p.waitForSelector('#dMsg .err');
      const msg = await p.textContent('#dMsg');
      ok(msg.includes('cannot be restored') && msg.includes(expect), `[restore] rejects: ${label}`);
      ok(!(await p.locator('#dRestore').count()), `[restore] no replace button offered: ${label}`);
      ok((await stored(p)) === before, `[restore] database unchanged: ${label}`);
      await p.evaluate(() => { document.querySelector('#dMsg').innerHTML = ''; document.querySelector('#dFile').value = ''; });
    }
    // a minimal valid backup (optional fields missing, null followUpDate) is still accepted
    const min = mkDb(); delete min.companies[0].notes; delete min.companies[0].contact; delete min.companies[0].social; min.companies[0].followUpDate = '2026-02-28';
    await p.setInputFiles('#dFile', writeTmp('min.json', min)); await p.waitForSelector('#dRestore');
    ok(true, '[restore] valid older-style backup with missing optional fields is accepted');
    await p.context().close();
  }

  /* ---------- 3. Failed storage writes ---------- */
  {
    const p = await fresh();
    // create
    await failWrites(p); await p.click('#btnNew'); await p.fill('#newName', 'Ghost'); await p.click('#fName button[type=submit]');
    ok(await failDialogShown(p), '[write-fail] create: failure dialog shown');
    const ud = await downloaded(p, () => p.click('#cYes'));
    ok(JSON.parse(ud).companies.some(c => c.name === 'Ghost'), '[write-fail] create: unsaved data downloadable and contains the change');
    ok((await stored(p)) === null, '[write-fail] create: nothing stored');
    ok(await dlgOpen(p, '#dlgName'), '[write-fail] create: name dialog stays open for retry');
    await p.keyboard.press('Escape'); await p.click('#dlgName [data-close]').catch(() => {});
    ok(await p.locator('text=No companies yet').count() === 1, '[write-fail] create: nothing appears in the list');
    await allowWrites(p); await p.click('#btnNew'); await p.fill('#newName', 'Real'); await p.click('#fName button[type=submit]'); await p.waitForSelector('#pForm');
    ok(JSON.parse(await stored(p)).companies.length === 1, '[write-fail] create: retry succeeds');

    // profile edit
    await p.fill('#f_industry', 'Food'); await failWrites(p); await p.click('#pSave');
    ok(await failDialogShown(p), '[write-fail] edit: failure dialog shown'); await p.click('#cNo');
    ok(await p.inputValue('#f_industry') === 'Food' && await p.isVisible('#dirtyNote'), '[write-fail] edit: form keeps the edit and stays marked unsaved');
    ok(JSON.parse(await stored(p)).companies[0].industry === '', '[write-fail] edit: storage unchanged');
    await allowWrites(p); await p.click('#pSave'); await p.waitForTimeout(100);
    ok(JSON.parse(await stored(p)).companies[0].industry === 'Food' && !(await p.isVisible('#dirtyNote')), '[write-fail] edit: retry succeeds');

    // interactions
    await p.fill('#i_sum', 'Hello'); await failWrites(p); await p.click('#addInter');
    ok(await failDialogShown(p), '[write-fail] add interaction: failure dialog'); await p.click('#cNo');
    ok(await p.locator('.tl li').count() === 0 && await p.inputValue('#i_sum') === 'Hello', '[write-fail] add interaction: not listed, text kept for retry');
    await allowWrites(p); await p.click('#addInter'); await p.waitForSelector('.tl li');
    await failWrites(p); await p.click('[data-edit-i]'); await p.fill('#ie_sum', 'Changed'); await p.click('#iSave');
    ok(await failDialogShown(p), '[write-fail] edit interaction: failure dialog'); await p.click('#cNo');
    ok(await dlgOpen(p, '#dlgInter') && (await p.textContent('.tl .sum')) === 'Hello', '[write-fail] edit interaction: dialog stays open, timeline unchanged');
    await p.click('#dlgInter [data-close]');
    await p.click('[data-del-i]'); await p.click('#cYes'); await p.waitForTimeout(100);
    ok(await failDialogShown(p), '[write-fail] delete interaction: failure dialog'); await p.click('#cNo');
    ok(await p.locator('.tl li').count() === 1, '[write-fail] delete interaction: still listed');

    // delete company
    await p.click('#pDelete'); await p.click('#cYes'); await p.waitForTimeout(100);
    ok(await failDialogShown(p), '[write-fail] delete company: failure dialog'); await p.click('#cNo');
    ok(await p.isVisible('#pForm') && JSON.parse(await stored(p)).companies.length === 1, '[write-fail] delete company: still present, profile still open');

    // import
    await allowWrites(p); await p.click('#pBack');
    await failWrites(p); await p.click('#btnPaste'); await p.fill('#impText', JSON.stringify({ companies: [{ name: 'Imported Co', website: 'https://imported.example.com' }] })); await p.click('#impGo'); await p.click('#impApply');
    await p.waitForSelector('#impRetry');
    ok((await p.textContent('#impBody')).includes('Import failed'), '[write-fail] import: failure reported');
    ok(JSON.parse(await stored(p)).companies.length === 1 && await p.locator('tbody tr').count() === 1, '[write-fail] import: nothing added');
    await allowWrites(p); await p.click('#impRetry'); await p.click('#impApply'); await p.waitForSelector('#impBody:has-text("Import finished")');
    ok(JSON.parse(await stored(p)).companies.length === 2, '[write-fail] import: retry from preview succeeds');
    await p.click('#impFoot .btn');

    // restore
    await p.click('#btnData'); await failWrites(p);
    await p.setInputFiles('#dFile', writeTmp('r.json', mkDb())); await p.waitForSelector('#dRestore'); await p.click('#dRestore');
    const bk = await downloaded(p, () => p.click('#cYes'));   // before-restore backup download
    await p.waitForSelector('#dMsg .err, #dataBody .err');
    ok((await p.textContent('#dataBody')).includes('Restore failed'), '[write-fail] restore: failure reported');
    ok(JSON.parse(await stored(p)).companies.length === 2 && await p.locator('#dlgData[open]').count() === 1, '[write-fail] restore: current data unchanged');
    ok(p.errs.length === 0, '[write-fail] no page errors');
    await p.context().close();
  }
  {
    // storage unavailable altogether
    const ctx = await browser.newContext(); await ctx.addInitScript(() => { Storage.prototype.getItem = function () { throw new Error('blocked'); }; Storage.prototype.setItem = function () { throw new Error('blocked'); }; });
    const p = await ctx.newPage(); await p.goto(URL);
    ok((await p.textContent('#storageBanner')).includes('unavailable'), '[no-storage] banner shown');
    await p.click('#btnNew'); await p.fill('#newName', 'Nope'); await p.click('#fName button[type=submit]');
    ok(await failDialogShown(p), '[no-storage] creating reports failure instead of success');
    await p.click('#cNo'); await p.click('#dlgName [data-close]');
    ok(await p.locator('text=No companies yet').count() === 1, '[no-storage] interface shows nothing was created');
    await ctx.close();
  }

  /* ---------- 4. New company with unsaved edits ---------- */
  {
    const p = await fresh(); await newCompany(p, 'Alpha'); await p.fill('#f_industry', 'Wip'); // dirty
    const before = await stored(p);
    await p.click('#btnNew'); await p.waitForSelector('#dlgConfirm[open]');
    ok((await p.textContent('#cTitle')) === 'Unsaved changes', '[new/dirty] asks about discarding first');
    ok(!(await dlgOpen(p, '#dlgName')), '[new/dirty] name dialog not opened yet');
    await p.click('#cNo');
    ok(await p.isVisible('#pForm') && await p.inputValue('#f_industry') === 'Wip', '[new/dirty] cancel keeps the profile and its edits');
    ok((await stored(p)) === before && !(await dlgOpen(p, '#dlgName')), '[new/dirty] cancel leaves the database unchanged');
    await p.click('#btnNew'); await p.click('#cYes'); await p.waitForSelector('#dlgName[open]');
    await p.click('#dlgName [data-close]');
    ok(await p.isVisible('#pForm') && await p.inputValue('#f_industry') === 'Wip', '[new/dirty] cancelling the name dialog also keeps the edits');
    ok((await stored(p)) === before, '[new/dirty] database still unchanged');
    await p.click('#btnNew'); await p.click('#cYes'); await p.fill('#newName', 'Beta'); await p.click('#fName button[type=submit]'); await p.waitForSelector('#pForm');
    ok(!(await dlgOpen(p, '#dlgConfirm')), '[new/dirty] no second prompt after Create');
    ok(await p.inputValue('#f_name') === 'Beta' && JSON.parse(await stored(p)).companies.length === 2, '[new/dirty] discard + create gives the new profile');
    ok(JSON.parse(await stored(p)).companies.find(c => c.name === 'Alpha').industry === '', '[new/dirty] discarded edit was not saved');
    await p.context().close();
  }

  /* ---------- 5. Keyboard-accessible sorting ---------- */
  {
    const p = await fresh();
    const d = mkDb(); const t = now();
    for (const n of ['Charlie', 'Alpha', 'Bravo']) { const c = JSON.parse(JSON.stringify(d.companies[0])); c.id = crypto.randomUUID(); c.name = n; d.companies.push(c); }
    d.companies.shift(); await seed(p, JSON.stringify(d));
    ok(await p.locator('th button[data-sort]').count() === 5, '[sort] every column header contains a real button');
    const sortOf = k => p.getAttribute(`th:has([data-sort="${k}"])`, 'aria-sort');
    const names = () => p.$$eval('tbody tr td:first-child', e => e.map(x => x.textContent.trim().replace(/^\S\s*/, '')));
    await p.focus('[data-sort="name"]'); await p.keyboard.press('Enter');
    ok(await sortOf('name') === 'ascending' && (await sortOf('status')) === 'none', '[sort] Enter sorts ascending; aria-sort accurate');
    ok((await names()).join() === 'Alpha,Bravo,Charlie', '[sort] rows ordered A→Z');
    ok(await p.evaluate(() => document.activeElement.dataset.sort) === 'name', '[sort] focus stays on the header button');
    await p.keyboard.press('Space');
    ok(await sortOf('name') === 'descending' && (await names()).join() === 'Charlie,Bravo,Alpha', '[sort] Space toggles to descending');
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.dataset.sort) === 'status', '[sort] Tab reaches the next header');
    await p.context().close();
  }

  /* ---------- 6. Contact validation is the same everywhere ---------- */
  {
    const p = await fresh(); await newCompany(p, 'Phones');
    for (const [v, good] of [['(555) 123-4567', true], ['+44 20 7946 0958', true], ['555-1234 ext 12', true], ['abc', false], ['12', false], ['555-CALL-NOW', false]]) {
      await p.fill('#f_phone', v); await p.click('#pSave');
      const err = await p.textContent('#e_f_phone');
      ok(good ? err === '' : err.includes('valid phone'), `[phone/manual] "${v}" ${good ? 'accepted' : 'rejected'}`);
    }
    await p.fill('#f_phone', ''); await p.click('#pSave'); await p.click('#pBack');
    const imp = async rec => { await p.click('#btnPaste'); await p.fill('#impText', JSON.stringify(rec)); await p.click('#impGo'); return p.textContent('#impBody'); };
    let t = await imp({ name: 'Bad Phone', website: 'https://badphone.example.com', contact: { phone: 'abc' } });
    ok(t.includes('Invalid: 1') && t.includes('phone'), '[phone/import] invalid phone marks the record Invalid');
    await p.keyboard.press('Escape');
    t = await imp({ name: 'Bad Mail', website: 'https://badmail.example.com', contact: { email: 'nope' } });
    ok(t.includes('Invalid: 1'), '[email/import] invalid email marks the record Invalid'); await p.keyboard.press('Escape');
    t = await imp({ name: 'Good Phone', website: 'https://goodphone.example.com', contact: { phone: '(555) 123-4567', email: 'a@b.co' }, status: 'closed', notes: 'x' });
    ok(t.includes('New: 1') && t.includes('Ignored'), '[phone/import] valid phone accepted; protected fields still ignored');
    await p.click('#impApply'); await p.click('#impFoot .btn');
    const g = JSON.parse(await stored(p)).companies.find(c => c.name === 'Good Phone');
    ok(g.contact.phone === '(555) 123-4567' && g.status === 'not_contacted' && g.notes === '', '[phone/import] imported data stored; status and notes not overwritten');
    await p.context().close();
  }

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
