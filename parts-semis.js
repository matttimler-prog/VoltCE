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
      T(40, 44, 'Die cross-section (greatly enlarged)', { b: 1, s: 13 }) +
      G('anode', '-24,-25', '<line x1="6" y1="155" x2="40" y2="155" stroke="#6b7280" stroke-width="5"/><rect x="40" y="100" width="15" height="110" fill="' + CU + '" stroke="#7c4a1d"/>' + T(40, 93, 'Anode (+)', { b: 1 })) +
      G('p-region', '-16,-25', '<rect x="55" y="100" width="175" height="110" fill="' + PF + '" stroke="#b45353"/>' + T(60, 232, 'P-type: holes ○', { f: '#991b1b' }) + '<g id="dh">' + DY0.h + '</g>') +
      G('n-region', '16,-25', '<rect x="230" y="100" width="175" height="110" fill="' + NF + '" stroke="#4f78c4"/>' + T(400, 232, 'N-type: electrons ●', { a: 'end', f: '#1e40af' }) + '<g id="de">' + DY0.e + '</g>') +
      G('depletion', '0,-38', '<g id="dd">' + DY0.d + '</g>' + T(230, 80, 'depletion region', { a: 'middle', s: 12 })) +
      G('cathode', '24,-25', '<rect x="405" y="100" width="15" height="110" fill="' + CU + '" stroke="#7c4a1d"/><line x1="420" y1="155" x2="446" y2="155" stroke="#6b7280" stroke-width="5"/>' + T(420, 93, 'Cathode (−)', { a: 'end', b: 1 })) +
      G('symbol', '24,-34', '<line x1="474" y1="140" x2="508" y2="140" stroke="' + DK + '" stroke-width="3"/><path d="M508 120 L508 160 L548 140 Z" fill="#fff" stroke="' + DK + '" stroke-width="3"/><line x1="548" y1="120" x2="548" y2="160" stroke="' + DK + '" stroke-width="4"/><line x1="548" y1="140" x2="582" y2="140" stroke="' + DK + '" stroke-width="3"/>' + T(474, 110, 'Symbol', { b: 1, s: 13 }) + T(474, 182, 'anode', {}) + T(582, 182, 'cathode', { a: 'end' }) + '<line x1="480" y1="198" x2="572" y2="198" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/>' + T(526, 216, 'conventional current', { a: 'middle', f: '#991b1b' }) + T(526, 232, 'flows with the arrow', { a: 'middle', f: '#991b1b' })) +
      G('package', '-10,30', '<line x1="20" y1="325" x2="106" y2="325" stroke="#9aa4b2" stroke-width="5"/><line x1="246" y1="325" x2="330" y2="325" stroke="#9aa4b2" stroke-width="5"/><rect x="100" y="295" width="150" height="60" rx="16" fill="' + DK + '" stroke="#0f172a"/><rect x="116" y="305" width="82" height="40" rx="6" fill="#475569" stroke="#cbd5e1" stroke-dasharray="4 3"/><rect x="128" y="316" width="30" height="18" fill="' + PF + '" stroke="#b45353"/><rect x="158" y="316" width="30" height="18" fill="' + NF + '" stroke="#4f78c4"/><line x1="106" y1="325" x2="128" y2="325" stroke="#cbd5e1" stroke-width="2"/><line x1="188" y1="325" x2="204" y2="325" stroke="#cbd5e1" stroke-width="2"/>' + T(175, 276, 'Axial package, cut away', { a: 'middle', b: 1, s: 13 }) + T(175, 378, 'epoxy body, silicon die inside', { a: 'middle' })) +
      G('band', '20,30', '<rect x="206" y="295" width="22" height="60" fill="#e5e7eb" stroke="#94a3b8"/>' + T(217, 290, 'band = cathode', { a: 'middle' })) +
      G('curve', '0,15', '<rect x="345" y="244" width="285" height="146" rx="6" fill="#fff" stroke="#cbd5e1"/><line x1="352" y1="330" x2="622" y2="330" stroke="#64748b" stroke-width="1.5"/><line x1="520" y1="250" x2="520" y2="382" stroke="#64748b" stroke-width="1.5"/>' + T(352, 262, 'I-V curve', { b: 1, s: 13 }) + T(526, 262, 'forward current', {}) + T(352, 322, 'reverse (blocking)', {}) + T(530, 346, '0.7 V knee', {}) + T(372, 372, 'breakdown', { f: '#991b1b' }) + T(618, 322, 'volts', { a: 'end' }) + '<g id="dc">' + DY0.c + '</g>' + T(618, 378, DY0.txt, { a: 'end', id: 'dtxt' })) +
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

  /* ====================================================================== 2. BRIDGE RECTIFIER + FILTER CAPACITOR */
  function bc(v) {
    var m = v.mode, f = v.f, vpk = v.V * Math.SQRT2, drop = m === 2 ? 1.4 : 0.7, vp = Math.max(vpk - drop, 0.5), C = v.C * 1e-6, dv = v.I / (m * f * C)
    var r = clamp(dv / vp, 0.01, 0.95), ths = Math.asin(1 - r), tc = (Math.PI / 2 - ths) / (2 * Math.PI * f)
    return { m: m, f: f, vpk: vpk, vp: vp, C: C, dv: dv, r: r, ths: ths, tc: tc, fr: m * f, valid: dv < vp * 0.5 }
  }
  function wave(u, m, r) {
    var ths = Math.asin(1 - r), th, src, out, on = false, sl
    if (m === 2) { th = Math.PI * fr(u * 2); src = Math.sin(th); sl = r / (Math.PI / 2 + ths); if (th < ths) out = 1 - sl * (th + Math.PI / 2); else if (th <= Math.PI / 2) { out = src; on = true } else out = 1 - sl * (th - Math.PI / 2) }
    else { th = 2 * Math.PI * fr(u); src = Math.max(0, Math.sin(th)); sl = r / (1.5 * Math.PI + ths); if (th < ths) out = 1 - sl * (th + 1.5 * Math.PI); else if (th <= Math.PI / 2) { out = src; on = true } else out = 1 - sl * (th - Math.PI / 2) }
    return { src: src, out: out, on: on }
  }
  var PPOS = [[50, 128], [50, 108], [95, 108], [95, 150], [120, 150], [190, 80], [190, 58], [420, 58], [420, 236], [190, 236], [190, 220], [260, 150], [285, 150], [285, 250], [50, 250], [50, 172]]
  var PNEG = [[50, 172], [50, 250], [285, 250], [285, 150], [260, 150], [190, 80], [190, 58], [420, 58], [420, 236], [190, 236], [190, 220], [120, 150], [95, 150], [95, 108], [50, 108], [50, 128]]
  var PCAP = [[340, 80], [340, 58], [420, 58], [420, 236], [340, 236], [340, 208]]
  function bdyn(v, t) {
    var c = bc(v), k, sp = [], op = [], u2, x, w, pw = ''
    for (k = 0; k <= 200; k++) { u2 = k / 100; w = wave(u2, c.m, c.r); x = 60 + u2 / 2 * 540; sp.push([x, 392 - w.src * 88]); op.push([x, 392 - w.out * 88]) }
    var u2c = fr(t / 5) * 2, wc = wave(u2c, c.m, c.r), xc = 60 + u2c / 2 * 540, pos = fr(u2c) < 0.5 || c.m === 1
    var panel = '<polygon points="' + polyStr(op) + ' 600,392 60,392" fill="#93c5fd" fill-opacity=".35"/><polyline points="' + polyStr(sp) + '" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/><polyline points="' + polyStr(op) + '" fill="none" stroke="' + BL + '" stroke-width="3" stroke-linejoin="round"/>'
    panel += '<line x1="397" y1="' + (392 - 88) + '" x2="397" y2="' + (392 - 88 * (1 - c.r) - 2) + '" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/><line x1="397" y1="' + (392 - 88 * (1 - c.r)) + '" x2="397" y2="' + (392 - 90) + '" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/>'
    panel += '<line x1="' + xc.toFixed(1) + '" y1="296" x2="' + xc.toFixed(1) + '" y2="392" stroke="#0f172a" stroke-width="1.2" stroke-dasharray="3 3"/><circle cx="' + xc.toFixed(1) + '" cy="' + (392 - wc.out * 88).toFixed(1) + '" r="5" fill="' + RD + '" stroke="#fff" stroke-width="1.5"/>'
    var flow = wc.on ? pdots(pos ? PPOS : PNEG, 14, t * 0.45, 3.6, RD, 0.95) : pdots(PCAP, 6, t * 0.35, 3.6, '#1d4ed8', 0.9)
    var on = [wc.on && pos, wc.on && !pos && c.m === 2, wc.on && !pos && c.m === 2, wc.on && pos && c.m === 2]
    return { panel: panel, flow: flow, cy: 200 - wc.out * 104, ch: wc.out * 104, d: on, half: c.m === 1, txt: 'ripple about ' + U(c.dv, 'V') + ' p-p at ' + c.fr + ' Hz' }
  }
  var BD0 = { V: 24, I: 1, C: 4700, f: 60, mode: 2 }, BY0 = bdyn(BD0, 0)
  function dsI(id, cx, cy, rot) { return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')"><path id="' + id + '" d="M-11 -11 L11 0 L-11 11 Z" fill="#fff" stroke="' + DK + '" stroke-width="2"/><line x1="11" y1="-11" x2="11" y2="11" stroke="' + DK + '" stroke-width="3"/></g>' }
  PARTS.add({
    id: 'bridge-rectifier', group: GRP, name: 'Bridge rectifier and filter capacitor',
    tag: 'Four diodes that turn AC into pulsing DC, and a capacitor that smooths the pulses into usable DC. It is the front end of nearly every power supply and VFD.',
    keywords: 'bridge rectifier full wave half wave filter capacitor ripple 120 hz dc bus power supply six pulse vfd inrush heat sink',
    svg: '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + MK +
      T(14, 26, 'Full-wave bridge with filter capacitor', { b: 1, s: 13 }) +
      G('ac-in', '-8,0', '<circle cx="50" cy="150" r="22" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><path d="M36 150 q7 -14 14 0 t14 0" fill="none" stroke="' + BL + '" stroke-width="2.5"/><polyline points="' + polyStr(PPOS.slice(0, 5)) + '" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="' + polyStr(PNEG.slice(0, 5)) + '" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + T(14, 204, 'AC in', { b: 1 }) + T(14, 218, '(60 Hz)')) +
      G('bridge-a', '-22,-14', '<polyline points="120,150 190,80" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="190,220 260,150" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + dsI('d1', 155, 115, -45) + dsI('d4', 225, 185, -45) + T(112, 108, 'D1', { b: 1 }) + T(236, 208, 'D4', { b: 1 })) +
      G('bridge-b', '22,14', '<polyline points="260,150 190,80" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="190,220 120,150" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + dsI('d2', 225, 115, -135) + dsI('d3', 155, 185, -135) + T(238, 108, 'D2', { b: 1 }) + T(110, 208, 'D3', { b: 1 })) +
      G('dc-bus', '0,0', '<polyline points="190,80 190,58 420,58" fill="none" stroke="' + DK + '" stroke-width="2.5"/><path d="M190 220 V236 H279 q6 -12 12 0 H420" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="285,150 285,250 50,250 50,172" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + T(198, 50, 'DC +', { b: 1, f: '#b91c1c' }) + T(198, 232, 'DC −', { b: 1, f: '#1d4ed8' })) +
      G('cap', '0,-16', '<line x1="340" y1="58" x2="340" y2="80" stroke="' + DK + '" stroke-width="2.5"/><line x1="340" y1="208" x2="340" y2="236" stroke="' + DK + '" stroke-width="2.5"/><rect x="312" y="80" width="56" height="128" rx="8" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><rect x="312" y="80" width="9" height="128" fill="#94a3b8"/><rect id="cfill" x="324" y="' + BY0.cy.toFixed(1) + '" width="38" height="' + BY0.ch.toFixed(1) + '" fill="#60a5fa" fill-opacity=".7"/><rect x="312" y="80" width="56" height="128" rx="8" fill="none" stroke="#475569" stroke-width="2"/>' + T(340, 72, '+', { a: 'middle', b: 1, s: 15, f: '#b91c1c' }) + T(340, 46, 'Filter capacitor', { a: 'middle', b: 1 }) + T(336, 150, 'C', { a: 'middle', s: 16, b: 1 })) +
      G('load', '6,0', '<line x1="420" y1="58" x2="420" y2="92" stroke="' + DK + '" stroke-width="2.5"/><polyline points="420,92 410,100 430,114 410,128 430,142 410,156 430,170 420,178 420,236" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + T(438, 138, 'Load', { b: 1 }) + T(438, 154, '(draws I)')) +
      G('package', '0,0', '<text x="548" y="48" font-size="13" font-weight="700" text-anchor="middle" fill="' + INK + '">Bridge package, cutaway</text><line x1="512" y1="170" x2="512" y2="212" stroke="#9aa4b2" stroke-width="5"/><line x1="538" y1="170" x2="538" y2="212" stroke="#9aa4b2" stroke-width="5"/><line x1="564" y1="170" x2="564" y2="212" stroke="#9aa4b2" stroke-width="5"/><line x1="590" y1="170" x2="590" y2="212" stroke="#9aa4b2" stroke-width="5"/><rect x="496" y="62" width="108" height="108" rx="10" fill="' + DK + '" stroke="#0f172a"/><rect x="504" y="70" width="92" height="92" rx="6" fill="#475569" stroke="#cbd5e1" stroke-dasharray="4 3"/><rect x="512" y="78" width="20" height="20" fill="' + PF + '" stroke="#b45353"/><rect x="568" y="78" width="20" height="20" fill="' + NF + '" stroke="#4f78c4"/><rect x="512" y="134" width="20" height="20" fill="' + NF + '" stroke="#4f78c4"/><rect x="568" y="134" width="20" height="20" fill="' + PF + '" stroke="#b45353"/><circle cx="550" cy="116" r="11" fill="#f4f6f8" stroke="#94a3b8" stroke-width="2"/><path d="M532 88 H568 M522 98 V134 M578 98 V134 M532 144 H568" fill="none" stroke="' + CU + '" stroke-width="3"/>' + T(512, 232, '~', { a: 'middle', b: 1, s: 15 }) + T(538, 232, '+', { a: 'middle', b: 1, s: 15, f: '#b91c1c' }) + T(564, 232, '−', { a: 'middle', b: 1, s: 15, f: '#1d4ed8' }) + T(590, 232, '~', { a: 'middle', b: 1, s: 15 }) + T(550, 252, 'four dies, bolt hole, 4 pins', { a: 'middle' })) +
      G('ripple', '0,6', '<rect x="14" y="266" width="612" height="146" rx="6" fill="#fff" stroke="#cbd5e1"/><line x1="60" y1="392" x2="602" y2="392" stroke="#64748b" stroke-width="1.5"/><line x1="60" y1="296" x2="60" y2="392" stroke="#64748b" stroke-width="1.5"/>' + T(22, 284, 'dashed = rectified input, blue = capacitor voltage', { s: 12 }) + T(54, 396, '0', { a: 'end' }) + T(618, 284, BY0.txt, { a: 'end', b: 1, id: 'rtxt', f: '#991b1b' }) + T(404, 345, 'ripple ΔV', { f: '#991b1b', b: 1 }) + '<g id="wd">' + BY0.panel + '</g>') +
      '<g id="bflow">' + BY0.flow + '</g></svg>',
    parts: [
      { id: 'ac-in', name: 'AC input', what: 'The alternating voltage source, here 60 Hz, connected to the two AC (~) terminals of the bridge.', does: 'Pushes current one way for half a cycle and the other way for the next half. The bridge steers both half-cycles through the load in the same direction.', look: 'Wire to the two terminals marked ~ or AC. They have no polarity. A transformer secondary, a 120 V line or a pair of lines of a drive input all work.' },
      { id: 'bridge-a', name: 'Diodes D1 and D4 (positive half-cycle)', what: 'Two of the four diodes. One connects the top AC terminal to DC+, the other connects DC- to the other AC terminal.', does: 'When the first AC terminal is positive, D1 and D4 are forward biased and the current goes in through D1, through the load, and back out through D4. D2 and D3 are reverse biased and block.', look: 'Each diode drops about 0.7 to 1 volt, so the DC output sits about 1.4 to 2 volts below the AC peak.' },
      { id: 'bridge-b', name: 'Diodes D2 and D3 (negative half-cycle)', what: 'The other two diodes, wired in the opposite sense.', does: 'When the AC polarity flips, D2 and D3 take over. The current from the other AC terminal goes in through D2, through the load in the same direction as before, and back through D3. This is what makes it full-wave.', look: 'Open one diode and the bridge degenerates toward half-wave: the hum drops to 60 Hz and the output sags.' },
      { id: 'dc-bus', name: 'DC output (DC+ and DC-)', what: 'The two output terminals marked + and -, and the wires that carry the rectified voltage.', does: 'Delivers pulsing DC. Current always enters the load at DC+ and returns at DC-, in both half-cycles.', look: 'In a VFD this is the DC bus. Never connect the bridge output backwards on a capacitor: the polarity matters.' },
      { id: 'cap', name: 'Filter capacitor', what: 'An electrolytic capacitor across the DC output.', does: 'Charges to the peak of each pulse, then supplies the load while the rectified voltage dips between peaks. Bigger capacitance or lighter load means less droop (ripple).', look: 'Polarity stripe marks the negative. Bulged top, leaking brown fluid or a hot can means it is failing. Electrolytic capacitors dry out over years, and heat shortens their life.', calc: 'ripple ΔV ≈ I ÷ (f × C), where f is the ripple frequency (120 Hz here)' },
      { id: 'load', name: 'Load', what: 'Whatever draws the DC current: a circuit, a motor-drive inverter, a battery charger.', does: 'Sets the current that drains the capacitor between pulses. More load current means more ripple.', look: 'Ripple is worst at full load, so measure it at full load.' },
      { id: 'package', name: 'Bridge package', what: 'Four diode dies and a copper frame molded in epoxy or a metal case, with four pins and often a center bolt hole.', does: 'One component instead of four diodes. The bolt hole lets you clamp it to a heat sink, because it dissipates about two diode drops times the load current.', look: 'The pins are marked +, − and two ~ (AC). Markings differ by package; read the case or datasheet. Apply thermal paste and torque the screw.', calc: 'P ≈ 2 × Vf × I' },
      { id: 'ripple', name: 'Ripple waveform', what: 'A graph of the rectified input (dashed) and the capacitor voltage (blue).', does: 'The capacitor only gets topped up near the peak of each pulse, then discharges slowly into the load. The remaining sawtooth is ripple. The red marker is its peak-to-peak size, and the dot sweeps along the picture to show when current is flowing.', look: 'On a scope, look at the DC output with the scope in AC coupling. On a meter, the AC volts reading on the DC output is the RMS ripple.', calc: 'ΔV ≈ I ÷ (f × C)' }
    ],
    controls: [
      { id: 'V', label: 'AC input (volts rms)', min: 12, max: 240, step: 1, val: 24, unit: 'V' },
      { id: 'I', label: 'Load current', min: 0.1, max: 10, step: 0.1, val: 1, unit: 'A' },
      { id: 'C', label: 'Filter capacitance', min: 100, max: 22000, step: 100, val: 4700, unit: 'µF' },
      { id: 'f', label: 'Line frequency', type: 'select', val: 60, opts: [[50, '50 Hz'], [60, '60 Hz']] },
      { id: 'mode', label: 'Rectifier type', type: 'select', val: 2, opts: [[1, 'Half-wave (one diode)'], [2, 'Full-wave bridge (four diodes)']] }
    ],
    calc: function (v) {
      var c = bc(v), pct = c.dv / c.vp * 100, cn = v.I / (c.m * v.f * 0.05 * c.vp) * 1e6, avg = c.vp - Math.min(c.dv, c.vp) / 2, ip = v.I / (c.m * v.f * c.tc), notes = []
      if (!c.valid) notes.push('The ripple is so large that the simple formula is only a rough guide. The capacitor is too small for this load: the output droops to a fraction of the peak.')
      else notes.push('Rule of thumb: for about 5% ripple use C = I ÷ (f × 0.05 × Vpeak). More capacitor gives less ripple but short, tall current pulses through the diodes and the supply wiring.')
      if (c.m === 1) notes.push('Half-wave: the capacitor is refilled once per cycle, so the ripple is twice as big for the same C and the ripple frequency is the line frequency.')
      return { rows: [['AC peak voltage', c.vpk, 'V'], ['DC peak after diode drops', c.vp, 'V'], ['Ripple frequency', c.fr, 'Hz'], ['Ripple ΔV (peak to peak)', c.dv, 'V', pct > 20 ? 'bad' : pct > 8 ? 'warn' : 'good'], ['Ripple as % of DC', pct.toFixed(1) + '%', '', pct > 20 ? 'bad' : pct > 8 ? 'warn' : 'good'], ['Average DC output', avg, 'V'], ['Diode conducts for', c.tc * 1000, 'ms per pulse'], ['Charging pulse (average while on)', ip, 'A', ip > v.I * 8 ? 'warn' : ''], ['Heat in the diodes', (c.m === 2 ? 2 : 1) * 0.9 * v.I, 'W'], ['Each diode must block', c.m === 2 ? c.vpk : 2 * c.vpk, 'V peak'], ['Capacitance for 5% ripple', cn, 'µF']], notes: notes }
    },
    draw: function (svg, v, res, t) {
      var d = bdyn(v, t), i
      H(svg, 'wd', d.panel); H(svg, 'bflow', d.flow); A(svg, 'cfill', 'y', d.cy.toFixed(1)); A(svg, 'cfill', 'height', d.ch.toFixed(1))
      var tx = E(svg, 'rtxt'); if (tx) tx.textContent = d.txt
      for (i = 0; i < 4; i++) { var on = d.d[i] && !(d.half && i > 0); A(svg, 'd' + (i + 1), 'fill', on ? '#fde68a' : '#fff'); A(svg, 'd' + (i + 1), 'stroke', on ? RD : DK); var g = E(svg, 'd' + (i + 1)); if (g && g.parentNode) g.parentNode.setAttribute('opacity', d.half && i > 0 ? '0.25' : '1') }
    },
    formulas: [
      { name: 'DC peak out of a bridge', eq: 'Vpeak,dc = Vrms × 1.414 − 2 × Vf (full-wave bridge)', vars: 'Vf diode drop, 0.7 to 1 V', why: 'The capacitor charges to the AC peak minus two diode drops (one on the way in, one on the way back out).', ex: '120 V rms: peak 169.7 V. Minus 1.4 V = about 168 V DC with no load.' },
      { name: 'Ripple voltage', eq: 'ΔV ≈ I ÷ (f × C),   f = 120 Hz full-wave on 60 Hz (100 Hz on 50 Hz), 60 Hz half-wave', vars: 'I load current (A), C farads, ΔV peak-to-peak volts', why: 'Between pulses the capacitor alone feeds the load, so its voltage falls as charge leaves: ΔV = I × t ÷ C, with t about one ripple period (1 ÷ f). More current, less capacitance or slower refilling all mean more ripple.', ex: '2 A, 4700 µF, full-wave 60 Hz: ΔV = 2 ÷ (120 × 0.0047) = 3.5 V p-p.' },
      { name: 'Capacitor for a target ripple', eq: 'C ≈ I ÷ (f × ΔV)', why: 'Rearranged ripple formula. Pick the ripple you can tolerate, then size C. Ripple current also heats the capacitor, so check its ripple-current rating.', ex: '2 A, 120 Hz, allow 1 V: C = 2 ÷ 120 = 16,700 µF.' },
      { name: 'Ripple frequency', eq: 'fripple = (number of pulses per cycle) × fline',  why: 'Half-wave: 1 pulse. Single-phase bridge: 2. Three-phase six-diode bridge: 6, so 360 Hz on a 60 Hz supply. Higher ripple frequency is easier to filter.', ex: 'A VFD input bridge on 60 Hz has 360 Hz ripple on its DC bus.' },
      { name: 'Diode ratings', eq: 'Peak reverse voltage ≥ Vpeak (bridge) with margin;  average current ≈ I ÷ 2 per diode (bridge);  surge rating IFSM above the start-up inrush', why: 'In a bridge each diode carries half the DC current on average, but in short, tall pulses. Half-wave with a capacitor puts about twice the peak on the diode.', ex: 'A 10 A load: each diode averages 5 A, but a 25 A bridge is a sensible choice to survive the pulses and heat.' },
      { name: 'Bridge heat', eq: 'P ≈ 2 × Vf × I', why: 'Two diodes are always in series with the load. This sets heat-sink size.', ex: '12 A × 2 × 1.0 V = 24 W.' }
    ],
    variations: [
      { name: 'Half-wave vs full-wave', text: 'A single diode passes only the positive half-cycles: half the pulses, half the average output and double the ripple at the same capacitance. A bridge uses every half-cycle. Use the Rectifier type selector to see the ripple double.', set: { mode: 1 } },
      { name: 'Center-tap full-wave', text: 'Two diodes and a transformer with a center-tapped secondary. Only one diode drops voltage at a time, so it wastes less in low-voltage, high-current supplies, but the transformer is bigger.' },
      { name: 'Three-phase six-pulse bridge', text: 'Six diodes make the input stage of most VFDs. The DC bus sits near 1.35 times the line-to-line RMS (about 650 V on 480 V) and the ripple is 360 Hz on 60 Hz, so the bus capacitors are smaller than a single-phase design would need.' },
      { name: 'Capacitor-input vs choke-input', text: 'A capacitor right after the bridge gives the highest voltage and the peaky current pulses. Put an inductor (DC choke or line reactor) before the capacitor and the current pulses spread out, with lower harmonics and a lower peak current.' },
      { name: 'Half the ripple, more capacitance', text: 'Try raising C and watch the ripple drop and the conduction time shrink: the diode pulse becomes narrower and taller. That is why large filter capacitors make poor power factor and heavy harmonics.', set: { C: 15000 } },
      { name: '50 Hz supply', text: 'Everything works the same, but the ripple frequency is 100 Hz and the ripple is about 20% larger for the same capacitance because the gaps between peaks are longer.', set: { f: 50 } }
    ],
    field: [
      'Bridge test (power off, capacitor discharged, bridge disconnected if possible): red on an AC terminal and black on +, and red on − with black on an AC terminal should each read a diode drop. Reversed leads should read OL.',
      'AC to AC should read OL both ways. + to − should read OL one way and roughly two diode drops the other way (two diodes in series). Any pair reading near zero means a shorted diode.',
      'A blown input fuse and a tripped breaker on a power-up usually mean a shorted diode or a shorted capacitor. Look for a cracked case or discolored epoxy.',
      'One open diode: output voltage looks lower, and ripple doubles and moves to 60 Hz. You hear more hum from the transformer. Put a scope or an AC-volts meter on the DC output to see it.',
      'Heat sinks: use thermal paste, torque the screw, and keep air moving. Bridges run hot by design; derate at high ambient. A discolored board under the bridge says it ran hot for a long time.',
      'Surge: an empty capacitor looks like a short when you first power up, so the inrush is many times the running current. Drives use a pre-charge resistor or an NTC thermistor; if it fails, the bridge takes the hit.',
      'Snubbers and MOVs: an RC snubber across the AC input or a MOV tames voltage spikes from the line that could exceed the diode rating. A snubber resistor that has burnt or a MOV that has cracked has absorbed a surge.',
      'Why drives and dimmers make harmonics: a capacitor-input rectifier only draws current at the voltage peaks, so the line current is a series of narrow spikes, not a sine wave. The spikes are rich in odd harmonics that heat neutrals and transformers. Line reactors and DC chokes reduce them.',
      'Safety: a DC bus capacitor can hold lethal voltage for minutes. Wait for the drive manufacturer\'s stated discharge time, and verify zero volts with a rated meter at the DC bus terminals before touching.'
    ],
    tour: [
      { title: 'What a bridge rectifier does', focus: ['ac-in', 'bridge-a', 'bridge-b', 'dc-bus'], zoom: false, text: 'Alternating current reverses direction a hundred and twenty times a second on a sixty hertz line. Most electronics, and the inside of a variable frequency drive, need current that flows one way only. A bridge rectifier is four diodes arranged so that current always goes through the load in the same direction.' },
      { title: 'The first half-cycle', focus: ['ac-in', 'bridge-a', 'dc-bus', 'load'], zoom: false, text: 'When the top terminal of the source is positive, current enters diode one, goes up to the DC plus rail, through the load, returns on the DC minus rail and leaves through diode four. Diodes two and three are reverse biased and stay out of the way. Watch the red dots in Explore.' },
      { title: 'The second half-cycle', focus: ['bridge-b', 'dc-bus', 'load'], explode: 20, zoom: false, text: 'When the source flips polarity, diodes two and three take over. The current still enters the DC plus rail and goes through the load in the same direction. The AC has been folded over so every half-cycle becomes a positive pulse. That is called full-wave rectification.' },
      { title: 'Pulses are not smooth DC', focus: ['ripple'], explode: 20, text: 'The output is not steady DC yet. It rises to the peak and falls back to zero a hundred and twenty times a second. That is the dashed line in the graph. Most loads need something steadier.' },
      { title: 'The filter capacitor', focus: ['cap', 'load'], explode: 30, text: 'A big capacitor across the output charges up to the peak voltage during each pulse. Between pulses it supplies the load. The voltage only sags a little before the next pulse tops it up again. The remaining sawtooth is called ripple.' },
      { title: 'Ripple and the formula', focus: ['ripple', 'cap'], explode: 20, text: 'The ripple size in volts is about the load current divided by the ripple frequency times the capacitance. With full-wave rectification on sixty hertz the ripple frequency is one hundred twenty hertz. Double the capacitor and the ripple halves. Double the load and the ripple doubles.' },
      { title: 'The package and the heat', focus: ['package'], explode: 20, zoom: false, text: 'Most bridges are four dies in one molded block with four pins: two AC and a plus and a minus. Two diodes always conduct in series with the load, so the heat is about two diode drops times the current. Bolt big ones to a heat sink with thermal paste.' },
      { title: 'How it fails', focus: ['bridge-a', 'bridge-b', 'cap'], explode: 30, text: 'A diode fails shorted and trips the breaker, or fails open and the ripple doubles with a loud hum. An old capacitor dries out, loses capacitance and the ripple grows. Test each diode path with the meter in diode mode with the power off and the capacitor discharged.' }
    ],
    summary: ['A bridge of four diodes steers both halves of the AC cycle through the load in one direction (full-wave).', 'Full-wave on 60 Hz gives 120 Hz ripple; a single diode gives only 60 Hz and twice the ripple.', 'Filter capacitor ripple: ΔV ≈ I ÷ (f × C).', 'Bridge heat ≈ 2 × Vf × I; the capacitor charges only at the peaks, which makes current spikes and harmonics.', 'Failed bridges usually short and blow fuses; an open diode and a tired capacitor show up as hum and ripple.'],
    quiz: [
      { q: 'A full-wave bridge is fed from a 60 Hz supply. What is the ripple frequency on the DC output?', opts: ['30 Hz', '60 Hz', '120 Hz', '240 Hz'], a: 2, why: 'Both half-cycles produce a pulse, so two pulses per cycle: 2 × 60 = 120 Hz.' },
      { q: 'A bridge supplies 2 A to a load through a 4700 µF capacitor on 60 Hz. About how much ripple (peak to peak)?', opts: ['0.4 V', '3.5 V', '7 V', '35 V'], a: 1, why: 'ΔV = I ÷ (f × C) = 2 ÷ (120 × 0.0047) = 3.5 V.' },
      { q: 'A bridge feeds 12 A of DC. Roughly how much heat is it making, with 1 V per diode?', opts: ['12 W', '24 W', '6 W', '48 W'], a: 1, why: 'Two diodes are in series with the load at any moment: 2 × 1 V × 12 A = 24 W.' },
      { q: 'One diode in a bridge opens. What do you see on the DC output?', opts: ['No change', 'Ripple at 60 Hz and larger ripple', 'Higher DC voltage', 'Ripple at 240 Hz'], a: 1, why: 'The bridge only works on half the cycles, so the pulses are half as frequent and the capacitor droops further.' },
      { q: 'What is the main reason a capacitor-input rectifier causes harmonics?', opts: ['The diodes are non-linear and it hums', 'The capacitor only charges at the voltage peaks, so current flows in narrow spikes', 'The transformer saturates', 'The frequency doubles'], a: 1, why: 'Narrow current pulses at the peaks are far from a sine wave, and so contain many odd harmonics.' }
    ],
    assume: ['Ideal diodes with a fixed drop (0.7 V each) and an ideal source with no impedance; real source impedance spreads the charging pulse.', 'Ripple uses the textbook linear-discharge approximation; the animated waveform draws the same sawtooth and does not solve the exact RC curve.', 'Load is a constant current. A resistive load gives slightly less ripple than the formula because the current falls as the voltage sags.', 'Charging pulse average is the charge per cycle divided by the conduction time; the true peak is higher, often two to three times higher.', 'Pin order on the package drawing is for illustration; real packages differ.'],
    refs: [
      { t: 'UT Austin EE462L: Capacitor-filtered diode bridge rectifier (ripple, conduction interval, peak current)', u: 'https://users.ece.utexas.edu/~kwasinski/_3_EE462L_Diode_Bridge_Rectifier.pdf' },
      { t: 'Fluke: How to test diodes with a digital multimeter', u: 'https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-diodes' }
    ]
  })

  /* ====================================================================== 3. LED AND ZENER */
  var E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1]
  function e24up(r) { if (!(r > 0)) return 0; var d = Math.pow(10, Math.floor(Math.log(r) / Math.LN10)), m = r / d; for (var i = 0; i < E24.length; i++) if (E24[i] >= m - 1e-9) return E24[i] * d; return 10 * d }
  function lsolve(v) {
    var vf = v.led, head = v.Vs - vf, Rc = head > 0.05 ? head / (v.If / 1000) : 0, Rs = e24up(Rc), I = Rs > 0 ? head / Rs : 0
    return { vf: vf, head: head, Rc: Rc, Rs: Rs, I: I, P: Rs > 0 ? head * I : 0, b: clamp(I / 0.03, 0, 1) }
  }
  function lzsolve(v) {
    var vz = v.vz, nz = 0.04 * vz + 0.1, lo = 0, hi = v.Vs, k, mid, f
    for (k = 0; k < 80; k++) { mid = (lo + hi) / 2; f = 0.005 * Math.exp(Math.min((mid - vz) / nz, 60)) + mid / v.RL - (v.Vs - mid) / v.Rs; if (f > 0) hi = mid; else lo = mid }
    var vo = (lo + hi) / 2, iz = 0.005 * Math.exp(Math.min((vo - vz) / nz, 60)), is = (v.Vs - vo) / v.Rs, il = vo / v.RL
    return { vo: vo, iz: iz, is: is, il: il, nz: nz, vz: vz }
  }
  function lcol(vf) { return vf < 2 ? ['#ef4444', '#fca5a5'] : vf < 2.5 ? ['#f59e0b', '#fde68a'] : vf < 3.15 ? ['#3b82f6', '#93c5fd'] : ['#94a3b8', '#f1f5f9'] }
  function zx(vr) { return 560 - Math.min(vr, 24.5) / 24.5 * 120 }
  function zy(i) { return i >= 0 ? 110 - Math.min(i, 0.12) / 0.12 * 46 : 110 + Math.min(-i, 0.12) / 0.12 * 112 }
  var LPATH = [[40, 318], [40, 290], [110, 290], [170, 290], [230, 290], [230, 312], [230, 350], [230, 380], [40, 380], [40, 328]]
  var ZMAIN = [[345, 318], [345, 290], [380, 290], [440, 290], [470, 290]], ZZEN = [[470, 290], [470, 306], [470, 340], [470, 380]], ZLD = [[470, 290], [560, 290], [560, 310], [560, 352], [560, 380]], ZRET = [[560, 380], [470, 380], [345, 380], [345, 328]]
  function nD(i, mx) { return i < 5e-5 ? 0 : Math.max(1, Math.round(clamp(i / mx, 0, 1) * 8)) }
  function lzdyn(v, t) {
    var L = lsolve(v), Z = lzsolve(v), k, rays = '', col = lcol(v.led), ang, len, zc = '', pts = [], vr, vmax = Math.min(24.5, Z.vz + 6 * Z.nz)
    for (k = 0; k < 7; k++) { ang = (-155 + k * 50 / 1) * Math.PI / 180 * 0.5 - Math.PI / 2 + 0.52 * 0 ; ang = (-90 + (k - 3) * 22) * Math.PI / 180; len = 14 + 52 * L.b; rays += '<line x1="' + (135 + 12 * Math.cos(ang)).toFixed(1) + '" y1="' + (102 + 12 * Math.sin(ang)).toFixed(1) + '" x2="' + (135 + (12 + len) * Math.cos(ang)).toFixed(1) + '" y2="' + (102 + (12 + len) * Math.sin(ang)).toFixed(1) + '" stroke="' + col[0] + '" stroke-width="3" stroke-linecap="round" opacity="' + (L.b * 0.9).toFixed(2) + '"/>' }
    for (k = 0; k <= 60; k++) { vr = vmax * (1 - k / 60); pts.push([zx(vr), zy(-(0.005 * Math.exp(Math.min((vr - Z.vz) / Z.nz, 5)) + 1e-7))]) }
    for (k = 1; k <= 30; k++) { var vv = k / 30 * 0.8; pts.push([560 + vv * 45, zy(0.01 * Math.exp((vv - 0.7) / 0.0259))]) }
    zc = '<polyline points="' + polyStr(pts) + '" fill="none" stroke="' + BL + '" stroke-width="3" stroke-linejoin="round"/><circle cx="' + zx(Z.vo).toFixed(1) + '" cy="' + zy(-Z.iz).toFixed(1) + '" r="6" fill="' + RD + '" stroke="#fff" stroke-width="2"/>'
    var lsp = t * 0.5
    return {
      rays: rays, lensFill: col[1], lensOp: 0.35 + 0.4 * L.b, zc: zc, glow: L.b * 0.5,
      dl: pdots(LPATH, nD(L.I, 0.03), lsp, 3.4, RD, 0.95),
      dz: pdots(ZMAIN, nD(Z.is, 0.06), lsp, 3.4, RD, 0.95) + pdots(ZZEN, nD(Z.iz, 0.06), lsp + 0.3, 3.4, '#b45309', 0.95) + pdots(ZLD, nD(Z.il, 0.06), lsp + 0.5, 3.4, RD, 0.95) + pdots(ZRET, nD(Z.is, 0.06), lsp + 0.1, 3.4, RD, 0.95),
      tl: L.Rs > 0 ? 'R = ' + U(L.Rs, 'Ω') + ', LED current ' + U(L.I, 'A') : 'supply is below the LED voltage: no light',
      tz: 'Vout = ' + U(Z.vo, 'V') + ', Iz = ' + U(Z.iz, 'A') + ', Pz = ' + U(Z.vo * Z.iz, 'W')
    }
  }
  var LZ0 = { Vs: 12, led: 1.9, If: 15, vz: 5.1, Rs: 330, RL: 1000 }, LY0 = lzdyn(LZ0, 0)
  PARTS.add({
    id: 'led-zener', group: GRP, name: 'LED and zener diode',
    tag: 'Two diodes used on purpose: the LED turns a small forward current into light, and the zener holds a steady voltage by running in reverse breakdown. Both need a series resistor.',
    keywords: 'led light emitting diode zener regulator current limiting resistor shunt reference breakdown voltage regulation',
    svg: '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + MK +
      T(14, 28, '5 mm LED, cutaway', { b: 1, s: 13 }) + T(228, 28, 'Zener diode, cutaway', { b: 1, s: 13 }) +
      G('led-leads', '0,12', '<line x1="85" y1="160" x2="85" y2="236" stroke="#9aa4b2" stroke-width="5"/><line x1="135" y1="160" x2="135" y2="216" stroke="#9aa4b2" stroke-width="5"/><path d="M48 150 H172 V160 H48 Z" fill="#fff" fill-opacity=".7" stroke="#7f1d1d"/><rect x="164" y="150" width="8" height="10" fill="#94a3b8"/>' + T(78, 214, 'Anode (+)', { a: 'end', b: 1 }) + T(78, 228, 'long leg', { a: 'end' }) + T(142, 196, 'Cathode (−)', { b: 1 }) + T(142, 210, 'short leg')) +
      G('led-lens', '0,-12', '<path id="lens" d="M60 150 V90 Q60 48 110 48 Q160 48 160 90 V150 Z" fill="' + LY0.lensFill + '" fill-opacity="' + LY0.lensOp.toFixed(2) + '" stroke="#7f1d1d" stroke-width="2"/><g id="rays">' + LY0.rays + '</g>' + T(14, 70, 'Epoxy lens', { b: 1 }) + T(14, 84, 'light out the top')) +
      G('led-die', '24,0', '<line x1="85" y1="98" x2="85" y2="150" stroke="#9aa4b2" stroke-width="5"/><rect x="79" y="96" width="12" height="5" fill="#9aa4b2"/><line x1="135" y1="114" x2="135" y2="150" stroke="#9aa4b2" stroke-width="5"/><path d="M118 94 L124 114 H146 L152 94 Z" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><rect x="127" y="104" width="16" height="10" fill="#bbf7d0" stroke="#15803d"/><path d="M135 104 Q110 70 88 98" fill="none" stroke="' + CU + '" stroke-width="2"/>' + T(166, 104, 'die + cup', {}) + T(14, 126, 'bond wire', {}) + '<line x1="62" y1="122" x2="96" y2="94" stroke="#64748b" stroke-width="1"/>') +
      G('zener-body', '0,-8', '<line x1="228" y1="105" x2="266" y2="105" stroke="#9aa4b2" stroke-width="5"/><line x1="380" y1="105" x2="414" y2="105" stroke="#9aa4b2" stroke-width="5"/><rect x="262" y="78" width="118" height="54" rx="16" fill="#dbeafe" fill-opacity=".6" stroke="#60a5fa" stroke-width="2"/><rect x="292" y="94" width="26" height="22" fill="' + PF + '" stroke="#b45353"/><rect x="318" y="94" width="26" height="22" fill="' + NF + '" stroke="#4f78c4"/><line x1="266" y1="105" x2="292" y2="105" stroke="#64748b" stroke-width="2"/><line x1="344" y1="105" x2="376" y2="105" stroke="#64748b" stroke-width="2"/><rect x="356" y="79" width="10" height="52" fill="#111827"/>' + T(321, 70, 'glass body, die inside', { a: 'middle' }) + T(321, 150, 'dark band at the cathode end', { a: 'middle' })) +
      G('zener-symbol', '0,12', '<line x1="236" y1="205" x2="290" y2="205" stroke="' + DK + '" stroke-width="3"/><path d="M290 185 L290 225 L330 205 Z" fill="#fff" stroke="' + DK + '" stroke-width="3"/><path d="M340 183 L332 183 L332 227 L324 227" fill="none" stroke="' + DK + '" stroke-width="3.5"/><line x1="332" y1="205" x2="380" y2="205" stroke="' + DK + '" stroke-width="3"/>' + T(236, 178, 'Zener symbol', { b: 1, s: 13 }) + T(236, 244, 'anode', {}) + T(380, 244, 'cathode', { a: 'end' })) +
      G('zener-curve', '0,0', '<rect x="420" y="36" width="210" height="214" rx="6" fill="#fff" stroke="#cbd5e1"/><line x1="428" y1="110" x2="624" y2="110" stroke="#64748b" stroke-width="1.5"/><line x1="560" y1="62" x2="560" y2="242" stroke="#64748b" stroke-width="1.5"/>' + T(428, 54, 'Zener I-V curve', { b: 1, s: 13 }) + T(430, 126, '← reverse volts', {}) + T(618, 126, 'forward', { a: 'end' }) + T(566, 76, 'forward I', {}) + T(618, 238, 'zener current Iz', { a: 'end' }) + '<g id="zc">' + LY0.zc + '</g>' + T(434, 150, 'flat until Vz,', { f: '#334155' }) + T(434, 164, 'then nearly vertical', { f: '#334155' })) +
      G('led-circuit', '0,0', '<line x1="28" y1="318" x2="52" y2="318" stroke="' + DK + '" stroke-width="3"/><line x1="34" y1="328" x2="46" y2="328" stroke="' + DK + '" stroke-width="3"/><polyline points="40,318 40,290 110,290" fill="none" stroke="' + DK + '" stroke-width="2.5"/><rect x="110" y="282" width="60" height="16" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><polyline points="170,290 230,290 230,312" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="230,348 230,380 40,380 40,328" fill="none" stroke="' + DK + '" stroke-width="2.5"/>' + dSym(230, 330, 90, 1.5) + '<line x1="246" y1="322" x2="262" y2="306" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/><line x1="250" y1="332" x2="266" y2="316" stroke="' + RD + '" stroke-width="2.5" marker-end="url(#ahr)"/>' + T(140, 276, 'R', { a: 'middle', b: 1, s: 13 }) + T(14, 306, 'Vs +', { b: 1 }) + T(250, 350, 'LED') + T(14, 270, 'LED with series resistor', { b: 1, s: 13 }) + T(14, 404, LY0.tl, { id: 'ltxt', b: 1 })) +
      G('zener-circuit', '0,0', '<line x1="333" y1="318" x2="357" y2="318" stroke="' + DK + '" stroke-width="3"/><line x1="339" y1="328" x2="351" y2="328" stroke="' + DK + '" stroke-width="3"/><polyline points="345,318 345,290 380,290" fill="none" stroke="' + DK + '" stroke-width="2.5"/><rect x="380" y="282" width="60" height="16" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><polyline points="440,290 560,290 560,310" fill="none" stroke="' + DK + '" stroke-width="2.5"/><rect x="552" y="310" width="16" height="42" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><polyline points="560,352 560,380 345,380 345,328" fill="none" stroke="' + DK + '" stroke-width="2.5"/><line x1="470" y1="290" x2="470" y2="306" stroke="' + DK + '" stroke-width="2.5"/><path d="M458 340 H482 L470 312 Z" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><path d="M458 312 V306 H482 V300" fill="none" stroke="' + DK + '" stroke-width="3" transform="translate(0 0)"/><line x1="470" y1="340" x2="470" y2="380" stroke="' + DK + '" stroke-width="2.5"/><circle cx="470" cy="290" r="3.5" fill="' + DK + '"/><circle cx="470" cy="380" r="3.5" fill="' + DK + '"/>' + T(410, 276, 'Rs', { a: 'middle', b: 1, s: 13 }) + T(486, 330, 'Zener', {}) + T(576, 336, 'RL') + T(576, 322, 'Load') + T(332, 270, 'Zener shunt regulator', { b: 1, s: 13 }) + T(332, 404, LY0.tz, { id: 'ztxt', b: 1 })) +
      '<g id="ldots">' + LY0.dl + '</g><g id="zdots">' + LY0.dz + '</g></svg>',
    parts: [
      { id: 'led-lens', name: 'LED epoxy lens', what: 'A clear or tinted epoxy dome molded over the chip.', does: 'Protects the tiny die and shapes the light into a beam. Light comes out of the die in all directions; the dome and the reflector cup aim it forward.', look: 'Diffused (frosted) domes give a wide soft glow; clear domes give a narrow bright spot. The color of the light comes from the semiconductor material, not the plastic.' },
      { id: 'led-die', name: 'LED die in a reflector cup', what: 'A chip about a third of a millimeter across, sitting in a metal cup on the cathode post, with a hair-thin gold bond wire to the anode post.', does: 'Where the light is made. Electrons and holes meet at the junction and recombine, giving up the energy as photons. The material sets the voltage drop and the color: red about 1.8 to 2 V, blue and white about 3 V and up.', look: 'In a clear LED you can see the cup and the wire. The larger of the two internal metal parts is the cathode side. This is a good way to find polarity on an unmarked LED.', calc: 'Light is roughly proportional to current' },
      { id: 'led-leads', name: 'Leads, long leg and flat side', what: 'The two wire legs and the rim of the lens.', does: 'Carry the current. The long leg is the anode (+); the flat edge on the rim and the short leg mark the cathode (−).', look: 'An LED connected backwards does not light and may be damaged if the reverse voltage is above about 5 V. That is a surprisingly low reverse rating compared with rectifier diodes.' },
      { id: 'zener-body', name: 'Zener diode body and band', what: 'A glass or epoxy body with the die inside and a band at the cathode end.', does: 'A zener is a diode built (by heavy doping) to break down at a chosen reverse voltage, and to do so without damage as long as the power stays within its rating. It is wired backwards on purpose: the cathode (banded end) goes to the more positive side.', look: 'The voltage is printed on the body (for example 5V1 means 5.1 volts) or in the part number, such as 1N4733 for 5.1 V at 1 W.', calc: 'Pz = Vz × Iz' },
      { id: 'zener-symbol', name: 'Zener symbol', what: 'A diode symbol whose bar has bent ends, like a letter Z.', does: 'The bent bar tells you it is meant to conduct in reverse. In a regulator the current flows against the triangle, from cathode to anode, once the voltage reaches Vz.', look: 'On a drawing the zener sits across the output with its cathode (bar) toward the positive.' },
      { id: 'zener-curve', name: 'Zener I-V curve', what: 'A graph of current against voltage across the zener.', does: 'Forward it behaves like any diode. In reverse it blocks until the breakdown voltage Vz, then current rises sharply while the voltage barely moves. That nearly vertical section is what makes a regulator. The red dot is the operating point.', look: 'The knee is rounded. Below roughly 5 mA, the voltage sags below the nominal Vz, so keep a margin of current.', calc: 'Vz is specified at a test current, often 5 mA to 20 mA' },
      { id: 'led-circuit', name: 'LED with series resistor', what: 'A supply, a resistor and an LED in series.', does: 'The LED has almost no resistance once past its knee, so without the resistor the current runs away and the LED dies. The resistor takes the extra voltage and sets the current.', look: 'Never connect a bare LED to a supply. Use the formula, round the resistor up to the next standard value, and check its wattage.', calc: 'R = (Vs − Vf) ÷ I' },
      { id: 'zener-circuit', name: 'Zener shunt regulator', what: 'A supply, a series resistor, a zener across the output, and the load in parallel with the zener.', does: 'The zener takes whatever current the load does not. If the load draws more, the zener current falls; if the load draws less, the zener current rises. The output stays near Vz as long as the zener stays above its minimum current and under its power rating.', look: 'The resistor and zener both get warm and the zener wastes power even with no load. This is fine for references and small loads, but poor for bigger loads.', calc: 'Iz = (Vin − Vz) ÷ Rs − Vz ÷ RL' }
    ],
    controls: [
      { id: 'Vs', label: 'Supply voltage', min: 3, max: 48, step: 0.5, val: 12, unit: 'V' },
      { id: 'led', label: 'LED color (forward voltage)', type: 'select', val: 1.9, opts: [[1.9, 'Red, about 1.9 V'], [2.1, 'Yellow or amber, about 2.1 V'], [3.1, 'Blue or true green, about 3.1 V'], [3.2, 'White, about 3.2 V']] },
      { id: 'If', label: 'Wanted LED current', min: 2, max: 30, step: 1, val: 15, unit: 'mA' },
      { id: 'vz', label: 'Zener voltage', type: 'select', val: 5.1, opts: [[3.3, '3.3 V'], [5.1, '5.1 V'], [6.8, '6.8 V'], [9.1, '9.1 V'], [12, '12 V'], [15, '15 V'], [24, '24 V']] },
      { id: 'Rs', label: 'Zener series resistor Rs', min: 10, max: 1000, step: 10, val: 330, unit: 'Ω' },
      { id: 'RL', label: 'Zener load resistance RL', min: 50, max: 5000, step: 50, val: 1000, unit: 'Ω' }
    ],
    calc: function (v) {
      var L = lsolve(v), Z = lzsolve(v), notes = [], Pz = Z.vo * Z.iz, pr = Pz / 1 * 100, prs = (v.Vs - Z.vo) * Z.is, zs, zc
      if (Z.iz < 0.001) { zs = 'Not regulating'; zc = 'bad'; notes.push('Zener: the zener current is below 1 mA, so it is not clamping. The output follows the supply through the divider Rs and RL. Reduce Rs or raise the supply.') }
      else if (Z.iz < 0.005) { zs = 'Weak regulation'; zc = 'warn'; notes.push('Zener: under about 5 mA the knee is rounded and the output sags below Vz. Aim for a zener current several times higher than that, at the lightest supply and the heaviest load.') }
      else { zs = 'Regulating'; zc = 'good' }
      if (pr > 100) notes.push('Zener: dissipation is above the assumed 1 W rating. It will overheat; raise Rs or use a higher-power part.')
      if (L.Rs === 0) notes.push('LED: the supply is not above the LED forward voltage, so no current flows.')
      else notes.push('LED: R = (Vs − Vf) ÷ I = ' + U(L.Rc, 'Ω') + ', rounded up to the E24 value ' + U(L.Rs, 'Ω') + '. Use a resistor rated at least twice its dissipation.')
      return { rows: [['LED resistor (calculated)', L.Rc, 'Ω'], ['LED resistor (next standard)', L.Rs, 'Ω'], ['LED current', L.I, 'A', L.I > 0.03 ? 'warn' : 'good'], ['Resistor heat (LED branch)', L.P, 'W'], ['Zener state', zs, '', zc], ['Zener output voltage', Z.vo, 'V'], ['Zener current Iz', Z.iz, 'A'], ['Load current', Z.il, 'A'], ['Zener dissipation', Pz, 'W', pr > 100 ? 'bad' : pr > 50 ? 'warn' : 'good'], ['Rs dissipation', prs, 'W', prs > 0.25 ? 'warn' : '']], notes: notes }
    },
    draw: function (svg, v, res, t) {
      var d = lzdyn(v, t)
      H(svg, 'rays', d.rays); H(svg, 'zc', d.zc); H(svg, 'ldots', d.dl); H(svg, 'zdots', d.dz)
      A(svg, 'lens', 'fill', d.lensFill); A(svg, 'lens', 'fill-opacity', d.lensOp.toFixed(2))
      var a = E(svg, 'ltxt'); if (a) a.textContent = d.tl; var b = E(svg, 'ztxt'); if (b) b.textContent = d.tz
    },
    formulas: [
      { name: 'LED series resistor', eq: 'R = (Vsupply − Vf) ÷ I', vars: 'Vf LED forward voltage, I wanted current (amps)', why: 'The resistor drops the voltage the LED does not. Pick the next higher standard value to stay under the target current.', ex: '12 V supply, red LED at 1.9 V, 15 mA: R = 10.1 ÷ 0.015 = 673 Ω, so use 680 Ω (14.9 mA).' },
      { name: 'Resistor power', eq: 'P = (Vsupply − Vf) × I = I² × R', why: 'The resistor turns the excess voltage into heat. Use at least double the computed wattage.', ex: '10.1 V × 15 mA = 0.15 W: a 1/4 W resistor is near its limit; use 1/2 W.' },
      { name: 'Zener series resistor', eq: 'Rs = (Vin − Vz) ÷ (Iz + IL)', vars: 'Iz zener current, IL load current', why: 'Choose Rs so that the zener keeps at least its minimum current even at the lowest input voltage and the highest load current.', ex: '12 V in, 5.1 V zener, 15 mA zener plus 5 mA load: Rs = 6.9 ÷ 0.020 = 345 Ω, so use 330 Ω.' },
      { name: 'Zener current and power', eq: 'Iz = (Vin − Vz) ÷ Rs − IL,   Pz = Vz × Iz', why: 'At no load all the current goes through the zener, which is when its heat is worst. Check the zener against its power rating, and keep half of the rating as margin.', ex: '12 V, 330 Ω, 5.1 V, no load: Iz = 20.9 mA, Pz = 107 mW; fine for a 500 mW part.' },
      { name: 'Light output', eq: 'Light ∝ forward current (approximately)', why: 'LEDs are current-driven devices. Voltage barely changes with current, so a little extra supply voltage across a small resistor gives a big change in current and brightness. LEDs are dimmed by reducing current or by fast pulsing (PWM).' }
    ],
    variations: [
      { name: 'Indicator and signal LEDs', text: 'Red, green and yellow LEDs at 2 to 20 mA. Panel lights, control-cabinet indicators and status lights on drives. Many control-panel pilot lights are LEDs with a built-in resistor or a small driver for 24 V, 120 V or 240 V.', set: { Vs: 24, If: 10 } },
      { name: 'White and blue LEDs', text: 'Higher forward voltage, about 3 V and up, so a 3 V coin cell cannot light them reliably. Lighting LEDs usually run from constant-current drivers, not resistors, so the current stays steady as temperature changes.', set: { led: 3.2, Vs: 12 } },
      { name: 'LED lamps and strips on AC', text: 'LED bulbs contain a driver: a bridge, a capacitor and a regulator. That is why they do not dim well on a TRIAC dimmer unless marked dimmable, and why they can flicker or glow when switched off through a leaky neon-lit switch.' },
      { name: 'Zener reference', text: 'Used where a steady reference is needed rather than power: setting a trip level, clamping a gate to a safe value, or protecting an input against overvoltage. 5.6 V parts are the most stable with temperature.', set: { vz: 5.1, Rs: 330 } },
      { name: 'Zener light load vs heavy load', text: 'Reduce the load resistance (more load current) and watch Iz fall until the output sags: the zener is no longer regulating. A heavier load needs a smaller Rs or a transistor buffer.', set: { RL: 150 } },
      { name: 'TVS and protection diodes', text: 'Transient suppressors are zener-like diodes with big surge ratings. They clamp spikes across a signal or supply line, and are used on communications ports and drive control inputs.' }
    ],
    field: [
      'A dead LED on a panel is usually a dead driver or resistor, not a bad LED: check the supply voltage and the resistor first. LED lamps are very sensitive to reverse polarity and to surges.',
      'LEDs: long leg is positive, flat side is negative. On a meter in diode-test mode, many meters can light a small LED weakly. The LED lights with the red lead on the anode.',
      'Never connect an LED straight to a supply, even 5 V. The current climbs without limit and it burns out in a flash. The resistor value comes from the formula.',
      'Zener testing: a zener tests like an ordinary diode in forward direction. To check Vz you need a supply and a resistor: ramp the voltage, watch the zener voltage flatten. A meter alone cannot show the breakdown voltage.',
      'A zener that is shorted reads very low both ways. A burnt open one reads OL both ways. Overheated zeners often discolor the board.',
      'Zener at AC: put the zener on a AC input and it clips the peak at Vz on one half and conducts at 0.7 V on the other: two back-to-back zeners clamp both polarities.',
      'LEDs in a series string add up their voltages, and the one current flows through all. In parallel strings, each string needs its own resistor or driver because LEDs do not share current evenly.',
      'Power zeners (5 W and up) get hot and need a heat sink. A small glass zener cannot supply real current: use a regulator IC or a transistor stage instead.'
    ],
    tour: [
      { title: 'Two special diodes', focus: ['led-circuit', 'zener-circuit'], zoom: false, text: 'An LED and a zener are both diodes tuned for a particular job. The LED turns forward current into light. The zener is meant to run backwards in breakdown so it can hold a voltage steady. Neither can be connected straight across a supply: each needs a resistor.' },
      { title: 'Inside the LED', focus: ['led-die', 'led-lens'], explode: 40, text: 'The heart of an LED is a tiny chip sitting in a reflector cup with a hair-thin bond wire to the other lead. When current flows across the junction, electrons and holes meet and release their energy as light. The semiconductor material sets the color, and the epoxy dome shapes the beam.' },
      { title: 'Polarity of an LED', focus: ['led-leads'], explode: 40, text: 'The long leg is the anode and the short leg and the flat edge of the dome is the cathode. An LED has a low reverse voltage rating, only a few volts, so putting it in backwards on a high voltage can destroy it. Reds drop about two volts and blue and white about three.' },
      { title: 'Why a resistor', focus: ['led-circuit'], zoom: false, text: 'Past its knee, an LED has almost no resistance, so a small change in voltage means a huge change in current. The resistor does the limiting. Subtract the LED voltage from the supply, divide by the current you want, and round up to the next standard value. Try different supply voltages in Explore.' },
      { title: 'Zener in reverse', focus: ['zener-body', 'zener-symbol'], explode: 40, text: 'A zener is a diode made to break down at a chosen reverse voltage and survive it. Wire it backwards, with the banded cathode to the positive side. Below its rating it blocks, and at the rating it conducts and stops the voltage from going higher. A five point one volt zener holds about five point one volts.' },
      { title: 'The zener curve', focus: ['zener-curve'], text: 'In reverse the current stays tiny until the voltage reaches the zener voltage, and then the curve turns nearly vertical. Big changes in current make very small changes in voltage. That is the regulation. Keep the current above the knee, a few milliamps, or the voltage sags.' },
      { title: 'A shunt regulator', focus: ['zener-circuit'], zoom: false, text: 'In a shunt regulator, a resistor feeds the zener and the load in parallel. The zener absorbs whatever current the load does not take. When the load draws more, the zener current falls, and the output voltage barely moves. Raise the load current in Explore until the zener drops out of regulation.' },
      { title: 'Heat and failure', focus: ['zener-curve', 'led-circuit'], zoom: false, text: 'The zener turns its voltage times current into heat, and it does so even with no load, so keep it under half its rating. LEDs fail from too much current or reverse voltage. Check the resistor value and wattage before swapping a burnt part.' }
    ],
    summary: ['LED: R = (Vs − Vf) ÷ I. Round up to a standard value and size the wattage.', 'Red LEDs drop about 2 V, blue and white about 3 V; the long leg is the anode.', 'A zener conducts in reverse above its rated voltage Vz and holds the voltage nearly constant.', 'Shunt regulator: Rs = (Vin − Vz) ÷ (Iz + IL). Keep Iz above its minimum and Pz under half the rating.', 'Zener heat is worst at no load; a failed zener usually reads shorted.'],
    quiz: [
      { q: 'A red LED (1.9 V) is to run at 10 mA from a 12 V supply. Which standard resistor is the best choice?', opts: ['10 Ω', '100 Ω', '1 kΩ', '10 kΩ'], a: 2, why: 'R = (12 − 1.9) ÷ 0.010 = 1010 Ω. A 1 kΩ resistor gives about 10 mA.' },
      { q: 'How is a zener diode connected to regulate a voltage?', opts: ['In series with the load, forward biased', 'In parallel with the load, reverse biased (cathode to positive)', 'In parallel, forward biased', 'In series, reversed'], a: 1, why: 'The zener works in breakdown, so it must be reverse biased and sit across the output.' },
      { q: 'A 12 V supply feeds a 5.1 V zener through 330 Ω with no load. About how much power does the zener dissipate?', opts: ['0.1 W', '1 W', '0.5 W', '0.01 W'], a: 0, why: 'Iz = (12 − 5.1) ÷ 330 = 20.9 mA; P = 5.1 × 0.0209 = 0.107 W.' },
      { q: 'You add more load to a zener regulator until the output starts to sag. What happened?', opts: ['The zener current fell below its knee', 'The zener voltage rating dropped', 'The supply voltage rose', 'The resistor shorted'], a: 0, why: 'The load took current that was flowing through the zener, which fell below the knee.' },
      { q: 'Which leg of a standard 5 mm LED is the anode?', opts: ['The shorter leg', 'The leg nearest the flat edge', 'The longer leg', 'Either, they are identical'], a: 2, why: 'The long leg is positive, and the flat edge and shorter leg are the cathode.' }
    ],
    assume: ['LED forward voltages are typical, and vary by maker and with current and temperature; blue and green parts range roughly 2.8 to 3.4 V.', 'Zener is modeled with a soft exponential knee, 5 mA at the nominal Vz, and a dynamic resistance that scales with Vz; real parts differ. The 1 W rating is assumed (typical for a 1N47xx series part).', 'Standard resistor values use the E24 series, rounded up.', 'Brightness is shown as roughly proportional to current up to 30 mA.'],
    refs: [
      { t: 'Electronics Notes: Zener diode circuits and design (series resistor, minimum Iz, power)', u: 'https://www.electronics-notes.com/articles/electronic_components/diode/zener-diode-circuits-design.php' },
      { t: 'Fluke: How to test diodes with a digital multimeter', u: 'https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-diodes' }
    ]
  })

  /* ====================================================================== 4. BIPOLAR JUNCTION TRANSISTOR */
  function jsolve(v) {
    var vsat = 0.2, icsat = Math.max((v.Vcc - vsat) / v.Rc, 1e-9), ib = v.Ib / 1000, want = v.beta * ib, ic, vce, reg
    if (ib < 1e-6) { ic = 0; vce = v.Vcc; reg = 0 } else if (want >= icsat) { ic = icsat; vce = vsat; reg = 2 } else { ic = want; vce = v.Vcc - ic * v.Rc; reg = 1 }
    return { icsat: icsat, ib: ib, ic: ic, vce: vce, reg: reg, p: vce * ic + 0.7 * ib, vcc: v.Vcc, beta: v.beta }
  }
  function lx(vce, J) { return 372 + clamp(vce / J.vcc, 0, 1) * 240 }
  function ly(ic, J) { return 382 - clamp(ic / J.icsat, 0, 1.25) * 100 }
  function npnSym(x, y, s, arrowOut, ids) {
    var sg = arrowOut ? 1 : -1
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><circle cx="12" cy="0" r="30" fill="#fff" fill-opacity=".6" stroke="' + DK + '" stroke-width="1.5"/><path d="M-34 0 H0" stroke="' + DK + '" stroke-width="3" fill="none"/><path d="M0 -18 V18" stroke="' + DK + '" stroke-width="4"/>' +
      (arrowOut ? '<path d="M0 -8 L24 -24 V-40" fill="none" stroke="' + DK + '" stroke-width="3"/><path d="M0 8 L24 24 V40" fill="none" stroke="' + DK + '" stroke-width="3"/><path d="M8 13 L20 21.5" stroke="' + DK + '" stroke-width="3" marker-end="url(#ah)"/>' :
        '<path d="M0 -8 L24 -24 V-40" fill="none" stroke="' + DK + '" stroke-width="3"/><path d="M0 8 L24 24 V40" fill="none" stroke="' + DK + '" stroke-width="3"/><path d="M22 -23.5 L9 -14" stroke="' + DK + '" stroke-width="3" marker-end="url(#ah)"/>') + '</g>'
  }
  function bdyn2(v, t) {
    var J = jsolve(v), pol = v.pol, k, ce = '', cb = '', cc = '', ratio = J.ic / J.icsat, n = J.ic > 1e-4 ? Math.max(2, Math.round(ratio * 10)) : 0, sp = 0.25 + 0.9 * ratio
    var cMaj = pol === 1 ? '<circle cx="X" cy="Y" r="4.5" fill="' + BL + '" opacity="O"/>' : '<circle cx="X" cy="Y" r="5" fill="#fff" stroke="' + RD + '" stroke-width="2" opacity="O"/>'
    var cMin = pol === 1 ? '<circle cx="X" cy="Y" r="5" fill="#fff" stroke="' + RD + '" stroke-width="2" opacity="O"/>' : '<circle cx="X" cy="Y" r="4.5" fill="' + BL + '" opacity="O"/>'
    function put(tpl, x, y, op) { var s = tpl.replace('X', x.toFixed(1)).replace('Y', y.toFixed(1)).replace('O', op.toFixed(2)); if (y < 118) ce += s; else if (y < 146) cb += s; else cc += s }
    for (k = 0; k < n; k++) {
      var u = fr(k / n + t * sp), x = 166 + (k % 4) * 22 + Math.sin(k * 2.1) * 3, y = 64 + u * 164, op = 1
      if (pol === 2) { /* PNP: holes from emitter (top) to collector, same direction of conventional current */ }
      if (k === 0 && ratio > 0) { if (y > 118 && y < 146) op = 0.35 }
      put(cMaj, x, y, op)
    }
    var nb = J.ib > 1e-6 ? clamp(Math.round(J.ib / 0.0005), 1, 3) : 0
    for (k = 0; k < nb; k++) { var uu = fr(k / nb + t * 0.35), bp = along([[122, 62], [122, 128], [176, 131]], uu); put(cMin, bp[0], bp[1], uu > 0.85 ? (1 - uu) / 0.15 : 1) }
    // load line + operating point
    var ll = '<line x1="372" y1="282" x2="612" y2="382" stroke="' + CU + '" stroke-width="3.5"/>', ks = 5
    for (k = 1; k <= 3; k++) { var yy = 382 - Math.min(k / 3, 1.2) * 100; ll += '<path d="M372 382 Q' + lx(0.3, J).toFixed(0) + ' ' + yy.toFixed(1) + ' ' + lx(0.8, J).toFixed(0) + ' ' + yy.toFixed(1) + ' H612" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/>' }
    ll += '<circle cx="' + lx(J.vce, J).toFixed(1) + '" cy="' + ly(J.ic, J).toFixed(1) + '" r="7" fill="' + RD + '" stroke="#fff" stroke-width="2"/>'
    return { ce: ce, cb: cb, cc: cc, ll: ll, tIc: 'Ic = ' + U(J.ic, 'A'), tIb: 'Ib = ' + U(J.ib, 'A'), tV: 'Vce = ' + U(J.vce, 'V'), top: U(J.icsat, 'A'), right: U(J.vcc, 'V'), reg: J.reg }
  }
  var BJ0 = { Vcc: 12, Rc: 470, Ib: 0.1, beta: 100, pol: 1 }, BY1 = bdyn2(BJ0, 0)
  PARTS.add({
    id: 'bjt', group: GRP, name: 'Bipolar junction transistor (NPN and PNP)',
    tag: 'A small current into the base lets a much bigger current flow from collector to emitter. Used as a switch or an amplifier.',
    keywords: 'bjt transistor npn pnp emitter base collector beta hfe saturation cutoff active load line amplifier switch darlington',
    svg: '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + MK +
      T(14, 28, 'Transistor die, cross-section (NPN shown)', { b: 1, s: 13, id: 'btitle' }) +
      G('base', '-34,0', '<rect id="rB" x="96" y="66" width="200" height="80" fill="' + PF + '" stroke="#b45353"/><rect x="104" y="54" width="36" height="12" fill="' + CU + '" stroke="#7c4a1d"/><line x1="122" y1="54" x2="122" y2="40" stroke="#6b7280" stroke-width="4"/>' + T(122, 34, 'Base (B)', { a: 'middle', b: 1 }) + T(104, 140, 'Base, thin and lightly doped', { s: 12, f: '#7f1d1d', id: 'lbB' }) + '<g id="cb">' + BY1.cb + '</g>') +
      G('emitter', '0,-30', '<rect id="rE" x="150" y="66" width="100" height="50" fill="' + NF2 + '" stroke="#3b66b4"/><rect x="160" y="54" width="80" height="12" fill="' + CU + '" stroke="#7c4a1d"/><line x1="200" y1="54" x2="200" y2="40" stroke="#6b7280" stroke-width="4"/>' + T(200, 34, 'Emitter (E)', { a: 'middle', b: 1 }) + T(200, 82, 'Emitter, heavily doped', { a: 'middle', s: 12, f: '#1e3a8a', id: 'lbE' }) + '<g id="ce">' + BY1.ce + '</g>') +
      G('collector', '0,30', '<rect id="rC" x="84" y="146" width="224" height="80" fill="' + NF + '" stroke="#4f78c4"/><rect x="120" y="226" width="150" height="12" fill="' + CU + '" stroke="#7c4a1d"/><line x1="195" y1="238" x2="195" y2="250" stroke="#6b7280" stroke-width="4"/>' + T(262, 252, 'Collector (C)', { a: 'end', b: 1 }) + T(196, 222, 'Collector, wide and lightly doped', { a: 'middle', s: 12, f: '#1e3a8a', id: 'lbC' }) + '<g id="cc">' + BY1.cc + '</g>') +
      T(318, 100, 'E-B junction:', { s: 12 }) + T(318, 114, 'forward biased', { s: 12 }) + T(318, 190, 'C-B junction:', { s: 12 }) + T(318, 204, 'reverse biased', { s: 12 }) +
      G('package', '0,10', '<line x1="44" y1="346" x2="44" y2="396" stroke="#9aa4b2" stroke-width="4"/><line x1="68" y1="346" x2="68" y2="396" stroke="#9aa4b2" stroke-width="4"/><line x1="92" y1="346" x2="92" y2="396" stroke="#9aa4b2" stroke-width="4"/><path d="M26 346 V328 Q26 300 68 300 Q110 300 110 328 V346 Z" fill="' + DK + '" stroke="#0f172a"/><rect x="56" y="322" width="24" height="16" fill="#475569" stroke="#cbd5e1" stroke-dasharray="3 2"/>' + T(14, 292, 'TO-92 case, front', { b: 1 }) + T(44, 412, 'E', { a: 'middle', b: 1 }) + T(68, 412, 'B', { a: 'middle', b: 1 }) + T(92, 412, 'C', { a: 'middle', b: 1 }) + T(10, 372, '?', { f: '#94a3b8' })) +
      G('symbol', '0,0', npnSym(190, 352, 1, true) + npnSym(290, 352, 1, false) + T(150, 300, 'NPN', { b: 1, s: 13 }) + T(264, 300, 'PNP', { b: 1, s: 13 }) + T(222, 316, 'C', { b: 1 }) + T(222, 400, 'E', { b: 1 }) + T(322, 316, 'E', { b: 1 }) + T(322, 400, 'C', { b: 1 }) + T(146, 346, 'B', { b: 1 }) + T(246, 346, 'B', { b: 1 }) + T(132, 413, 'NPN arrow points out, PNP arrow points in', { s: 12 })) +
      G('circuit', '0,0', T(344, 28, 'Common-emitter switch / amplifier', { b: 1, s: 13 }) + '<polyline points="360,56 540,56 540,64" fill="none" stroke="' + DK + '" stroke-width="2.5"/><polyline points="360,56 360,130" fill="none" stroke="' + DK + '" stroke-width="2.5"/><line x1="348" y1="130" x2="372" y2="130" stroke="' + DK + '" stroke-width="3"/><line x1="354" y1="140" x2="366" y2="140" stroke="' + DK + '" stroke-width="3"/><polyline points="360,140 360,226 540,226 540,200" fill="none" stroke="' + DK + '" stroke-width="2.5"/><rect x="532" y="64" width="16" height="46" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><line x1="540" y1="110" x2="540" y2="120" stroke="' + DK + '" stroke-width="2.5"/>' + npnSym(516, 160, 1, true) + '<polyline points="400,160 436,160" fill="none" stroke="' + DK + '" stroke-width="2.5"/><rect x="436" y="152" width="40" height="16" fill="#fff" stroke="' + DK + '" stroke-width="2.5"/><line x1="476" y1="160" x2="482" y2="160" stroke="' + DK + '" stroke-width="2.5"/><circle cx="400" cy="160" r="4" fill="' + DK + '"/>' + T(366, 112, 'Vcc', { b: 1 }) + T(556, 92, 'Rc', { b: 1 }) + T(454, 148, 'Rb', { a: 'middle', b: 1 }) + T(380, 182, 'base drive in', {}) + T(404, 146, BY1.tIb, { id: 'tIb', b: 1, f: '#7f1d1d' }) + T(556, 80, BY1.tIc, { id: 'tIc', b: 1, f: '#1e3a8a' }) + T(556, 166, BY1.tV, { id: 'tV', b: 1 }) + T(344, 244, 'PNP: same circuit, supply reversed', { s: 12 })) +
      G('loadline', '0,0', '<rect x="335" y="250" width="295" height="164" rx="6" fill="#fff" stroke="#cbd5e1"/><rect x="372" y="374" width="240" height="8" fill="#e2e8f0"/><rect x="372" y="282" width="12" height="100" fill="#fde68a" fill-opacity=".6"/><line x1="372" y1="382" x2="618" y2="382" stroke="#64748b" stroke-width="1.5"/><line x1="372" y1="270" x2="372" y2="382" stroke="#64748b" stroke-width="1.5"/>' + T(342, 266, 'Load line (Ic against Vce)', { b: 1 }) + T(478, 306, 'ACTIVE: Ic = β × Ib', { a: 'middle', f: '#334155' }) + T(540, 372, 'cutoff', { a: 'middle', f: '#64748b' }) + T(380, 396, 'saturation: left edge', { f: '#92400e' }) + T(612, 410, 'Vce, 0 to Vcc', { a: 'end' }) + '<g id="ll">' + BY1.ll + '</g>' + T(346, 286, BY1.top, { id: 'lltop' }) + T(612, 396, BY1.right, { id: 'llright', a: 'end' }) + T(346, 300, 'Ic max', {})) +
      '</svg>',
    parts: [
      { id: 'emitter', name: 'Emitter', what: 'The heavily doped outer layer (N-type in an NPN, P-type in a PNP) with a metal contact on top.', does: 'Its job is to supply the carriers: electrons in an NPN, holes in a PNP. The emitter-base junction is forward biased, so carriers pour from the emitter into the base.', look: 'In the symbol the emitter is the lead with the arrow. The arrow shows the direction of conventional current.', calc: 'Ie = Ib + Ic' },
      { id: 'base', name: 'Base', what: 'A very thin, lightly doped layer of the opposite type, sandwiched between emitter and collector, with its own contact.', does: 'It is the control input. It is so thin that almost all the carriers coming in from the emitter drift straight through to the collector before they can recombine. Only a small fraction (about 1 in 100) recombines, and that is the base current you must supply.', look: 'Needs about 0.7 V above the emitter in an NPN (below it in a PNP) before it turns on, like a diode.', calc: 'Ib = Ic ÷ β' },
      { id: 'collector', name: 'Collector', what: 'The wide, lightly doped layer that collects the carriers and carries the main current.', does: 'The collector-base junction is reverse biased, so a strong field there sweeps the carriers that crossed the base into the collector. That is why the collector current is nearly independent of the collector voltage in active mode, and controlled by the base current.', look: 'On a power transistor the collector is usually the metal case or tab. It is hot and often not isolated: do not touch the heat sink when powered.' },
      { id: 'package', name: 'Package (TO-92 shown)', what: 'The molded case with three leads.', does: 'Small-signal transistors in TO-92 handle about 100 to 800 mA and a fraction of a watt. Power transistors in TO-220 and TO-3 packages have a metal tab or case for a heat sink.', look: 'Pinouts are not the same on every part. Read the datasheet or test with a meter before soldering.' },
      { id: 'symbol', name: 'Symbols: NPN and PNP', what: 'A circle (often omitted), a base lead, a collector and an emitter with an arrow.', does: 'NPN turns on when the base is positive relative to the emitter and passes current from collector to emitter. PNP is the mirror image: it turns on when the base is pulled below the emitter and passes current from emitter to collector.', look: 'Arrow out (away from the base) is NPN, arrow in is PNP. NPN is the most common choice for switching a load to ground.' },
      { id: 'circuit', name: 'Switch and amplifier circuit', what: 'A supply Vcc, a collector resistor Rc as the load, the transistor, and a resistor Rb feeding the base.', does: 'Base current Ib controls the collector current Ic. As Ib rises, Ic rises until the drop across Rc takes nearly all of Vcc and the transistor cannot pass more: that is saturation, and it is how a transistor acts as an on-off switch. Between cutoff and saturation, it is an amplifier.', look: 'For a switch, supply about one tenth of the collector current as base current to be sure it saturates.', calc: 'Ic = β × Ib (active),  Ic(sat) = (Vcc − 0.2) ÷ Rc' },
      { id: 'loadline', name: 'Load line and operating point', what: 'A graph of collector current against collector-emitter voltage, with a diagonal line from the circuit.', does: 'The circuit forces Vce = Vcc − Ic × Rc, which is the straight orange line. The transistor decides where on that line it sits: at the top left it is saturated (fully on), at the bottom right it is cut off (off), and in between it is active. The dashed lines are curves for steps of base current.', look: 'For switching you want the point at either end of the line. For amplifying, you bias the point near the middle.', calc: 'Vce = Vcc − Ic × Rc' }
    ],
    controls: [
      { id: 'Vcc', label: 'Supply voltage Vcc', min: 3, max: 48, step: 0.5, val: 12, unit: 'V' },
      { id: 'Rc', label: 'Collector resistor (the load)', min: 10, max: 2000, step: 10, val: 470, unit: 'Ω' },
      { id: 'Ib', label: 'Base current Ib', min: 0, max: 2, step: 0.01, val: 0.1, unit: 'mA' },
      { id: 'beta', label: 'Current gain β (hFE)', type: 'select', val: 100, opts: [[20, '20 (power transistor)'], [50, '50'], [100, '100 (typical small signal)'], [200, '200'], [400, '400']] },
      { id: 'pol', label: 'Type', type: 'select', val: 1, opts: [[1, 'NPN'], [2, 'PNP']] }
    ],
    calc: function (v) {
      var J = jsolve(v), notes = [], reg = ['Cutoff (off)', 'Active (amplifier)', 'Saturated (fully on)'][J.reg], cls = ['', 'warn', 'good'][J.reg], gain = J.ib > 1e-9 ? J.ic / J.ib : 0
      if (J.reg === 0) notes.push('Cutoff: no base current, so essentially no collector current. The load sees the full supply across the transistor, like an open switch.')
      if (J.reg === 1) notes.push('Active: Ic = β × Ib. The transistor is dropping part of the supply and dissipating power, so this is the amplifier region and a poor place to sit as a switch.')
      if (J.reg === 2) notes.push('Saturated: more base current is available than the load can use. Vce falls to about 0.2 V and the transistor is a closed switch with a small drop. Forced gain (Ic ÷ Ib) is now below β.')
      if (J.p > 0.5) notes.push('The transistor dissipates over about half a watt, which is the limit of a small plastic TO-92 case. A power transistor on a heat sink is needed.')
      if (v.pol === 2) notes.push('PNP: the numbers are the same, but all voltage and current directions reverse. The emitter goes to the positive supply and the base is pulled below it.')
      return { rows: [['Operating region', reg, '', cls], ['Base current Ib', J.ib, 'A'], ['Collector current Ic', J.ic, 'A'], ['Collector-emitter voltage', J.vce, 'V'], ['Gain actually used (Ic ÷ Ib)', gain.toFixed(0)], ['Saturation current (Vcc − 0.2) ÷ Rc', J.icsat, 'A'], ['Base current to saturate (β)', J.icsat / v.beta, 'A'], ['Base current for hard switch (1:10)', J.icsat / 10, 'A'], ['Power in transistor', J.p, 'W', J.p > 0.5 ? 'warn' : '']], notes: notes }
    },
    draw: function (svg, v, res, t) {
      var d = bdyn2(v, t), pol = v.pol
      H(svg, 'ce', d.ce); H(svg, 'cb', d.cb); H(svg, 'cc', d.cc); H(svg, 'll', d.ll)
      A(svg, 'rE', 'fill', pol === 1 ? NF2 : '#e8a3a3'); A(svg, 'rB', 'fill', pol === 1 ? PF : NF); A(svg, 'rC', 'fill', pol === 1 ? NF : PF)
      var s = { lbE: pol === 1 ? 'Emitter N+, heavily doped' : 'Emitter P+, heavily doped', lbB: pol === 1 ? 'Base P, thin and lightly doped' : 'Base N, thin and lightly doped', lbC: pol === 1 ? 'Collector N, wide and lightly doped' : 'Collector P, wide and lightly doped', btitle: pol === 1 ? 'NPN transistor die, cross-section' : 'PNP transistor die, cross-section', tIc: d.tIc, tIb: d.tIb, tV: d.tV, lltop: d.top, llright: d.right }
      Object.keys(s).forEach(function (k) { var e = E(svg, k); if (e) e.textContent = s[k] })
    },
    formulas: [
      { name: 'Current gain (beta, hFE)', eq: 'β = Ic ÷ Ib   (Ic = β × Ib in the active region)', vars: 'Ic collector current, Ib base current', why: 'The small base current controls a bigger collector current because the base is so thin that nearly all emitter carriers pass through it into the collector. Beta is typically 20 to 500 and varies with temperature, current and between parts of the same type, so never design a switch that depends on an exact beta.', ex: 'Ib = 0.1 mA with β = 100 gives Ic = 10 mA.' },
      { name: 'Emitter current', eq: 'Ie = Ic + Ib ≈ Ic', why: 'All three currents add up. Since Ib is tiny, Ie and Ic are almost equal.', ex: 'Ic = 10 mA, Ib = 0.1 mA, so Ie = 10.1 mA.' },
      { name: 'Load line', eq: 'Vce = Vcc − Ic × Rc;   Ic(sat) = (Vcc − Vce(sat)) ÷ Rc;   Vce(sat) ≈ 0.2 V', why: 'The two ends of the load line are cutoff (Ic = 0, Vce = Vcc) and saturation (Vce about 0.2 V). The transistor can only be somewhere on that line.', ex: '12 V and 470 Ω: Ic(sat) = 11.8 ÷ 470 = 25 mA.' },
      { name: 'Base resistor for a switch', eq: 'Rb = (Vin − 0.7) ÷ Ib,  with  Ib ≈ Ic(sat) ÷ 10', why: 'To make sure the transistor saturates in spite of beta variation, supply about one tenth of the collector current (forced beta of 10). Too little base current leaves the transistor half on, dissipating a lot of power.', ex: 'Switch 25 mA from a 5 V logic output: Ib = 2.5 mA; Rb = 4.3 ÷ 0.0025 = 1.7 kΩ, so use 1.5 kΩ.' },
      { name: 'Power in the transistor', eq: 'P = Vce × Ic + Vbe × Ib', why: 'Highest in the middle of the load line (about Vcc ÷ 2) and lowest at either end, which is why switches run saturated or cut off.', ex: 'Active at 6 V across the transistor and 20 mA: 0.12 W.' },
      { name: 'Silicon base-emitter drop', eq: 'Vbe ≈ 0.6 to 0.7 V (NPN),  Veb ≈ 0.6 to 0.7 V (PNP)', why: 'The base-emitter junction is a diode. The base voltage never needs to go more than about 0.7 V above the emitter.' }
    ],
    variations: [
      { name: 'NPN switch to ground', text: 'The load connects between the supply and the collector, the emitter goes to ground, and a positive base drive turns it on. It is the most common low-side switch for relays, solenoids and LEDs. Add a flyback diode across an inductive load.', set: { Ib: 1, Rc: 470 } },
      { name: 'PNP high-side switch', text: 'The emitter goes to the positive supply, the load is between the collector and ground, and pulling the base below the emitter turns it on. Used where the load must stay at ground, but PNP parts are usually slower and less efficient.', set: { pol: 2, Ib: 1 } },
      { name: 'Cutoff, active, saturation', text: 'Set Ib to zero for cutoff. Raise it slowly to see the active region where Ic = β × Ib. Keep raising it and the red dot hits the top of the load line: the transistor saturates and extra base current does nothing more.', set: { Ib: 0 } },
      { name: 'Amplifier operating point', text: 'To amplify, bias the transistor in the middle of the load line so that signal swings up and down without clipping. In this setting half the supply drops across the transistor and half across the load.', set: { Ib: 0.25, Vcc: 12, Rc: 470 } },
      { name: 'Darlington pair', text: 'Two transistors with the first driving the second give a combined gain of β1 × β2, often over 1000. The drop is higher (about 1.2 V base-emitter, 0.9 V or more saturated) and slower. Used for relays and small motors.' },
      { name: 'Power transistors and IGBT', text: 'Bipolar transistors with large area and a metal tab handle many amps, but the base needs lots of current. In drives the BJT has been replaced by the IGBT, whose gate is voltage-driven. See the MOSFET and IGBT entry.' }
    ],
    field: [
      'Meter test, NPN: in diode-test mode, red on the base and black on emitter, and then on collector, should each read a diode drop, about 0.5 to 0.8 V. Reversed, OL. Between collector and emitter both ways should read OL.',
      'For a PNP the meter test flips: black on the base and red on the other terminals read the drops.',
      'A shorted transistor reads a low value between collector and emitter in both directions. An open one reads OL on junctions that should read a drop.',
      'Heat kills transistors: a part that is too hot to touch, with a discolored board, was dissipating too much. Check that the base is being driven hard enough for the switch to saturate.',
      'A switch that does not turn fully on (lamp dim, relay chattering, transistor hot) usually has too little base current or a weak drive voltage. Measure Vce: it should be 0.2 V or less when saturated.',
      'Flyback: a transistor driving a relay coil or contactor coil needs a diode across the coil. Open the circuit and the coil voltage spike can be hundreds of volts, enough to puncture the transistor.',
      'Many parts have different pinouts in the same case. Check the datasheet. Test with a meter if there is no number.',
      'Beta changes with temperature and between parts, so do not rely on an exact gain. Design with feedback or with saturation.'
    ],
    tour: [
      { title: 'What a transistor does', focus: ['circuit', 'symbol'], zoom: false, text: 'A transistor is a current-controlled valve. A small current into one terminal controls a much larger current through the other two. Used fully on or fully off, it is an electronic switch. Used partly on, it is an amplifier.' },
      { title: 'Three layers', focus: ['emitter', 'base', 'collector'], explode: 50, text: 'A bipolar transistor is a sandwich of three layers of doped silicon. In an NPN the layers are N, P, N. The emitter and collector are the outer layers and the thin base is in between. A PNP is the same sandwich in the opposite order.' },
      { title: 'Emitter to base', focus: ['emitter', 'base'], explode: 30, text: 'The junction between emitter and base is forward biased by a bit over half a volt, so the emitter sends a flood of carriers into the base. In an NPN these are electrons. The base is thin and lightly doped, so very few can find a hole to recombine with.' },
      { title: 'Why a small current controls a large one', focus: ['base', 'collector'], explode: 30, text: 'Almost all the carriers coast right through the thin base and are swept into the collector by the strong field of the reverse biased collector junction. Only about one in a hundred recombines in the base, and that is the base current. So the collector current is about beta times the base current, where beta is the gain, often one hundred.' },
      { title: 'Cutoff, active and saturation', focus: ['loadline'], zoom: false, text: 'No base current means no collector current and the transistor is off. That is cutoff. With some base current the collector current follows it, which is the active region. Add enough and the load takes nearly the whole supply, the transistor drops only a fraction of a volt, and extra base current does nothing. That is saturation.' },
      { title: 'The load line', focus: ['loadline', 'circuit'], zoom: false, text: 'The load resistor and supply fix a straight line of possible operating points. The transistor can only be somewhere on it. A switch lives at the two ends of the line. An amplifier lives in the middle. In Explore, slide the base current and watch the red dot move along the line.' },
      { title: 'NPN, PNP and the package', focus: ['symbol', 'package'], explode: 30, text: 'In the symbol, the arrow is on the emitter: pointing out is NPN, pointing in is PNP. The part comes in many packages, from the small plastic one to metal tab power cases. Always check the pinout on the datasheet.' },
      { title: 'How it fails', focus: ['collector', 'base', 'emitter'], explode: 40, text: 'Too much heat, too much voltage or an unprotected inductive load will short or open a junction. Check it with the meter in diode mode: the base to emitter and base to collector should each read a diode drop, and the collector to emitter should read open both ways.' }
    ],
    summary: ['A transistor sandwiches a thin base between an emitter and a collector. A small base current controls a large collector current.', 'In the active region Ic = β × Ib. In saturation Vce is about 0.2 V and it is a closed switch; in cutoff it is open.', 'The load line Vce = Vcc − Ic × Rc shows where the transistor can operate.', 'Switch design: base current about one tenth of the collector current.', 'NPN arrow points out, PNP arrow points in. Test the two junctions with the diode test.'],
    quiz: [
      { q: 'A transistor has β = 100 and a base current of 0.2 mA, and is in the active region. What is the collector current?', opts: ['2 mA', '20 mA', '0.2 mA', '100 mA'], a: 1, why: 'Ic = β × Ib = 100 × 0.2 mA = 20 mA.' },
      { q: 'A transistor switching a relay must be saturated. Which is best?', opts: ['Base current equal to the collector current ÷ β', 'Base current about one tenth of the collector current', 'No base current', 'Base current equal to the collector current'], a: 1, why: 'Forcing a gain of about 10 guarantees saturation despite beta variation.' },
      { q: 'In saturation, the collector-emitter voltage is about…', opts: ['0.2 V', '0.7 V', 'Half of Vcc', 'Equal to Vcc'], a: 0, why: 'A saturated silicon transistor drops about 0.1 to 0.3 V.' },
      { q: 'The emitter arrow of a PNP transistor symbol points…', opts: ['Away from the base', 'Toward the base', 'Toward the collector', 'It has no arrow'], a: 1, why: 'PNP: arrow points in (toward the base).' },
      { q: '12 V supply, 470 Ω collector resistor. About what collector current saturates the transistor?', opts: ['25 mA', '2.5 mA', '250 mA', '12 mA'], a: 0, why: '(12 − 0.2) ÷ 470 = 25 mA.' }
    ],
    assume: ['Idealized model: Ic = β × Ib in the active region, Vce(sat) = 0.2 V and Vbe = 0.7 V; the Early effect and beta variation with current are ignored.', 'The dashed curves on the load-line chart are schematic (equal steps of base current), not measured data.', 'Carrier animation is a cartoon: one in a hundred recombining is exaggerated so you can see base current.', 'Power limit of 0.5 W for the TO-92 warning is typical for small plastic parts; each device has its own rating.', 'The drawing shows a simplified planar structure; real power transistors are much bigger and interleaved.'],
    refs: [
      { t: 'All About Circuits: Active-mode operation of the BJT (beta, base current control)', u: 'https://www.allaboutcircuits.com/textbook/semiconductors/chpt-4/active-mode-operation-bjt/' },
      { t: 'Fluke: How to test diodes with a digital multimeter (junction checks)', u: 'https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-test-diodes' }
    ]
  })
})()
