/* Guided problem tutorials (tutor.html). Content is in js/tutor-data.js.
   Each tutorial goes: warm-up, a worked example, problems with fewer and fewer steps done, problems alone, look back.
   Progress stays in this browser only. */
(function () {
'use strict';
var Q = new URLSearchParams(location.search), id = Q.get('t') || 'stoich', T = window.ddTutor[id] || window.ddTutor.stoich, CP = window.ChemParse, fmt = window.ddTutorMake.fmt, KEY = 'tb3a-tutor-' + id, $ = function (i) { return document.getElementById(i); }, box = $('part');
var S = { part: 0, done: {}, miss: {}, solo: 0, say: '' }; try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
if (Q.get('part')) S.part = Q.get('part') - 1; S.part = Math.max(0, Math.min(T.parts.length - 1, S.part | 0));
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
function btn(txt, fn, cls) { var b = el('button', cls || '', txt); b.type = 'button'; b.onclick = fn; return b; }
function row() { var r = el('div', 'row'); [].slice.call(arguments).forEach(function (b) { if (b) r.appendChild(b); }); return r; }
function shuffle(L) { L = L.slice(); for (var i = L.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; } return L; }
function focus(e) { e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true }); }
function say(into) { var d = el('div', 'say'); d.setAttribute('aria-live', 'polite'); into.appendChild(d); return function (html, kind) { d.className = 'say' + (kind ? ' ' + kind : ''); d.innerHTML = html; }; }

