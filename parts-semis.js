/* VoltCE Component Explorer: Semiconductors module (diode, bridge rectifier, LED and zener, BJT, MOSFET/IGBT, SCR/TRIAC).
   Schema: parts-README.md. All illustrations are original teaching drawings. */
(function () {
  'use strict'
  var GRP = 'Semiconductors'
  var INK = '#1e293b', MUT = '#475569'
  var PF = '#f6c6c6', NF = '#c9dcf8', NF2 = '#9dbbec', MET = '#8d99a6', CU = '#c97b3a', TAN = '#e6d3b3', DK = '#334155', BL = '#2563eb', RD = '#dc2626'
  var MK = '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#334155"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#dc2626"/></marker><marker id="ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>'
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)) }
  function fr(x) { return x - Math.floor(x) }
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 12) + '" fill="' + (o.f || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' font-weight="700"' : '') + (o.id ? ' id="' + o.id + '"' : '') + '>' + s + '</text>' }
  function G(id, ex, inner) { return '<g data-p="' + id + '"' + (ex ? ' data-ex="' + ex + '"' : '') + '>' + inner + '</g>' }
  function E(svg, id) { return svg.querySelector('#' + id) }
  function A(svg, id, k, v) { var e = E(svg, id); if (e) e.setAttribute(k, v) }
  function H(svg, id, s) { var e = E(svg, id); if (e) e.innerHTML = s }
  function U(x, u) { var s = PARTS.fmt(x); return s + (/ [GMkmµnp]$/.test(s) ? '' : ' ') + u }
  function along(pts, u) {
    var L = [], tot = 0, i
    for (i = 0; i < pts.length - 1; i++) { var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); tot += d }
    var s = fr(u) * tot
    for (i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { var k = L[i] ? Math.min(1, s / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k] } s -= L[i] }
    return pts[0]
  }
  function pdots(pts, n, off, r, fill, op) {
    var h = '', k
    for (k = 0; k < n; k++) { var p = along(pts, off + k / n); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '"' + (op != null ? ' opacity="' + op + '"' : '') + '/>' }
    return h
  }
  function polyStr(pts) { return pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1) }).join(' ') }
  /* diode symbol drawn pointing +x, centered; use with rotate */
  function dSym(cx, cy, rot, s, stroke) {
    s = s || 1
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + s + ')"><path d="M-11 -11 L11 0 L-11 11 Z" fill="#fff" stroke="' + (stroke || DK) + '" stroke-width="2"/><line x1="11" y1="-11" x2="11" y2="11" stroke="' + (stroke || DK) + '" stroke-width="3"/></g>'
  }
  var VT = 0.02585

  /* ====================================================================== 1. DIODE */
  function dpar(v) { var si = v.type === 1, vf = si ? 0.7 : 0.3, nn = si ? 1 : 1.05; return { vf: vf, nn: nn, Is: 0.01 / Math.exp(vf / (nn * VT)), leak: si ? 5e-9 : 2e-6, vbr: v.vbr } }
  function did(p, vd) {
    if (vd >= 0) return p.Is * (Math.exp(Math.min(vd / (p.nn * VT), 90)) - 1)
    var i = -p.leak * (1 - Math.exp(vd / VT)); if (vd < -p.vbr) i -= (-vd - p.vbr) / 0.5; return i
  }
  function dsolve(v) {
    var p = dpar(v), lo = -5000, hi = 3, k
    for (k = 0; k < 90; k++) { var mid = (lo + hi) / 2, f = did(p, mid) - (v.V - mid) / v.R; if (f > 0) hi = mid; else lo = mid }
    var vd = (lo + hi) / 2; return { p: p, vd: vd, i: (v.V - vd) / v.R }
  }
  function dw(vd, vbr) { if (vd >= 0) return Math.max(4, 36 * Math.sqrt(Math.max(0, 1 - vd / 0.75))); return Math.min(150, 36 * Math.pow((0.7 - Math.max(vd, -vbr)) / 0.7, 0.25)) }
  function icx(vd, vbr) { return vd >= 0 ? 520 + Math.min(vd, 1.12) * 85 : 520 + Math.max(vd / vbr * 150, -166) }
  function icy(i) { return i >= 0 ? 330 - Math.min(i, 0.12) / 0.12 * 76 : 330 + Math.min(-i, 0.12) / 0.12 * 46 }
  function dyn(v, t) {
    var m = dsolve(v), vd = m.vd, I = m.i, vbr = v.vbr, w = dw(vd, vbr), n = 12, k, h = '', e = '', d = '', c = ''
    var lvl = clamp(Math.log(Math.max(Math.abs(I), 1e-9) / 1e-5) / Math.log(1e4), 0, 1), brk = vd < -vbr + 0.5, cond = I > 1e-5 || brk, sp = 0.2 + 0.9 * lvl, edge = 230 - w / 2 - 8, edgeN = 230 + w / 2 + 8
    for (k = 0; k < n; k++) {
      var y = 120 + (k % 4) * 26, u, xh, xe, op = 1
      if (brk) { u = fr(k / n + t * 1.6); xh = 226 - u * 160; xe = 234 + u * 165; op = 1 - u * 0.5 }
      else if (cond) { u = fr(k / n + t * sp); xh = 64 + u * 164; xe = 396 - u * 164; op = u > 0.85 ? (1 - u) / 0.15 : 1 }
      else { var q = k / (n - 1), wob = Math.sin(t * 2 + k) * 1.5; xh = 66 + q * (edge - 66) + wob; xe = 398 - q * (398 - edgeN) - wob; y += (k % 2) * 6 }
      h += '<circle cx="' + xh.toFixed(1) + '" cy="' + y + '" r="5" fill="#fff" stroke="' + RD + '" stroke-width="2" opacity="' + op.toFixed(2) + '"/>'
      e += '<circle cx="' + xe.toFixed(1) + '" cy="' + (y + 13 * ((k + 1) % 2)) + '" r="4.5" fill="' + BL + '" opacity="' + op.toFixed(2) + '"/>'
    }
    d = '<rect x="' + (230 - w / 2).toFixed(1) + '" y="100" width="' + w.toFixed(1) + '" height="110" fill="' + (brk ? '#fecaca' : '#fde68a') + '" fill-opacity=".8" stroke="#b45309" stroke-dasharray="4 3"/>'
    for (var x = 230 - w / 2 + 7; x < 227; x += 14) for (var r = 0; r < 4; r++) d += '<text x="' + x.toFixed(1) + '" y="' + (128 + r * 26) + '" font-size="14" text-anchor="middle" fill="#b91c1c">−</text>'
    for (x = 237; x < 230 + w / 2 - 3; x += 14) for (r = 0; r < 4; r++) d += '<text x="' + x.toFixed(1) + '" y="' + (128 + r * 26) + '" font-size="14" text-anchor="middle" fill="#1d4ed8">+</text>'
    if (w >= 16) d += '<line x1="' + (230 + w * 0.3).toFixed(1) + '" y1="108" x2="' + (230 - w * 0.3).toFixed(1) + '" y2="108" stroke="#7c2d12" stroke-width="2.5" marker-end="url(#ah)"/>'
    // curve
    var pts = [], vv
    for (k = 0; k <= 40; k++) { vv = -vbr * 1.12 + k / 40 * vbr * 1.12; pts.push([icx(vv, vbr), icy(did(m.p, vv))]) }
    for (k = 1; k <= 60; k++) { vv = k / 60 * 1.05; pts.push([icx(vv, vbr), icy(did(m.p, vv))]) }
    c = '<polyline points="' + polyStr(pts) + '" fill="none" stroke="' + BL + '" stroke-width="3" stroke-linejoin="round"/><circle cx="' + icx(vd, vbr).toFixed(1) + '" cy="' + icy(I).toFixed(1) + '" r="6" fill="' + RD + '" stroke="#fff" stroke-width="2"/>'
    return { d: d, h: h, e: e, c: c, txt: 'now: ' + U(vd, 'V') + ' across, ' + U(Math.abs(I), 'A') + (I < 0 ? ' reverse' : '') }
  }
  var DD0 = { V: 5, R: 100, type: 1, vbr: 100 }, DY0 = dyn(DD0, 0)
  PARTS.add({
    id: 'diode', group: GRP, name: 'Diode (PN junction)',
    tag: 'A one-way valve for current: it conducts when the anode is more positive than the cathode by about 0.7 volts and blocks the other way.',
    keywords: 'diode pn junction rectifier anode cathode forward bias reverse bias depletion region schottky 1n4007 breakdown flyback freewheel',
    svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' + MK +
      T(40, 76, 'Die cross-section (greatly enlarged)', { b: 1, s: 13 }) +
      G('anode', '-60,-20', '<line x1="6" y1="155" x2="40" y2="155" stroke="#6b7280" stroke-width="5"/><rect x="40" y="100" width="15" height="110" fill="' + CU + '" stroke="#7c4a1d"/>' + T(6, 142, 'Anode', { b: 1 }) + T(8, 172, '(+)')) +
      G('p-region', '-30,-25', '<rect x="55" y="100" width="175" height="110" fill="' + PF + '" stroke="#b45353"/>' + T(60, 232, 'P-type: holes (○) carry current', { f: '#991b1b' }) + '<g id="dh">' + DY0.h + '</g>') +
      G('n-region', '30,-25', '<rect x="230" y="100" width="175" height="110" fill="' + NF + '" stroke="#4f78c4"/>' + T(400, 232, 'N-type: electrons (●) carry current', { a: 'end', f: '#1e40af' }) + '<g id="de">' + DY0.e + '</g>') +
      G('depletion', '0,-60', '<g id="dd">' + DY0.d + '</g>' + T(230, 92, 'depletion region: no free carriers', { a: 'middle', s: 12 })) +
      G('cathode', '60,-20', '<rect x="405" y="100" width="15" height="110" fill="' + CU + '" stroke="#7c4a1d"/><line x1="420" y1="155" x2="446" y2="155" stroke="#6b7280" stroke-width="5"/>' + T(446, 142, 'Cathode', { a: 'end', b: 1 }) + T(446, 172, '(−)', { a: 'end' })) +
      G('symbol', '10,-30', '<line x1="474" y1="140" x2="508" y2="140" stroke="' + DK + '" stroke-width="3"/><path d="M508 120 L508 160 L548 140 Z" fill="#fff" stroke="' + DK + '" stroke-width="3"/><line x1="548" y1="120" x2="548" y2="160" stroke="' + DK + '" stroke-width="4"/><line x1="548" y1="140" x2="582" y2="140" stroke="' + DK + '" stroke-width="3"/>' + T(474, 110, 'Symbol', { b: 1, s: 13 }) + T(474, 182, 'anode', {}) + T(582, 182, 'cathode', { a: 'end' }) + '<line x1="480" y1="198" x2="572" y2="198" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/>' + T(526, 216, 'conventional current', { a: 'middle', f: '#991b1b' }) + T(526, 232, 'flows with the arrow', { a: 'middle', f: '#991b1b' })) +
      G('package', '-10,30', '<line x1="20" y1="325" x2="106" y2="325" stroke="#9aa4b2" stroke-width="5"/><line x1="246" y1="325" x2="330" y2="325" stroke="#9aa4b2" stroke-width="5"/><rect x="100" y="295" width="150" height="60" rx="16" fill="' + DK + '" stroke="#0f172a"/><rect x="116" y="305" width="82" height="40" rx="6" fill="#475569" stroke="#cbd5e1" stroke-dasharray="4 3"/><rect x="128" y="316" width="30" height="18" fill="' + PF + '" stroke="#b45353"/><rect x="158" y="316" width="30" height="18" fill="' + NF + '" stroke="#4f78c4"/><line x1="106" y1="325" x2="128" y2="325" stroke="#cbd5e1" stroke-width="2"/><line x1="188" y1="325" x2="204" y2="325" stroke="#cbd5e1" stroke-width="2"/>' + T(175, 276, 'Axial package, cut away', { a: 'middle', b: 1, s: 13 }) + T(175, 378, 'epoxy body, silicon die inside', { a: 'middle' })) +
      G('band', '20,30', '<rect x="206" y="295" width="22" height="60" fill="#e5e7eb" stroke="#94a3b8"/>' + T(217, 290, 'band = cathode', { a: 'middle' })) +
      G('curve', '0,15', '<rect x="345" y="244" width="285" height="146" rx="6" fill="#fff" stroke="#cbd5e1"/><line x1="352" y1="330" x2="622" y2="330" stroke="#64748b" stroke-width="1.5"/><line x1="520" y1="250" x2="520" y2="382" stroke="#64748b" stroke-width="1.5"/>' + T(352, 262, 'I-V curve', { b: 1, s: 13 }) + T(526, 262, 'forward current', {}) + T(352, 322, 'reverse (blocking)', {}) + T(530, 346, '0.7 V knee', {}) + T(352, 378, 'breakdown', { f: '#991b1b' }) + T(618, 322, 'volts', { a: 'end' }) + '<g id="dc">' + DY0.c + '</g>' + T(618, 378, DY0.txt, { a: 'end', id: 'dtxt' })) +
      '</svg>',
    parts: [
      { id: 'anode', name: 'Anode (positive terminal)', what: 'The metal contact and lead on the P side of the junction.', does: 'Current enters here when the diode conducts. For forward bias the anode must be more positive than the cathode by roughly 0.6 to 0.8 volts for silicon.', look: 'It is the lead at the plain end of an axial diode, away from the band. On the symbol it is the flat side of the triangle.' },
      { id: 'p-region', name: 'P-type silicon', what: 'Silicon doped with an acceptor such as boron, so it has many mobile holes (missing electrons that act like positive carriers).', does: 'Supplies holes to the junction when forward biased. Electrically neutral by itself because every hole is balanced by a fixed negative acceptor atom.', look: 'You cannot see it on a real diode, but it is the half of the die that connects to the anode.' },
      { id: 'depletion', name: 'Depletion region', what: 'A thin zone at the junction where holes and electrons have wandered across, met and cancelled, leaving only fixed charged atoms: negative on the P side, positive on the N side.', does: 'Those fixed charges create a built-in electric field pointing from N toward P that opposes further diffusion. Forward voltage shrinks this region so carriers can cross; reverse voltage widens it so almost nothing flows. It is the barrier that makes a diode a diode.', look: 'Slide the voltage in Explore and watch it thin out going forward and fatten going reverse.', calc: 'width ∝ √(built-in voltage + reverse voltage)' },
      { id: 'n-region', name: 'N-type silicon', what: 'Silicon doped with a donor such as phosphorus, so it has many free electrons.', does: 'Supplies electrons to the junction when forward biased. Holes and electrons recombine at the junction while the outside circuit keeps replacing them, so current flows continuously.', look: 'The half of the die that connects to the cathode.' },
      { id: 'cathode', name: 'Cathode (negative terminal)', what: 'The metal contact and lead on the N side.', does: 'Current leaves here when the diode conducts. In a rectifier the cathode is the output that goes positive.', look: 'The lead on the banded end. On the symbol it is the bar.' },
      { id: 'package', name: 'Package and die', what: 'A tiny silicon chip with metal contacts molded in epoxy, with leads for soldering.', does: 'Protects the die and carries heat away. Rectifier diodes turn their forward drop times current into heat: a 3 amp diode at 0.9 V is nearly 3 watts.', look: 'Small axial diodes are 1 to 3 amps. Stud, press-fit and disc packages bolt to a heat sink for tens or hundreds of amps.', calc: 'P = Vf × I' },
      { id: 'band', name: 'Cathode band', what: 'A painted ring near one end of the body.', does: 'Marks the cathode so you can fit the diode the right way round. Fit it backwards and the circuit sees an open (or the diode sees full reverse voltage).', look: 'Band = bar on the symbol = cathode. Large stud diodes may have a stud-polarity symbol or the letters R (reverse, stud is anode) or none.' },
      { id: 'symbol', name: 'Schematic symbol', what: 'A triangle pointing at a bar.', does: 'The triangle points the direction conventional (positive) current flows when the diode conducts. The bar is where it stops going the other way.', look: 'On drawings, look for the arrow direction before you decide which way a rectifier or freewheel diode is installed.' },
      { id: 'curve', name: 'I-V curve', what: 'A graph of current against the voltage across the diode.', does: 'Almost nothing flows until about 0.6 to 0.7 volts forward (the knee), then current climbs steeply while the voltage barely moves. In reverse it is nearly flat until breakdown, where current surges again. The red dot is where the diode is working right now. Note the voltage scale differs on each side.', look: 'This is why you size a series resistor, not the diode, to set the current.', calc: 'I = Is × (e^(V ÷ (n × 25.85 mV)) − 1)' }
    ],
    controls: [
      { id: 'V', label: 'Source voltage (through the series resistor)', min: -150, max: 12, step: 0.1, val: 5, unit: 'V' },
      { id: 'R', label: 'Series resistor', min: 10, max: 1000, step: 10, val: 100, unit: 'Ω' },
      { id: 'type', label: 'Diode type', type: 'select', val: 1, opts: [[1, 'Silicon rectifier, Vf about 0.7 V'], [2, 'Schottky, Vf about 0.3 V']] },
      { id: 'vbr', label: 'Reverse breakdown rating', type: 'select', val: 100, opts: [[50, '50 V'], [100, '100 V'], [400, '400 V'], [1000, '1000 V']] }
    ],
    calc: function (v) {
      var m = dsolve(v), vd = m.vd, I = m.i, st, cls, notes = []
      if (vd < -v.vbr + 0.5) { st = 'Reverse breakdown'; cls = 'bad'; notes.push('Breakdown: the junction is avalanching. Only the series resistor limits current here, and an ordinary rectifier is not built to live in this region. It will overheat or fail unless the energy is tiny.') }
      else if (I > 1e-3) { st = 'Forward conducting'; cls = 'good'; notes.push('The diode drop stays near ' + (v.type === 1 ? '0.7' : '0.3') + ' V even as current changes a lot. The series resistor sets the current: I = (source − drop) ÷ R.') }
      else if (I > 1e-5) { st = 'Just turning on (knee)'; cls = 'warn'; notes.push('Down in the knee the diode is only partly on. A meter in diode-test mode sends only about a milliamp, so it reads the knee voltage.') }
      else { st = 'Blocking'; cls = ''; notes.push('Blocking: only microscopic leakage flows. The whole source voltage appears across the diode, which is why the diode rating must exceed the peak reverse voltage.') }
      var P = Math.abs(vd * I), wrel = dw(vd, v.vbr) / 36 * 100
      return { rows: [['State', st, '', cls], ['Voltage across diode', vd, 'V'], ['Current through diode', Math.abs(I), 'A'], ['Diode heat', P, 'W', P > 1 ? 'warn' : ''], ['Voltage across resistor', Math.abs(v.V - vd), 'V'], ['Depletion width (zero bias = 100%)', wrel.toFixed(0) + '%']], notes: notes }
    },
    draw: function (svg, v, res, t) {
      var d = dyn(v, t)
      H(svg, 'dd', d.d); H(svg, 'dh', d.h); H(svg, 'de', d.e); H(svg, 'dc', d.c)
      var tx = E(svg, 'dtxt'); if (tx) tx.textContent = d.txt
    },
    formulas: [
      { name: 'Forward drop (rule of thumb)', eq: 'Vf ≈ 0.7 V (silicon),  ≈ 0.3 V (Schottky),  ≈ 1.8 to 3.3 V (LED)', why: 'Once past the knee, the junction voltage barely changes with current. Treat a conducting silicon diode as a 0.7 volt battery opposing the current for quick checks. Power rectifiers read closer to 0.9 to 1.2 V at rated current.', ex: 'A 12 V source, a 470 Ω resistor and a silicon diode: I = (12 − 0.7) ÷ 470 = 24 mA.' },
      { name: 'Current-limiting resistor', eq: 'R = (Vsource − Vf) ÷ I', vars: 'Vf diode drop, I wanted current', why: 'A diode has almost no resistance once on, so something else must limit the current. The resistor takes whatever voltage the diode does not.', ex: '5 V, 0.7 V diode, 10 mA wanted: R = 4.3 ÷ 0.01 = 430 Ω.' },
      { name: 'Diode heat', eq: 'P = Vf × I', why: 'This is the loss that heats a rectifier. In a bridge two diodes are always in series with the load, so the bridge loses about 2 × Vf × I.', ex: 'A 10 A load through a bridge: 2 × 1.0 V × 10 A = 20 W of heat. It needs a heat sink.' },
      { name: 'Ideal diode (Shockley) equation', eq: 'I = Is × (e^(V ÷ (n × Vt)) − 1),  Vt = kT ÷ q ≈ 25.85 mV at 300 K', vars: 'Is saturation current (tiny), n ideality factor about 1 to 2', why: 'Why the curve is exponential: every extra 60 mV or so makes the current ten times bigger. It also explains the drop falling about 2 mV per °C: hot diodes turn on at a slightly lower voltage.', ex: 'Going from 10 mA to 100 mA at 25 °C raises Vf only by about 60 mV.' },
      { name: 'Peak inverse voltage (PIV)', eq: 'PIV rating > Vpeak = Vrms × 1.414  (add margin, 2 to 3 times is common)', why: 'When a diode blocks, it sees the full reverse voltage. On 480 V ac the peak is 679 V, and switching spikes ride on top.', ex: '480 V rms gives 679 V peak. A 1000 V diode is a sensible minimum; a 1200 V one is better.' },
      { name: 'Depletion width', eq: 'W ∝ √(Vbi + Vreverse)', why: 'More reverse voltage pulls more carriers away from the junction, widening the insulating layer, until the field is so strong it breaks down.' }
    ],
    variations: [
      { name: 'Silicon rectifier diode', text: 'The workhorse: 1N400x for 1 amp up to stud and disc types for hundreds of amps. About 0.7 V near zero current, 1 V or more at rated current. Slow to turn off, so only good at line frequency up to a few kilohertz.', set: { type: 1, vbr: 1000 } },
      { name: 'Schottky diode', text: 'A metal-to-silicon junction instead of PN. Lower drop (0.2 to 0.45 V) and very fast, but low reverse voltage rating (often under 100 V for silicon) and more leakage that rises with heat. Used in low-voltage supplies and as freewheel diodes where efficiency matters.', set: { type: 2, vbr: 50, V: 5 } },
      { name: 'Fast and ultrafast recovery diode', text: 'Built to stop conducting quickly after the voltage reverses. They sit across IGBTs and in switching supplies, where a slow diode would conduct backwards for a moment and burn power.' },
      { name: 'Flyback (freewheel, suppression) diode', text: 'Placed backwards across a DC relay or contactor coil. When the switch opens the coil current has nowhere to go and the voltage reverses violently; the diode gives that current a path to die away. Without it the contact arcs. The tradeoff is that the relay drops out a little slower.' },
      { name: 'Zener, LED, TVS', text: 'Same junction idea, tuned for a different job: zeners are designed to run in reverse breakdown to hold a voltage, LEDs turn forward current into light, TVS diodes clamp surges in breakdown. See the LED and zener entry.', set: { V: -80, vbr: 50 } },
      { name: 'Reverse breakdown', text: 'Push a rectifier diode past its rated reverse voltage and it avalanches. Brief, low-energy breakdown can be survived, but a sustained one overheats a small spot and shorts the diode.', set: { V: -140, vbr: 100 } }
    ],
    field: [
      'Meter test: power off, discharge capacitors, then put the meter in diode-test mode. Red on anode and black on cathode should read about 0.5 to 0.8 V for silicon. Reversed should read OL (open).',
      'OL both ways means the diode is open. A low reading both ways (near zero, or the same small value in both directions) means it is shorted. Most failed rectifier diodes short.',
      'Test with one lead lifted when you can. Parallel paths in a circuit (a transformer winding, a resistor) can make an in-circuit reading lie.',
      'Resistance (ohms) mode is not a reliable diode test: many meters do not put out enough voltage to pass the knee. Diode-test mode supplies a fixed current of around a milliamp, so it reads the junction drop directly.',
      'Polarity: the band is the cathode. In a rectifier the cathode is the positive output. Installing one backwards on a DC supply gives a dead short through the diode or no output, depending on the circuit.',
      'A bridge or stud diode that is too hot to hold, discolored, or smells like burnt epoxy has been carrying too much current, has a loose heat sink, or its fan is dead. Check the heat-sink paste and mounting torque.',
      'A shorted diode usually opens a fuse or trips the breaker. Find out why before replacing: a single shorted diode often means a surge, a failed capacitor or an overloaded load.',
      'Never test or replace diodes live. The capacitors in rectifier circuits can hold dangerous voltage after power is removed; verify zero with a meter.'
    ],
    tour: [
      { title: 'What a diode does', focus: ['symbol', 'package'], zoom: false, text: 'A diode is a one-way valve for electric current. It lets current through in one direction and blocks it in the other. It is the part that turns alternating current into direct current, and it also protects coils and circuits from voltage spikes.' },
      { title: 'Two kinds of silicon', focus: ['p-region', 'n-region'], explode: 40, text: 'Inside is a tiny chip of silicon with two halves. The P side has been treated so it has holes, which behave like positive charges free to move. The N side has free electrons. Alone each half is just a poor conductor, and neither is charged overall.' },
      { title: 'The depletion region', focus: ['depletion'], explode: 30, text: 'Where the halves touch, electrons wander across and fill holes, leaving a thin layer with no free carriers. This layer is left with fixed positive atoms on the N side and fixed negative atoms on the P side, and that creates an electric field that holds everything else back. This is the barrier.' },
      { title: 'Forward bias', focus: ['anode', 'p-region', 'depletion', 'n-region', 'cathode'], explode: 20, text: 'Connect the positive voltage to the anode, the P side. The outside voltage pushes against the barrier, shrinking the depletion region. Past about seven tenths of a volt for silicon, holes and electrons stream into the junction and meet, while the circuit keeps feeding in more. Current flows freely, and the voltage across the diode stays around zero point seven volts.' },
      { title: 'Reverse bias', focus: ['depletion', 'curve'], explode: 20, text: 'Flip the voltage and the carriers are pulled away from the junction, so the depletion region widens and nothing can cross. Only a few billionths of an amp of leakage flows. The diode now has to hold the whole voltage across that thin layer.' },
      { title: 'Breakdown', focus: ['curve', 'depletion'], text: 'Push the reverse voltage high enough and the field in the depletion region becomes so strong that it rips carriers loose in an avalanche. Current surges. A rectifier diode must never be allowed to do this, which is why the voltage rating matters. Zener and surge-suppression diodes are made to do it safely.' },
      { title: 'Reading the package', focus: ['package', 'band', 'anode', 'cathode'], explode: 40, text: 'On a real diode the painted band marks the cathode, which matches the bar on the symbol. Current flows in at the anode and out of the banded end. Big diodes are bolted to a heat sink because forward voltage times current becomes heat.' },
      { title: 'How it fails', focus: ['package', 'curve'], zoom: false, text: 'A diode usually fails shorted, so it conducts both ways and blows a fuse, or burnt open so it conducts neither way. Test in diode-test mode with the power off. About half to eight tenths of a volt one way and open the other way is a good diode.' }
    ],
    summary: ['A diode conducts from anode to cathode when forward biased by about 0.7 V (silicon) and blocks in reverse.', 'The depletion region is the barrier: forward voltage shrinks it, reverse voltage widens it.', 'Once on, the drop is nearly constant, so a series resistor or the load sets the current.', 'Heat is Vf × I. Size heat sinks and ratings for peak reverse voltage with margin.', 'Test in diode-test mode with the power off. Good: about 0.5 to 0.8 V one way, OL the other way.'],
    quiz: [
      { q: 'Which end of a typical axial diode is the cathode?', opts: ['The end away from the band', 'The end with the band', 'Either end', 'The longer lead'], a: 1, why: 'The band matches the bar on the symbol and marks the cathode.' },
      { q: 'A 24 V source feeds a silicon diode and a 1 kΩ resistor in series, forward biased. About how much current flows?', opts: ['24 mA', '23.3 mA', '0.7 mA', '24 A'], a: 1, why: 'I = (24 − 0.7) ÷ 1000 = 23.3 mA. The diode takes about 0.7 V.' },
      { q: 'What happens to the depletion region when you increase the reverse voltage?', opts: ['It disappears', 'It stays the same', 'It gets wider', 'It becomes conductive'], a: 2, why: 'Reverse voltage pulls carriers away from the junction, widening the insulating layer.' },
      { q: 'A diode reads OL with the leads either way round in diode-test mode, out of circuit. It is…', opts: ['Good', 'Open (failed)', 'Shorted', 'A zener diode'], a: 1, why: 'A good diode reads a drop one way. OL both ways means open.' },
      { q: 'A bridge feeds 15 A of DC load current. Each diode drops about 1 V. About how much heat is the bridge making?', opts: ['15 W', '30 W', '7.5 W', '0.7 W'], a: 1, why: 'Two diodes conduct at a time: 2 × 1 V × 15 A = 30 W.' }
    ],
    assume: ['The I-V model is the textbook exponential with a fixed ideality factor and a simple hard avalanche knee; real diodes also have series resistance that makes Vf climb above 0.7 V at high current.', 'Leakage values (nanoamps for silicon, microamps for Schottky) are typical orders of magnitude, not a specific part.', 'Carrier animation is a cartoon: the real drift is slow and the carrier count is vastly larger.', 'Depletion width shown is not to scale and uses a compressed square-root curve so that it stays visible at 150 V.'],
    refs: [
      { t: 'Fluke: How to test diodes with a digital multimeter (diode-test mode readings, OL, shorted vs open)', u: 'https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-diodes' },
      { t: 'UT Austin EE462L: Diode bridge rectifier notes (ripple and conduction)', u: 'https://users.ece.utexas.edu/~kwasinski/_3_EE462L_Diode_Bridge_Rectifier.pdf' }
    ]
  })
})()
