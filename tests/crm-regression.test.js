const { chromium } = require('playwright');
const fs=require('fs');
let pass=0, fail=0; const ok=(c,m)=>{ (c?pass++:fail++); console.log((c?'PASS ':'FAIL ')+m); };
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({acceptDownloads:true});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  const reqs=[]; p.on('request',r=>{ if(!r.url().startsWith('file:')&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:')) reqs.push(r.url()); });
  const url=''+require('url').pathToFileURL(require('path').join(__dirname,'..','CRM.html')).href+''; await p.goto(url);
  ok(await p.locator('text=No companies yet').count()===1,'empty state');
  // T01
  await p.click('#btnNew'); await p.click('#fName button[type=submit]'); ok((await p.textContent('#newNameErr')).includes('required'),'name required');
  await p.fill('#newName','Acme Studio'); await p.click('#fName button[type=submit]');
  ok(await p.locator('#pForm').count()===1,'T01 profile opened');
  // T08 + validation
  await p.fill('#f_email','bad'); await p.click('#pSave'); ok((await p.textContent('#e_f_email')).includes('valid'),'email validation');
  await p.fill('#f_email','a@acme.com'); await p.fill('#f_website','https://www.acme.com'); await p.fill('#f_nextAction','Send intro'); 
  await p.fill('#f_clientFolder','nonsense'); await p.click('#pSave'); ok((await p.textContent('#e_f_clientFolder')).length>0,'folder validation');
  await p.fill('#f_clientFolder','C:\\Clients\\Acme'); await p.fill('#f_notes','secret note');
  const d=new Date(); d.setDate(d.getDate()-2); const pd=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  await p.fill('#f_followUpDate',pd); await p.click('#pSave');
  // T10 interaction (with unsaved edit preserved)
  await p.fill('#f_industry','Food'); 
  await p.fill('#i_sum','Sent intro email'); await p.click('#addInter');
  ok(await p.locator('.tl li').count()===1,'T10 interaction added');
  ok(await p.inputValue('#f_industry')==='Food','unsaved edit preserved after adding interaction');
  await p.click('#pSave');
  // T13 status change -> client keeps history
  await p.selectOption('#f_status','client'); await p.click('#pSave'); ok(await p.locator('.tl li').count()===1,'T13/T15 history kept on client conversion');
  await p.click('#pBack');
  ok((await p.textContent('tbody')).includes('overdue'),'T11 overdue shown');
  await p.selectOption('#fFollow','overdue'); ok(await p.locator('tbody tr').count()===1,'overdue filter');
  await p.selectOption('#fFollow','upcoming'); ok(await p.locator('text=No matching').count()===1,'no-results state');
  await p.selectOption('#fFollow',''); await p.fill('#q','secret'); ok(await p.locator('tbody tr').count()===1,'search finds notes');
  await p.fill('#q','');
  // T02 import 5
  const mk=n=>({name:'Co '+n,website:`https://co${n}.com`,industry:'Retail',research:{verified_facts:['f'+n],sources:['https://co'+n+'.com/about'],hypotheses:['h'+n]}});
  const five={companies:[1,2,3,4,5].map(mk)};
  const imp=async(obj)=>{ await p.click('#btnPaste'); await p.fill('#impText',typeof obj==='string'?obj:JSON.stringify(obj)); await p.click('#impGo'); };
  await imp(five); ok((await p.textContent('#impBody')).includes('New: 5'),'T02 preview 5 new'); await p.click('#impApply'); await p.click('#impFoot .btn'); 
  ok((await p.locator('tbody tr').count())===6,'T02 six rows total');
  // T03 reimport
  await imp(five); ok((await p.textContent('#impBody')).includes('Duplicate: 5'),'T03 duplicates'); ok(await p.locator('#impApply').isDisabled(),'nothing to apply'); await p.click('#impBack'); await p.click('[data-close]>>nth=-1').catch(()=>{}); await p.keyboard.press('Escape');
  // T06 malformed
  await imp('{bad json'); ok((await p.textContent('#impErr')).includes('not valid JSON'),'T06 malformed error'); await p.keyboard.press('Escape');
  // T04/T05/T07
  await imp({companies:[{name:'Co 1',website:'https://co1.com',industry:'Retail',location:'Paris',research:{observations:['new obs'],verified_facts:['f1']}, status:'closed', notes:'hack'}]});
  let t=await p.textContent('#impBody'); ok(t.includes('Update:')&&t.includes('Update: 1'),'T04 update'); ok(t.includes('status')&&t.includes('Ignored'),'protected keys ignored note'); await p.click('#impApply'); await p.keyboard.press('Escape');
  await imp({companies:[{name:'Co 2',website:'https://co2.com',industry:'Finance',location:''}]}); t=await p.textContent('#impBody'); ok(t.includes('Conflict: 1'),'T05 conflict'); ok(!(await p.locator('[data-diff]').first().isChecked()),'conflict not applied by default'); await p.click('#impApply').catch(()=>{}); 
  await p.keyboard.press('Escape');
  // name-only match -> conflict, skip default
  await imp({name:'Acme Studio'}); t=await p.textContent('#impBody'); ok(t.includes('Conflict: 1')&&t.includes('Only the company name'),'name-only match needs review'); ok(await p.locator('#impApply').isDisabled(),'name-only not auto merged'); await p.keyboard.press('Escape');
  // verify Co 1 status etc untouched and Co2 industry unchanged
  await p.click('tr:has-text("Co 2")'); ok(await p.inputValue('#f_industry')==='Retail','T05/T07 existing kept'); await p.click('#pBack');
  await p.click('tr:has-text("Co 1")'); ok(await p.inputValue('#f_status')==='not_contacted'&&await p.inputValue('#f_notes')==='','protected fields untouched'); ok((await p.inputValue('#f_location'))==='Paris','approved fill applied'); await p.click('#pBack');
  // T14 copy
  await p.click('tr:has-text("Acme")'); await p.click('#pCopy'); let o=await p.textContent('#cpOut'); ok(!o.includes('secret')&&!o.includes('a@acme.com')&&!o.includes('Sent intro email'),'T14 private excluded by default'); await p.check('[data-g=notes]'); ok((await p.textContent('#cpOut')).includes('secret note'),'notes included on request'); await p.keyboard.press('Escape'); await p.click('#pBack');
  // T17 persist
  await p.reload(); ok(await p.locator('tbody tr').count()===6,'T17 persistence');
  // T18/T19 backup & restore
  await p.click('#btnData'); const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#dBackup')]); const path=require('os').tmpdir()+'/crm-bk.json'; await dl.saveAs(path); const bk=JSON.parse(fs.readFileSync(path)); ok(bk.companies.length===6&&bk.interactions.length===1&&bk.schemaVersion===1,'T18 export valid'); await p.keyboard.press('Escape');
  // wipe via new context (another browser env)
  const p2=await (await b.newContext({acceptDownloads:true})).newPage(); await p2.goto(url); await p2.click('#btnData');
  fs.writeFileSync(path+'.bad','{"app":"x"}'); await p2.setInputFiles('#dFile',path+'.bad'); await p2.waitForSelector('#dMsg .err'); ok((await p2.textContent('#dMsg')).includes('cannot be restored'),'bad restore rejected');
  await p2.setInputFiles('#dFile',path); await p2.click('#dRestore'); await p2.click('#cYes'); await p2.waitForTimeout(300); await p2.keyboard.press('Escape');
  ok(await p2.locator('tbody tr').count()===6,'T19 restore in new browser env'); await p2.click('tr:has-text("Acme")'); ok(await p2.locator('.tl li').count()===1&&await p2.inputValue('#f_clientFolder')==='C:\\Clients\\Acme','restored history+folder');
  // logo
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==','base64'); fs.writeFileSync(path+'.png',png);
  await p2.setInputFiles('#f_logo',path+'.png'); await p2.click('#pSave'); await p2.reload(); await p2.click('tr:has-text("Acme")'); ok(await p2.locator('img#logoImg').count()===1,'T09 logo persists');
  // delete interaction confirm
  await p2.click('[data-del-i]'); await p2.click('#cYes'); await p2.waitForTimeout(300); ok(await p2.locator('.tl li').count()===0,'interaction deleted w/ confirm');
  ok(reqs.length===0,'T20 no network requests ('+reqs.join(',')+')');
  ok(errs.length===0,'no console errors '+errs.join('|'));
  await p2.setViewportSize({width:1000,height:700}); await p2.click('#pBack'); await p2.screenshot({path:path+'.shot.png'});
  console.log(`\n${pass} passed, ${fail} failed`); await b.close(); process.exit(fail?1:0);
})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