function nav() {
  var o = $('parts'); o.innerHTML = ''; T.parts.forEach(function (p, i) { var li = el('li'), b = btn(S.done[i] && i !== S.part ? '✓' : String(i + 1), function () { go(i); }, S.done[i] ? 'done' : ''); b.setAttribute('aria-label', 'Part ' + (i + 1) + ': ' + p.name + (S.done[i] ? ', done' : '')); b.title = p.name; if (i === S.part) b.setAttribute('aria-current', 'step'); li.appendChild(b); o.appendChild(li); });
}
function go(i) { S.part = i; save(); show(); box.focus({ preventScroll: true }); var y = $('ttl').getBoundingClientRect().top; if (y < 0) window.scrollTo(0, 0); }
function finish(into) { // the part is done: offer the next one
  S.done[S.part] = 1; save(); nav(); var n = S.part + 1, r = n < T.parts.length ? row(btn('Next: ' + T.parts[n].name, function () { go(n); }, 'go')) : row(btn('Start over', function () { S = { part: 0, done: {}, miss: {}, solo: 0, say: '' }; go(0); })); into.appendChild(r); return r;
}
/* one question with choices. The first choice in the data is right. After a miss they can try again. */
function choices(into, q, list, onRight, onMiss) {
  var c = el('div', 'ch'), tell; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Choices'); shuffle(list.map(function (a, i) { return [a, i]; })).forEach(function (x) {
    var b = btn('<span>' + x[0][0] + '</span>', function () {
      if (x[1] === 0) { b.className = 'right'; b.insertAdjacentHTML('beforeend', '<i>✓ Correct</i>'); [].forEach.call(c.children, function (k) { k.disabled = true; }); tell(x[0][1], 'ok'); onRight(); }
      else { if (!b.className) b.insertAdjacentHTML('beforeend', '<i>✗ Not this one</i>'); b.className = 'wrong'; tell(x[0][1] + ' Try again.'); if (onMiss) onMiss(); }
    }); c.appendChild(b); });
  into.appendChild(c); tell = say(into); return c;
}
/* grade a typed number: value first, then sign and common slips, then rounding */
function grade(raw, n) {
  var v = CP.parseValue(raw); if (!String(raw).trim()) return [0, 'Type a number first.', 1]; if (isNaN(v)) return [0, CP.notNumberMsg(raw), 1];
  var near = function (x) { return Math.abs(v - x) <= Math.abs(x) * 0.01; }, a = fmt(n.v, n.sf);
  if (near(n.v)) {
    if (n.dp !== undefined) { var d = (String(raw).split('.')[1] || '').trim().length; if (d !== n.dp) return [0, 'Your math is right. When you subtract, keep the fewest decimal places: here that is ' + n.dp + '. Type it that way.', 1]; if (Math.abs(v - n.v) > 1e-9) return [0, 'Very close. Check the subtraction.']; return [1, 'Yes, ' + n.v.toFixed(n.dp).replace('-', '−') + ' ' + n.u + '.']; }
    if (CP.sfCount(raw) !== n.sf) return [0, 'Your math is right. Now round to ' + n.sf + ' significant figures.' + (/×/.test(a) ? ' This one needs scientific notation. You can type it like 4.72E3.' : ''), 1];
    if (Math.abs(v - Number(n.v.toPrecision(n.sf))) > Math.abs(n.v) * 1e-6) { var gap = Math.abs(v - n.v) / Math.pow(10, Math.floor(Math.log10(Math.abs(n.v))) - n.sf + 1); if (gap > 1.6) return [0, 'Very close. Enter it all at once on your calculator and round only at the end.', 1]; }
    return [1, 'Yes, ' + a + ' ' + n.u + '.'];
  }
  for (var i = 0; i < (n.miss || []).length; i++) if (near(n.miss[i][0])) return [0, n.miss[i][1]];
  return [0, 'Not quite. Check that you multiplied by every top and divided by every bottom.'];
}
var uid = 0;
function number(into, n, onRight, onMiss) {
  var k = 'n' + (++uid), d = el('div', 'num', '<label for="' + k + '" class="vh">Your answer in ' + n.u.replace(/<[^>]+>/g, '') + '</label><input id="' + k + '" autocomplete="off" autocapitalize="off" spellcheck="false"><span>' + n.u + '</span>'), inp = d.querySelector('input'), over = 0, tell, chk = btn('Check', check, 'go');
  function check() { if (over) return; var g = grade(inp.value, n); if (g[0]) { over = 1; inp.disabled = chk.disabled = true; chk.style.display = 'none'; tell(g[1], 'ok'); onRight(); } else { tell(g[1]); if (!g[2] && onMiss) onMiss(); inp.focus({ preventScroll: true }); } }
  inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } }; d.appendChild(chk); into.appendChild(d); tell = say(into);
}
function story(p) { return el('div', 'card', '<p>' + p.t + '</p>' + (p.eq ? '<p class="eq">' + p.eq + '</p>' : '') + (p.mm ? '<p class="small">' + p.mm + '</p>' : '')); }
/* a problem with its steps. o.from steps are already done, o.watch = the worked example, o.end(into, clean) runs after the last step */
function steps(into, p, o) {
  var L = p.steps, i = o.from || 0, list = el('ol', 'done-steps'), setup = el('div', 'setup'), now = el('div'), clean = true; into.appendChild(list); into.appendChild(setup); into.appendChild(now);
  function add(k) { list.appendChild(el('li', '', '<b>' + (k + 1) + '. ' + L[k].n + '</b>' + L[k].why)); }
  function set(k) { setup.style.display = k < 0 ? 'none' : ''; if (k >= 0) setup.innerHTML = '<span class="tag">Setup so far</span>' + L[k].set; }
  for (var k = 0; k < i; k++) add(k); set(i - 1);
  function next(move) {
    now.innerHTML = ''; if (i >= L.length) { setup.querySelector('.tag').textContent = 'Finished setup'; var c = el('div', 'say ok', '<b>Check it.</b> ' + p.check); now.appendChild(c); if (move) focus(c); o.end(now, clean); return; }
    var s = L[i], w = el('div', 'now'), h = el('h3', '', 'Step ' + (i + 1) + ' of ' + L.length + ': ' + s.n); w.appendChild(h); now.appendChild(w); if (move) focus(h);
    function done() { add(i); set(i); i++; }
    if (o.watch) {
      w.appendChild(el('p', '', s.why)); set(i); var after = function () { r.style.display = ''; }, r = row(btn(i < L.length - 1 ? 'Next step' : 'Check the answer', function () { done(); next(1); }, 'go'));
      if (s.think) { w.appendChild(el('p', '', '<b>' + s.think.q + '</b>')); choices(w, '', s.think.a, after); r.style.display = 'none'; } w.appendChild(r); return;
    }
    w.appendChild(el('p', '', s.q)); var missed = 0, bar = el('div', 'row'), tip, showB;
    function miss() { missed++; clean = false; S.miss[s.n] = (S.miss[s.n] || 0) + 1; save(); showB.style.display = ''; }
    function right() { bar.remove(); tip(''); done(); w.querySelector('.say').className += ' ok'; var r = row(btn(i < L.length ? 'Next step' : 'Check the answer', function () { next(1); }, 'go')); w.appendChild(r); r.firstChild.focus({ preventScroll: true }); }
    if (s.a) choices(w, '', s.a, right, miss); else number(w, s.num, right, miss);
    bar.appendChild(btn('Hint', function () { tip('<b>Hint:</b> ' + s.hint, 'tip'); }, 'dd-hint')); showB = btn('Show this step', function () { clean = false; if (!missed) S.miss[s.n] = (S.miss[s.n] || 0) + 1; save(); done(); next(1); }); showB.style.display = 'none'; bar.appendChild(showB); w.appendChild(bar); tip = say(w); tip('');
  }
  next(0);
}
var part = {
  warm: function (p) {
    var left = p.q.length; p.q.forEach(function (q, n) { var c = el('div', 'card'), rev, once; c.appendChild(el('p', '', '<b>' + (n + 1) + '.</b> ' + q.q)); choices(c, '', q.a, function () { if (!--left) { var r = finish(box); r.insertAdjacentHTML('beforebegin', '<div class="say ok">You are ready.</div>'); } }, function () { if (!once) { once = 1; rev = el('div', 'say tip', '<b>Quick review.</b> ' + q.rev); c.appendChild(rev); } }); box.appendChild(c); });
  },
  watch: function (p) { var m = p.p(); box.appendChild(story(m)); steps(box, m, { watch: 1, end: finish }); },
  fade: function (p) { var m = p.p(); box.appendChild(story(m)); steps(box, m, { from: p.from, end: finish }); },
  solo: function (p) {
    var bag = [], c = el('div'), tally = el('p', 'small'); box.appendChild(tally); box.appendChild(c);
    function count() { tally.innerHTML = '<b>Right on your own: ' + S.solo + (S.solo < 3 ? ' of 3' : '') + '</b>'; } count();
    function one(move) {
      c.innerHTML = ''; if (!bag.length) bag = shuffle(p.pool); var m = bag.pop()(), L = m.steps, last = L.filter(function (s) { return s.num; }).pop(), st = story(m), w = el('div', 'now'), h = el('h3', '', m.ask); c.appendChild(st); c.appendChild(w); w.appendChild(h); if (move) focus(h);
      function again(into) { if (S.solo >= 3 && !S.done[S.part]) finish(into); else if (S.done[S.part]) finish(into); var r = row(btn('New problem', function () { one(1); }, S.done[S.part] ? '' : 'go')); into.appendChild(r); return r; }
      number(w, last.num, function () { S.solo++; save(); count(); help.remove(); var all = L[L.length - 1]; w.appendChild(el('div', 'setup', '<span class="tag">Finished setup</span>' + all.set)); w.appendChild(el('p', '', m.check)); again(w); }, function () { S.miss[last.n] = (S.miss[last.n] || 0) + 1; save(); });
      var help = row(btn('Work through the steps', function () { w.remove(); steps(c, m, { from: 0, end: again }); focus(c.querySelector('h3')); }, 'dd-hint'), btn('New problem', function () { one(1); })); w.appendChild(help);
    } one(0);
  },
  look: function (p) {
    var names = Object.keys(p.fix), miss = names.filter(function (n) { return S.miss[n]; }).sort(function (a, b) { return S.miss[b] - S.miss[a]; }), a = el('div', 'card'), b = el('div', 'card'), tell, back;
    a.appendChild(el('p', '', '<b>Which step do you want to practice more?</b> ' + (miss.length ? 'You missed “' + miss[0] + '” the most.' : 'You have not missed any steps so far.'))); var r = el('div', 'row'); names.forEach(function (n) { var k = btn(n, function () { [].forEach.call(r.children, function (x) { x.setAttribute('aria-pressed', x === k); x.className = x === k ? 'go' : ''; }); tell('<b>' + n + '.</b> ' + p.fix[n][1], 'ok'); back.innerHTML = ''; back.appendChild(btn('Practice it in part ' + p.fix[n][0], function () { go(p.fix[n][0] - 1); })); }); k.setAttribute('aria-pressed', 'false'); r.appendChild(k); }); a.appendChild(r); tell = say(a); back = el('div', 'row'); a.appendChild(back); tell(''); box.appendChild(a);
    b.appendChild(el('p', '', '<label for="mine"><b>Explain it.</b> ' + p.tell + '</label>')); var t = el('textarea'); t.id = 'mine'; t.value = S.say; t.oninput = function () { S.say = t.value; save(); }; b.appendChild(t); var s2, once; b.appendChild(row(btn('Compare with a sample', function () { s2('<b>Sample answer.</b> ' + p.sample, 'ok'); if (!once) { once = 1; finish(box); } }, 'go'))); s2 = say(b); s2(''); b.appendChild(el('p', 'small', 'Your words stay on this device. Nobody else sees them.')); box.appendChild(b);
    box.appendChild(el('p', '', 'Want more? Try <a href="' + p.more[1] + '" target="_blank" rel="noopener">' + p.more[0] + '<span class="vh"> (opens in a new tab)</span></a>.'));
  }
};
function show() {
  var p = T.parts[S.part]; nav(); box.innerHTML = ''; box.appendChild(el('h2', '', 'Part ' + (S.part + 1) + ' of ' + T.parts.length + ': ' + p.name)); if (p.lead) box.appendChild(el('p', 'lead', p.lead)); part[p.k](p);
}
$('ttl').textContent = T.title; document.title = T.title; $('foot').textContent = T.foot + '. Your progress is saved in this browser only.';
if (Q.has('still')) { // for print: the worked examples, written out
  $('parts').remove(); $('foot').textContent = T.foot + '.'; T.parts.filter(function (p) { return p.k === 'watch'; }).forEach(function (p) { var m = p.p(), L = el('ol', 'done-steps'); box.appendChild(story(m)); m.steps.forEach(function (s, i) { L.appendChild(el('li', '', '<b>' + (i + 1) + '. ' + s.n + '</b>' + s.why)); }); box.appendChild(L); box.appendChild(el('div', 'setup', '<span class="tag">Finished setup</span>' + m.steps[m.steps.length - 1].set)); box.appendChild(el('div', 'say ok', '<b>Check it.</b> ' + m.check)); });
} else show();
})();
