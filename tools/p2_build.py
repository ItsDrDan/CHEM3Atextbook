#!/usr/bin/env python3
"""Batch P2 (2026-12-04): four items carried over from the CHEM 3B book.  DRAFT until published.

  A  Feedback line at the end of every section, Chapter Guide and Practice Problems page (not Practice Games):
     "Was something on this page confusing or wrong? Tell the author (no name is sent)." It opens report.html?p=<id>
     (this repo), which posts {type:"report", game:"textbook-3a"} to the shared stats script ("Question reports" tab,
     the same one the CHEM 3B book, TEAS and MCAT use). Neutral wording: other faculty use this book and the text never
     says "Dr. Dan". Screen only (hideprint.dd-noprint + the P1 print rule).
  B  Virtual Lab Hub line in each of the 16 In the Lab boxes: "Virtual lab: Experiment 1a – Making Measurements
     (simulation)" linking itsdrdan.github.io/chem3alabs/labs/<id>/, plus a printed QR code and short address t/vl<id>.
  C  Plain-language rewrites of the hardest prose paragraphs (tools/p2_rewrites.py).
  D  Isolation Station (algebratrainer, ?course=3A) on the 1.13 and 10.9 Practice Games pages, as a link with a printed
     QR code. Not framed: the game calls scrollIntoView and has no frame shim, so a frame would scroll the textbook page.
Writes the drafts, report.html's SECTIONS map, t/ and qr/ files, and tools/p2_2026-12-04.json: for each page id, the
exact replacements (applied in order; each must match once) and whether the page needs the P1 print rule.
Run: <python with segno> tools/p2_build.py   (from a clean checkout of the drafts)"""
import glob, html, json, os, re, sys

R0 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); os.chdir(R0)
sys.path.insert(0, 'tools')
from p2_rewrites import R as REWRITES
import segno

src = open('backmatter/build_backmatter.py').read(); ns = {}
exec(src[src.index('IDS = {'):src.index('\n\n', src.index("'14.10'"))], ns); IDS = dict(ns['IDS']); IDS['1.0'] = 597676; IDS['11.0'] = 597489
TITLES = json.load(open('tools/page_titles_2026-12-04.json'))
P1 = json.load(open('tools/print_qr_2026-12-04.json'))
BASE, SHORT = 'https://itsdrdan.github.io/CHEM3Atextbook/', 'itsdrdan.github.io/CHEM3Atextbook/t/'
LABS = {'0a': 'Lab Exploration', '1a': 'Making Measurements', '3a': 'Electrons in Atoms', '4b': 'Rolling for Compound Initiative',
        '5a': 'Empirical Formula', '6a': 'Molecular Modeling', '7a': 'Calorimetry', '8a': 'Determination of the Gas Constant R',
        '9a': 'Solutions and Dilutions', '10a': 'Types of Reactions', '11a': 'Synthesis of Alum', '12a': 'pH of Household Items',
        '12b': 'Determination of Citric Acid in Soda'}
INLAB = {'1.0': ['0a', '1a'], '1.3.3': ['1a'], '1.9': ['1a'], '3.2': ['3a'], '4.6': ['4b'], '6.3': ['6a'], '6.7': ['5a'], '7.5': ['10a'],
         '8.3': ['8a'], '8.5': ['11a'], '9.3': ['7a'], '9.5': ['7a'], '10.6': ['8a'], '11.4': ['9a'], '11.5': ['12b'], '12.1': ['12a']}
RED = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" '
       'content="width=device-width,initial-scale=1"><title>Open</title><meta http-equiv="refresh" content="0; url=%s">'
       '<script>location.replace("%s")</script></head><body style="font-family:system-ui,sans-serif;padding:24px"><p><a href="%s">'
       'Open</a></p></body></html>')
links = {}


def qr_block(code, sentence, tail=''):
    return ('<div class="showprint" style="font-size:0.9em;overflow:hidden;"><img src="%sqr/%s.svg" alt="QR code for %s%s" '
            'width="96" height="96" style="float:right;width:96px;height:96px;margin:0 0 6px 12px;" /><p>%s Scan the QR code or go to '
            '<strong>%s%s</strong>.%s</p></div>' % (BASE, code, SHORT, code, sentence, SHORT, code, (' ' + tail) if tail else ''))


