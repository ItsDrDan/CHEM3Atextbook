/* Stepped animations for the CHEM 3A textbook. Loaded by anim.html after ../textbook/js/anim-rx.js (shared drawing helpers, window.ddRx)
   and before ../textbook/js/anim.js (the shared player). Those two files live only in the textbook repo: do not copy them here.
   Scenes: give (6.1 ionic bonding), dissolve (7.4, 11.1), metal (7.7), foil (2.1), boil (9.8), kw (12.4), balance (13.2), ray, drop and neutron (2.1), lines (3.2).
   Each scene: {w, h, title, note, variants: [{name, steps: [{cap, secs, draw(ctx, f), ask: {a, ok, right, wrong}}]}]}; f runs 0 to 1 once per step.
   Drawn by Daniel Kwasniewski, CC BY 4.0. */
(function () {
'use strict';
var R = window.ddRx, TAU = R.TAU, INK = R.INK, BLUE = R.BLUE, RED = R.RED, seg = R.seg, lerp = R.lerp, line = R.line, alpha = R.alpha, arrow = R.arrow, NOW = 0; // NOW: seconds of gentle background motion
var GOLD = [243, 190, 84], GREEN = [126, 200, 140], COPPER = [201, 112, 62], SILVER = [205, 212, 219], ZINC = [150, 160, 172], CUION = [92, 160, 222], OX = [214, 60, 50], WHITE = [250, 250, 252], PALE = [214, 226, 240], S = {};

/* Shared drawing ---------------------------------------------------------- */
function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); }
var UP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', DN = '₀₁₂₃₄₅₆₇₈₉ʷ';
function text(c, s, x, y, px, o) { // real superscripts and subscripts, big enough to read; ʷ is the w in Kw
  o = o || {}; var w = (o.bold === 0 ? '500 ' : '700 '), run = [], tot = 0; c.save(); c.textBaseline = 'middle'; c.textAlign = 'left';
  Array.from(String(s)).forEach(function (ch) { var u = UP.indexOf(ch), d = DN.indexOf(ch), k = u >= 0 ? 1 : d >= 0 ? 2 : 0, t = k === 1 ? '0123456789+−'[u] : k === 2 ? '0123456789w'[d] : ch, L = run[run.length - 1]; if (L && L.k === k) L.t += t; else run.push({ k: k, t: t }); });
  run.forEach(function (q) { c.font = w + (q.k ? px * 0.74 : px) + 'px Inter,Helvetica,Arial,sans-serif'; q.w = c.measureText(q.t).width + (q.k ? 0.6 : 0); tot += q.w; });
  var X = o.align === 'left' ? x : o.align === 'right' ? x - tot : x - tot / 2; c.fillStyle = o.color || INK;
  run.forEach(function (q) { c.font = w + (q.k ? px * 0.74 : px) + 'px Inter,Helvetica,Arial,sans-serif'; c.fillText(q.t, X, y + (q.k === 1 ? -px * 0.34 : q.k === 2 ? px * 0.25 : 0)); X += q.w; }); c.restore(); return tot;
}
function swap(c, a, b, k, x, y, px, oa, ob) { alpha(c, 1 - ease(k * 2), function () { text(c, a, x, y, px, oa); }); alpha(c, ease(k * 2 - 1), function () { text(c, b, x, y, px, ob || oa); }); } // one label fades into another
function badge(c, s, x, y, col) { c.font = '700 17px Inter,Helvetica,Arial,sans-serif'; var w = s.length < 2 ? 28 : c.measureText(s).width + 24; box(c, x - w / 2, y - 14, w, 28, 14, col); text(c, s, x, y + 1, 17, { color: '#fff' }); }
function bob(i, k) { k = k === undefined ? 1 : k; return [3 * k * Math.sin(NOW * 1.3 + i * 2.1), 3 * k * Math.cos(NOW * 1.1 + i * 1.7)]; }
function rgb(a, k) { return 'rgb(' + a.map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }).join(',') + ')'; }
function mixc(a, b, f) { return a.map(function (v, i) { return v + (b[i] - v) * f; }); }
var SPR = {}, SPN = 0;
function ball(c, x, y, r, col, label, px, tc) { // small unlabeled balls are drawn once, then stamped, which keeps slow phones smooth
  if (!label && r < 16) {
    var k = c.getTransform().a * 1.25, key = r.toFixed(2) + '|' + k.toFixed(3) + '|' + col.join(), t = SPR[key], z = r + 2;
    if (!t) { if (SPN++ > 300) { SPR = {}; SPN = 0; } t = SPR[key] = document.createElement('canvas'); t.width = t.height = Math.ceil(2 * z * k); var d = t.getContext('2d'); d.setTransform(t.width / (2 * z), 0, 0, t.width / (2 * z), 0, 0); disc(d, z, z, r, col); }
    c.drawImage(t, x - z, y - z, 2 * z, 2 * z); return;
  }
  disc(c, x, y, r, col); if (label) text(c, label, x, y + 1, px || 17, { color: tc || INK });
}
function disc(c, x, y, r, col) {
  var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, rgb(col, 0.68)); g.addColorStop(0.5, rgb(col, 0.1)); g.addColorStop(1, rgb(col, -0.2));
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = r > 14 ? 1.6 : 1.1; c.strokeStyle = rgb(col, -0.48); c.stroke();
}
function box(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); } }
function water(c, x, y, a, k) { // a: the way the H side points
  a += 0.13 * Math.sin(NOW * 2.1 + x * 0.06 + y * 0.09); x += 0.9 * Math.sin(NOW * 1.7 + y * 0.1); y += 0.9 * Math.cos(NOW * 1.5 + x * 0.1);
  [-0.91, 0.91].forEach(function (d) { ball(c, x + 13.5 * k * Math.cos(a + d), y + 13.5 * k * Math.sin(a + d), 7.5 * k, WHITE); }); ball(c, x, y, 11.5 * k, OX);
}
function pt(a, b, f) { return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }
function rnd(n) { var v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
function big(c, x, y, w, col) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 9, y - w * 14); c.lineTo(x + 9, y - w * 14); c.closePath(); c.fillStyle = col; c.fill(); }
function varrow(c, x, y1, y2, col, w) { var s = y2 > y1 ? 1 : -1; line(c, x, y1, x, y2 - s * 10, w || 5, col); big(c, x, y2, s, col); }
function harrow(c, x1, x2, y, col) { var s = x2 > x1 ? 1 : -1; line(c, x1, y, x2 - s * 10, y, 4.5, col); c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - s * 14, y - 9); c.lineTo(x2 - s * 14, y + 9); c.closePath(); c.fillStyle = col; c.fill(); }
function glass(c, x, y, w, h, top, liq) { // a beaker: liquid from top down
  function wall() { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h - 14); c.arcTo(x, y + h, x + 14, y + h, 14); c.lineTo(x + w - 14, y + h); c.arcTo(x + w, y + h, x + w, y + h - 14, 14); c.lineTo(x + w, y); }
  c.save(); wall(); c.fillStyle = 'rgba(236,244,250,.55)'; c.fill();
  c.save(); c.clip(); var g = c.createLinearGradient(0, top, 0, y + h); g.addColorStop(0, rgb(liq, 0.25)); g.addColorStop(1, rgb(liq, 0)); c.fillStyle = g; c.fillRect(x, top, w, y + h - top); line(c, x, top, x + w, top, 2.5, rgb(liq, -0.25)); c.restore();
  wall(); c.lineWidth = 3.5; c.strokeStyle = '#6d7d8b'; c.lineJoin = 'round'; c.stroke(); line(c, x - 7, y, x, y, 3.5, '#6d7d8b'); line(c, x + w, y, x + w + 7, y, 3.5, '#6d7d8b'); c.restore();
}
var POOL = [206, 229, 246];

/* 1. Ionic bonding: give and take (6.1) ----------------------------------- */
var SLOT = [-1.75, -1.39, -0.18, 0.18, 1.39, 1.75, 2.96, 3.32, 0, Math.PI]; // eight places on a shell (top, right, bottom, left), then a lone electron at the right or left
function giveScene(V) {
  // V.a: atoms {s, col, p, e, v (valence), own (slots it fills), ch, q}; V.x: places at the start; V.j: jumps [from atom, slot, to atom, slot]
  var SH = V.r;
  function dot(c, P, col) { c.beginPath(); c.arc(P[0], P[1], 5.4, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke(); }
  function at(P, s) { return [P[0] + SH * Math.cos(SLOT[s]), P[1] + SH * Math.sin(SLOT[s])]; }
  function pic(c, P, o) { // o.go: 0 to 1 jump, o.see: how much of each atom shows, o.br: brackets
    V.a.forEach(function (a, i) {
      alpha(c, o.see ? o.see[i] : 1, function () {
        var metal = !a.gain, ring = metal ? 1 - ease(seg(o.go, 0.55, 1)) : 1;
        alpha(c, ring, function () { c.beginPath(); c.arc(P[i][0], P[i][1], SH, 0, TAU); c.fillStyle = metal ? '#fdf5e4' : '#edf7ef'; c.fill(); c.lineWidth = 2; c.strokeStyle = metal ? '#d9b56a' : '#8fc49b'; c.stroke(); });
        ball(c, P[i][0], P[i][1], 25, a.col, a.s, 21); if (!metal) a.own.forEach(function (s) { dot(c, at(P[i], s), INK); });
        if (o.br) alpha(c, o.br, function () { // [ ] with the charge outside
          var h = metal ? 36 : SH + 12, x = P[i][0], y = P[i][1]; [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(x + d * (h - 9), y - h); c.lineTo(x + d * h, y - h); c.lineTo(x + d * h, y + h); c.lineTo(x + d * (h - 9), y + h); c.lineWidth = 3.5; c.lineCap = 'butt'; c.strokeStyle = INK; c.stroke(); });
          text(c, a.q, x + h + (a.q.length > 1 ? 20 : 11), y - h + 5, 22);
        });
      });
    });
    V.j.forEach(function (j) {
      var A = at(P[j[0]], j[1]), B = at(P[j[2]], j[3]), g = ease(seg(o.go, 0.05, 0.7)), top = Math.min(A[1], B[1]) - 116, way = function (t) { return [(1 - t) * (1 - t) * A[0] + t * (1 - t) * (A[0] + B[0]) + t * t * B[0], (1 - t) * (1 - t) * A[1] + 2 * t * (1 - t) * top + t * t * B[1]]; }, Q = way(g), i, W;
      if (g > 0) alpha(c, 1 - seg(o.go, 0.75, 1), function () { c.beginPath(); c.moveTo(A[0], A[1]); for (i = 1; i <= 24; i++) { W = way(g * i / 24); c.lineTo(W[0], W[1]); } c.lineWidth = 3; c.setLineDash([2, 8]); c.lineCap = 'round'; c.strokeStyle = BLUE; c.stroke(); c.setLineDash([]); });
      dot(c, Q, BLUE);
    });
  }
  function scale(c, x, a, f, a1) { // his charge scale: protons against electrons
    alpha(c, a1, function () {
      var t = ease(f) * (a.gain ? 1 : -1) * 13, L = V.a.length > 2 ? 40 : 50, y = 212;
      line(c, x, y, x, y + 62, 5, '#7b6a55'); line(c, x - 24, y + 64, x + 24, y + 64, 6, '#7b6a55'); line(c, x - L, y - t, x + L, y + t, 6, '#7b6a55'); ball(c, x, y, 6, GOLD);
      [[-1, a.p + ' p⁺', '#fbe0dc', -t], [1, a.e + ' e⁻', '#dbe9f8', t]].forEach(function (k) { var X = x + k[0] * L, Y = y + k[3]; line(c, X, Y, X - 14, Y + 15, 2, '#7b6a55'); line(c, X, Y, X + 14, Y + 15, 2, '#7b6a55'); box(c, X - 32 + (k[0] < 0 ? -1 : 1) * 1, Y + 15, 64, 28, 8, k[2], INK, 1.8); text(c, k[1], X + k[0], Y + 30, 17, { halo: 0 }); });
      text(c, a.p + ' − ' + a.e + ' = ' + a.ch, x, 300, 18, { color: BLUE });
    });
  }
  function up(P, f) { return P.map(function (p) { return pt(p, [p[0], 82], f); }); }
  var a = V.a, hide = V.hide, X0 = V.x0 || V.x;
  return { name: V.name, steps: [
    { cap: V.meet, secs: 0.8, draw: function (c, f) { pic(c, X0, { go: 0, see: hide }); a.forEach(function (t, i) { alpha(c, (hide ? hide[i] : 1) * ease(f), function () { text(c, t.v + ' valence e⁻', X0[i][0], 236, 18); text(c, t.gain ? 'nonmetal' : 'metal', X0[i][0], 260, 17, { bold: 0 }); }); }); } },
    { cap: V.q, secs: 0.8, draw: function (c, f) { pic(c, X0, { go: 0, see: hide }); a.forEach(function (t, i) { alpha(c, hide ? hide[i] : 1, function () { text(c, t.v + ' valence e⁻', X0[i][0], 236, 18); }); }); alpha(c, ease(f * 2), function () { text(c, '?', V.qx, 145, 44, { color: BLUE }); }); }, ask: V.ask },
    { cap: V.go, secs: 2.8, draw: function (c, f) { var s = hide ? hide.map(function (h) { return h || ease(seg(f, 0, 0.25)); }) : null, P = V.x.map(function (p, i) { return pt(X0[i], p, ease(seg(f, 0, 0.25))); }), g = hide ? seg(f, 0.25, 1) : f; pic(c, P, { go: g, see: s }); alpha(c, ease(seg(f, 0.8, 1)), function () { a.forEach(function (t, i) { text(c, t.gain ? '8 valence e⁻' : 'outer shell empty', V.x[i][0], 236, 18); }); }); } },
    { cap: V.sc, secs: 2.4, draw: function (c, f) { var P = up(V.x, ease(seg(f, 0, 0.3))); pic(c, P, { go: 1 }); a.forEach(function (t, i) { scale(c, V.x[i][0], t, seg(f, 0.4, 0.85), ease(seg(f, 0.25, 0.45))); }); } },
    { cap: V.end, secs: 2, draw: function (c, f) { var g = ease(seg(f, 0.2, 0.75)), P = V.x.map(function (p, i) { return pt([p[0], 82], V.end2[i], g); }); pic(c, P, { go: 1, br: ease(seg(f, 0, 0.25)) }); alpha(c, ease(seg(f, 0.7, 1)), function () { text(c, V.f, 240, 228, 26); text(c, V.fn, 240, 256, 18, { color: BLUE }); text(c, V.chk, 240, 288, 19); }); } }
  ] };
}
S.give = { w: 480, h: 316, title: 'Ionic Bonding: Give and Take', note: 'The blue dots are the electrons that started on the metal. In a real crystal, each ion is surrounded by many ions of the opposite charge.', variants: [
  giveScene({ name: 'Na and Cl', r: 48, x: [[120, 140], [360, 140]], qx: 240, j: [[0, 8, 1, 7]],
    a: [{ s: 'Na', col: GOLD, p: 11, e: 10, v: 1, ch: '1+', q: '+' }, { s: 'Cl', col: GREEN, p: 17, e: 18, v: 7, own: [0, 1, 2, 3, 4, 5, 6], gain: 1, ch: '1−', q: '−' }],
    meet: 'Sodium is a metal with 1 valence electron. Chlorine is a nonmetal with 7. Atoms are most stable with a full outer shell, and for most of them that means 8 electrons.',
    q: 'Predict first. One electron is going to move. Which way will it go?', ask: { a: ['Na to Cl', 'Cl to Na'], ok: 0, right: 'Yes! Chlorine needs only 1 more electron to reach 8, and sodium has just 1 to give away.', wrong: 'Not this time. That would leave sodium with 2 and chlorine with 6, so neither one has a full shell. Metals give and nonmetals take.' },
    go: 'Sodium gives, chlorine takes. Chlorine now has 8 valence electrons. Sodium’s outer shell is empty, so the full shell underneath is now its outer shell.',
    sc: 'Think of scales. Sodium has more protons than electrons, so it tips positive: a cation (cats have paws, so cations are “pawsitive”). Chlorine has more electrons, so it is an anion.',
    end: 'Opposite charges attract, and that pull is the ionic bond. Each ion goes in brackets with its charge outside. One 1+ and one 1− add up to zero.', end2: [[158, 105], [290, 105]], f: 'NaCl', fn: 'sodium chloride', chk: '(1+)(1) + (1−)(1) = 0' }),
  giveScene({ name: 'Ca and F', r: 46, x: [[76, 140], [240, 140], [404, 140]], hide: [0, 1, 1], qx: 240, x0: [[-6, 140], [150, 140], [330, 140]], j: [[1, 9, 0, 3], [1, 8, 2, 7]],
    a: [{ s: 'F', col: GREEN, p: 9, e: 10, v: 7, own: [0, 1, 2, 4, 5, 6, 7], gain: 1, ch: '1−', q: '−' }, { s: 'Ca', col: GOLD, p: 20, e: 18, v: 2, ch: '2+', q: '2+' }, { s: 'F', col: GREEN, p: 9, e: 10, v: 7, own: [0, 1, 2, 3, 4, 5, 6], gain: 1, ch: '1−', q: '−' }],
    meet: 'Calcium is a metal with 2 valence electrons. Fluorine is a nonmetal with 7, so its outer shell has 1 empty spot.',
    q: 'Predict first. Calcium will give away both of its valence electrons. How many fluorine atoms does it take to receive them?', ask: { a: ['1', '2', '3'], ok: 1, right: 'Yes! Each fluorine has room for only 1 more electron, so calcium needs 2 of them.', wrong: 'Not this time. Calcium has 2 electrons to give, and each fluorine has room for only 1. That takes 2 fluorine atoms.' },
    go: 'A second fluorine joins in. Calcium gives one electron to each fluorine, not both to the same one. Now each fluorine has 8 valence electrons.',
    sc: 'Think of scales. Calcium lost 2 electrons, so it tips to 2+. Each fluorine gained 1 electron, so each one tips to 1−.',
    end: 'Opposite charges attract. It takes two F⁻ ions to balance one Ca²⁺, and that is why the formula is CaF₂.', end2: [[90, 105], [230, 105], [386, 105]], f: 'CaF₂', fn: 'calcium fluoride', chk: '(2+)(1) + (1−)(2) = 0' })
] };

