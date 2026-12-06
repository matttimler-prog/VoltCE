/* VoltCE Component Explorer: Transformers module.
   Six components: single-phase two-winding, split-phase 120/240, control (multi-winding), autotransformer, three-phase, and instrument transformers (CT and PT).
   Illustrations are original teaching drawings. Format per parts-README.md. */
(function () {
  'use strict'
  var G = 'Transformers', INK = '#1f2937', CU = '#c97b3a', CUD = '#8a4f1f', IRON = '#8d99a6', IROND = '#5b6672', TAN = '#e6d3b3', DK = '#334155', BL = '#2563eb', RD = '#dc2626', GRN = '#16a34a', AMB = '#f59e0b', SQ3 = Math.sqrt(3)
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)) }
  function num(x, d) { return (isFinite(x) ? x : 0).toFixed(d == null ? 1 : d) }
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 12) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + ' fill="' + (o.c || INK) + '"' + (o.b ? ' font-weight="700"' : '') + (o.id ? ' id="' + o.id + '"' : '') + (o.h ? ' stroke="' + o.h + '" stroke-width="3" paint-order="stroke"' : '') + '>' + s + '</text>' }
  function Q(svg, id) { return svg.querySelector('#' + id) }
  function A(svg, id, k, val) { var e = Q(svg, id); if (e) e.setAttribute(k, val) }
  function TX(svg, id, s) { var e = Q(svg, id); if (e && e.textContent !== s) e.textContent = s }
  function HTML(svg, id, s) { var e = Q(svg, id); if (e) e.innerHTML = s }
  function pt(pts, s) { // point at fraction s (0..1, wraps) along a polyline
    s = ((s % 1) + 1) % 1; var L = 0, i, d = []
    for (i = 1; i < pts.length; i++) { d.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); L += d[i - 1] }
    var t = s * L
    for (i = 1; i < pts.length; i++) { if (t <= d[i - 1] || i === pts.length - 1) { var k = d[i - 1] ? Math.min(1, t / d[i - 1]) : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k] } t -= d[i - 1] }
    return pts[0]
  }
  function dots(pts, n, off, r, fill, op) { var h = ''; for (var k = 0; k < n; k++) { var p = pt(pts, k / n + off); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="#1e293b" stroke-width=".8" opacity="' + (op == null ? .95 : op) + '"/>' } return h }
  function wave(x0, x1, cy, amp, cycles, ph, fn) { var d = '', N = 64; for (var i = 0; i <= N; i++) { var u = i / N, y = cy - amp * fn(u * cycles * 2 * Math.PI + ph); d += (i ? 'L' : 'M') + (x0 + (x1 - x0) * u).toFixed(1) + ' ' + y.toFixed(1) } return d }
  function coilBody(x, y, w, h, lines) { // copper winding block with turn lines
    var d = '', n = lines || 12, st = h / n
    for (var i = 0; i < n; i++) d += 'M' + (x + 3) + ' ' + (y + st * (i + .5)).toFixed(1) + 'H' + (x + w - 3)
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="' + CU + '" stroke="' + CUD + '" stroke-width="1.6"/><path d="' + d + '" stroke="' + CUD + '" stroke-width="2.2" fill="none" opacity=".8"/><path d="M' + (x + 8) + ' ' + (y + 3) + 'V' + (y + h - 3) + '" stroke="#f1c08d" stroke-width="3" opacity=".6"/>'
  }
  function coilLinesD(x, y, w, h, n) { var d = '', st = h / n; for (var i = 0; i < n; i++) d += 'M' + (x + 3) + ' ' + (y + st * (i + .5)).toFixed(1) + 'H' + (x + w - 3); return d }
  function pad(x, y, w, h, label, dot) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="#334155" stroke="#0f172a"/>' + T(x + w / 2 + (dot ? 6 : 0), y + h / 2 + 5, label, { c: '#fff', b: 1, a: 'middle', s: 14 }) + (dot ? '<circle cx="' + (x + 11) + '" cy="' + (y + h / 2) + '" r="4.5" fill="#fff" stroke="#0f172a"/>' : '') }
  function grain(x, y, w, h, vert) { var d = '', i; if (vert) for (i = x + 8; i < x + w - 3; i += 9) d += 'M' + i + ' ' + (y + 3) + 'V' + (y + h - 3); else for (i = y + 8; i < y + h - 3; i += 9) d += 'M' + (x + 3) + ' ' + i + 'H' + (x + w - 3); return '<path d="' + d + '" stroke="#6b7785" stroke-width="1" fill="none" opacity=".55"/>' }
  function ironRect(x, y, w, h, vert, cls) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + IRON + '" stroke="' + IROND + '" stroke-width="1.6"/>' + grain(x, y, w, h, vert) + '<rect class="hotc" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#ef4444" opacity="0"/>' }
  function sine(p) { return Math.sin(p) }

  /* ===================== 1. Single-phase two-winding transformer ===================== */
  function M1(v) {
    var f = 60, a = v.np / v.ns, vsoc = v.vp / a, kva = v.kva, k = v.load / 100, pf = clamp(v.pf / 100, .5, 1), sn = Math.sqrt(1 - pf * pf)
    var R = 1.5, X = 2.5
    var reg = k * (R * pf + X * sn) + Math.pow(k * (X * pf - R * sn), 2) / 200
    var vs = vsoc * (1 - reg / 100), sload = kva * 1000 * k
    var is = vs > 0.5 ? sload / vs : 0, ipl = is / a
    var area = 0.003 * Math.sqrt(kva / 10), phi = v.vp / (4.44 * f * v.np), B = phi / area, r = B / 1.5
    var ifl = kva * 1000 / 480, iexc = 0.02 * ifl * r * r * (1 + Math.pow(Math.max(0, r - 1) * 6, 2))
    var pc0 = 0.01 * kva * 1000, sat = 1 + Math.pow(Math.max(0, r - 1.1) * 4, 2)
    var ph = .55 * pc0 * Math.pow(r, 1.6) * sat, pe = .45 * pc0 * r * r * sat
    var pcu = R / 100 * kva * 1000 * k * k, pout = sload * pf, pin = pout + pcu + ph + pe
    return { a: a, vsoc: vsoc, vs: vs, reg: reg, is: is, ip: Math.sqrt(ipl * ipl + iexc * iexc), ipl: ipl, iexc: iexc, phi: phi, B: B, r: r, ph: ph, pe: pe, pcu: pcu, pout: pout, pin: pin, eff: pin > 0 ? pout / pin * 100 : 0, k: k, ifp: v.vp > 0 ? kva * 1000 / v.vp : 0, ifs: vsoc > 0 ? kva * 1000 / vsoc : 0, kva: kva }
  }
  var D1 = M1({ np: 400, ns: 100, vp: 480, kva: 10, load: 60, pf: 90 })
  var tf1svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    '<g data-p="limbs">' + ironRect(170, 114, 56, 136, true) + ironRect(414, 114, 56, 136, true) + T(198, 240, 'Limb', { a: 'middle', c: '#fff', b: 1, h: IROND }) + '</g>' +
    '<g data-p="yoke-top" data-ex="0,-45">' + ironRect(170, 70, 300, 44, false) + T(320, 108, 'Yoke', { a: 'middle', c: '#fff', b: 1, s: 14, h: IROND }) + '</g>' +
    '<g data-p="yoke-bot" data-ex="0,45">' + ironRect(170, 250, 300, 44, false) + T(320, 287, 'Yoke', { a: 'middle', c: '#fff', b: 1, s: 14, h: IROND }) + '</g>' +
    '<g data-p="lam">' + T(320, 132, 'Laminations', { a: 'middle', b: 1 }) +
    '<rect x="260" y="146" width="56" height="70" fill="#9aa5b1" stroke="' + IROND + '"/><ellipse class="eddy" cx="288" cy="181" rx="21" ry="26" fill="none" stroke="' + RD + '" stroke-width="2.4" stroke-dasharray="7 5"/>' + T(288, 232, 'Solid', { a: 'middle' }) +
    [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="326" y="' + (146 + i * 11.6) + '" width="56" height="9" fill="#9aa5b1" stroke="' + IROND + '" stroke-width=".8"/><ellipse class="eddy" cx="354" cy="' + (150.5 + i * 11.6) + '" rx="22" ry="2.6" fill="none" stroke="' + RD + '" stroke-width="1.5" stroke-dasharray="4 3"/>' }).join('') + T(354, 232, 'Laminated', { a: 'middle' }) + '</g>' +
    '<g data-p="primary" data-ex="-50,0"><path d="M150 150H100M150 240H100" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(150, 120, 96, 124, 12).replace('<path d="', '<path id="pLines" d="') + '<rect id="hotP" x="150" y="120" width="96" height="124" rx="9" fill="#ef4444" opacity="0"/>' + '<circle cx="162" cy="130" r="5.5" fill="#111827" stroke="#fff" stroke-width="1.5"/>' + '<rect x="158" y="160" width="80" height="42" rx="6" fill="#5a3314" opacity=".78"/>' + T(198, 178, 'Np', { a: 'middle', c: '#fff', b: 1, s: 16 }) + T(198, 196, '400 turns', { a: 'middle', c: '#fff', b: 1, id: 'lbNp' }) + '<g id="curP"></g></g>' +
    '<g data-p="secondary" data-ex="50,0"><path d="M490 150H540M490 240H540" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(394, 120, 96, 124, 6).replace('<path d="', '<path id="sLines" d="') + '<rect id="hotS" x="394" y="120" width="96" height="124" rx="9" fill="#ef4444" opacity="0"/>' + '<circle cx="406" cy="130" r="5.5" fill="#111827" stroke="#fff" stroke-width="1.5"/>' + '<rect x="402" y="160" width="80" height="42" rx="6" fill="#5a3314" opacity=".78"/>' + T(442, 178, 'Ns', { a: 'middle', c: '#fff', b: 1, s: 16 }) + T(442, 196, '100 turns', { a: 'middle', c: '#fff', b: 1, id: 'lbNs' }) + '<g id="curS"></g></g>' +
    '<g data-p="h-term" data-ex="-25,0">' + pad(40, 136, 60, 28, 'H1', 1) + pad(40, 226, 60, 28, 'H2') + T(70, 192, '480 V', { a: 'middle', b: 1, s: 14, id: 'lbVp', c: BL }) + T(70, 210, num(D1.ip, 1) + ' A', { a: 'middle', id: 'lbIp' }) + T(70, 120, 'HIGH side', { a: 'middle', s: 12 }) + '</g>' +
    '<g data-p="x-term" data-ex="25,0">' + pad(540, 136, 60, 28, 'X1', 1) + pad(540, 226, 60, 28, 'X2') + T(570, 192, num(D1.vs, 1) + ' V', { a: 'middle', b: 1, s: 14, id: 'lbVs', c: RD }) + T(570, 210, num(D1.is, 1) + ' A', { a: 'middle', id: 'lbIs' }) + T(570, 120, 'LOW side', { a: 'middle', s: 12 }) + '</g>' +
    '<g data-p="flux"><rect x="198" y="92" width="244" height="180" rx="22" fill="none" stroke="' + BL + '" stroke-width="9" opacity=".16"/><rect x="198" y="92" width="244" height="180" rx="22" fill="none" stroke="' + BL + '" stroke-width="2" stroke-dasharray="3 5" opacity=".7"/><g id="fxd"></g>' + T(158, 92, 'Flux Φ', { a: 'end', c: '#1d4ed8', b: 1, s: 14 }) + T(158, 108, 'alternating', { a: 'end', c: '#1d4ed8' }) + '</g>' +
    '<g><rect x="150" y="342" width="340" height="52" rx="6" fill="#fff" stroke="#cbd5e1"/><path d="M150 368H490" stroke="#e2e8f0"/><path id="wVp" d="' + wave(156, 484, 368, 14, 3, 0, Math.sin) + '" stroke="' + BL + '" stroke-width="2" fill="none"/><path id="wVs" d="' + wave(156, 484, 368, 14 * D1.vs / 480, 3, 0, Math.sin) + '" stroke="' + RD + '" stroke-width="2" fill="none"/><path id="wFl" d="' + wave(156, 484, 368, 14, 3, 0, function (x) { return -Math.cos(x) }) + '" stroke="#64748b" stroke-width="2" stroke-dasharray="5 3" fill="none"/>' +
    T(20, 360, 'Vp (primary volts)', { c: BL, b: 1 }) + T(20, 376, 'Vs (secondary volts)', { c: RD, b: 1 }) + T(20, 392, 'Flux (lags 90°)', { c: '#475569', b: 1 }) + T(500, 362, 'Vp ÷ Vs = Np ÷ Ns', { b: 1 }) + T(500, 380, '= Is ÷ Ip', { b: 1 }) + '</g></svg>'

  function drawTf1(svg, v, res, t) {
    var m = M1(v), s = Math.sin(t * 3.4), pts = [[198, 272], [198, 92], [442, 92], [442, 272], [198, 272]]
    var fr = clamp(m.r, 0, 1.6), h = '', n = 18, i
    for (i = 0; i < n; i++) { var p = pt(pts, i / n + 0.045 * s); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (2.2 + 3.4 * fr).toFixed(1) + '" fill="' + (m.r > 1.15 ? '#f97316' : '#60a5fa') + '" stroke="#1e3a8a" stroke-width=".8" opacity="' + clamp(.25 + .75 * Math.abs(s), .2, 1).toFixed(2) + '"/>' }
    HTML(svg, 'fxd', h)
    var nP = clamp(Math.round(1.5 + 6 * m.ipl / Math.max(1, m.ifp)), 2, 9), nS = clamp(Math.round(1.5 + 6 * m.is / Math.max(1, m.ifs)), 1, 9)
    var vP = [[198, 132], [198, 236]], vS = [[442, 132], [442, 236]]
    HTML(svg, 'curP', dots(vP, nP, 0.16 * s, 3.4, '#fde047')); HTML(svg, 'curS', m.is > 0.5 ? dots(vS, nS, -0.16 * s, 3.4, '#fde047') : '')
    A(svg, 'pLines', 'd', coilLinesD(150, 120, 96, 124, Math.round(clamp(v.np / 40, 3, 22)))); A(svg, 'sLines', 'd', coilLinesD(394, 120, 96, 124, Math.round(clamp(v.ns / 40, 2, 22))))
    A(svg, 'hotP', 'opacity', clamp(m.k * m.k * .3, 0, .55).toFixed(2)); A(svg, 'hotS', 'opacity', clamp(m.k * m.k * .3, 0, .55).toFixed(2))
    var hot = m.r > 1.05 ? clamp(.15 + (m.r - 1.05) * 1.6, 0, .75) : 0
    ;[].forEach.call(svg.querySelectorAll('.hotc'), function (e) { e.setAttribute('opacity', hot.toFixed(2)) })
    ;[].forEach.call(svg.querySelectorAll('.eddy'), function (e) { e.setAttribute('stroke-dashoffset', (-t * 22).toFixed(1)) })
    TX(svg, 'lbNp', v.np + ' turns'); TX(svg, 'lbNs', v.ns + ' turns'); TX(svg, 'lbVp', num(v.vp, 0) + ' V'); TX(svg, 'lbVs', num(m.vs, m.vs < 100 ? 1 : 0) + ' V'); TX(svg, 'lbIp', num(m.ip, 1) + ' A'); TX(svg, 'lbIs', num(m.is, 1) + ' A')
    var ph = t * 3.4, amp = 14
    A(svg, 'wVp', 'd', wave(156, 484, 368, amp, 3, -ph, Math.sin)); A(svg, 'wVs', 'd', wave(156, 484, 368, clamp(amp * m.vs / Math.max(1, v.vp), 1, 24), 3, -ph, Math.sin))
    A(svg, 'wFl', 'd', wave(156, 484, 368, clamp(amp * m.r, 0, 24), 3, -ph, function (x) { return -Math.cos(x) }))
  }

  PARTS.add({
    id: 'transformer-single-phase', group: G, name: 'Single-phase transformer (two-winding)',
    tag: 'Two coils on one iron core: AC in the primary makes alternating flux, and the flux induces a voltage in the secondary in proportion to the turns.',
    keywords: 'transformer primary secondary turns ratio core laminations flux eddy hysteresis copper loss regulation polarity H1 H2 X1 X2 VA kVA efficiency step down step up single phase',
    svg: tf1svg,
    parts: [
      { id: 'limbs', name: 'Core limbs (legs)', what: 'The two vertical stacks of laminated silicon steel that the coils slide over.', does: 'Carry the magnetic flux through the middle of each winding. A good magnetic path is what ties the primary and secondary together.', look: 'On a dry-type unit you see the steel stack through the coil gaps, often painted black or varnished. Looseness here is what you hear as hum.', calc: 'Φmax = V ÷ (4.44 × f × N)' },
      { id: 'yoke-top', name: 'Yoke (top)', what: 'The horizontal part of the core that closes the loop across the top of the limbs.', does: 'Completes the magnetic circuit so flux has a closed iron path instead of crossing air, which keeps the magnetizing current small.', look: 'Often the part clamped with angle iron or bolts; the clamp frame is bonded to ground.' },
      { id: 'yoke-bot', name: 'Yoke (bottom)', what: 'The matching yoke across the bottom.', does: 'Same job as the top yoke. Cores are stacked in layers and the yokes are interleaved with the limbs at the corners so the flux does not meet an air gap.', look: 'The corner joints are mitered or step-lapped. Rust or water staining along the bottom yoke means the unit sat wet.' },
      { id: 'lam', name: 'Laminations', what: 'The core is built from thin steel sheets, each coated with insulating varnish, stacked and clamped. A solid iron core is shown beside them for comparison.', does: 'The changing flux induces circulating currents (eddy currents) inside the iron itself. Thin insulated sheets break them into small loops, which cuts the heating. Silicon in the steel also narrows the hysteresis loop.', look: 'Cut edge of a core shows a striped, layered end. Eddy loss rises with the square of thickness and the square of frequency.', calc: 'Eddy loss ∝ (f × B × thickness)²' },
      { id: 'primary', name: 'Primary winding', what: 'The coil connected to the source. Many turns of copper (or aluminum) wire around one limb, with insulation between turns and layers.', does: 'Takes energy from the supply and builds the alternating flux. The applied volts set the flux, not the load: Φ = V ÷ (4.44 × f × Np).', look: 'The black dot is a polarity mark. On a high-voltage winding the wire is thin and has many turns, so its current is low.', calc: 'Vp = 4.44 × f × Np × Φmax' },
      { id: 'secondary', name: 'Secondary winding', what: 'The coil that feeds the load, wound on the other limb.', does: 'The same flux cuts the secondary turns and induces a voltage of Vs = Vp × Ns ÷ Np. When a load draws current, that current opposes the flux, and the primary automatically draws more to compensate.', look: 'A low-voltage winding has fewer turns of thicker conductor. Its dot marks the end that is positive when the primary dot end is positive.', calc: 'Vs = Vp × Ns ÷ Np' },
      { id: 'h-term', name: 'H terminals (high-voltage side)', what: 'The terminals marked H1 and H2 on the winding with the higher voltage.', does: 'H is always the higher-voltage winding, whether it is the supply side or not. On a step-up unit the H side is the output.', look: 'The numbers matter for paralleling and for three-phase banks. H1 and X1 follow the polarity of the transformer: additive or subtractive.', calc: 'H = high voltage, X = low voltage' },
      { id: 'x-term', name: 'X terminals (low-voltage side)', what: 'The terminals marked X1 and X2 on the low-voltage winding.', does: 'Deliver the transformed voltage to the load. With a center tap, X2 becomes the middle point and the ends become X1 and X3.', look: 'ANSI marking is H and X. The IEC style uses 1U, 2U and so on, which you may see on imported equipment.' },
      { id: 'flux', name: 'Magnetic flux Φ', what: 'Not a physical part. It is the magnetic field flowing around the iron loop, alternating at the supply frequency.', does: 'It is the link between the windings. Its size is set by volts per turn, so cutting turns or raising voltage pushes the core toward saturation.', look: 'Saturation shows up as a hot core, loud hum, and a large lopsided magnetizing current. This is what an overvoltage or wrongly wired dual-voltage unit does.', calc: 'B = Φ ÷ core area' }
    ],
    controls: [
      { id: 'np', label: 'Primary turns Np', min: 100, max: 1000, step: 10, val: 400, unit: 'turns' },
      { id: 'ns', label: 'Secondary turns Ns', min: 10, max: 1000, step: 5, val: 100, unit: 'turns' },
      { id: 'vp', label: 'Primary voltage', min: 0, max: 600, step: 10, val: 480, unit: 'V' },
      { id: 'kva', label: 'Nameplate rating', type: 'select', val: 10, opts: [[1, '1 kVA'], [3, '3 kVA'], [5, '5 kVA'], [10, '10 kVA'], [15, '15 kVA'], [25, '25 kVA'], [50, '50 kVA'], [75, '75 kVA'], [100, '100 kVA']] },
      { id: 'load', label: 'Load (percent of rating)', min: 0, max: 125, step: 1, val: 60, unit: '%' },
      { id: 'pf', label: 'Load power factor (lagging)', min: 50, max: 100, step: 1, val: 90, unit: '%' }
    ],
    calc: function (v) {
      var m = M1(v), rows = [], notes = []
      rows.push(['Turns ratio a = Np ÷ Ns', num(m.a, 2) + ' : 1', '', m.a < 1 ? 'warn' : ''])
      rows.push(['Secondary volts, no load', m.vsoc, 'V'])
      rows.push(['Secondary volts, loaded', m.vs, 'V'])
      rows.push(['Voltage regulation', num(m.reg, 2) + ' %', '', m.reg > 6 ? 'warn' : 'good'])
      rows.push(['Secondary current', m.is, 'A', m.k > 1 ? 'bad' : m.k > .9 ? 'warn' : ''])
      rows.push(['Primary current (load plus magnetizing)', m.ip, 'A'])
      rows.push(['Full-load amps, primary (kVA × 1000 ÷ Vp)', m.ifp, 'A'])
      rows.push(['Full-load amps, secondary', m.ifs, 'A'])
      rows.push(['Peak core flux Φmax', m.phi, 'Wb'])
      rows.push(['Flux density Bmax', num(m.B, 2) + ' T', '', m.r > 1.2 ? 'bad' : m.r > 1.05 ? 'warn' : 'good'])
      rows.push(['Core loss (always on)', m.ph + m.pe, 'W'])
      rows.push(['   hysteresis share / eddy share', num(m.ph, 0) + ' W / ' + num(m.pe, 0) + ' W'])
      rows.push(['Copper loss (I²R, grows with load²)', m.pcu, 'W'])
      rows.push(['Output real power', m.pout, 'W'])
      rows.push(['Efficiency', num(m.eff, 1) + ' %', '', m.eff < 94 ? 'warn' : 'good'])
      rows.push(['Energizing inrush, typical peak', '8 to 12 × FLA = ' + num(8 * m.ifp, 0) + ' to ' + num(12 * m.ifp, 0) + ' A'])
      if (m.a < 1) notes.push('Np is less than Ns, so this is a step-up transformer: the secondary voltage is higher than the primary and the secondary current is lower.')
      if (m.r > 1.05) notes.push('The core is being driven past its design flux. Real cores saturate: magnetizing current spikes, the core runs hot and hums. Lower the voltage or add primary turns.')
      if (m.k > 1) notes.push('Overloaded: more than nameplate kVA. Copper loss climbs with the square of the current, so winding temperature climbs fast.')
      if (m.r <= 1.05 && m.k <= 1) notes.push('Notice the core loss stays put while copper loss follows the load. Efficiency peaks where the two are about equal, usually near half to three quarters load.')
      return { rows: rows, notes: notes }
    },
    draw: drawTf1,
    formulas: [
      { name: 'Turns ratio, voltage and current', eq: 'Vp ÷ Vs = Np ÷ Ns = Is ÷ Ip', vars: 'V volts, N turns, I amps; p primary, s secondary', why: 'Voltage follows the turns ratio; current follows it inverted, because power in equals power out (ideal). A step-down unit gives more current on the low side.', ex: '480 V to 120 V is 4 to 1. A 20 A load on the secondary draws 20 ÷ 4 = 5 A from the primary.' },
      { name: 'Volt-ampere rating (single phase)', eq: 'kVA = V × I ÷ 1000', vars: 'V and I on the same side', why: 'Transformers are rated in kVA, not kW, because heating depends on current and insulation stress depends on voltage, whatever the power factor is.', ex: '10 kVA at 240 V: I = 10 000 ÷ 240 = 41.7 A.' },
      { name: 'Full-load amps from kVA', eq: 'FLA = kVA × 1000 ÷ V', vars: 'use the voltage of the side you are sizing', why: 'This is the starting point for conductor and overcurrent sizing on each side.', ex: '25 kVA, 480 V primary: 52.1 A. Same unit at 240 V secondary: 104.2 A.' },
      { name: 'EMF equation (flux in the core)', eq: 'V = 4.44 × f × N × Φmax    Bmax = Φmax ÷ A', vars: 'f hertz, N turns, Φ webers, A core area in square meters, B teslas', why: 'Explains why a 60 Hz transformer overheats on 50 Hz less than the reverse, why low frequency or fewer turns means more flux, and why overvoltage saturates a core.', ex: '480 V, 400 turns, 60 Hz: Φmax = 480 ÷ (4.44 × 60 × 400) = 4.5 mWb.' },
      { name: 'Voltage regulation', eq: 'Regulation % = (Vno-load − Vfull-load) ÷ Vfull-load × 100', why: 'How much the secondary sags from no load to full load. A small number is good. It is caused by the voltage drop across the winding resistance and leakage reactance, and it is worse for a lagging power factor.', ex: 'A 120 V unit that reads 123 V unloaded and 120 V loaded: 3 ÷ 120 = 2.5 percent.' },
      { name: 'Losses and efficiency', eq: 'η = Pout ÷ (Pout + Pcore + Pcopper) × 100', vars: 'Pcore is hysteresis plus eddy, roughly constant while energized. Pcopper = I²R.', why: 'Core loss is there all day even at no load, which is why a lightly loaded transformer is a poor all-day performer. Copper loss rises as load squared.', ex: 'Output 9 kW, core 100 W, copper 150 W: 9000 ÷ 9250 = 97.3 percent.' },
      { name: 'Impedance and available fault current', eq: 'Isc = FLA ÷ (%Z ÷ 100)   (infinite source)', vars: '%Z is on the nameplate; FLA from kVA and secondary volts', why: 'The nameplate impedance limits how hard the secondary can be short-circuited. This is the number behind equipment interrupting ratings.', ex: '75 kVA, 240 V secondary, 3 percent Z, single phase: FLA 312.5 A, Isc about 10 400 A.' },
      { name: 'Inrush', eq: 'Inrush ≈ 8 to 12 × FLA for about 0.1 second (can be higher)', why: 'Energizing at the wrong point on the voltage wave can drive the core deep into saturation. Primary protection has to ride through this, which is why the code allows primary fusing at larger values than the running current.', ex: '20.8 A FLA gives a first-cycle peak near 170 to 250 A.' }
    ],
    variations: [
      { name: 'Step-down versus step-up', text: 'Step-down: Np is bigger than Ns, high voltage in, high current out. Step-up: Np is smaller than Ns. Both are the same hardware; which one it is depends on which winding you connect to the source. H is the high-voltage winding, so a step-up unit is fed on the X side.', set: { np: 100, ns: 400, vp: 120 } },
      { name: 'Core type versus shell type', text: 'In a core-type unit (the drawing) the coils surround the limbs. In a shell-type unit the core surrounds the coils with a center limb and two outer paths. Shell types carry flux in parallel paths and tolerate short-circuit forces well. Small dry-type single-phase units are often shell or EI types.' },
      { name: 'Dry-type versus oil-filled', text: 'Dry-type: air cooled, in a ventilated enclosure; common indoors up to a few thousand kVA. Oil-filled: core and coils sit in a tank of mineral oil or a less-flammable fluid. Oil carries heat to radiators, insulates, and quenches arcs. Oil-filled tanks add parts: bushings, a tap changer, radiators or fins, and on large power units a conservator tank and a breather.' },
      { name: 'Additive and subtractive polarity', text: 'Polarity is about physical terminal positions. With additive polarity, X1 sits diagonally across from H1 and the voltages add if you jumper H1 to X2 and measure H2 to X1. With subtractive polarity, H1 and X1 are on the same side. Common practice: small single-phase units (200 kVA and below, high voltage 8660 V or below) are additive; larger ones are subtractive. Always check the nameplate.' },
      { name: 'Overloaded or overvoltage core', text: 'Push the primary voltage up or the primary turns down in Explore and watch flux density climb and the core glow. That is the physics behind burning out a dual-voltage transformer wired for the wrong supply.', set: { np: 250, vp: 600 } },
      { name: 'Light and heavy load', text: 'At no load only the magnetizing current flows and the unit is almost pure core loss. At full load the I²R heating dominates.', set: { load: 0 } }
    ],
    field: [
      'Read the nameplate first: kVA, primary and secondary volts, phase, frequency, %Z, temperature rise, insulation class, and for dry types whether it is K-rated.',
      'A steady 120 Hz hum (twice line frequency) is normal; it comes from the core flexing as flux reverses. A loud, rough or rattling noise means loose laminations or clamps, or a loaded or saturated core. Harmonic loads also add buzz.',
      'Never assume the H side is the supply. H is the high-voltage winding. Confirm voltages before energizing, especially on back-fed units, because backfeeding a step-down turns it into a step-up.',
      'A transformer secondary is normally a separately derived system. Bond it once, at the source or the first disconnect, as NEC 250.30 requires, and keep neutral and ground separate downstream of that bond. A second bond creates parallel neutral paths and objectionable current.',
      'Do not rely on the transformer to isolate you from fault current. Know the nameplate %Z and size the secondary overcurrent device for the available fault current.',
      'Primary protection for transformers 1000 V and below is sized by NEC 450.3(B); the table allows primary-only protection at up to 125 percent of rated primary current for units rated 9 A or more, with the next standard size permitted when 125 percent is not a standard rating. Check the exact edition and the conditions in the table before applying it.',
      'Measure insulation resistance between the windings and from each winding to the core and case before energizing a unit that has been stored or flooded.',
      'Hot dry-type enclosure: check ventilation clearances (NEC 450.9) and look for dust-blocked louvers. Heat shortens insulation life far more than a brief overload does.'
    ],
    tour: [
      { title: 'What a transformer does', focus: ['limbs', 'primary', 'secondary'], explode: 0, zoom: false, text: 'A transformer moves electrical energy from one circuit to another using nothing but a magnetic field. There are no moving parts and the two circuits are not connected by wire. It only works on alternating current, because only a changing current builds a changing magnetic field.' },
      { title: 'The iron core', focus: ['limbs', 'yoke-top', 'yoke-bot'], explode: 70, text: 'The core is a closed loop of silicon steel. The two vertical pieces are the limbs, sometimes called legs. The top and bottom pieces that close the loop are the yokes. Iron guides the magnetic flux so nearly all of it links both coils.' },
      { title: 'Why the core is laminated', focus: ['lam'], explode: 0, text: 'A solid iron core would have large circles of current induced inside it, called eddy currents. They do no work and just make heat. Building the core from thin, insulated sheets breaks those currents into tiny loops, so the heating drops sharply. Silicon in the steel also reduces hysteresis loss, the energy used to flip the magnetic domains every half cycle.' },
      { title: 'The primary winding', focus: ['primary', 'h-term'], explode: 55, text: 'The primary is the coil connected to the source. The supply voltage sets how fast the flux must change, and the number of turns fixes how large the flux is. The H terminals are the high-voltage winding. The black dot marks the polarity end of the winding.' },
      { title: 'Flux carries the energy', focus: ['flux', 'limbs', 'yoke-top', 'yoke-bot'], explode: 0, text: 'The blue dots show the alternating flux sloshing back and forth around the core at line frequency. Flux is set by volts per turn and by nothing else. A load on the secondary does not change it. That is why core loss stays almost constant from no load to full load.' },
      { title: 'The secondary winding', focus: ['secondary', 'x-term'], explode: 55, text: 'The same flux cuts the secondary turns and induces a voltage in proportion to how many turns there are. Four to one turns means four to one volts. When you connect a load, the secondary current produces its own flux that opposes the original. The primary draws extra current to cancel it, so the load current is reflected back to the supply divided by the turns ratio.' },
      { title: 'Terminals and polarity', focus: ['h-term', 'x-term'], explode: 40, text: 'H marks the high-voltage winding and X the low-voltage winding, no matter which one is the supply. The numbers and the dots show polarity, which matters when you parallel units or build three-phase banks. A mistake gives a short circuit through the secondaries.' },
      { title: 'Losses and ratings', focus: ['limbs', 'primary', 'secondary'], explode: 0, zoom: false, text: 'There are two kinds of loss. Core loss is the hysteresis and eddy heating in the iron, and it is present whenever the unit is energized. Copper loss is current squared times winding resistance, and it grows with load. They show up as the red glow. Because both are heat, transformers are rated in kilovolt-amps, not kilowatts.' },
      { title: 'How it fails and how to spot it', focus: ['limbs', 'lam', 'flux'], explode: 0, zoom: false, text: 'Overload or poor cooling overheats the insulation, and ground faults or turn-to-turn shorts follow. Overvoltage or too few turns saturates the core, and you hear a loud hum and see a very hot unit. Read the nameplate, check the H and X markings before you connect anything, and never assume which side is the supply.' }
    ],
    summary: ['Alternating current in the primary makes alternating flux; the flux induces voltage in the secondary: Vp ÷ Vs = Np ÷ Ns = Is ÷ Ip.', 'Core flux is set by volts per turn. Too many volts or too few turns saturates the core.', 'Core loss is constant while energized; copper loss follows load squared. Both are heat, so the rating is kVA.', 'H is the high-voltage winding and X the low-voltage winding. Polarity decides how units parallel and how banks are wired.', 'Sizing: FLA = kVA × 1000 ÷ V for single phase; protection follows NEC Article 450.'],
    quiz: [
      { q: 'A transformer has 400 turns on the primary and 100 on the secondary. 480 V is applied. What is the open-circuit secondary voltage?', opts: ['1920 V', '120 V', '480 V', '30 V'], a: 1, why: 'Vs = 480 × 100 ÷ 400 = 120 V.' },
      { q: 'The same unit feeds a 24 A load on the 120 V secondary. About what primary current flows (ignoring losses)?', opts: ['96 A', '24 A', '6 A', '1.5 A'], a: 2, why: 'Current goes inversely with the turns ratio: 24 ÷ 4 = 6 A.' },
      { q: 'Why is a transformer core made of laminations?', opts: ['To make it lighter', 'To cut eddy-current heating', 'To increase the turns ratio', 'To raise the frequency'], a: 1, why: 'Thin insulated sheets break up circulating currents, so there is less heating.' },
      { q: 'What is the full-load secondary current of a 25 kVA, single-phase, 240 V transformer?', opts: ['62.5 A', '104.2 A', '180 A', '25 A'], a: 1, why: '25 000 ÷ 240 = 104.2 A.' },
      { q: 'Which loss stays almost the same from no load to full load?', opts: ['Copper loss', 'Core loss', 'Both', 'Neither'], a: 1, why: 'Core loss depends on voltage and frequency, not on load current. Copper loss follows I²R.' },
      { q: 'Which winding does the letter H always mark?', opts: ['The supply side', 'The load side', 'The higher-voltage winding', 'The grounded winding'], a: 2, why: 'H means high voltage, whichever side the source is on.' }
    ],
    assume: ['Ideal-transformer ratios with simple added losses: %R = 1.5 and %X = 2.5 of rating, core loss 1 percent of kVA at design flux, no-load current 2 percent. Real values vary by size and manufacturer.', 'Flux density uses an illustrative core area (30 square centimeters for 10 kVA, scaled with the square root of kVA), designed for 1.5 T at 480 V and 400 turns.', 'Saturation, harmonics and temperature rise are shown qualitatively. Frequency is 60 Hz.', 'The live animation runs slower than 60 Hz so you can see it.'],
    refs: [
      { t: 'IEEE Std C57.12.00, General requirements for liquid-immersed distribution, power and regulating transformers (terminal marking, polarity, ratings)' },
      { t: 'Transformer overcurrent protection under 1000 V (NEC 450.3(B) summary), EC&M', u: 'https://www.ecmweb.com/national-electrical-code/article/20900665/nec-guidelines-for-transformer-and-transformer-feeder-protection' },
      { t: 'Delta-wye transformer polarity and phase shift, Industrial Monitor Direct', u: 'https://industrialmonitordirect.com/blogs/knowledgebase/delta-wye-transformer-polarity-phase-shift-correction' },
      { t: 'NFPA 70 (NEC) 2023, Article 450 Transformers and Transformer Vaults; 250.30 Separately derived systems; 110.24 Available fault current' }
    ]
  })
})()
