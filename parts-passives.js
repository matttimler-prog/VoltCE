/* VoltCE Component Explorer: passive components (resistor, potentiometer/rheostat, capacitor, inductor, RC and RL time constants).
   Original teaching illustrations; see parts-README.md for the schema. */
(function () {
  'use strict'
  var G = 'Passive components', E0 = 8.8541878128e-12, MU0 = 4e-7 * Math.PI
  function Q(svg, id) { return svg.querySelector('#' + id) }
  function A(el, o) { if (!el) return; for (var k in o) el.setAttribute(k, o[k]) }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)) }
  function si(x, u, d) {
    if (typeof x !== 'number' || !isFinite(x)) return '-'
    var a = Math.abs(x); if (a === 0) return '0 ' + u
    var P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']]
    for (var i = 0; i < P.length; i++) if (a >= P[i][0] * 0.9995) return parseFloat((x / P[i][0]).toPrecision(d || 3)) + ' ' + P[i][1] + u
    return parseFloat((x / 1e-12).toPrecision(d || 3)) + ' p' + u
  }
  // true while the Pull apart slider is away from zero (live overlays that cross gaps hide themselves)
  function exploded(svg) {
    var gs = svg.querySelectorAll('[data-ex]')
    for (var i = 0; i < gs.length; i++) { var m = (gs[i].style.transform || '').match(/-?[\d.]+/g); if (m) for (var k = 0; k < m.length; k++) if (Math.abs(+m[k]) > 0.5) return true }
    return false
  }
  // point at fraction u (0..1) along a polyline
  function along(pts, u) {
    var L = [0], i, tot = 0
    for (i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot) }
    var d = (((u % 1) + 1) % 1) * tot
    for (i = 1; i < pts.length; i++) if (d <= L[i]) { var f = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f] }
    return pts[pts.length - 1]
  }
  function dots(g, pts, n, phase, r, fill, op) {
    if (!g) return
    var h = ''
    for (var k = 0; k < n; k++) { var p = along(pts, k / n + phase); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '" opacity="' + (op == null ? 0.9 : op) + '"/>' }
    g.innerHTML = h
  }
  function mix(c1, c2, k) { // hex colors
    k = clamp(k, 0, 1); var a = [1, 3, 5].map(function (i) { return parseInt(c1.substr(i, 2), 16) }), b = [1, 3, 5].map(function (i) { return parseInt(c2.substr(i, 2), 16) })
    return 'rgb(' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * k) }).join(',') + ')'
  }
  // bake a representative frame into the static svg so the Learn tab (which never calls draw) shows charge, field and curves
  function bake(id, t) {
    if (typeof document === 'undefined') return
    try { var c = PARTS.byId[id], d = document.createElement('div'); d.innerHTML = c.svg; var s = d.querySelector('svg'); c.draw(s, PARTS.defaults(c), null, t); c.svg = s.outerHTML } catch (e) { }
  }
  // curve path of f(x) for x in [0,1] mapped to a box
  function curvePath(f, x0, y0, w, h, n) {
    var d = ''
    for (var i = 0; i <= n; i++) { var u = i / n, y = f(u); d += (i ? 'L' : 'M') + (x0 + u * w).toFixed(1) + ' ' + (y0 + h - y * h).toFixed(1) }
    return d
  }
  /* =================== 1. RESISTOR =================== */
  var COL = ['#111111', '#7a4a21', '#d62d20', '#f08a1d', '#f2d21b', '#2a9d3f', '#2a62d6', '#8a4bd0', '#8b8f96', '#fafafa']
  var NAME = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'gray', 'white']
  var MULT = { '-2': '#c9c9c9', '-1': '#d4af37', 0: COL[0], 1: COL[1], 2: COL[2], 3: COL[3], 4: COL[4], 5: COL[5], 6: COL[6] }
  var TOL = { 1: ['#7a4a21', '±1%'], 2: ['#d62d20', '±2%'], 5: ['#d4af37', '±5%'], 10: ['#c9c9c9', '±10%'] }
  function RV(v) { return Math.max(0.01, (v.d1 * 10 + v.d2) * Math.pow(10, v.m)) }
  function fmtR(x) { return si(x, 'Ω') }
  var RES_FLOW = [[60, 150], [580, 150]]

  var resAtoms = '', i0, j0
  for (j0 = 0; j0 < 3; j0++) for (i0 = 0; i0 < 9; i0++) resAtoms += '<circle cx="' + (150 + i0 * 42.5) + '" cy="' + (338 + j0 * 22) + '" r="7" fill="#94a3b8"/>'

  PARTS.add({
    id: 'resistor', group: G, name: 'Resistor (fixed, axial)',
    tag: 'Limits current and turns electrical energy into heat: Ohm\'s law in a package.',
    keywords: 'resistor ohm ohms color code band power rating watt carbon film metal wirewound heat resistance current limit voltage divider pull-down',
    svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="rs-lead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset=".5" stop-color="#b9c1cc"/><stop offset="1" stop-color="#7b8594"/></linearGradient>
<linearGradient id="rs-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e8f0"/><stop offset=".5" stop-color="#9aa5b4"/><stop offset="1" stop-color="#64748b"/></linearGradient>
<linearGradient id="rs-core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ecd6"/><stop offset=".55" stop-color="#e6d3b3"/><stop offset="1" stop-color="#c2aa82"/></linearGradient>
<linearGradient id="rs-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff0e4" stop-opacity=".75"/><stop offset=".5" stop-color="#7dd3c0" stop-opacity=".5"/><stop offset="1" stop-color="#2f8f7c" stop-opacity=".55"/></linearGradient>
<radialGradient id="rs-glowg"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".95"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
<filter id="rs-sh" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity=".25"/></filter>
</defs>
<g data-p="lead-l" data-ex="-50,0"><rect x="60" y="146" width="118" height="9" rx="4" fill="url(#rs-lead)" stroke="#6b7280"/><text x="70" y="134" font-size="13" fill="#1e293b">Lead</text></g>
<g data-p="lead-r" data-ex="50,0"><rect x="462" y="146" width="118" height="9" rx="4" fill="url(#rs-lead)" stroke="#6b7280"/><text x="570" y="134" font-size="13" fill="#1e293b" text-anchor="end">Lead</text></g>
<g data-p="core"><rect x="190" y="122" width="260" height="56" rx="12" fill="url(#rs-core)" stroke="#a8946f" filter="url(#rs-sh)"/><path d="M372 178 V250" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3 3"/><text x="372" y="264" font-size="13" fill="#1e293b" text-anchor="middle">Ceramic core</text></g>
<g data-p="cap-l" data-ex="-45,0"><rect x="168" y="116" width="28" height="68" rx="7" fill="url(#rs-cap)" stroke="#546072" filter="url(#rs-sh)"/><text x="168" y="200" font-size="13" fill="#1e293b" text-anchor="end">End cap</text></g>
<g data-p="cap-r" data-ex="45,0"><rect x="444" y="116" width="28" height="68" rx="7" fill="url(#rs-cap)" stroke="#546072" filter="url(#rs-sh)"/><text x="480" y="200" font-size="13" fill="#1e293b">End cap</text></g>
<g data-p="film" data-ex="0,62"><path d="M196 124 L214 124 L214 176 L196 176 Z M426 124 L444 124 L444 176 L426 176 Z" fill="#3b3b3b" opacity=".85"/><path d="M214 176 L226 124 M240 176 L252 124 M266 176 L278 124 M292 176 L304 124 M318 176 L330 124 M344 176 L356 124 M370 176 L382 124 M396 176 L408 124 M414 176 L426 124" stroke="#3b3b3b" stroke-width="5" fill="none" opacity=".85"/><text x="205" y="200" font-size="13" fill="#1e293b">Resistive film</text></g>
<g data-p="coat" data-ex="0,-62"><rect x="204" y="114" width="232" height="72" rx="20" fill="url(#rs-coat)" stroke="#2f8f7c"/><rect id="rs-b1" x="232" y="114" width="15" height="72" fill="#7a4a21"/><rect id="rs-b2" x="258" y="114" width="15" height="72" fill="#000"/><rect id="rs-b3" x="284" y="114" width="15" height="72" fill="#d62d20"/><rect id="rs-b4" x="384" y="114" width="15" height="72" fill="#d4af37"/><rect x="204" y="114" width="232" height="26" rx="13" fill="#fff" opacity=".18"/><text x="320" y="104" font-size="13" fill="#1e293b" text-anchor="middle">Coating and color bands</text></g>
<g data-p="flow"><g id="rs-flow"></g></g>
<g data-p="heat"><ellipse id="rs-glow" cx="320" cy="150" rx="170" ry="52" fill="url(#rs-glowg)" opacity="0" pointer-events="none"/><rect x="505" y="84" width="92" height="28" rx="14" fill="#fee2e2" stroke="#dc2626"/><text x="551" y="103" font-size="13" fill="#7f1d1d" text-anchor="middle">Heat out</text></g>
<g data-p="micro"><rect x="110" y="296" width="420" height="98" rx="12" fill="#0f172a" stroke="#334155"/><text x="122" y="313" font-size="12" fill="#cbd5e1">Inside the film, magnified: electrons (blue) hit atoms (gray)</text><g id="rs-atoms">` + resAtoms + `</g><g id="rs-el"></g><path d="M470 387 L515 387" stroke="#93c5fd" stroke-width="2"/><path d="M515 387 l-6 -4 v8z" fill="#93c5fd"/><text x="440" y="391" font-size="11" fill="#93c5fd" text-anchor="end">current</text></g>
</svg>`,
    parts: [
      { id: 'lead-l', name: 'Lead (wire terminal)', what: 'Tinned copper (or copper-clad steel) wire welded to the end cap. Copper conducts so well that very little of the circuit\'s voltage is lost in it.', does: 'Carries current in and out of the part and also carries some of the heat away into the board or terminal.', look: 'Cutting or bending the lead changes nothing electrically. A cold, cracked solder joint on a lead gives an intermittent extra resistance.' },
      { id: 'lead-r', name: 'Lead (second terminal)', what: 'The other wire terminal. A fixed resistor has no polarity.', does: 'Same job as the first lead. Current may flow either way, and the part behaves the same.', look: 'No polarity: install it in either direction. Only the color-band reading direction matters for you, not for the circuit.' },
      { id: 'cap-l', name: 'End cap', what: 'A metal cap pressed over one end of the ceramic core.', does: 'Makes a solid, low-resistance connection between the lead and the end of the resistive film, so the current has to travel the whole film.', look: 'Looks like a slightly fatter band at each end of the body.' },
      { id: 'cap-r', name: 'End cap (second)', what: 'The matching cap on the other end.', does: 'Same function at the other end of the film.', look: 'A loose or corroded cap shows up as an open resistor.' },
      { id: 'core', name: 'Ceramic core (substrate)', what: 'A solid ceramic rod. Ceramic is an electrical insulator that tolerates high temperature.', does: 'Holds the film in shape, gives it a path to dump its heat into, and keeps current from taking a shortcut through the middle.', look: 'Hidden under the coating. You see it only on a stripped or burnt part.' },
      { id: 'film', name: 'Resistive film', what: 'A thin layer of carbon or metal alloy, usually cut into a spiral groove to lengthen the path.', does: 'This is the actual resistance. Charge pushing through a long, thin, imperfect conductor loses energy as heat: P = I² × R.', look: 'A cooked part often shows a darkened, cracked or open spiral.', calc: 'R = ρ × length ÷ area (ρ is resistivity of the film material)' },
      { id: 'coat', name: 'Coating and color bands', what: 'Protective lacquer or epoxy carrying painted bands.', does: 'Seals the film from moisture and encodes the value: two digits, a multiplier, then a tolerance band.', look: 'Read from the end where the bands bunch together. A gold or silver band is always the last one.' },
      { id: 'flow', name: 'Current (moving charge)', what: 'Charge carriers drifting through the part. The blue dots use the conventional direction, from the higher voltage terminal toward the lower.', does: 'The same current passes through every point of a series path. The faster the dots, the more amps.', look: 'You cannot see current. You infer it from the voltage across a known resistance: I = V ÷ R.', calc: 'I = V ÷ R' },
      { id: 'heat', name: 'Heat', what: 'Not a part, but where all the power goes.', does: 'Every watt the resistor consumes ends up as heat. If dissipation exceeds the rating, the film overheats and burns open.', look: 'A discolored, blistered or smelly body means it was overloaded.', calc: 'P = V × I = I² × R = V² ÷ R' },
      { id: 'micro', name: 'Inside the film (magnified)', what: 'A picture of what happens at the atomic scale: free electrons moving through a lattice of vibrating atoms.', does: 'Electrons speed up in the electric field, hit the lattice and hand over their energy. The lattice vibrates harder, and that vibration is heat.', look: 'Hotter resistor means bigger shaking in the picture. Electrons move against the current arrow because they carry negative charge.' }
    ],
    controls: [
      { id: 'd1', label: 'Band 1 digit', type: 'select', val: 4, opts: COL.map(function (c, i) { return [i, i + ' ' + NAME[i]] }) },
      { id: 'd2', label: 'Band 2 digit', type: 'select', val: 7, opts: COL.map(function (c, i) { return [i, i + ' ' + NAME[i]] }) },
      { id: 'm', label: 'Multiplier band', type: 'select', val: 2, opts: [[-2, 'x0.01 silver'], [-1, 'x0.1 gold'], [0, 'x1 black'], [1, 'x10 brown'], [2, 'x100 red'], [3, 'x1k orange'], [4, 'x10k yellow'], [5, 'x100k green'], [6, 'x1M blue']] },
      { id: 'tol', label: 'Tolerance band', type: 'select', val: 5, opts: [[1, '±1% brown'], [2, '±2% red'], [5, '±5% gold'], [10, '±10% silver']] },
      { id: 'V', label: 'Voltage across it', min: 0, max: 120, step: 1, val: 12, unit: 'V' },
      { id: 'W', label: 'Power rating', type: 'select', val: 0.25, opts: [[0.125, '1/8 W'], [0.25, '1/4 W'], [0.5, '1/2 W'], [1, '1 W'], [2, '2 W']] }
    ],
    calc: function (v) {
      var r = RV(v), i = v.V / r, p = v.V * i, lo = r * (1 - v.tol / 100), hi = r * (1 + v.tol / 100), pct = p / v.W * 100
      return {
        rows: [['Resistance (nominal)', r, 'Ω'], ['Allowed range', fmtR(lo) + ' to ' + fmtR(hi)], ['Current I = V ÷ R', i, 'A'], ['Power P = V × I', p, 'W'], ['Heat per hour', p, 'Wh'], ['Rating used', pct.toFixed(0) + '%', '', pct > 100 ? 'bad' : pct > 70 ? 'warn' : 'good']],
        notes: pct > 100 ? ['Over its rating: it will overheat and may burn open. Use a bigger wattage or a larger resistance.'] : pct > 50 ? ['Above half the rating. Good practice is to keep a resistor at or under about 50% in an enclosed or warm spot.'] : []
      }
    },
    draw: function (svg, v, res, t) {
      var r = RV(v), I = v.V / r, p = v.V * I, pct = Math.min(1.4, p / v.W), ex = exploded(svg)
      A(Q(svg, 'rs-b1'), { fill: COL[v.d1] }); A(Q(svg, 'rs-b2'), { fill: COL[v.d2] }); A(Q(svg, 'rs-b3'), { fill: MULT[v.m] }); A(Q(svg, 'rs-b4'), { fill: TOL[v.tol][0] })
      A(Q(svg, 'rs-glow'), { opacity: (ex ? 0 : Math.min(0.8, pct * 0.6)).toFixed(2) })
      var lg = Math.log10(1 + I * 1000), n = clamp(Math.round(2 + 2.5 * lg), 2, 14), f = Q(svg, 'rs-flow')
      if (f) { f.setAttribute('opacity', ex ? 0 : 1); dots(f, RES_FLOW, n, t * (0.03 + 0.05 * lg) % 1, 4, '#2563eb', 0.9) }
      var at = Q(svg, 'rs-atoms'), amp = 0.6 + 5 * pct
      if (at) { var cs = at.children; for (var k = 0; k < cs.length; k++) { cs[k].setAttribute('transform', 'translate(' + (amp * Math.sin(t * 9 + k * 1.7)).toFixed(2) + ',' + (amp * Math.cos(t * 7.3 + k * 2.1)).toFixed(2) + ')'); cs[k].setAttribute('fill', mix('#94a3b8', '#fb923c', pct)) } }
      var el = Q(svg, 'rs-el'); if (el) { var h = '', lanes = [327, 349, 371], sp = 18 + 40 * lg; for (var q = 0; q < 6; q++) { var ln = lanes[q % 3], x = 520 - (((q * 71 + t * sp) % 400)), y = ln + 3.5 * Math.sin(x * 0.22 + q * 2); h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4" fill="#60a5fa"/>' } el.innerHTML = h }
    },
    formulas: [
      { name: 'What the units measure', eq: 'I = Q ÷ t     V = W ÷ Q', vars: 'I amps, Q coulombs of charge, t seconds, V volts, W joules of energy', why: 'Current is how much charge passes a point each second. Voltage is how much energy each coulomb picks up or gives up. One amp is one coulomb per second, roughly 6.24 quintillion electrons. One volt is one joule per coulomb.', ex: 'A 12 V source delivering 2 A moves 2 coulombs each second and hands each coulomb 12 joules, so it supplies 24 J every second, 24 W.' },
      { name: 'Ohm\'s law', eq: 'V = I × R     I = V ÷ R     R = V ÷ I', vars: 'V volts, I amps, R ohms', why: 'Voltage is the push, resistance is the opposition and current is the result. For a resistor the three always move together: double the resistance at the same voltage and the current halves.', ex: '12 V across 470 Ω gives 12 ÷ 470 = 25.5 mA.' },
      { name: 'Power dissipated', eq: 'P = V × I = I² × R = V² ÷ R', vars: 'P watts', why: 'Power is energy per second. Each coulomb gives up V joules and I coulombs pass each second, so P = V × I. Every watt a resistor consumes becomes heat, so the wattage rating is a heat limit, not a signal limit.', ex: '12 V across 470 Ω is 0.306 W. That is too much for a 1/4 W part.' },
      { name: 'Series and parallel', eq: 'Series: R = R1 + R2 + ...     Parallel: 1 ÷ R = 1 ÷ R1 + 1 ÷ R2 + ...', why: 'Series adds because the same current must squeeze through each in turn. Parallel gives the current more paths, so the total always lands below the smallest branch. Two equal resistors in parallel are half of one.', ex: 'Two 100 Ω in parallel are 50 Ω. 100 Ω and 10 Ω in parallel are 9.09 Ω.' },
      { name: 'Resistance from the material', eq: 'R = ρ × L ÷ A', vars: 'resistivity ρ (ohm-meters), length L, cross-section area A', why: 'More length means more collisions in a row. More area gives the charge more lanes. This is why a thin spiral film is high resistance and why an undersized conductor runs hot and drops voltage.', ex: 'Copper has about 1.7 × 10⁻⁸ Ω·m. 100 m of 2.08 mm² (14 AWG) copper is about 0.8 Ω one way.' },
      { name: 'Resistance changes with temperature', eq: 'R(T) = R20 × [1 + α × (T − 20)]', vars: 'α is the temperature coefficient per degree C; copper is about 0.0039', why: 'Hot metal has more violent lattice vibration, so more collisions and higher resistance. Carbon and thermistor materials can go the other way. This is why a cold heater element draws a big surge.', ex: 'Copper at 75 °C is about 1 + 0.0039 × 55 = 1.21 times its 20 °C resistance.' },
      { name: 'Color code', eq: 'Value = (digit1 digit2) × 10^multiplier, ±tolerance', why: '4-band: two digits, a multiplier, a tolerance. 5-band adds a third digit for precision parts. Digits run black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, gray 8, white 9. Gold multiplier is 0.1, silver 0.01. Tolerance: brown 1%, red 2%, gold 5%, silver 10%.', ex: 'Yellow, violet, red, gold = 47 × 100 = 4.7 kΩ, ±5%.' }
    ],
    variations: [
      { name: 'Carbon film and metal film', text: 'Carbon film is cheap and common, usually ±5%. Metal film is tighter (±1% or better), lower noise and more stable with temperature, the usual choice for sensing and instruments.' },
      { name: 'Wirewound power resistor', text: 'Resistance wire wound on a ceramic form, handling tens or hundreds of watts. It is also an inductor, so it is a poor choice at high frequency. Used for dynamic braking resistors, load banks and dummy loads.', set: { V: 100, W: 2, d1: 1, d2: 0, m: 2 } },
      { name: 'Carbon composition (old)', text: 'A solid slug of carbon and binder. Tough against surges but drifts with humidity and age; you meet them in vintage equipment.' },
      { name: 'Surface mount (SMD)', text: 'Tiny chips with printed digits instead of bands: 103 means 10 followed by 3 zeros, 10 kΩ; 4R7 means 4.7 Ω. Many are rated 1/10 to 1/4 W.' },
      { name: 'Variable: potentiometer and rheostat', text: 'A wiper slides along a resistive track. Three terminals make a voltage divider (potentiometer); two terminals make a variable resistor (rheostat). See the next component.' },
      { name: 'Sensing resistors: thermistor, varistor (MOV), photoresistor', text: 'Resistance changes with temperature (NTC falls, PTC rises), with voltage (a MOV clamps surges) or with light (an LDR falls in light).' },
      { name: 'Big resistors on the job', text: 'Neutral grounding resistors, motor braking and starting resistors, heater elements, load banks and bleeder resistors on capacitors are all just large resistors. The same I²R sizes them.' }
    ],
    field: [
      'Read the bands from the end where they are bunched; a gold or silver band is always the last (tolerance) band.',
      'Measure a suspect resistor out of circuit. Other paths in parallel make an in-circuit meter reading read low.',
      'The normal failure is open or drifted high. An overheated resistor almost never fails short.',
      'Keep dissipation at or under about half the rated watts, and derate more in an enclosure or high ambient.',
      'A discolored (browned) body or a burnt smell means it ran far over its rating. Find out why before replacing it, or the new one will cook as well.',
      'Within tolerance is not exact: a 4.7 kΩ ±5% part may read anywhere from 4.47 to 4.94 kΩ and still be good.',
      'Never open an energized resistor circuit to check it. A resistor with voltage on it is a heater whether or not it is working.'
    ],
    tour: [
      { title: 'What a resistor is for', focus: ['core', 'film', 'coat'], text: 'A resistor opposes current. It does not store energy and it does not make any. It turns electrical energy into heat in a controlled amount. That lets you set a current, divide a voltage, or burn off energy on purpose, as in a heater or a braking resistor.', zoom: false },
      { title: 'What charge, current and voltage really are', focus: ['micro'], text: 'Matter is made of atoms, and atoms carry charge: positive in the nucleus, negative in the electrons around it. In a metal or carbon, some electrons are loose and free to wander. Voltage is a push on those electrons, measured as energy handed to each unit of charge. Current is how much charge slides past a point each second. Because early scientists guessed the direction wrong, the arrow for current points the opposite way the electrons actually drift.' },
      { title: 'Why a resistor gets hot', focus: ['micro', 'heat'], text: 'In the magnified picture, the push speeds electrons up, but the lattice of atoms is in the way. Each electron bumps into vibrating atoms and hands over what it gained. The atoms shake harder, and that shaking is what we call heat. More current means more handoffs per second. That is why the heat goes with the square of the current.' },
      { title: 'The resistive film sets the ohms', focus: ['film'], explode: 70, text: 'Resistance depends on the shape and the material. A longer path means more collisions in a row. A thinner path leaves fewer lanes for the charge. So a maker cuts the film into a spiral groove. That packs a long thin path onto a small body and sets the value exactly.' },
      { title: 'Core and end caps', focus: ['core', 'cap-l', 'cap-r', 'lead-l', 'lead-r'], explode: 60, text: 'The ceramic core is an insulator that survives high heat, and it carries the film. The metal end caps clamp onto the ends of the film so every bit of the current has to travel its whole length. The wire leads weld to the caps and join the part to the circuit.' },
      { title: 'Coating and color code', focus: ['coat'], explode: 60, text: 'The lacquer seals the film and carries the painted bands. The first two bands are digits, the third is how many zeros to add, and the last is the tolerance. Yellow, violet, red, gold reads four, seven, times one hundred, plus or minus five percent: four point seven kilo-ohms. Change the bands in Explore and watch the value change.' },
      { title: 'Current and heat on the job', focus: ['flow', 'heat', 'film'], text: 'Raise the voltage and the current rises in direct proportion, but the heat rises with the square. Double the voltage and you get four times the power. A quarter-watt part with twelve volts across four hundred seventy ohms is already over its rating. Always check the wattage, and aim for half of it.' },
      { title: 'How it fails and how to spot it', focus: ['coat', 'film'], explode: 40, text: 'An overloaded resistor usually goes open: the film burns through and the current stops. You may see a browned or blistered body and smell it. Pull one lead or isolate it, and measure with a meter. Heating elements and braking resistors are the same idea at bigger scale, and a bleeder resistor across a capacitor is the same idea doing a safety job.' }
    ],
    summary: ['A resistor opposes current: V = I × R.', 'Voltage is energy per charge, current is charge per second, so power P = V × I.', 'All of a resistor\'s power becomes heat: P = I² × R = V² ÷ R. Doubling voltage quadruples heat.', 'Resistance comes from the material and the shape: R = ρ × L ÷ A.', 'Series resistances add; parallel resistances combine to less than the smallest.', 'Color bands give digits, a multiplier and a tolerance. Size by wattage with margin.'],
    quiz: [
      { q: 'A 100 Ω resistor has 10 V across it. How much current flows?', opts: ['0.1 A', '1 A', '10 A', '0.01 A'], a: 0, why: 'I = V ÷ R = 10 ÷ 100 = 0.1 A. The power is V × I = 1 W.' },
      { q: 'Two 200 Ω resistors are in parallel. What is the total?', opts: ['400 Ω', '200 Ω', '100 Ω', '50 Ω'], a: 2, why: 'Equal resistors in parallel divide by the number of branches: 200 ÷ 2 = 100 Ω.' },
      { q: 'The voltage across a fixed resistor doubles. The power it dissipates becomes...', opts: ['Twice', 'Four times', 'Half', 'Unchanged'], a: 1, why: 'P = V² ÷ R, so power follows the square of the voltage. Doubling the voltage doubles the current and doubles the energy per charge: 2 × 2 = 4.' },
      { q: 'At the atomic level, why does a resistor get hot?', opts: ['Electrons are used up inside it', 'Electrons collide with the vibrating lattice and give up their energy', 'The insulation traps charge', 'The magnetic field inside it heats the film'], a: 1, why: 'Electrons are not consumed. They hand their gained energy to the lattice in collisions, and lattice vibration is heat.' },
      { q: 'Bands read red, red, brown, silver. What is the value?', opts: ['220 \u03a9 \u00b110%', '22 \u03a9 \u00b110%', '2.2 k\u03a9 \u00b15%', '221 \u03a9'], a: 0, why: 'Red 2 and red 2 make 22, and brown means multiply by 10, so 220 \u03a9. Silver is \u00b110%.' }
    ],
    assume: ['Ideal resistor: no inductance, capacitance or noise, constant value.', 'Wattage ratings assume about 70 °C ambient on typical leaded parts; real derating curves vary by maker.', 'Copper resistivity 1.7e-8 ohm-meters and α = 0.0039 are typical room-temperature values.', 'The microscopic picture is a teaching cartoon. Real electrons move at huge random speeds, with a slow net drift on top.']
    ,
    refs: [
      { t: 'TE Connectivity: resistor color codes (3-, 4-, 5- and 6-band reading)', u: 'https://www.te.com/en/products/passive-active-electronic-components/resistors/intersection/resistor-color-codes.html' },
      { t: 'IEC 60062: marking codes for resistors and capacitors (preview)', u: 'https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60062{ed6.1}b.pdf' },
      { t: 'Textbook basics: Ohm\'s law, resistivity, Joule heating (any circuits text)' }
    ]
  })
  /* =================== 2. POTENTIOMETER AND RHEOSTAT =================== */
  function zz(x, y0, y1, n, amp) { // vertical zigzag resistor symbol
    var d = 'M' + x + ' ' + y0, L = y1 - y0, lead = Math.min(8, Math.abs(L) * 0.1), s = (L - 2 * lead) / n, y = y0 + lead
    d += ' L' + x + ' ' + y.toFixed(1)
    for (var k = 0; k < n; k++) { y += s; d += ' L' + (x + (k % 2 === 0 ? amp : -amp)) + ' ' + (y - s / 2).toFixed(1) }
    return d + ' L' + x + ' ' + y1
  }
  function taperF(x, tp) { x = clamp(x, 0, 1); return tp === 2 ? (Math.pow(81, x) - 1) / 80 : x } // audio (log) taper: 10% resistance at half rotation
  var PT = { cx: 165, cy: 270, rx: 80, ry: 32, a0: 118, span: 304 }
  function ptPoint(deg, k) { var a = deg * Math.PI / 180; return [PT.cx + PT.rx * (k || 1) * Math.cos(a), PT.cy + PT.ry * (k || 1) * Math.sin(a)] }
  function ptArc(k) { var p0 = ptPoint(PT.a0, k), p1 = ptPoint(PT.a0 + PT.span, k); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + (PT.rx * k) + ' ' + (PT.ry * k) + ' 0 1 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) }
  var PT_TOP = [[470, 40], [470, 40]], PT_BOT = [[470, 40]], PT_LOAD = [[470, 40]]
  PARTS.add({
    id: 'potentiometer', group: G, name: 'Potentiometer and rheostat',
    tag: 'A resistive track with a sliding contact: three terminals make a voltage divider, two make a variable resistor.',
    keywords: 'potentiometer pot rheostat variable resistor wiper taper audio linear voltage divider dimmer trimmer trim pot 0-10V',
    svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="pt-case" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e293b"/><stop offset=".5" stop-color="#475569"/><stop offset="1" stop-color="#1e293b"/></linearGradient>
<linearGradient id="pt-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d99a6"/><stop offset=".4" stop-color="#e2e8f0"/><stop offset="1" stop-color="#6b7684"/></linearGradient>
<linearGradient id="pt-cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a063"/><stop offset="1" stop-color="#a65f25"/></linearGradient>
<linearGradient id="pt-knob" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f172a"/><stop offset=".45" stop-color="#475569"/><stop offset="1" stop-color="#0f172a"/></linearGradient>
<filter id="pt-sh" x="-10%" y="-10%" width="125%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#0f172a" flood-opacity=".28"/></filter>
</defs>
<g data-p="case"><path d="M60 270 L60 298 A105 42 0 0 0 270 298 L270 270 Z" fill="url(#pt-case)" filter="url(#pt-sh)"/><ellipse cx="165" cy="270" rx="105" ry="42" fill="#334155" stroke="#0f172a"/><ellipse cx="165" cy="270" rx="94" ry="36" fill="#3f4d63"/><text x="165" y="312" font-size="13" fill="#e2e8f0" text-anchor="middle">Case</text></g>
<g data-p="terms" data-ex="0,24"><g fill="url(#pt-cu)" stroke="#7c4a1e"><rect x="104" y="318" width="12" height="34" rx="2"/><rect x="159" y="324" width="12" height="28" rx="2"/><rect x="214" y="318" width="12" height="34" rx="2"/></g><g fill="#fff"><circle cx="110" cy="342" r="3"/><circle cx="165" cy="344" r="3"/><circle cx="220" cy="342" r="3"/></g><text x="110" y="370" font-size="13" fill="#1e293b" text-anchor="middle">1</text><text x="165" y="370" font-size="13" fill="#1e293b" text-anchor="middle">W</text><text x="220" y="370" font-size="13" fill="#1e293b" text-anchor="middle">3</text><text x="300" y="352" font-size="13" fill="#1e293b">Terminals</text></g>
<g data-p="track" data-ex="0,-40"><path d="` + ptArc(1) + `" fill="none" stroke="#e6d3b3" stroke-width="22" stroke-linecap="butt"/><path d="` + ptArc(1) + `" fill="none" stroke="#1f2937" stroke-width="12" stroke-linecap="butt"/><path d="` + ptArc(1) + `" fill="none" stroke="#475569" stroke-width="3" stroke-dasharray="2 5" opacity=".6"/><rect x="95" y="288" width="22" height="12" rx="2" fill="url(#pt-cu)" stroke="#7c4a1e"/><rect x="213" y="288" width="22" height="12" rx="2" fill="url(#pt-cu)" stroke="#7c4a1e"/><text x="288" y="292" font-size="13" fill="#1e293b">Resistive track</text></g>
<g data-p="wiper" data-ex="0,-88"><circle cx="165" cy="262" r="15" fill="url(#pt-cu)" stroke="#7c4a1e"/><path id="pt-arm" d="M165 262 L165 230" stroke="#c97b3a" stroke-width="7" stroke-linecap="round" fill="none"/><path id="pt-arm2" d="M165 262 L165 230" stroke="#f1c9a0" stroke-width="2" stroke-linecap="round" fill="none"/><circle id="pt-tip" cx="165" cy="230" r="6" fill="#7c4a1e" stroke="#fde68a" stroke-width="1.5"/><text x="288" y="238" font-size="13" fill="#1e293b">Wiper (sliding contact)</text></g>
<g data-p="shaft" data-ex="0,-150"><rect x="153" y="196" width="24" height="64" fill="url(#pt-metal)" stroke="#546072" filter="url(#pt-sh)"/><path d="M153 214 H177 M153 222 H177" stroke="#546072" opacity=".5"/><path d="M129 168 L129 192 A36 12 0 0 0 201 192 L201 168 Z" fill="url(#pt-knob)"/><ellipse cx="165" cy="168" rx="36" ry="12" fill="#64748b" stroke="#0f172a"/><path id="pt-ptr" d="M165 168 L165 160" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/><text x="212" y="180" font-size="13" fill="#1e293b">Shaft and knob</text></g>
<g data-p="divider">
<g id="pt-sch-pot"><path d="M470 36 V66 M470 204 V228" stroke="#334155" stroke-width="2" fill="none"/><path d="` + zz(470, 66, 204, 14, 9) + `" stroke="#334155" stroke-width="2.2" fill="none"/><path id="pt-warrow" d="M432 140 H462" stroke="#c97b3a" stroke-width="3"/><path id="pt-warrowh" d="M462 140 l-9 -5 v10z" fill="#c97b3a"/><path id="pt-wout" d="M470 140 H540 V104" stroke="#334155" stroke-width="2" fill="none"/><path d="M540 104 V104" stroke="#334155" stroke-width="2"/><path id="pt-loadz" d="` + zz(540, 104, 196, 8, 8) + `" stroke="#334155" stroke-width="2.2" fill="none"/><path d="M540 196 V228 H470" stroke="#334155" stroke-width="2" fill="none"/><path d="M455 228 H485 M461 234 H479 M467 240 H473" stroke="#334155" stroke-width="2"/><circle id="pt-node" cx="470" cy="140" r="4.5" fill="#dc2626"/><g id="pt-d1"></g><g id="pt-d2"></g><g id="pt-d3"></g><text id="pt-sup" x="480" y="34" font-size="13" fill="#1e293b">+12 V</text><text id="pt-vo" x="552" y="100" font-size="13" font-weight="700" fill="#b91c1c">Vout</text><text id="pt-ld" x="552" y="150" font-size="12" fill="#334155">Load</text><text id="pt-r1" x="484" y="86" font-size="12" fill="#334155">top</text><text id="pt-r2" x="484" y="214" font-size="12" fill="#334155">bottom</text></g>
<g id="pt-sch-rh" style="display:none"><path d="M470 36 V66 M470 130 V136 M470 204 V228" stroke="#334155" stroke-width="2" fill="none"/><path d="` + zz(470, 66, 130, 6, 9) + `" stroke="#334155" stroke-width="2.2" fill="none"/><path d="M448 128 L492 72" stroke="#c97b3a" stroke-width="3"/><path d="M492 72 l-4 9 l-6 -5z" fill="#c97b3a"/><path d="` + zz(470, 136, 204, 7, 9) + `" stroke="#334155" stroke-width="2.2" fill="none"/><path d="M455 228 H485 M461 234 H479 M467 240 H473" stroke="#334155" stroke-width="2"/><g id="pt-d4"></g><text x="505" y="104" font-size="13" fill="#1e293b">Rheostat</text><text id="pt-rr" x="505" y="120" font-size="12" fill="#334155">R</text><text x="505" y="172" font-size="13" fill="#1e293b">Load</text><text id="pt-rl" x="505" y="188" font-size="12" fill="#334155">R</text><text id="pt-sup2" x="480" y="34" font-size="13" fill="#1e293b">+12 V</text></g>
</g>
<g data-p="taper"><rect x="404" y="256" width="216" height="132" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="416" y="274" font-size="12" fill="#1e293b">Taper: resistance vs shaft rotation</text><path d="M432 366 V284 M432 366 H606" stroke="#64748b" stroke-width="1.5" fill="none"/><path d="` + curvePath(function (u) { return taperF(u, 1) }, 432, 284, 170, 82, 20) + `" stroke="#94a3b8" stroke-width="2" fill="none" stroke-dasharray="4 3"/><path d="` + curvePath(function (u) { return taperF(u, 2) }, 432, 284, 170, 82, 40) + `" stroke="#94a3b8" stroke-width="2" fill="none" stroke-dasharray="4 3"/><path id="pt-tcur" d="M432 366 L602 284" stroke="#2563eb" stroke-width="3" fill="none"/><circle id="pt-tdot" cx="517" cy="325" r="5.5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><text x="609" y="380" font-size="11" fill="#475569" text-anchor="end">rotation, 0 to 100%</text><text x="420" y="325" font-size="11" fill="#475569" text-anchor="middle" transform="rotate(-90 420 325)">resistance</text><text x="470" y="300" font-size="11" fill="#475569">linear</text><text x="504" y="356" font-size="11" fill="#475569">audio (log)</text></g>
</svg>`,
    parts: [
      { id: 'case', name: 'Case (housing)', what: 'A plastic or metal body that holds the track, wiper and shaft in line.', does: 'Keeps dust out, supports the shaft and gives the part its panel-mount or PC-board form.', look: 'Panel pots have a threaded bushing and a nut. Small trimmers (trim pots) have a screwdriver slot instead of a shaft.' },
      { id: 'track', name: 'Resistive track', what: 'A curved strip of carbon, conductive plastic or (in power rheostats) wound resistance wire, laid on an insulating base, with a copper pad at each end.', does: 'It is a fixed resistor bent into an arc. Current flowing through it makes the voltage fall steadily along its length, like a hill with a constant slope.', look: 'The end-to-end resistance is the number on the label: 10 k, 50 k, 100 k. Measure terminals 1 and 3 and you read the full value no matter where the knob is.', calc: 'R(total) is measured across terminals 1 and 3' },
      { id: 'wiper', name: 'Wiper (sliding contact)', what: 'A springy metal arm that rubs on the track and connects to the center terminal.', does: 'It picks off the voltage at the one spot on the track it touches. Turning the shaft slides it to another spot, picking a different voltage.', look: 'Dirt, oxidation and wear on the track cause scratchy noise and jumping readings. Cleaning spray or replacement fixes it.', calc: 'Vout = Vin × (R bottom) ÷ (R total), unloaded' },
      { id: 'shaft', name: 'Shaft and knob', what: 'The turned rod, usually brass or steel, with the knob on its end. It carries the wiper.', does: 'Converts your hand turning into wiper position. Panel pots usually turn about 270 to 300 degrees.', look: 'Multi-turn pots use a worm gear and give 10 to 25 turns for fine adjustment. A stop at each end limits the travel.' },
      { id: 'terms', name: 'Terminals 1, W, 3', what: 'Three solder lugs or pins: the two ends of the track and the wiper in the middle.', does: 'Use all three and you have a voltage divider (potentiometer). Use only one end and the wiper and you have a variable resistor (rheostat).', look: 'The center lug is the wiper. If a rheostat is made from a pot, many people tie the unused end to the wiper so a lifted wiper cannot open the circuit.' },
      { id: 'divider', name: 'Circuit it makes', what: 'The schematic of how the pot or rheostat is wired.', does: 'In pot mode the track is split by the wiper into a top part and a bottom part, in series across the supply. The output at the wiper is the voltage across the bottom part. In rheostat mode the used part simply sits in series with the load.', look: 'Light loads leave the divider alone. A heavy load across the output pulls the output down: that is loading.', calc: 'Vout = V × R(bottom ∥ load) ÷ (R top + R(bottom ∥ load))' },
      { id: 'taper', name: 'Taper (law)', what: 'The shape of resistance versus shaft angle.', does: 'Linear taper (often marked B) gives resistance in proportion to angle. Audio or log taper (marked A) gives low resistance changes at first and big ones near the end, matched to how ears judge loudness.', look: 'Typical code (varies by maker and region, check the data sheet): B10K is a 10 kΩ linear pot; A10K is audio taper. An audio pot at mid-rotation is only about 10 to 20 percent of the full value.' }
    ],
    controls: [
      { id: 'mode', label: 'Wiring', type: 'select', val: 1, opts: [[1, 'Potentiometer (voltage divider)'], [2, 'Rheostat (variable resistor in series)']] },
      { id: 'pos', label: 'Shaft rotation', min: 0, max: 100, step: 1, val: 60, unit: '%' },
      { id: 'V', label: 'Supply voltage', min: 0, max: 120, step: 1, val: 12, unit: 'V' },
      { id: 'Rt', label: 'Track resistance (end to end)', type: 'select', val: 10000, opts: [[100, '100 Ω'], [1000, '1 kΩ'], [10000, '10 kΩ'], [100000, '100 kΩ']] },
      { id: 'tp', label: 'Taper', type: 'select', val: 1, opts: [[1, 'Linear (B)'], [2, 'Audio / log (A)']] },
      { id: 'RL', label: 'Load on the output', type: 'select', val: 1e9, opts: [[100, '100 Ω'], [1000, '1 kΩ'], [10000, '10 kΩ'], [100000, '100 kΩ'], [1e9, 'None (voltmeter only)']] }
    ],
    calc: function (v) {
      var f = taperF(v.pos / 100, v.tp), Rb = f * v.Rt, Rtop = (1 - f) * v.Rt, RL = v.RL, rows, notes = []
      if (v.mode === 2) {
        var I = v.V / (Rb + RL), Vr = I * Rb, Vl = I * RL, Pr = I * I * Rb, Pl = I * I * RL
        rows = [['Rheostat resistance in circuit', Rb, 'Ω'], ['Load resistance', RL >= 1e9 ? 'none' : RL, RL >= 1e9 ? '' : 'Ω'], ['Current I = V ÷ (R + load)', I, 'A'], ['Voltage across rheostat', Vr, 'V'], ['Voltage across load', Vl, 'V'], ['Power in the rheostat', Pr, 'W', Pr > 2 ? 'bad' : Pr > 0.5 ? 'warn' : 'good'], ['Power in the load', Pl, 'W']]
        if (RL >= 1e9) notes.push('A rheostat needs a load in series to carry current. With none, nothing flows.')
        if (Pr > 0.5) notes.push('Rheostats are power parts. Check the wattage on the nameplate; a small pot will overheat at this level. Power peaks near mid-travel when the rheostat equals the load.')
      } else {
        var Rp = Rb * RL / (Rb + RL || 1), Rs = Rtop + Rp, Is = v.V / (Rs || 1), Vo = v.V * Rp / (Rs || 1), Vu = v.V * f, Il = Vo / RL, Ib = Rb > 0 ? Vo / Rb : 0, P = Is * Is * Rtop + Vo * Ib, err = Vu - Vo
        rows = [['Wiper position (fraction of resistance)', (f * 100).toFixed(1) + '%'], ['Top part / bottom part', fmtR(Rtop) + ' / ' + fmtR(Rb)], ['Unloaded output = V × f', Vu, 'V'], ['Output with load', Vo, 'V', err > 0.05 * Math.max(v.V, 1e-9) ? 'warn' : 'good'], ['Loading error', err, 'V'], ['Supply current', Is, 'A'], ['Wiper (load) current', Il, 'A', Il > 0.02 ? 'bad' : Il > 0.005 ? 'warn' : 'good'], ['Power dissipated in the track', P, 'W', P > 0.5 ? 'bad' : P > 0.25 ? 'warn' : 'good']]
        if (err > 0.05 * Math.max(v.V, 1e-9)) notes.push('The load is pulling the output down by more than 5% of the supply. A rule of thumb: the load should be at least ten times the track resistance.')
        if (Il > 0.005) notes.push('Wiper current is high. The sliding contact is meant for signal-level currents, not for carrying a load. Use the pot to command a driver or a 0-10 V input instead.')
        if (P > 0.25) notes.push('Track power is above typical small-pot ratings (about 0.25 to 0.5 W). Use a higher track resistance or a power-rated part.')
      }
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var pos = v.pos / 100, f = taperF(pos, v.tp), deg = PT.a0 + PT.span * pos, tip = ptPoint(deg, 1), rm = ptPoint(deg, 0.5)
      A(Q(svg, 'pt-arm'), { d: 'M165 262 L' + tip[0].toFixed(1) + ' ' + (tip[1] - 8).toFixed(1) }); A(Q(svg, 'pt-arm2'), { d: 'M165 261 L' + tip[0].toFixed(1) + ' ' + (tip[1] - 9).toFixed(1) })
      A(Q(svg, 'pt-tip'), { cx: tip[0].toFixed(1), cy: (tip[1] - 8).toFixed(1) })
      var a = deg * Math.PI / 180; A(Q(svg, 'pt-ptr'), { d: 'M165 168 L' + (165 + 28 * Math.cos(a)).toFixed(1) + ' ' + (168 + 9.5 * Math.sin(a)).toFixed(1) })
      var rh = v.mode === 2; Q(svg, 'pt-sch-pot').style.display = rh ? 'none' : ''; Q(svg, 'pt-sch-rh').style.display = rh ? '' : 'none'
      var RL = v.RL, Rb = f * v.Rt, Rtop = (1 - f) * v.Rt, yt = 66, yb = 204, wy = yb - f * (yb - yt)
      A(Q(svg, 'pt-tcur'), { d: curvePath(function (u) { return taperF(u, v.tp) }, 432, 284, 170, 82, 40) })
      A(Q(svg, 'pt-tdot'), { cx: (432 + 170 * pos).toFixed(1), cy: (366 - 82 * f).toFixed(1) })
      var sup = '+' + parseFloat(v.V.toFixed(1)) + ' V'; Q(svg, 'pt-sup').textContent = sup; Q(svg, 'pt-sup2').textContent = sup
      if (!rh) {
        var Rp = Rb * RL / (Rb + RL || 1), Rs = Rtop + Rp, Is = v.V / (Rs || 1), Vo = v.V * Rp / (Rs || 1), Il = Vo / RL, Ib = Rb > 0 ? Vo / Rb : 0
        A(Q(svg, 'pt-warrow'), { d: 'M432 ' + wy.toFixed(1) + ' H462' }); A(Q(svg, 'pt-warrowh'), { d: 'M462 ' + wy.toFixed(1) + ' l-9 -5 v10z' }); A(Q(svg, 'pt-node'), { cy: wy.toFixed(1) })
        A(Q(svg, 'pt-wout'), { d: 'M470 ' + wy.toFixed(1) + ' H540 V104' })
        Q(svg, 'pt-vo').textContent = 'Vout ' + si(Vo, 'V', 3); Q(svg, 'pt-ld').textContent = RL >= 1e9 ? 'open' : si(RL, 'Ω')
        Q(svg, 'pt-r1').textContent = Rtop > 0 ? si(Rtop, 'Ω') : '0'; Q(svg, 'pt-r2').textContent = Rb > 0 ? si(Rb, 'Ω') : '0'
        var lg = function (i) { return Math.log10(1 + i * 1000) }
        dots(Q(svg, 'pt-d1'), [[470, 36], [470, wy]], clamp(Math.round(1 + 2.2 * lg(Is)), 1, 8), t * (0.04 + 0.05 * lg(Is)) % 1, 3.5, '#2563eb')
        dots(Q(svg, 'pt-d2'), [[470, wy], [470, 228]], Ib > 0 ? clamp(Math.round(1 + 2.2 * lg(Ib)), 1, 8) : 0, t * (0.04 + 0.05 * lg(Ib)) % 1, 3.5, '#2563eb')
        dots(Q(svg, 'pt-d3'), [[470, wy], [540, wy], [540, 104], [540, 228], [470, 228]], Il > 1e-9 ? clamp(Math.round(1 + 2.2 * lg(Il)), 1, 8) : 0, t * (0.04 + 0.05 * lg(Il)) % 1, 3.5, '#f59e0b')
      } else {
        var I = v.V / (Rb + RL), lg2 = Math.log10(1 + I * 1000)
        Q(svg, 'pt-rr').textContent = si(Rb, 'Ω'); Q(svg, 'pt-rl').textContent = RL >= 1e9 ? 'open' : si(RL, 'Ω')
        dots(Q(svg, 'pt-d4'), [[470, 36], [470, 228]], I > 1e-9 ? clamp(Math.round(1 + 3 * lg2), 1, 10) : 0, t * (0.04 + 0.05 * lg2) % 1, 3.5, '#2563eb')
      }
    },
    formulas: [
      { name: 'Unloaded voltage divider', eq: 'Vout = Vin × R2 ÷ (R1 + R2)', vars: 'R1 is the part between the supply and the wiper, R2 between the wiper and common', why: 'The same current flows through both parts. The voltage across each part is that current times its resistance, so the supply voltage splits in proportion to resistance. Turning the knob only changes the ratio.', ex: '12 V on a 10 kΩ pot with the wiper 60% of the way up: Vout = 12 × 6 k ÷ 10 k = 7.2 V.' },
      { name: 'Loaded divider', eq: 'Vout = Vin × (R2 ∥ RL) ÷ [R1 + (R2 ∥ RL)]', vars: 'R2 ∥ RL means R2 in parallel with the load', why: 'A load across the output sits in parallel with the bottom part. That lowers the bottom resistance, so the output drops. Keep the load many times larger than the pot.', ex: 'The same pot with a 10 kΩ load: bottom part 6 k ∥ 10 k = 3.75 k, so Vout = 12 × 3.75 ÷ (4 + 3.75) = 5.8 V instead of 7.2 V.' },
      { name: 'Linear and log taper', eq: 'Linear: R = Rtotal × x     Audio: R ≈ Rtotal × (81^x − 1) ÷ 80', vars: 'x is shaft rotation from 0 to 1', why: 'The audio curve here is a teaching model that puts about 10% of the resistance at half rotation. Real log pots are built from two linear sections and vary by maker.', ex: 'At x = 0.5 the linear pot is 50% of full value, the audio model is (9 − 1) ÷ 80 = 10%.' },
      { name: 'Rheostat current', eq: 'I = V ÷ (R rheostat + R load)', why: 'A rheostat steers current by changing the series resistance. All the extra voltage it removes becomes heat in the rheostat, so it wastes power. It is the old way to dim or slow things.', ex: '120 V, 60 Ω lamp, 60 Ω rheostat: I = 1 A. The lamp sees 60 V and the rheostat burns 60 W.' },
      { name: 'Power in the rheostat', eq: 'P = I² × R rheostat', why: 'Maximum power transfer to the rheostat happens when its resistance equals the load. Rheostats are therefore built with wire and heat sinking, rated in tens or hundreds of watts.', ex: '1 A through 60 Ω is 60 W.' },
      { name: 'Wiper current limit', eq: 'I wiper stays small: microamps to a few milliamps', why: 'The wiper contact is a small spring on a thin track. Treat it as a signal contact, not a power contact.' }
    ],
    variations: [
      { name: 'Rotary, slide, multi-turn and trimmer', text: 'Rotary panel pots turn about 270 degrees. Slide pots (faders) move in a line. Multi-turn pots give 10 to 25 turns for precise setting. Trimmers (trim pots) are screwdriver-set and meant to be adjusted once on the bench.' },
      { name: 'Linear (B) and audio (A) taper', text: 'Linear tracks suit control and measurement, like a speed reference. Audio taper suits volume. A mismatched taper makes a control feel wrong: all the action in the last quarter turn, or none of it.', set: { tp: 2, pos: 50 } },
      { name: 'Wirewound rheostat', text: 'Resistance wire on a ceramic ring with the wiper rubbing the turns. Rated 25 W up to hundreds of watts. Used to set motor field current, dim lamps in old stage lighting, and as load testers.', set: { mode: 2, Rt: 100, RL: 100, V: 24, pos: 50 } },
      { name: 'Loaded pot (loading error)', text: 'Add a 10 kΩ load to a 10 kΩ pot and watch the output sag. This is the main reason precision circuits buffer the wiper with an amplifier.', set: { mode: 1, pos: 60, Rt: 10000, RL: 10000, V: 12 } },
      { name: '0-10 V and 4-20 mA speed reference', text: 'A 5 kΩ or 10 kΩ pot across a 10 V reference gives a 0 to 10 V command for a drive or controller. The pot only has to feed a high-impedance input.', set: { mode: 1, Rt: 10000, V: 10, pos: 50, RL: 1e9, tp: 1 } },
      { name: 'Digital pot and encoder', text: 'Chips with a ladder of resistors and electronic switches replace the mechanical wiper in many modern panels. They have no wear but limited voltage and current.' }
    ],
    field: [
      'Meter terminals 1 and 3 with power off: you should read the nameplate value (within about 20%) at any knob position.',
      'Meter 1 to W, then W to 3. The two readings should add up to the total and move in opposite directions as you turn the knob.',
      'Scratchy noise, jumping readings or dead spots mean a worn or dirty track. Cleaner can help briefly; replace for lasting repair.',
      'If a pot used as a rheostat opens when the wiper lifts, tie the unused end to the wiper so the circuit is never open.',
      'A reference pot turned to 0 or 100% might reach a drive stop. Make sure the drive is not supposed to see exactly zero or exactly full-scale.',
      'Never use a small pot in a power circuit. A rheostat or a variable transformer dimmer handles power; a pot handles signals.',
      'Always remove power before turning a wirewound rheostat that carries real current: opening the circuit as the wiper jumps between turns can arc.'
    ],
    tour: [
      { title: 'What it is', focus: ['case', 'track', 'wiper', 'shaft'], text: 'A potentiometer is a resistor with a moving contact. Inside is a fixed resistive track bent into an arc and a springy wiper that rubs along it. The knob turns the wiper. The same hardware makes a voltage divider or a variable resistor, depending on how you wire it.', zoom: false },
      { title: 'Why voltage falls along a track', focus: ['track'], explode: 60, text: 'Picture the track as a long, even resistor with current flowing through it. The same current passes every part of it. Each stretch of track therefore takes a share of the voltage in proportion to its resistance, so the voltage falls steadily along the track, like a ramp with constant slope. At one end you have the full supply voltage and at the other, zero.' },
      { title: 'The wiper picks off a voltage', focus: ['wiper', 'shaft'], explode: 70, text: 'The wiper touches the track at one spot and connects that spot to the center terminal. It simply samples the voltage that exists at that point on the ramp. Slide it toward the supply end and the output rises; slide it toward the common end and it falls. Because it only samples, it should carry almost no current.' },
      { title: 'Three terminals: the voltage divider', focus: ['terms', 'divider'], explode: 50, text: 'Terminals one and three are the two ends of the track. The center terminal is the wiper. The wiper splits the track into a top part and a bottom part, in series across the supply. The output is the voltage across the bottom part. In Explore, turn the shaft slider and watch the output follow the ratio.' },
      { title: 'Loading the output', focus: ['divider'], text: 'Now put a load on the output. The load sits in parallel with the bottom part and drags its resistance down, so the output sags below the unloaded value. Choose a load much bigger than the pot, or buffer the wiper with an amplifier. This is the most common reason a divider gives the wrong voltage.' },
      { title: 'Two terminals: the rheostat', focus: ['divider', 'terms'], text: 'Use only one end and the wiper, and the part becomes a variable resistor in series with the load. This is a rheostat. It steers current by dropping the extra voltage as heat, so it wastes power and must be rated in watts. In Explore, set the Wiring control to rheostat and watch the power in the rheostat climb.' },
      { title: 'Taper: linear and audio', focus: ['taper'], text: 'The track does not have to change evenly with angle. A linear track gives resistance in proportion to rotation. An audio, or log, taper changes slowly at first and quickly near the end, which matches how the ear judges loudness. At half rotation an audio pot might be only about ten percent of its full value.' },
      { title: 'Wear and how to recognize it', focus: ['track', 'wiper', 'case'], explode: 40, text: 'The sliding contact is the weak point. A worn or dirty track makes noise, jumpy readings or dead spots. In the field, meter the two sections with the power off: they should add up to the total and move in opposite directions. A pot is a signal part: for real power use a rheostat, a variable transformer or a drive.' }
    ],
    summary: ['A potentiometer is a resistive track with a sliding contact; the track end-to-end value is fixed.', 'Three-terminal use gives a divider: Vout = Vin × R2 ÷ (R1 + R2).', 'A load across the wiper lowers the output; keep the load far larger than the pot.', 'Two-terminal use is a rheostat in series with the load; it dissipates the removed voltage as heat.', 'Linear taper changes evenly; audio taper changes slowly then quickly.', 'Wipers carry signal-level current only.'],
    quiz: [
      { q: 'A 10 kΩ linear pot is across 10 V with the wiper at 30% of the way up from common. The unloaded output is...', opts: ['3 V', '7 V', '30 V', '0.3 V'], a: 0, why: 'Output = supply × fraction = 10 × 0.3 = 3 V.' },
      { q: 'What happens to the output of a divider when you add a load across the wiper?', opts: ['It rises', 'It drops', 'It stays the same', 'It reverses'], a: 1, why: 'The load in parallel with the bottom part lowers the bottom resistance, so the output falls.' },
      { q: 'Which terminal is the wiper on a three-terminal pot?', opts: ['The center terminal', 'Either end terminal', 'The case', 'It depends on the knob position'], a: 0, why: 'The two ends are the track ends, and the center is the wiper.' },
      { q: 'A rheostat of 40 Ω is in series with a 40 Ω load on 80 V. How much power does the rheostat dissipate?', opts: ['40 W', '80 W', '160 W', '20 W'], a: 0, why: 'I = 80 ÷ 80 = 1 A. P = I² × R = 1 × 40 = 40 W.' },
      { q: 'Why can a log (audio) taper pot at half rotation read only about 10% of its full resistance?', opts: ['It is broken', 'The track is deliberately made to change slowly at first and fast near the end', 'The wiper is at the wrong end', 'It is a different kind of resistor'], a: 1, why: 'Audio taper is built that way to match how the ear perceives volume.' }
    ],
    assume: ['Audio taper is modelled as an exponential law that gives 10% at half rotation; real parts use two-section tracks and differ by maker.', 'Wiper contact resistance and track end resistance are ignored.', 'Rule-of-thumb limits (wiper current of a few milliamps, 0.25 to 0.5 W for small pots, load at least ten times the track) are typical guidance, not any one data sheet.', 'The rheostat model uses the track fraction from the wiper to the common end as the in-circuit resistance.'],
    refs: [
      { t: 'All About Circuits: voltage divider circuits (Lessons in Electric Circuits, Vol. 1)', u: 'https://www.allaboutcircuits.com/textbook/direct-current/chpt-6/voltage-divider-circuits/' },
      { t: 'DigiKey: the complete guide to potentiometers (pot vs rheostat wiring, power ratings)', u: 'https://www.digikey.ca/en/articles/the-complete-guide-to-potentiometers' },
      { t: 'Taper letter codes (A audio, B linear) follow common US and Japanese practice; some makers differ, so check the data sheet' }
    ]
  })
  /* =================== 3. CAPACITOR =================== */
  function spiralPath(r0, k, a0, a1, cx, cy, ph) {
    ph = ph || 0
    var d = '', n = Math.ceil((a1 - a0) / 0.25)
    for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, r = r0 + k * a; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a + ph)).toFixed(1) + ' ' + (cy + r * Math.sin(a + ph)).toFixed(1) }
    return d
  }
  var CAP_TOP = [[48, 178], [48, 76], [195, 76], [195, 130]], CAP_BOT = [[195, 272], [195, 335], [48, 335], [48, 222]]
  var capDip = '', cpx, cpy
  function capState(v, t) { // returns normalized capacitor voltage (-1..1) and current (-1..1) for the animated moment, plus axis info
    var C = v.C * 1e-6, tau = v.R * C, f = 60, u = (t % 7) / 6; if (u > 1) u = 1
    if (v.mode === 1) return { u: u, vc: 1 - Math.exp(-5 * u), i: Math.exp(-5 * u), ac: false }
    if (v.mode === 2) return { u: u, vc: Math.exp(-5 * u), i: -Math.exp(-5 * u), ac: false }
    var ph = 2 * Math.PI * 2 * u; return { u: u, vc: Math.sin(ph), i: Math.sin(ph + Math.PI / 2), ac: true }
  }
  PARTS.add({
    id: 'capacitor', group: G, name: 'Capacitor',
    tag: 'Two conductors separated by an insulator that store energy in an electric field; in AC the current leads the voltage.',
    keywords: 'capacitor cap farad microfarad electrolytic ceramic film run capacitor start capacitor motor ESR bulging discharge reactance power factor correction RC time constant dielectric',
    svg: `<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="cp-cu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eab07a"/><stop offset=".5" stop-color="#c97b3a"/><stop offset="1" stop-color="#8f5320"/></linearGradient>
<linearGradient id="cp-di" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e6cc"/><stop offset="1" stop-color="#e0cba3"/></linearGradient>
<filter id="cp-sh" x="-10%" y="-30%" width="125%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#0f172a" flood-opacity=".28"/></filter>
</defs>
<g data-p="source"><path d="M48 178 V76 H90 M150 76 H195 M48 222 V335 H195" stroke="#334155" stroke-width="2.5" fill="none"/><path d="M90 76 L96 66 L108 86 L120 66 L132 86 L144 66 L150 76" stroke="#334155" stroke-width="2.5" fill="none" stroke-linejoin="round"/><text x="120" y="54" font-size="13" fill="#1e293b" text-anchor="middle">Resistor R</text><circle cx="48" cy="200" r="22" fill="#fff" stroke="#334155" stroke-width="2.5"/><text id="cp-pol" x="48" y="198" font-size="17" font-weight="700" fill="#b91c1c" text-anchor="middle">+</text><text id="cp-pol2" x="48" y="217" font-size="17" font-weight="700" fill="#1d4ed8" text-anchor="middle">−</text><text id="cp-srct" x="48" y="372" font-size="13" fill="#1e293b" text-anchor="middle">DC source</text><g id="cp-dots"></g></g>
<g data-p="plate-b" data-ex="0,48"><path d="M195 272 V335" stroke="#334155" stroke-width="2.5"/><rect x="95" y="258" width="200" height="14" rx="3" fill="url(#cp-cu)" stroke="#7c4a1e" filter="url(#cp-sh)"/><g id="cp-qb" font-size="15" font-weight="700" fill="#1d4ed8" text-anchor="middle"></g><text x="305" y="270" font-size="13" fill="#1e293b">Plate B</text></g>
<g data-p="dielectric" data-ex="0,0"><rect x="100" y="144" width="190" height="114" fill="url(#cp-di)" stroke="#a8946f" opacity=".92"/><g id="cp-dip"></g><text x="305" y="205" font-size="13" fill="#1e293b">Dielectric</text></g>
<g data-p="field"><g id="cp-lines" fill="none" stroke="#7c3aed" stroke-width="2.4" stroke-dasharray="9 6" stroke-opacity=".6"><path d="M118 146 V256 M142 146 V256 M166 146 V256 M190 146 V256 M214 146 V256 M238 146 V256 M262 146 V256 M280 146 V256"/><path d="M96 146 C60 170 60 236 96 256 M294 146 C330 170 330 236 294 256"/></g><g id="cp-chev" fill="#7c3aed"><path d="M118 206 l-4 -7 h8z M166 206 l-4 -7 h8z M214 206 l-4 -7 h8z M262 206 l-4 -7 h8z"/></g><text id="cp-etxt" x="196" y="190" font-size="13" font-weight="700" fill="#5b21b6" text-anchor="middle">E</text></g>
<g data-p="plate-a" data-ex="0,-48"><path d="M195 130 V70" stroke="#334155" stroke-width="2.5"/><rect x="95" y="130" width="200" height="14" rx="3" fill="url(#cp-cu)" stroke="#7c4a1e" filter="url(#cp-sh)"/><g id="cp-qa" font-size="15" font-weight="700" fill="#b91c1c" text-anchor="middle"></g><text x="305" y="142" font-size="13" fill="#1e293b">Plate A</text></g>
<g data-p="graph"><rect x="392" y="14" width="232" height="206" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="404" y="32" font-size="12" fill="#1e293b" id="cp-gt">Voltage (blue) and current (red)</text><path d="M418 44 V190 M418 117 H612" stroke="#94a3b8" stroke-width="1.5" fill="none"/><g id="cp-gticks" font-size="10" fill="#64748b"></g><path id="cp-gv" d="" stroke="#2563eb" stroke-width="3" fill="none"/><path id="cp-gi" d="" stroke="#dc2626" stroke-width="3" fill="none" stroke-dasharray="1 0"/><line id="cp-gl" x1="418" x2="418" y1="44" y2="190" stroke="#94a3b8" stroke-dasharray="3 3"/><circle id="cp-gm" cx="418" cy="117" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/><circle id="cp-gm2" cx="418" cy="117" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><text id="cp-gx" x="612" y="214" font-size="11" fill="#475569" text-anchor="end">time</text><text id="cp-gn" x="404" y="200" font-size="11" fill="#475569"></text></g>
<g data-p="roll"><rect x="392" y="230" width="232" height="180" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="404" y="248" font-size="12" fill="#1e293b">Real capacitor: foil and film rolled up</text><circle cx="470" cy="336" r="64" fill="#e6d3b3" stroke="#a8946f"/><path d="` + spiralPath(8, 4.6, 0, 11.6, 470, 336) + `" stroke="#c97b3a" stroke-width="3.4" fill="none"/><path d="` + spiralPath(8, 4.6, 0, 11.6, 470, 336, Math.PI) + `" stroke="#64748b" stroke-width="3.4" fill="none"/><circle cx="470" cy="336" r="6" fill="#334155"/><path d="M530 286 L548 286" stroke="#475569"/><text x="552" y="290" font-size="12" fill="#1e293b">foil A</text><path d="M532 336 L548 336" stroke="#475569"/><text x="552" y="340" font-size="12" fill="#1e293b">film</text><path d="M528 380 L548 380" stroke="#475569"/><text x="552" y="384" font-size="12" fill="#1e293b">foil B</text></g>
</svg>`,
    parts: [
      { id: 'plate-a', name: 'Plate A', what: 'One conductor, a metal foil or metallized layer, connected to one terminal.', does: 'Collects charge from the circuit. When it is pushed to hold extra electrons it is the negative plate; when electrons are pulled off it, it is positive. The circuit current flows into and out of the plate, never through the gap.', look: 'Inside a film capacitor the plate is a layer so thin it looks like a mirror coating. Inside an electrolytic it is etched aluminum foil.', calc: 'Q = C × V on this plate, and −Q on the other' },
      { id: 'plate-b', name: 'Plate B', what: 'The second conductor, connected to the other terminal.', does: 'Holds the equal and opposite charge. Whatever charge arrives on plate A leaves plate B, so the capacitor as a whole stays neutral.', look: 'In a polarized electrolytic one plate is the anode (marked + ) and the other, the electrolyte and cathode foil, is marked with the stripe. Reverse them and the part is damaged.' },
      { id: 'dielectric', name: 'Dielectric (insulator)', what: 'The insulating layer between the plates: plastic film, ceramic, paper, aluminum oxide, or air.', does: 'Keeps the plates apart without touching and gets polarized by the field, its molecules stretching a little. That lets the plates hold more charge for the same voltage, which multiplies the capacitance. It also sets the voltage rating.', look: 'Different dielectrics give different sizes, losses and failure modes, which is why caps come in families (film, ceramic, electrolytic).', calc: 'C = ε₀ × εr × A ÷ d' },
      { id: 'field', name: 'Electric field', what: 'The region of influence between the separated charges. Field lines point from positive to negative.', does: 'The energy is stored here, in the field. A stronger field means more energy. The field strength equals volts per meter of gap. Too much field and the insulator breaks down.', look: 'Invisible, but it explains why a charged capacitor can shock you long after power is off.', calc: 'E field = V ÷ d     Energy = ½ × C × V²' },
      { id: 'source', name: 'Source, resistor and wires', what: 'A voltage source, a series resistor, and the wires to the plates.', does: 'The source pushes charge round the loop. The resistor limits how fast. The dots show charge moving in the wires; notice that they pile up at the plates and never cross the dielectric.', look: 'In real circuits the resistance is the wiring, the ESR of the capacitor, and a series resistor or the source impedance.', calc: 'Charging current starts at V ÷ R' },
      { id: 'graph', name: 'Voltage and current graph', what: 'A live plot of capacitor voltage (blue) and current (red) versus time.', does: 'In charge and discharge you see the exponential curves and their 63 percent marks at each time constant. In AC mode the red wave leads the blue wave by a quarter cycle.', look: 'Same shape as on a scope across a capacitor charging through a resistor.' },
      { id: 'roll', name: 'Rolled construction', what: 'End view of a wound capacitor: two foils separated by thin film, rolled into a cylinder.', does: 'This is how a few micrometers of gap and a few square meters of plate fit in a can. Area is big and gap is tiny, so capacitance is big.', look: 'Motor run capacitors and film capacitors look like this when cut open. Electrolytics add a paper spacer soaked in electrolyte.', calc: 'Bigger area and thinner film mean more farads' }
    ],
    controls: [
      { id: 'mode', label: 'Operating mode', type: 'select', val: 1, opts: [[1, 'DC charging through R'], [2, 'DC discharging through R'], [3, 'AC steady state (60 Hz)']] },
      { id: 'C', label: 'Capacitance', min: 1, max: 1000, step: 1, val: 100, unit: 'µF' },
      { id: 'd', label: 'Dielectric gap', min: 1, max: 100, step: 1, val: 10, unit: 'µm' },
      { id: 'er', label: 'Dielectric material', type: 'select', val: 3.3, opts: [[1, 'Air or vacuum (1)'], [2.2, 'Polypropylene film (2.2)'], [3.3, 'Polyester film (3.3)'], [9, 'Aluminum oxide, electrolytic (about 9)'], [3000, 'High-k ceramic, X7R (about 3000, varies)']] },
      { id: 'V', label: 'Voltage (DC, or AC RMS)', min: 1, max: 480, step: 1, val: 24, unit: 'V' },
      { id: 'R', label: 'Series resistance', min: 1, max: 10000, step: 1, val: 100, unit: 'Ω' }
    ],
    calc: function (v) {
      var C = v.C * 1e-6, d = v.d * 1e-6, A = C * d / (E0 * v.er), Q = C * v.V, W = 0.5 * C * v.V * v.V, E = v.V / d, side = Math.sqrt(A), rows, notes = []
      rows = [['Capacitance', C, 'F'], ['Plate area needed (flat plates)', A, 'm²'], ['Equal to a square of side', side, 'm'], ['Electric field E = V ÷ d', E / 1e6, 'MV/m'], ['Charge when full Q = C × V', Q, 'C'], ['Energy stored ½ C V²', W, 'J']]
      if (v.mode === 3) {
        var Xc = 1 / (2 * Math.PI * 60 * C), Z = Math.sqrt(v.R * v.R + Xc * Xc), I = v.V / Z, phi = Math.atan2(Xc, v.R) * 180 / Math.PI, P = I * I * v.R, Qv = I * I * Xc
        rows.push(['Reactance Xc = 1 ÷ (2π f C)', Xc, 'Ω'], ['Impedance with series R', Z, 'Ω'], ['Current', I, 'A'], ['Current leads source voltage by', phi.toFixed(1) + '°'], ['Real power (heat in R)', P, 'W'], ['Reactive power supplied', Qv, 'var'])
        notes.push('The capacitor itself uses no real power: it takes energy in for a quarter cycle and returns it the next quarter. Its current leads its own voltage by exactly 90°.', 'At 480 V, 1 kvar needs about ' + si(1000 / (480 * 480 * 2 * Math.PI * 60) * 1e6, 'µF') + ' at 60 Hz.')
      } else {
        var tau = v.R * C, I0 = v.V / v.R
        rows.push(['Time constant τ = R × C', tau, 's'], ['Reaches 63% (or falls to 37%) at', tau, 's'], ['Essentially done (5τ)', 5 * tau, 's'], ['Peak current at the start V ÷ R', I0, 'A'])
        if (v.mode === 1) notes.push('Half of the energy the source delivers ends up as heat in the resistor, whatever its size. The capacitor keeps the other half.')
        else { var t50 = v.V > 50 ? tau * Math.log(v.V / 50) : 0; rows.push(['Time to fall below 50 V', t50, 's', t50 > 60 ? 'bad' : 'good']); notes.push('A discharge resistor must bring a capacitor under 50 V quickly. The NEC asks for 1 minute or less on capacitors of 1000 V or less (Article 460).') }
      }
      if (E > 3e6 && v.er === 1) notes.push('Air breaks down near 3 MV/m. At this field the gap would spark over. Real dielectrics take far more, which is why they are used.')
      if (v.er === 9 || v.er === 3000) notes.push('This material set is for scale: real electrolytics use etched foil, so the true area is much smaller than the flat-plate figure suggests.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var s = capState(v, t), q = s.vc, aq = Math.abs(q), pos = q >= 0, ex = exploded(svg), C = v.C * 1e-6, tau = v.R * C
      // charges on plates
      var n = aq < 0.04 ? 0 : Math.round(1 + 7 * aq), h1 = '', h2 = '', k, x
      for (k = 0; k < n; k++) { x = 117 + k * (156 / 7); h1 += '<text x="' + x.toFixed(1) + '" y="159">' + (pos ? '+' : '−') + '</text>'; h2 += '<text x="' + x.toFixed(1) + '" y="254">' + (pos ? '−' : '+') + '</text>' }
      var qa = Q(svg, 'cp-qa'), qb = Q(svg, 'cp-qb'); if (qa) { qa.innerHTML = h1; qa.setAttribute('fill', pos ? '#b91c1c' : '#1d4ed8') } if (qb) { qb.innerHTML = h2; qb.setAttribute('fill', pos ? '#1d4ed8' : '#b91c1c') }
      // dielectric dipoles
      var dp = Q(svg, 'cp-dip'), sep = 2 + 9 * aq * (0.35 + 0.65 * Math.min(1, Math.log10(v.er + 1) / 3.6)), hd = '', r, c, cy
      for (r = 0; r < 3; r++) for (c = 0; c < 6; c++) { x = 120 + c * 30 + (r % 2) * 10; cy = 176 + r * 32; hd += '<line x1="' + x + '" y1="' + (cy - sep / 2) + '" x2="' + x + '" y2="' + (cy + sep / 2) + '" stroke="#64748b" stroke-width="2"/><circle cx="' + x + '" cy="' + (cy - sep / 2).toFixed(1) + '" r="4" fill="' + (pos ? '#3b82f6' : '#ef4444') + '"/><circle cx="' + x + '" cy="' + (cy + sep / 2).toFixed(1) + '" r="4" fill="' + (pos ? '#ef4444' : '#3b82f6') + '"/>' }
      if (dp) dp.innerHTML = hd
      // field
      var L = Q(svg, 'cp-lines'); if (L) { L.setAttribute('stroke-opacity', (0.1 + 0.85 * aq).toFixed(2)); L.setAttribute('stroke-width', (1 + 2.2 * aq).toFixed(2)); L.setAttribute('stroke-dashoffset', ((pos ? -1 : 1) * t * 30).toFixed(1)) }
      var ch = Q(svg, 'cp-chev'); if (ch) { ch.setAttribute('opacity', (0.15 + 0.85 * aq).toFixed(2)); ch.setAttribute('transform', pos ? '' : 'rotate(180 195 201)') }
      var et = Q(svg, 'cp-etxt'); if (et) et.textContent = 'E = ' + si(v.V * aq / (v.d * 1e-6), 'V/m', 2)
      // wires: charge slosh
      var amp = 0.3, ph = s.ac ? amp * q : (v.mode === 1 ? amp * q : amp * (1 - q)) * (v.mode === 2 ? -1 : 1)
      var dg = Q(svg, 'cp-dots'); if (dg) dg.setAttribute('opacity', ex ? 0 : 1)
      if (dg) {
        var hh = '', kk, pp
        ;[CAP_TOP, CAP_BOT].forEach(function (path, idx) {
          var nn = 9, sgn = 1
          for (kk = 0; kk < nn; kk++) { pp = along(path, kk / nn + ph * sgn); hh += '<circle cx="' + pp[0].toFixed(1) + '" cy="' + pp[1].toFixed(1) + '" r="3.6" fill="#2563eb" opacity=".92"/>' }
        })
        dg.innerHTML = hh
      }
      // source symbol
      var p1 = Q(svg, 'cp-pol'), p2 = Q(svg, 'cp-pol2'), st = Q(svg, 'cp-srct'); if (p1) { p1.textContent = s.ac ? '~' : '+'; p2.textContent = s.ac ? '' : '−' } if (st) st.textContent = s.ac ? 'AC, 60 Hz' : (v.mode === 1 ? 'DC source' : 'R shorts C')
      // graph
      var gv = Q(svg, 'cp-gv'), gi = Q(svg, 'cp-gi'), x0 = 418, w = 192, y0 = 117, hh2 = 66, fv, fi
      if (s.ac) { fv = function (u) { return Math.sin(2 * Math.PI * 2 * u) }; fi = function (u) { return Math.sin(2 * Math.PI * 2 * u + Math.PI / 2) } }
      else if (v.mode === 1) { fv = function (u) { return 1 - Math.exp(-5 * u) }; fi = function (u) { return Math.exp(-5 * u) } }
      else { fv = function (u) { return Math.exp(-5 * u) }; fi = function (u) { return -Math.exp(-5 * u) } }
      var pth = function (f) { var d = '', i; for (i = 0; i <= 90; i++) { var u = i / 90; d += (i ? 'L' : 'M') + (x0 + u * w).toFixed(1) + ' ' + (y0 - f(u) * hh2).toFixed(1) } return d }
      A(gv, { d: pth(fv) }); A(gi, { d: pth(fi), 'stroke-dasharray': '7 3' })
      var mx = x0 + s.u * w; A(Q(svg, 'cp-gl'), { x1: mx, x2: mx }); A(Q(svg, 'cp-gm'), { cx: mx, cy: y0 - fv(s.u) * hh2 }); A(Q(svg, 'cp-gm2'), { cx: mx, cy: y0 - fi(s.u) * hh2 })
      var tk = Q(svg, 'cp-gticks'), tt = ''
      if (!s.ac) for (k = 1; k <= 5; k++) tt += '<text x="' + (x0 + w * k / 5 - 5).toFixed(0) + '" y="' + (y0 + 12) + '">' + k + 'τ</text>'
      else tt = '<text x="' + (x0 + 4) + '" y="' + (y0 + 12) + '">0</text><text x="' + (x0 + w / 2 - 14) + '" y="' + (y0 + 12) + '">1 cycle</text><text x="' + (x0 + w - 36) + '" y="' + (y0 + 12) + '">2 cycles</text>'
      if (tk) tk.innerHTML = tt
      var gx = Q(svg, 'cp-gx'), gn = Q(svg, 'cp-gn'), gt = Q(svg, 'cp-gt')
      if (gx) gx.textContent = s.ac ? 'current leads by 1/4 cycle' : 'time in time constants'
      if (gt) gt.textContent = s.ac ? 'Capacitor voltage (blue), current (red)' : (v.mode === 1 ? 'Charging: voltage rises, current falls' : 'Discharging: both fall away')
      if (gn) gn.textContent = s.ac ? '' : 'now: ' + si(s.u * 5 * tau, 's', 3) + '  vC = ' + (fv(s.u) * 100).toFixed(0) + '% of V'
    },
    formulas: [
      { name: 'Capacitance of parallel plates', eq: 'C = ε₀ × εr × A ÷ d', vars: 'C farads, ε₀ = 8.854 × 10⁻¹² F/m, εr relative permittivity, A plate area in square meters, d gap in meters', why: 'More area gives charge more room to spread out. A thinner gap lets opposite charges pull on each other harder, so more charge fits at the same voltage. A better dielectric (higher εr) multiplies the effect.', ex: '1 m² of foil with a 10 µm polyester gap: 8.854e-12 × 3.3 × 1 ÷ 10e-6 = 2.9 µF. A 100 µF cap takes about 34 m², which is why film is rolled up.' },
      { name: 'Charge on a capacitor', eq: 'Q = C × V', vars: 'Q coulombs, C farads, V volts', why: 'The definition of capacitance: how many coulombs per volt. A 1 farad capacitor holds 1 coulomb at 1 volt.', ex: '100 µF at 24 V holds 100e-6 × 24 = 2.4 mC.' },
      { name: 'Energy stored', eq: 'W = ½ × C × V²', vars: 'W joules', why: 'Charging adds charge against a growing voltage, so the average voltage is half the final one. Doubling the voltage gives four times the energy. The energy lives in the electric field between the plates.', ex: '1000 µF at 400 V stores 0.5 × 1e-3 × 160000 = 80 J, enough to hurt.' },
      { name: 'RC charging and discharging', eq: 'Charge: vC = V × (1 − e^(−t ÷ RC))     Discharge: vC = V0 × e^(−t ÷ RC)', vars: 'τ = R × C is the time constant in seconds', why: 'Current through the resistor equals (supply − capacitor voltage) ÷ R. As the capacitor fills, that push shrinks, so the charging slows. After one τ the capacitor is at 63.2 percent, after five τ at 99.3 percent.', ex: '100 Ω and 100 µF make τ = 10 ms. Full to within 1% by about 50 ms.' },
      { name: 'Discharge time to a safe voltage', eq: 't = R × C × ln(V0 ÷ 50)', why: 'Solves the discharge equation for the time to fall to 50 V. Use it to size a bleeder resistor.', ex: '400 V on 100 µF through 100 kΩ: τ = 10 s, so t = 10 × ln 8 = 20.8 s.' },
      { name: 'Capacitive reactance', eq: 'Xc = 1 ÷ (2π × f × C)', vars: 'Xc ohms, f hertz', why: 'The opposition a capacitor shows to AC. Higher frequency or bigger capacitance means the capacitor charges and discharges more per second, so more current flows for the same voltage. At DC, the frequency is zero and Xc is infinite: it blocks.', ex: '40 µF at 60 Hz: Xc = 1 ÷ (377 × 40e-6) = 66.3 Ω.' },
      { name: 'Current and voltage: why the lead', eq: 'i = C × dv/dt', why: 'Current in a capacitor is proportional to how fast its voltage is changing. A sine voltage changes fastest as it crosses zero and not at all at its peak, so the current is largest at zero crossings and zero at the peaks: it runs a quarter cycle (90 degrees) ahead.', ex: 'For 120 V RMS across 40 µF: I = V ÷ Xc = 120 ÷ 66.3 = 1.81 A.' },
      { name: 'Series and parallel capacitors', eq: 'Parallel: C = C1 + C2 + ...     Series: 1 ÷ C = 1 ÷ C1 + 1 ÷ C2 + ...', why: 'The opposite of resistors. Parallel adds plate area, so capacitance adds. Series adds gap, so capacitance falls.', ex: 'Two 40 µF in parallel: 80 µF. Two 40 µF in series: 20 µF and double the voltage rating (if matched).' },
      { name: 'Power factor correction capacitor sizing', eq: 'kvar = kW × (tan θ1 − tan θ2)     C = kvar × 1000 ÷ (2π f V²)', vars: 'θ1 is the old angle, θ2 the target angle', why: 'The capacitor supplies the reactive power the inductive load needs, so the utility sends less current. Compute the kvar you need, then the capacitance at the bus voltage.', ex: '100 kW at 0.80 pf, corrected to 0.95: 100 × (0.75 − 0.329) = 42 kvar.' }
    ],
    variations: [
      { name: 'Aluminum electrolytic', text: 'Etched foil, an oxide layer a few nanometers thick as the dielectric, and a liquid electrolyte. Huge capacitance per size, polarized (reverse voltage damages it), loose tolerance (commonly \u00b120 percent, sometimes worse), and a limited life that halves for every 10 °C hotter. Used for power-supply filtering and DC bus caps.', set: { er: 9, C: 470, V: 24, mode: 1 } },
      { name: 'Ceramic', text: 'Tiny and cheap, non-polar, very low ESR. Class 1 (C0G) are very stable. Class 2 (X7R, X5R) are high-capacitance but lose capacity with DC voltage and temperature, and can crack from board flex.', set: { er: 3000, C: 1, d: 5, V: 24, mode: 3 } },
      { name: 'Film (polypropylene, polyester)', text: 'Metallized film rolled up. Stable, non-polar, low loss, and many are self-healing: a tiny breakdown vaporizes the thin metal around it and the part continues. Common in snubbers, lighting ballasts, and motor run.', set: { er: 2.2, C: 40, d: 5, V: 240, mode: 3 } },
      { name: 'Motor run capacitor', text: 'Film (usually polypropylene, often oil-filled in a metal can or dry in plastic) rated continuous duty, typically a few to about 100 µF at 370 or 440 V AC. It stays in circuit and shifts one winding\'s current ahead so a single-phase motor makes a smoother rotating field. A weak run cap shows as hot, noisy, low-torque running.', set: { er: 2.2, C: 40, V: 240, mode: 3, d: 5, R: 1 } },
      { name: 'Motor start capacitor', text: 'A non-polar AC electrolytic with much larger capacitance, from tens to over a thousand µF at 110 to 330 V AC, intermittent duty only: it is in circuit for a second or two, then a switch or relay drops it out. It carries a bleed resistor across its terminals. Leaving it in circuit overheats and can vent it.', set: { er: 9, C: 400, V: 120, mode: 3, d: 1, R: 1 } },
      { name: 'Power factor correction bank', text: 'Many capacitors in parallel, switched in steps, installed at the service or at large motors to supply the lagging reactive power inductive loads draw. They lower amps and kVA on the feeder. Harmonic loads can resonate with them, so detuning reactors are often added. Article 460 covers wiring, protection and the discharge requirement.', set: { er: 2.2, C: 200, V: 480, mode: 3, d: 5, R: 1 } },
      { name: 'Supercapacitor', text: 'Electric double layer, farads in a small can, but low voltage per cell (about 2.7 V). Used for short-term backup and bursts.' },
      { name: 'Bleeder and discharge resistor', text: 'A resistor across the capacitor so it drains safely after power is removed. Pick it from the formula for the time to reach 50 V.', set: { mode: 2, C: 100, V: 400, R: 100 } }
    ],
    field: [
      'Always discharge a capacitor before touching it and verify with a meter, even if it should have a bleed resistor. Bleeders fail open.',
      'Discharge through a resistor of a few kilohms, not a screwdriver: a hard short can weld the tool, blow the terminal and ruin the part. Use a rated discharge tool for large banks.',
      'NEC Article 460 requires capacitors to have a way to drain stored energy: 50 V or less within 1 minute after disconnecting for 1000 V nominal or less. Do not rely on the bleeder alone for your safety.',
      'A bulged top, a vented seal, oil leaking, or a bloated case means the capacitor is finished. Replace it. A bulged can can burst if it is energized.',
      'Electrolytics have polarity: the stripe is the negative lead. Reverse voltage can heat and vent them. Motor run and start caps are non-polar.',
      'Match microfarads within the tolerance on the label, and use a voltage rating at or above the original. Never swap a start cap for a run cap or the reverse.',
      'Meter a motor capacitor out of circuit with a capacitance meter and compare to the label (run caps are typically ±5 to 6%). An ohmmeter that kicks and falls back to a high reading shows only that it is not shorted.',
      'ESR (equivalent series resistance) rises as an electrolytic dries out, so it runs hot even when its microfarads look fine. An ESR meter or an LCR meter finds that.',
      'Motor capacitors fail from heat, age and voltage spikes. A hot, humming motor that will not start often has a bad start or run cap before it has a bad motor.'
    ],
    tour: [
      { title: 'What a capacitor is', focus: ['plate-a', 'plate-b', 'dielectric'], text: 'A capacitor is two conductors separated by an insulator. It does not make energy and it does not let direct current through. What it does is store energy in the electric field in the gap, and give it back later. Think of it as a spring for charge.', zoom: false },
      { title: 'What charge is, and why plates', focus: ['plate-a', 'plate-b'], explode: 40, text: 'Everything is made of atoms with equal positive and negative charge, so ordinary matter is neutral. Move some electrons off one plate and onto the other and you create an imbalance: one plate has extra electrons and the other has a shortage. Opposite charges attract, like charges repel. The plates are large so a lot of charge can spread out thinly.' },
      { title: 'The source pumps charge round the loop', focus: ['source'], text: 'The source works like a pump. It pushes electrons out of one plate, round the wire, onto the other. The dots show current in the wires. See that they never cross the gap: the dielectric is an insulator. Charge only piles up on the plates, and the current stops when the capacitor voltage equals the source.' },
      { title: 'Energy lives in the electric field', focus: ['field'], explode: 30, text: 'The separated charges pull on each other. Moving the next electron onto the negative plate means pushing against everything already there, so each added bit of charge costs more energy. That work is stored in the electric field across the gap. The energy is one half times capacitance times voltage squared. Double the voltage and you store four times as much.' },
      { title: 'The dielectric multiplies the capacity', focus: ['dielectric'], explode: 60, text: 'The insulator between the plates is not idle. The field stretches its molecules into tiny dipoles, positive ends toward the negative plate. Those dipoles partly cancel the field, so more charge can be added at the same voltage. A better dielectric means more farads in the same space. The dielectric also decides the voltage rating, because too much field breaks it down.' },
      { title: 'Why big capacitors are rolled up', focus: ['roll'], text: 'Capacitance goes up with plate area and down with gap, so you want huge area with a gap a few micrometers thick. For a hundred microfarads of film that comes to tens of square meters. So makers roll two long foils and two layers of film into a cylinder. Electrolytic capacitors go further, using etched foil and an oxide layer only nanometers thick.' },
      { title: 'Charging and the time constant', focus: ['graph', 'source'], text: 'At the start the capacitor is empty, so the whole source voltage sits across the resistor and the current is large. As the capacitor voltage rises, less voltage is left across the resistor, so the current falls and the charging slows. The result is a curve that reaches sixty-three percent of the supply after one time constant, the resistance times the capacitance, and is essentially done after five.' },
      { title: 'AC: why current leads voltage', focus: ['graph'], text: 'In Explore, set the mode to AC to watch this. The current in a capacitor is proportional to how fast its voltage is changing. A sine wave is changing fastest when it crosses zero and not at all at its peak. So the current peaks when the voltage is at zero and is zero when the voltage peaks. That puts the current a quarter cycle ahead. The capacitor takes in energy and returns it, so it uses no real power. It supplies reactive power to the circuit.' },
      { title: 'The kinds you will meet', focus: ['roll', 'dielectric'], text: 'Electrolytics are polarized, big and cheap but they dry out over time as their resistance, the ESR, rises. Ceramics are small and fast. Film capacitors are stable and often self-healing. A motor run capacitor is a film capacitor in continuous duty that shifts one winding for torque. A motor start capacitor is an AC electrolytic with a lot more microfarads, in circuit only for a second or two. Large banks of capacitors improve the power factor by supplying the reactive power that motors would otherwise pull from the utility.' },
      { title: 'Failure and safety', focus: ['plate-a', 'plate-b', 'source'], explode: 30, text: 'A weak capacitor shows as low microfarads, high ESR, a bulged top or leaking oil. And a charged capacitor can hold a dangerous shock after power is off. Always disconnect, discharge through a resistor, and verify zero with a meter before touching. The code requires a discharge means that brings a capacitor of up to one thousand volts below fifty volts in one minute.' }
    ],
    summary: ['A capacitor stores energy in an electric field between two plates: W = ½ C V².', 'Q = C × V. Capacitance is area times permittivity over gap.', 'Charge never crosses the dielectric: current flows in the wires and piles up on the plates.', 'RC charging reaches 63% in one time constant R × C and about 99% in five.', 'In AC, current leads voltage by 90 degrees; Xc = 1 ÷ (2π f C). Capacitors supply reactive power.', 'Always discharge and verify before touching. Bulging or leaking means replace.'],
    quiz: [
      { q: 'A capacitor charges through a resistor. After one time constant it has reached about what part of the supply voltage?', opts: ['37 percent', '50 percent', '63 percent', '99 percent'], a: 2, why: 'After one time constant, 1 − e⁻¹ = 63.2 percent. 99 percent takes about five.' },
      { q: 'What is the reactance of a 40 µF capacitor at 60 Hz, to the nearest ohm?', opts: ['66 Ω', '15 Ω', '2400 Ω', '6.6 Ω'], a: 0, why: 'Xc = 1 ÷ (2π × 60 × 40e-6) = 66.3 Ω.' },
      { q: 'In an AC circuit, the current in an ideal capacitor...', opts: ['lags the voltage by 90 degrees', 'leads the voltage by 90 degrees', 'is in phase with the voltage', 'is zero'], a: 1, why: 'Current is proportional to the rate of change of voltage, which peaks when the voltage is at zero. So the current leads.' },
      { q: 'A 1000 µF capacitor is charged to 400 V. How much energy does it store?', opts: ['80 J', '160 J', '0.4 J', '40 J'], a: 0, why: 'W = ½ × C × V² = 0.5 × 0.001 × 160000 = 80 J.' },
      { q: 'Which statement about a motor start capacitor is correct?', opts: ['It is intermittent duty and drops out once the motor is up to speed', 'It is film-type and stays in circuit continuously', 'It is polarized DC electrolytic', 'It is used only for power factor'], a: 0, why: 'A start capacitor is an AC electrolytic with a large capacitance for brief use. A run capacitor is continuous-duty film.' },
      { q: 'What does a bulged top on an electrolytic capacitor mean?', opts: ['It is healthy under pressure', 'Internal gas from failure; replace it', 'It needs more voltage', 'It is a normal date mark'], a: 1, why: 'Gas builds up from overheating, overvoltage or age. The vent can open, and the part is at end of life.' }
    ],
    assume: ['Ideal parallel-plate model; edge (fringing) effects are ignored in the area calculation.', 'The area figure assumes flat plates. Electrolytic and ceramic parts use etched foil or many layers, so real plate areas and gaps are different.', 'AC mode is fixed at 60 Hz. The series resistance lumps ESR, wiring and any added resistor.', 'The relative permittivity values are typical; ceramics and some films vary with temperature and voltage.', 'Motor capacitor ranges and ratings are typical catalog values; always follow the nameplate.', 'The 50 V in 1 minute discharge requirement is from NEC Article 460.6 for capacitors of 1000 V nominal or less; confirm the edition and any local amendments.']
    ,
    refs: [
      { t: 'EC&M: NEC Article 460 capacitors (460.6 discharge of stored energy, 460.8 conductors and protection, 460.9 motor circuits)', u: 'https://ecmweb.com/national-electrical-code/article/21276464/nec-capacitators' },
      { t: 'EC&M code quiz: capacitor discharge time requirements', u: 'https://ecmweb.com/code-quiz-of-day/article/20899111/capacitor-discharge-time-requirements' },
      { t: 'DigiKey TechForum: motor start vs motor run capacitors', u: 'https://forum.digikey.com/t/motor-start-capacitors-vs-motor-run-capacitors/47648' },
      { t: 'DigiKey TechForum: calculating the operating life of an aluminum electrolytic capacitor (10-degree rule)', u: 'https://forum.digikey.com/t/calculating-the-operational-life-of-an-aluminum-electrolytic-capacitor/45517' },
      { t: 'IEC 60062 marking codes for capacitors (preview)', u: 'https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60062{ed6.1}b.pdf' }
    ]
  })
  /* =================== 4. INDUCTOR / COIL =================== */
  var IND_CORE = { 1: { n: 'air', mu: 1, bs: 1e9 }, 2: { n: 'ferrite', mu: 200, bs: 0.3 }, 3: { n: 'laminated steel', mu: 500, bs: 1.5 } }
  var IND_LEN = 0.15
  function sI(x, u, d) { return Math.abs(x) < 1e-6 ? '0 A' : si(x, u, d) }
  function indL(v) { var c = IND_CORE[v.core]; return MU0 * c.mu * v.N * v.N * (v.A * 1e-4) / IND_LEN }
  var indWinding = '', indK
  for (indK = 0; indK < 8; indK++) { var x0i = 150 + indK * 20; indWinding += '<path d="M' + x0i + ' 163 A10 54 0 0 1 ' + (x0i + 10) + ' 267" stroke="#c97b3a" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M' + (x0i + 10) + ' 267 A10 54 0 0 1 ' + (x0i + 20) + ' 163" stroke="#8f5320" stroke-width="4.5" fill="none" stroke-linecap="round"/>' }
  function indFieldPaths() {
    var cy = 215, xL = 130, xR = 310, xC = 220, defs = [[-24, 105, -1], [-8, 142, -1], [8, 142, 1], [24, 105, 1]], d = ''
    defs.forEach(function (q) { var a = q[0], h = q[1] * q[2]; d += '<path d="M' + (xL) + ' ' + (cy + a) + ' L' + xR + ' ' + (cy + a) + ' C' + (xR + 50) + ' ' + (cy + a) + ' ' + (xR + 95) + ' ' + (cy + h) + ' ' + xC + ' ' + (cy + h) + ' C' + (xL - 95) + ' ' + (cy + h) + ' ' + (xL - 50) + ' ' + (cy + a) + ' ' + xL + ' ' + (cy + a) + '"/>' })
    return d
  }
  var IND_HELIX = []
  function indHelix(u, ph) { // position along the whole winding, u 0..1
    var p = (((u + ph) % 1) + 1) % 1, seg = Math.floor(p * 16), s = p * 16 - seg, k = Math.floor(seg / 2), x0 = 150 + 20 * k
    if (seg % 2 === 0) return [x0 + 10 * s + 8 * Math.sin(Math.PI * s), 163 + 104 * s, 1]
    return [x0 + 10 + 10 * s - 8 * Math.sin(Math.PI * s), 267 - 104 * s, 0.45]
  }
  function indState(v, t) {
    var u = (t % 7) / 6; if (u > 1) u = 1
    var L = indL(v), tau = L / v.R
    if (v.mode === 1) return { u: u, i: 1 - Math.exp(-5 * u), vl: Math.exp(-5 * u), ii: u - (1 - Math.exp(-5 * u)) / 5, ac: false }
    if (v.mode === 2) return { u: u, i: Math.exp(-5 * u), vl: -Math.exp(-5 * u), ii: (1 - Math.exp(-5 * u)) / 5 + 0.4, ac: false }
    if (v.mode === 3) return { u: u, i: Math.exp(-120 * u), vl: -2.6 * Math.exp(-80 * u), ii: 0.4 + (1 - Math.exp(-120 * u)) / 120, ac: false }
    var XL = 2 * Math.PI * 60 * L, phi = Math.atan2(XL, v.R), ph = 2 * Math.PI * 2 * u
    return { u: u, i: Math.sin(ph - phi), vl: Math.sin(ph), ii: -Math.cos(ph - phi) / (4 * Math.PI), ac: true, phi: phi }
  }
  PARTS.add({
    id: 'inductor', group: G, name: 'Inductor / coil',
    tag: 'A winding that stores energy in a magnetic field, resists changes in current, and makes a voltage spike if you interrupt it.',
    keywords: 'inductor coil choke ballast contactor coil solenoid relay coil henry inductance back emf flyback diode suppression reactance magnetic field core saturation RL time constant lagging',
    svg: `<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="in-core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3cbd5"/><stop offset=".5" stop-color="#8d99a6"/><stop offset="1" stop-color="#5b6675"/></linearGradient>
<filter id="in-sh" x="-10%" y="-20%" width="125%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#0f172a" flood-opacity=".28"/></filter>
</defs>
<g data-p="winding" data-ex="0,36">` + indWinding + `<g id="in-wd"></g><text x="228" y="300" font-size="13" fill="#1e293b" text-anchor="middle" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">Winding: N turns of copper wire</text></g>
<g data-p="core" data-ex="0,-104"><rect id="in-corer" x="128" y="188" width="204" height="54" rx="7" fill="url(#in-core)" fill-opacity=".62" stroke="#475569" stroke-width="1.5"/><g id="in-lam" stroke="#334155" stroke-width="1" opacity=".5"><path d="M134 196 H326 M134 204 H326 M134 212 H326 M134 220 H326 M134 228 H326 M134 236 H326"/></g><text x="228" y="219" font-size="12" font-weight="700" fill="#0f172a" text-anchor="middle" id="in-coret" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">Core: laminated steel</text></g>
<g data-p="field"><g id="in-lines" fill="none" stroke="#0891b2" stroke-width="2.4" stroke-dasharray="10 7" stroke-opacity=".7">` + indFieldPaths() + `</g><text x="352" y="214" font-size="14" font-weight="700" fill="#0e7490" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">N</text><text x="100" y="214" font-size="14" font-weight="700" fill="#0e7490" text-anchor="end" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">S</text><text id="in-btxt" x="228" y="360" font-size="13" font-weight="700" fill="#0e7490" text-anchor="middle" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">Magnetic field</text></g>
<g data-p="leads" data-ex="0,-34"><path d="M150 163 L112 145 L50 145 M310 163 L350 145 L398 145" stroke="#c97b3a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="145" r="6" fill="#334155"/><circle cx="398" cy="145" r="6" fill="#334155"/><g id="in-ld"></g><text x="40" y="130" font-size="13" fill="#1e293b">Lead in</text><text x="412" y="130" font-size="13" fill="#1e293b" text-anchor="end">Lead out</text><text x="40" y="170" font-size="13" font-weight="700" fill="#1d4ed8" id="in-itxt" paint-order="stroke" stroke="#f8fafc" stroke-width="3.5" stroke-linejoin="round">current I</text></g>
<g data-p="graph"><rect x="420" y="14" width="206" height="206" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="430" y="32" font-size="12" fill="#1e293b" id="in-gt">Current (blue) and coil voltage (red)</text><path d="M440 44 V190 M440 117 H614" stroke="#94a3b8" stroke-width="1.5" fill="none"/><g id="in-gticks" font-size="10" fill="#64748b"></g><path id="in-gv" d="" stroke="#2563eb" stroke-width="3" fill="none"/><path id="in-gi" d="" stroke="#dc2626" stroke-width="3" fill="none"/><line id="in-gl" x1="440" x2="440" y1="44" y2="190" stroke="#94a3b8" stroke-dasharray="3 3"/><circle id="in-gm" cx="440" cy="117" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/><circle id="in-gm2" cx="440" cy="117" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/><text id="in-gx" x="614" y="214" font-size="11" fill="#475569" text-anchor="end">time</text><text id="in-gn" x="430" y="200" font-size="11" fill="#475569"></text></g>
<g data-p="flyback"><rect x="420" y="230" width="206" height="182" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="430" y="248" font-size="12" fill="#1e293b">Switching a coil off</text><path d="M445 280 H470 M520 280 H600 M445 360 H600 M445 280 V292 M445 346 V360 M560 280 V308 M560 336 V360 M600 280 V292 M600 352 V360" stroke="#334155" stroke-width="2.2" fill="none"/><path d="M432 292 H458 M439 300 H451 M432 330 H458 M439 338 H451 M445 292 V294 M445 338 V346" stroke="#334155" stroke-width="2.2"/><path d="M600 292 c14 0 14 12 0 12 c14 0 14 12 0 12 c14 0 14 12 0 12 c14 0 14 12 0 12" stroke="#c97b3a" stroke-width="3" fill="none"/><g id="in-diode"><path d="M548 336 L572 336 L560 311 Z" fill="#334155"/><path d="M547 308 H573" stroke="#334155" stroke-width="3"/></g><path id="in-sw" d="M470 280 L516 262" stroke="#334155" stroke-width="3" stroke-linecap="round"/><circle cx="470" cy="280" r="3" fill="#334155"/><circle cx="520" cy="280" r="3" fill="#334155"/><path id="in-spark" d="M488 262 l6 8 l-8 2 l8 10" stroke="#f59e0b" stroke-width="2.5" fill="none" opacity="0"/><g id="in-fd"></g><text x="440" y="274" font-size="11" fill="#475569">+</text><text x="610" y="330" font-size="11" fill="#475569">coil</text><text x="565" y="352" font-size="11" fill="#475569" text-anchor="middle" id="in-dlab">diode</text><text x="430" y="382" font-size="12" fill="#1e293b" id="in-cap1">Switch closed.</text><text x="430" y="398" font-size="12" fill="#1e293b" id="in-cap2">Diode idle (reverse biased).</text></g>
</svg>`,
    parts: [
      { id: 'winding', name: 'Winding (turns of wire)', what: 'Insulated copper wire wound in a coil of N turns, on a form called a bobbin.', does: 'Each turn makes its own small magnetic field. Stacking turns adds the fields together, so the more turns, the stronger the field per amp. The same turns also feel the changing field and push back on changing current.', look: 'Open the case of a contactor or relay and you see the coil as fine enamel-covered wire. A burnt coil smells scorched and reads open or low on an ohmmeter.', calc: 'L = μ₀ × μr × N² × A ÷ l' },
      { id: 'core', name: 'Core', what: 'The material the coil is wound around: air, soft iron or laminated silicon steel, or ferrite.', does: 'Magnetic material concentrates the field. The same turns and current give a field hundreds of times stronger and inductance hundreds of times higher than air. Laminations reduce eddy-current heating in AC. The core has a flux limit, saturation, beyond which it stops helping.', look: 'Contactor and transformer cores are stacks of thin steel laminations, often with a small air gap. Ballast chokes are the same idea. High-frequency chokes use ferrite.', calc: 'B = μ₀ × μr × N × I ÷ l (up to saturation)' },
      { id: 'field', name: 'Magnetic field', what: 'The magnetic flux the current makes, drawn as closed loops. Lines run through the coil from the south pole end to the north end and loop back outside.', does: 'This is where the energy is stored. More current gives a stronger field and more stored energy. Building the field takes energy, and that is why current cannot jump instantly. Collapsing the field returns the energy and drives a voltage.', look: 'You can feel the field of a contactor coil pull in the armature. A strong coil can pick up steel, and a de-energized coil\'s collapsing field makes the spark at the switch.', calc: 'Energy = ½ × L × I²' },
      { id: 'leads', name: 'Leads (terminals)', what: 'The wire ends of the winding.', does: 'The current enters at one and leaves at the other. The blue dots show current in the direction we call conventional. Reversing it flips the north and south poles.', look: 'Coils are marked A1 and A2 on contactors. For a DC coil, the polarity matters when a diode or an LED indicator is built in.', calc: 'Right-hand rule: curl your fingers along the current, thumb points to north.' },
      { id: 'graph', name: 'Current and voltage graph', what: 'A live graph of coil current (blue) and coil voltage (red).', does: 'On energizing, the current climbs gently while the voltage starts high and decays: the inductor resists a change. When switched off through a diode the current dies away slowly with the same time constant. With no suppression, the coil makes a huge voltage spike.', look: 'On a scope you would see the voltage across the coil jump the opposite way the instant the switch opens.' },
      { id: 'flyback', name: 'Flyback diode (suppression)', what: 'A diode across the coil, reverse-biased in normal operation.', does: 'When the switch opens, the coil insists on keeping its current. The diode gives that current a path to circulate and die away, instead of arcing across the switch contacts. Without it the voltage rises to whatever it takes: thousands of volts for microseconds.', look: 'DC relay and contactor coils often have a diode, a varistor or an RC snubber across the coil. AC coils usually use RC snubbers or varistors, since a diode would conduct on the wrong half-cycle.', calc: 'Spike ≈ L × I ÷ (time to interrupt)' }
    ],
    controls: [
      { id: 'mode', label: 'What is happening', type: 'select', val: 1, opts: [[1, 'DC switched on'], [2, 'DC switched off, with flyback diode'], [3, 'DC switched off, no suppression'], [4, 'AC steady state (60 Hz)']] },
      { id: 'N', label: 'Turns of wire (N)', min: 10, max: 2000, step: 10, val: 500, unit: '' },
      { id: 'A', label: 'Core cross-section area', min: 1, max: 50, step: 1, val: 4, unit: 'cm²' },
      { id: 'core', label: 'Core material', type: 'select', val: 3, opts: [[1, 'Air (no core)'], [2, 'Ferrite (effective μr 200)'], [3, 'Laminated steel (effective μr 500)']] },
      { id: 'V', label: 'Voltage (DC, or AC RMS)', min: 1, max: 240, step: 1, val: 12, unit: 'V' },
      { id: 'R', label: 'Winding resistance', min: 1, max: 1000, step: 1, val: 100, unit: 'Ω' }
    ],
    calc: function (v) {
      var c = IND_CORE[v.core], L = indL(v), tau = L / v.R, I = v.V / v.R, B = MU0 * c.mu * v.N * (v.mode === 4 ? Math.SQRT2 * v.V / Math.sqrt(v.R * v.R + Math.pow(2 * Math.PI * 60 * L, 2)) : I) / IND_LEN, sat = B > c.bs, rows, notes = []
      rows = [['Inductance L', L, 'H'], ['Core', c.n]]
      if (v.mode === 4) {
        var XL = 2 * Math.PI * 60 * L, Z = Math.sqrt(v.R * v.R + XL * XL), Ia = v.V / Z, phi = Math.atan2(XL, v.R) * 180 / Math.PI
        rows.push(['Reactance XL = 2π f L', XL, 'Ω'], ['Impedance', Z, 'Ω'], ['Current (RMS)', Ia, 'A'], ['Current lags voltage by', phi.toFixed(1) + '°'], ['Real power (heat in R)', Ia * Ia * v.R, 'W'], ['Reactive power absorbed', Ia * Ia * XL, 'var'], ['Peak flux density', B, 'T', sat ? 'bad' : 'good'])
        notes.push('The coil is mostly reactance here, so the current lags the voltage by nearly 90°: it cannot rise until the voltage has been pushing for a while.', 'With the core removed (armature open) L falls, the current rises: this is the inrush of an AC contactor coil when it first closes.')
      } else {
        rows.push(['Time constant L ÷ R', tau, 's'], ['Final DC current V ÷ R', I, 'A'], ['Energy stored ½ L I²', 0.5 * L * I * I, 'J'], ['Peak flux density B', B, 'T', sat ? 'bad' : 'good'])
        if (v.mode === 1) notes.push('The current climbs to V ÷ R. It reaches 63 percent in one time constant and is about done in five.')
        else if (v.mode === 2) notes.push('The diode clamps the coil voltage to about 0.7 V, so the current dies away over about five time constants. That also slows the drop-out of a relay or contactor.')
        else { var sp = L * I / 1e-5; rows.push(['Spike if cut in 10 µs: L × I ÷ t', sp, 'V', sp > 600 ? 'bad' : 'warn']); notes.push('With nothing to carry the current, the coil raises its voltage until something breaks down: contact arcing, or an insulation breakdown in a driver or PLC output. The spike is limited only by arcing and stray capacitance.') }
      }
      if (sat) notes.push('Core saturation: the flux density is above about ' + c.bs + ' T for this material, so the real inductance collapses and the current will be much higher than this linear model says. Add turns, more core area or an air gap.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var s = indState(v, t), ex = exploded(svg), c = IND_CORE[v.core], L = indL(v), I = v.V / v.R, ac = s.ac
      // core appearance
      var cr = Q(svg, 'in-corer'), lam = Q(svg, 'in-lam'), ct = Q(svg, 'in-coret')
      if (cr) { if (v.core === 1) A(cr, { 'fill-opacity': 0.04, 'stroke-dasharray': '5 4' }); else A(cr, { 'fill-opacity': 0.62, 'stroke-dasharray': '' }); cr.setAttribute('fill', v.core === 2 ? '#475569' : 'url(#in-core)') }
      if (lam) lam.setAttribute('opacity', v.core === 3 ? 0.5 : 0)
      if (ct) ct.textContent = v.core === 1 ? 'No core (air)' : v.core === 2 ? 'Core: ferrite' : 'Core: laminated steel'
      // field strength: relative to flux density, capped
      var B = MU0 * c.mu * v.N * Math.abs(s.i) * (ac ? Math.SQRT2 * v.V / Math.sqrt(v.R * v.R + Math.pow(2 * Math.PI * 60 * L, 2)) : I) / IND_LEN, sat = B > c.bs, fr = clamp(Math.log10(1 + 40 * B) / Math.log10(1 + 40 * Math.max(c.bs, 0.3)), 0, 1.15)
      var fl = Q(svg, 'in-lines'); if (fl) { A(fl, { 'stroke-opacity': (0.08 + 0.85 * Math.min(1, fr)).toFixed(2), 'stroke-width': (1 + 2.6 * Math.min(1, fr)).toFixed(2), 'stroke-dashoffset': (-t * 36 * (s.i >= 0 ? 1 : -1)).toFixed(1), stroke: sat ? '#ea580c' : '#0891b2' }) }
      var bt = Q(svg, 'in-btxt'); if (bt) bt.textContent = Math.abs(s.i) < 0.03 ? 'No current: no field' : 'B = ' + si(B, 'T', 2) + (sat ? '  (saturated)' : '')
      var it = Q(svg, 'in-itxt'); if (it) it.textContent = 'I = ' + sI(s.i * (ac ? Math.SQRT2 * v.V / Math.sqrt(v.R * v.R + Math.pow(2 * Math.PI * 60 * L, 2)) : I), 'A', 3)
      // current dots in the winding and leads
      var ph = 1.1 * s.ii, wd = Q(svg, 'in-wd'), h = '', k, p, n = Math.abs(s.i) < 0.02 ? 0 : 16
      if (wd) { for (k = 0; k < n; k++) { p = indHelix(k / n, ph * (s.i < 0 ? -1 : 1)); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.3" fill="#2563eb" opacity="' + (0.95 * p[2]).toFixed(2) + '"/>' } wd.innerHTML = h; wd.setAttribute('opacity', ex ? 0 : 1) }
      var ld = Q(svg, 'in-ld'); if (ld) { var sg = s.i >= 0 ? 1 : -1; dots(ld, [[50, 145], [112, 145], [150, 163]], n ? 4 : 0, ph * sg * 1.5, 3.5, '#2563eb'); var h2 = ld.innerHTML; dots(ld, [[310, 163], [350, 145], [398, 145]], n ? 4 : 0, ph * sg * 1.5, 3.5, '#2563eb'); ld.innerHTML = h2 + ld.innerHTML }
      // graph
      var fv = function (u) { return clamp(ac ? Math.sin(2 * Math.PI * 2 * u) : (v.mode === 1 ? Math.exp(-5 * u) : v.mode === 2 ? -Math.exp(-5 * u) : -2.6 * Math.exp(-80 * u)), -1.15, 1.15) }
      var fi = function (u) { return ac ? Math.sin(2 * Math.PI * 2 * u - s.phi) : (v.mode === 1 ? 1 - Math.exp(-5 * u) : v.mode === 2 ? Math.exp(-5 * u) : Math.exp(-120 * u)) }
      var x0 = 440, w = 168, y0 = 117, hh = 66, pth = function (f) { var d = '', i; for (i = 0; i <= 120; i++) { var u = i / 120; d += (i ? 'L' : 'M') + (x0 + u * w).toFixed(1) + ' ' + (y0 - f(u) * hh).toFixed(1) } return d }
      A(Q(svg, 'in-gv'), { d: pth(fi) }); A(Q(svg, 'in-gi'), { d: pth(fv), 'stroke-dasharray': '7 3' })
      var mx = x0 + s.u * w; A(Q(svg, 'in-gl'), { x1: mx, x2: mx }); A(Q(svg, 'in-gm'), { cx: mx, cy: y0 - fi(s.u) * hh }); A(Q(svg, 'in-gm2'), { cx: mx, cy: y0 - fv(s.u) * hh })
      var tk = Q(svg, 'in-gticks'), tt = ''
      if (!ac) { for (k = 1; k <= 5; k++) tt += '<text x="' + (x0 + w * k / 5 - 5).toFixed(0) + '" y="' + (y0 + 12) + '">' + k + 'τ</text>'; if (v.mode === 3) tt = '<text x="' + (x0 + 6) + '" y="' + (y0 + 26) + '">spike clipped: far off the chart</text>' } else tt = '<text x="' + (x0 + 4) + '" y="' + (y0 + 12) + '">0</text><text x="' + (x0 + w / 2 - 14) + '" y="' + (y0 + 12) + '">1 cycle</text><text x="' + (x0 + w - 36) + '" y="' + (y0 + 12) + '">2 cycles</text>'
      if (tk) tk.innerHTML = tt
      var gx = Q(svg, 'in-gx'), gt = Q(svg, 'in-gt'), gn = Q(svg, 'in-gn')
      if (gx) gx.textContent = ac ? 'current lags voltage' : 'time in time constants'
      if (gt) gt.textContent = ac ? 'Current (blue), source voltage (red)' : (v.mode === 1 ? 'Switch on: current builds slowly' : v.mode === 2 ? 'Switch off through diode' : 'Switch off, no suppression')
      if (gn) gn.textContent = ac ? '' : 'now: ' + si(s.u * 5 * L / v.R, 's', 3)
      // flyback inset
      var sw = Q(svg, 'in-sw'), sp = Q(svg, 'in-spark'), dio = Q(svg, 'in-diode'), fd = Q(svg, 'in-fd'), c1 = Q(svg, 'in-cap1'), c2 = Q(svg, 'in-cap2')
      var closed = v.mode === 1 || v.mode === 4, ci = Math.abs(s.i)
      if (sw) sw.setAttribute('d', closed ? 'M470 280 L520 280' : 'M470 280 L516 262')
      if (sp) sp.setAttribute('opacity', v.mode === 3 && ci > 0.02 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 40)) : 0)
      if (dio) dio.setAttribute('opacity', v.mode === 3 ? 0.15 : 1)
      if (c1) c1.textContent = closed ? 'Switch closed.' : (v.mode === 2 ? 'Switch just opened.' : 'Switch just opened, no diode.')
      if (c2) c2.textContent = v.mode === 4 ? 'AC coil: diode not used here.' : (v.mode === 1 ? 'Diode idle (reverse biased).' : v.mode === 2 ? 'Coil current circulates in the diode.' : 'Current must stop: voltage spikes, arcs.')
      if (fd) {
        var pts = v.mode === 2 ? [[600, 280], [600, 360], [560, 360], [560, 280], [600, 280]] : [[445, 288], [445, 280], [600, 280], [600, 360], [445, 360], [445, 348]]
        var nn = ci < 0.03 || v.mode === 4 && false ? 0 : (v.mode === 3 ? 0 : 8)
        dots(fd, pts, ci < 0.03 ? 0 : nn, ph * 0.8, 3.2, '#2563eb')
      }
    },
    formulas: [
      { name: 'Inductance of a coil', eq: 'L = μ₀ × μr × N² × A ÷ l', vars: 'L henries, N turns, A core area in m², l magnetic path length in m, μ₀ = 4π × 10⁻⁷, μr relative permeability of the core', why: 'Double the turns and you get twice the flux per amp, and every turn also links twice as much flux, so inductance goes up four times. A magnetic core with high permeability multiplies it again.', ex: '500 turns, 4 cm², 15 cm path, μr 500: L = 1.26e-6 × 500 × 250000 × 4e-4 ÷ 0.15 = 0.42 H.' },
      { name: 'Back EMF (what inductance means)', eq: 'v = L × di/dt', vars: 'v volts across the coil, di/dt amps per second', why: 'A coil makes a voltage in proportion to how fast the current through it is changing, in the direction that opposes the change. That is back EMF. Slow change gives little voltage; trying to stop the current in a hurry gives a huge one.', ex: 'A 0.42 H coil carrying 0.12 A, stopped in 10 µs: v = 0.42 × 0.12 ÷ 1e-5 = 5.0 kV.' },
      { name: 'Energy stored', eq: 'W = ½ × L × I²', why: 'To build up the current you must push against the back EMF the whole time, and the work you do ends up in the magnetic field. This is the counterpart of one half C V squared in a capacitor. It is the energy that must go somewhere when you open the switch.', ex: '0.42 H at 0.12 A stores 0.5 × 0.42 × 0.0144 = 3.0 mJ.' },
      { name: 'RL time constant', eq: 'i = (V ÷ R) × (1 − e^(−t ÷ τ))     τ = L ÷ R', vars: 'τ seconds', why: 'At first the back EMF cancels nearly the whole supply and the current is small. As the current rises the resistor takes more of the voltage and the back EMF shrinks. The result is the same 63-percent-in-one-τ curve, but for current.', ex: 'L = 0.42 H, R = 100 Ω: τ = 4.2 ms.' },
      { name: 'Inductive reactance', eq: 'XL = 2π × f × L', vars: 'XL ohms', why: 'In AC the current is always changing, so there is always back EMF. Faster change (higher frequency) or more inductance makes more opposition. This is why a choke passes DC and blocks high frequency, the opposite of a capacitor.', ex: '0.42 H at 60 Hz: XL = 377 × 0.42 = 158 Ω.' },
      { name: 'Why current lags voltage', eq: 'v = L × di/dt, so i = (1 ÷ L) × ∫ v dt', why: 'The voltage is what changes the current. A positive voltage makes the current grow; the current peaks only after the voltage has finished pushing, at the moment the voltage crosses zero. That puts the current a quarter cycle behind.', ex: 'In a pure inductor the lag is exactly 90°. With winding resistance it is less: atan(XL ÷ R).' },
      { name: 'Flux density in the core', eq: 'B = μ₀ × μr × N × I ÷ l', vars: 'B in tesla; silicon steel saturates near 1.5 to 2 T, ferrite near 0.3 to 0.5 T', why: 'Once the core can carry no more flux, more current adds little. Inductance collapses and the current jumps. This is why an unloaded transformer inrush or an inductor driven too hard behaves oddly.', ex: '500 turns at 0.12 A in the 0.15 m path, μr 500: B = 1.26e-6 × 500 × 500 × 0.12 ÷ 0.15 = 0.25 T.' },
      { name: 'Series and parallel inductors', eq: 'Series: L = L1 + L2 + ...     Parallel: 1 ÷ L = 1 ÷ L1 + 1 ÷ L2 + ... (no mutual coupling)', why: 'Same arithmetic as resistors, as long as the coils do not share flux.' }
    ],
    variations: [
      { name: 'Contactor and relay coil (DC)', text: 'An electromagnet: the field pulls an armature in. DC coils are resistance-limited, so once pulled in they draw V ÷ R. A flyback diode (or a diode with a Zener) across the coil kills the spike at the control contact or the PLC output, but slows the drop-out.', set: { mode: 2, N: 500, core: 3, V: 24, R: 100 } },
      { name: 'Contactor coil (AC)', text: 'On AC the coil is mostly inductive reactance. With the armature open the air gap lowers L, so the current is several times higher (inrush); when the armature seats, L rises and the current falls. A jammed armature leaves the coil in the high-current state and it burns out. A shading ring on the pole face prevents the armature chatter at the zero crossings.', set: { mode: 4, V: 120, R: 20, N: 500, core: 3 } },
      { name: 'Ballast (choke) in a magnetic fluorescent or HID fixture', text: 'A big series inductor. Once the lamp strikes, the lamp voltage collapses and would draw ever more current. The inductive reactance in series limits the current to a safe value without wasting the power a resistor would. Power factor is low unless a capacitor is added, and the ballast hums at 120 Hz.', set: { mode: 4, V: 120, R: 10, N: 1000, A: 10, core: 3 } },
      { name: 'Motor windings and solenoids', text: 'Every motor and solenoid is an inductor. The reactive current they draw is what power factor correction capacitors offset.' },
      { name: 'Inductor without a core (air)', text: 'Inductance is small, but there is no saturation and no core loss. Used at radio frequencies and in sense coils (e.g. a Rogowski coil current probe).', set: { core: 1, mode: 1, N: 500 } },
      { name: 'Chokes and filters', text: 'Series line reactors and drive output chokes soften the current rise, reduce harmonics and protect the motor insulation from fast voltage edges. Common-mode chokes sit around both wires to block noise.' },
      { name: 'Suppression options', text: 'Diode across a DC coil (best clamp, slowest drop-out), diode with a Zener (clamps higher, drops out faster), resistor (small spike reduction), RC snubber or MOV across an AC coil. Compare the spike with the contact voltage rating.', set: { mode: 3, V: 24, R: 100 } }
    ],
    field: [
      'A coil that reads open is burnt open or has a broken lead. A coil that reads a few ohms low can still be shorted turns; compare to a good coil of the same part number.',
      'Burnt smell or discolored insulation on a contactor coil usually means low voltage (armature not seating), high voltage, a jammed armature or high ambient temperature.',
      'AC coil humming or chattering: dirty or worn pole faces, broken shading ring, low control voltage.',
      'Never pull apart a loaded inductive circuit with a switch that is not rated for it. Breaking an inductive DC current arcs hard and welds contacts.',
      'A DC relay coil needs its suppression diode installed with the correct polarity, band toward the positive side. A backwards diode shorts the supply when the coil is energized.',
      'Do not put a diode across an AC coil. Use an RC snubber or varistor rated for the coil voltage.',
      'Inductors keep carrying current when switched off. Large magnets and big motor fields carry stored energy: discharge and lock out as the procedure requires.',
      'Air-core and ferrite cores that saturate can pull far more than the nameplate current at an overvoltage. A low-voltage supply can saturate a coil designed for a higher frequency.'
    ],
    tour: [
      { title: 'What an inductor is', focus: ['winding', 'core', 'field'], text: 'An inductor is a coil of wire, often wound on a magnetic core. It stores energy in a magnetic field instead of an electric field, and it opposes any change in the current through it. A capacitor fights changes in voltage; an inductor fights changes in current.', zoom: false },
      { title: 'Moving charge makes a magnetic field', focus: ['winding', 'field'], text: 'Here is the deep fact: charge in motion creates a magnetic field around it. A single straight wire makes weak circular field lines. Wind the wire into a coil and the fields of all the turns line up inside and add. Use your right hand: curl your fingers the way the current goes around, and your thumb points to the north end.' },
      { title: 'The core concentrates it', focus: ['core'], explode: 80, text: 'Air lets the field spread out. A magnetic material, such as iron or ferrite, channels it, so the same current makes a far stronger field. That multiplies the inductance by the permeability, which can be hundreds. But a core can hold only so much flux. Beyond that it saturates, and it acts like air again.' },
      { title: 'Why current cannot jump', focus: ['winding', 'field', 'leads'], explode: 30, text: 'Building a magnetic field takes energy, and the only source is the supply. When you first switch on, the growing field cuts through the turns and produces a voltage that opposes the supply. That is back EMF. It nearly cancels the supply at the start, so the current rises gradually, not in a jump. Energy stored is one half times inductance times current squared.' },
      { title: 'The RL time constant', focus: ['graph'], text: 'As the current climbs, the field changes more slowly, the back EMF shrinks, and the resistor takes over more of the supply. The current follows the same curve as a charging capacitor, only in current. The time constant is the inductance divided by the resistance. After one time constant, sixty-three percent. After five, essentially full current.' },
      { title: 'Why current lags voltage in AC', focus: ['graph'], text: 'In Explore, set the mode to AC to watch this. The voltage across an inductor is what changes its current. A steady positive voltage makes the current grow; once the voltage has swung back to zero, the current has stopped growing and sits at its peak. So the current peaks a quarter of a cycle after the voltage does: it lags. Faster change means more opposition, which is why reactance goes up with frequency.' },
      { title: 'Switching off: the flyback problem', focus: ['flyback'], text: 'Now open the switch on a coil carrying current. The field is collapsing, and it insists on keeping the current going, whatever the voltage it needs. With no path for it, the coil raises the voltage until something breaks down: an arc across the contacts, or a failed transistor or PLC output. A diode across a DC coil gives the current a place to die out safely.' },
      { title: 'On the job: contactors, ballasts and chokes', focus: ['winding', 'core'], explode: 40, text: 'A contactor coil is an electromagnet that pulls in the armature. On AC the coil is mostly reactance, so the current is high until the armature seats and the air gap closes. A magnetic ballast is a big series choke that limits lamp current without wasting power as heat. Line reactors and drive chokes slow down current changes to protect equipment.' },
      { title: 'How to recognize problems', focus: ['winding', 'leads'], explode: 40, text: 'Open coils read infinite ohms. Shorted turns read low and run hot. Scorched insulation tells you the coil overheated, often from low control voltage or a jammed armature. A chattering AC coil points to dirt on the pole faces or a broken shading ring. Always suppress inductive loads, and use switch contacts rated for inductive duty.' }
    ],
    summary: ['An inductor stores energy in a magnetic field: W = ½ L I².', 'It opposes changes in current: v = L × di/dt. That opposing voltage is back EMF.', 'L = μ₀ μr N² A ÷ l: turns count squared, core permeability multiplies it, until the core saturates.', 'RL time constant τ = L ÷ R. Current rises to 63% in one τ.', 'In AC the current lags the voltage by up to 90 degrees; XL = 2π f L.', 'Interrupting inductive current makes a large voltage spike: use a flyback diode (DC) or RC snubber/MOV (AC).'],
    quiz: [
      { q: 'What does an inductor oppose?', opts: ['A change in current', 'A change in voltage', 'Any current at all', 'Only DC'], a: 0, why: 'It opposes changes in current by producing a back EMF. A capacitor opposes changes in voltage.' },
      { q: 'A coil has L = 2 H and R = 50 Ω and is switched onto DC. What is the time constant?', opts: ['40 ms', '100 s', '25 ms', '4 ms'], a: 0, why: 'τ = L ÷ R = 2 ÷ 50 = 0.04 s = 40 ms.' },
      { q: 'What is the reactance of a 0.1 H coil at 60 Hz?', opts: ['37.7 Ω', '6 Ω', '600 Ω', '377 Ω'], a: 0, why: 'XL = 2π × 60 × 0.1 = 37.7 Ω.' },
      { q: 'In an ideal inductor on AC, the current...', opts: ['leads the voltage by 90°', 'lags the voltage by 90°', 'is in phase', 'is zero'], a: 1, why: 'The voltage drives the change in current, so the current peaks later: it lags by 90 degrees.' },
      { q: 'Why is a diode placed across a DC relay coil?', opts: ['To step up the voltage', 'To give the collapsing coil current a safe path and prevent a damaging voltage spike', 'To make the coil pull in faster', 'To rectify the supply'], a: 1, why: 'When the switch opens, the coil keeps pushing current, and without a path the voltage spikes. The diode carries the current while it decays.' },
      { q: 'A coil carries 2 A and has L = 0.5 H. How much energy is stored in its magnetic field?', opts: ['1 J', '2 J', '0.5 J', '4 J'], a: 0, why: 'W = ½ × 0.5 × 4 = 1 J.' }
    ],
    assume: ['Closed-core linear model: L = μ₀ μr N² A ÷ l with a fixed 15 cm path. Real cores have air gaps, fringing and leakage flux, and μr varies with current and frequency.', 'Effective μr of 200 (ferrite) and 500 (laminated steel) are typical for gapped power parts, not the very high figures for ungapped material.', 'Saturation is flagged (about 0.3 T ferrite, 1.5 T steel) but not modelled in the curves.', 'The spike figure uses an assumed 10 microsecond interruption; real spikes are limited by arcing and stray capacitance.', 'AC mode ignores core loss, and treats the coil as inductance in series with winding resistance at 60 Hz.']
    ,
    refs: [
      { t: 'TE Connectivity: relay coil suppression (diode, diode plus Zener, effect on drop-out time and switching voltage)', u: 'https://www.te.com/en/products/relays-and-contactors/relays/intersection/coil-suppression-relay-life.html' },
      { t: 'DigiKey TechForum: flyback diodes, relay contact wear and contactor release time', u: 'https://forum.digikey.com/t/flyback-diodes-relay-contact-wear-and-contactor-release-time/70363' },
      { t: 'Textbook basics: Faraday and Lenz laws, inductance, energy in magnetic fields (any circuits text)' }
    ]
  })
  /* =================== 5. RC AND RL TIME CONSTANTS =================== */
  var TC = { x0: 90, x1: 590, y0: 224, y1: 68 }
  function tcTau(v) { return v.mode <= 2 ? v.R * v.C * 1e-6 : v.L * 1e-3 / v.R }
  function tcMain(v, u) { return (v.mode === 1 || v.mode === 3) ? 1 - Math.exp(-5 * u) : Math.exp(-5 * u) }
  function tcTwin(v, u) { return (v.mode === 1 || v.mode === 3) ? Math.exp(-5 * u) : Math.exp(-5 * u) }
  function tcX(u) { return TC.x0 + (TC.x1 - TC.x0) * u }
  function tcY(f) { return TC.y0 - (TC.y0 - TC.y1) * f }
  function tcPath(f, n, a, b) { var d = '', i; for (i = 0; i <= n; i++) { var u = a + (b - a) * i / n; d += (i ? 'L' : 'M') + tcX(u).toFixed(1) + ' ' + tcY(f(u)).toFixed(1) } return d }
  var TC_LOOP = { chg: [[70, 316], [70, 300], [110, 300], [150, 300], [200, 300], [330, 300], [380, 300], [380, 366], [70, 366], [70, 350]], rcd: [[380, 300], [150, 300], [110, 330], [110, 366], [380, 366], [380, 300]], rld: [[380, 366], [110, 366], [110, 330], [150, 300], [380, 300], [380, 366]] }
  PARTS.add({
    id: 'rc-rl-time-constants', group: G, name: 'RC and RL time constants',
    tag: 'Why voltage on a capacitor and current in a coil cannot change instantly, and the 63 percent curve that results.',
    keywords: 'time constant RC RL tau exponential charge discharge 63 percent 5 tau timing delay bleeder discharge time snubber inrush rise time',
    svg: `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">
<g data-p="readout"><rect x="14" y="4" width="612" height="36" rx="8" fill="#0f172a"/><text id="tc-ro1" x="26" y="20" font-size="13" font-weight="700" fill="#f8fafc">tau</text><text id="tc-ro2" x="26" y="34" font-size="12" fill="#cbd5e1">time</text></g>
<g data-p="axes"><rect x="90" y="52" width="500" height="172" fill="#fff" stroke="#cbd5e1"/><g stroke="#e2e8f0" stroke-width="1"><path d="M190 52 V224 M290 52 V224 M390 52 V224 M490 52 V224 M90 68 H590 M90 146 H590"/></g><path d="M90 52 V224 H590" stroke="#475569" stroke-width="2" fill="none"/><g font-size="11" fill="#475569" text-anchor="end"><text x="84" y="72">100%</text><text x="84" y="228">0</text><text id="tc-yhalf" x="84" y="150">50%</text></g><g font-size="11" fill="#475569" text-anchor="middle"><text x="190" y="240">1τ</text><text x="290" y="240">2τ</text><text x="390" y="240">3τ</text><text x="490" y="240">4τ</text><text x="590" y="240">5τ</text><text x="90" y="240">0</text></g><text x="590" y="252" font-size="11" fill="#475569" text-anchor="end">time, in time constants</text><g font-size="12"><rect x="104" y="58" width="12" height="4" fill="#2563eb"/><text id="tc-lg1" x="120" y="64" fill="#1e3a8a">main</text></g><g font-size="12"><rect x="104" y="76" width="12" height="4" fill="#dc2626"/><text id="tc-lg2" x="120" y="82" fill="#7f1d1d">twin</text></g></g>
<g data-p="marks" data-ex="0,-26"><g id="tc-mk"></g></g>
<g data-p="tangent" data-ex="0,-20"><path id="tc-tan" d="M90 224 L190 68" stroke="#ea580c" stroke-width="2.2" stroke-dasharray="6 4" fill="none"/><text id="tc-tant" x="330" y="178" font-size="11" fill="#9a3412" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">tangent at t = 0 meets the end value at 1τ</text></g>
<g data-p="twin" data-ex="0,-10"><path id="tc-twg" d="" stroke="#dc2626" stroke-width="2" fill="none" opacity=".28"/><path id="tc-tw" d="" stroke="#dc2626" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-dasharray="9 5"/><circle id="tc-twd" cx="90" cy="224" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/></g>
<g data-p="curve" data-ex="0,-4"><path id="tc-cvg" d="" stroke="#2563eb" stroke-width="2" fill="none" opacity=".28"/><path id="tc-cv" d="" stroke="#2563eb" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle id="tc-cvd" cx="90" cy="224" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/></g>
<g data-p="circuit" data-ex="0,6"><rect x="14" y="258" width="612" height="134" rx="10" fill="#fff" stroke="#cbd5e1"/><text x="24" y="280" font-size="12" fill="#1e293b" id="tc-ct">Circuit</text>
<path d="M70 300 H110 M70 366 H380 M110 330 V366 M150 300 H200 M280 300 H380 M70 300 V316 M70 350 V366 M380 300 V318 M380 346 V366" stroke="#334155" stroke-width="2.2" fill="none"/>
<path d="M58 316 H82 M64 324 H76 M58 342 H82 M64 350 H76 M70 316 V318 M70 348 V350" stroke="#334155" stroke-width="2.2" fill="none"/>
<path d="M200 300 L206 290 L218 310 L230 290 L242 310 L254 290 L266 310 L274 300 L280 300" stroke="#334155" stroke-width="2.2" fill="none" stroke-linejoin="round"/>
<path id="tc-sw" d="M150 300 L112 300" stroke="#334155" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="300" r="3.5" fill="#334155"/><circle cx="110" cy="300" r="3" fill="#334155"/><circle cx="110" cy="330" r="3" fill="#334155"/>
<g id="tc-C"><path d="M364 318 H396 M364 328 H396" stroke="#334155" stroke-width="3"/><path d="M380 318 V318 M380 328 V346" stroke="#334155" stroke-width="2.2"/></g>
<g id="tc-L" style="display:none"><path d="M380 318 c18 0 18 9 0 9 c18 0 18 9 0 9 c18 0 18 9 0 9" stroke="#c97b3a" stroke-width="3.4" fill="none"/></g>
<g id="tc-dots"></g>
<text x="76" y="382" font-size="12" fill="#1e293b" text-anchor="middle" id="tc-vlab">12 V</text><text x="240" y="324" font-size="12" fill="#1e293b" text-anchor="middle" id="tc-rlab">R</text><text x="408" y="336" font-size="12" fill="#1e293b" id="tc-elab">C</text><text x="470" y="300" font-size="12" fill="#1e293b" id="tc-c1"></text><text x="470" y="320" font-size="12" fill="#1e293b" id="tc-c2"></text><text x="470" y="340" font-size="12" fill="#1e293b" id="tc-c3"></text><text x="470" y="360" font-size="12" fill="#1e293b" id="tc-c4"></text></g>
</svg>`,
    parts: [
      { id: 'readout', name: 'Live readout', what: 'The time constant and how far along the curve the animation is.', does: 'Shows tau in seconds, the elapsed time as a number of time constants, and the percent of the way to the final (or starting) value.', look: 'Slide R, C or L and watch tau change in proportion. Double R, double tau.' },
      { id: 'axes', name: 'Axes and scale', what: 'Time runs left to right in units of one time constant, so every circuit looks the same. The vertical scale is percent of the final value.', does: 'Because the x axis is in tau, a 1 microsecond circuit and a 1 second circuit draw the same curve. Only the labels change.', look: 'Real scope traces are read the same way: find the 63 percent line and read the time.' },
      { id: 'curve', name: 'Main curve', what: 'The stored quantity: capacitor voltage in the RC modes, coil current in the RL modes.', does: 'Rises toward its final value (charging or energizing) or falls toward zero (discharging or de-energizing). It cannot jump: it needs energy to move in or out.', look: 'The faint line is the full curve, the bold line the part so far, and the dot is now.', calc: 'x(t) = final × (1 − e^(−t ÷ τ))   or   start × e^(−t ÷ τ)' },
      { id: 'twin', name: 'Companion curve', what: 'The other quantity: current in the capacitor circuit, or voltage across the coil in the inductor circuit.', does: 'Starts at its biggest and fades away as the circuit settles. This is the one that can jump the instant a switch closes.', look: 'In RC charging, the current is biggest the instant you close the switch and zero when full. In an RL circuit, the coil voltage is biggest at the start.', calc: 'Companion = start × e^(−t ÷ τ)' },
      { id: 'marks', name: '63 percent markers', what: 'Reference marks at one, two, three and five time constants.', does: 'After 1 τ you have gone 63.2 percent of the way. After 2 τ, 86.5 percent. After 3 τ, 95 percent. After 5 τ, 99.3 percent, which is treated as done.', look: 'Memorize 63, 86, 95, 99. Each time constant closes about 63 percent of the remaining gap.', calc: '1 − e⁻¹ = 63.2%   1 − e⁻² = 86.5%   1 − e⁻³ = 95.0%   1 − e⁻⁵ = 99.3%' },
      { id: 'tangent', name: 'Initial-slope tangent', what: 'A straight line from the starting point with the starting rate of change.', does: 'If the rate stayed the same, the quantity would reach its end value in exactly one time constant. It does not, because the push shrinks as it gets closer. That is what bends the curve.', look: 'A graphical way to find tau on a scope trace: draw the tangent at the start and see where it hits the final value.' },
      { id: 'circuit', name: 'Circuit', what: 'Source, switch, resistor, and a capacitor or an inductor.', does: 'The resistor sets the pace of the energy flow, the capacitor or inductor is the storage. Dots show the current: charging flow slows down as the capacitor fills; coil current builds up gradually.', look: 'Real examples: a bleeder resistor across a capacitor bank, the coil of a contactor, a timer relay delay, an RC snubber.', calc: 'τ = R × C   or   τ = L ÷ R' }
    ],
    controls: [
      { id: 'mode', label: 'What is happening', type: 'select', val: 1, opts: [[1, 'RC: capacitor charging'], [2, 'RC: capacitor discharging'], [3, 'RL: coil energizing'], [4, 'RL: coil de-energizing (through R)']] },
      { id: 'R', label: 'Resistance R', min: 1, max: 10000, step: 1, val: 100, unit: 'Ω' },
      { id: 'C', label: 'Capacitance C (RC modes)', min: 1, max: 1000, step: 1, val: 100, unit: 'µF' },
      { id: 'L', label: 'Inductance L (RL modes)', min: 1, max: 1000, step: 1, val: 100, unit: 'mH' },
      { id: 'V', label: 'Supply voltage V', min: 1, max: 480, step: 1, val: 24, unit: 'V' }
    ],
    calc: function (v) {
      var tau = tcTau(v), rc = v.mode <= 2, rows, notes = [], up = v.mode === 1 || v.mode === 3
      rows = [[rc ? 'τ = R × C' : 'τ = L ÷ R', tau, 's'], ['63.2% of the way at 1τ', tau, 's'], ['90% at 2.3τ', 2.303 * tau, 's'], ['99.3% (done) at 5τ', 5 * tau, 's'], ['Halfway at 0.69τ', 0.693 * tau, 's']]
      if (rc) {
        rows.push(['Starting current V ÷ R', v.V / v.R, 'A'], [up ? 'Final capacitor voltage' : 'Starting capacitor voltage', v.V, 'V'], ['Energy in the capacitor', 0.5 * v.C * 1e-6 * v.V * v.V, 'J'])
        if (!up) { var t50 = v.V > 50 ? tau * Math.log(v.V / 50) : 0; rows.push(['Time to fall below 50 V', t50, 's', t50 > 60 ? 'bad' : 'good']); notes.push('Discharge resistors are sized with this number. The NEC asks for 50 V or less within 1 minute for capacitors rated 1000 V or less (Article 460).') }
        else notes.push('The resistor value changes how fast, not how far: the capacitor still ends up at the supply voltage.')
      } else {
        rows.push(['Final current V ÷ R', v.V / v.R, 'A'], ['Energy in the coil', 0.5 * v.L * 1e-3 * Math.pow(v.V / v.R, 2), 'J'], ['Back EMF at the start', up ? v.V : v.V, 'V'])
        notes.push(up ? 'The coil current cannot start at its final value, so it takes about 5τ to reach it. A contactor coil seems instant because τ is only milliseconds.' : 'With only the winding resistance as the path, the coil current dies away over 5τ. A flyback diode does the same thing; more resistance in the path makes it quicker, but raises the voltage across the coil.')
      }
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var tau = tcTau(v), rc = v.mode <= 2, up = v.mode === 1 || v.mode === 3, u = (t % 7) / 6; if (u > 1) u = 1
      var fm = function (x) { return tcMain(v, x) }, ft = function (x) { return tcTwin(v, x) }, n = Math.max(2, Math.round(60 * u))
      A(Q(svg, 'tc-cvg'), { d: tcPath(fm, 60, 0, 1) }); A(Q(svg, 'tc-cv'), { d: tcPath(fm, n, 0, u) }); A(Q(svg, 'tc-cvd'), { cx: tcX(u).toFixed(1), cy: tcY(fm(u)).toFixed(1) })
      A(Q(svg, 'tc-twg'), { d: tcPath(ft, 60, 0, 1) }); A(Q(svg, 'tc-tw'), { d: tcPath(ft, n, 0, u) }); A(Q(svg, 'tc-twd'), { cx: tcX(u).toFixed(1), cy: tcY(ft(u)).toFixed(1) })
      A(Q(svg, 'tc-tan'), { d: up ? 'M' + tcX(0) + ' ' + tcY(0) + ' L' + tcX(0.2) + ' ' + tcY(1) : 'M' + tcX(0) + ' ' + tcY(1) + ' L' + tcX(0.2) + ' ' + tcY(0) })
      A(Q(svg, 'tc-tant'), { x: up ? 330 : 300, y: up ? 178 : 110 })
      // legend and readout
      var main = rc ? 'voltage on the capacitor' : 'current in the coil', twin = rc ? 'current in the circuit' : 'voltage across the coil'
      Q(svg, 'tc-lg1').textContent = main + ' (' + (up ? 'rises' : 'falls') + ')'; Q(svg, 'tc-lg2').textContent = twin + (up ? ' (falls)' : ' (same curve, reversed direction)')
      var now = u * 5 * tau, pctDone = Math.round((up ? tcMain(v, u) : 1 - tcMain(v, u)) * 1000) / 10
      Q(svg, 'tc-ro1').textContent = (rc ? 'τ = R × C = ' + si(v.R, 'Ω') + ' × ' + si(v.C * 1e-6, 'F') : 'τ = L ÷ R = ' + si(v.L * 1e-3, 'H') + ' ÷ ' + si(v.R, 'Ω')) + ' = ' + si(tau, 's')
      Q(svg, 'tc-ro2').textContent = 't = ' + (u * 5).toFixed(2) + ' τ = ' + si(now, 's') + '     ' + (up ? 'gone ' + pctDone.toFixed(1) + '% of the way to the final value' : 'only ' + (100 - pctDone).toFixed(1) + '% of the starting value left')
      // marks
      var mk = '', k, lab = [1, 2, 3, 5]
      for (k = 0; k < lab.length; k++) { var uu = lab[k] / 5, f = fm(uu), pct = (up ? f : f) * 100; mk += '<line x1="' + tcX(uu).toFixed(1) + '" x2="' + tcX(uu).toFixed(1) + '" y1="' + tcY(f).toFixed(1) + '" y2="' + TC.y0 + '" stroke="#64748b" stroke-dasharray="3 3"/><circle cx="' + tcX(uu).toFixed(1) + '" cy="' + tcY(f).toFixed(1) + '" r="3.5" fill="#fff" stroke="#334155" stroke-width="1.8"/><text text-anchor="' + (uu === 1 ? 'end' : 'start') + '" x="' + (tcX(uu) + (uu === 1 ? -6 : 5)).toFixed(1) + '" y="' + (tcY(f) + (up ? 14 : -7)).toFixed(1) + '" font-size="11" font-weight="700" fill="#1e293b" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">' + pct.toFixed(1) + '%</text>' }
      mk += '<line x1="90" x2="' + tcX(0.2).toFixed(1) + '" y1="' + tcY(fm(0.2)).toFixed(1) + '" y2="' + tcY(fm(0.2)).toFixed(1) + '" stroke="#64748b" stroke-dasharray="3 3"/>'
      Q(svg, 'tc-mk').innerHTML = mk
      // circuit
      Q(svg, 'tc-C').style.display = rc ? '' : 'none'; Q(svg, 'tc-L').style.display = rc ? 'none' : ''
      var closed = up; A(Q(svg, 'tc-sw'), { d: closed ? 'M150 300 L112 300' : 'M150 300 L112 328' })
      Q(svg, 'tc-vlab').textContent = closed ? parseFloat(v.V.toFixed(1)) + ' V' : 'source off'
      Q(svg, 'tc-rlab').textContent = si(v.R, 'Ω', 3); Q(svg, 'tc-elab').textContent = rc ? si(v.C * 1e-6, 'F', 3) : si(v.L * 1e-3, 'H', 3)
      Q(svg, 'tc-ct').textContent = rc ? (up ? 'Charging: switch connects the supply' : 'Discharging: switch shorts the supply out, C drains through R') : (up ? 'Energizing: switch connects the supply' : 'De-energizing: switch moves, coil current keeps flowing through R')
      var iF = rc ? ft(u) : fm(u), disp
      if (rc) disp = up ? 0.3 * (1 - iF) : -0.3 * (1 - iF)
      else disp = up ? 0.3 * (u - (1 - Math.exp(-5 * u)) / 5) * 4 : 0.3 * ((1 - Math.exp(-5 * u)) / 5) * 4
      var path = up ? TC_LOOP.chg : (rc ? TC_LOOP.rcd : TC_LOOP.rld), dg = Q(svg, 'tc-dots'), ex = exploded(svg)
      if (dg) { dg.setAttribute('opacity', ex ? 0 : 1); dots(dg, path, iF < 0.02 ? 0 : 12, (up ? disp : (rc ? -disp : disp)) * 1, 3.6, '#2563eb') }
      Q(svg, 'tc-c1').textContent = rc ? 'C = ' + si(v.C * 1e-6, 'F', 3) : 'L = ' + si(v.L * 1e-3, 'H', 3)
      Q(svg, 'tc-c2').textContent = 'R = ' + si(v.R, 'Ω', 3)
      Q(svg, 'tc-c3').textContent = 'τ = ' + si(tau, 's', 3)
      Q(svg, 'tc-c4').textContent = (rc ? 'Now: ' + si(v.V * (up ? tcMain(v, u) : tcMain(v, u)), 'V', 3) : 'Now: ' + si(v.V / v.R * tcMain(v, u), 'A', 3))
    },
    formulas: [
      { name: 'The time constant', eq: 'τ = R × C     or     τ = L ÷ R', vars: 'τ in seconds when R is in ohms, C in farads, L in henries', why: 'In both circuits the resistor controls how quickly energy moves. More resistance slows a capacitor circuit (less current to fill it) but speeds up an inductor circuit (the current has a smaller final value to reach and less field to build).', ex: '1 kΩ and 100 µF: τ = 0.1 s. 100 mH and 100 Ω: τ = 1 ms.' },
      { name: 'Rising curve (capacitor charging, coil energizing)', eq: 'x(t) = X_final × (1 − e^(−t ÷ τ))', why: 'The rate of change is proportional to how much is left to go. Each τ closes 63.2 percent of the remaining gap. After 5τ less than 1 percent is left.', ex: '24 V supply, τ = 10 ms: capacitor at 10 ms = 24 × 0.632 = 15.2 V. At 50 ms = 23.8 V.' },
      { name: 'Falling curve (discharging, de-energizing)', eq: 'x(t) = X_start × e^(−t ÷ τ)', why: 'The same idea in reverse: the quantity falls by 63.2 percent of what is left in each time constant, so it never quite reaches zero in finite time. Practical zero is 5τ.', ex: '400 V on a capacitor with τ = 10 s: after 10 s it is 147 V; after 50 s, 2.7 V.' },
      { name: 'Time to reach a given point', eq: 't = −τ × ln(remaining fraction)', why: 'Take the log of the falling curve. Useful for timing, bleeders and delays.', ex: 'To drop from 400 V to 50 V: t = τ × ln(8) = 2.08τ.' },
      { name: 'Initial rate (tangent)', eq: 'slope at t = 0 is X ÷ τ', why: 'At the first instant the rate is the full push divided by the time constant. A line with that slope reaches the final value in exactly one τ. It is the quick way to find τ from a scope picture.', ex: 'A trace that would reach 12 V if it kept its initial slope of 120 V per second has τ = 0.1 s.' },
      { name: 'Current in a charging capacitor and voltage across a coil', eq: 'i = (V ÷ R) × e^(−t ÷ τ)     v(coil) = V × e^(−t ÷ τ)', why: 'The companion quantity is the supply voltage minus the main one, over R (or itself). It jumps at the instant of switching and fades away.', ex: '24 V through 100 Ω: the first instant of charging draws 0.24 A, falling to 0.0016 A at 5τ.' },
      { name: 'Bleeder resistor sizing', eq: 'R = t ÷ [C × ln(V0 ÷ 50)]', why: 'Choose the time you can allow to reach 50 V, then solve for the resistor. It will dissipate V0² ÷ R while the circuit is powered, so check its watts.', ex: '100 µF at 400 V, to reach 50 V within 60 s: R = 60 ÷ [1e-4 × 2.08] = 288 kΩ; it dissipates 0.55 W while energized.' }
    ],
    variations: [
      { name: 'Capacitor charging through a resistor', text: 'Inrush limiting, softstart circuits and timers. The current is biggest at the instant the switch closes: V ÷ R. Without a limiting resistor, a big discharged capacitor looks like a short at the start.', set: { mode: 1, R: 100, C: 100, V: 24 } },
      { name: 'Bleeder discharge of a capacitor bank', text: 'A resistor across the bank drains it after power is off. The bigger the resistor, the slower the discharge, but the less power it wastes while on.', set: { mode: 2, R: 1000, C: 1000, V: 400 } },
      { name: 'Contactor or relay coil energizing', text: 'Pull-in is not instant: the coil current climbs over a few milliseconds before the magnetic force can move the armature. Armature motion also changes the inductance.', set: { mode: 3, R: 100, L: 500, V: 24 } },
      { name: 'Coil de-energizing through a flyback diode', text: 'The decay time is L ÷ R: the diode makes the decay slow. A relay on a diode drops out later than one without. A resistor in series with the diode speeds it up at the cost of more voltage.', set: { mode: 4, R: 100, L: 500, V: 24 } },
      { name: 'Delay timers', text: 'Old pneumatic and electronic delay relays use the RC curve: when the capacitor voltage crosses a threshold, a comparator fires the output. Longer delay means bigger R or C. Capacitor leakage and temperature make them drift.', set: { mode: 1, R: 10000, C: 1000, V: 12 } },
      { name: 'RC snubber across contacts', text: 'A resistor and a capacitor in series across a contact or coil take the first spike of voltage. The capacitor passes the fast edge and the resistor damps it.', set: { mode: 1, R: 47, C: 1, V: 120 } },
      { name: 'Series RLC and resonance (next step)', text: 'Put an inductor and a capacitor together and energy can swing back and forth between the electric and magnetic fields. That is resonance, and why capacitor banks near harmonics-rich loads can cause trouble.' }
    ],
    field: [
      'Five time constants is the working rule for done. If the discharge time matters for safety, wait at least that long and then measure with a meter anyway.',
      'A scope reading of 63.2% of the final value gives the time constant directly. 10 to 90 percent rise time is about 2.2 τ.',
      'Doubling R doubles τ in an RC circuit but halves τ in an RL circuit with the same L. Keep that straight when you change a resistor.',
      'The bleeder resistor across a capacitor must be sized for the time requirement and the power it dissipates continuously: P = V² ÷ R.',
      'A relay with a diode across the coil releases slower. If a contact bounces or a motor reverses too soon, look at the diode and the coil circuit.',
      'The initial current into an uncharged capacitor is V ÷ R. With R near zero, that is a short. Use a precharge resistor on large DC buses.',
      'The 1 ÷ e remaining after one time constant is 36.8 percent: when a datasheet quotes a discharge time constant, that is the point it means.'
    ],
    tour: [
      { title: 'Why look at time constants', focus: ['axes', 'curve', 'twin'], text: 'Whenever a capacitor or a coil is switched, something changes gradually: the capacitor voltage or the coil current. The speed is set by one number, the time constant. Learn the shape once and it applies to a slow bleeder resistor or a microsecond switching spike alike.', zoom: false },
      { title: 'A capacitor cannot change its voltage instantly', focus: ['circuit', 'curve'], explode: 30, text: 'Changing a capacitor voltage means moving charge onto its plates, and charge can only move as fast as current flows. The resistor limits that current. So the voltage climbs gradually. Equally, a capacitor that is charged will hold its voltage even when you disconnect it, which is why it can still shock you.' },
      { title: 'Why the curve is an exponential', focus: ['twin', 'curve'], explode: 50, text: 'At the start the capacitor has no voltage, so the entire supply sits across the resistor and the current is as large as it ever will be. As the capacitor fills, less voltage is left across the resistor, so the current falls and the charging slows. The push is always proportional to what is left to go. That makes a curve that closes the same fraction of the remaining gap in every equal time interval.' },
      { title: 'The 63 percent rule', focus: ['marks', 'axes'], explode: 40, text: 'In one time constant, the curve closes sixty-three percent of the gap. In two, eighty-six and a half. In three, ninety-five. In five, ninety-nine point three, which counts as done. In Explore, move the sliders and see that the shape never changes. Only the time labels do.' },
      { title: 'The tangent trick', focus: ['tangent', 'curve'], explode: 50, text: 'If the charging kept its starting speed, it would arrive at the final value in exactly one time constant. The dashed tangent line shows that. It does not arrive because the speed keeps shrinking as it gets closer. This gives a quick way to read a time constant off a scope trace: draw the tangent at the start and see where it meets the final level.' },
      { title: 'The same shape for a coil', focus: ['circuit', 'curve', 'twin'], text: 'In Explore, pick one of the RL modes. An inductor cannot change its current instantly, because the current is tied to the magnetic field, and building the field takes energy. At the start the back EMF cancels the supply, so the current is zero and the coil voltage is full. Then the current climbs along the same curve. The time constant is now the inductance divided by the resistance.' },
      { title: 'Discharging and de-energizing', focus: ['curve', 'twin', 'readout'], text: 'Switch the source out of the circuit and the stored energy drains away through the resistor along the mirror image of the charging curve, falling thirty-seven percent per time constant of whatever is left. A capacitor drains its voltage. A coil keeps its current flowing through whatever path it can find, and that is the flyback story. The time it takes depends on the resistor in the path.' },
      { title: 'Use it on the job', focus: ['circuit', 'readout'], explode: 20, text: 'Timer circuits use the curve to count a delay. Bleeder resistors use it to guarantee a capacitor is safe in a known time: the code asks for fifty volts or less within a minute for capacitors up to one thousand volts. Contactor coils pull in and drop out on a time constant, and a diode across the coil makes the drop-out slower. Always allow five time constants, then confirm with a meter.' }
    ],
    summary: ['The time constant is τ = R × C for a capacitor and τ = L ÷ R for a coil.', 'A capacitor voltage and a coil current cannot jump; they change along an exponential curve.', 'One τ gives 63.2%, two give 86.5%, three give 95%, five give 99.3%.', 'The initial tangent reaches the end value at exactly one τ.', 'Discharge time to a safe voltage: t = τ × ln(V0 ÷ 50).', 'Bigger R makes RC slower but RL faster.'],
    quiz: [
      { q: 'A 100 µF capacitor charges through 10 kΩ. What is the time constant?', opts: ['1 s', '10 ms', '100 s', '0.1 s'], a: 0, why: 'τ = R × C = 10,000 × 100e-6 = 1 s.' },
      { q: 'After one time constant of charging, the capacitor voltage is about what percent of the supply?', opts: ['37%', '50%', '63%', '86%'], a: 2, why: '1 − e⁻¹ = 0.632.' },
      { q: 'For an RL circuit with L = 200 mH and R = 50 Ω, what is τ?', opts: ['4 ms', '10 s', '250 ms', '0.25 ms'], a: 0, why: 'τ = L ÷ R = 0.2 ÷ 50 = 0.004 s = 4 ms.' },
      { q: 'You double R in a series RC circuit. What happens to the time to charge?', opts: ['It doubles', 'It halves', 'It stays the same', 'It quadruples'], a: 0, why: 'τ = R × C, so doubling R doubles τ.' },
      { q: 'A 200 µF capacitor at 400 V discharges through 50 kΩ. About how long to fall to 50 V?', opts: ['20.8 s', '10 s', '2 s', '50 s'], a: 0, why: 'τ = 50,000 × 200e-6 = 10 s. t = 10 × ln(400 ÷ 50) = 10 × 2.08 = 20.8 s.' }
    ],
    assume: ['Ideal capacitor and inductor, ideal switch, and a single lumped resistance.', 'Coil de-energizing is shown through the winding resistance R only; a real diode drops about 0.7 V and slightly shortens the tail.', 'The animation is slowed so that every curve runs in about six seconds regardless of the true time constant; the numbers in the table are real.', 'The 50 V target is the NEC 460.6 figure for capacitors rated 1000 V or less.'],
    refs: [
      { t: 'EC&M: NEC capacitors, Article 460 (discharge of stored energy)', u: 'https://ecmweb.com/national-electrical-code/article/21276464/nec-capacitators' },
      { t: 'DigiKey TechForum: flyback diodes, relay contact wear and contactor release time', u: 'https://forum.digikey.com/t/flyback-diodes-relay-contact-wear-and-contactor-release-time/70363' },
      { t: 'TE Connectivity: relay coil suppression and release time', u: 'https://www.te.com/en/products/relays-and-contactors/relays/intersection/coil-suppression-relay-life.html' },
      { t: 'Textbook basics: first-order RC and RL transients (any circuits text)' }
    ]
  })
  bake('resistor', 2.2); bake('potentiometer', 1); bake('capacitor', 3); bake('inductor', 3); bake('rc-rl-time-constants', 6)
})()
