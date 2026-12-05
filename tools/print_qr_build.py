#!/usr/bin/env python3
"""Print batch P1 (2026-12-04): QR codes for the online boxes, and an equilibrium arrow that prints.  DRAFT until published.

Found in Full (41).pdf (2026-11-20) and the fresh compile:
  1. Every Try It box prints "Not loading? Open this practice in a new tab." and every Explore It box prints
     "Open the ... in a new tab." On paper neither line goes anywhere: no address, no QR code.
  2. The equilibrium arrow written as &#8644; prints from a fallback Japanese font (IPAMincho): small and slanted.
Fix, the same way as the CHEM 3B book (ItsDrDan/textbook batches AK, AL and AX):
  1. The link line moves into <div class="hideprint dd-noprint"> (shown on screen, hidden in print), and a
     <div class="showprint"> block (print only) gives a 1-inch QR code and a short address,
     itsdrdan.github.io/CHEM3Atextbook/t/<code>. Explore It boxes keep their credit sentence in print.
     One print rule per page hides the link line (LibreTexts' PDF ignores plain .hideprint on some pages).
  2. &#8644; becomes the MathJax arrow \\(\\rightleftharpoons\\) (all 183 are in running text, none inside math or attributes).
Codes: section number with dashes + a letter per box on the page (1-1a, 12-6b ...). Writes t/<code>.html (redirect) and
qr/<code>.svg (segno: full https URL, error M, scale 4, border 2), updates drafts/ in place, and writes
tools/print_qr_2026-12-04.json: per page id, the expected counts and the exact box replacements for the live pages.
Run: <python with segno> tools/print_qr_build.py   (idempotent: boxes already converted are skipped)"""
import glob, html, json, os, re, sys

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R)
src = open('backmatter/build_backmatter.py').read(); ns = {}
exec(src[src.index('IDS = {'):src.index('\n\n', src.index("'14.10'"))], ns); IDS = dict(ns['IDS']); IDS['13.0'] = 597493

BASE = 'https://itsdrdan.github.io/CHEM3Atextbook/'
SHORT = 'itsdrdan.github.io/CHEM3Atextbook/t/'
PRINT_RULE = ('<style type="text/css">@media print { .mt-content-container div.hideprint.dd-noprint, div.hideprint.dd-noprint '
              '{ display: none !important; visibility: hidden !important; } }</style>')
ARROW_OLD, ARROW_NEW = '&#8644;', '\\(\\rightleftharpoons\\)'


def qr_block(code, sentence, tail=''):
    return ('<div class="showprint" style="font-size:0.9em;overflow:hidden;"><img src="%sqr/%s.svg" alt="QR code for %s%s" '
            'width="96" height="96" style="float:right;width:96px;height:96px;margin:0 0 6px 12px;" /><p>%s Scan the QR code or go to '
            '<strong>%s%s</strong>.%s</p></div>' % (BASE, code, SHORT, code, sentence, SHORT, code, (' ' + tail) if tail else ''))


TRY = re.compile(r'<p style="font-size:0\.9em;">Not loading\? <a href="([^"]+)" target="_blank" rel="noopener">Open this practice in a new tab</a>\.</p>')
EXP = re.compile(r'<p style="font-size:0\.9em;">(<a href="([^"]+)" target="_blank" rel="noopener">[^<]*</a>)(\.?\s*)(.*?)</p>', re.S)

