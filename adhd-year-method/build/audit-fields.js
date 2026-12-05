// Field audit for a fillable PDF: counts per page, names, tooltips, radio groups, mirrors, min tick size, annotation order.
const { PDFDocument, PDFName, PDFTextField, PDFCheckBox, PDFRadioGroup } = require('pdf-lib'); const fs = require('fs');
(async () => {
  const f = process.argv[2]; const d = await PDFDocument.load(fs.readFileSync(f)); const pages = d.getPages(); const form = d.getForm();
  const per = {}, issues = []; let text = 0, cbs = 0, rad = 0, mirrors = [], noTU = 0, small = 0, generic = 0;
  for (const fl of form.getFields()) {
    const ws = fl.acroField.getWidgets(); const n = fl.getName();
    const kind = fl instanceof PDFTextField ? 'text' : fl instanceof PDFCheckBox ? 'cb' : fl instanceof PDFRadioGroup ? 'radio' : '?';
    if (kind === 'text') text++; else if (kind === 'cb') cbs++; else if (kind === 'radio') rad++;
    if (!fl.acroField.dict.get(PDFName.of('TU'))) noTU++;
    if (/^f\d+_\d+$/.test(n) || n.includes('_auto')) generic++;
    if (ws.length > 1 && kind === 'text') mirrors.push(n + ' x' + ws.length);
    for (const w of ws) { const r = w.getRectangle(); const pi = pages.findIndex(p => p.ref === w.P()); per[pi + 1] = (per[pi + 1] || 0) + 1; if (kind !== 'text' && (r.width < 13.9 || r.height < 13.9)) small++; }
  }
  // annotation order vs reading order (top->bottom inversions larger than 40pt)
  let inv = 0;
  pages.forEach((p, i) => { const an = p.node.Annots(); if (!an) return; let prevY = Infinity; for (let k = 0; k < an.size(); k++) { const a = an.lookup(k); const r = a.lookup(PDFName.of('Rect')); const y = r.lookup(1).asNumber(); if (y > prevY + 40) inv++; prevY = y; } });
  const tabs = pages.filter(p => p.node.get(PDFName.of('Tabs'))).length;
  console.log(JSON.stringify({ file: f.split('/').pop(), pages: pages.length, fields: form.getFields().length, text, checkboxes: cbs, radioGroups: rad, noTooltip: noTU, genericNames: generic, tickTargetsUnder14pt: small, tabsStructure: tabs + '/' + pages.length, orderInversions: inv, mirrored: mirrors.length }));
  console.log('per page', JSON.stringify(per)); console.log('mirrors', mirrors.join(', '));
})();
