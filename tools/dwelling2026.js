/* Re-key the generated dwelling-load questions in a state bank to the 2026 NEC method
   (2 VA per sq ft for the service load, optional method 8,000 VA at 100% then 40%, Article 120 numbers).
   Every question is first solved the 2023 way and must reproduce its stored answer; otherwise nothing is written.
   usage: node tools/dwelling2026.js tx mn co ar ma me orr wy     (run after build_state.py for a 2026 state) */
const fs = require('fs'), N = require('../nec220-core.js')
const n = s => +String(s).replace(/,/g, ''), F = x => Math.round(x).toLocaleString('en-US'), A = x => (Math.round(x * 10) / 10) + ' A'
const STD = [60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400]
const drop = a => a - Math.floor(a) < .5 ? Math.floor(a) : a           // 220.5(B) / 120.5(B): a fraction under 0.5 A may be dropped
const up = a => STD.find(s => s >= Math.max(100, drop(a)) - 1e-9)
function parse(q) {
  const m = { sqft: n(q.match(/([\d,]+) sq ft/)[1]), opt: /optional method/.test(q) }
  const list = q.match(/(?:fastened appliances|nameplate loads): ([^;]+);/)[1]
  m.fx = [...list.matchAll(/([a-z][a-z\- ]*?) ([\d,]+) VA/g)].map(x => n(x[2]))
  const k = list.split(/ VA(?:, |$)/).filter(Boolean).length; if (k !== m.fx.length) throw Error('appliances ' + q)
  m.ac = n(q.match(/central A\/C ([\d,]+) VA/)[1])
  m.heat = n(q.match(m.opt ? /heating unit ([\d,]+) VA/ : /electric heat ([\d,]+) VA/)[1])
  if (!m.opt) { m.dry = n(q.match(/electric dryer ([\d,]+) VA/)[1]); m.kw = n(q.match(/one ([\d.]+) kW electric range/)[1]) }
  return m
}
function solve(m, ed) {
  const u = ed === 2026 ? 2 : 3, s = { u, gen: m.sqft * u, fx: m.fx.reduce((a, b) => a + b, 0) }
  if (m.opt) {
    const T = s.T = ed === 2026 ? 8000 : 10000
    s.sub = s.gen + 4500 + s.fx; s.dem = T + .4 * (s.sub - T)
    s.hv = Math.max(m.ac, .65 * m.heat); s.tot = s.dem + s.hv
  } else {
    s.sub = s.gen + 4500; s.dem = 3000 + .35 * (s.sub - 3000)
    s.four = m.fx.length >= 4; s.fxd = s.fx * (s.four ? .75 : 1); s.dry = Math.max(5000, m.dry)
    s.over = Math.max(0, Math.floor(m.kw - 12 + .5)); s.rng = 8000 * (1 + .05 * s.over); s.hv = Math.max(m.ac, m.heat)
    s.tot = s.dem + s.fxd + s.dry + s.rng + s.hv
  }
  s.amps = s.tot / 240; return s
}
const KIND = [[/heating\/cooling load/, 'hv'], [/subtotal before/, 'sub'], [/after the 1?0?[\d,]* ?VA \/ 40%|demand factors\?/, 'dem'], [/demand load is used for the range/, 'rng'], [/service rating/, 'std'], [/in amperes/, 'amps'], [/total calculated load/, 'tot']]
const kindOf = q => KIND.find(k => k[0].test(q.slice(q.lastIndexOf('. ') < 0 ? 0 : q.search(/What [^?]*\?$/))))[1]
const val = (s, k) => k === 'std' ? up(s.amps) : s[k]
const show = (v, k) => k === 'std' ? v + ' A' : k === 'amps' ? A(v) : F(v) + ' VA'
function near(opt, v, k) { const x = parseFloat(opt.replace(/,/g, '')); return Math.abs(x - v) <= (k === 'amps' ? .11 : k === 'std' ? 0 : 1) }
function hash(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
function wrongs(m, s, o, k) {                                  // common mistakes, plausible first
  const T = m.opt ? s.T : 3000, r = m.opt ? .4 : .35, all = s.sub * r
  const other = s.tot - s.dem
  if (k === 'dem') return [o.dem, s.sub, all, s.dem - 1500 * r, s.dem + 3000 * r]
  if (k === 'sub') return [o.sub, s.sub - 1500, s.sub - 3000, s.sub + 1500]
  if (k === 'tot') return [o.tot, s.sub + other, s.dem + other - s.hv + m.ac + m.heat, all + other, s.tot + 4000]
  if (k === 'amps') return [o.amps, (s.sub + other) / 240, (s.tot - s.hv + m.ac + m.heat) / 240, (all + other) / 240, s.tot / 208]
  if (k === 'std') { const i = STD.indexOf(up(s.amps)); return [up(o.amps), STD[i + 1], STD[i - 1], STD[i + 2], STD[i - 2], STD[i + 3]].filter(Boolean) }
}
function convert(x) {
  const m = parse(x.q), k = kindOf(x.q), o = solve(m, 2023), s = solve(m, 2026)
  if (!near(x.o[x.a], val(o, k), k)) throw Error('2023 check failed: ' + k + ' ' + val(o, k) + ' vs ' + x.o[x.a] + '\n' + x.q)
  const y = Object.assign({}, x)
  y.q = x.q.replace('(Article 220, Part III)', '(NEC 2026, Article 120)').replace('(220.82)', '(NEC 2026, 120.82)').replace('220.82(C)', '120.82(C)').replace(/the Table 220\.4\S*(?: \(Table 220\.42 before 2023\))? demand factors/, 'the Table 120.45 demand factors').replace('the 10,000 VA / 40% demand', 'the 8,000 VA / 40% demand')
  if (k !== 'hv' && k !== 'rng') {
    const key = show(val(s, k), k), opts = [key]
    for (const w of wrongs(m, s, o, k)) { const t = show(w, k); if (opts.length < 4 && !opts.includes(t) && !opts.some(z => Math.abs(parseFloat(z.replace(/,/g, '')) - parseFloat(t.replace(/,/g, ''))) < (k === 'amps' ? 1 : 1))) opts.push(t) }
    if (opts.length !== 4) throw Error('options ' + x.q)
    const at = hash(x.q) % 4, rest = opts.slice(1), rot = (hash(x.q) >> 3) % 3
    const w = rest.slice(rot).concat(rest.slice(0, rot)); w.splice(at, 0, key); y.o = w; y.a = at
  }
  const tail = k === 'std' ? (drop(s.amps) !== s.amps && STD.includes(drop(s.amps)) && drop(s.amps) >= 100 ? ' A fraction under 0.5 A may be dropped (120.5(B)), so ' + up(s.amps) + ' A is enough.' : up(s.amps) === 100 && s.amps < 100 && s.amps <= 90 ? ' The minimum for a one-family dwelling is 100 A.' : ' Next standard size is ' + up(s.amps) + ' A.') : ''
  if (m.opt) {
    y.e = `General: ${F(m.sqft)} × 2 = ${F(s.gen)} + 3,000 + 1,500 + nameplate ${F(s.fx)} = ${F(s.sub)} VA. First 8,000 VA at 100% + remainder at 40%: 8,000 + 0.40 × ${F(s.sub - 8000)} = ${F(s.dem)} VA. HVAC: larger of A/C 100% = ${F(m.ac)} VA or heat 65% = ${F(.65 * m.heat)} VA → ${F(s.hv)} VA. Total ${F(s.tot)} VA ÷ 240 = ${s.amps.toFixed(1)} A.${tail} (The 2023 NEC used 3 VA per sq ft and 10,000 VA.)`
  } else {
    y.e = `General lighting ${F(m.sqft)} × 2 = ${F(s.gen)} VA; + 3,000 small appliance + 1,500 laundry = ${F(s.sub)} VA. Demand (Table 120.45): 3,000 + 35% × (${F(s.sub)} − 3,000) = ${F(s.dem)} VA. Fixed appliances ${F(s.fx)} VA ${s.four ? '× 75% (four or more) = ' + F(s.fxd) + ' VA' : 'at 100% (fewer than four)'}. Dryer ${F(s.dry)} VA (5,000 VA minimum). Range: ${s.over ? '8,000 × (1 + 5% × ' + s.over + ') = ' + F(s.rng) + ' VA' : '8,000 VA (12 kW or less, Col. C)'}. Larger of A/C or heat: ${F(s.hv)} VA. Total = ${F(s.tot)} VA ÷ 240 V = ${s.amps.toFixed(1)} A.${tail} (The 2023 NEC used 3 VA per sq ft.)`
  }
  y.r = 'NEC 2026 ' + (m.opt ? '120.82(B), 120.82(C)' + (k === 'std' ? ', 230.79(C), 240.6(A)' : '') : k === 'hv' ? '120.6' : k === 'rng' ? 'Table 120.55, Note 1' : k === 'std' ? '120.45, 230.79(C), 240.6(A)' : k === 'dem' ? '120.41, 120.52, 120.45' : '120.41, 120.45, 120.52 to 120.55')
  return y
}
module.exports = { parse, solve, kindOf, val, near, convert }
if (require.main === module) for (const st of process.argv.slice(2)) {
  const f = st + '-bank.js', s = fs.readFileSync(f, 'utf8'), i = s.indexOf('=') + 1, tail = /;\s*$/.test(s) ? ';' : '', b = JSON.parse(s.slice(i).replace(/;\s*$/, ''))
  let c = 0, p = 0
  const out = b.map(x => {
    if (/^Dwelling load/.test(x.c) && /(Article 220, Part III|\(220\.82\))/.test(x.q)) { c++; return convert(x) }
    if (!/20\d\d NEC/.test(x.q) && (/NEC 220\.82\(B\)$/.test(x.r) && /10 kVA/.test(x.e) || /dwelling/.test(x.q) && /at 3 VA per sq ft/.test(x.q) && !/branch circuits/.test(x.q))) { p++; return Object.assign({}, x, { q: 'Under the 2023 NEC: ' + x.q }) }
    return x
  })
  fs.writeFileSync(f, s.slice(0, i) + JSON.stringify(out) + tail); console.log(st, 're-keyed', c, 'labelled 2023', p)
}
