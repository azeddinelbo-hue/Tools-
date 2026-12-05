// Persistence + messy-answer test for the fillable PDF. Usage: node build/test-persistence.js <in.pdf> <out.pdf>
const { PDFDocument } = require('pdf-lib'); const fs = require('fs'); const assert = require('assert');
const long = 'Finish the portfolio site: write the about page, pick six project photos, fix the contact form, ask two friends to proofread it, then publish it and tell people about it on Friday afternoon after the dentist.';
(async () => {
  let d = await PDFDocument.load(fs.readFileSync(process.argv[2])); let f = d.getForm(); const log = [];
  f.getTextField('next_action').setText('Call the dentist');
  f.getTextField('s1_goal1_name').setText('Steady sleep');          // goal v1
  f.getTextField('s1_smallest').setText('Phone on the hall charger');
  f.getTextField('s1_w01_what').setText(long);                       // long multi-line in the tracker
  f.getTextField('s1_w01_next').setText('Café – “quotes” ñ ü');       // accented / typographic
  f.getCheckBox('s1_w01_moved').check(); f.getCheckBox('s1_w02_paused').check(); f.getCheckBox('bothering_rest').check(); f.getCheckBox('restart_done').check();
  f.getRadioGroup('s1_reached').select('partly'); f.getRadioGroup('s1_reached').select('yes'); // exclusivity: last wins
  f.getRadioGroup('s1_decision').select('simplify'); f.getRadioGroup('now_season').select('s1');
  // change my mind: log the old goal, replace it, twice
  f.getTextField('s1_log1_goal').setText('Steady sleep'); f.getTextField('s1_log1_from').setText('1'); f.getTextField('s1_log1_to').setText('5'); f.getTextField('s1_log1_outcome').setText('Got easy');
  f.getTextField('s1_goal1_name').setText('Finish the portfolio');   // goal v2
  f.getTextField('s1_log2_goal').setText('Finish the portfolio'); f.getTextField('s1_log2_outcome').setText('Replaced');
  f.getTextField('s1_goal1_name').setText('Learn to cook one meal'); // goal v3
  { const t = await PDFDocument.load(fs.readFileSync(process.argv[2])); try { t.getForm().getTextField('s1_cue').setText('Reminder 🙂'); await t.save(); log.push('emoji: accepted'); } catch (e) { log.push('KNOWN LIMIT: emoji cannot be written by script (standard PDF font). Viewers handle typed text their own way: untested.'); } }
  let bytes = await d.save();
  for (let round = 1; round <= 2; round++) { d = await PDFDocument.load(bytes); f = d.getForm(); bytes = await d.save(); } // save, reload, save, reload
  d = await PDFDocument.load(bytes); f = d.getForm();
  assert.strictEqual(f.getTextField('next_action').getText(), 'Call the dentist');
  assert.strictEqual(f.getTextField('next_action').acroField.getWidgets().length, 2, 'next_action mirrored on 2 pages');
  assert.strictEqual(f.getTextField('s1_goal1_name').getText(), 'Learn to cook one meal');
  assert.strictEqual(f.getTextField('s1_goal1_name').acroField.getWidgets().length, 2);
  assert.strictEqual(f.getTextField('s1_w01_what').getText(), long, 'tracker history untouched by goal changes');
  assert.strictEqual(f.getTextField('s1_w01_next').getText(), 'Café – “quotes” ñ ü');
  assert.strictEqual(f.getTextField('s1_log1_goal').getText(), 'Steady sleep'); assert.strictEqual(f.getTextField('s1_log2_goal').getText(), 'Finish the portfolio');
  assert(f.getCheckBox('s1_w01_moved').isChecked() && f.getCheckBox('s1_w02_paused').isChecked() && !f.getCheckBox('s1_w01_paused').isChecked() && f.getCheckBox('bothering_rest').isChecked() && f.getCheckBox('restart_done').isChecked());
  assert.strictEqual(f.getRadioGroup('s1_reached').getSelected(), 'yes', 'radio exclusivity'); assert.strictEqual(f.getRadioGroup('s1_decision').getSelected(), 'simplify'); assert.strictEqual(f.getRadioGroup('now_season').getSelected(), 's1');
  log.push('PASS: values survive save→reload→save→reload; mirrors have 2 widgets; radios exclusive; tracker history unchanged after 3 goal changes');
  fs.writeFileSync(process.argv[3], await d.save()); console.log(log.join('\n'));
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
