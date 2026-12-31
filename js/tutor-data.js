/* Problems for the guided tutorials (tutor.html, js/tutor.js). Each tutorial is a list of parts:
     warm   quick skill check: q [{q, a, rev}]            watch  a worked example, one step at a time
     fade   the first `from` steps are done, students do the rest       solo   random problems, answer only, steps on request
     look   look back
   A problem = {t: story, eq, steps: [...], check}. A step = {n: name, why, set: the setup after this step, and one of
     a: [[choice, feedback], ...]  (the first choice is right; the page shuffles them)
     num: {v, sf, u, dp, miss: [[value, message]]}}, plus q: the question, hint, and think: a "why" question for the worked example.
   Molar masses come from 5-figure atomic weights and match the book. */
(function () {
'use strict';
var CP = window.ChemParse;
function sub(s) { return String(s).replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>'); }
function fr(a, b) { return '<span class="fr"><span>' + a + '</span><span class="vh"> over </span><span>' + b + '</span></span>'; }
function ln() { return '<span class="ln">' + [].slice.call(arguments).map(function (x, i) { return '<span class="pc">' + (i ? '<span aria-hidden="true">×&nbsp;</span><span class="vh"> times </span>' : '') + '<span>' + x + '</span></span>'; }).join('') + '</span>'; }
function st(s) { return '<s>' + s + '</s>'; }
function f(x, n) { return CP.fmt(x, n || 3).replace(/10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/, function (m, e) { return '10<sup>' + e.replace(/./g, function (c) { return c === '⁻' ? '−' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c); }) + '</sup>'; }).replace(/^-/, '−'); }
function pick(L) { return L[Math.floor(Math.random() * L.length)]; }
function neg(s) { return String(s).replace(/^-/, '−'); }

/* ---- Stoichiometry: grams to grams ---- */
function mass(o) { // o: t, eq, g (string), A [formula, molar mass, coefficient], B the same, check
  var A = sub(o.A[0]), B = sub(o.B[0]), a = o.A[2], b = o.B[2], ma = o.A[1], mb = o.B[1], g = +o.g, v = g / ma * b / a * mb;
  var G = o.g + ' g ' + A, Gs = o.g + ' ' + st('g ' + A), f1 = fr('1 mol ' + A, ma + ' g ' + A), f1s = fr('1 ' + st('mol ' + A), ma + ' ' + st('g ' + A)), f1h = fr('1 mol ' + A, ma + ' ' + st('g ' + A)),
    f2 = fr(b + ' mol ' + B, a + ' mol ' + A), f2s = fr(b + ' ' + st('mol ' + B), a + ' ' + st('mol ' + A)), f2h = fr(b + ' mol ' + B, a + ' ' + st('mol ' + A)), f3 = fr(mb + ' g ' + B, '1 mol ' + B), f3s = fr(mb + ' g ' + B, '1 ' + st('mol ' + B));
  return { t: o.t, eq: sub2(o.eq), mm: A + ' ' + ma + ' g/mol, ' + B + ' ' + mb + ' g/mol', ask: 'How many grams of ' + B + '?', steps: [
    { n: 'Given and Desired', q: 'What are you given, and what do you want?', a: [
        ['Given: ' + G + '. Desired: g ' + B, 'Yes. Write the formula with every unit, not just “g.”'],
        ['Given: g ' + B + '. Desired: ' + G, 'That is backward. The measured number, ' + G + ', is the given.'],
        ['Given: ' + o.g + ' mol ' + A + '. Desired: g ' + B, 'Check the unit. The problem gives grams, not moles.']],
      why: 'The equation is already balanced. Start with the measured number and its unit: ' + G + '. You want grams of ' + B + '.', set: ln(G), hint: 'Look for the number that was measured. That is where the setup starts.' },
    { n: 'Grams to moles', q: 'Which factor turns grams of ' + A + ' into moles?', a: [
        [f1, 'Yes. Grams of ' + A + ' cancel, and moles are left.'],
        [fr(ma + ' g ' + A, '1 mol ' + A), 'That one is upside down. Grams must be on the bottom to cancel.'],
        [fr('1 mol ' + B, mb + ' g ' + B), 'That is the molar mass of ' + B + '. Your grams are grams of ' + A + '.']],
      why: 'Our goal is always the mole. Put grams of ' + A + ' on the bottom so they cancel.', set: ln(Gs, f1h), hint: 'Use the molar mass of ' + A + '. The unit you want to cancel goes on the bottom.',
      think: { q: 'Why does the molar mass go on the bottom here?', a: [['So grams of ' + A + ' cancel', 'Right! The unit you want to get rid of goes on the bottom.'], ['Because it is the bigger number', 'Size does not matter. The unit decides: grams must be on the bottom to cancel.']] } },
    { n: 'Mole ratio', q: 'Which mole ratio takes you from ' + A + ' to ' + B + '?', a: [
        [f2, 'Yes. Desired on top, given on the bottom, straight from the coefficients.'],
        [fr(a + ' mol ' + A, b + ' mol ' + B), 'That one is upside down. Moles of ' + A + ' must be on the bottom to cancel.'],
        [fr('1 mol ' + B, '1 mol ' + A), 'Check the balanced equation. The coefficients are ' + a + ' and ' + b + ', so it is not 1 to 1.']],
      why: 'This is the bridge from ' + A + ' to ' + B + '. The numbers are the coefficients: ' + a + ' ' + A + ' and ' + b + ' ' + B + '.', set: ln(Gs, f1s, f2h), hint: 'Read the coefficients in the balanced equation. Desired goes on top, given on the bottom.',
      think: { q: 'Where do the numbers ' + b + ' and ' + a + ' come from?', a: [['The coefficients in the balanced equation', 'Right! That is why balancing always comes first.'], ['The subscripts in the formulas', 'Not the subscripts. Those count atoms inside one formula. The mole ratio uses the coefficients.']] } },
    { n: 'Moles to grams', q: 'Which factor turns moles of ' + B + ' into grams?', a: [
        [f3, 'Yes. Moles of ' + B + ' cancel, and grams of ' + B + ' are left.'],
        [fr('1 mol ' + B, mb + ' g ' + B), 'That one is upside down. This time moles must cancel, so moles go on the bottom.'],
        b > 1 ? [fr((b * mb).toFixed(2) + ' g ' + B, '1 mol ' + B), 'The coefficient got in there. Molar mass is for 1 mole. The ' + b + ' is already in your mole ratio.'] : [fr(ma + ' g ' + A, '1 mol ' + A), 'That is the molar mass of ' + A + '. You need grams of ' + B + '.']],
      why: 'Multiply by the molar mass of ' + B + '. Never put a coefficient into a molar mass.', set: ln(Gs, f1s, f2s, f3s), hint: 'Use the molar mass of ' + B + ', for exactly 1 mole.' },
    { n: 'Calculate and round', q: 'Do the math. How many grams of ' + B + '?', num: { v: v, sf: o.sf || 3, u: 'g ' + B, miss: [[g / ma * a / b * mb, 'That is what you get with the mole ratio upside down. Put ' + b + ' on top and ' + a + ' on the bottom.'], [g / ma * mb, 'It looks like the mole ratio is missing. Multiply by ' + b + ' and divide by ' + a + '.'], [g * ma * b / a * mb, 'It looks like you multiplied by the first molar mass. Divide by ' + ma + ' instead.'], [g / ma * b / a, 'Those are moles of ' + B + '. One more factor: multiply by ' + mb + '.']] },
      why: 'Enter it all at once: ' + o.g + ' ÷ ' + ma + (b === 1 ? '' : ' × ' + b) + (a === 1 ? '' : ' ÷ ' + a) + ' × ' + mb + '. The given has 3 significant figures, so the answer does too.', set: ln(Gs, f1s, f2s, f3s) + '<span class="tx"><b>= ' + f(v, o.sf) + ' g ' + B + '</b></span>', hint: 'Multiply by every number on top and divide by every number on the bottom. Coefficients are exact, so they do not limit sig figs.' }],
    check: o.check };
}
function sub2(s) { return s.replace(/(^|[ (])(\d+) /g, '$1$2\u00a0').replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>'); }
var RX = [
  { eq: '2 KClO3(s) → 2 KCl(s) + 3 O2(g)', A: ['KClO3', 122.55, 2], B: ['O2', 31.998, 3], t: function (g) { return 'Heating potassium chlorate is a classic way to make oxygen. How many grams of O<sub>2</sub> form from <b>' + g + ' g</b> of KClO<sub>3</sub>?'; }, m: ['12.0', '18.5', '24.5', '30.6', '45.2'] },
  { eq: '2 Al(s) + 3 Cl2(g) → 2 AlCl3(s)', A: ['Cl2', '70.90', 3], B: ['AlCl3', 133.33, 2], t: function (g) { return 'Aluminum burns in chlorine gas. How many grams of AlCl<sub>3</sub> form from <b>' + g + ' g</b> of Cl<sub>2</sub> and plenty of aluminum?'; }, m: ['15.0', '22.4', '35.5', '48.0', '62.5'] },
  { eq: 'C2H5OH(l) + 3 O2(g) → 2 CO2(g) + 3 H2O(g)', A: ['C2H5OH', 46.069, 1], B: ['CO2', 44.009, 2], t: function (g) { return 'Ethanol is blended into gasoline. How many grams of CO<sub>2</sub> form when <b>' + g + ' g</b> of ethanol, C<sub>2</sub>H<sub>5</sub>OH, burns completely?'; }, m: ['12.5', '23.0', '36.4', '52.0', '78.9'] },
  { eq: 'N2(g) + 3 H2(g) → 2 NH3(g)', A: ['H2', 2.016, 3], B: ['NH3', 17.031, 2], t: function (g) { return 'Farms rely on ammonia for fertilizer. How many grams of NH<sub>3</sub> form from <b>' + g + ' g</b> of H<sub>2</sub> and plenty of nitrogen?'; }, m: ['4.25', '6.50', '8.75', '12.4', '15.2'] },
  { eq: 'Fe2O3(s) + 3 CO(g) → 2 Fe(s) + 3 CO2(g)', A: ['Fe2O3', 159.69, 1], B: ['Fe', 55.845, 2], t: function (g) { return 'A blast furnace turns iron ore into iron. How many grams of Fe form from <b>' + g + ' g</b> of Fe<sub>2</sub>O<sub>3</sub>?'; }, m: ['25.0', '48.5', '75.5', '128', '215'] }];
function soloMass(i) { var r = RX[i], g = pick(r.m); return mass({ t: r.t(g), eq: r.eq, g: g, A: r.A, B: r.B, check: 'Every unit cancels except grams of ' + sub(r.B[0]) + '.' }); }

/* ---- Molarity: make a solution ---- */
function make(o) { // o: t, s formula, mm, M, ml
  var S = sub(o.s), v = o.ml / 1000 * o.M * o.mm, V = o.ml + ' mL', Vs = o.ml + ' ' + st('mL');
  var L1 = fr('1 L', '1000 ' + st('mL')), L1s = fr('1 ' + st('L'), '1000 ' + st('mL')), F = fr(o.M + ' mol ' + S, '1 L'), Fh = fr(o.M + ' mol ' + S, '1 ' + st('L')), Fs = fr(o.M + ' ' + st('mol ' + S), '1 ' + st('L')), W = fr(o.mm + ' g ' + S, '1 mol ' + S), Ws = fr(o.mm + ' g ' + S, '1 ' + st('mol ' + S));
  return { t: o.t, mm: S + ' ' + o.mm + ' g/mol', ask: 'How many grams of ' + S + '?', steps: [
    { n: 'Given and Desired', q: 'Which quantity should the setup start with?', a: [
        [V + ' of solution', 'Yes. It stands by itself, with one unit. Molarity is a fraction, so save it for a factor.'],
        [o.M + ' M ' + S, 'Molarity is a fraction, mol over L, and it could be flipped either way. Start with the number that stands by itself.'],
        [o.mm + ' g/mol', 'That is a conversion factor. Start with the measured amount of solution.']],
      why: 'Given: ' + V + ' of solution. Desired: grams of ' + S + '. Molarity, ' + o.M + ' M, means ' + o.M + ' mol per 1 L, so it is a conversion factor.', set: ln(V), hint: 'One of these numbers has a single unit. The others are fractions.' },
    { n: 'Milliliters to liters', q: 'Molarity works in liters. Which factor gets you there?', a: [
        [fr('1 L', '1000 mL'), 'Yes. Milliliters cancel, and liters are left.'],
        [fr('1000 mL', '1 L'), 'That one is upside down. Milliliters must be on the bottom to cancel.'],
        [fr('1 L', '100 mL'), 'Check the prefix. Milli means one thousandth, so 1000 mL = 1 L.']],
      why: 'Molarity is moles per liter, so the volume has to be in liters.', set: ln(Vs, L1), hint: '1000 mL = 1 L. Put mL on the bottom.',
      think: { q: 'Why change to liters first?', a: [['Molarity means moles per liter', 'Right! The L on the bottom of the molarity needs an L to cancel.'], ['Liters give a more exact answer', 'It is about units, not exactness. Molarity is moles per liter, so liters have to cancel.']] } },
    { n: 'Liters to moles', q: 'Which factor turns liters of solution into moles of ' + S + '?', a: [
        [F, 'Yes. Molarity is a conversion factor between liters and moles.'],
        [fr('1 L', o.M + ' mol ' + S), 'That one is upside down. Liters must be on the bottom to cancel.'],
        [fr(o.M + ' g ' + S, '1 L'), 'Close, but M means moles per liter, not grams per liter.']],
      why: 'Write the molarity as a fraction: ' + o.M + ' mol over 1 L. Liters cancel.', set: ln(Vs, L1s, Fh), hint: 'M means mol/L. Write ' + o.M + ' M as a fraction with liters on the bottom.',
      think: { q: 'What does ' + o.M + ' M mean?', a: [[o.M + ' mol in every liter of solution', 'Right! That is why it can be a conversion factor.'], [o.M + ' g in every liter of water', 'Not grams, and not water. It means moles of solute in each liter of solution.']] } },
    { n: 'Moles to grams', q: 'Which factor turns moles into grams?', a: [
        [W, 'Yes. Moles cancel, and grams are left.'],
        [fr('1 mol ' + S, o.mm + ' g ' + S), 'That one is upside down. Moles must be on the bottom to cancel.'],
        [fr('1000 g ' + S, '1 mol ' + S), 'That is not the molar mass. One mole of ' + S + ' has a mass of ' + o.mm + ' g.']],
      why: 'You cannot weigh moles, so use the molar mass of ' + S + '.', set: ln(Vs, L1s, Fs, Ws), hint: 'Use the molar mass, with moles on the bottom.' },
    { n: 'Calculate and round', q: 'Do the math. How many grams of ' + S + '?', num: { v: v, sf: 3, u: 'g ' + S, miss: [[v * 1000, 'You are off by 1000. Change milliliters to liters: divide by 1000.'], [o.ml / 1000 * o.M, 'Those are moles. One more factor: multiply by ' + o.mm + '.'], [o.ml / 1000 / o.M * o.mm, 'It looks like you divided by the molarity. Liters × molarity = moles.'], [o.ml / 1000 * o.M / o.mm, 'It looks like you divided by the molar mass. Going from moles to grams, you multiply.']] },
      why: 'Enter it all at once: ' + o.ml + ' ÷ 1000 × ' + o.M + ' × ' + o.mm + '. The molarity has 3 significant figures, so the answer does too.', set: ln(Vs, L1s, Fs, Ws) + '<span class="tx"><b>= ' + f(v) + ' g ' + S + '</b></span>', hint: 'Divide by 1000, then multiply by the molarity and the molar mass. The 1000 is exact.' }],
    check: o.check || 'To make it, dissolve ' + f(v) + ' g of ' + S + ' in part of the water, then add water up to the ' + o.ml + ' mL line.' };
}
/* ---- Dilution ---- */
function dil(o) { // o: t, s, M1, M2, V2
  var S = sub(o.s), v = o.M2 * o.V2 / o.M1, eq = 'M<sub>1</sub>V<sub>1</sub> = M<sub>2</sub>V<sub>2</sub>', lab = 'M<sub>1</sub> = ' + o.M1 + ' M, V<sub>1</sub> = ?<br>M<sub>2</sub> = ' + o.M2 + ' M, V<sub>2</sub> = ' + o.V2 + ' mL';
  var re = 'V<sub>1</sub> = ', X = fr('(' + o.M2 + ' ' + st('M') + ')(' + o.V2 + ' mL)', o.M1 + ' ' + st('M'));
  return { t: o.t, ask: 'How many mL of the stock?', steps: [
    { n: 'Label the givens', q: 'Which list is right?', a: [
        [lab, 'Yes. Side 1 is the stock. Side 2 is the solution you want.'],
        ['M<sub>1</sub> = ' + o.M2 + ' M, V<sub>1</sub> = ?<br>M<sub>2</sub> = ' + o.M1 + ' M, V<sub>2</sub> = ' + o.V2 + ' mL', 'The two molarities are switched. The stock is the concentrated one, so it is side 1.'],
        ['M<sub>1</sub> = ' + o.M1 + ' M, V<sub>1</sub> = ' + o.V2 + ' mL<br>M<sub>2</sub> = ' + o.M2 + ' M, V<sub>2</sub> = ?', 'The ' + o.V2 + ' mL is the final volume, so it is V<sub>2</sub>. You do not know V<sub>1</sub> yet.']],
      why: 'The stock is the most concentrated solution, so it is side 1. The ' + o.V2 + ' mL is the final volume, so it goes on side 2.', set: '<span class="tx">' + lab + '</span>', hint: 'Side 1 is the stock bottle. Side 2 is what you want at the end.',
      think: { q: 'How do you know which solution is side 1?', a: [['It is the more concentrated one', 'Right! Adding water only takes the concentration down, so the stock is always side 1.'], ['It comes first in the problem', 'Order does not matter. The stock is side 1 because it is the more concentrated solution.']] } },
    { n: 'Rearrange', q: 'Solve ' + eq + ' for V<sub>1</sub>.', a: [
        [re + fr('M<sub>2</sub>V<sub>2</sub>', 'M<sub>1</sub>'), 'Yes. Divide both sides by M<sub>1</sub>.'],
        [re + fr('M<sub>1</sub>', 'M<sub>2</sub>V<sub>2</sub>'), 'That one is upside down. Divide both sides by M<sub>1</sub>, so M<sub>1</sub> goes on the bottom.'],
        [re + 'M<sub>1</sub>M<sub>2</sub>V<sub>2</sub>', 'To get V<sub>1</sub> by itself, divide by M<sub>1</sub>. Do not multiply.']],
      why: 'The moles of solute stay the same, so ' + eq + '. Divide both sides by M<sub>1</sub>.', set: '<span class="tx">' + lab + '</span><span class="tx">' + re + fr('M<sub>2</sub>V<sub>2</sub>', 'M<sub>1</sub>') + '</span>', hint: 'M<sub>1</sub> is multiplying V<sub>1</sub>. Do the opposite to both sides.',
      think: { q: 'What stays the same when you add water?', a: [['The moles of solute', 'Right! M × V is moles, and that is why the two sides are equal.'], ['The concentration', 'The concentration goes down. The moles of solute stay the same.']] } },
    { n: 'Calculate and round', q: 'How many mL of the stock do you need?', num: { v: v, sf: 3, u: 'mL', miss: [[o.M1 * o.V2 / o.M2, 'That is more than the final volume, so the molarities are switched. Divide by ' + o.M1 + '.'], [v / 1000, 'That is in liters. V<sub>2</sub> is in mL, so V<sub>1</sub> comes out in mL too.']] },
      why: 'M cancels, and mL is left. Both molarities have 3 significant figures, so the answer does too.', set: '<span class="tx">' + lab + '</span><span class="tx">' + re + X + ' = <b>' + f(v) + ' mL</b></span>', hint: 'Multiply ' + o.M2 + ' by ' + o.V2 + ', then divide by ' + o.M1 + '.' },
    { n: 'Finish the solution', q: 'You measured the stock. What next?', a: [
        ['Add water until the total is ' + o.V2 + ' mL', 'Yes. V<sub>2</sub> is the final volume of the whole solution.'],
        ['Add ' + o.V2 + ' mL of water', 'That makes too much. V<sub>2</sub> is the total volume, and the stock is already part of it.']],
      why: 'Put ' + f(v) + ' mL of stock in the flask, then add water up to the ' + o.V2 + ' mL line.', set: '<span class="tx">' + re + X + ' = <b>' + f(v) + ' mL</b></span><span class="tx">Then add water to ' + o.V2 + ' mL total.</span>', hint: 'V<sub>2</sub> is the volume of everything in the flask at the end.' }],
    check: 'You need only ' + f(v) + ' mL because the stock is ' + (function (r) { var w = Math.round(r); return Math.abs(r - w) < 0.001 ? w : 'about ' + (r < 10 ? r.toFixed(1) : w); })(o.M1 / o.M2) + ' times as concentrated as the solution you want.' };
}
var MK = [['NaCl', 58.44], ['KCl', 74.55], ['NaHCO3', 84.006], ['CaCl2', 110.98], ['MgSO4', 120.36], ['C6H12O6', 180.156]], USE = { NaCl: 'sodium chloride', KCl: 'potassium chloride', NaHCO3: 'sodium bicarbonate', CaCl2: 'calcium chloride', MgSO4: 'magnesium sulfate', C6H12O6: 'glucose' };
function soloMake() { var s = pick(MK), M = pick(['0.125', '0.150', '0.225', '0.350', '0.475']), ml = pick(['100.0', '250.0', '500.0', '750.0']); return make({ t: 'A lab tech needs <b>' + ml + ' mL</b> of <b>' + M + ' M</b> ' + USE[s[0]] + ', ' + sub(s[0]) + '. How many grams of ' + sub(s[0]) + ' should they weigh out?', s: s[0], mm: s[1], M: M, ml: ml }); }
function soloDil() { var s = pick(MK), k = pick([['3.00', '0.150'], ['2.50', '0.200'], ['1.50', '0.125'], ['4.00', '0.250'], ['5.00', '0.350']]), V = pick(['100.0', '250.0', '500.0']); return dil({ t: 'The stock bottle is <b>' + k[0] + ' M</b> ' + sub(s[0]) + '. You need <b>' + V + ' mL</b> of <b>' + k[1] + ' M</b> ' + sub(s[0]) + '. How many mL of the stock should you use?', s: s[0], M1: k[0], M2: k[1], V2: V }); }

/* ---- Heat: q = mcΔT ---- */
function warm(o) { // o: t, m, c, what, ti, tf (strings)
  var dp = Math.max((o.ti.split('.')[1] || '').length, (o.tf.split('.')[1] || '').length), d = +(o.tf - o.ti).toFixed(dp), D = neg(d.toFixed(dp)), ds = CP.sfCount(d.toFixed(dp)), sf = Math.min(3, ds, CP.sfCount(o.m)), q = o.m * o.c * d, up = d > 0, U = 'J/(g·°C)';
  var kn = 'm = ' + o.m + ' g, c = ' + o.c + ' ' + U + '<br>T<sub>i</sub> = ' + o.ti + ' °C, T<sub>f</sub> = ' + o.tf + ' °C, q = ?', L1 = '<span class="tx">' + kn + '</span>', L2 = '<span class="tx">ΔT = ' + o.tf + ' − ' + o.ti + ' = ' + D + ' °C</span>', E = 'q = m × c × ΔT';
  function plug(m, c, t) { return 'q = (' + m + ' g)(' + c + ')(' + t + ' °C)'; }
  return { t: o.t, mm: 'c for ' + o.what + ' = ' + o.c + ' ' + U, ask: 'What is q, in joules?', steps: [
    { n: 'Known and Unknown', q: 'Which list matches the problem?', a: [
        [kn, 'Yes. T<sub>i</sub> is where it starts, and T<sub>f</sub> is where it ends.'],
        ['m = ' + o.m + ' g, c = ' + o.c + ' ' + U + '<br>T<sub>i</sub> = ' + o.tf + ' °C, T<sub>f</sub> = ' + o.ti + ' °C, q = ?', 'The temperatures are switched. It starts at ' + o.ti + ' °C, so that is T<sub>i</sub>.'],
        ['q = ' + o.m + ' J, c = ' + o.c + ' ' + U + '<br>T<sub>i</sub> = ' + o.ti + ' °C, T<sub>f</sub> = ' + o.tf + ' °C, m = ?', 'Check the unit on ' + o.m + '. It is in grams, so it is the mass. The unknown is q.']],
      why: 'List every number with its unit. The unknown is q, the heat.', set: L1, hint: 'Use the units: g is a mass, °C is a temperature.' },
    { n: 'Find ΔT', q: 'What is ΔT?', num: { v: d, sf: ds, u: '°C', dp: dp, miss: [[-d, 'Right size, wrong sign. ΔT is final minus initial: ' + o.tf + ' − ' + o.ti + '.'], [+o.tf + +o.ti, 'Subtract, do not add. ΔT is final minus initial.']] },
      why: 'ΔT is always final minus initial: ' + o.tf + ' − ' + o.ti + ' = ' + D + ' °C. ' + (up ? 'It warmed up, so ΔT is positive.' : 'It cooled down, so ΔT is negative. Keep the sign.'), set: L1 + L2, hint: 'ΔT = T<sub>f</sub> − T<sub>i</sub>. Keep the negative sign if there is one.',
      think: { q: 'What does the sign of ΔT tell you?', a: [[up ? 'Positive means it warmed up' : 'Negative means it cooled down', 'Right! And q gets the same sign.'], ['Nothing, you can drop it', 'Keep it! The sign tells you if heat went in (+) or came out (−).']] } },
    { n: 'Pick the equation', q: 'The temperature is changing. Which equation fits?', a: [
        [E, 'Yes. Think “MCAT”: m, c, and ΔT.'],
        ['q = n × ΔH', 'That one is for melting, boiling, and other phase changes, when the temperature stays the same.'],
        ['q = m × c × T<sub>f</sub>', 'Close. It uses the change in temperature, ΔT, not just the final temperature.']],
      why: 'Nothing melts or boils here. The temperature changes, so use ' + E + '.', set: L1 + L2 + '<span class="tx">' + E + '</span>', hint: 'Is anything melting or boiling? If not, there is a ΔT.' },
    { n: 'Substitute', q: 'Which one has the right numbers in it?', a: [
        [plug(o.m, o.c, D), 'Yes. Grams and °C cancel, and joules are left.'],
        [plug(o.m, o.c, o.tf), 'That uses the final temperature. Use the change, ΔT = ' + D + ' °C.'],
        ['q = (' + o.m + ' g)(' + D + ' °C)', 'The specific heat, c, is missing. Without it the units do not come out in joules.']],
      why: 'Put in m, c, and ΔT. Grams and °C cancel, so the answer is in joules.', set: L1 + L2 + '<span class="tx">' + plug(o.m, o.c, D) + '</span>', hint: 'You need all three: m, c, and ΔT.' },
    { n: 'Calculate and round', q: 'What is q, in joules?', num: { v: q, sf: sf, u: 'J', miss: [[-q, 'Right size, wrong sign. ΔT is ' + (up ? 'positive' : 'negative') + ', so q is too.'], [o.m * o.c * o.tf, 'That uses the final temperature. Multiply by ΔT, ' + D + ' °C.'], [q / 1000, 'That is in kilojoules. This question asks for joules.'], [o.m * d, 'The specific heat is missing. Multiply by ' + o.c + ' too.']] },
      why: o.m + ' × ' + o.c + ' × ' + D + '. Round to ' + sf + ' significant figures. ' + (up ? 'q is positive, so heat was absorbed.' : 'q is negative, so heat was released.'), set: L1 + L2 + '<span class="tx">' + plug(o.m, o.c, D) + '</span><span class="tx"><b>q = ' + f(q, sf) + ' J</b></span>', hint: 'Multiply all three numbers. If ΔT is negative, q is negative.' }],
    check: up ? 'It got warmer, so it absorbed heat and q is positive (endothermic).' : 'It got cooler, so it released heat and q is negative (exothermic).' };
}
/* ---- Heat: q = nΔH ---- */
var PH = { melt: ['melts', 'ΔH<sub>fus</sub>', 6.02, 1, 'Melting', 'absorbs'], freeze: ['freezes', 'ΔH<sub>fus</sub>', 6.02, -1, 'Freezing', 'releases'], boil: ['boils', 'ΔH<sub>vap</sub>', 40.7, 1, 'Boiling', 'absorbs'], condense: ['condenses', 'ΔH<sub>vap</sub>', 40.7, -1, 'Condensing', 'releases'] };
function phase(o) { // o: t, g, k
  var p = PH[o.k], up = p[3] > 0, H = (up ? '' : '−') + p[2], oth = p[2] === 6.02 ? 40.7 : 6.02, on = p[2] === 6.02 ? 'boiling and condensing' : 'melting and freezing', v = o.g / 18.015 * p[2] * p[3], W = 'H<sub>2</sub>O', Gs = o.g + ' ' + st('g'), N = fr('1 mol', '18.015 ' + st('g')), Ns = fr('1 ' + st('mol'), '18.015 ' + st('g')), HF = fr(H + ' kJ', '1 ' + st('mol')), EQ = '<span class="tx">q = n × ' + p[1] + '</span>';
  return { t: o.t, mm: W + ' 18.015 g/mol, ΔH<sub>fus</sub> = 6.02 kJ/mol, ΔH<sub>vap</sub> = 40.7 kJ/mol', ask: 'What is q, in kilojoules?', steps: [
    { n: 'Pick the equation', q: 'The water ' + p[0] + '. Which equation fits?', a: [
        ['q = n × ' + p[1], 'Yes. During a phase change, use moles times ΔH.'],
        ['q = m × c × ΔT', 'During a phase change the temperature stays the same, so ΔT is zero. Use q = n × ΔH.'],
        ['q = n × ' + (p[2] === 6.02 ? 'ΔH<sub>vap</sub>' : 'ΔH<sub>fus</sub>'), 'Right kind of equation, wrong ΔH. That one is for ' + on + '.']],
      why: p[4] + ' is a phase change. The temperature stays the same, so there is no ΔT. Use q = n × ' + p[1] + '.', set: EQ, hint: 'Fusion is melting or freezing. Vaporization is boiling or condensing.',
      think: { q: 'Why can’t you use q = m × c × ΔT here?', a: [['The temperature does not change', 'Right! During a phase change ΔT is zero, but heat is still moving.'], ['The mass is unknown', 'You know the mass. The problem is ΔT: it is zero during a phase change.']] } },
    { n: 'Grams to moles', q: 'ΔH is in kJ per mole. Which factor gets you to moles?', a: [
        [fr('1 mol', '18.015 g'), 'Yes. Grams cancel, and moles are left.'],
        [fr('18.015 g', '1 mol'), 'That one is upside down. Grams must be on the bottom to cancel.'],
        ['No factor. Use grams', 'ΔH is in kJ per mole here, so grams would not cancel.']],
      why: 'Our goal is always the mole. ΔH is per mole, so change grams to moles first.', set: EQ + ln(Gs, N), hint: 'Use the molar mass of water, with grams on the bottom.' },
    { n: 'Moles to kilojoules', q: 'Which factor comes next?', a: [
        [fr(H + ' kJ', '1 mol'), 'Yes. ' + p[4] + ' ' + p[5] + ' heat, so the sign is ' + (up ? 'positive.' : 'negative.')],
        [fr((up ? '−' : '') + p[2] + ' kJ', '1 mol'), 'Check the sign. ' + p[4] + ' ' + p[5] + ' heat, so ΔH is ' + (up ? 'positive.' : 'negative.')],
        [fr((up ? '' : '−') + oth + ' kJ', '1 mol'), 'That number is for ' + on + '.']],
      why: p[4] + ' ' + p[5] + ' heat, so use ' + H + ' kJ for each mole.', set: EQ + ln(Gs, Ns, HF), hint: 'Melting and boiling absorb heat (+). Freezing and condensing release heat (−).' },
    { n: 'Calculate and round', q: 'What is q, in kilojoules?', num: { v: v, sf: 3, u: 'kJ', miss: [[-v, 'Right size, wrong sign. ' + p[4] + ' ' + p[5] + ' heat, so q is ' + (up ? 'positive.' : 'negative.')], [o.g * p[2] * p[3], 'Those are grams times ΔH. Divide by 18.015 first to get moles.'], [o.g / 18.015 * oth * p[3], 'That is the ΔH for ' + on + '. Use ' + p[2] + ' kJ/mol.'], [v * 1000, 'That is in joules. ΔH is in kJ, so the answer comes out in kJ.']] },
      why: o.g + ' ÷ 18.015 × ' + (up ? H : '(' + H + ')') + '. ' + (up ? 'q is positive, so heat was absorbed.' : 'q is negative, so heat was released.'), set: EQ + ln(Gs, Ns, HF) + '<span class="tx"><b>q = ' + f(v) + ' kJ</b></span>', hint: 'Divide by 18.015, then multiply by ΔH. Keep the sign.' }],
    check: 'The temperature stayed the same the whole time. ' + (up ? 'The heat went into overcoming attractions between water molecules.' : 'The heat came out as water molecules formed stronger attractions to each other.') };
}
var CS = [['copper', '0.385', 'A copper pipe'], ['iron', '0.449', 'An iron pan'], ['aluminum', '0.903', 'An aluminum tray'], ['water', '4.184', 'A cup of water']];
function soloWarm(cool) { return function () { var s = pick(CS), m = pick(['55.0', '85.0', '125', '162', '215']), T = pick([['21.0', '48.5'], ['22.5', '61.0'], ['19.5', '74.0'], ['24.0', '36.5'], ['20.5', '83.0']]), a = cool ? T[1] : T[0], b = cool ? T[0] : T[1]; return warm({ t: s[2] + ' with a mass of <b>' + m + ' g</b> ' + (cool ? 'cools' : 'warms') + ' from <b>' + a + ' °C</b> to <b>' + b + ' °C</b>. What is q, in joules?', m: m, c: s[1], what: s[0], ti: a, tf: b }); }; }
function soloPhase() { var k = pick(['melt', 'freeze', 'boil', 'condense']), g = pick(['12.5', '18.4', '27.0', '36.5', '45.0', '64.8']), T = { melt: 'Ice melts at 0 °C', freeze: 'Water freezes at 0 °C', boil: 'Water boils away at 100 °C', condense: 'Steam condenses at 100 °C' }[k]; return phase({ t: T + '. What is q, in kilojoules, for <b>' + g + ' g</b>?', g: g, k: k }); }

window.ddTutor = {
  stoich: { title: 'Guided Problems: Grams to Grams', foot: 'Stoichiometry, step by step', parts: [
    { k: 'warm', name: 'Warm-up', lead: 'Three quick skills you will use. If one is rusty, a short review opens.', q: [
      { q: 'What is the molar mass of CO<sub>2</sub>? (C 12.011, O 15.999)', a: [['44.009 g/mol', 'Yes. One C and two O: 12.011 + 2(15.999).'], ['28.010 g/mol', 'That counts only one O. The subscript 2 means two oxygens.'], ['60.020 g/mol', 'The 2 belongs to O only, not to C.']], rev: 'Add the atomic masses. A subscript counts only the atom right before it: 12.011 + 2(15.999) = 44.009 g/mol.' },
      { q: 'You have 88.0 g of CO<sub>2</sub>. How do you get moles?', a: [['Divide by the molar mass', 'Yes. Grams cancel, and moles are left.'], ['Multiply by the molar mass', 'That would give g²/mol. Grams have to cancel, so divide.']], rev: '88.0 g × ' + fr('1 mol', '44.009 g') + ' = 2.00 mol. Grams go on the bottom so they cancel.' },
      { q: 'In 2 H<sub>2</sub> + O<sub>2</sub> → 2 H<sub>2</sub>O, how many moles of O<sub>2</sub> react with 4 mol H<sub>2</sub>?', a: [['2 mol', 'Yes. The ratio is 1 mol O<sub>2</sub> for every 2 mol H<sub>2</sub>.'], ['4 mol', 'The coefficients are 2 and 1, not 1 and 1.'], ['8 mol', 'The ratio is upside down. You need half as much O<sub>2</sub>, not twice as much.']], rev: 'Coefficients are mole ratios: 4 mol H<sub>2</sub> × ' + fr('1 mol O<sub>2</sub>', '2 mol H<sub>2</sub>') + ' = 2 mol O<sub>2</sub>.' }] },
    { k: 'watch', name: 'Watch one', lead: 'Read each step, then tap Next step.', p: function () { return mass({ t: 'Hydrogen peroxide fizzes on a cut because it breaks down into water and oxygen. How many grams of O<sub>2</sub> form from <b>12.5 g</b> of H<sub>2</sub>O<sub>2</sub>?', eq: '2 H2O2(aq) → 2 H2O(l) + O2(g)', g: '12.5', A: ['H2O2', 34.014, 2], B: ['O2', 31.998, 1], check: 'The oxygen is part of the peroxide, so it must weigh less than 12.5 g. It does.' }); } },
    { k: 'fade', name: 'Finish the last steps', from: 3, lead: 'The first three steps are done. You finish it.', p: function () { return mass({ t: 'Some antacids are magnesium hydroxide. How many grams of HCl can <b>1.20 g</b> of Mg(OH)<sub>2</sub> neutralize?', eq: 'Mg(OH)2(s) + 2 HCl(aq) → MgCl2(aq) + 2 H2O(l)', g: '1.20', A: ['Mg(OH)2', 58.319, 1], B: ['HCl', 36.46, 2], check: 'Each Mg(OH)<sub>2</sub> neutralizes 2 HCl, so a small tablet handles a bit more than its own mass of HCl.' }); } },
    { k: 'fade', name: 'Do more of it', from: 1, lead: 'Only the first step is done this time.', p: function () { return mass({ t: 'Lithium hydroxide keeps the air on a spacecraft safe by removing CO<sub>2</sub>. How many grams of CO<sub>2</sub> can <b>50.0 g</b> of LiOH remove?', eq: '2 LiOH(s) + CO2(g) → Li2CO3(s) + H2O(g)', g: '50.0', A: ['LiOH', 23.95, 2], B: ['CO2', 44.009, 1], check: 'It takes 2 LiOH for each CO<sub>2</sub>, and CO<sub>2</sub> is almost twice as heavy, so the masses come out close.' }); } },
    { k: 'fade', name: 'Every step', from: 0, lead: 'You do every step. Hints are there if you need them.', p: function () { return mass({ t: 'Iron rusts in damp air. How many grams of Fe<sub>2</sub>O<sub>3</sub> form when <b>25.0 g</b> of Fe rusts completely?', eq: '4 Fe(s) + 3 O2(g) → 2 Fe2O3(s)', g: '25.0', A: ['Fe', 55.845, 4], B: ['Fe2O3', 159.69, 2], check: 'Rust is iron plus oxygen, so it weighs more than the 25.0 g of iron you started with.' }); } },
    { k: 'solo', name: 'On your own', lead: 'Set it up on paper first. Get three right without opening the steps.', pool: [0, 1, 2, 3, 4].map(function (i) { return function () { return soloMass(i); }; }) },
    { k: 'look', name: 'Look back', tell: 'In your own words, how do you get from grams of one substance to grams of another?', sample: 'Change grams of the given to moles with its molar mass. Use the coefficients to go from moles of the given to moles of the desired. Then use the other molar mass to get grams. Moles are the bridge, because coefficients count moles, not grams.', fix: { 'Given and Desired': [2, 'Look for the measured number with its unit. That is always the start.'], 'Grams to moles': [3, 'The unit you want to cancel goes on the bottom.'], 'Mole ratio': [4, 'Desired on top, given on the bottom, with numbers from the coefficients.'], 'Moles to grams': [3, 'Molar mass is for 1 mole. The coefficient stays in the mole ratio.'], 'Calculate and round': [5, 'Multiply by the tops and divide by the bottoms, all in one entry. The measured number sets the sig figs.'] }, more: ['Stoichiometry Quest', 'https://itsdrdan.github.io/stoichiometry/'] }] },
  molarity: { title: 'Guided Problems: Making Solutions', foot: 'Molarity and dilution, step by step. Practice numbers only, not medical directions', parts: [
    { k: 'warm', name: 'Warm-up', lead: 'Three quick skills you will use. If one is rusty, a short review opens.', q: [
      { q: 'What does 0.250 M mean?', a: [['0.250 mol of solute in 1 L of solution', 'Yes. M is moles per liter of solution.'], ['0.250 g of solute in 1 L of solution', 'M counts moles, not grams.'], ['0.250 mol of solute in 1 L of water', 'Close. It is per liter of solution, which includes the solute.']], rev: 'Molarity = moles of solute ÷ liters of solution. So 0.250 M = ' + fr('0.250 mol', '1 L') + '.' },
      { q: 'How many liters is 250.0 mL?', a: [['0.2500 L', 'Yes. Divide by 1000.'], ['2.500 L', 'That divides by 100. There are 1000 mL in 1 L.'], ['250,000 L', 'That multiplies by 1000. A liter is bigger than a milliliter, so the number gets smaller.']], rev: '250.0 mL × ' + fr('1 L', '1000 mL') + ' = 0.2500 L.' },
      { q: 'You add water to juice. What happens?', a: [['Lower concentration, same amount of sugar', 'Yes. The same sugar is spread through more water.'], ['Lower concentration, less sugar', 'The sugar is still all there. It is just more spread out.'], ['Same concentration, more sugar', 'Water has no sugar in it. The same sugar is spread through more volume.']], rev: 'As the volume goes up, the concentration goes down. The moles of solute do not change.' }] },
    { k: 'watch', name: 'Watch one', lead: 'Read each step, then tap Next step.', p: function () { return make({ t: 'Normal saline is 0.154 M NaCl. How many grams of NaCl do you need to make <b>250.0 mL</b> of <b>0.154 M</b> NaCl?', s: 'NaCl', mm: 58.44, M: '0.154', ml: '250.0' }); } },
    { k: 'fade', name: 'Finish the last steps', from: 3, lead: 'The first three steps are done. You finish it.', p: function () { return make({ t: 'How many grams of KCl do you need to make <b>100.0 mL</b> of <b>0.300 M</b> KCl?', s: 'KCl', mm: 74.55, M: '0.300', ml: '100.0' }); } },
    { k: 'fade', name: 'Every step', from: 0, lead: 'You do every step. Hints are there if you need them.', p: function () { return make({ t: 'Baking soda is sodium bicarbonate, NaHCO<sub>3</sub>. How many grams do you need to make <b>500.0 mL</b> of <b>0.125 M</b> NaHCO<sub>3</sub>?', s: 'NaHCO3', mm: 84.006, M: '0.125', ml: '500.0' }); } },
    { k: 'watch', name: 'Watch a dilution', lead: 'New kind of problem: start with a strong solution and add water.', p: function () { return dil({ t: 'The stock bottle is <b>2.00 M</b> NaCl. You need <b>500.0 mL</b> of <b>0.154 M</b> NaCl. How many mL of the stock should you use?', s: 'NaCl', M1: '2.00', M2: '0.154', V2: '500.0' }); } },
    { k: 'fade', name: 'Finish a dilution', from: 1, lead: 'The givens are labeled. You finish it.', p: function () { return dil({ t: 'The stock bottle is <b>1.50 M</b> glucose. You need <b>250.0 mL</b> of <b>0.300 M</b> glucose. How many mL of the stock should you use?', s: 'glucose', M1: '1.50', M2: '0.300', V2: '250.0' }); } },
    { k: 'solo', name: 'On your own', lead: 'Decide first: weighing out a solid, or diluting a stock? Get three right without opening the steps.', pool: [soloMake, soloDil] },
    { k: 'look', name: 'Look back', tell: 'In your own words, how can you tell a “weigh it out” problem from a dilution problem?', sample: 'If I start with a solid, I go from volume to moles to grams, using molarity and molar mass. If I start with a stock solution that is stronger than I want, I use M₁V₁ = M₂V₂, because adding water does not change the moles.', fix: { 'Given and Desired': [2, 'Start with the volume. Molarity is a fraction, so it comes in as a factor.'], 'Milliliters to liters': [3, 'Molarity is per liter, so change mL to L first.'], 'Liters to moles': [4, 'Write 0.154 M as 0.154 mol over 1 L.'], 'Moles to grams': [3, 'Multiply by the molar mass, with moles on the bottom.'], 'Label the givens': [5, 'The stock is the stronger solution, and it is always side 1.'], 'Rearrange': [6, 'Divide both sides by M₁.'], 'Finish the solution': [5, 'V₂ is the total volume, with the stock already in it.'], 'Calculate and round': [4, 'Divide by 1000 to get liters, and check that the size makes sense.'] }, more: ['Mole Quest', 'https://itsdrdan.github.io/moles/'] }] },
  heat: { title: 'Guided Problems: Heat', foot: 'q = mcΔT and q = nΔH, step by step', parts: [
    { k: 'warm', name: 'Warm-up', lead: 'Three quick skills you will use. If one is rusty, a short review opens.', q: [
      { q: 'Water cools from 80.0 °C to 25.0 °C. What is ΔT?', a: [['−55.0 °C', 'Yes. Final minus initial: 25.0 − 80.0.'], ['55.0 °C', 'Right size, wrong sign. ΔT is final minus initial.'], ['105.0 °C', 'Subtract, do not add.']], rev: 'ΔT = T<sub>f</sub> − T<sub>i</sub> = 25.0 − 80.0 = −55.0 °C. Cooling always gives a negative ΔT.' },
      { q: 'Ice is melting at 0 °C. What happens to its temperature while it melts?', a: [['It stays at 0 °C', 'Yes. All the heat goes into melting.'], ['It slowly rises', 'Not until all the ice is gone. On a heating curve, melting is a flat line.']], rev: 'On a heating curve, slopes are temperature changes and flat parts (plateaus) are phase changes. During melting the temperature does not change.' },
      { q: 'Which of these releases heat?', a: [['Steam condensing', 'Yes. Gas to liquid gives off heat.'], ['Ice melting', 'Melting absorbs heat.'], ['Water boiling', 'Boiling absorbs heat.']], rev: 'Melting and boiling absorb heat (q is positive). Freezing and condensing release heat (q is negative).' }] },
    { k: 'watch', name: 'Watch one', lead: 'Read each step, then tap Next step.', p: function () { return warm({ t: 'You heat <b>175 g</b> of water for tea from <b>21.0 °C</b> to <b>85.0 °C</b>. How many joules of heat does the water absorb?', m: '175', c: '4.184', what: 'water', ti: '21.0', tf: '85.0' }); } },
    { k: 'fade', name: 'Finish the last steps', from: 2, lead: 'The first two steps are done. You finish it.', p: function () { return warm({ t: 'A <b>148 g</b> aluminum pan cools from <b>195.0 °C</b> to <b>30.0 °C</b>. What is q for the pan, in joules?', m: '148', c: '0.903', what: 'aluminum', ti: '195.0', tf: '30.0' }); } },
    { k: 'fade', name: 'Every step', from: 0, lead: 'You do every step. Hints are there if you need them.', p: function () { return warm({ t: 'A <b>62.5 g</b> copper bracelet warms from <b>20.5 °C</b> to <b>34.0 °C</b> on your wrist. What is q for the bracelet, in joules?', m: '62.5', c: '0.385', what: 'copper', ti: '20.5', tf: '34.0' }); } },
    { k: 'watch', name: 'Watch a phase change', lead: 'New kind of problem: the water changes phase, so the temperature stays the same.', p: function () { return phase({ t: 'An ice pack holds <b>85.0 g</b> of ice at 0 °C. How many kilojoules of heat does the ice absorb as it melts?', g: '85.0', k: 'melt' }); } },
    { k: 'fade', name: 'Finish a phase change', from: 1, lead: 'The equation is picked. You finish it.', p: function () { return phase({ t: 'Steam burns are serious because steam releases heat when it condenses on skin. What is q, in kilojoules, when <b>4.50 g</b> of steam condenses at 100 °C?', g: '4.50', k: 'condense' }); } },
    { k: 'solo', name: 'On your own', lead: 'Decide first: is the temperature changing, or the phase? Get three right without opening the steps.', pool: [soloWarm(0), soloPhase, soloWarm(1), soloPhase] },
    { k: 'look', name: 'Look back', tell: 'In your own words, how do you choose between q = mcΔT and q = nΔH?', sample: 'I check what is changing. If the temperature changes, I use q = mcΔT. If it is melting, freezing, boiling, or condensing, the temperature stays the same, so I use q = nΔH with moles. Then I check the sign: heat in is positive, heat out is negative.', fix: { 'Known and Unknown': [2, 'Let the units tell you: g is mass, °C is temperature.'], 'Find ΔT': [2, 'Final minus initial, every time. Keep the sign.'], 'Pick the equation': [5, 'Temperature changing: mcΔT. Phase changing: nΔH.'], 'Substitute': [4, 'You need all three: m, c, and ΔT.'], 'Grams to moles': [6, 'ΔH is per mole, so change grams to moles first.'], 'Moles to kilojoules': [6, 'Freezing and condensing get a negative ΔH.'], 'Calculate and round': [4, 'Check the sign and the unit, J or kJ.'] }, more: ['Thermochemistry', 'https://itsdrdan.github.io/thermochemistry/'] }] }
};
window.ddTutorMake = { mass: soloMass, make: soloMake, dil: soloDil, warm: soloWarm, phase: soloPhase, fmt: f };
})();