GAME = re.compile(r'<p style="font-size:0\.9em;">(<a href="([^"]+)" target="_blank" rel="noopener">Open [^<]* in a new tab</a>)(\s*)(.*?)</p>', re.S)
links, report = {}, {}
for f in sorted(glob.glob('drafts/ch*/*.html'), key=lambda x: [int(n) for n in os.path.basename(x).split('_')[0].split('.')]):
    s = open(f, encoding='utf-8').read(); o = s
    sec = os.path.basename(f).split('_')[0]; pid = IDS.get(sec)
    if 'Not loading?' not in s and 'Explore It' not in s and ARROW_OLD not in s and 'in a new tab</a>' not in s:
        continue
    assert pid, f
    letters = iter('abcdefghijklmnopqrstuvwxyz')
    boxes = []
    # walk boxes in page order
    for m in re.finditer(r'<p class="boxtitle">(Try It|Explore It).*?</p>', s):
        b0 = m.start(); b1 = s.find('</div>', b0)
        box = s[b0:b1]
        if 'class="showprint"' in box:          # already converted
            next(letters); continue
        code = sec.replace('.', '-') + next(letters)
        if m.group(1) == 'Try It':
            t = TRY.search(box); assert t, (f, box[:80])
            url = html.unescape(t.group(1))
            new = '<div class="hideprint dd-noprint">\n' + t.group(0) + '\n</div>\n' + qr_block(code, 'This practice runs online.')
            boxes.append((t.group(0), new))
        else:
            t = EXP.search(box); assert t, (f, box[:80])
            url = html.unescape(t.group(2)); credit = t.group(4).strip()
            new = '<div class="hideprint dd-noprint">\n' + t.group(0) + '\n</div>\n' + qr_block(code, 'This lab runs online.', credit)
            boxes.append((t.group(0), new))
        links[code] = url
    for old, new in boxes:
        assert s.count(old) == 1, (f, old[:80])
        s = s.replace(old, new)
    # game links outside the boxes (Practice Games pages: one per embedded game, Final Boss included)
    for g in list(GAME.finditer(s)):
        if s[max(0, g.start() - 40):g.start()].endswith('<div class="hideprint dd-noprint">\n'):
            continue                                    # already converted
        code = sec.replace('.', '-') + next(letters)
        new = '<div class="hideprint dd-noprint">\n' + g.group(0) + '\n</div>\n' + qr_block(code, 'This game runs online.', g.group(4).strip().lstrip('.').strip())
        assert s.count(g.group(0)) == 1, (f, g.group(0)[:80])
        s = s.replace(g.group(0), new)
        boxes.append((g.group(0), new))
        links[code] = html.unescape(g.group(2))
    arrows = s.count(ARROW_OLD)
    s = s.replace(ARROW_OLD, ARROW_NEW)
    rule = False
    if boxes and 'div.hideprint.dd-noprint {' not in s:
        rule = True
        # the page's print layout style must stay the LAST thing on the page (CLAUDE.md, 2026-11-19): go just before it
        k = s.rfind('<style type="text/css">@media print { details > summary')
        s = s[:k] + PRINT_RULE + '\n' + s[k:] if k >= 0 and s.rstrip().endswith('</style>') else s.rstrip('\n') + '\n' + PRINT_RULE + '\n'
    if s != o:
        open(f, 'w', encoding='utf-8').write(s)
        report[str(pid)] = {'file': f, 'section': sec, 'boxes': [{'old': a, 'new': b} for a, b in boxes], 'arrows': arrows, 'print_rule': rule}

try:
    import segno
except ImportError:
    sys.exit('needs segno')
os.makedirs('t', exist_ok=True); os.makedirs('qr', exist_ok=True)
RED = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" '
       'content="width=device-width,initial-scale=1"><title>Open</title><meta http-equiv="refresh" content="0; url=%s">'
       '<script>location.replace("%s")</script></head><body style="font-family:system-ui,sans-serif;padding:24px"><p><a href="%s">'
       'Open</a></p></body></html>')
for code, url in links.items():
    ua = html.escape(url, quote=True)
    open('t/%s.html' % code, 'w').write(RED % (ua, url.replace('"', '%22'), ua))
    segno.make('https://' + SHORT + code, micro=False, error='m').save('qr/%s.svg' % code, kind='svg', scale=4, border=2,
                                                                        dark='#1f2a44', xmldecl=False, svgclass='segno', lineclass='qrline', omitsize=True)
json.dump({'batch': 'P1', 'date': '2026-12-04', 'print_rule': PRINT_RULE, 'arrow': [ARROW_OLD, ARROW_NEW], 'pages': report},
          open('tools/print_qr_2026-12-04.json', 'w'), ensure_ascii=False, indent=1)
print(len(report), 'pages;', sum(len(v['boxes']) for v in report.values()), 'boxes;', sum(v['arrows'] for v in report.values()),
      'arrows;', len(links), 'short links;', sum(v['print_rule'] for v in report.values()), 'print rules')
