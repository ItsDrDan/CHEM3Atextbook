#!/usr/bin/env python3
"""Batch 2026-12-30: guided problems in 8.2, 9.5, 11.4 and the dynamic equilibrium animation in 13.2.
Adds one box to each draft page, its short link t/<code>.html and QR code, and writes guided_2026-12-30.json
(page id, exact anchor, new box) for the live pages. Needs segno. Skips a page that already has its box."""
import html, json, os, segno
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
B = 'https://itsdrdan.github.io/CHEM3Atextbook/'; S = 'itsdrdan.github.io/CHEM3Atextbook/t/'
TIP = '<div class="box-note"><p class="boxtitle">Professor Tip</p>'
RIDE = '<div class="box-note" style="border-left:6px solid #2e7d32;">\n<p class="boxtitle">Explore It: Ride Line</p>'
TUT = ' Watch one problem worked out, then do more of the steps yourself on each new problem until you can work alone. Wrong answers get a hint. Your work stays in your browser and is not graded.'
P = [
 (597963, 'drafts/ch08/8.2_mass_to_mass.html', '8-2b', TIP, 'Try It: Guided Problems, Grams to Grams', 'Practice the full road map: grams to moles, the mole ratio, and moles to grams.' + TUT, 'tutor.html?t=stoich', 1000),
 (597984, 'drafts/ch09/9.5', '9-5d', TIP, 'Try It: Guided Problems, Heat', 'Decide whether the temperature or the phase is changing, then use q = mc&Delta;T or q = n&Delta;H.' + TUT, 'tutor.html?t=heat', 1000),
 (598019, 'drafts/ch11/11.4', '11-4d', TIP, 'Try It: Guided Problems, Making Solutions', 'Find the grams to weigh out, the molarity, or the volume of stock for a dilution.' + TUT, 'tutor.html?t=molarity', 1000),
 (598046, 'drafts/ch13/13.2_dynamic.html', '13-2c', RIDE, 'Explore It: Dynamic Equilibrium, Step by Step', 'Tap Next to watch particles in a flask reach equilibrium and keep reacting, then see the two tubs of water. A third version is practice with the graphs. Nothing here is graded.', 'anim.html?a=balance', 740)]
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
json.dump(out, open('tools/guided_2026-12-30.json', 'w'), ensure_ascii=False, indent=1)
print([(o['id'], o['file'], len(o['box'])) for o in out])