/* 2. Dissolving: surround and conquer (7.4, 11.1) ------------------------- */
function tank(c) { var g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#f1f8fd'); g.addColorStop(1, '#cfe6f8'); c.fillStyle = g; c.fillRect(0, 0, 480, 330); }
function shell(c, P, n, d, kind, near, start, f) { // n waters go from start places to a ring around P; kind -1: O side in, 1: H side in, 0: mixed
  for (var i = 0; i < n; i++) {
    var th = near[0] + (near[1] - near[0]) * (i / (n - 1 || 1)), g = ease(i < 3 ? seg(f, 0, 0.4) : seg(f, 0.6, 1)), T = [P[0] + d * Math.cos(th), P[1] + d * Math.sin(th)], Q = pt(start[i], T, g);
    var a1 = kind < 0 ? th : kind > 0 ? th + Math.PI : th + (i % 2 ? Math.PI : 0), a0 = a1 + (rnd(i + 3) - 0.5) * 4; (function (Q, A) { alpha(c, seg(f, 0, 0.08), function () { water(c, Q[0], Q[1], A, 1); }); })(Q, lerp(a0, a1, g));
  }
}
function nitrate(c, x, y, a) { for (var i = 0; i < 3; i++) ball(c, x + 20 * Math.cos(a + i * TAU / 3), y + 20 * Math.sin(a + i * TAU / 3), 13, OX); ball(c, x, y, 14, [96, 130, 214]); }
function sugar(c, x, y) {
  [-0.52, 0.52, 1.57, 2.62, 3.66].forEach(function (a) { var X = x + 40 * Math.cos(a), Y = y + 40 * Math.sin(a); line(c, x + 28 * Math.cos(a), y + 28 * Math.sin(a), X, Y, 3.5); ball(c, X, Y, 7.5, OX); });
  c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(x + 30 * Math.cos(i * TAU / 6 + TAU / 12), y + 30 * Math.sin(i * TAU / 6 + TAU / 12)); c.closePath(); c.fillStyle = '#fdf0d2'; c.fill(); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = '#7a6236'; c.stroke(); text(c, 'sugar', x, y + 1, 17, { halo: 0 });
}
function bulbTest(c, f, ions, glow, eq, tag) { // ions: [draw(x, y), from, to]
  glass(c, 90, 132, 300, 152, 158, POOL);
  c.beginPath(); c.moveTo(136, 120); c.lineTo(136, 54); c.lineTo(222, 54); c.moveTo(258, 54); c.lineTo(296, 54); c.moveTo(322, 54); c.lineTo(344, 54); c.lineTo(344, 120); c.lineWidth = 3.5; c.lineJoin = 'round'; c.strokeStyle = '#4a5661'; c.stroke();
  line(c, 299, 40, 299, 68, 4, INK); line(c, 319, 46, 319, 62, 8, INK); // battery
  [136, 344].forEach(function (x, i) { box(c, x - 8, 116, 16, 144, 4, '#6b7580', INK, 1.6); text(c, i ? '−' : '+', x + (i ? 27 : -27), 108, 26); });
  if (glow) alpha(c, ease(seg(f, 0.15, 0.5)), function () { var g = c.createRadialGradient(240, 42, 8, 240, 42, 42); g.addColorStop(0, 'rgba(255,214,64,.95)'); g.addColorStop(1, 'rgba(255,214,64,0)'); c.fillStyle = g; c.beginPath(); c.arc(240, 42, 42, 0, TAU); c.fill(); });
  c.beginPath(); c.arc(240, 40, 19, 0, TAU); c.fillStyle = glow && f > 0.2 ? '#fff3b0' : '#eef1f4'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(233, 56); c.lineTo(236, 40); c.lineTo(240, 47); c.lineTo(244, 40); c.lineTo(247, 56); c.lineWidth = 2; c.stroke(); box(c, 229, 56, 22, 13, 3, '#8a949e', INK, 1.6);
  ions.forEach(function (q, i) { var P = pt(q[1], q[2], ease(f)), b = bob(i, 0.4); q[0](P[0] + b[0], P[1] + b[1]); });
  text(c, eq, 240, 308, 19); badge(c, tag, 412, 22, glow ? '#2e7d32' : '#4a5661');
}
var salt = (function () {
  var X0 = 58, Y0 = 118, D = 43, FAR = [[190, 36], [240, 62], [232, 116], [340, 150], [290, 150], [262, 24]], NaT = [300, 88], ClT = [386, 212], CF = [[205, 118], [240, 164], [226, 222], [330, 288], [290, 244], [310, 172]];
  function ion(c, na, x, y) { if (na) ball(c, x, y, 19, GOLD, 'Na⁺'); else ball(c, x, y, 21, GREEN, 'Cl⁻'); }
  function crystal(c, gone) { for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) { if (gone > 0 && i === 2 && j === 0 || gone > 1 && i === 2 && j === 1) continue; ion(c, (i + j) % 2 === 0, X0 + i * D, Y0 + j * D); } }
  function na(c, f) { var P = pt([X0 + 2 * D, Y0], NaT, ease(seg(f, 0.42, 0.85))); shell(c, P, 6, 33, -1, [-1.75, 3.49], FAR, f); ion(c, 1, P[0], P[1]); }
  function cl(c, f) { var P = pt([X0 + 2 * D, Y0 + D], ClT, ease(seg(f, 0.42, 0.85))); shell(c, P, 6, 40, 1, [-1.3, 3.93], CF, f); ion(c, 0, P[0], P[1]); }
  return { name: 'Table salt', steps: [
    { cap: 'Here is a tiny corner of a salt crystal. Next to it is one water molecule, drawn extra large. Water is polar: its O end is slightly negative (δ−) and its H end is slightly positive (δ+).', secs: 0.8, draw: function (c, f) { tank(c); crystal(c, 0); water(c, 345, 132, Math.PI / 2, 3); text(c, 'δ−', 345, 82, 22, { color: RED }); text(c, 'δ+', 270, 164, 22, { color: BLUE }); text(c, 'δ+', 422, 164, 22, { color: BLUE }); text(c, 'NaCl crystal', 101, 260, 18); text(c, 'water', 345, 226, 18); } },
    { cap: 'Predict first. Water molecules drift up to a sodium ion, Na⁺. Which end of the water will turn toward it?', secs: 2, draw: function (c, f) { tank(c); crystal(c, 0); var x = lerp(320, 222, ease(f)); water(c, x, 72, 0.96 + 0.7 * Math.sin(f * TAU), 1.6); text(c, '?', x + 48, 54, 34, { color: BLUE }); text(c, 'NaCl crystal', 101, 260, 18); }, ask: { a: ['The O end', 'The H end'], ok: 0, right: 'Yes! Opposites attract. The slightly negative O end turns toward the positive Na⁺.', wrong: 'Not this time. The H end is slightly positive, so Na⁺ pushes it away. The slightly negative O end turns toward Na⁺.' } },
    { cap: 'Surround and conquer! The O ends crowd around Na⁺. Together, many small attractions pull the ion out of the crystal.', secs: 3, draw: function (c, f) { tank(c); crystal(c, 1); na(c, f); text(c, 'NaCl crystal', 101, 260, 18); alpha(c, ease(seg(f, 0.8, 1)), function () { text(c, 'O ends face Na⁺', 390, 30, 18, { color: BLUE }); }); } },
    { cap: 'Chloride gets the opposite welcome. The slightly positive H ends crowd around Cl⁻ and pull it away. Ion by ion, the whole crystal comes apart.', secs: 3, draw: function (c, f) { tank(c); crystal(c, 2); na(c, 1); cl(c, f); text(c, 'NaCl crystal', 101, 260, 18); alpha(c, ease(seg(f, 0.8, 1)), function () { text(c, 'H ends face Cl⁻', 386, 292, 18, { color: BLUE }); }); } },
    { cap: 'Now test the solution. The free ions move and carry charge, so the bulb lights up. Salt is a strong electrolyte.', secs: 2.6, draw: function (c, f) { function n(x, y) { ion(c, 1, x, y); } function m(x, y) { ion(c, 0, x, y); } bulbTest(c, f, [[n, [264, 180], [312, 180]], [n, [248, 222], [284, 222]], [n, [264, 263], [312, 263]], [m, [194, 180], [168, 180]], [m, [202, 222], [200, 222]], [m, [194, 263], [168, 263]]], 1, 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)', 'bulb on'); } }
  ] };
})();
var nitr = (function () {
  // four waters per ion: [start, ion (0 left, 1 middle, 2 right), angle]
  var W = [[[36, 150], 0, Math.PI], [[126, 46], 0, -1.05], [[126, 262], 0, 1.05], [[50, 250], 0, 2.1], [[204, 40], 1, -2.36], [[276, 40], 1, -0.785], [[204, 262], 1, 2.36], [[276, 262], 1, 0.785], [[444, 150], 2, 0], [[354, 46], 2, -2.09], [[354, 262], 2, 2.09], [[430, 250], 2, 1.05]];
  function draw(c, f) {
    var g = ease(seg(f, 0.35, 0.9)), N1 = [lerp(186, 92, g), 150], N2 = [lerp(294, 388, g), 150], C = [240, 150];
    W.forEach(function (w) { var to = [N1, C, N2][w[1]], a = w[2], d = w[1] === 1 ? 35 : 55, k = ease(seg(f, 0.35, 1)), Q = pt(w[0], [to[0] + d * Math.cos(a), to[1] + d * Math.sin(a)], k); water(c, Q[0], Q[1], w[1] === 1 ? a : a + Math.PI, 1); });
    nitrate(c, N1[0], N1[1], Math.PI); nitrate(c, N2[0], N2[1], 0); ball(c, C[0], C[1], 22, GOLD, 'Ca²⁺'); return [N1, C, N2];
  }
  return { name: 'Calcium nitrate', steps: [
    { cap: 'Predict first. This is one formula unit of calcium nitrate, Ca(NO₃)₂. When it dissolves in water, how many separate particles will it make?', secs: 0.8, draw: function (c, f) { tank(c); draw(c, 0); text(c, 'NO₃⁻', 176, 206, 19); text(c, 'NO₃⁻', 304, 206, 19); text(c, '?', 240, 90, 38, { color: BLUE }); text(c, 'Ca(NO₃)₂', 240, 300, 21); }, ask: { a: ['1', '3', '9'], ok: 1, right: 'Yes! One Ca²⁺ ion and two NO₃⁻ ions. Each nitrate stays in one piece.', wrong: 'Not this time. The ions let go of each other, but each nitrate stays in one piece. Count one Ca²⁺ and two NO₃⁻ ions.' } },
    { cap: 'Surround and conquer! Water pulls the ions away from each other. The N–O bonds inside each nitrate are covalent, and water does not break them.', secs: 3, draw: function (c, f) { tank(c); draw(c, f); text(c, 'Ca(NO₃)₂', 240, 300, 21); } },
    { cap: 'Count the particles: one Ca²⁺ and two NO₃⁻. The subscript outside the parentheses tells you how many nitrate ions there are.', secs: 1.2, draw: function (c, f) { tank(c); var P = draw(c, 1); [1, 2, 3].forEach(function (n, i) { alpha(c, ease(seg(f, i * 0.25, i * 0.25 + 0.3)), function () { badge(c, String(n), P[i][0], i === 1 ? 72 : 52, BLUE); text(c, i === 1 ? 'Ca²⁺' : 'NO₃⁻', P[i][0], i === 1 ? 228 : 248, 19); }); }); text(c, 'Ca(NO₃)₂(s) → Ca²⁺(aq) + 2 NO₃⁻(aq)', 240, 300, 19); } },
    { cap: 'Now test the solution. The free ions move and carry charge, so the bulb lights up. Calcium nitrate is a strong electrolyte.', secs: 2.6, draw: function (c, f) { function n(x, y) { ball(c, x, y, 21, GOLD, 'Ca²⁺'); } function m(x, y) { ball(c, x, y, 22, [176, 200, 236], 'NO₃⁻'); } bulbTest(c, f, [[n, [288, 190], [312, 190]], [n, [288, 250], [312, 250]], [m, [194, 190], [170, 190]], [m, [194, 250], [170, 250]], [m, [242, 190], [218, 190]], [m, [242, 250], [218, 250]]], 1, 'Ca(NO₃)₂(s) → Ca²⁺(aq) + 2 NO₃⁻(aq)', 'bulb on'); } }
  ] };
})();
var sweet = (function () {
  var C = [[70, 104], [160, 104], [70, 200], [160, 200]], T = [350, 150], FAR = [[270, 40], [360, 36], [440, 60], [446, 160], [430, 260], [350, 282], [276, 262], [262, 150]];
  function bonds(c, a) { alpha(c, a, function () { [[0, 1], [0, 2], [2, 3], [1, 3]].forEach(function (b) { var A = C[b[0]], B = C[b[1]]; for (var i = 0; i < 4; i++) { var t = 0.38 + i * 0.08; c.beginPath(); c.arc(lerp(A[0], B[0], t), lerp(A[1], B[1], t), 2.6, 0, TAU); c.fillStyle = BLUE; c.fill(); } }); }); }
  function lot(c, gone) { C.forEach(function (p, i) { if (!(gone && i === 1)) sugar(c, p[0], p[1]); }); }
  return { name: 'Sugar', steps: [
    { cap: 'Here is a tiny corner of a sugar crystal. The molecules hold on to each other with hydrogen bonds, shown as blue dots.', secs: 0.6, draw: function (c) { tank(c); bonds(c, 1); lot(c); text(c, 'sugar crystal', 115, 278, 18); FAR.forEach(function (w, i) { water(c, w[0], w[1], i, 1); }); text(c, 'water', 350, 150, 18); } },
    { cap: 'Predict first. When sugar dissolves in water, what comes apart?', secs: 0.6, draw: function (c, f) { tank(c); bonds(c, 1); lot(c); text(c, 'sugar crystal', 115, 278, 18); FAR.forEach(function (w, i) { water(c, w[0], w[1], i, 1); }); text(c, '?', 350, 150, 44, { color: BLUE }); }, ask: { a: ['Each sugar molecule', 'The crystal only'], ok: 1, right: 'Yes! The molecules let go of each other, but each one stays whole.', wrong: 'Not this time. Water does not break the covalent bonds inside a molecule. The molecules only let go of each other.' } },
    { cap: 'Water molecules surround one sugar molecule and pull it out of the crystal. It leaves whole. No covalent bonds broke.', secs: 3, draw: function (c, f) {
      tank(c); alpha(c, 1 - seg(f, 0.3, 0.5), function () { bonds(c, 1); }); alpha(c, seg(f, 0.3, 0.5), function () { [[0, 2], [2, 3]].forEach(function (b) { var A = C[b[0]], B = C[b[1]]; for (var i = 0; i < 4; i++) { var t = 0.38 + i * 0.08; c.beginPath(); c.arc(lerp(A[0], B[0], t), lerp(A[1], B[1], t), 2.6, 0, TAU); c.fillStyle = BLUE; c.fill(); } }); }); lot(c, 1); text(c, 'sugar crystal', 115, 278, 18);
      var P = pt(C[1], T, ease(seg(f, 0.3, 0.9))); FAR.forEach(function (w, i) { var a = Math.atan2(w[1] - T[1], w[0] - T[0]), k = ease(seg(f, 0.45, 1)), Q = pt(w, [T[0] + 73 * Math.cos(a), T[1] + 73 * Math.sin(a)], k); if (i === 7) Q = pt([212, 36], [T[0] - 73, T[1]], ease(seg(f, 0.8, 1))); water(c, Q[0], Q[1], a + (i % 2 ? Math.PI : 0), 1); }); sugar(c, P[0], P[1]); } },
    { cap: 'Now test the solution. Sugar dissolved just fine, but it made no ions. Nothing carries charge, so the bulb stays dark. Sugar is a nonelectrolyte.', secs: 2.6, draw: function (c, f) { function s(x, y) { sugar(c, x, y); } bulbTest(c, f, [[s, [193, 212], [193, 226]], [s, [287, 230], [287, 214]]], 0, 'C₆H₁₂O₆(s) → C₆H₁₂O₆(aq)', 'bulb off'); } }
  ] };
})();
S.dissolve = { w: 480, h: 330, title: 'Dissolving: Surround and Conquer', note: 'Water is drawn as one red O with two white H. Real ions have more water around them, in three dimensions.', variants: [salt, nitr, sweet] };

/* 3. A metal meets a dissolved ion (7.7) ---------------------------------- */
function metalScene(V) {
  var rows = [62, 104, 146, 188, 230, 272], hit = 2, home = [76, rows[hit]], out = [330, 168];
  function wall(c, gone) { var g = c.createLinearGradient(0, 0, 98, 0); g.addColorStop(0, rgb(V.mc, -0.1)); g.addColorStop(1, rgb(V.mc, 0.35)); c.save(); box(c, 7, 37, 466, 260, 9); c.clip(); c.fillStyle = g; c.fillRect(6, 36, 50, 262); c.restore(); rows.forEach(function (y, i) { ball(c, 34, y, 20, V.mc, V.m, 17, V.mt); if (!(gone && i === hit)) ball(c, 76, y, 20, V.mc, V.m, 17, V.mt); }); if (gone) { c.beginPath(); c.arc(home[0], home[1], 19, 0, TAU); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.setLineDash([]); } }
  function pool(c, col) { box(c, 6, 36, 468, 262, 10, rgb(col, 0.45), '#9cc3e0', 2); text(c, V.solid, 58, 18, 17); text(c, V.soln, 300, 18, 17); }
  function el(c, x, y) { ball(c, x, y, 9, [255, 221, 87]); line(c, x - 4.5, y, x + 4.5, y, 2.6); }
  function spect(c) { V.an.forEach(function (p) { var b = bob(p[1]); ball(c, p[0] + b[0], p[1] + b[1], 28, PALE, V.anion); }); }
  function ion(c, P, f, still) { var b = bob(P[1], still === undefined ? 1 : 1 - still); ball(c, P[0] + b[0], P[1] + b[1], 21, mixc(V.ic, V.sc, f)); swap(c, V.i, V.s, f, P[0] + b[0], P[1] + b[1] + 1, 17, { color: INK }, { color: V.st }); }
  function coat(c, P, d, turn) { var b = bob(P[1]); for (var i = 0; i < 6; i++) { var a = i * TAU / 6 + P[0]; water(c, P[0] + b[0] + d * Math.cos(a), P[1] + b[1] + d * Math.sin(a), a + turn, 0.72); } } // water around an ion: O toward a cation, H toward an anion
  var seat = V.seat, E = V.e;
  function mion(c, f) { var P = pt(home, out, ease(f)), b = bob(1, ease(f)); ball(c, P[0] + b[0], P[1] + b[1], 21, mixc(V.mc, V.mic, ease(f))); swap(c, V.m, V.mi, seg(f, 0.1, 0.6), P[0] + b[0], P[1] + b[1] + 1, 17, { color: V.mt }, { color: INK }); }
  function lab(c, x, y, wire, liq, coat) {
    glass(c, x, y, 130, 150, y + 34, liq); var g = c.createLinearGradient(x + 52, 0, x + 78, 0); g.addColorStop(0, rgb(V.mc, 0.3)); g.addColorStop(1, rgb(V.mc, -0.2)); c.fillStyle = g; c.fillRect(x + 56, y - 34, 18, 164); c.lineWidth = 1.6; c.strokeStyle = INK; c.strokeRect(x + 56, y - 34, 18, 164);
    if (coat && V.blob) for (var b = 0; b < 60; b++) ball(c, x + 65 + (b % 2 ? 1 : -1) * (8 + 7 * rnd(b)), y + 40 + (b >> 1) * 3.1, 3.5 + 3 * rnd(b + 60), mixc([154, 74, 36], [214, 126, 72], rnd(b + 7)));
    else if (coat) for (var i = 0; i < 46; i++) { var Y = y + 40 + (i >> 1) * 4, s = i % 2 ? 1 : -1, L = V.fuzz * (0.5 + rnd(i)); line(c, x + 65 + s * 9, Y, x + 65 + s * (9 + L), Y + (rnd(i + 90) - 0.4) * 12, V.thick, i % 3 ? V.f1 : V.f2); }
  }
  return { name: V.name, steps: [
    { cap: V.meet, secs: 0.6, draw: function (c) { pool(c, V.l0); wall(c); seat.forEach(function (s) { coat(c, s[0], 38, 0); }); V.an.forEach(function (p) { coat(c, p, 45, Math.PI); }); spect(c); seat.forEach(function (s) { ion(c, s[0], 0); }); } },
    { cap: V.q, secs: 1, draw: function (c, f) { pool(c, V.l0); wall(c); spect(c); seat.forEach(function (s) { ion(c, s[0], 0); }); alpha(c, ease(f), function () { c.beginPath(); c.arc(home[0], home[1], 25, 0, TAU); c.lineWidth = 4; c.strokeStyle = BLUE; c.stroke(); text(c, '?', 126, home[1], 36, { color: BLUE }); }); }, ask: V.ask },
    { cap: V.leo, secs: 2.8, draw: function (c, f) { pool(c, V.l0); wall(c, 1); spect(c); seat.forEach(function (s) { ion(c, s[0], 0); }); var g = seg(f, 0, 0.7), k = ease(seg(f, 0.35, 0.95)); mion(c, g); E.forEach(function (e, i) { var Q = pt([home[0] + 4, home[1] + (i ? 10 : -10)], e, k); alpha(c, seg(f, 0.18, 0.3), function () { el(c, Q[0], Q[1]); }); }); badge(c, 'LEO: Lose Electrons, Oxidation', 240, 316, '#b3261e'); } },
    { cap: V.ger, secs: 2.8, draw: function (c, f) { pool(c, V.l0); wall(c, 1); spect(c); mion(c, 1); var g = ease(seg(f, 0, 0.55)), j = ease(seg(f, 0.52, 0.8)); seat.forEach(function (s) { ion(c, pt(s[0], s[1], g), seg(f, 0.72, 0.95), g); }); alpha(c, 1 - seg(f, 0.68, 0.76), function () { E.forEach(function (e, i) { var t = seat[Math.min(i, seat.length - 1)][1], Q = pt(e, [t[0] - 12, t[1] + (seat.length > 1 ? 0 : i ? 10 : -10)], j); el(c, Q[0], Q[1]); }); }); badge(c, 'GER: Gain Electrons, Reduction', 240, 316, BLUE); } },
    { cap: V.end, secs: 1.4, draw: function (c, f) { lab(c, 60, 62, 1, V.l0, 0); text(c, 'start', 125, 236, 18); harrow(c, 214, 262, 140, INK); alpha(c, ease(f), function () { lab(c, 290, 62, 1, V.l1, 1); text(c, 'later', 355, 236, 18); }); text(c, V.eq, 240, 274, 20); text(c, V.chk, 240, 306, 18, { color: BLUE }); } }
  ] };
}
S.metal = { w: 480, h: 336, title: 'Electrons Change Hands: LEO Goes GER', note: 'Only a few atoms and ions are drawn. After the first step, the water is left out.', variants: [
  metalScene({ name: 'Cu in AgNO₃', m: 'Cu', mi: 'Cu²⁺', i: 'Ag⁺', s: 'Ag', anion: 'NO₃⁻', mc: COPPER, mt: '#fff', mic: CUION, ic: [226, 230, 236], sc: SILVER, st: INK, solid: 'copper wire', soln: 'silver nitrate solution', l0: [226, 238, 246], l1: [120, 186, 236], an: [[410, 95], [407, 241]], seat: [[[236, 82], [118, 83]], [[236, 250], [118, 251]]], e: [[98, 83], [98, 251]], fuzz: 24, thick: 2.4, f1: '#8f9aa5', f2: '#d5dbe1',
    meet: 'Copper wire stands in silver nitrate solution. The wire is made of copper atoms. The solution holds Ag⁺ and NO₃⁻ ions.',
    q: 'Predict first. One copper atom will leave the wire as Cu²⁺. How many silver atoms can form from the electrons it leaves behind?', ask: { a: ['1', '2', '3'], ok: 1, right: 'Yes! Copper leaves 2 electrons behind, and each Ag⁺ needs only 1.', wrong: 'Not this time. Cu²⁺ means 2 electrons were left behind. Each Ag⁺ needs only 1 electron, so 2 silver atoms form.' },
    leo: 'The copper atom leaves 2 electrons behind on the wire and moves into the solution as Cu²⁺. Losing electrons is oxidation.', ger: 'Two Ag⁺ ions reach the wire. Each one gains 1 electron and becomes a silver atom that sticks to the wire. Gaining electrons is reduction.',
    end: 'Silver crystals grow on the wire, and the solution turns blue from Cu²⁺. Check the atoms and the charge: both sides must match. NO₃⁻ only watched, so it is a spectator ion.', eq: 'Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s)', chk: 'Charge: 2+ on the left, 2+ on the right' }),
  metalScene({ name: 'Zn in CuSO₄', m: 'Zn', mi: 'Zn²⁺', i: 'Cu²⁺', s: 'Cu', anion: 'SO₄²⁻', mc: ZINC, mt: '#10181f', mic: [214, 220, 228], ic: CUION, sc: COPPER, st: '#10181f', solid: 'zinc strip', soln: 'copper(II) sulfate solution', l0: [120, 186, 236], l1: [214, 233, 246], an: [[410, 95]], seat: [[[236, 236], [118, 230]]], e: [[100, 220], [100, 240]], blob: 1, f1: '#9a4a24', f2: '#c9703e',
    meet: 'A zinc strip stands in copper(II) sulfate solution. The strip is made of zinc atoms. The solution is blue because it holds Cu²⁺ ions.',
    q: 'Predict first. One zinc atom will leave the strip as Zn²⁺. How many copper atoms can form from the electrons it leaves behind?', ask: { a: ['1', '2', '3'], ok: 0, right: 'Yes! Zinc leaves 2 electrons behind, and one Cu²⁺ needs both of them.', wrong: 'Not this time. Zn²⁺ means 2 electrons were left behind. One Cu²⁺ needs both of them, so only 1 copper atom forms.' },
    leo: 'The zinc atom leaves 2 electrons behind on the strip and moves into the solution as Zn²⁺. Losing electrons is oxidation.', ger: 'One Cu²⁺ ion reaches the strip. It gains both electrons and becomes a copper atom that sticks to the strip. Gaining electrons is reduction.',
    end: 'Copper builds up on the strip, and the blue color fades as Cu²⁺ is used up. Check the atoms and the charge: both sides must match. SO₄²⁻ only watched, so it is a spectator ion.', eq: 'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)', chk: 'Charge: 2+ on the left, 2+ on the right' })
] };

/* 4. The gold foil experiment (2.1) --------------------------------------- */
S.foil = (function () {
  var ATOMS = [[142, 92], [274, 92], [406, 92], [142, 226], [274, 226], [406, 226]], AR = 65, ACOL = [226, 70, 60];
  var IN = [34, 64, 91.3, 122, 159, 196, 226.7, 254, 284], PATH = IN.map(function (y0) { // real repulsion from every nucleus
    var x = 8, y = y0, vx = 1, vy = 0, P = [[x, y]], dt = 0.25, k = 1.6; for (var i = 0; i < 5200; i++) { var ax = 0, ay = 0; for (var n = 0; n < 6; n++) { var dx = x - ATOMS[n][0], dy = y - ATOMS[n][1], r2 = dx * dx + dy * dy, r = Math.sqrt(r2), w = r < AR ? 1 - r / AR : 0; ax += k * dx / (r2 * r) * w; ay += k * dy / (r2 * r) * w; } vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; if (i % 4 === 0) P.push([x, y]); if (x < 8 || x > 470 || y < 8 || y > 290) break; } return P; });
  function trail(c, P, f, col) { var n = Math.max(1, Math.floor((P.length - 1) * Math.min(1, f))), i; c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (i = 1; i <= n; i++) c.lineTo(P[i][0], P[i][1]); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); ball(c, P[n][0], P[n][1], 6.5, ACOL); }
  function setup(c) {
    c.beginPath(); c.arc(262, 160, 138, -2.62, 2.62); c.lineWidth = 12; c.lineCap = 'butt'; c.strokeStyle = '#b9cfc4'; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#6f8a7c'; c.beginPath(); c.arc(262, 160, 144, -2.62, 2.62); c.stroke();
    var g = c.createLinearGradient(256, 0, 268, 0); g.addColorStop(0, '#fbe08a'); g.addColorStop(1, '#c9921d'); box(c, 257, 96, 11, 128, 3, g, '#7a5a10', 1.8);
    box(c, 10, 132, 74, 56, 8, '#7b8792', INK, 2); c.fillStyle = '#2b343c'; c.fillRect(56, 153, 28, 14); ball(c, 52, 160, 8, [120, 220, 130]);
    text(c, 'alpha source', 58, 208, 17); text(c, 'gold foil', 262, 78, 17); text(c, 'screen', 440, 160, 17);
  }
  function spark(c, x, y, a) { alpha(c, a, function () { for (var i = 0; i < 6; i++) { var t = i * TAU / 6; line(c, x + 5 * Math.cos(t), y + 5 * Math.sin(t), x + 13 * Math.cos(t), y + 13 * Math.sin(t), 3, '#e09a00'); } ball(c, x, y, 5, [255, 214, 64]); }); }
  function pudding(c) { ATOMS.forEach(function (a, n) { var g = c.createRadialGradient(a[0], a[1], 8, a[0], a[1], AR); g.addColorStop(0, '#fbdcc8'); g.addColorStop(1, '#f7cdb4'); c.beginPath(); c.arc(a[0], a[1], AR, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#d59b78'; c.stroke(); for (var i = 0; i < 9; i++) { var t = i * 2.4 + n, r = 14 + 42 * Math.sqrt((i + 0.5) / 9); if (i % 3) text(c, '+', a[0] + r * Math.cos(t), a[1] + r * Math.sin(t), 18, { halo: 0, color: '#b0532a' }); else { var X = a[0] + r * Math.cos(t), Y = a[1] + r * Math.sin(t); ball(c, X, Y, 6, [110, 160, 225]); line(c, X - 3, Y, X + 3, Y, 1.8); } } }); }
  function nuclear(c) { ATOMS.forEach(function (a, n) { c.beginPath(); c.arc(a[0], a[1], AR, 0, TAU); c.fillStyle = '#f5f9fd'; c.fill(); c.lineWidth = 1.6; c.setLineDash([6, 6]); c.strokeStyle = '#8ea6bb'; c.stroke(); c.setLineDash([]); for (var i = 0; i < 5; i++) { var t = i * 2.4 + n * 1.3, r = 28 + 28 * rnd(i + n * 9); ball(c, a[0] + r * Math.cos(t), a[1] + r * Math.sin(t), 4.5, [110, 160, 225]); } ball(c, a[0], a[1], 7, GOLD); line(c, a[0] - 3.6, a[1], a[0] + 3.6, a[1], 2); line(c, a[0], a[1] - 3.6, a[0], a[1] + 3.6, 2); }); }
  return { w: 480, h: 320, title: 'The Gold Foil Experiment', note: 'Not to scale. A real nucleus is about 100,000 times smaller across than its atom, far too small to see in a drawing this size.', variants: [{ name: 'Gold foil', steps: [
    { cap: 'Around 1909, Ernest Rutherford’s team fired alpha particles at very thin gold foil. Alpha particles are small, fast, and positive. A screen around the foil flashes wherever one lands.', secs: 2.4, draw: function (c, f) { setup(c); for (var i = 0; i < 4; i++) { var x = lerp(84, 236, ease(f)) - i * 38; if (x > 84) ball(c, x, 160, 6.5, ACOL); } } },
    { cap: 'Predict first. The old “plum pudding” model spread positive charge thinly through the whole atom. If it is right, what will the alpha particles do?', secs: 1, draw: function (c, f) { pudding(c); [60, 122, 159, 196, 258].forEach(function (y) { ball(c, lerp(12, 44, ease(f)), y, 6.5, ACOL); }); text(c, 'plum pudding atoms', 274, 308, 17); }, ask: { a: ['Go almost straight through', 'Bounce back'], ok: 0, right: 'Yes. Charge spread that thin is too weak to turn a fast alpha particle.', wrong: 'Not with this model. Charge spread that thin is too weak to turn a fast alpha particle around.' } },
    { cap: 'Here is what the plum pudding model predicts: every alpha particle goes almost straight through.', secs: 2.2, draw: function (c, f) { pudding(c); [60, 122, 159, 196, 258].forEach(function (y, i) { var x = lerp(44, 468, ease(f)), Y = y + (i - 2) * 2 * f; line(c, 10, y, x, Y, 2.6, RED); ball(c, x, Y, 6.5, ACOL); }); text(c, 'plum pudding atoms', 274, 308, 17); } },
    { cap: 'Here is what really happened. Most alpha particles did go straight through. But about 1 in 8,000 bounced off at a large angle, and some came almost straight back!', secs: 3.6, draw: function (c, f) {
      setup(c); [[389, 124], [394, 160], [389, 196]].forEach(function (e, i) { var g = seg(f, i * 0.07, 0.4 + i * 0.07), M = [262, 160], P = g < 0.55 ? pt([84, 160], M, g / 0.55) : pt(M, e, (g - 0.55) / 0.45); if (g > 0.55) line(c, 268, 160, P[0], P[1], 2.2, RED); if (g > 0 && g < 1) ball(c, P[0], P[1], 6.5, ACOL); spark(c, e[0], e[1], seg(f, 0.4 + i * 0.07, 0.46 + i * 0.07)); });
      line(c, 84, 160, 256, 160, 2.2, RED); [[[188, 48], 0.5], [[330, 44], 0.62]].forEach(function (k) { var g = seg(f, k[1], k[1] + 0.35); if (!g) return; var P = pt([262, 160], k[0], g); line(c, 262, 160, P[0], P[1], 2.6, BLUE); if (g < 1) ball(c, P[0], P[1], 6.5, ACOL); else spark(c, P[0], P[1], Math.min(1, seg(f, k[1] + 0.33, k[1] + 0.38) + 0.2)); });
      alpha(c, ease(seg(f, 0.88, 1)), function () { text(c, 'about 1 in 8,000', 247, 250, 18, { color: BLUE }); }); } },
    { cap: 'Rutherford’s answer: the positive charge and almost all of the mass are packed into a tiny nucleus. Most alpha particles miss it. One that heads straight at it is pushed back, because like charges repel.', secs: 4.5, draw: function (c, f) { nuclear(c); PATH.forEach(function (P) { var end = P[P.length - 1]; trail(c, P, f * 1.02, end[0] < 455 ? BLUE : RED); }); text(c, 'mostly empty space, with a tiny nucleus', 240, 308, 17); } }
  ] }] };
})();

/* 5. Vapor pressure and boiling (9.8) ------------------------------------- */
S.boil = (function () {
  var L = 40, W = 268, TOP = 44, SURF = 200, BOT = 300;
  function liquid(c, x, top, w, bot, jig) { var g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#cfe6f8'); g.addColorStop(1, '#a9d0ee'); c.save(); box(c, x, top, w, bot - top, 6, g); c.clip(); for (var j = 0; j * 31 < bot - top; j++) for (var i = 0; i * 27 < w; i++) { var n = i + j * 18; water(c, x + 14 + i * 27 + (j % 2) * 12 + 2.5 * Math.sin(jig * 9 + n), top + 17 + j * 31 + 2.5 * Math.cos(jig * 8 + n * 2), rnd(n) * 6 + Math.sin(jig * 5 + n) * 0.3, 0.86); } c.restore(); line(c, x, top, x + w, top, 2.5, '#6ea7d2'); }
  function jar(c, lid, tau, n, jig) { // n = how many molecules can be in the vapor
    box(c, L, TOP, W, BOT - TOP, 10, '#f7fafc');
    for (var i = 0; i < n.length; i++) { // each one flies up, bounces off the lid, and falls back in; then another leaves nearby
      var u = (tau - n[i]) / 0.72; if (u < 0) continue; var k = Math.floor(u), g = Math.min(1, (u - k) / 0.86), x = L + 26 + LANE[i] * (W - 52) / 7, y = SURF + 16 - (SURF - TOP - 10 - 24 * rnd(i + 5)) * (1 - Math.abs(2 * g - 1)); water(c, x, y, i + u * 5, 0.76); }
    liquid(c, L + 2, SURF, W - 4, BOT - 2, jig);
    c.beginPath(); c.moveTo(L, TOP - 6); c.lineTo(L, BOT - 10); c.arcTo(L, BOT, L + 10, BOT, 10); c.lineTo(L + W - 10, BOT); c.arcTo(L + W, BOT, L + W, BOT - 10, 10); c.lineTo(L + W, TOP - 6); c.lineWidth = 4; c.strokeStyle = '#6d7d8b'; c.stroke();
    if (lid >= 0) { var ly = lerp(-30, TOP - 22, lid); box(c, L - 8, ly, W + 16, 18, 5, '#8a5a44', INK, 2); }
  }
  function gauge(c, p, t) { // 0 to 60 mmHg
    text(c, 'vapor pressure', 398, 38, 17); c.beginPath(); c.arc(398, 100, 44, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#4a5661'; c.stroke(); for (var i = 0; i < 7; i++) { var a = 2.36 + i * 4.71 / 6; line(c, 398 + 34 * Math.cos(a), 100 + 34 * Math.sin(a), 398 + 39 * Math.cos(a), 100 + 39 * Math.sin(a), 2.5); }
    var b = 2.36 + 4.71 * p / 60; line(c, 398, 100, 398 + 29 * Math.cos(b), 100 + 29 * Math.sin(b), 4, RED); ball(c, 398, 100, 5, [90, 100, 110]); text(c, Math.round(p) + ' mmHg', 398, 164, 20); text(c, t + ' °C', 398, 192, 20, { color: BLUE });
  }
  var LANE = [1, 5, 3, 7, 0, 4, 2, 6], N1 = [0.02, 0.2, 0.38, 0.56], N2 = N1.concat([2.27, 2.09, 2.45, 2.63]);
  function rate(c, w) { varrow(c, 352, 284, 232, RED, w); varrow(c, 444, 232, 284, BLUE, w); text(c, '=', 398, 258, 28); text(c, 'leave', 352, 304, 17); text(c, 'return', 444, 304, 17); }
  var closed = { name: 'Closed jar', steps: [
    { cap: 'Water molecules in a liquid move at different speeds. A few at the surface are fast enough to break free of their neighbors and escape. That is evaporation.', secs: 3, draw: function (c, f, T) { box(c, L, TOP, W, BOT - TOP, 10, '#f7fafc'); [[92, 0.05], [174, 0.4], [250, 0.72]].forEach(function (m, i) { var u = T / 3.6 - m[1], g = u - Math.floor(u); if (u > 0) water(c, m[0] + 22 * g * (i % 2 ? 1 : -1), lerp(SURF + 16, -30, g), i + g * 5, 0.86); }); liquid(c, L + 2, SURF, W - 4, BOT - 2, T * 0.33); c.beginPath(); c.moveTo(L, TOP - 6); c.lineTo(L, BOT - 10); c.arcTo(L, BOT, L + 10, BOT, 10); c.lineTo(L + W - 10, BOT); c.arcTo(L + W, BOT, L + W, BOT - 10, 10); c.lineTo(L + W, TOP - 6); c.lineWidth = 4; c.strokeStyle = '#6d7d8b'; c.stroke(); text(c, 'open jar', 398, 100, 18); text(c, '25 °C', 398, 130, 20, { color: BLUE }); } },
    { cap: 'Predict first. Put a lid on. Molecules collect above the liquid, and the pressure climbs until it stops at 24 mmHg. At that point, are molecules still leaving the liquid?', secs: 4, draw: function (c, f, T) { jar(c, ease(seg(f, 0, 0.12)), T / 4, N1, T / 4); gauge(c, 24 * ease(seg(f, 0.08, 0.9)), 25); }, ask: { a: ['Yes', 'No'], ok: 0, right: 'Yes! They never stop leaving. They are just coming back equally fast.', wrong: 'Not quite. A steady pressure does not mean the molecules stopped. They still leave the liquid, but others come back equally fast.' } },
    { cap: 'This is dynamic equilibrium. Molecules leave the liquid and return to it at the same rate, so the amount of vapor stays the same. The pressure of that vapor is the vapor pressure.', secs: 5, draw: function (c, f, T) { jar(c, 1, 1 + T / 4.5, N1, 1 + T / 4.5); gauge(c, 24, 25); rate(c, 5); } },
    { cap: 'Warm the jar to body temperature, 37 °C. More molecules are fast enough to escape, so more vapor collects. The vapor pressure climbs from 24 to 47 mmHg.', secs: 5, draw: function (c, f, T) { jar(c, 1, 2 + T * 0.27, N2, 2 + T * 0.27); gauge(c, lerp(24, 47.1, ease(seg(f, 0.05, 0.6))), f < 0.35 ? Math.round(lerp(25, 37, f / 0.35)) : 37); alpha(c, ease(seg(f, 0.7, 1)), function () { rate(c, 8); }); } }
  ] };
  function pot(c, T, t, air, vap, mode, hills) { // mode 0 squeezed, 1 boiling, 2 calm
    if (hills) { // a window onto the Sierra behind the pot
      c.save(); var sky = c.createLinearGradient(0, 8, 0, 200); sky.addColorStop(0, '#cfe4f4'); sky.addColorStop(1, '#f3f8fb'); box(c, 8, 8, 312, 306, 12, sky); c.clip();
      [['#b9c9d6', [[8, 150], [70, 74], [112, 112], [170, 26], [232, 104], [270, 70], [320, 128]], 1], ['#9fb5a8', [[8, 214], [80, 176], [160, 206], [250, 170], [320, 200]], 0]].forEach(function (m) { c.beginPath(); c.moveTo(8, 314); m[1].forEach(function (q) { c.lineTo(q[0], q[1]); }); c.lineTo(320, 314); c.closePath(); c.fillStyle = m[0]; c.fill(); });
      [[70, 74, 18], [170, 26, 26], [270, 70, 16]].forEach(function (m) { c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] - m[2] * 0.72, m[1] + m[2]); c.lineTo(m[0] - m[2] * 0.2, m[1] + m[2] * 0.7); c.lineTo(m[0] + m[2] * 0.25, m[1] + m[2] * 1.05); c.lineTo(m[0] + m[2] * 0.75, m[1] + m[2]); c.closePath(); c.fillStyle = '#fff'; c.fill(); }); c.restore();
    }
    glass(c, 50, 88, 240, 186, 120, [166, 208, 238]); box(c, 38, 280, 264, 20, 6, '#4a5661', INK, 2); for (var i = 0; i < 6; i++) line(c, 62 + i * 40, 290, 86 + i * 40, 290, 4, '#ff8a3d');
    if (mode === 1) for (i = 0; i < 9; i++) { var g = (T * 0.36 + i / 9) % 1, x = 72 + 196 * ((i * 4) % 9 + 0.5) / 9 + 5 * Math.sin(g * 9 + i), y = lerp(262, 122, g), r = 6 + 13 * g; alpha(c, Math.min(1, 8 * (1 - g)), function () { bub(c, x, y, r); }); }
    else if (!mode) { var q = (T / 2.4 + 0.3) % 1, r2 = q < 0.35 ? 26 * ease(q / 0.35) : 26 * (1 - ease((q - 0.35) / 0.5)), show = ease(seg(q, 0.22, 0.36)) * (1 - ease(seg(q, 0.74, 0.84))); if (r2 > 1) bub(c, 170, 218, r2); alpha(c, show, function () { [0, 1, 2, 3, 4, 5].forEach(function (i) { var a = i * TAU / 6 + TAU / 12, R1 = r2 + 26, R2 = r2 + 5; line(c, 170 + R1 * Math.cos(a), 218 + R1 * Math.sin(a), 170 + (R2 + 7) * Math.cos(a), 218 + (R2 + 7) * Math.sin(a), 4, BLUE); c.beginPath(); c.moveTo(170 + R2 * Math.cos(a), 218 + R2 * Math.sin(a)); c.lineTo(170 + (R2 + 11) * Math.cos(a + 0.22), 218 + (R2 + 11) * Math.sin(a + 0.22)); c.lineTo(170 + (R2 + 11) * Math.cos(a - 0.22), 218 + (R2 + 11) * Math.sin(a - 0.22)); c.closePath(); c.fillStyle = BLUE; c.fill(); }); }); }
    if (hills) { c.font = '700 22px Inter,Helvetica,Arial,sans-serif'; var tw = c.measureText(t).width + 24; box(c, 170 - tw / 2, 44, tw, 34, 17, 'rgba(255,255,255,.95)', BLUE, 2); text(c, t, 170, 62, 22, { color: BLUE }); } else text(c, t, 170, 58, 24, { color: BLUE });
    text(c, 'pressure (mmHg)', 392, 38, 17); line(c, 330, 262, 462, 262, 3); [[360, air, '#8fa3b5', 'air'], [430, vap, '#e58a7c', 'vapor']].forEach(function (b) { if (b[1] === null) { text(c, '?', b[0], 232, 34, { color: BLUE }); } else { var h = b[1] / 760 * 170; box(c, b[0] - 24, 262 - h, 48, h, 4, b[2], INK, 1.8); text(c, String(Math.round(b[1])), b[0], 262 - h - 14, 18); } text(c, b[3], b[0], 282, 18); });
  }
  function bub(c, x, y, r) { var g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e4f2fc'); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#4f86ae'; c.stroke(); }
  var boiling = { name: 'Boiling', steps: [
    { cap: 'Heat water at sea level. At 80 °C, the vapor pressure is about 355 mmHg, but the air pushes down with 760 mmHg. Any bubble that starts inside the liquid gets squeezed shut.', secs: 3, draw: function (c, f, T) { pot(c, T, '80 °C', 760, 355, 0); } },
    { cap: 'Predict first. At 100 °C, the vapor pressure matches the air. Bubbles hold their shape and rise: the water boils. What is inside them?', secs: 4, draw: function (c, f, T) { pot(c, T, '100 °C', 760, lerp(355, 760, ease(seg(f, 0, 0.2))), 1); }, ask: { a: ['Air', 'Hydrogen and oxygen gas', 'Water vapor'], ok: 2, right: 'Yes! The bubbles are full of water molecules that escaped into the gas phase.', wrong: 'Not this time. They are water vapor. Boiling does not split water into its elements.' } },
    { cap: 'Zoom in on one bubble. Inside are whole H₂O molecules, spread far apart. No O–H bond broke, so boiling is a physical change.', secs: 3, draw: function (c, f, T) { liquid(c, -4, -4, 488, 330, T * 0.33); c.save(); bub(c, 240, 152, 124); [[176, 128], [252, 108], [312, 150], [190, 204], [246, 172], [280, 234]].forEach(function (m, i) { water(c, m[0] + 6 * Math.sin(T * 1.6 + i * 2), m[1] + 6 * Math.cos(T * 1.4 + i), i * 2 + T * 1.1, 1.25); }); text(c, 'water vapor', 240, 60, 18); c.restore(); badge(c, 'liquid water', 240, 298, '#2f6d9c'); } },
    { cap: 'Predict first. High in the Sierra, at Huntington Lake, the air pushes with only about 590 mmHg. When will water boil there?', secs: 0.8, draw: function (c, f) { pot(c, 1, '?', 590, null, 2, 1); }, ask: { a: ['Below 100 °C', 'At 100 °C', 'Above 100 °C'], ok: 0, right: 'Yes! The vapor has less air pressure to match, so it gets there at a lower temperature.', wrong: 'Not this time. The air pushes less here, so water does not need to be as hot to match it.' } },
    { cap: 'Water boils at about 93 °C there, so pasta takes longer to cook. A hospital autoclave does the opposite: extra pressure keeps water from boiling until about 121 °C, hot enough to sterilize instruments.', secs: 4, draw: function (c, f, T) { pot(c, T, '93 °C', 590, lerp(355, 590, ease(seg(f, 0, 0.25))), 1, 1); } }
  ] };
  return { w: 480, h: 322, title: 'Vapor Pressure and Boiling', note: 'The jar shows only the water molecules. Air is in there too, but it is left out.', variants: [closed, boiling] };
})();

/* 6. Water meets water: Kw (12.4) ----------------------------------------- */
S.kw = (function () {
  var A = [140, 138], B = [326, 138], d = 41;
  function O(c, P) { ball(c, P[0], P[1], 30, OX, 'O', 21, '#fff'); }
  function H(c, P) { ball(c, P[0], P[1], 19, WHITE, 'H', 18); }
  function off(P, a) { return [P[0] + d * Math.cos(a), P[1] + d * Math.sin(a)]; }
  function pair(c, P, a) { [-0.2, 0.2].forEach(function (k) { c.beginPath(); c.arc(P[0] + 39 * Math.cos(a + k), P[1] + 39 * Math.sin(a + k), 4.6, 0, TAU); c.fillStyle = BLUE; c.fill(); }); }
  function duo(c, t, flip) { // t: 0 = two waters, 1 = the proton has moved from A to B
    var p = [lerp(A[0] + d, B[0] - d, t), 138 - 26 * Math.sin(t * Math.PI)], a = 1.82;
    if (t > 0.5 || t > 0) alpha(c, seg(t, 0.2, 0.6), function () { pair(c, A, 0); }); alpha(c, 1 - seg(t, 0.4, 0.8), function () { pair(c, B, Math.PI); });
    H(c, off(A, Math.PI - 0.1 + (a - Math.PI + 0.1) * 0.6)); H(c, off(B, lerp(0.91, 1.05, t))); H(c, off(B, -lerp(0.91, 1.05, t))); O(c, A); O(c, B); H(c, p);
  }
  function tag(c, t) { var k = seg(t, 0.25, 0.85); swap(c, 'H₂O', 'OH⁻', k, A[0], 222, 23); swap(c, 'H₂O', 'H₃O⁺', k, B[0], 222, 23); }
  function see(c, tilt, l, r, l0, r0, k) { // seesaw: tilt > 0 lifts the left end
    var s = tilt * 0.2, L = 140, cy = 186, x1 = 240 - L * Math.cos(s), y1 = cy - L * Math.sin(s), x2 = 240 + L * Math.cos(s), y2 = cy + L * Math.sin(s);
    c.beginPath(); c.moveTo(240, 188); c.lineTo(206, 252); c.lineTo(274, 252); c.closePath(); c.fillStyle = '#c9a06a'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); line(c, 70, 253, 410, 253, 3, '#8a7a60'); line(c, x1, y1, x2, y2, 11, '#8a6236'); ball(c, 240, cy, 7, GOLD);
    [[x1 + 8, y1, [244, 150, 140], 'H₃O⁺', l, l0], [x2 - 8, y2, [140, 180, 236], 'OH⁻', r, r0]].forEach(function (k2) { ball(c, k2[0], k2[1] - 38, 31, k2[2], k2[3], 19); var o = { color: k2[4] === '?' ? BLUE : INK }; if (k2[5]) swap(c, k2[5], k2[4], k, k2[0], k2[1] - 86, 19, o); else text(c, k2[4], k2[0], k2[1] - 86, 19, o); });
  }
  var pure = { name: 'Pure water', steps: [
    { cap: 'Even pure water has a few ions in it, and water makes them all by itself. Here are two water molecules about to meet. The blue dots are a lone pair of electrons.', secs: 0.6, draw: function (c) { duo(c, 0); tag(c, 0); } },
    { cap: 'Predict first. Acids donate protons (H⁺). Bases receive them. The left water is about to donate an H⁺ to the right water. What will be left on the left side?', secs: 0.8, draw: function (c, f) { duo(c, 0); tag(c, 0); alpha(c, ease(f), function () { arrow(c, 184, 112, 234, 44, 284, 108, ease(f)); text(c, 'H⁺', 234, 48, 21, { color: BLUE }); }); }, ask: { a: ['OH⁻', 'H₂O', 'O²⁻'], ok: 0, right: 'Yes! Take one H⁺ away from H₂O and OH⁻ is left. The electrons stay behind, so it is negative.', wrong: 'Not this time. Take just one H⁺ away from H₂O. One H stays, and so do the electrons, so OH⁻ is left.' } },
    { cap: 'The left water acted as the acid, so it became OH⁻. The right water acted as the base, so it became H₃O⁺. One water molecule can play either part.', secs: 2.4, draw: function (c, f) { var t = ease(seg(f, 0.05, 0.75)); duo(c, t); tag(c, t); alpha(c, ease(seg(f, 0.8, 1)), function () { badge(c, 'acid: donated H⁺', A[0], 256, '#b3261e'); badge(c, 'base: received H⁺', B[0], 256, BLUE); }); } },
    { cap: 'The proton hops right back. This goes both ways all the time, and at any moment only about 2 water molecules in every billion are ionized. That makes 1.0 × 10⁻⁷ M of each ion at 25 °C.', secs: 3, draw: function (c, f) { var t = 1 - ease(seg(f, 0.1, 0.6)); duo(c, t); tag(c, t); alpha(c, ease(seg(f, 0.6, 0.9)), function () { text(c, 'H₂O + H₂O ⇌ H₃O⁺ + OH⁻', 240, 36, 21); text(c, '[H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M', 240, 266, 20, { color: BLUE }); text(c, 'Kʷ = [H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴', 240, 296, 20); }); } }
  ] };
  var A7 = '1.0 × 10⁻⁷ M';
  var acid = { name: 'Add acid or base', steps: [
    { cap: 'Predict first. In pure water the two ions are balanced. Now add HCl until [H₃O⁺] is 1,000 times bigger. What happens to [OH⁻]?', secs: 0.6, draw: function (c) { see(c, 0, A7, A7); text(c, 'pure water, 25 °C', 240, 288, 19); }, ask: { a: ['It drops', 'It stays the same', 'It goes up'], ok: 0, right: 'Yes! The product of the two must stay 1.0 × 10⁻¹⁴, so when one goes up, the other must come down.', wrong: 'Not this time. The product of the two must stay 1.0 × 10⁻¹⁴. When [H₃O⁺] goes up, [OH⁻] must come down.' } },
    { cap: 'Here is why. The acid fills the water with extra H₃O⁺. When an H₃O⁺ meets an OH⁻, it donates a proton, and they become two water molecules. That uses up OH⁻.', secs: 2.6, draw: function (c, f) { var t = 1 - ease(seg(f, 0.2, 0.8)); duo(c, t); tag(c, t); alpha(c, ease(seg(f, 0.8, 1)), function () { text(c, 'H₃O⁺ + OH⁻ → 2 H₂O', 240, 270, 22, { color: BLUE }); }); } },
    { cap: 'It works like a seesaw. [H₃O⁺] went up 1,000 times, so [OH⁻] went down 1,000 times. Multiply them and you still get Kw.', secs: 2, draw: function (c, f) { var g = ease(seg(f, 0.1, 0.7)); see(c, g, '1.0 × 10⁻⁴ M', '1.0 × 10⁻¹⁰ M', A7, A7, g); alpha(c, ease(seg(f, 0.7, 1)), function () { text(c, '(1.0 × 10⁻⁴)(1.0 × 10⁻¹⁰) = 1.0 × 10⁻¹⁴', 240, 288, 20, { color: BLUE }); }); } },
    { cap: 'Predict first. This time add NaOH until [OH⁻] is 1.0 × 10⁻² M. The solution is very basic. Does it still have any H₃O⁺ in it?', secs: 1.6, draw: function (c, f) { see(c, -ease(f), '?', '1.0 × 10⁻² M'); text(c, 'basic solution, 25 °C', 240, 288, 19); }, ask: { a: ['Yes, a little', 'No, none'], ok: 0, right: 'Yes! There is very little H₃O⁺, but it is never zero.', wrong: 'Not quite. The product must stay 1.0 × 10⁻¹⁴, so neither ion can ever be zero. A little H₃O⁺ is always there.' } },
    { cap: 'Every water solution has both ions. Only the balance changes. To find the missing one, divide Kw by the one you know.', secs: 1.6, draw: function (c, f) { see(c, -1, '1.0 × 10⁻¹² M', '1.0 × 10⁻² M', '?', 0, seg(f, 0, 0.6)); alpha(c, ease(seg(f, 0.4, 1)), function () { text(c, '(1.0 × 10⁻¹⁴) ÷ (1.0 × 10⁻²) = 1.0 × 10⁻¹²', 240, 288, 20, { color: BLUE }); }); } }
  ] };
  return { w: 480, h: 316, title: 'Water Meets Water: Kw', note: 'The “w” in Kw stands for water. These values are for 25 °C.', variants: [pure, acid] };
})();

/* 7. Dynamic equilibrium (13.2) ------------------------------------------- */
S.balance = (function () {
  /* The flask: 10 N2O4 to start. n is how many have split. Forward rate = KF(10 - n), reverse rate = KR n², chosen to settle at n = 6:
     4 N2O4 and 12 NO2. The curves, the bars and every split and join on the screen come from this one calculation. */
  var KF = 0.2, KR = KF * 4 / 36, EQ = KF * 4, DT = 0.01, END = 24, N = [], SP = [], JN = [], BROWN = [176, 92, 40], CLEAR = [214, 228, 238];
  (function () { var n = 0, a = 0, b = 0; for (var i = 0; i <= END / DT; i++) { N.push(n); var F = KF * (10 - n), B = KR * n * n; a += F * DT; b += B * DT; n += (F - B) * DT; while (SP.length + 0.5 < a) SP.push(i * DT); while (JN.length + 0.5 < b) JN.push(i * DT); } })();
  function when(L, j) { return j < L.length ? L[j] : L[L.length - 1] + (j - L.length + 1) / EQ; } // after the curve is flat, events come at a steady beat
  function at(t) { return N[Math.max(0, Math.min(N.length - 1, Math.round(t / DT)))]; }
  function fwd(t) { return KF * (10 - at(t)); } function rev(t) { return KR * at(t) * at(t); }
  function apart(p, t) { // how far molecule p has come apart (0 to 1), and which event it is in: 1 splitting, -1 joining
    var o = [0, 0]; for (var j = p; when(SP, j) <= t; j += 10) { var a = when(SP, j), b = when(JN, j); o = t < b ? [ease((t - a) / 0.8), t - a < 1 ? 1 : 0] : [1 - ease((t - b) / 0.8), t - b < 1 ? -1 : 0]; } return o; }
  var HOME = [[62, 84], [128, 76], [196, 88], [254, 118], [66, 150], [134, 148], [196, 162], [252, 194], [92, 220], [168, 228]];
  function hue(k) { return mixc(CLEAR, BROWN, k); }
  function two(c, x, y, a, k, r) { // one N2O4 (k = 0) or the two NO2 it splits into (k = 1)
    var d = lerp(r * 0.86, r * 2.05, k), X = Math.cos(a), Y = Math.sin(a); if (k < 0.5) line(c, x - d * X, y - d * Y, x + d * X, y + d * Y, 5, '#5b6b78'); ball(c, x - d * X, y - d * Y, r, hue(k)); ball(c, x + d * X, y + d * Y, r, hue(k)); }
  function flask(c, t, o) {
    o = o || {}; var k = at(t) / 10; box(c, 18, 40, 286, 230, 26, 'rgb(' + mixc([247, 250, 252], [240, 214, 188], k).map(Math.round).join(',') + ')', '#6d7d8b', 3.5); box(c, 128, 22, 66, 22, 6, '#8a5a44', INK, 2);
    HOME.forEach(function (h, p) { var q = apart(p, t), b = bob(p * 3, 1.5), x = h[0] + b[0], y = h[1] + b[1], a = p * 0.9 + NOW * 0.25; if (o.ring && q[1]) { c.beginPath(); c.arc(x, y, 34, 0, TAU); c.lineWidth = 4; c.strokeStyle = q[1] > 0 ? RED : BLUE; if (q[1] < 0) c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]); } two(c, x, y, a, q[0], 11); });
    if (o.fog) alpha(c, o.fog, function () { box(c, 21, 43, 280, 224, 23, 'rgba(236,241,245,.97)'); text(c, '?', 161, 158, 84, { color: BLUE }); });
  }
  function rates(c, t) { // arrow lengths show the two rates
    text(c, 'rates', 398, 34, 18); [[fwd(t), RED, 'forward', 1, 62], [rev(t), BLUE, 'reverse', -1, 108]].forEach(function (q) { var L = Math.max(0, q[0] / (KF * 10)) * 104; if (L > 3) harrow(c, q[3] > 0 ? 338 : 338 + L + 14, q[3] > 0 ? 338 + L + 14 : 338, q[4], q[1]); else text(c, 'zero', 360, q[4], 17); text(c, q[2], 338, q[4] + 20, 17, { align: 'left', color: q[1] }); }); }
  function bars(c, t) { // whole molecules, counted from the drawing
    var n = 0; for (var p = 0; p < 10; p++) if (apart(p, t)[0] > 0.5) n++; line(c, 326, 268, 472, 268, 3); [[362, 10 - n, CLEAR, 'N₂O₄'], [436, 2 * n, BROWN, 'NO₂']].forEach(function (b) { var h = b[1] * 5.6; if (h) box(c, b[0] - 24, 268 - h, 48, h, Math.min(4, h / 2), rgb(b[2], 0), INK, 1.8); text(c, String(b[1]), b[0], 256 - h, 19); text(c, b[3], b[0], 288, 19); }); }
  function key(c) { two(c, 58, 296, 0, 0, 10); text(c, 'N₂O₄', 84, 297, 18, { align: 'left' }); ball(c, 188, 296, 10, BROWN); text(c, 'NO₂', 206, 297, 18, { align: 'left' }); }
  var gas = { name: 'In a flask', steps: [
    { cap: 'This sealed flask starts with only N₂O₄, a colorless gas. Each one can split into two NO₂, a brown gas, and two NO₂ can join back up. Right now, the reverse rate is zero. Why?', secs: 0.8, draw: function (c) { flask(c, 0); rates(c, 0); bars(c, 0); key(c); }, ask: { a: ['No NO₂ yet', 'It cannot re-form'], ok: 0, right: 'Yes! Two NO₂ have to meet to make N₂O₄, and there is no NO₂ in the flask yet.', wrong: 'Not quite. N₂O₄ can re-form, but it takes two NO₂, and there is no NO₂ in the flask yet.' } },
    { cap: 'Watch both rates. As N₂O₄ gets used up, the forward reaction slows down. As NO₂ builds up, the reverse reaction speeds up.', secs: 11, draw: function (c, f, T) { var t = 11 * f + Math.max(0, T - 11); flask(c, t); rates(c, t); bars(c, t); key(c); } },
    { cap: 'Predict first. The amounts have stopped changing. If you could look inside the flask, what would the molecules be doing?', secs: 1, draw: function (c, f, T) { flask(c, 12, { fog: ease(f) }); bars(c, 12); key(c); }, ask: { a: ['Nothing', 'Reacting both ways'], ok: 1, right: 'Yes! Both reactions are still running. Tap Next to look inside.', wrong: 'Not quite. Steady amounts do not mean the reaction stopped. Tap Next to look inside.' } },
    { cap: 'A solid red ring means an N₂O₄ is splitting. A dashed blue ring means two NO₂ are joining. Each time one splits, another forms. That is dynamic equilibrium: the two rates are equal.', secs: 5, draw: function (c, f, T) { var t = 14 + T; flask(c, t, { ring: 1 }); rates(c, t); bars(c, t); key(c); } },
    { cap: 'Which part is which? There are about 4 N₂O₄ and 12 NO₂, and those numbers hold steady. At equilibrium, which two things are equal?', secs: 3, draw: function (c, f, T) { var t = 22 + T; flask(c, t, { ring: 1 }); rates(c, t); bars(c, t); key(c); }, ask: { a: ['The two amounts', 'The two rates'], ok: 1, right: 'Yes! Rates are equal. Amounts are constant, but here there is three times as much NO₂.', wrong: 'Look at the bars again. The amounts are steady, but 4 is not 12. The two rates are what match.' } }
  ] };
  /* Two tubs of water. Each trip the big beaker carries 30% of tub A over, and the small one carries 10% of tub B back. */
  var LV = [[24, 0]]; for (var i = 0; i < 14; i++) { var v = LV[i]; LV.push([v[0] * 0.7 + v[1] * 0.1, v[0] * 0.3 + v[1] * 0.9]); }
  function cup(c, x, y, w, h, fill, lab) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2 + 3, y + h); c.lineTo(x + w / 2 - 3, y + h); c.lineTo(x + w / 2, y); c.closePath(); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); var q = Math.max(0, Math.min(1, fill)); if (q > 0.01) { c.save(); c.clip(); c.fillStyle = '#6fb0df'; c.fillRect(x - w, y + h - q * h, 2 * w, q * h + 1); c.restore(); } c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2 + 3, y + h); c.lineTo(x + w / 2 - 3, y + h); c.lineTo(x + w / 2, y); c.lineWidth = 3; c.strokeStyle = '#4a5661'; c.stroke(); text(c, lab, x, y - 13, 18); }
  function tubs(c, trip, o) { // trip: 0 to 13, with a fraction while the water is on its way
    o = o || {}; trip = Math.max(0, trip); var past = Math.max(0, Math.floor(trip) - 12), k = Math.min(12, Math.floor(trip)), g = trip - Math.floor(trip), A = LV[k], B = LV[k + 1], go = A[0] * 0.3, back = A[1] * 0.1, lift = ease(seg(g, 0, 0.3)), drop = ease(seg(g, 0.65, 0.95)), a = A[0] - (go) * lift + back * drop, b = A[1] - back * lift + go * drop, x = lerp(116, 364, ease(seg(g, 0.2, 0.75))), x2 = lerp(364, 116, ease(seg(g, 0.2, 0.75)));
    [[24, a, 'A: reactants'], [272, b, 'B: products']].forEach(function (q) { var h = q[1] / 24 * 92; box(c, q[0], 176, 184, 100, 10, '#f7fafc'); c.save(); box(c, q[0] + 2, 178, 180, 96, 8); c.clip(); c.fillStyle = '#8fc3ea'; c.fillRect(q[0], 274 - h, 184, h); if (h > 1) line(c, q[0], 274 - h, q[0] + 184, 274 - h, 2.5, '#4d8fc0'); c.restore(); box(c, q[0], 176, 184, 100, 10, null, '#4a5661', 3.5); text(c, q[2], q[0] + 92, 296, 18); if (!o.quiet) text(c, q[1].toFixed(1) + ' L', q[0] + 92, h > 34 ? 274 - h / 2 : 258 - h, 21); });
    if (!o.still) { var y = 126 - 74 * Math.sin(Math.PI * seg(g, 0, 1)), y2 = 128 - 18 * Math.sin(Math.PI * seg(g, 0, 1)); cup(c, x, y - 10, 58, 48, (lift - drop) * go / 7.2, go.toFixed(1) + ' L →'); if (g > 0 || o.both) cup(c, x2, y2 + 2, 36, 32, (lift - drop) * back / 1.9, '← ' + back.toFixed(1) + ' L'); } }
  var tub = { name: 'Two tubs', steps: [
    { cap: 'Tub A holds 24 L of water. Tub B is empty. On every trip, a big beaker carries water from A to B, and a small beaker carries water from B back to A. Trips from A to B stand for the forward reaction.', secs: 1, draw: function (c) { tubs(c, 0, { still: 1 }); cup(c, 116, 104, 58, 48, 0, 'big beaker'); cup(c, 364, 116, 36, 32, 0, 'small beaker'); harrow(c, 176, 304, 84, RED); harrow(c, 304, 176, 134, BLUE); text(c, 'forward', 240, 62, 18, { color: RED }); text(c, 'reverse', 240, 156, 18, { color: BLUE }); } },
    { cap: 'Predict first. The beaker going forward is bigger. Will tub A end up empty?', secs: 1, draw: function (c, f) { tubs(c, 0, { still: 1 }); cup(c, 116, 104, 58, 48, 0, 'big beaker'); cup(c, 364, 116, 36, 32, 0, 'small beaker'); alpha(c, ease(f), function () { text(c, '?', 240, 112, 60, { color: BLUE }); }); }, ask: { a: ['Yes, it runs dry', 'No, it levels off'], ok: 1, right: 'Yes, it levels off! As tub A gets shallow, the big beaker picks up less on each trip.', wrong: 'It looks that way, but no. As tub A gets shallow, the big beaker picks up less on each trip.' } },
    { cap: 'Watch what each beaker carries. The big one brings less and less. The small one brings more and more.', secs: 16, draw: function (c, f) { tubs(c, Math.min(10, 10 * f)); } },
    { cap: 'Now each beaker carries 1.8 L on every trip. Water keeps moving, but after each trip the levels are right back where they were. Equal rates, constant amounts.', secs: 5, draw: function (c, f, T) { tubs(c, 12 + (T / 2.6) % 1, { both: 1 }); } },
    { cap: 'Which part is which? The levels have stopped changing. Is there the same amount of water in both tubs?', secs: 1, draw: function (c) { tubs(c, 12, { still: 1 }); cup(c, 116, 104, 58, 48, 0, 'big beaker'); cup(c, 364, 116, 36, 32, 0, 'small beaker'); }, ask: { a: ['Yes', 'No'], ok: 1, right: 'Right! Tub B holds 18 L and tub A holds 6 L. Constant does not mean equal.', wrong: 'Read the labels. Tub B holds 18 L and tub A holds 6 L. They are constant, but not equal.' } }
  ] };
  /* The same flask as graphs */
  function axes(c, title, yl) { line(c, 60, 44, 60, 262, 3); line(c, 58.5, 262, 456, 262, 3); text(c, title, 258, 22, 19); text(c, 'time', 258, 284, 18); c.save(); c.translate(32, 154); c.rotate(-Math.PI / 2); text(c, yl, 0, 0, 18); c.restore(); }
  function X(t) { return 60 + t / 20 * 390; } function Y(v, m) { return 262 - v / m * 205; }
  function curve(c, fn, m, f, col, dash) { var e = 20 * Math.min(1, f); c.beginPath(); for (var t = 0; t <= e + 0.001; t += 0.1) c.lineTo(X(t), Y(fn(t), m)); c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'butt'; c.strokeStyle = col; if (dash) c.setLineDash([12, 7]); c.stroke(); c.setLineDash([]); }
  function n2(t) { return 10 - at(t); } function no(t) { return 2 * at(t); }
  var CR = 0; while (N[CR] < 10 / 3) CR++; CR *= DT; var FL = 10;
  // the other way round: start with 20 NO2 and no N2O4
  var M = []; (function () { var n = 10; for (var i = 0; i <= END / DT; i++) { M.push(n); n += (KF * (10 - n) - KR * n * n) * DT; } })(); function am(t) { return M[Math.min(M.length - 1, Math.round(t / DT))]; }
  var CG = '#4a6b85', CB = '#96490f';
  function mark(c, s, t, y0, y1) { c.setLineDash([5, 5]); line(c, X(t), y0, X(t), y1, 2.5, INK); c.setLineDash([]); badge(c, s, X(t), y0 - 6, INK); }
  var graph = { name: 'The graphs', steps: [
    { cap: 'Here is the flask as a graph. It started with only N₂O₄. Which line shows NO₂?', secs: 5, draw: function (c, f) { axes(c, 'Amounts', 'molecules'); curve(c, n2, 14, f, CG, 1); curve(c, no, 14, f, CB); }, ask: { a: ['The solid line', 'The dashed line'], ok: 0, right: 'Yes! There was no NO₂ at the start, so its line begins at zero and climbs.', wrong: 'Check the start. There was no NO₂ then, so its line has to begin at zero. That is the solid line.' } },
    { cap: 'Predict first. At which time does the flask reach equilibrium?', secs: 0.8, draw: function (c) { axes(c, 'Amounts', 'molecules'); curve(c, n2, 14, 1, CG, 1); curve(c, no, 14, 1, CB); text(c, 'NO₂', 424, 70, 20, { color: CB }); text(c, 'N₂O₄', 424, 184, 20, { color: CG }); mark(c, '1', CR, 60, 262); mark(c, '2', FL, 60, 262); }, ask: { a: ['Time 1, where the lines cross', 'Time 2, where they go flat'], ok: 1, right: 'Yes! Flat lines mean the amounts have stopped changing.', wrong: 'The lines cross when the amounts are equal, but both are still changing. Equilibrium starts when the lines go flat.' } },
    { cap: 'Now graph the rates. The forward rate starts high and falls. The reverse rate starts at zero and climbs. On this graph the lines do come together, because at equilibrium the rates are equal.', secs: 5, draw: function (c, f) { axes(c, 'Rates', 'rate'); curve(c, fwd, 2.1, f, RED); curve(c, rev, 2.1, f, BLUE, 1); text(c, 'forward', 150, 92, 19, { color: RED }); text(c, 'reverse', 116, 238, 19, { color: BLUE, align: 'left' }); alpha(c, ease(seg(f, 0.8, 1)), function () { text(c, 'equal rates', 376, 160, 19); }); } },
    { cap: 'Predict first. Start over with 20 NO₂ and no N₂O₄, at the same temperature. Where will the lines go flat?', secs: 0.8, draw: function (c) { axes(c, 'Amounts', 'molecules'); ball(c, 60, Y(20, 21), 7, BROWN); ball(c, 60, Y(0, 21), 7, CLEAR); text(c, '20 NO₂', 78, Y(20, 21), 19, { align: 'left', color: CB }); text(c, '0 N₂O₄', 78, Y(0, 21) - 16, 19, { align: 'left', color: CG }); text(c, '?', 280, 160, 64, { color: BLUE }); }, ask: { a: ['With more NO₂ than before', 'At the same amounts'], ok: 1, right: 'Yes! The same atoms at the same temperature settle at the same balance from either side.', wrong: 'Not this time. The extra NO₂ joins up until the same balance is reached. It works from either side.' } },
    { cap: 'It ends with the same 4 N₂O₄ and 12 NO₂. It does not matter which side you start from.', secs: 5, draw: function (c, f) { axes(c, 'Amounts', 'molecules'); curve(c, function (t) { return 10 - am(t); }, 21, f, CG, 1); curve(c, function (t) { return 2 * am(t); }, 21, f, CB); alpha(c, ease(seg(f, 0.8, 1)), function () { text(c, '12 NO₂', 410, Y(12, 21) - 18, 20, { color: CB }); text(c, '4 N₂O₄', 410, Y(4, 21) - 18, 20, { color: CG }); }); } }
  ] };
  return { w: 480, h: 316, title: 'Dynamic Equilibrium', note: 'These are models. A real flask holds far more molecules, and they switch partners. Real amounts depend on the reaction and the temperature.', variants: [gas, tub, graph] };
})();

