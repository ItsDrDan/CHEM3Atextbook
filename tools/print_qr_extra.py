#!/usr/bin/env python3
"""Print batch P1, follow-up (2026-12-04): the same QR treatment for the one back-matter page with online links,
Preparing for the ACS Final (page 598145, drafts/front/acs_final_prep.html): its Final Boss link and its whole-course
Try It box printed "Open the Final Boss in a new tab" and "Not loading? ..." in the full-book PDF after batch P1.
Codes acs-a, acs-b. Writes the draft, t/ and qr/ files and tools/print_qr_extra_2026-12-04.json (same format as P1).
Run: <python with segno> tools/print_qr_extra.py"""
import html, json, os, re, segno

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
F, PID = 'drafts/front/acs_final_prep.html', '598145'
BASE, SHORT = 'https://itsdrdan.github.io/CHEM3Atextbook/', 'itsdrdan.github.io/CHEM3Atextbook/t/'
P1 = json.load(open('tools/print_qr_2026-12-04.json'))
RED = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" '
       'content="width=device-width,initial-scale=1"><title>Open</title><meta http-equiv="refresh" content="0; url=%s">'
       '<script>location.replace("%s")</script></head><body style="font-family:system-ui,sans-serif;padding:24px"><p><a href="%s">'
       'Open</a></p></body></html>')


def qr_block(code, sentence, tail=''):
    return ('<div class="showprint" style="font-size:0.9em;overflow:hidden;"><img src="%sqr/%s.svg" alt="QR code for %s%s" '
            'width="96" height="96" style="float:right;width:96px;height:96px;margin:0 0 6px 12px;" /><p>%s Scan the QR code or go to '
            '<strong>%s%s</strong>.%s</p></div>' % (BASE, code, SHORT, code, sentence, SHORT, code, (' ' + tail) if tail else ''))


s = open(F, encoding='utf-8').read()
boxes = []
g = re.search(r'<p style="font-size:0\.9em;">(<a href="([^"]+)" target="_blank" rel="noopener">Open the Final Boss in a new tab</a>)\.\s*(.*?)</p>', s, re.S)
t = re.search(r'<p style="font-size:0\.9em;">Not loading\? <a href="([^"]+)" target="_blank" rel="noopener">Open this practice in a new tab</a>\.</p>', s)
assert g and t
for code, m, url, sentence, tail in (('acs-a', g, g.group(2), 'This game runs online.', g.group(3).strip()),
                                     ('acs-b', t, t.group(1), 'This practice runs online.', '')):
    new = '<div class="hideprint dd-noprint">\n' + m.group(0) + '\n</div>\n' + qr_block(code, sentence, tail)
    assert s.count(m.group(0)) == 1
    s = s.replace(m.group(0), new); boxes.append({'old': m.group(0), 'new': new})
    u = html.unescape(url)
    open('t/%s.html' % code, 'w').write(RED % (html.escape(u, quote=True), u, html.escape(u, quote=True)))
    segno.make('https://' + SHORT + code, micro=False, error='m').save('qr/%s.svg' % code, kind='svg', scale=4, border=2,
                                                                        dark='#1f2a44', xmldecl=False, svgclass='segno', lineclass='qrline', omitsize=True)
s = s.rstrip('\n') + '\n' + P1['print_rule'] + '\n'
open(F, 'w', encoding='utf-8').write(s)
json.dump({'batch': 'P1-extra', 'date': '2026-12-04', 'print_rule': P1['print_rule'], 'arrow': P1['arrow'],
           'pages': {PID: {'file': F, 'section': 'ACS', 'boxes': boxes, 'arrows': 0, 'print_rule': True}}},
          open('tools/print_qr_extra_2026-12-04.json', 'w'), ensure_ascii=False, indent=1)
print('ok', len(boxes))
