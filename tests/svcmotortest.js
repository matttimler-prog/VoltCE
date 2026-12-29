// motors, small conductors and demand (added after the December 2026 crawl)
;(function () {
  const K = require('../svc-core.js'); let bad = 0
  const eq = (a, b, m) => { const ok = Math.abs(a - b) < 0.01; if (!ok) { bad++; console.log('FAIL', m, a, b) } }
  const mk = (sys, cs, dem) => { const u = K.node('utility', 'U', { sys, isc: 10 }), p = K.node('panel', 'P', { bus: 400, spaces: 60, demand: dem || 100 }); p.circuits = cs; u.kids.push(p); return { root: u, p } }
  let m = mk('1P-120/240', [K.circuit('M', 'motor', '240', 0, { hp: 5 })]), R = K.calc(m); eq(R[m.p.id].I[0], 28, '5 HP leg A'); eq(R[m.p.id].I[1], 28, '5 HP leg B'); eq(R[m.p.id].neutral, 0, 'no neutral')
  m = mk('3P-277/480', [K.circuit('M', 'motor', '3P', 0, { hp: 100 })]); K.autoSize(m); eq(m.p.circuits[0]._amps, 124, '100 HP table amps'); eq(K.ampacity(m.p.circuits[0].wire) >= 155 ? 1 : 0, 1, '100 HP wire')
  m = mk('1P-120/240', [K.circuit('X', 'general', '240', 5000)]); K.autoSize(m); eq(+m.p.circuits[0].wire, 10, '25 A breaker needs 10 AWG')
  eq(K.calc((m = mk('1P-120/240', [K.circuit('G', 'general', '240', 24000)], 50)))[m.p.id].Imax, 50, 'demand factor lowers amps')
  console.log(bad ? 'motor tests FAILED' : 'motor tests: all pass'); if (bad) process.exit(1)
})()
