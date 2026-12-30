// NEC Chapter 9 Tables 4 and 5, and a solver for every generated conduit-fill question.
const TS = ['1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3', '3-1/2', '4']
// total internal areas, Table 4
const T4 = {
  EMT: [.304, .533, .864, 1.496, 2.036, 3.356, 5.858, 8.846, 11.545, 14.753],
  RMC: [.314, .549, .887, 1.526, 2.071, 3.408, 4.866, 7.499, 10.010, 12.882],
  FMC: [.317, .533, .817, 1.277, 1.858, 3.269, 4.909, 7.069, 9.621, 12.566],
  P40: [.285, .508, .832, 1.453, 1.986, 3.291, 4.695, 7.268, 9.737, 12.554],
  P80: [.217, .409, .688, 1.237, 1.711, 2.874, 4.119, 6.442, 8.688, 11.258]
}
// 40 percent areas exactly as printed in Table 4
const T40 = {
  EMT: [.122, .213, .346, .598, .814, 1.342, 2.343, 3.538, 4.618, 5.901],
  RMC: [.125, .220, .355, .610, .829, 1.363, 1.946, 3.000, 4.004, 5.153],
  FMC: [.127, .213, .327, .511, .743, 1.307, 1.963, 2.827, 3.848, 5.027],
  P40: [.114, .203, .333, .581, .794, 1.316, 1.878, 2.907, 3.895, 5.022],
  P80: [.087, .164, .275, .495, .684, 1.150, 1.647, 2.577, 3.475, 4.503]
}
const AWG = ['14', '12', '10', '8', '6', '4', '3', '2', '1', '1/0', '2/0', '3/0', '4/0', '250', '300', '350', '400', '500']
const T5 = {
  THHN: [.0097, .0133, .0211, .0366, .0507, .0824, .0973, .1158, .1562, .1855, .2223, .2679, .3237, .3970, .4608, .5242, .5863, .7073],
  THW: [.0139, .0181, .0243, .0437, .0726, .0973, .1134, .1333, .1901, .2223, .2624, .3117, .3718, .4596, .5281, .5958, .6619, .7901],
  XHHW: [.0139, .0181, .0243, .0437, .0590, .0814, .0962, .1146, .1534, .1825, .2190, .2642, .3197, .3904, .4536, .5166, .5782, .6984]
}
const r3 = x => Math.round(x * 1000 + 1e-7) / 1000
const type = q => /liquidtight|LFMC|LFNC|intermediate|IMC|\bENT\b/i.test(q) ? null : /flexible metal|FMC/i.test(q) ? 'FMC' : /Schedule 80/.test(q) ? 'P80' : /Schedule 40/.test(q) ? 'P40' : /RMC|rigid metal/i.test(q) ? 'RMC' : /EMT/.test(q) ? 'EMT' : null
const ins = q => /XHHW/.test(q) ? 'XHHW' : /THHN|THWN/.test(q) ? 'THHN' : /\bTHW\b/.test(q) ? 'THW' : null
const area = (i, s) => T5[i][AWG.indexOf(s)]
const S = '(\\d+(?:/0)?) ?(?:AWG|kcmil)'
const f3 = x => x.toFixed(3)
const n4 = x => String(x)
// returns null when the wording is not one of the generated forms
function solve (q) {
  const c = type(q), t = ins(q); if (!c || !t) return null
  const nip = /nipple/.test(q); let m
  const lim = (k, pct) => pct === .4 ? T40[c][k] : r3(T4[c][k] * pct)
  // Note 7: conductors all the same size, a decimal of 0.8 or more rounds up
  const holds = (k, pct, n, a) => { const x = lim(k, pct) / a, fl = Math.floor(x + 1e-9); return (x - fl >= .8 ? fl + 1 : fl) >= n }
  if ((m = q.match(new RegExp('maximum number of ' + S + '.* in an? (\\S+) in\\.')))) {
    const a = area(t, m[1]), k = TS.indexOf(m[2]); if (!a || k < 0) return null
    const cap = lim(k, nip ? .6 : .4), x = cap / a; const fl = Math.floor(x + 1e-9)
    return { kind: 'max', ans: x - fl >= .8 ? fl + 1 : fl, cap, a, x, up: x - fl >= .8, c, t }
  }
  if ((m = q.match(new RegExp('(?:In a |of a )(\\S+) in\\..*?, (\\d+) ' + S))) && /percent of the maximum permitted/.test(q)) {
    const a = area(t, m[3]), k = TS.indexOf(m[1]); if (!a || k < 0) return null
    const cap = lim(k, .4), sum = +m[2] * a
    return { kind: 'pct', ans: sum / cap * 100, tot: sum / T4[c][k] * 100, cap, a, sum, n: +m[2], c, t }
  }
  let parts = null, two = false
  if ((m = q.match(new RegExp('holds (\\d+) conductors? of ' + S + ' and (\\d+) conductors? of ' + S)))) parts = [[+m[1], m[2]], [+m[3], m[4]]]
  else if ((m = q.match(new RegExp('(?:for|contains) (\\d+) conductors, all ' + S)))) parts = [[+m[1], m[2]]]
  else if ((m = q.match(new RegExp('for (\\d+) conductors of ' + S)))) parts = [[+m[1], m[2]]]
  else if ((m = q.match(new RegExp('for two ' + S)))) { parts = [[2, m[1]]]; two = true }
  if (parts && /smallest/.test(q)) {
    if (parts.some(p => !area(t, p[1]))) return null
    const need = parts.reduce((s, p) => s + p[0] * area(t, p[1]), 0), pct = nip ? .6 : two || parts.reduce((s, p) => s + p[0], 0) === 2 ? .31 : .4
    const same = parts.length === 1 && area(t, parts[0][1]), k = T4[c].findIndex((_, i) => same ? holds(i, pct, parts[0][0], same) : lim(i, pct) >= need - 1e-9); if (k < 0) return null
    const note7 = same && lim(k, pct) < need - 1e-9
    return { kind: 'size', ans: TS[k], need, pct, note7, cap: lim(k, pct), prev: k ? lim(k - 1, pct) : null, parts: parts.map(p => [p[0], p[1], area(t, p[1])]), c, t }
  }
  return null
}
module.exports = { solve, T4, T40, T5, TS, AWG }
