// Every question bank must load, and every question must have a valid key, distinct options and an explanation.
// Also recomputes "smallest trade size" conduit-fill keys and flags known outdated code values.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..')
let bad = 0, n = 0; const say = (...a) => { bad++; if (bad < 40) console.log('FAIL', ...a) }
const FILL = { EMT: [.122, .213, .346, .598, .814, 1.342, 2.343, 3.538, 4.618, 5.901], RMC: [.125, .220, .355, .610, .829, 1.363, 1.946, 3.000, 4.004, 5.153] }
const TS = ['1/2', '3/4', '1', '1-1/4', '1-1/2', '2', '2-1/2', '3', '3-1/2', '4'], THHN = { 14: .0097, 12: .0133, 10: .0211, 8: .0366, 6: .0507, 4: .0824, 3: .0973, 2: .1158, 1: .1562, '1/0': .1855, '2/0': .2223, '3/0': .2679, '4/0': .3237 }
let fill = 0
const { solve } = require('./filltab.js'), sz = x => String(x).replace(/ (in\.|EMT|RMC|FMC|.*PVC).*/, '').trim()
for (const f of fs.readdirSync(root).filter(x => /bank.*\.js$/.test(x) || x === 'exam-prep-data.js')) {
  const w = {}; try { new Function('window', fs.readFileSync(path.join(root, f), 'utf8'))(w) } catch (e) { say(f, e.message); continue }
  for (const k in w) if (Array.isArray(w[k])) w[k].forEach(q => {
    if (!q || !q.q || !q.o) return; n++
    if (!(q.a >= 0 && q.a < q.o.length)) say(f, 'key', q.q)
    if (new Set(q.o.map(x => String(x).trim())).size !== q.o.length) say(f, 'duplicate options', q.q)
    if (!q.e) say(f, 'no explanation', q.q)
    if (/wine refrigerator 400 VA/.test(q.q) && /fastened/.test(q.q) && /75%/.test(q.e)) say(f, 'under 500 VA in 220.53', q.q)
    const rm = /^(?:In|A|What)/.test(q.q) && q.e && String(q.e).match(/RMC\) (\S+) in\. at 40% = (\d*\.\d+)/)
    if (rm) { fill++; if (Math.abs(FILL.RMC[TS.indexOf(rm[1])] - rm[2]) > .0011) say(f, 'RMC 40% area', q.q, rm[2]) }
    const md = String(q.e).match(/÷ \d*\.\d+ = (\d+)\.(\d)\d*; round down/); if (md && +md[2] >= 8) say(f, 'Table 1 Note 7 rounds 0.8 up', q.q)
    const sv = /in²/.test(q.e || '') && solve(q.q.replace(/three 3\/0/, '3 3/0'))
    if (sv) { fill++; const key = String(q.o[q.a]); if (!(sv.kind === 'max' ? parseInt(key) === sv.ans : sv.kind === 'pct' ? Math.abs(parseFloat(key) - sv.ans) < .11 : sz(key) === sv.ans)) say(f, 'conduit fill key', q.q, key, 'should be', sv.ans) }
    if (/^(tx|mn|co|ar|ma|me|orr|wy)-bank/.test(f) && /^Dwelling load/.test(q.c) && !/20\d\d NEC/.test(q.q) && !/NEC 2026/.test(q.q)) say(f, '2023 house-load method in a 2026 state (run tools/dwelling2026.js)', q.q)
    if (/220\.18\(B\)/.test(q.r) && /125%|continuous/.test(q.q + q.e)) say(f, '125% cited to 220.18(B)', q.q)
    if (/2017 NEC/.test(q.q) && /220\.4[157]\b/.test(q.r) && !/2023/.test(q.r)) say(f, '2023 numbers on a 2017 question', q.q)
    const ed = /^Dwelling load/.test(q.c) && /standard service rating/.test(q.q) && String(q.e).match(/= (\d+)\.([1-4]) A\./)
    if (ed && +ed[1] >= 100 && q.o.includes(ed[1] + ' A') && parseInt(q.o[q.a]) !== +ed[1]) say(f, 'a fraction under 0.5 A may be dropped', q.q)
    if (/112\.5-kVA/.test(q.q) && /240\.4\(B\) allowed/.test(q.q)) say(f, '240.21(C) bars 240.4(B)', q.q)
    if (/Table 220\.12 gives (1\/4|0\.25|3-1\/2|3\.5)/.test(q.e) && !/2017/.test(q.q)) say(f, 'pre-2020 lighting load without an edition', q.q)
  })
}
console.log(n, 'questions checked,', fill, 'conduit areas checked,', bad, 'problems'); process.exit(bad ? 1 : 0)
