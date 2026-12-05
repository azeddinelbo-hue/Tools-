// V6 behaviour (digital edition) checks on the default fillable PDF: persistence, mirrors, radio exclusivity/clearing, 120-char fill.
const { PDFDocument } = require('pdf-lib'); const fs = require('fs'), glob = require('path');
const root = 'out/' + fs.readdirSync('out')[0] + '/Digital edition'; const f = fs.readdirSync(root).find(x => x.startsWith('START WITH'));
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  let pdf = await PDFDocument.load(fs.readFileSync(`${root}/${f}`)); let form = pdf.getForm();
  const long = 'x'.repeat(120);
  form.getTextField('s1_goal1_name').setText('Publish my portfolio');
  form.getTextField('s1_success').setText(long);
  form.getTextField('s1_smallest').setText('open the folder');
  const rg = form.getRadioGroup('s1_w01_status'); rg.select('tried');
  rg.select('paused'); ok(rg.getSelected() === 'paused', 'radio: choosing Paused replaces Tried');
  form.getTextField('s1_w01_what').setText('é ü ñ ' + long);
  let b = await pdf.save(); pdf = await PDFDocument.load(b); form = pdf.getForm();
  b = await pdf.save(); pdf = await PDFDocument.load(b); form = pdf.getForm();
  ok(form.getTextField('s1_goal1_name').getText() === 'Publish my portfolio', 'text persists across 2 save/reload cycles');
  ok(form.getTextField('s1_success').getText() === long, '120-character answer persists');
  ok(form.getRadioGroup('s1_w01_status').getSelected() === 'paused', 'radio persists');
  const n = form.getTextField('s1_smallest').acroField.getWidgets().length; ok(n >= 2, `smallest-version mirrored (${n} widgets, one value)`);
  ok(form.getTextField('s1_focus').acroField.getWidgets().length >= 2, 'focus mirrored on Home/goal');
  form.getRadioGroup('s1_w01_status').clear(); b = await pdf.save(); pdf = await PDFDocument.load(b);
  ok(pdf.getForm().getRadioGroup('s1_w01_status').getSelected() === undefined, 'radio can be cleared (Tried/Paused → blank)');
  const names = pdf.getForm().getFields().length; ok(names > 300, `${names} fields`);
  process.exit(bad ? 1 : 0);
})();
