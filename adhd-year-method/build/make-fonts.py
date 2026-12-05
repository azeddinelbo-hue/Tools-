# One-off: makes STATIC TrueType fonts (Chromium/Skia writes variable and CFF fonts as Type 3 in PDFs).
# Fraunces 400/600 from the variable woff2; Inter 400/500/600 from the system OTFs (converted CFF -> glyf).
from fontTools.ttLib import TTFont, newTable
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
import sys
D = 'fonts/'
for w in (400, 600):
    f = TTFont(D + 'fraunces.woff2'); inst = instantiateVariableFont(f, {'wght': w}); inst.flavor = None; inst.save(f'{D}Fraunces-{w}.ttf')
def otf2ttf(src, dst):
    f = TTFont(src); gs = f.getGlyphSet(); order = f.getGlyphOrder(); glyf = newTable('glyf'); glyf.glyphOrder = order; glyf.glyphs = {}
    for n in order:
        pen = TTGlyphPen(gs); gs[n].draw(Cu2QuPen(pen, 1.0, reverse_direction=True)); glyf.glyphs[n] = pen.glyph()
    f['loca'] = newTable('loca'); f['glyf'] = glyf; del f['CFF ']
    if 'VORG' in f: del f['VORG']
    f['maxp'] = newTable('maxp'); m = f['maxp']; m.tableVersion = 0x00010000
    for a in ('maxZones','maxTwilightPoints','maxStorage','maxFunctionDefs','maxInstructionDefs','maxStackElements','maxSizeOfInstructions','maxComponentElements'): setattr(m, a, 0)
    m.maxZones = 1; m.maxPoints = m.maxContours = m.maxCompositePoints = m.maxCompositeContours = m.maxComponentDepth = 0; m.numGlyphs = len(order)
    f['head'].glyphDataFormat = 0; f['post'].formatType = 2.0; f['post'].extraNames = []; f['post'].mapping = {}; f['post'].glyphOrder = order
    f.sfntVersion = '\x00\x01\x00\x00'; f.save(dst)
for name in ('Regular', 'Medium', 'SemiBold'):
    otf2ttf(f'/usr/share/fonts/opentype/inter/Inter-{name}.otf', f'{D}Inter-{name}.ttf')
print('ok')