def sec_of(f):
    return os.path.basename(f).split('_')[0]


files = {sec_of(f): f for f in glob.glob('drafts/ch*/*.html')}
pages = {}          # sec -> [text, edits]


def page(sec):
    if sec not in pages:
        pages[sec] = [open(files[sec], encoding='utf-8').read(), []]
    return pages[sec]


def edit(sec, old, new, note):
    pg = page(sec)
    assert pg[0].count(old) == 1, (sec, note, pg[0].count(old), old[:80])
    pg[0] = pg[0].replace(old, new); pg[1].append({'old': old, 'new': new, 'count': 1, 'note': note})


def anchored_insert(sec, k, text, note):
    """insert `text` at index k, recorded as an exact replacement of the shortest unique text before k"""
    t = page(sec)[0]; n = 80
    while t.count(t[max(0, k - n):k]) != 1:
        n += 60; assert n < 5000, (sec, note)
    pre = t[max(0, k - n):k]
    edit(sec, pre, pre + text, note)


# ---- C rewrites
for kind, f, start, body in REWRITES:
    sec = sec_of(f); t = page(sec)[0]
    assert t.count(start) == 1, (f, start, t.count(start))
    i = t.find(start); m = list(re.finditer(r'<(p|li)\b[^>]*>', t[:i]))[-1]; tag = m.group(1)
    j = t.find('</%s>' % tag, i) + len(tag) + 3; old = t[m.start():j]; inner = old[len(m.group(0)):-(len(tag) + 3)]
    if kind == 'full':
        new_inner = body
        for k_, a in enumerate(re.findall(r'<a\b[^>]*>.*?</a>', inner, re.S)):
            new_inner = new_inner.replace('{A%d}' % k_, a)
    else:
        new_inner = inner
        for a, b in body:
            assert new_inner.count(a) == 1, (f, a[:60]); new_inner = new_inner.replace(a, b)
    assert len(re.findall(r'<a\b', inner)) == len(re.findall(r'<a\b', new_inner)), (f, 'links changed')
    for tg in ('<sub>', '<sup>', '<strong>'):
        assert new_inner.count(tg) >= inner.count(tg) - (1 if tg == '<strong>' else 0), (f, tg, inner.count(tg), new_inner.count(tg))
    edit(sec, old, m.group(0) + new_inner + '</%s>' % tag, 'C %s: plain-language rewrite' % sec)

# ---- B virtual labs
for sec, labs in INLAB.items():
    t = page(sec)[0]
    m = re.search(r'<div class="box-note"><p class="boxtitle">In the Lab[^<]*</p>', t); assert m, sec
    e = t.find('</div>', m.end())
    lines = ''
    for lab in labs:
        url = 'https://itsdrdan.github.io/chem3alabs/labs/%s/' % lab; code = 'vl' + lab; links[code] = url
        lines += ('\n<p style="font-size:0.95em;"><strong>Virtual lab:</strong> <a href="%s" target="_blank" rel="noopener">Experiment %s &ndash; %s '
                  '(simulation)</a></p>\n%s' % (url, lab, LABS[lab], qr_block(code, 'This simulation runs online.')))
    anchored_insert(sec, e, lines + '\n', 'B %s: Virtual Lab Hub line(s) %s' % (sec, ', '.join(labs)))

# ---- D Isolation Station
ISO = ('<h2>Isolation Station (Algebra for Chemistry)</h2>\n<p>Rearrange chemistry equations step by step, then plug in the numbers: '
       '%s Each step gives feedback, and a &ldquo;Show me how&rdquo; button walks through it.</p>\n'
       '<div class="hideprint dd-noprint">\n<p style="font-size:0.9em;"><a href="https://itsdrdan.github.io/algebratrainer/?course=3A" '
       'target="_blank" rel="noopener">Open Isolation Station in a new tab</a>. Game by ItsDrDan (all rights reserved; linked, not part of the '
       'licensed text).</p>\n</div>\n%s\n\n')