/* 8 to 11. The experiments that found the parts of the atom ---------------- */
var EBLUE = [110, 160, 225], PROT = [236, 112, 96], NEUT = [176, 187, 198], OIL = [232, 184, 84];
function elec(c, x, y, r) { ball(c, x, y, r, EBLUE); line(c, x - r * 0.5, y, x + r * 0.5, y, Math.max(1.8, r * 0.24)); }
function prot(c, x, y, r) { ball(c, x, y, r, PROT); line(c, x - r * 0.5, y, x + r * 0.5, y, Math.max(1.8, r * 0.2)); line(c, x, y - r * 0.5, x, y + r * 0.5, Math.max(1.8, r * 0.2)); }
function plate(c, x, y, w, h, s, col) { box(c, x, y, w, h, 4, col || '#9aa7b3', INK, 1.6); if (s) text(c, s, x + w / 2, y + h / 2 + 1, 20, { color: s === '?' ? BLUE : INK }); }
function flash(c, x, y, a, col) { alpha(c, a, function () { for (var i = 0; i < 8; i++) { var t = i * TAU / 8; line(c, x + 6 * Math.cos(t), y + 6 * Math.sin(t), x + 13 * Math.cos(t), y + 13 * Math.sin(t), 2.6, col); } }); }

/* 8. The cathode ray tube (2.1) */
S.ray = (function () {
  var K = 0.0013, X1 = 190, X2 = 290, SX = 436;
  function up(x, on) { if (x < X1) return 160; if (x < X2) return 160 - on * K * (x - X1) * (x - X1); return 160 - on * (K * 1e4 + 2 * K * 100 * (x - X2)); }
  function tube(c, s, on) {
    c.beginPath(); c.moveTo(36, 100); c.lineTo(306, 100); c.quadraticCurveTo(350, 98, 424, 58); c.quadraticCurveTo(452, 60, 452, 160); c.quadraticCurveTo(452, 260, 424, 262); c.quadraticCurveTo(350, 222, 306, 220); c.lineTo(36, 220); c.quadraticCurveTo(20, 220, 20, 204); c.lineTo(20, 116); c.quadraticCurveTo(20, 100, 36, 100); c.closePath();
    var g = c.createLinearGradient(0, 58, 0, 262); g.addColorStop(0, '#24313f'); g.addColorStop(1, '#141d27'); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#a9c0d3'; c.stroke();
    box(c, 48, 132, 14, 56, 3, '#c9d2da', INK, 1.5); box(c, 116, 122, 10, 32, 2, '#c9d2da', INK, 1.5); box(c, 116, 166, 10, 32, 2, '#c9d2da', INK, 1.5);
    if (s) { plate(c, X1, 106, 100, 20, s[0]); plate(c, X1, 194, 100, 20, s[1]); }
    text(c, 'cathode', 55, 240, 17); text(c, 'screen', 436, 284, 17); if (s) text(c, 'charged plates', 240, 240, 17);
  }
  function beam(c, x, on, a) { c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; [[13, 0.16], [7, 0.3], [2.6, 0.95]].forEach(function (q) { c.beginPath(); c.moveTo(62, 160); for (var X = 66; X <= x; X += 6) c.lineTo(X, up(X, on)); c.lineTo(x, up(x, on)); c.lineWidth = q[0]; c.strokeStyle = 'rgba(134,240,160,' + q[1] * (a || 1) + ')'; c.stroke(); }); c.restore(); }
  function spot(c, y, a) { alpha(c, a, function () { var g = c.createRadialGradient(SX, y, 1, SX, y, 20); g.addColorStop(0, '#f4fff4'); g.addColorStop(0.35, 'rgba(150,250,170,.9)'); g.addColorStop(1, 'rgba(150,250,170,0)'); c.fillStyle = g; c.fillRect(SX - 20, y - 20, 34, 40); }); }
  function dots(c, T, on, to) { for (var i = 0; i < 8; i++) { var x = 66 + (T * 95 + i * 46.5) % 372; if (x < to) elec(c, x, up(x, on), 8); } }
  function place(i) { var t = i * 2.39996 + 0.6, r = 101 * Math.sqrt((i + 0.5) / 16); return [240 + r * Math.cos(t), 138 + r * Math.sin(t)]; }
  function row(c, y, name, col, T, a) { alpha(c, a, function () {
    text(c, name, 12, y, 17, { align: 'left' }); box(c, 104, y - 26, 356, 52, 8, '#1b2632', '#a9c0d3', 3); box(c, 114, y - 16, 14, 32, 3, col, '#fff', 1.4); plate(c, 210, y - 23, 74, 12); plate(c, 210, y + 11, 74, 12); text(c, '+', 247, y - 16, 17); line(c, 242, y + 17, 252, y + 17, 2.2);
    function Y(x) { var k = 7 / 5476; return x < 210 ? y : x < 284 ? y - k * (x - 210) * (x - 210) : y - 7 - 2 * k * 74 * (x - 284) * 0.45; }
    [[7, 0.3], [2.4, 0.95]].forEach(function (q) { c.beginPath(); c.moveTo(128, y); for (var X = 132; X <= 450; X += 6) c.lineTo(X, Y(X)); c.lineWidth = q[0]; c.strokeStyle = 'rgba(134,240,160,' + q[1] + ')'; c.stroke(); });
    for (var i = 0; i < 5; i++) { var x = 132 + (T * 80 + i * 63) % 315; elec(c, x, Y(x), 6.5); }
  }); }
  return { w: 480, h: 306, live: true, title: 'Thomson’s Cathode Ray Tube', note: 'The beam is drawn much thicker and slower than it is, and only a few electrons are shown.', variants: [{ name: 'Cathode ray tube', steps: [
    { cap: 'It is 1897. J. J. Thomson pumps the air out of a glass tube and turns on a high voltage. A beam leaves the metal cathode and makes a glowing spot on the screen. What is the beam made of?', secs: 2.4, draw: function (c, f) { tube(c); var x = lerp(62, SX, ease(seg(f, 0.15, 0.85))); beam(c, x, 0); spot(c, 160, seg(f, 0.83, 0.95) * (0.85 + 0.15 * Math.sin(NOW * 5))); } },
    { cap: 'Predict first. Thomson puts the beam between two charged plates. If the beam is made of negative particles, which way will it bend?', secs: 1, draw: function (c, f) { tube(c, ['+', '−']); beam(c, 184, 0); alpha(c, ease(f), function () { text(c, '?', 352, 160, 44, { color: '#ffd977' }); }); }, ask: { a: ['Toward the + plate', 'Toward the − plate', 'Straight ahead'], ok: 0, right: 'Yes! Opposites attract, so a negative beam bends toward the positive plate.', wrong: 'Not this time. Opposites attract, so a negative beam would bend toward the positive plate.' } },
    { cap: 'The beam bends toward the positive plate, away from the negative one. So it is made of tiny negative particles. Thomson had found the electron.', secs: 3, draw: function (c, f, T) { var on = ease(seg(f, 0.05, 0.5)); tube(c, ['+', '−']); beam(c, SX, on, 0.6); spot(c, up(SX, on), 1); alpha(c, ease(seg(f, 0.5, 0.8)), function () { dots(c, T, on, 424); }); } },
    { cap: 'Next, change the metal the cathode is made of. The beam still bends by the same amount. What does that tell you?', secs: 3.4, draw: function (c, f, T) { row(c, 48, 'aluminum', '#c9d2da', T, ease(seg(f, 0, 0.2))); row(c, 142, 'iron', '#8b8f96', T + 0.3, ease(seg(f, 0.3, 0.5))); row(c, 236, 'platinum', '#e6e2d6', T + 0.6, ease(seg(f, 0.6, 0.8))); alpha(c, seg(f, 0.82, 0.95), function () { text(c, 'different metals, same bend', 280, 288, 17, { color: BLUE }); }); }, ask: { a: ['Each metal has its own particle', 'Every metal has the same particle'], ok: 1, right: 'Yes! The same electron is found in the atoms of every element.', wrong: 'If the particles were different, the beams would bend by different amounts. They all match, so it is the same particle every time.' } },
    { cap: 'Atoms are neutral. If they hold negative electrons, they must hold positive charge too. Thomson pictured electrons scattered through a ball of spread-out positive charge: the plum pudding model.', secs: 2.6, draw: function (c, f) {
      var k = ease(seg(f, 0, 0.4)), g = c.createRadialGradient(205, 105, 12, 240, 138, 116); g.addColorStop(0, '#fde6d8'); g.addColorStop(1, '#f5c3a6'); alpha(c, k, function () { c.beginPath(); c.arc(240, 138, 116, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#d59b78'; c.stroke(); for (var i = 0; i < 16; i++) if ((i + (i > 7)) % 2) { var P = place(i); text(c, '+', P[0], P[1], 26, { color: '#b0532a' }); } });
      for (var i = 0, n = 0; i < 16; i++) if ((i + (i > 7)) % 2 === 0) { var P = place(i), q = ease(seg(f, 0.3 + n * 0.05, 0.55 + n * 0.05)), b = bob(i, 0.5); n++; alpha(c, q, function () { elec(c, P[0] + b[0], P[1] + b[1], 11); }); }
      alpha(c, seg(f, 0.8, 1), function () { text(c, '8+ and 8−: neutral overall', 240, 282, 18, { color: BLUE }); }); } }
  ] }] };
})();

/* 9. The oil drop experiment (2.1) */
S.drop = (function () {
  var CX = 186, HOLD = 190, Y = [], n, y = 0; for (n = 0; n <= 100; n++) { Y.push(y); y += 1 - ease(seg(n / 100, 0.08, 0.72)); } var SPAN = Y[100];
  function oil(c, x, y, r, q) { ball(c, x, y, r, OIL); for (var i = 0; i < q; i++) { var a = i * TAU / q - 1.57; elec(c, x + r * 0.52 * Math.cos(a), y + r * 0.52 * Math.sin(a), r * 0.3); } }
  function rig(c, s, v) { // chamber, sprayer, microscope, voltage dial
    box(c, 44, 14, 284, 78, 8, '#f3f7fa', '#8fa3b5', 2); box(c, 44, 112, 284, 160, 4, '#f7fafc', '#c3d0db', 1.5);
    plate(c, 44, 94, 130, 20); plate(c, 198, 94, 130, 20); plate(c, 44, 272, 284, 20); if (s) { text(c, s[0], 109, 105, 20, { color: s[0] === '?' ? BLUE : INK }); text(c, s[0], 263, 105, 20, { color: s[0] === '?' ? BLUE : INK }); text(c, s[1], CX, 283, 20, { color: s[0] === '?' ? BLUE : INK }); }
    box(c, 8, 34, 40, 22, 9, '#b5563f', INK, 1.6); c.beginPath(); c.moveTo(48, 40); c.lineTo(62, 43); c.lineTo(62, 47); c.lineTo(48, 50); c.closePath(); c.fillStyle = '#4a5661'; c.fill();
    c.save(); c.translate(336, HOLD); box(c, 0, -10, 26, 20, 3, '#5d6b78', INK, 1.5); box(c, 26, -14, 66, 28, 4, '#75838f', INK, 1.5); box(c, 92, -10, 20, 20, 3, '#4a5661', INK, 1.5); c.restore(); text(c, 'microscope', 404, HOLD + 32, 17);
    var a = 2.5 + 4.42 * (v || 0) * 0.7; c.beginPath(); c.arc(406, 64, 36, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#4a5661'; c.stroke(); for (var i = 0; i < 6; i++) { var t = 2.5 + i * 4.42 / 5; line(c, 406 + 27 * Math.cos(t), 64 + 27 * Math.sin(t), 406 + 32 * Math.cos(t), 64 + 32 * Math.sin(t), 2.2); } line(c, 406, 64, 406 + 23 * Math.cos(a), 64 + 23 * Math.sin(a), 3.6, RED); ball(c, 406, 64, 4.5, [90, 100, 110]); text(c, v ? 'voltage' : 'voltage off', 406, 118, 17);
  }
  function mist(c, T, a) { alpha(c, a, function () { for (var i = 0; i < 22; i++) { var u = (T * 0.16 + rnd(i)) % 1, x = 66 + 236 * rnd(i + 40) * Math.min(1, u * 3 + 0.12), y = 45 + (rnd(i + 80) - 0.5) * 34 * Math.min(1, u * 3) + 26 * u; ball(c, x, Math.min(86, y), 2.6 + 1.8 * rnd(i + 9), OIL); } }); }
  var D = [['drop 1', 2], ['drop 2', 3], ['drop 3', 5]], U = 38, BX = [104, 240, 376];
  function bars(c, k, cut) { D.forEach(function (d, i) { var q = ease(seg(k, i * 0.2, 0.5 + i * 0.2)), h = d[1] * U; if (h * q > 11) box(c, BX[i] - 40, 260 - h * q, 80, h * q, 5, '#f3d08c', '#8a6420', 2); text(c, d[0], BX[i], 280, 17); alpha(c, seg(k, 0.4 + i * 0.2, 0.6 + i * 0.2), function () { text(c, (d[1] * 1.6).toFixed(1), BX[i], 260 - h - 15, 20); });
    if (cut) for (var j = 0; j < d[1]; j++) { var a = ease(seg(cut, i * 0.2 + j * 0.05, 0.25 + i * 0.2 + j * 0.05)); alpha(c, a, function () { if (j) line(c, BX[i] - 40, 260 - j * U, BX[i] + 40, 260 - j * U, 3, '#8a6420'); elec(c, BX[i], 260 - (j + 0.5) * U, 12); }); } }); line(c, 44, 261, 436, 261, 3); }
  return { w: 480, h: 306, live: true, title: 'Millikan’s Oil Drops', note: 'The three charges are sample values. The drops are drawn far too big: a real one is about as wide as a bacterium.', variants: [{ name: 'Oil drops', steps: [
    { cap: 'It is 1909. Robert Millikan wants the charge of one electron. He sprays a fine mist of oil above two metal plates. A drop falls through a tiny hole, and he watches it with a microscope.', secs: 4.5, draw: function (c, f, T) { rig(c); mist(c, T, ease(seg(f, 0.02, 0.2))); var g = seg(f, 0.3, 1); if (g) oil(c, CX, lerp(80, HOLD + 26, g), lerp(5, 17, seg(g, 0.12, 0.35)), 0); } },
    { cap: 'Predict first. This drop picked up a few extra electrons, so it is negative. Gravity pulls it down. Which plate should be positive to hold it up?', secs: 1, draw: function (c, f) { rig(c, ['?', '?']); oil(c, CX, HOLD, 17, 3); var L = 46 * ease(f); if (L > 12) varrow(c, CX, HOLD + 20, HOLD + 20 + L, INK, 5); alpha(c, seg(f, 0.6, 1), function () { text(c, 'gravity', CX + 14, HOLD + 46, 17, { align: 'left' }); }); }, ask: { a: ['The top plate', 'The bottom plate'], ok: 0, right: 'Yes! The positive plate attracts the negative drop, so the pull is up.', wrong: 'Not this time. That would pull the negative drop down even faster. The top plate has to be positive.' } },
    { cap: 'He turns up the voltage until the drop hangs still. Now the electric pull up equals gravity’s pull down. From the voltage and the drop’s weight, he can calculate the drop’s charge.', secs: 5, draw: function (c, f) { var v = ease(seg(f, 0.08, 0.72)), y = lerp(146, HOLD, Y[Math.min(100, Math.round(f * 100))] / SPAN); rig(c, ['+', '−'], Math.max(0.001, v)); oil(c, CX, y, 17, 3); varrow(c, CX, y + 20, y + 66, INK, 5); text(c, 'gravity', CX + 14, y + 46, 17, { align: 'left' }); if (v > 0.35) varrow(c, CX, y - 20, y - 20 - 46 * v, BLUE, 5); alpha(c, seg(v, 0.5, 0.8), function () { text(c, 'electric pull', CX + 14, y - 40, 17, { align: 'left', color: BLUE }); }); alpha(c, seg(f, 0.82, 0.95), function () { text(c, 'balanced', 92, HOLD, 18, { color: '#2e7d32' }); }); } },
    { cap: 'He measures drop after drop. Predict first. What is the biggest charge that goes evenly into all three of these?', secs: 2, draw: function (c, f) { text(c, 'charge on the drop (× 10⁻¹⁹ C)', 240, 22, 17); bars(c, f); }, ask: { a: ['1.6', '3.2', '4.8'], ok: 0, right: 'Yes! 3.2 is 2 × 1.6, 4.8 is 3 × 1.6, and 8.0 is 5 × 1.6.', wrong: 'Check it against every drop. Only 1.6 goes evenly into 3.2 (2 times), 4.8 (3 times), and 8.0 (5 times).' } },
    { cap: 'Every drop’s charge is a whole number of the same small piece: 1.6 × 10⁻¹⁹ C. That piece is the charge of one electron. Thomson had compared its charge to its mass, so now its mass could be found too.', secs: 3, draw: function (c, f) { text(c, 'each block is 1.6 × 10⁻¹⁹ C: one electron', 240, 22, 17, { color: BLUE }); bars(c, 1, f); } }
  ] }] };
})();

/* 10. Hydrogen's lines and the Bohr model (3.2) */
S.lines = (function () {
  var H = [[656, [230, 52, 44], 'red', 3], [486, [30, 176, 196], 'blue-green', 4], [434, [84, 92, 232], 'blue-violet', 5], [410, [158, 78, 226], 'violet', 6]], AX = 146, AY = 136;
  function r(n) { return 20 + 21 * (n - 1); }
  function nx(nm) { return lerp(36, 444, (nm - 395) / 280); }
  function hue(nm) { return nm > 640 ? H[0][1] : nm > 580 ? [246, 200, 50] : nm > 498 ? [60, 200, 120] : nm > 480 ? H[1][1] : nm > 460 ? [60, 130, 235] : nm > 425 ? H[2][1] : H[3][1]; }
  function glow(c, x, y1, y2, col, a) { alpha(c, a, function () { line(c, x, y1, x, y2, 9, 'rgba(' + col.join() + ',.35)'); line(c, x, y1, x, y2, 3.6, rgb(col, 0.18)); }); }
  function strip(c, on, y) { box(c, 28, y, 424, 28, 5, '#141b24', INK, 1.6); H.forEach(function (h, i) { if (on[i]) { glow(c, nx(h[0]), y + 5, y + 23, h[1], on[i]); alpha(c, on[i], function () { text(c, String(h[0]), nx(h[0]), y + 40, 16); }); } }); }
  function atom(c) { for (var n = 6; n > 0; n--) { c.beginPath(); c.arc(AX, AY, r(n), 0, TAU); c.lineWidth = n === 2 ? 2.4 : 1.6; c.strokeStyle = n === 2 ? '#5f7f9f' : '#a9bccd'; c.stroke(); } prot(c, AX, AY, 9); for (n = 1; n < 7; n++) { var x = AX - r(n) * 0.707, y = AY - r(n) * 0.707; c.beginPath(); c.arc(x, y, 9.5, 0, TAU); c.fillStyle = '#f6f9fc'; c.fill(); text(c, String(n), x, y + 1, 16); } }
  function wave(c, a, b, g, col) { if (g <= 0 || g >= 1) return; var L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(b[1] - a[1], b[0] - a[0]), P = pt(a, b, g); c.save(); c.translate(P[0], P[1]); c.rotate(t); c.beginPath(); for (var i = -22; i <= 22; i++) { var y = 8 * Math.sin(i * 0.72) * Math.cos(i / 22 * 1.57); if (i > -22) c.lineTo(i, y); else c.moveTo(i, y); } c.lineWidth = 3.4; c.lineJoin = 'round'; c.strokeStyle = rgb(col, 0); c.stroke(); c.restore(); }
  function at(n, a) { return [AX + r(n) * Math.cos(a), AY + r(n) * Math.sin(a)]; }
  function drop(c, n, g, h, y) { // electron climbs to n (g 0 to .3), falls to 2 (.42 to .55), and its photon lands on the strip (.55 to .95)
    var a = { 3: -0.62, 4: 1.35, 5: 2, 6: 2.5 }[n], u = ease(seg(g, 0.05, 0.28)), d = ease(seg(g, 0.42, 0.56)), R = lerp(lerp(1, n, u), 2, d), P = [AX + r(R) * Math.cos(a), AY + r(R) * Math.sin(a)]; if (d > 0) { var A = at(n, a), B = at(2, a); line(c, A[0], A[1], P[0], P[1], 4, rgb(h[1], 0)); } elec(c, P[0], P[1], 9); wave(c, at(2.5, a), [nx(h[0]), y], seg(g, 0.52, 0.95), h[1]); }
  function tag(c, i, a) { alpha(c, a, function () { var h = H[i], y = 34 + i * 54; box(c, 318, y - 20, 142, 46, 8, '#ffffff', rgb(h[1], -0.05), 2.4); text(c, h[3] + ' → 2', 389, y - 6, 18); text(c, h[2], 389, y + 14, 16, { color: rgb(h[1], -0.42) }); }); }
  var HE = [447, 471, 492, 501.6, 588, 668];
  function code(c, y, name, L, a, col) { alpha(c, a, function () { text(c, name, 28, y - 14, 18, { align: 'left', color: col || INK }); box(c, 28, y, 424, 46, 5, '#141b24', INK, 1.6); L.forEach(function (nm) { glow(c, nx(nm), y + 7, y + 39, hue(nm), 1); }); }); }
  return { w: 480, h: 328, live: true, title: 'Bohr and Hydrogen’s Colored Lines', note: 'The rings are not to scale. Wavelengths are in nanometers (nm). Drops to level 1 make ultraviolet light, which our eyes cannot see.', variants: [{ name: 'Hydrogen', steps: [
    { cap: 'Run electricity through hydrogen gas and it glows pink. Send that light through a prism, and you do not get a rainbow. You get only a few sharp lines. Why?', secs: 3, draw: function (c, f) {
      box(c, 34, 48, 30, 22, 4, '#5d6b78', INK, 1.5); box(c, 34, 236, 30, 22, 4, '#5d6b78', INK, 1.5); alpha(c, 0.8 + 0.2 * Math.sin(NOW * 6), function () { box(c, 30, 66, 38, 174, 17, 'rgba(255,120,190,.28)'); }); box(c, 40, 70, 18, 166, 8, '#ff9fd0', '#c2528b', 1.6); text(c, 'hydrogen lamp', 74, 284, 17);
      var a = ease(seg(f, 0.05, 0.35)), b = ease(seg(f, 0.4, 0.8)); if (a > 0) line(c, 62, 152, lerp(62, 196, a), 152, 5, '#ff9fd0'); box(c, 384, 28, 26, 236, 4, '#141b24', INK, 1.6); H.forEach(function (h) { var Y = lerp(52, 244, (656 - h[0]) / 246); if (b) { var P = pt([226, 152], [384, Y], b); line(c, 226, 152, P[0], P[1], 3, rgb(h[1], 0.1)); } alpha(c, seg(f, 0.8, 0.95), function () { line(c, 389, Y, 405, Y, 4, rgb(h[1], 0.18)); text(c, String(h[0]), 418, Y + 1, 17, { align: 'left' }); }); });
      c.beginPath(); c.moveTo(210, 104); c.lineTo(254, 184); c.lineTo(166, 184); c.closePath(); c.fillStyle = 'rgba(205,226,244,.82)'; c.fill(); c.lineWidth = 2.4; c.lineJoin = 'round'; c.strokeStyle = '#5f7f9f'; c.stroke(); text(c, 'prism', 210, 206, 17); text(c, 'wavelength (nm)', 392, 284, 17); } },
    { cap: 'In 1913, Niels Bohr had an answer. The electron can be only in certain energy levels, like floors in a building, never in between. Electricity gives it energy and lifts it from level 1 to level 3.', secs: 3, draw: function (c, f, T) { atom(c); var u = ease(seg(f, 0.4, 0.62)), a = -0.62 - 1.2 * (1 - Math.min(1, f / 0.4)); var P = at(lerp(1, 3, u), a); c.save(); alpha(c, seg(f, 0.1, 0.25) * (1 - seg(f, 0.62, 0.8)), function () { c.beginPath(); c.moveTo(312, 34); c.lineTo(268, 66); c.lineTo(284, 72); c.lineTo(236, 104); c.lineTo(262, 74); c.lineTo(246, 68); c.lineTo(290, 34); c.closePath(); c.fillStyle = '#f2b01e'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#8a5a00'; c.stroke(); text(c, 'energy in', 366, 40, 18, { color: '#8a5a00' }); }); c.restore(); elec(c, P[0], P[1], 9); alpha(c, seg(f, 0.7, 0.9), function () { text(c, 'excited', 384, 128, 20, { color: BLUE }); text(c, '1 → 3', 384, 156, 22); }); strip(c, [], 276); } },
    { cap: 'It soon drops back. From 3 to 2, it releases that exact energy as one photon of red light. Predict first. A drop from 4 to 2 is bigger. What will its light be like?', secs: 3.6, draw: function (c, f) { atom(c); var g = lerp(0.3, 1, f); strip(c, [seg(g, 0.93, 0.99)], 276); drop(c, 3, g, H[0], 284); tag(c, 0, seg(g, 0.6, 0.75)); }, ask: { a: ['Shorter wavelength', 'Longer wavelength'], ok: 0, right: 'Yes! A bigger drop means more energy, and more energy means a shorter wavelength.', wrong: 'It is the other way around. A bigger drop releases more energy, and more energy means a shorter wavelength.' } },
    { cap: 'Each kind of drop makes its own color. Bigger drops land farther toward violet. A lamp holds a huge number of atoms, all making different drops, so you see all four lines at once.', secs: 8, draw: function (c, f) { atom(c); var on = [1], k = Math.min(2, Math.floor(f * 3)); [0, 1, 2].forEach(function (i) { on.push(seg(f * 3 - i, 0.93, 0.99)); }); strip(c, on, 276); tag(c, 0, 1); [0, 1, 2].forEach(function (i) { tag(c, i + 1, seg(f * 3 - i, 0.55, 0.7)); }); drop(c, k + 4, Math.min(1, f * 3 - k), H[k + 1], 284); } },
    { cap: 'Every element has its own gaps between levels, so it has its own lines, like a fingerprint. Which gas is in the mystery lamp?', secs: 1.6, draw: function (c, f) { code(c, 34, 'hydrogen', [656, 486, 434, 410], 1); code(c, 136, 'helium', HE, ease(seg(f, 0.1, 0.4))); code(c, 246, 'mystery lamp', HE, ease(seg(f, 0.5, 0.9)), BLUE); }, ask: { a: ['Hydrogen', 'Helium'], ok: 1, right: 'Yes! Every line matches. Astronomers use the same idea to tell what stars are made of.', wrong: 'Compare the lines one by one. The mystery lamp has a yellow line, and hydrogen does not. It matches helium.' } }
  ] }] };
})();

/* 11. Chadwick finds the neutron (2.1, 2.2) */
S.neutron = (function () {
  var AL = [226, 70, 60];
  function mystery(c, x, y, r) { ball(c, x, y, r, NEUT); if (r > 8) text(c, '?', x, y + 1, r * 1.3); }
  function src(c, T) { box(c, 8, 122, 66, 56, 8, '#7b8792', INK, 2); c.fillStyle = '#2b343c'; c.fillRect(50, 143, 24, 14); for (var i = 0; i < 2; i++) { var x = 74 + (T * 60 + i * 30) % 58; ball(c, x, 150, 6.5, AL); } box(c, 134, 112, 20, 76, 3, '#b9c4b4', INK, 1.8); text(c, 'alpha source', 56, 204, 17); text(c, 'beryllium', 146, 94, 17); }
  function det(c) { box(c, 424, 104, 44, 92, 8, '#4a5661', INK, 2); box(c, 424, 114, 10, 72, 2, '#dfe7ee', INK, 1.2); text(c, 'detector', 438, 222, 17); }
  function nuc(c, x, y, L) { L.forEach(function (p) { if (p[2] === 'p') prot(c, x + p[0], y + p[1], 27); else if (p[2] === 'n') ball(c, x + p[0], y + p[1], 27, NEUT, 'n', 22); else { c.save(); c.setLineDash([6, 6]); c.beginPath(); c.arc(x + p[0], y + p[1], 26, 0, TAU); c.fillStyle = '#eef2f6'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = BLUE; c.stroke(); c.restore(); text(c, '?', x + p[0], y + p[1] + 1, 26, { color: BLUE }); } }); }
  function hit(c, y, m, r, T) { // a real head-on elastic collision with a proton at rest (mass 1)
    var t = T % 3.4, x0 = 60, X = 250, R = 20, v = 130, th = (X - R - r - x0) / v, a, b; if (t < th) { a = x0 + v * t; b = X; } else { a = X - R - r + v * (m - 1) / (m + 1) * (t - th); b = X + v * 2 * m / (m + 1) * (t - th); }
    line(c, 26, y + 24, 454, y + 24, 2, '#b4c3d0'); if (a > 20) mystery(c, a, y, r); alpha(c, Math.min(1, (455 - b) / 25), function () { prot(c, Math.min(455, b), y, R); }); if (t > th && t < th + 0.25) flash(c, X - R, y, 1 - (t - th) * 4, '#e09a00');
  }
  return { w: 480, h: 306, live: true, title: 'Chadwick Finds the Neutron', note: 'Chadwick’s work is simplified here: several tests are drawn with one set of equipment. Masses are rounded, in amu.', variants: [{ name: 'The neutron', steps: [
    { cap: 'By 1930 there was a puzzle. A helium nucleus has 2 protons, so its mass should be about 2. But its mass is 4, and its charge is still only 2+. What could the missing part be?', secs: 2, draw: function (c, f) { nuc(c, 122, 108, [[-27, 0, 'p'], [27, 0, 'p']]); text(c, 'just 2 protons', 122, 30, 18); text(c, 'mass 2, charge 2+', 122, 190, 18); alpha(c, ease(seg(f, 0.3, 0.7)), function () { nuc(c, 356, 108, [[-27, -27, 'p'], [27, -27, '?'], [-27, 27, '?'], [27, 27, 'p']]); text(c, 'real helium nucleus', 356, 30, 18); text(c, 'mass 4, charge 2+', 356, 190, 18, { color: BLUE }); }); alpha(c, seg(f, 0.8, 1), function () { text(c, 'missing: mass 2, charge 0', 240, 256, 20); }); }, ask: { a: ['2 more protons', 'Something with mass but no charge'], ok: 1, right: 'Yes! It has to add mass without changing the charge. Now someone had to find it.', wrong: 'Two more protons would fix the mass, but the charge would be 4+. The missing part has mass but no charge.' } },
    { cap: 'It is 1932. James Chadwick fires alpha particles at a metal called beryllium, and something unknown shoots out. Charged plates do not bend it at all. What does that tell you?', secs: 3, draw: function (c, f, T) { src(c, T); plate(c, 206, 100, 120, 20, '+'); plate(c, 206, 180, 120, 20, '−'); det(c); line(c, 156, 150, lerp(156, 422, ease(f)), 150, 2, '#9fb0bf'); for (var i = 0; i < 4; i++) { var x = 168 + (T * 85 + i * 61) % 244; if (T * 85 > x - 168 || T > 3) mystery(c, x, 150, 11); } }, ask: { a: ['It is positive', 'It is negative', 'It has no charge'], ok: 2, right: 'Yes! A charged particle would bend toward one of the plates.', wrong: 'Think of Thomson’s beam. A charged particle bends toward the plate with the opposite charge. This one goes straight, so it has no charge.' } },
    { cap: 'Next he puts wax in its path. Wax is full of hydrogen, and a hydrogen nucleus is one proton. The mystery particles knock protons out of the wax at high speed.', secs: 4, draw: function (c, f, T) { src(c, T); det(c); box(c, 266, 108, 34, 84, 5, '#f6ecc9', '#a08a4a', 2); text(c, 'wax', 283, 92, 17); for (var i = 0; i < 3; i++) { var u = (T / 2.4 + i / 3) % 1; if (T / 2.4 + i / 3 < 1 && i) continue; var y = 150 + (i - 1) * 20, a = u / 0.5; if (a < 1) mystery(c, lerp(168, 252, a), lerp(150, y, a), 11); else { prot(c, lerp(302, 414, a - 1), y, 10); if (a < 1.25) flash(c, 302, y, 1 - (a - 1) * 4, '#e09a00'); } } alpha(c, seg(f, 0.5, 0.7), function () { text(c, 'protons', 360, 222, 17, { color: rgb(PROT, -0.45) }); }); } },
    { cap: 'Think of pool balls. A light ball just bounces off a heavy one. A ball of the same mass stops and sends the other one flying. So how heavy is the mystery particle?', secs: 2.6, draw: function (c, f, T) { text(c, 'much lighter than a proton', 240, 34, 18); hit(c, 92, 0.05, 9, T); text(c, 'same mass as a proton', 240, 176, 18); hit(c, 234, 1, 20, T); }, ask: { a: ['Much lighter than a proton', 'About the same as a proton'], ok: 1, right: 'Yes! Only something about as heavy as a proton can knock it out that fast.', wrong: 'Watch the top row. A light particle bounces back and the proton barely moves. The protons flew out fast, so the masses must be about the same.' } },
    { cap: 'Chadwick had found the neutron: no charge, and about the same mass as a proton. The puzzle is solved. A helium nucleus is 2 protons and 2 neutrons.', secs: 2.4, draw: function (c, f) { var k = ease(seg(f, 0.05, 0.5)); nuc(c, 132, 128, [[-27, -27, 'p'], [lerp(120, 27, k), lerp(-90, -27, k), 'n'], [lerp(-90, -27, k), lerp(96, 27, k), 'n'], [27, 27, 'p']]); alpha(c, seg(k, 0.7, 1), function () { text(c, 'helium nucleus', 132, 222, 18); }); [['', 'mass', 'charge'], ['2 protons', '2', '2+'], ['2 neutrons', '2', '0'], ['total', '4', '2+']].forEach(function (R1, i) { alpha(c, seg(f, 0.4 + i * 0.12, 0.55 + i * 0.12), function () { var y = 62 + i * 42; text(c, R1[0], 246, y, 18, { align: 'left', color: i === 3 ? BLUE : INK }); text(c, R1[1], 372, y, 18, { color: i === 3 ? BLUE : INK }); text(c, R1[2], 436, y, 18, { color: i === 3 ? BLUE : INK }); if (i === 2) line(c, 246, y + 21, 460, y + 21, 2.4); }); }); } }
  ] }] };
})();

/* Extra support for every scene ------------------------------------------- */
/* which: a "which part is which?" question added to a step that had none. cue: rings that pulse on the part to look at, [x, y, radius].
   tell: the last step, where students explain it first and then compare. Steps are only added at the end, so ?step= links still work. */
var HELP = {
  give: [
    { which: { 4: ['Which one is the cation?', ['Na⁺', 'Cl⁻'], 0, 'Yes! Sodium gave away an electron, so it is positive.', 'Not this one. Chlorine took an electron, so Cl⁻ is an anion. The positive ion, Na⁺, is the cation.'] }, cue: { 1: [[168, 140, 14], [313, 131, 14]] },
      tell: ['Why does sodium end up 1+ and chlorine 1−?', 'Sodium loses 1 electron, so it has 11 protons and 10 electrons. Chlorine gains that electron, so it has 17 protons and 18 electrons. The protons never move.'] },
    { which: { 4: ['Which one is the anion?', ['Ca²⁺', 'F⁻'], 1, 'Yes! Each fluorine took an electron, so it is negative.', 'Not this one. Calcium gave electrons away, so Ca²⁺ is the cation. The negative ion, F⁻, is the anion.'] }, cue: { 1: [[196, 140, 14], [104, 140, 14]] },
      tell: ['Why is the formula CaF₂ and not CaF?', 'Calcium loses 2 electrons and becomes 2+. Each fluorine can take only 1 and becomes 1−. It takes two F⁻ to cancel one Ca²⁺, so the total charge is zero.'] }],
  dissolve: [
    { which: { 4: ['How are the ions moving around?', ['Each on its own', 'In NaCl pairs'], 0, 'Yes! Once salt dissolves, Na⁺ and Cl⁻ travel separately, each with its own water around it.', 'Look at the beaker again. Na⁺ and Cl⁻ are apart. Dissolved salt is separate ions, not NaCl pairs.'] },
      tell: ['How does water pull a salt crystal apart?', 'The slightly negative O ends of water surround Na⁺, and the slightly positive H ends surround Cl⁻. Together those pulls free the ions one at a time, and they stay apart.'] },
    { which: { 3: ['What is each nitrate doing in the water?', ['Splitting up', 'Staying whole'], 1, 'Yes! Its N–O bonds are covalent, so NO₃⁻ stays whole.', 'Look at the nitrates again. Each one is still whole. Water separates ions, but it does not break covalent bonds.'] },
      tell: ['Why does one Ca(NO₃)₂ make 3 particles and not 9?', 'It is made of 3 ions: one Ca²⁺ and two NO₃⁻. Water pulls the ions apart, but the atoms inside each nitrate share electrons, so they stay together.'] },
    { which: { 3: ['What is floating in the water?', ['Whole sugar molecules', 'C, H, and O atoms'], 0, 'Yes! Only the molecules came apart from each other.', 'Look at the beaker again. Each sugar is still whole. Dissolving did not break its covalent bonds.'] },
      tell: ['Salt water lights the bulb. Why doesn’t sugar water?', 'Salt comes apart into ions, and moving ions carry charge. Sugar leaves the crystal as whole molecules with no charge, so nothing carries the current.'] }],
  metal: [
    { which: { 0: ['Look at the solution. How do the ions travel?', ['Each on its own', 'In AgNO₃ pairs'], 0, 'Yes! The salt came apart when it dissolved. Water surrounds each ion and keeps them separate.', 'Look again. The ions are apart, each with water around it. AgNO₃ came apart when it dissolved.'] },
      tell: ['Copper and silver are both metals. So what made this reaction happen?', 'Electrons moved. Each copper atom gave 2 electrons, and each Ag⁺ took 1, so 2 silver atoms formed. It was not NO₃⁻ grabbing the copper: nitrate only watched.'] },
    { which: { 0: ['Look at the solution. How do the ions travel?', ['In CuSO₄ pairs', 'Each on its own'], 1, 'Yes! The salt came apart when it dissolved. Water surrounds each ion and keeps them separate.', 'Look again. The ions are apart, each with water around it. CuSO₄ came apart when it dissolved.'] },
      tell: ['Why does the blue color fade?', 'The blue comes from Cu²⁺. Each Cu²⁺ takes 2 electrons from zinc and turns into copper metal, so fewer Cu²⁺ are left in the solution. Zn²⁺ has no color.'] }],
  foil: [{ which: { 3: ['What could turn a fast alpha particle around?', ['An electron', 'Something tiny, heavy, and positive'], 1, 'Yes! That is just what Rutherford worked out. Tap Next to see it.', 'An electron is far too light. It is like a bowling ball hitting a marble. Tap Next to see what did it.'] }, cue: { 4: [[142, 92, 17], [274, 92, 17], [406, 92, 17], [142, 226, 17], [274, 226, 17], [406, 226, 17]] },
    tell: ['How do we know that atoms are mostly empty space?', 'Most alpha particles went straight through, so most of the atom has nothing in the way. A few bounced back, so the positive charge and nearly all the mass must sit in one tiny spot: the nucleus.'] }],
  boil: [
    { which: { 2: ['Which two things are equal?', ['The amounts of liquid and vapor', 'The two rates'], 1, 'Yes! Leaving and returning happen at the same rate.', 'Look at the jar. There is much more liquid than vapor. The two rates are what match.'] },
      tell: ['The pressure is steady at 24 mmHg. How can molecules still be leaving?', 'For every molecule that leaves the liquid, another one returns. The rates are equal, so the amount of vapor stays constant. That is dynamic equilibrium.'] },
    { which: { 0: ['Which is pushing harder?', ['The air', 'The vapor in the bubble'], 0, 'Yes! 760 mmHg beats 355 mmHg, so the bubble collapses.', 'Compare the bars. The air has 760 mmHg and the vapor has only 355, so the air wins and the bubble collapses.'] },
      tell: ['Why does water boil at a lower temperature in the mountains?', 'Water boils when its vapor pressure matches the air pressure. In the mountains the air pushes less, so the vapor pressure gets there at a lower temperature.'] }],
  kw: [
    { which: { 3: ['At any moment, which are there more of?', ['Ions', 'Whole H₂O molecules'], 1, 'Yes! By far. Only about 2 in every billion are ionized.', 'It is the other way around. Only about 2 water molecules in every billion are ionized at any moment.'] }, cue: { 0: [[287, 138, 15]] },
      tell: ['How can pure water make ions and still be neutral?', 'One water donates an H⁺ to another, so every H₃O⁺ comes with one OH⁻. The two are always equal in pure water, and equal means neutral.'] },
    { tell: ['You add acid. Why does [OH⁻] drop?', 'The extra H₃O⁺ meets OH⁻ and turns it into water. Kw stays at 1.0 × 10⁻¹⁴ at 25 °C, so when [H₃O⁺] goes up, [OH⁻] has to come down.'] }],
  balance: [
    { tell: ['What does “dynamic” mean in dynamic equilibrium?', 'It means nothing stops. N₂O₄ keeps splitting and NO₂ keeps joining, at the same rate. The rates are equal, so the amounts stay constant. They do not have to be equal.'] },
    { tell: ['Why did tub A never run dry?', 'The less water in A, the less the big beaker could pick up. The more water in B, the more the small one brought back. The two trips became equal, so the levels stopped changing.'] },
    { tell: ['Why do the lines meet on the rate graph but not on the amount graph?', 'At equilibrium the two rates are equal, so those lines meet. The amounts only have to stop changing, so those lines go flat at different heights.'] }],
  ray: [{ tell: ['How did Thomson know the electron is part of every atom?', 'The beam bent toward the positive plate, so its particles are negative. The particles were the same for every metal he tried, so the same electron must be in all atoms.'] }],
  drop: [{ which: { 2: ['Why does the drop hang still?', ['Gravity stopped', 'The two pulls cancel'], 1, 'Yes! The pull up and the pull down are the same size.', 'Gravity never stops. Look at the two arrows: the pull up is now as big as the pull down, so they cancel.'] },
    tell: ['Could a drop ever have a charge of 2.4 × 10⁻¹⁹ C?', 'No. That would be one and a half electrons. A drop can gain only whole electrons, so its charge is always a whole number times 1.6 × 10⁻¹⁹ C.'] }],
  lines: [{ tell: ['Why does hydrogen give off lines and not a rainbow?', 'Its electron can be only in certain levels, so only certain drops are possible. Each drop releases one exact amount of energy, and that is one exact color.'] }],
  neutron: [{ tell: ['Why was the neutron found so long after the electron and the proton?', 'It has no charge. Charged plates do not bend it, so the old tests missed it. Chadwick found it by what it hit: it knocked protons out of wax.'] }]
};
function rings(c, L, T) { L.forEach(function (q) { var k = T % 1.5 / 1.5, a = T > 4.5 || plain ? 0.9 : 0.55 + 0.45 * Math.cos(k * TAU), g = T > 4.5 || plain ? 0 : 3 * Math.sin(k * TAU); alpha(c, a, function () { c.beginPath(); c.arc(q[0], q[1], q[2] + g, 0, TAU); c.lineWidth = 3.5; c.strokeStyle = '#c2410c'; c.stroke(); }); }); }
Object.keys(HELP).forEach(function (k) { HELP[k].forEach(function (h, i) {
  var L = S[k].variants[i].steps, n, end = L[L.length - 1];
  for (n in h.which || {}) (function (s, w) { s.cap += ' ' + w[0]; s.ask = { a: w[1], ok: w[2], right: w[3], wrong: w[4] }; })(L[n], h.which[n]);
  for (n in h.cue || {}) (function (s, q) { var d = s.draw; s.secs = Math.max(s.secs, 3); s.draw = function (c, f, T) { d(c, f, T); rings(c, q, T === undefined ? 9 : T); }; })(L[n], h.cue[n]);
  var last = end.draw; // keep the plain draw: end.draw itself is wrapped for smooth playback below
  L.push({ cap: 'Explain it. ' + h.tell[0] + ' Say it out loud or write it down, then compare.', secs: end.secs, draw: function (c, f, T) { last(c, 1, end.secs + (T || 0)); }, ask: { a: ['Show a sample answer'], ok: 0, right: h.tell[1], wrong: '' } });
}); });

/* Smooth playback --------------------------------------------------------- */
/* The shared player calls draw(ctx, f). Here each step gets its own clock instead, so steps fade into each other, scenes with
   moving molecules (live) keep going until Pause, and draw gets a third value: T, seconds since the step began.
   window.ddManual = true turns all of that off and draws exactly the f asked for (contact sheets, tests, print stills). */
S.dissolve.live = S.metal.live = S.boil.live = S.balance.live = true;
var Q = new URLSearchParams(window.ddQuery || location.search), $ = function (i) { return document.getElementById(i); }, FADE = 0.4;
var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, plain = calm || Q.has('still'), cur = null, held = false, raf = 0, stamp = 0, painted = 0;
function paint() { // draws the current step on the canvas the player set up
  var c = cur.c, s = cur.st, w = c.canvas.width, T = Math.max(0, cur.t - FADE), g = c.createLinearGradient(0, 0, 0, cur.sc.h), a;
  g.addColorStop(0, '#fcfdfe'); g.addColorStop(1, '#eef4f9'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, cur.sc.w, cur.sc.h); s.pic(c, Math.min(1, T / s.len), T); painted = performance.now();
  if (cur.old && cur.t < FADE && cur.old.width === w) { a = 1 - ease(cur.t / FADE); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(cur.old, 0, 0); c.restore(); }
}
function tick(t) {
  cancelAnimationFrame(raf); var dt = stamp ? Math.min(0.05, (t - stamp) / 1000) : 0; stamp = t; if (held) { stamp = 0; return; }
  cur.t += dt; NOW += dt; paint(); if (cur.sc.live || cur.t < FADE + cur.st.len) raf = requestAnimationFrame(tick); else stamp = 0;
}
function fresh(c, sc, s, f) { // a new step, or Replay
  var old = null; if (cur && !plain) { old = document.createElement('canvas'); old.width = c.canvas.width; old.height = c.canvas.height; var k = c, m = c.getTransform(); if (old.width) { c = old.getContext('2d'); c.setTransform(m); cur.c = c; cur.old = null; cur.t = Math.max(cur.t, FADE); paint(); c = k; } }
  cur = { c: c, sc: sc, st: s, t: f < 1 ? (old ? 0 : FADE) : FADE + s.len, old: old }; hold(false);
  if (old && $('cap').animate) ['cap', 'ask', 'note'].forEach(function (i) { $(i).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' }); });
}
function hold(h) { held = h; var b = $('hold'); if (b) { b.textContent = h ? 'Play' : 'Pause'; b.setAttribute('aria-label', h ? 'Play the motion' : 'Pause the motion'); } if (!h && cur && !plain) { stamp = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } }
Object.keys(S).forEach(function (k) { S[k].variants.forEach(function (v) { v.steps.forEach(function (s) {
  s.len = s.secs; s.pic = s.draw;
  s.draw = function (c, f) {
    if (window.ddManual || Q.has('still')) { cur = cur || { t: 0 }; cur = { c: c, sc: S[k], st: s, t: FADE + f * s.len }; cancelAnimationFrame(raf); paint(); return; }
    if (!cur || cur.st !== s || (f === 0 && cur.t > 0.1 + (cur.old ? 0 : FADE))) fresh(c, S[k], s, f);
    paint();
  };
}); }); });
/* Room is kept for the longest step, so the drawing never moves and the buttons only move when feedback appears */
var here = S[Q.get('a')];
function script(el) { // Unicode superscripts and subscripts are tiny on a phone: use real ones in the captions and buttons
  var w = document.createTreeWalker(el, 4), n, L = []; while ((n = w.nextNode())) if (/[⁰¹²³⁴-⁹⁺⁻₀-₉]|\bKw\b/.test(n.nodeValue)) L.push(n);
  L.forEach(function (n) { var f = document.createDocumentFragment(); n.nodeValue.replace(/\bKw\b/g, 'Kʷ').split(/([⁰¹²³⁴-⁹⁺⁻]+|[₀-₉ʷ]+)/).forEach(function (t, i) { if (!t) return; if (i % 2 === 0) { f.appendChild(document.createTextNode(t)); return; } var up = UP.indexOf(t[0]) >= 0, e = document.createElement(up ? 'sup' : 'sub'); e.textContent = Array.from(t).map(function (ch) { return up ? '0123456789+−'[UP.indexOf(ch)] : '0123456789w'[DN.indexOf(ch)]; }).join(''); f.appendChild(e); }); n.parentNode.replaceChild(f, n); });
}
function reserve() {
  var p = $('panel'), m = p.cloneNode(true), full = 0, base = 0, q = function (i) { return m.querySelector('#' + i); }; p.style.height = ''; q('txt').style.minHeight = '';
  m.style.cssText = 'display:block;position:absolute;left:0;top:0;visibility:hidden;height:auto;width:' + Math.min(760, $('stage').clientWidth) + 'px'; m.setAttribute('aria-hidden', 'true'); p.parentNode.appendChild(m);
  here.variants.forEach(function (v) { v.steps.forEach(function (s, n) {
    q('cap').textContent = s.cap; q('note').textContent = n === v.steps.length - 1 ? here.note || '' : ''; q('ask').innerHTML = ''; if (s.ask) s.ask.a.forEach(function (a) { var b = document.createElement('button'); b.className = 'line'; b.textContent = a; q('ask').appendChild(b); });
    (s.ask ? ['', s.ask.right, s.ask.wrong] : ['']).forEach(function (t) { q('say').textContent = t; q('say').className = t ? 'ok' : ''; script(m); full = Math.max(full, m.offsetHeight); if (!t) base = Math.max(base, Math.ceil(q('txt').getBoundingClientRect().height)); });
  }); });
  m.remove(); p.style.height = full + 1 + 'px'; $('txt').style.minHeight = base + 'px';
}
if (here && !Q.has('still')) {
  document.body.classList.add('steps'); $('stage').style.maxHeight = 'calc(' + here.h / here.w * 100 + 'vw + 2px)'; reserve();
  if (window.MutationObserver) ['ttl', 'vars', 'cap', 'ask', 'note', 'say'].forEach(function (i) { new MutationObserver(function () { script($(i)); }).observe($(i), { childList: true }); }); window.addEventListener('resize', reserve);
  if (here.live && !calm) { $('hold').hidden = false; $('hold').onclick = function () { hold(!held); }; }
  if (window.MutationObserver && !calm) new MutationObserver(function () { var y = $('say'); if (y.textContent && y.animate) y.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' }); }).observe($('say'), { childList: true });
}

window.ddScenes = window.ddScenes || {}; for (var k in S) window.ddScenes[k] = S[k];
})();
