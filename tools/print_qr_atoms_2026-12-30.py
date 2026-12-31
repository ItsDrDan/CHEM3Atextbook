#!/usr/bin/env python3
"""Batch 2026-12-30: the atom experiments. Cathode ray tube, oil drops, gold foil and neutron in 2.1; hydrogen's lines in 3.2.
Adds one box to each draft page, its short link t/<code>.html and QR code, and writes atoms_2026-12-30.json
(page id, exact anchor, new box) for the live pages. Needs segno. Skips a page that already has its box."""
import html, json, os, segno
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
B = 'https://itsdrdan.github.io/CHEM3Atextbook/'; S = 'itsdrdan.github.io/CHEM3Atextbook/t/'
E = 'Explore It: '
D = 'drafts/ch02/2.1'
P = [
 (597862, D, '2-1b', '<p>A few years later, in 1909, Robert Millikan', E + 'Thomson&rsquo;s Cathode Ray Tube', 'Send the beam between two charged plates, change the metal, and see how Thomson found the electron. Tap Next to move through the steps. Nothing here is graded.', 'anim.html?a=ray', 740),
 (597862, D, '2-1c', '<h3>The nucleus</h3>', E + 'Millikan&rsquo;s Oil Drops', 'Turn up the voltage until a drop hangs still, then find the charge of one electron from three drops. Tap Next to move through the steps. Nothing here is graded.', 'anim.html?a=drop', 740),
 (597862, D, '2-1d', '<h3>Nuclear atomic theory in three sentences</h3>', E + 'The Gold Foil Experiment', 'Fire alpha particles at gold foil and see why the atom must have a tiny nucleus. Tap Next to move through the steps. Nothing here is graded.', 'anim.html?a=foil', 740),
 (597862, D, '2-1e', '<div class="box-example"><p class="boxtitle">Example \\(\\PageIndex{1}\\): Which result supports which model?</p>', E + 'Chadwick Finds the Neutron', 'Why does a helium nucleus have twice the mass of its protons? Follow the clues to the particle with no charge. Tap Next to move through the steps. Nothing here is graded.', 'anim.html?a=neutron', 740),
 (597879, 'drafts/ch03/3.2', '3-2c', '<h3>The toll-road analogy</h3>', E + 'Bohr and Hydrogen&rsquo;s Colored Lines', 'Lift an electron to a higher level, watch it drop, and see each kind of drop add a line to the spectrum. Tap Next to move through the steps. Nothing here is graded.', 'anim.html?a=lines', 740)]
RED = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" '
       'content="width=device-width,initial-scale=1"><title>Open</title><meta http-equiv="refresh" content="0; url=%s">'
       '<script>location.replace("%s")</script></head><body style="font-family:system-ui,sans-serif;padding:24px"><p><a href="%s">Open</a></p></body></html>')
import glob
out = []
for pid, f, code, anchor, title, text, path, h in P:
    f = f if f.endswith('.html') else glob.glob(f + '_*.html')[0]
    f = f if os.path.exists(f) else glob.glob('/'.join(f.split('/')[:-1]) + '/' + os.path.basename(f).split('_')[0] + '_*.html')[0]
    url = B + path; tryit = title.startswith('Try'); color = '#86509b' if tryit else '#2e7d32'
    credit = '' if tryit else ' Interactive by ItsDrDan (all rights reserved; linked, not part of the licensed text).'
    link = ('Not loading? <a href="%s" target="_blank" rel="noopener">Open these guided problems in a new tab</a>.' if tryit else
            '<a href="%s" target="_blank" rel="noopener">Open the animation in a new tab</a>.') % url
    box = ('<div class="box-note" style="border-left:6px solid %s;">\n<p class="boxtitle">%s</p>\n<p>%s</p>\n'
           '<p><iframe src="%s" width="100%%" height="%d" style="border:0;border-radius:12px;background:#ffffff;" title="%s" loading="lazy"></iframe></p>\n'
           '<div class="hideprint dd-noprint">\n<p style="font-size:0.9em;">%s%s</p>\n</div>\n'
           '<div class="showprint" style="font-size:0.9em;overflow:hidden;"><img src="%sqr/%s.svg" alt="QR code for %s%s" width="96" height="96" '
           'style="float:right;width:96px;height:96px;margin:0 0 6px 12px;" /><p>%s Scan the QR code or go to <strong>%s%s</strong>.%s</p></div>\n</div>\n\n'
           % (color, title, text, url, h, title, link, credit, B, code, S, code,
              'These guided problems run online.' if tryit else 'This animation runs online.', S, code, credit))
    s = open(f, encoding='utf-8').read()
    if path not in s:
        assert s.count(anchor) == 1, (f, s.count(anchor))
        open(f, 'w', encoding='utf-8').write(s.replace(anchor, box + anchor))
    open('t/%s.html' % code, 'w').write(RED % (url, url, url))
    segno.make('https://' + S + code, micro=False, error='m').save('qr/%s.svg' % code, kind='svg', scale=4, border=2, dark='#1f2a44', xmldecl=False, svgclass='segno', lineclass='qrline', omitsize=True)
    out.append({'id': pid, 'file': f, 'anchor': anchor, 'box': box})
json.dump(out, open('tools/atoms_2026-12-30.json', 'w'), ensure_ascii=False, indent=1)
print([(o['id'], o['file'], len(o['box'])) for o in out])