for sec, why in (('1.13', 'the density and percent formulas from this chapter.'),
                 ('10.9', 'the gas laws from this chapter, such as solving P<sub>1</sub>V<sub>1</sub> = P<sub>2</sub>V<sub>2</sub> or PV = nRT for one variable.')):
    t = page(sec)[0]
    used = set(re.findall(r't/%s([a-z])</strong>' % re.escape(sec.replace('.', '-')), t))
    letter = next(c for c in 'abcdefghijklmnopqrstuvwxyz' if c not in used)
    code = sec.replace('.', '-') + letter; links[code] = 'https://itsdrdan.github.io/algebratrainer/?course=3A'
    block = ISO % (why, qr_block(code, 'This game runs online.', 'Game by ItsDrDan (all rights reserved; linked, not part of the licensed text).'))
    k = t.find('<h2>Quick Checks from This Chapter</h2>'); assert k > 0, sec
    anchored_insert(sec, k, block, 'D %s: Isolation Station (link + QR)' % sec)

# ---- A feedback line
LINE = ('<div class="hideprint dd-noprint dd-report" style="margin:1.5em 0 0.5em;padding-top:8px;border-top:1px solid #d9deea;font-size:0.9em;">'
        '<p>Was something on this page confusing or wrong? <a style="text-decoration:underline" href="%sreport.html?p=%s" target="_blank" '
        'rel="noopener">Tell the author</a> (no name is sent).</p></div>\n')
TAIL = re.compile(r'(?:\s*<style type="text/css">(?:(?!</style>).)*</style>)*\s*$', re.S)   # drafts have no wrapper divs: go before the style blocks only
feedback = []
for sec in sorted(files, key=lambda s: [int(x) for x in s.split('.')]):
    if sec not in IDS or 'games' in files[sec] or sec.endswith('.0'):
        continue
    t = page(sec)[0]
    k = TAIL.search(t).start()
    pre = t[:k]
    # never inside a box, details, list or table
    opened = [x for x in re.findall(r'<(/?)(div|details|ul|ol|table|section)\b', pre)]
    depth = {}
    for close, tag in opened:
        depth[tag] = depth.get(tag, 0) + (-1 if close else 1)
    assert all(v == 0 for v in depth.values()), (sec, depth)
    anchored_insert(sec, k, '\n' + LINE % (BASE, IDS[sec]), 'A %s: feedback line' % sec)
    feedback.append(sec)

# ---- print rule, write out
out = {}
for sec, (t, edits) in pages.items():
    needs_rule = 'hideprint dd-noprint' in t and 'div.hideprint.dd-noprint {' not in t
    if needs_rule:
        k = t.rfind('<style type="text/css">@media print { details > summary')
        t = t[:k] + P1['print_rule'] + '\n' + t[k:] if k >= 0 and t.rstrip().endswith('</style>') else t.rstrip('\n') + '\n' + P1['print_rule'] + '\n'
    open(files[sec], 'w', encoding='utf-8').write(t)
    out[str(IDS[sec])] = {'file': files[sec], 'section': sec, 'edits': edits, 'print_rule': needs_rule}
for code, url in links.items():
    open('t/%s.html' % code, 'w').write(RED % (html.escape(url, quote=True), url, html.escape(url, quote=True)))
    segno.make('https://' + SHORT + code, micro=False, error='m').save('qr/%s.svg' % code, kind='svg', scale=4, border=2,
                                                                        dark='#1f2a44', xmldecl=False, svgclass='segno', lineclass='qrline', omitsize=True)
r = open('report.html', encoding='utf-8').read()
r = re.sub(r'/\*SECTIONS\*/.*?/\*END\*/', lambda m: '/*SECTIONS*/' + json.dumps(TITLES, ensure_ascii=False, separators=(',', ':')) + '/*END*/', r, flags=re.S)
open('report.html', 'w', encoding='utf-8').write(r)
json.dump({'batch': 'P2', 'date': '2026-12-04', 'print_rule': P1['print_rule'], 'pages': out}, open('tools/p2_2026-12-04.json', 'w'), ensure_ascii=False, indent=1)
cnt = lambda c: sum(1 for v in out.values() for e in v['edits'] if e['note'].startswith(c))
print(len(out), 'pages | A feedback', cnt('A '), '| B vlab boxes', cnt('B '), '| C rewrites', cnt('C '), '| D isolation', cnt('D '),
      '| print rules added', sum(v['print_rule'] for v in out.values()), '| short links', len(links))
