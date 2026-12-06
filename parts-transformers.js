/* VoltCE Component Explorer: Transformers module.
   Six components: single-phase two-winding, split-phase 120/240, control (multi-winding), autotransformer, three-phase, and instrument transformers (CT and PT).
   Illustrations are original teaching drawings. Format per parts-README.md. */
(function () {
  'use strict'
  var G = 'Transformers', INK = '#1f2937', CU = '#c97b3a', CUD = '#8a4f1f', IRON = '#8d99a6', IROND = '#5b6672', TAN = '#e6d3b3', DK = '#334155', BL = '#2563eb', RD = '#dc2626', GRN = '#16a34a', AMB = '#f59e0b', SQ3 = Math.sqrt(3)
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)) }
  function num(x, d) { return (isFinite(x) ? x : 0).toFixed(d == null ? 1 : d) }
  function nz(x, d) { return String(+(isFinite(x) ? x : 0).toFixed(d == null ? 1 : d)) }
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

  /* ===================== 2. Split-phase (center-tapped) 120/240 V ===================== */
  function M2(v) {
    var ifl = v.kva * 1000 / 240, il1 = v.i1 + v.i240, il2 = v.i2 + v.i240, inn = v.i1 - v.i2
    var s = 120 * v.i1 + 120 * v.i2 + 240 * v.i240, ip = v.vp > 0 ? s / v.vp : 0
    var tot = v.i1 + v.i2
    return { ifl: ifl, il1: il1, il2: il2, inn: inn, s: s, ip: ip, ratio: v.vp / 240, pct: s / (v.kva * 1000) * 100, mx: Math.max(il1, il2), v1: tot > 0 ? 240 * v.i2 / tot : 120, v2: tot > 0 ? 240 * v.i1 / tot : 120, imb: Math.max(v.i1, v.i2) > 0 ? Math.abs(v.i1 - v.i2) / Math.max(v.i1, v.i2) * 100 : 0 }
  }
  var D2 = M2({ vp: 7200, kva: 25, i1: 60, i2: 40, i240: 30 })
  function lamp(id, cx, cy) { return '<circle id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="13" fill="#fde047" fill-opacity=".35" stroke="#334155" stroke-width="2"/><path d="M' + (cx - 9) + ' ' + (cy - 9) + 'L' + (cx + 9) + ' ' + (cy + 9) + 'M' + (cx + 9) + ' ' + (cy - 9) + 'L' + (cx - 9) + ' ' + (cy + 9) + '" stroke="#334155" stroke-width="2"/>' }
  var tf2svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    '<g data-p="core">' + ironRect(90, 110, 40, 140, true) + ironRect(290, 110, 40, 140, true) + ironRect(90, 70, 240, 40, false) + ironRect(90, 250, 240, 40, false) + T(210, 96, 'Core', { a: 'middle', c: '#fff', b: 1, s: 14, h: IROND }) +
    '<rect x="110" y="90" width="200" height="180" rx="20" fill="none" stroke="' + BL + '" stroke-width="2" stroke-dasharray="3 5" opacity=".6"/><g id="fxd2"></g></g>' +
    '<g data-p="primary" data-ex="-28,0"><path d="M74 140H60M74 220H60" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(74, 118, 72, 124, 12) + '<circle cx="85" cy="128" r="5" fill="#111827" stroke="#fff" stroke-width="1.5"/><rect x="78" y="162" width="64" height="40" rx="6" fill="#5a3314" opacity=".78"/>' + T(110, 178, 'Primary', { a: 'middle', c: '#fff', b: 1 }) + T(110, 194, '7.2 kV', { a: 'middle', c: '#fff', b: 1, id: 'lbPv' }) + '<g id="dPri"></g>' + pad(26, 132, 34, 22, 'H1') + pad(26, 208, 34, 22, 'H2') + '</g>' +
    '<g data-p="sec-upper" data-ex="22,-32"><path d="M346 128H370M346 181H370" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(274, 118, 72, 60, 6) + '<rect x="278" y="136" width="64" height="24" rx="5" fill="#5a3314" opacity=".78"/>' + T(310, 153, '120 V', { a: 'middle', c: '#fff', b: 1 }) + '<g id="dSu"></g></g>' +
    '<g data-p="sec-lower" data-ex="22,32"><path d="M346 235H370" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(274, 184, 72, 58, 6) + '<rect x="278" y="202" width="64" height="24" rx="5" fill="#5a3314" opacity=".78"/>' + T(310, 219, '120 V', { a: 'middle', c: '#fff', b: 1 }) + '<g id="dSl"></g></g>' +
    '<g data-p="x-term" data-ex="18,0">' + pad(370, 116, 52, 24, 'X1') + pad(370, 169, 52, 24, 'X2') + pad(370, 223, 52, 24, 'X3') + '</g>' +
    '<g data-p="lines"><path d="M422 128H600" stroke="#111827" stroke-width="5" fill="none"/><path d="M422 235H600" stroke="' + RD + '" stroke-width="5" fill="none"/>' + T(446, 117, '60 A', { id: 'lbL1', b: 1 }) + T(446, 226, '30 A', { id: 'lbL2', b: 1 }) + '<g id="dL1"></g><g id="dL2"></g></g>' +
    '<g data-p="neutral" data-ex="0,16"><path d="M422 181H560" stroke="#94a3b8" stroke-width="8" fill="none"/><path d="M422 181H560" stroke="#f8fafc" stroke-width="5" fill="none"/><path d="M505 181V198M495 198H515M499 203H511M503 208H507" stroke="#334155" stroke-width="2.4" fill="none"/>' + T(426, 170, 'N 20 A', { id: 'lbN', b: 1 }) + '<g id="dN"></g></g>' +
    '<g data-p="loads" data-ex="20,0"><path d="M478 128V141M478 167V181" stroke="#111827" stroke-width="3" fill="none"/>' + lamp('lampA', 478, 154) + '<path d="M545 181V194M545 220V235" stroke="#111827" stroke-width="3" fill="none"/>' + lamp('lampB', 545, 207) + '<path d="M605 128V152M605 208V235M595 152H615V208H595Z" stroke="#111827" stroke-width="3" fill="none"/><path d="M598 160L612 168L598 176L612 184L598 192L612 200" stroke="#b45309" stroke-width="2.4" fill="none"/>' + T(494, 158, '120 V', { s: 12 }) + T(530, 211, '120 V', { s: 12, a: 'end' }) + T(592, 192, '240 V', { s: 12, a: 'end' }) + '</g>' +
    '<g data-p="phasor">' + T(520, 312, 'Voltages from the center tap', { a: 'middle', b: 1 }) + '<path d="M520 340H588" stroke="#111827" stroke-width="3"/><path d="M588 340L580 335V345Z" fill="#111827"/><path d="M520 340H452" stroke="' + RD + '" stroke-width="3"/><path d="M452 340L460 335V345Z" fill="' + RD + '"/><circle cx="520" cy="340" r="4" fill="#475569"/>' + T(556, 330, 'L1 120 V', { a: 'middle', s: 12 }) + T(486, 330, 'L2 120 V', { a: 'middle', s: 12 }) + '<path d="M452 356V364H588V356" stroke="#475569" stroke-width="2" fill="none"/>' + T(520, 382, '240 V between L1 and L2', { a: 'middle', s: 12 }) + '</g>' +
    T(210, 345, '7200 V : 240 V = 30 : 1', { a: 'middle', b: 1, id: 'lbRatio' }) + T(210, 364, 'Neutral is the center tap', { a: 'middle' }) + T(210, 382, 'Rated line current 104 A', { a: 'middle', id: 'lbRated' }) + '</svg>'

  function drawTf2(svg, v, res, t) {
    var m = M2(v), s = Math.sin(t * 3.4), pts = [[110, 270], [110, 90], [310, 90], [310, 270], [110, 270]], h = '', i
    for (i = 0; i < 14; i++) { var p = pt(pts, i / 14 + .04 * s); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="#60a5fa" stroke="#1e3a8a" stroke-width=".8" opacity="' + clamp(.3 + .7 * Math.abs(s), .2, 1).toFixed(2) + '"/>' }
    HTML(svg, 'fxd2', h)
    function nn(i) { return i < .5 ? 0 : clamp(Math.round(1 + 6 * i / Math.max(1, m.ifl)), 1, 8) }
    var amp = .05
    HTML(svg, 'dL1', dots([[422, 128], [600, 128]], nn(m.il1), amp * s, 3.2, '#fde047'))
    HTML(svg, 'dL2', dots([[422, 235], [600, 235]], nn(m.il2), -amp * s, 3.2, '#fde047'))
    HTML(svg, 'dN', dots([[422, 181], [560, 181]], nn(Math.abs(m.inn)), amp * s * (m.inn >= 0 ? 1 : -1), 3.2, '#fde047'))
    HTML(svg, 'dSu', dots([[310, 172], [310, 126]], nn(m.il1), .08 * s, 3.2, '#fde047')); HTML(svg, 'dSl', dots([[310, 238], [310, 192]], nn(m.il2), .08 * s, 3.2, '#fde047'))
    HTML(svg, 'dPri', dots([[110, 128], [110, 150]], nn(m.s / 240), -.08 * s, 3, '#fde047'))
    A(svg, 'lampA', 'fill-opacity', (.25 + .7 * clamp(v.i1 / 80, 0, 1)).toFixed(2)); A(svg, 'lampB', 'fill-opacity', (.25 + .7 * clamp(v.i2 / 80, 0, 1)).toFixed(2))
    TX(svg, 'lbL1', 'L1 ' + num(m.il1, 0) + ' A'); TX(svg, 'lbL2', 'L2 ' + num(m.il2, 0) + ' A'); TX(svg, 'lbN', 'N ' + num(Math.abs(m.inn), 0) + ' A')
    TX(svg, 'lbPv', (v.vp >= 1000 ? String(v.vp / 1000) + ' kV' : v.vp + ' V')); TX(svg, 'lbRatio', num(v.vp, 0) + ' V : 240 V = ' + num(m.ratio, 1) + ' : 1'); TX(svg, 'lbRated', 'Rated line current ' + num(m.ifl, 0) + ' A')
    ;[].forEach.call(svg.querySelectorAll('.hotc'), function (e) { e.setAttribute('opacity', '0') })
  }

  PARTS.add({
    id: 'transformer-split-phase', group: G, name: 'Split-phase transformer (120/240 V center-tapped)',
    tag: 'One 240 V secondary with a center tap: the tap is the neutral, giving 120 V on each side and 240 V across both.',
    keywords: 'split phase center tap neutral 120/240 service pole transformer balance unbalanced neutral current loss of neutral dwelling',
    svg: tf2svg,
    parts: [
      { id: 'core', name: 'Core and flux path', what: 'A laminated steel core with the winding on separate limbs, often a shell-type or wound-core design on a utility pole.', does: 'Carries the alternating flux that links the primary and both halves of the secondary.', look: 'Inside a pole-mounted can, the core and coils are immersed in oil. You will not see it, only the tank and bushings.' },
      { id: 'primary', name: 'Primary winding (H1, H2)', what: 'One winding on the medium-voltage side, often 7200 V phase-to-neutral from a 12.47 kV system.', does: 'Takes the utility voltage in and sets the flux. Its current is small, the secondary current divided by the turns ratio.', look: 'On a pole unit the primary bushing at the top is H1; the other end is H2, usually grounded to the tank or neutral on a single-bushing unit.', calc: 'Ip = (total load VA) ÷ Vp' },
      { id: 'sec-upper', name: 'Secondary half A (X1 to X2)', what: 'The upper half of the low-voltage winding, 120 V.', does: 'Feeds line 1. Its current is the line 1 current. The two halves are wound in the same direction, so their voltages add across X1 and X3.', look: 'Often the two halves are wound together as one coil with a tap lead brought out.', calc: 'V(X1-X2) = Vs ÷ 2' },
      { id: 'sec-lower', name: 'Secondary half B (X2 to X3)', what: 'The lower 120 V half of the secondary.', does: 'Feeds line 2. The voltage at X3 is opposite in sign to X1 when measured from the tap, so L1 and L2 are 180 degrees apart, not 120 degrees as in a three-phase system.', look: 'This is single phase with a center tap. It is not two-phase.' },
      { id: 'x-term', name: 'X terminals (X1, X2, X3)', what: 'The three secondary terminals. X2 is the center tap.', does: 'X1 and X3 are the hot ends (240 V between them). X2 is the neutral, 120 V to each.', look: 'On a pole unit, X1 and X3 go to the two hot conductors of the triplex or service drop and X2 to the bare or white neutral.' },
      { id: 'lines', name: 'Hot conductors L1 and L2', what: 'The two ungrounded conductors, usually black and red.', does: 'Each carries the sum of its own 120 V load and any 240 V load. They are 240 V apart.', look: 'Voltage L1 to L2 reads 240; L1 to neutral reads 120; L2 to neutral reads 120.', calc: 'IL1 = I(120 V on L1) + I(240 V loads)' },
      { id: 'neutral', name: 'Neutral (grounded conductor from the center tap)', what: 'The conductor tied to X2, bonded to ground at the service, usually white or gray.', does: 'Carries only the difference between the two leg currents. If the legs are balanced, it carries nothing. 240 V loads never use it.', look: 'A loose or open neutral is dangerous. The 120 V loads in series across the 240 V split it by their resistance, so the lightly loaded side sees well over 120 V.', calc: 'IN = |IA − IB|' },
      { id: 'loads', name: 'Loads', what: 'A lamp-type 120 V load on each leg and a 240 V load across both.', does: '120 V loads connect line to neutral. 240 V loads, such as ranges, dryers, water heaters and air conditioners, connect line to line and add equal current to both lines and nothing to the neutral.', look: 'Spread 120 V circuits evenly across the two bus bars in a panel so the neutral current is small.' },
      { id: 'phasor', name: 'Voltage relationship', what: 'A phasor diagram of the two 120 V legs measured from the neutral.', does: 'They are exactly opposite (180 degrees), so they add to 240 V line to line. If they were 120 degrees apart, as in three-phase, the line-to-line voltage would be 208 V.', look: 'That is why 120/240 single phase and 208Y/120 three phase are different animals even though both give 120 V to neutral.' }
    ],
    controls: [
      { id: 'vp', label: 'Primary voltage', type: 'select', val: 7200, opts: [[2400, '2400 V'], [4160, '4160 V'], [7200, '7200 V'], [7620, '7620 V'], [14400, '14 400 V']] },
      { id: 'kva', label: 'Transformer rating', type: 'select', val: 25, opts: [[10, '10 kVA'], [15, '15 kVA'], [25, '25 kVA'], [37.5, '37.5 kVA'], [50, '50 kVA'], [75, '75 kVA'], [100, '100 kVA']] },
      { id: 'i1', label: 'Leg 1 to neutral load (120 V)', min: 0, max: 150, step: 1, val: 60, unit: 'A' },
      { id: 'i2', label: 'Leg 2 to neutral load (120 V)', min: 0, max: 150, step: 1, val: 40, unit: 'A' },
      { id: 'i240', label: '240 V load (line to line)', min: 0, max: 100, step: 1, val: 30, unit: 'A' }
    ],
    calc: function (v) {
      var m = M2(v), rows = [], notes = []
      rows.push(['Turns ratio (Vp ÷ 240)', num(m.ratio, 1) + ' : 1'])
      rows.push(['Voltage, L1 to L2', '240 V'])
      rows.push(['Voltage, each leg to neutral', '120 V'])
      rows.push(['Rated current per line (kVA × 1000 ÷ 240)', m.ifl, 'A'])
      rows.push(['Line 1 current', m.il1, 'A', m.il1 > m.ifl ? 'bad' : m.il1 > .9 * m.ifl ? 'warn' : 'good'])
      rows.push(['Line 2 current', m.il2, 'A', m.il2 > m.ifl ? 'bad' : m.il2 > .9 * m.ifl ? 'warn' : 'good'])
      rows.push(['Neutral current |I1 − I2|', Math.abs(m.inn), 'A', Math.abs(m.inn) > .5 * m.ifl ? 'warn' : 'good'])
      rows.push(['Imbalance between legs', num(m.imb, 0) + ' %', '', m.imb > 50 ? 'warn' : 'good'])
      rows.push(['Total load', m.s / 1000, 'kVA'])
      rows.push(['Loaded to', num(m.pct, 0) + ' % of rating', '', m.pct > 100 ? 'bad' : m.pct > 85 ? 'warn' : 'good'])
      rows.push(['Primary current (ideal)', m.ip, 'A'])
      rows.push(['If the neutral opens: leg 1 loads see', num(m.v1, 0) + ' V', '', m.v1 > 132 || m.v1 < 108 ? 'bad' : 'good'])
      rows.push(['If the neutral opens: leg 2 loads see', num(m.v2, 0) + ' V', '', m.v2 > 132 || m.v2 < 108 ? 'bad' : 'good'])
      if (m.mx > m.ifl) notes.push('One half of the secondary is carrying more than its rating even if total kVA is fine. Each half winding is rated for the full line current, so unbalance can overload one half first.')
      if (m.imb > 50 && m.mx > 0) notes.push('The legs are badly unbalanced. The transformer does not mind as long as each line stays under its rating, but the neutral is carrying the difference.')
      notes.push('With an open neutral the 240 V load still works, but the two 120 V sides become a voltage divider. The lighter load sees the higher voltage: V(leg 1) = 240 × I2 ÷ (I1 + I2).')
      return { rows: rows, notes: notes }
    },
    draw: drawTf2,
    formulas: [
      { name: 'Voltages from the center tap', eq: 'VL-L = 2 × VL-N     240 V = 2 × 120 V', why: 'The secondary is one winding; the tap sits halfway, so each half is half the voltage. The two hot ends are opposite in polarity relative to the tap.', ex: 'A 240 V secondary gives 120 V line to neutral on each side.' },
      { name: 'Rated line current', eq: 'I(line) = kVA × 1000 ÷ 240', why: 'Each half winding carries the rated current. A 25 kVA unit is 104 A on each line, not 52 A.', ex: '37.5 kVA ÷ 0.240 = 156 A per line.' },
      { name: 'Line and neutral currents', eq: 'IL1 = I1 + I240    IL2 = I2 + I240    IN = |I1 − I2|', vars: 'I1 and I2 are the 120 V load currents on each leg, I240 the 240 V load', why: 'A 240 V load draws the same current in both lines and none in the neutral. Only the unbalanced 120 V portion shows up on the neutral.', ex: 'I1 = 60, I2 = 40, I240 = 30: IL1 = 90 A, IL2 = 70 A, IN = 20 A.' },
      { name: 'Total kVA', eq: 'kVA = (120 × I1 + 120 × I2 + 240 × I240) ÷ 1000', why: 'Add the volt-amps of every load. Check also that no single line exceeds the rated line current.', ex: '(7200 + 4800 + 7200) ÷ 1000 = 19.2 kVA.' },
      { name: 'Open neutral', eq: 'V(leg 1) = 240 × I2 ÷ (I1 + I2)', why: 'With the neutral gone the two 120 V loads are in series across 240 V, so each gets a share proportional to its resistance. Smaller load, higher resistance, higher voltage. This kills electronics and lamps.', ex: 'Legs of 60 A and 20 A: the 20 A (lighter) side sees 240 × 60 ÷ 80 = 180 V.' },
      { name: 'Primary current', eq: 'Ip = kVA × 1000 ÷ Vp', why: 'Used to select the primary fuse or cutout. Divide by the turns ratio to move the secondary current to the primary.', ex: '25 kVA on 7200 V: 3.5 A.' }
    ],
    variations: [
      { name: 'Residential 120/240 V service', text: 'The utility pole or pad-mount unit gives 240 V center-tapped. The service drop carries two hot lines and a neutral. At the service equipment the neutral is bonded to ground once.', set: { i1: 40, i2: 40, i240: 40 } },
      { name: 'Balanced versus unbalanced', text: 'With equal 120 V loads on both legs the neutral carries almost nothing. Drop one leg and the neutral carries the full difference. Compare the neutral current row.', set: { i1: 100, i2: 0, i240: 0 } },
      { name: 'Open neutral', text: 'Set the legs unequal and read the open-neutral voltage rows. This is the textbook reason a loose neutral at a service or a meter base burns up TVs, power supplies and lamps on one leg while the other leg gets dim.', set: { i1: 100, i2: 25, i240: 0 } },
      { name: 'Three-wire versus four-wire single-phase', text: 'A 120/240 V three-wire single-phase service has a grounded neutral (the center tap) and two hots. Do not confuse it with 120/208 V, which is two legs of a three-phase wye system, 120 degrees apart. A 240 V single-phase load works on both, but a 120/240 V panel on a 120/208 V supply gives 208 V line to line.' },
      { name: 'Center-tapped delta (high-leg) is different', text: 'On a center-tapped delta the tap is on one winding of a three-phase delta bank. Line to neutral is 120 V on two phases, but the third phase (the high leg) reads about 208 V to neutral. That conductor must be marked orange (NEC 110.15).' },
      { name: 'Utility pole can versus pad-mount', text: 'Pole units are oil-filled cans with a single primary bushing, a tank ground, and three low-voltage bushings. Pad-mounts are lockable cabinets, also oil-filled, with a compartment for each side.' }
    ],
    field: [
      'Measure all three: L1 to L2 should read about 240 V, and each leg to neutral about 120 V. A big difference between the legs is the first sign of a neutral problem.',
      'Tell the customer to turn off large loads when the neutral is suspect. Lights that get brighter on one side and dimmer on the other is the classic open-neutral symptom.',
      'In the panel, put 120 V breakers on alternating bus bars so the loads share between legs, and put 240 V loads on two-pole breakers.',
      'Only the unbalanced current flows on the neutral. Electronic loads with third-harmonic content add on the neutral instead of cancelling, so the neutral can carry more than either leg.',
      'Check neutral terminations first when you are chasing flicker, tripped GFCIs or dead appliances on one leg. A hot-spot at a neutral lug or a failed connection at the meter base is common.',
      'Each half winding is rated for the full line current. When one leg is heavily loaded and the other nearly idle, the transformer can overheat that half while total kVA still looks fine.',
      'The utility owns the transformer. If you suspect the transformer itself or the service drop, call the utility. Do not work on the line side.'
    ],
    tour: [
      { title: 'What a split-phase transformer is', focus: ['core', 'primary', 'sec-upper', 'sec-lower'], zoom: false, explode: 0, text: 'This is the transformer feeding most homes and small shops in North America. It looks like an ordinary single-phase transformer, but the secondary winding has a connection brought out of its middle. That one extra lead is the neutral.' },
      { title: 'The primary side', focus: ['primary', 'core'], explode: 45, text: 'The primary is a single winding on the medium-voltage side. On a pole it might be seven thousand two hundred volts. The turns ratio, about thirty to one here, steps it down to two hundred forty volts across the whole secondary.' },
      { title: 'The center-tapped secondary', focus: ['sec-upper', 'sec-lower'], explode: 70, text: 'Think of the secondary as two equal coils in series. Each one makes one hundred twenty volts. Both are wound the same way on the same core, so they add across the two outer ends, giving two hundred forty volts.' },
      { title: 'Terminals and the neutral', focus: ['x-term', 'neutral'], explode: 40, text: 'X1 and X3 are the two outer ends, the hot conductors. X2 is the middle, the neutral. The neutral is bonded to ground at the service. From either hot conductor to the neutral you get one hundred twenty volts.' },
      { title: 'One hundred twenty versus two hundred forty', focus: ['lines', 'loads'], explode: 30, text: 'A lamp or outlet between a hot line and the neutral sees one hundred twenty volts. A range or dryer connected between the two hot lines sees two hundred forty volts and draws the same current in both lines. That current never touches the neutral.' },
      { title: 'Balance and neutral current', focus: ['neutral', 'loads'], explode: 0, text: 'The neutral carries only the difference between the two legs. If you move the leg one and leg two sliders to different values you can watch the neutral current grow. When the legs match, it drops to zero. Good panel layout splits the loads evenly.' },
      { title: 'Why two opposite phases add', focus: ['phasor'], explode: 0, text: 'The two hundred twenty volt legs are exactly one hundred eighty degrees apart, so they add straight to two hundred forty. This is different from three-phase, where the legs are one hundred twenty degrees apart and the line voltage is the square root of three times the phase voltage.' },
      { title: 'How it fails and what to look for', focus: ['neutral', 'loads', 'x-term'], explode: 0, text: 'A bad neutral is the big one. The two one hundred twenty volt loads end up in series across two hundred forty volts, and the lighter load sees too much voltage. Bright lights on one leg and dim ones on the other, or dead and fried electronics, point to the neutral.' }
    ],
    summary: ['A center-tapped secondary gives 240 V across both ends and 120 V from each end to the tap.', 'The tap is the neutral, bonded to ground at the service. The legs are 180 degrees apart.', 'Each half winding is rated for the full line current: I = kVA × 1000 ÷ 240.', 'Neutral current is the difference between the legs. 240 V loads add nothing to it.', 'A lost neutral shifts voltage between the legs: V = 240 × (other leg current) ÷ (sum of currents).'],
    quiz: [
      { q: 'A 120/240 V split-phase transformer measures how many volts between the two hot conductors?', opts: ['120 V', '208 V', '240 V', '277 V'], a: 2, why: 'The two hot legs are opposite in phase, so they add: 120 + 120 = 240 V.' },
      { q: 'Leg 1 carries a 70 A load at 120 V and leg 2 carries 50 A at 120 V. There is no 240 V load. What is the neutral current?', opts: ['120 A', '70 A', '20 A', '0 A'], a: 2, why: 'The neutral carries the difference: 70 − 50 = 20 A.' },
      { q: 'A 25 kVA 120/240 V transformer. What is the rated current on each hot line?', opts: ['52 A', '104 A', '208 A', '25 A'], a: 1, why: '25 000 ÷ 240 = 104 A.' },
      { q: 'A 240 V water heater draws 18 A. How much does it add to the neutral?', opts: ['18 A', '9 A', '36 A', 'Nothing'], a: 3, why: 'A line-to-line load draws the same current in both lines and none in the neutral.' },
      { q: 'The neutral opens. Leg 1 has 40 A and leg 2 has 10 A (120 V loads). What does the leg 2 load see?', opts: ['48 V', '120 V', '192 V', '240 V'], a: 2, why: 'V(leg 2) = 240 × I1 ÷ (I1 + I2) = 240 × 40 ÷ 50 = 192 V. The lighter load gets the higher voltage.' }
    ],
    assume: ['Resistive loads at unity power factor so currents add arithmetically; real loads add as phasors.', 'Nominal 120 and 240 V are used; no voltage drop or regulation is modeled.', 'Open-neutral voltages use constant-resistance loads and ignore the 240 V load, which sits across the full 240 V regardless.', 'A single-phase unit on one phase of a primary system is shown; a primary of the voltage you select is assumed available.'],
    refs: [
      { t: 'Split-phase electric power, general reference on center-tapped single-phase 120/240 V', u: 'https://en.wikipedia.org/wiki/Split-phase_electric_power' },
      { t: 'Open neutral on a 120/240 V service (voltage divides between the legs), Kirt’s Cogitations, RF Cafe', u: 'https://rfcafe.com/miscellany/factoids/open-neutral-120-240-volt-electrical-service-kirts-cogitations-366.htm' },
      { t: 'Single-phase power systems, All About Circuits textbook', u: 'https://www.allaboutcircuits.com/education/textbook-redirect/single-phase-power-systems' },
      { t: 'IEEE Std C57.12.20 and C57.12.00, overhead-type distribution transformers (single-phase 120/240 V connections and H/X terminal marking)' },
      { t: 'NFPA 70 (NEC) 2023, Article 250 grounding and bonding of the grounded conductor; Article 450 transformers; 110.15 high-leg marking' }
    ]
  })

  /* ===================== 3. Multi-winding control (dual-voltage) transformer ===================== */
  var TAPS = [-5, -2.5, 0, 2.5, 5]
  function M3(v) {
    var vw = v.vsup / (v.conn === 2 ? 2 : 1), rw = vw / 240, fl = rw / (1 + v.tap / 100)
    var x12 = 120 * fl, x34 = 24 * fl, out = v.sec === 1 ? 144 * fl : v.sec === 2 ? 96 * fl : x12, nom = v.sec === 1 ? 144 : v.sec === 2 ? 96 : 120
    var il = out > 1 ? v.va / out : 0, ir = 500 / nom, i0 = 0.03 * (500 / v.vsup) * fl * fl * (1 + Math.pow(Math.max(0, fl - 1) * 6, 2))
    var ip = Math.sqrt(Math.pow(v.vsup > 0 ? v.va / v.vsup : 0, 2) + i0 * i0)
    return { vw: vw, rw: rw, fl: fl, x12: x12, x34: x34, aid: 144 * fl, opp: 96 * fl, out: out, il: il, ir: ir, ip: ip, i0: i0 }
  }
  var D3 = M3({ vsup: 480, conn: 2, sec: 0, tap: 0, va: 250 })
  function br(id, d, col, show) { return '<path id="' + id + '" d="' + d + '" stroke="' + col + '" stroke-width="4.5" fill="none" stroke-linejoin="round" opacity="' + (show ? 1 : 0) + '"/>' }
  var tf3svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    '<g data-p="core">' + ironRect(210, 110, 36, 160, true) + ironRect(394, 110, 36, 160, true) + ironRect(210, 70, 220, 40, false) + ironRect(210, 270, 220, 40, false) + T(320, 96, 'Core', { a: 'middle', c: '#fff', b: 1, s: 14, h: IROND }) +
    T(320, 216, 'Core flux', { a: 'middle', b: 1 }) + '<rect x="274" y="224" width="92" height="14" rx="4" fill="#e2e8f0" stroke="#94a3b8"/><rect id="fluxBar" x="274" y="224" width="61" height="14" rx="4" fill="' + GRN + '"/><path d="M335 220V242" stroke="#0f172a" stroke-width="1.6"/>' + T(320, 256, '100 % of design', { a: 'middle', id: 'lbFl', s: 12 }) + '</g>' +
    '<g data-p="primary-a" data-ex="-30,-18"><path d="M188 128H112M188 174H112" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(188, 116, 80, 70, 8) + '<circle cx="198" cy="126" r="5" fill="#111827" stroke="#fff" stroke-width="1.5"/><rect x="208" y="140" width="50" height="22" rx="5" fill="#5a3314" opacity=".78"/>' + T(233, 156, '240 V', { a: 'middle', c: '#fff', b: 1 }) + '<rect id="hotA" x="188" y="116" width="80" height="70" rx="9" fill="#ef4444" opacity="0"/><g id="dPa"></g></g>' +
    '<g data-p="primary-b" data-ex="-30,18"><path d="M188 206H112M188 252H112" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(188, 194, 80, 70, 8) + '<circle cx="198" cy="204" r="5" fill="#111827" stroke="#fff" stroke-width="1.5"/><rect x="208" y="218" width="50" height="22" rx="5" fill="#5a3314" opacity=".78"/>' + T(233, 234, '240 V', { a: 'middle', c: '#fff', b: 1 }) + '<rect id="hotB" x="188" y="194" width="80" height="70" rx="9" fill="#ef4444" opacity="0"/><g id="dPb"></g></g>' +
    '<g data-p="secondary-a" data-ex="30,-18"><path d="M452 128H528M452 174H528" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(372, 116, 80, 70, 8) + '<circle cx="382" cy="126" r="5" fill="#111827" stroke="#fff" stroke-width="1.5"/><rect x="382" y="140" width="60" height="22" rx="5" fill="#5a3314" opacity=".78"/>' + T(412, 156, '120 V', { a: 'middle', c: '#fff', b: 1, id: 'lbX12' }) + '<g id="dSa"></g></g>' +
    '<g data-p="secondary-b" data-ex="30,18"><path d="M452 206H528M452 252H528" stroke="' + CU + '" stroke-width="5" fill="none"/>' + coilBody(372, 194, 80, 70, 3) + '<circle cx="382" cy="204" r="5" fill="#111827" stroke="#fff" stroke-width="1.5"/><rect x="382" y="218" width="60" height="22" rx="5" fill="#5a3314" opacity=".78"/>' + T(412, 234, '24 V', { a: 'middle', c: '#fff', b: 1, id: 'lbX34' }) + '<g id="dSb"></g></g>' +
    '<g data-p="taps" data-ex="0,16">' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M268 ' + (132 + i * 12) + 'H292" stroke="' + CU + '" stroke-width="3"/><rect id="tap' + i + '" x="292" y="' + (127 + i * 12) + '" width="12" height="10" rx="2" fill="' + (i === 2 ? AMB : '#cbd5e1') + '" stroke="#475569"/>' + T(308, 136 + i * 12, (TAPS[i] > 0 ? '+' : '') + TAPS[i] + '%', { s: 12 }) }).join('') + T(272, 123, 'Primary taps', { b: 1, s: 12 }) + '</g>' +
    '<g data-p="h-block" data-ex="-14,0">' + pad(60, 117, 52, 22, 'H1', 1) + pad(60, 163, 52, 22, 'H2') + pad(60, 195, 52, 22, 'H3') + pad(60, 241, 52, 22, 'H4') +
    br('brS', 'M60 174H44V206H60', GRN, 1) + br('brA', 'M60 128H44V206H60', AMB, 0) + br('brB', 'M60 174H30V252H60', '#7c3aed', 0) +
    '<path id="sw1" d="M4 128H60" stroke="#111827" stroke-width="3" fill="none"/><path id="sw2" d="M4 252H60" stroke="#111827" stroke-width="3" fill="none"/>' + T(36, 108, 'Supply 480 V', { b: 1, id: 'lbSup', c: BL }) + T(86, 292, 'Each winding sees', { a: 'middle', s: 12 }) + T(86, 308, '240 V', { a: 'middle', b: 1, s: 14, id: 'lbVw' }) + T(86, 326, 'Jumper H2 to H3', { a: 'middle', s: 12, id: 'lbJmp' }) + '</g>' +
    '<g data-p="x-block" data-ex="14,0">' + pad(528, 117, 52, 22, 'X1', 1) + pad(528, 163, 52, 22, 'X2') + pad(528, 195, 52, 22, 'X3') + pad(528, 241, 52, 22, 'X4') +
    br('brXa', 'M580 174H596V206H580', GRN, 0) + br('brXo', 'M580 174H612V252H580', '#7c3aed', 0) + T(554, 292, 'X1 to X2', { a: 'middle', s: 12, id: 'lbO1' }) + T(554, 309, 'X3 to X4', { a: 'middle', s: 12, id: 'lbO2' }) + T(554, 326, '', { a: 'middle', s: 12, b: 1, id: 'lbO3' }) + '</g></svg>'

  function drawTf3(svg, v, res, t) {
    var m = M3(v), s = Math.sin(t * 3.4), ser = v.conn === 2
    A(svg, 'brS', 'opacity', ser ? 1 : 0); A(svg, 'brA', 'opacity', ser ? 0 : 1); A(svg, 'brB', 'opacity', ser ? 0 : 1)
    A(svg, 'sw1', 'd', ser ? 'M4 128H60' : 'M4 150H44'); A(svg, 'sw2', 'd', ser ? 'M4 252H60' : 'M4 214H30')
    A(svg, 'brXa', 'opacity', v.sec === 1 ? 1 : 0); A(svg, 'brXo', 'opacity', v.sec === 2 ? 1 : 0)
    TX(svg, 'lbSup', 'Supply ' + v.vsup + ' V'); TX(svg, 'lbVw', num(m.vw, 0) + ' V'); TX(svg, 'lbJmp', ser ? 'H2 to H3 jumper' : 'H1+H3, H2+H4')
    TX(svg, 'lbX12', num(m.x12, 0) + ' V'); TX(svg, 'lbX34', nz(m.x34, 1) + ' V'); TX(svg, 'lbO1', 'X1 to X2: ' + num(m.x12, 0) + ' V'); TX(svg, 'lbO2', 'X3 to X4: ' + nz(m.x34, 1) + ' V')
    TX(svg, 'lbO3', v.sec === 1 ? 'X1 to X4: ' + num(m.aid, 0) + ' V' : v.sec === 2 ? 'X1 to X3: ' + num(m.opp, 0) + ' V' : '')
    TX(svg, 'lbFl', num(m.fl * 100, 0) + ' % of design')
    var bar = Q(svg, 'fluxBar'); if (bar) { bar.setAttribute('width', clamp(m.fl / 1.5 * 92, 2, 92).toFixed(1)); bar.setAttribute('fill', m.fl > 1.2 ? RD : m.fl > 1.06 ? AMB : m.fl < .88 ? '#64748b' : GRN) }
    TAPS.forEach(function (tv, i) { A(svg, 'tap' + i, 'fill', tv === v.tap ? AMB : '#cbd5e1') })
    var hot = m.fl > 1.05 ? clamp(.15 + (m.fl - 1.05) * 1.5, 0, .75) : 0
    ;[].forEach.call(svg.querySelectorAll('.hotc'), function (e) { e.setAttribute('opacity', hot.toFixed(2)) }); A(svg, 'hotA', 'opacity', (hot * .8).toFixed(2)); A(svg, 'hotB', 'opacity', (hot * .8).toFixed(2))
    var np = clamp(Math.round(1.5 + 5 * m.ip / 2.2), 2, 8), ns = m.il > .02 ? clamp(Math.round(1.5 + 5 * m.il / m.ir), 2, 8) : 0
    HTML(svg, 'dPa', dots([[198, 150], [198, 170]], np, -.08 * s, 3, '#fde047')); HTML(svg, 'dPb', dots([[198, 226], [198, 246]], np, -.08 * s, 3, '#fde047'))
    HTML(svg, 'dSa', v.sec === 0 ? dots([[382, 180], [382, 122]], ns, .08 * s, 3, '#fde047') : dots([[382, 180], [382, 122]], ns, .08 * s, 3, '#fde047')); HTML(svg, 'dSb', v.sec === 0 ? '' : dots([[382, 258], [382, 200]], ns, .08 * s, 3, '#fde047'))
  }

  PARTS.add({
    id: 'transformer-control', group: G, name: 'Control (dual-voltage, multi-winding) transformer',
    tag: 'Two primary windings you jumper in parallel for 240 V or in series for 480 V, plus separate low-voltage secondaries for control power.',
    keywords: 'control transformer dual voltage 240x480 H1 H2 H3 H4 X1 X2 X3 X4 series parallel taps 120 24 jumper multi winding buck boost',
    svg: tf3svg,
    parts: [
      { id: 'core', name: 'Core', what: 'A small laminated EI or shell core that all four windings share.', does: 'Carries the common flux. Flux depends only on the voltage across each primary winding divided by its turns. The gauge shows flux as a percent of design.', look: 'A control transformer is potted or open frame with a metal mounting plate. A dual-voltage unit has the core sized for 240 V on each primary winding.', calc: 'Flux ∝ V per winding ÷ turns' },
      { id: 'primary-a', name: 'Primary winding A (H1 to H2)', what: 'The first of two identical primary windings, each rated 240 V.', does: 'Takes its share of the supply. In parallel, both windings see the full supply; in series they split it evenly. Either way each winding must see only 240 V.', look: 'Identical turns and wire. The dot shows the start of the winding.', calc: 'V(winding) = supply ÷ 2 (series), supply (parallel)' },
      { id: 'primary-b', name: 'Primary winding B (H3 to H4)', what: 'The second identical 240 V primary winding.', does: 'Parallel (H1 to H3 and H2 to H4) gives a 240 V primary. Series (H2 to H3) gives a 480 V primary. The two windings are wound the same way, so the ends must be tied in the right order or their flux cancels.', look: 'Wrong order in parallel shorts the pair through each other and trips the fuse at once.' },
      { id: 'secondary-a', name: 'Secondary winding (X1 to X2)', what: 'The main control-power winding, here 120 V.', does: 'Feeds contactor coils, pilot lights and relays at 120 V. The output tracks the supply and the tap setting.', look: 'On many control transformers X2 is fused or grounded. Follow the nameplate and the control schematic.' },
      { id: 'secondary-b', name: 'Secondary winding (X3 to X4)', what: 'A second, independent winding, here 24 V.', does: 'Supplies a separate low-voltage circuit. If the manufacturer permits, it can also be put in series with the 120 V winding, either aiding (adds) or opposing (subtracts), to make another voltage.', look: 'Always follow the manufacturer wiring diagram: series connections require the insulation to suit the combined voltage.' },
      { id: 'taps', name: 'Primary taps', what: 'Extra leads brought out of the primary at ±2.5 and ±5 percent of the turns.', does: 'Let you trim the secondary when the supply is higher or lower than nominal. Use the plus tap when the supply runs high (more primary turns), the minus tap when it runs low.', look: 'Dry-type power transformers in the field commonly have a tap bar or links you set with the unit de-energized.', calc: 'Vs = Vs(rated) ÷ (1 + tap%)' },
      { id: 'h-block', name: 'H terminal block and jumpers', what: 'The four primary terminals H1 to H4 and the links that join them.', does: 'The jumper pattern selects the supply voltage. Parallel: H1 to H3 and H2 to H4, supply on those pairs. Series: H2 to H3, supply on H1 and H4.', look: 'Check the nameplate diagram. Mis-wiring the jumper for the supply voltage is a very common field error.', calc: '240 V parallel, 480 V series' },
      { id: 'x-block', name: 'X terminal block', what: 'The four secondary terminals X1 to X4 and any links.', does: 'Outputs for the 120 V and 24 V windings. A link between windings creates a series output: X2 to X3 aiding, X2 to X4 opposing.', look: 'The output voltages shown on the diagram are only as steady as the supply: low supply voltage makes low control voltage.' }
    ],
    controls: [
      { id: 'vsup', label: 'Supply voltage', type: 'select', val: 480, opts: [[240, '240 V supply'], [480, '480 V supply']] },
      { id: 'conn', label: 'Primary connection', type: 'select', val: 2, opts: [[1, 'Parallel (H1+H3, H2+H4)'], [2, 'Series (H2 to H3)']] },
      { id: 'sec', label: 'Secondary connection', type: 'select', val: 0, opts: [[0, 'Separate: 120 V and 24 V'], [1, 'Series aiding (X2 to X3)'], [2, 'Series opposing (X2 to X4)']] },
      { id: 'tap', label: 'Primary tap', type: 'select', val: 0, opts: [[-5, '−5 %'], [-2.5, '−2.5 %'], [0, 'Nominal'], [2.5, '+2.5 %'], [5, '+5 %']] },
      { id: 'va', label: 'Load on the selected output', min: 0, max: 750, step: 10, val: 250, unit: 'VA' }
    ],
    calc: function (v) {
      var m = M3(v), rows = [], notes = [], ser = v.conn === 2
      var cls = Math.abs(m.rw - 1) > .15 ? 'bad' : Math.abs(m.rw - 1) > .05 ? 'warn' : 'good'
      rows.push(['Primary jumpers needed for this supply', v.vsup === 480 ? 'Series: H2 to H3, supply on H1 and H4' : 'Parallel: H1+H3 and H2+H4'])
      rows.push(['Primary wired as', ser ? 'Series (480 V)' : 'Parallel (240 V)', '', v.vsup === (ser ? 480 : 240) ? 'good' : 'bad'])
      rows.push(['Voltage across each primary winding', m.vw, 'V', cls])
      rows.push(['Core flux versus design', num(m.fl * 100, 0) + ' %', '', m.fl > 1.15 ? 'bad' : m.fl > 1.05 ? 'warn' : m.fl < .88 ? 'warn' : 'good'])
      rows.push(['X1 to X2', m.x12, 'V'])
      rows.push(['X3 to X4', m.x34, 'V'])
      if (v.sec === 1) rows.push(['X1 to X4 (series aiding)', m.aid, 'V'])
      if (v.sec === 2) rows.push(['X1 to X3 (series opposing)', m.opp, 'V'])
      rows.push(['Load current on selected output', m.il, 'A', m.il > m.ir ? 'bad' : m.il > .9 * m.ir ? 'warn' : 'good'])
      rows.push(['Rating of that output (500 VA)', m.ir, 'A'])
      rows.push(['Primary current (load plus magnetizing)', m.ip, 'A'])
      if (m.rw > 1.15) notes.push('Each primary winding is seeing about ' + num(m.vw, 0) + ' V instead of 240 V. The flux is far above design, the core saturates, the magnetizing current is large, and the unit will overheat and open its fuse or fail. This is exactly what happens when a 240 V parallel connection is put on 480 V.')
      else if (m.rw < .88) notes.push('Each primary winding sees well below its rating, so the secondary is low. At 50 percent, contactor coils and relays may chatter or drop out. This is the result of wiring a 480 V series unit onto 240 V.')
      else notes.push('The jumpers match the supply. Each primary winding sees about 240 V and the secondary voltages are near nameplate.')
      if (m.il > m.ir) notes.push('The output is loaded above its VA rating. Control transformers also need to cover the inrush of coils: sealed-in VA is much less than the pull-in VA.')
      if (v.sec !== 0) notes.push('Series connection of two secondary windings is only allowed if the nameplate or manufacturer says so; it removes the separation between the two circuits.')
      return { rows: rows, notes: notes }
    },
    draw: drawTf3,
    formulas: [
      { name: 'Dual-voltage primary', eq: 'Series: Vsupply = V1 + V2 = 2 × 240 = 480 V    Parallel: Vsupply = V1 = V2 = 240 V', why: 'Two identical windings each need 240 V. In series they share the supply, in parallel they each see all of it. Current is half at 480 V and double at 240 V for the same load.', ex: '500 VA: 2.08 A at 240 V, 1.04 A at 480 V.' },
      { name: 'Flux and volts per turn', eq: 'Φ ∝ V(winding) ÷ N(winding)', why: 'A winding on the wrong connection sees too much or too little voltage, so flux is too high (overheat, saturation) or too low (low output).', ex: '480 V across a 240 V winding doubles the flux.' },
      { name: 'Secondary voltage with taps', eq: 'Vs = Vs(rated) × (V actual ÷ V rated) ÷ (1 + tap%)', vars: 'tap% positive means more primary turns', why: 'A +5 percent tap uses 5 percent more turns so a supply that is 5 percent high still gives rated output.', ex: '504 V on the 480 V connection with the +5% tap: 120 × (504 ÷ 480) ÷ 1.05 = 120 V.' },
      { name: 'Series aiding and opposing', eq: 'Aiding: V = V1 + V2    Opposing: V = V1 − V2', why: 'Windings in series add if you connect the dotted end of one to the undotted end of the other, subtract if you connect like ends. This is the idea behind buck-boost wiring.', ex: '120 V and 24 V windings: 144 V aiding or 96 V opposing.' },
      { name: 'Current and VA rating', eq: 'I = VA ÷ V     VA(primary) ≈ VA(secondary)', why: 'The transformer is rated in VA. The same VA gives different currents on each side.', ex: '500 VA at 120 V is 4.17 A on the secondary; at 480 V primary it is 1.04 A.' },
      { name: 'Voltage regulation, inrush and VA choice', eq: 'Size by VA of the sealed-in load, then check inrush voltage dip', why: 'Contactor and starter coils draw several times their holding VA when they pull in. A control transformer that is too small makes the coil pull in at low voltage and chatter.', ex: 'Check the manufacturer’s inrush VA table for coils.' }
    ],
    variations: [
      { name: '480 V series connection', text: 'Supply on H1 and H4, jumper H2 to H3. Each winding gets 240 V. Default state.', set: { vsup: 480, conn: 2 } },
      { name: '240 V parallel connection', text: 'Tie H1 to H3 and H2 to H4, supply across the two pairs. Each winding gets the full 240 V.', set: { vsup: 240, conn: 1 } },
      { name: 'Wired for the wrong voltage: 480 V on parallel', text: 'The most damaging mistake. Each winding sees 480 V, twice its rating, and the flux doubles. Try it and read the status rows.', set: { vsup: 480, conn: 1 } },
      { name: 'Wired for the wrong voltage: 240 V on series', text: 'Safe for the transformer but each winding gets only 120 V, so the secondary is half of nominal and control devices do not work.', set: { vsup: 240, conn: 2 } },
      { name: 'Taps for a high supply', text: 'Use the plus tap on a supply that is higher than nominal. De-energize first. Change the tap in Explore and watch the output change.', set: { tap: 5 } },
      { name: 'Series aiding secondary', text: 'Link X2 to X3 and take the output across X1 and X4: 144 V from windings of 120 V and 24 V. Only where the manufacturer allows it.', set: { sec: 1 } },
      { name: 'Series opposing (buck)', text: 'Link X2 to X4 and take the output across X1 and X3: 96 V from the same windings. The same trick, used with a small low-voltage winding, is how buck-boost transformers trim line voltage.', set: { sec: 2 } },
      { name: 'Single-secondary control transformers', text: 'Many units have one 120 V secondary with optional taps. The same primary jumper rules apply. The terminal block is marked X1 and X2, and X2 is the fused or grounded leg by convention.' }
    ],
    field: [
      'Read the wiring diagram on the nameplate or the cover. It shows the jumpers for each primary voltage; the jumper positions are not always obvious from the drawing.',
      'Before energizing, measure the supply voltage and confirm the connection you made matches it. 480 V on a 240 V parallel connection is a very common way to burn up a control transformer.',
      'If the secondary reads low and the supply is normal, check the primary jumper for series versus parallel and the tap position.',
      'Control transformers are VA-rated. Add up the sealed-in VA of all coils and the pilot lights, then check the inrush of the largest contactor.',
      'Fuse both the primary and the secondary as the nameplate calls for. Control transformers are commonly protected by NEC 450.3(B) rules for primary and secondary protection or by the rules in Article 430 for control circuits; check which applies to your installation.',
      'On a secondary where X2 is to be the grounded conductor, make sure it is bonded in only one place. A second bond creates ground loops and nuisance trips.',
      'A unit that hums loudly and runs hot with nothing connected is saturated or has a shorted turn. Remove the load and measure no-load current.',
      'Mark the connection you used on the transformer or the schematic after you jumper it, so the next tech knows.'
    ],
    tour: [
      { title: 'Why control transformers have four and four terminals', focus: ['core', 'h-block', 'x-block'], zoom: false, explode: 0, text: 'A control transformer reduces line voltage to a safe, steady voltage for relays, contactor coils and pilot lights. Many are made dual-voltage so one part number fits both 240 and 480 volt panels. To do that the primary is built as two identical windings and the secondary as one or two windings, each brought out to its own terminals.' },
      { title: 'Two identical primary windings', focus: ['primary-a', 'primary-b'], explode: 70, text: 'Each primary winding is rated 240 volts. The terminals are H1 and H2 for the first winding and H3 and H4 for the second. Each winding must see no more than 240 volts, however you connect them.' },
      { title: 'Series for 480 volts', focus: ['h-block', 'primary-a', 'primary-b'], explode: 30, text: 'For 480 volts, jumper H2 to H3 and bring the supply to H1 and H4. The two windings are in series and each takes half of the supply, 240 volts apiece. Flux in the core stays at its design value.' },
      { title: 'Parallel for 240 volts', focus: ['h-block'], explode: 0, text: 'Use the Explore tab to switch to 240 volts and parallel. Tie H1 to H3 and H2 to H4, and put the supply across the pairs. Now each winding gets the full 240 volts. The windings are in parallel so the primary current is twice as high for the same load.' },
      { title: 'Taps', focus: ['taps', 'primary-a'], explode: 40, text: 'Taps let you adjust for a supply that is a few percent off. Using more primary turns, the plus tap, lowers the secondary voltage slightly. This is the dry-type way of correcting supply voltage, and it is done with the transformer de-energized.' },
      { title: 'The secondary windings', focus: ['secondary-a', 'secondary-b', 'x-block'], explode: 60, text: 'The X1 to X2 winding is one hundred twenty volts and X3 to X4 is twenty-four volts. They are separate windings, so each makes its own circuit. Where the manufacturer allows it, the windings can be put in series, adding or subtracting their voltages.' },
      { title: 'What happens if the wiring is wrong', focus: ['core', 'h-block'], explode: 0, text: 'Wire the primary in parallel and apply 480 volts and each winding gets twice its rated voltage. The flux doubles, the core saturates, the current jumps and the unit overheats. Wire it in series on 240 volts and the output is half, so coils and relays do not pick up.' },
      { title: 'Spotting and sizing it in the field', focus: ['h-block', 'x-block', 'core'], zoom: false, explode: 0, text: 'Check the nameplate for the primary and secondary voltages and the VA rating. Add up the coil and pilot light loads, and allow for inrush. Confirm the jumper pattern matches the supply before you energize anything.' }
    ],
    summary: ['Two 240 V primary windings: series (H2 to H3) for 480 V, parallel (H1 to H3 and H2 to H4) for 240 V.', 'Each winding must see no more than 240 V or the core saturates.', 'Taps trim the output; the plus tap is for a supply that runs high.', 'Secondary windings are independent; they can be put in series aiding or opposing only if permitted.', 'Control transformers are rated in VA; allow for coil inrush.'],
    quiz: [
      { q: 'For a 480 V supply on a 240x480 control transformer, how are H1 to H4 connected?', opts: ['H1 to H3 and H2 to H4', 'H2 to H3, supply on H1 and H4', 'H1 to H4, supply on H2 and H3', 'No jumpers'], a: 1, why: 'Series: the windings share the supply and each sees 240 V.' },
      { q: 'A 240x480 transformer is wired for 240 V (parallel) and connected to 480 V. What do the primary windings see?', opts: ['120 V', '240 V', '480 V each, twice rated', '960 V'], a: 2, why: 'Both windings are in parallel across 480 V, so each sees twice its rating.' },
      { q: 'The same unit is wired in series and connected to 240 V. What happens to the secondary?', opts: ['Doubles', 'Stays the same', 'Falls to half', 'Goes to zero'], a: 2, why: 'Each winding gets only 120 V, half of rating, so the secondary is half.' },
      { q: 'A 500 VA control transformer, 120 V secondary. Rated secondary current?', opts: ['2.08 A', '4.17 A', '6.25 A', '0.5 A'], a: 1, why: '500 ÷ 120 = 4.17 A.' },
      { q: '120 V and 24 V windings connected in series aiding give:', opts: ['96 V', '120 V', '144 V', '24 V'], a: 2, why: 'Aiding adds: 120 + 24 = 144 V.' }
    ],
    assume: ['Two identical 240 V primaries, a 120 V winding and an independent 24 V winding; real control transformers vary, so always follow the nameplate diagram.', 'The multi-winding secondary connections are shown as a teaching example; some manufacturers do not permit series connection.', 'Loaded regulation is not modeled; secondary voltages track the supply and tap setting. 500 VA rating is assumed for current checks.', 'Magnetizing current model is illustrative.'],
    refs: [
      { t: 'Exploring transformers with dual voltage ratings, EEPower', u: 'https://eepower.com/technical-articles/exploring-transformers-with-dual-voltage-ratings/' },
      { t: 'Control transformers: operation, selection and sizing considerations, EEPower', u: 'https://eepower.com/technical-articles/control-transformers-operation-selection-and-sizing-considerations/' },
      { t: 'Transformer overcurrent protection under 1000 V (NEC 450.3(B) summary), EC&M', u: 'https://www.ecmweb.com/national-electrical-code/article/20900665/nec-guidelines-for-transformer-and-transformer-feeder-protection' },
      { t: 'NFPA 70 (NEC) 2023 Article 450; ANSI/IEEE terminal marking H (high voltage) and X (low voltage)' }
    ]
  })

  /* ===================== 4. Autotransformer (variac and motor starter) ===================== */
  var CX = 170, CY = 200
  function polar(r, a) { var q = a * Math.PI / 180; return [CX + r * Math.cos(q), CY + r * Math.sin(q)] }
  function arcD(r, a0, a1) { var p0 = polar(r, a0), p1 = polar(r, a1); return 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) }
  function tickD(r0, r1) { var d = '', a; for (a = 110; a <= 430.01; a += 5) { var p = polar(r0, a), q = polar(r1, a); d += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) } return d }
  function M4(v) {
    var x = v.tap / 100, up = v.mode === 1, vout = up ? v.vin / x : v.vin * x, iout = v.load, sl = vout * iout, iin = v.vin > 0 ? sl / v.vin : 0
    var vh = Math.max(v.vin, vout), vl = Math.min(v.vin, vout), frac = vh > 0 ? 1 - vl / vh : 0
    var iser = up ? iout : iin, icom = Math.abs(up ? iin - iout : iout - iin)
    return { x: x, up: up, vout: vout, iout: iout, iin: iin, sl: sl, frac: frac, st: sl * frac, sc: sl * (1 - frac), iser: iser, icom: icom, vser: Math.abs(vout - v.vin), vcom: vl }
  }
  var bumps = 'M450 70'; for (var bi = 0; bi < 8; bi++) bumps += 'a14 14 0 0 1 0 28'
  var tf4svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    '<g data-p="core"><circle cx="170" cy="200" r="90" fill="none" stroke="' + IRON + '" stroke-width="56"/><circle cx="170" cy="200" r="118" fill="none" stroke="' + IROND + '" stroke-width="1.6"/><circle cx="170" cy="200" r="62" fill="none" stroke="' + IROND + '" stroke-width="1.6"/>' + T(8, 98, 'Iron core', { b: 1 }) + '<path d="M60 102L98 130" stroke="#475569" stroke-width="1.5"/><circle id="hotRing" cx="170" cy="200" r="90" fill="none" stroke="#ef4444" stroke-width="56" opacity="0"/></g>' +
    '<g data-p="winding" data-ex="-26,-18"><path d="' + tickD(59, 121) + '" stroke="' + CUD + '" stroke-width="6.4" stroke-linecap="round" fill="none"/><path d="' + tickD(60, 120) + '" stroke="' + CU + '" stroke-width="4.4" stroke-linecap="round" fill="none"/>' + T(36, 308, 'Winding', { b: 1 }) + '<path d="M72 302L112 290" stroke="#475569" stroke-width="1.5"/><path id="arcIn" d="' + arcD(130, 110, 430) + '" stroke="' + BL + '" stroke-width="5" fill="none" opacity=".85"/><path id="arcOut" d="' + arcD(138, 110, 270) + '" stroke="' + RD + '" stroke-width="5" fill="none" opacity=".85"/></g>' +
    '<g data-p="brush" data-ex="46,-52"><g id="brushRot" transform="rotate(270 170 200)"><rect x="170" y="194" width="74" height="12" fill="#cbd5e1" stroke="#64748b"/><rect x="236" y="186" width="46" height="28" rx="4" fill="#1f2937" stroke="#0f172a"/><path d="M282 192V208" stroke="#94a3b8" stroke-width="2"/></g></g>' +
    '<g data-p="knob" data-ex="0,-120"><circle cx="170" cy="200" r="27" fill="#1e293b" stroke="#0f172a" stroke-width="2"/><g id="knobRot" transform="rotate(270 170 200)"><path d="M170 200H193" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/></g>' + T(170, 242, 'Knob', { a: 'middle', c: '#fff', b: 1, h: '#334155' }) + '</g>' +
    '<g data-p="terms" data-ex="0,18"><path d="M170 200V340" stroke="#111827" stroke-width="2.6" stroke-dasharray="1 0" fill="none"/><path d="M139 285L96 340M201 285L244 340" stroke="' + CU + '" stroke-width="4" fill="none"/>' + pad(66, 340, 60, 24, 'COM') + pad(140, 340, 60, 24, 'TAP') + pad(214, 340, 60, 24, 'END') + T(96, 382, 'common', { a: 'middle', s: 12 }) + T(170, 382, '120 V out', { a: 'middle', b: 1, c: RD, id: 'lbVo' }) + T(244, 382, '240 V in', { a: 'middle', b: 1, c: BL, id: 'lbVi' }) + '</g>' +
    '<g data-p="schem" data-ex="0,0"><path d="' + bumps + '" stroke="' + CU + '" stroke-width="4" fill="none"/><path d="M428 80V284M434 80V284" stroke="#64748b" stroke-width="3"/>' + T(431, 318, 'iron core', { a: 'middle', s: 12 }) +
    '<circle cx="360" cy="182" r="22" fill="#fff" stroke="#334155" stroke-width="2"/><path d="M349 182Q354.5 172 360 182T371 182" stroke="#334155" stroke-width="2" fill="none"/>' + T(360, 224, 'Source', { a: 'middle', s: 12 }) + T(360, 238, '240 V', { a: 'middle', b: 1, c: BL, s: 12, id: 'lbSv' }) +
    '<path d="M360 160V150M360 204V294H450" stroke="#111827" stroke-width="2.4" fill="none"/><path id="wIn" d="M360 150V70H450" stroke="#111827" stroke-width="2.4" fill="none"/><path id="wOut" d="M450 182H500V150H570" stroke="' + RD + '" stroke-width="2.4" fill="none"/><path d="M570 204V294H450" stroke="#111827" stroke-width="2.4" fill="none"/>' +
    '<circle id="tapDot" cx="450" cy="182" r="5" fill="' + AMB + '" stroke="#78350f"/><g id="dA"></g><g id="dB"></g><g id="dC"></g><g id="dD"></g>' +
    T(468, 62, 'Top: full winding', { s: 12 }) + T(468, 302, 'Bottom: common (N)', { s: 12 }) + '</g>' +
    '<g data-p="load" data-ex="20,0"><circle cx="570" cy="178" r="26" fill="#f1f5f9" stroke="#334155" stroke-width="2.4"/>' + T(570, 185, 'M', { a: 'middle', b: 1, s: 20 }) + T(570, 226, 'Load', { a: 'middle', s: 12 }) + '</g>' +
    '<g>' + T(340, 330, 'Input current', { s: 12 }) + T(340, 346, 'Series section (top to tap)', { s: 12 }) + T(340, 362, 'Common section (tap to bottom)', { s: 12 }) + T(340, 378, 'Isolation: none', { s: 12, b: 1, c: RD }) + T(600, 330, '', { s: 12, a: 'end', b: 1, id: 'lbA' }) + T(600, 346, '', { s: 12, a: 'end', b: 1, id: 'lbB' }) + T(600, 362, '', { s: 12, a: 'end', b: 1, id: 'lbC' }) + '</g></svg>'

  function drawTf4(svg, v, res, t) {
    var m = M4(v), s = Math.sin(t * 3.4), a = 110 + m.x * 320, up = m.up
    A(svg, 'brushRot', 'transform', 'rotate(' + a.toFixed(1) + ' 170 200)'); A(svg, 'knobRot', 'transform', 'rotate(' + a.toFixed(1) + ' 170 200)')
    A(svg, 'arcIn', 'd', arcD(130, 110, up ? a : 430)); A(svg, 'arcOut', 'd', arcD(138, 110, up ? 430 : a))
    var yt = 294 - m.x * 224, yin = up ? yt : 70, yout = up ? 70 : yt
    A(svg, 'wIn', 'd', 'M360 150V' + yin.toFixed(1) + 'H450'); A(svg, 'wOut', 'd', 'M450 ' + yout.toFixed(1) + 'H500V150H570'); A(svg, 'tapDot', 'cy', yt.toFixed(1))
    var sc = Math.max(1, m.iout, m.iin), n = function (i) { return i < .2 ? 0 : clamp(Math.round(1 + 6 * i / sc), 1, 8) }, am = .035
    HTML(svg, 'dA', dots([[360, 150], [360, yin], [450, yin]], n(m.iin), am * s, 3, '#fde047'))
    HTML(svg, 'dB', dots([[450, 70], [450, yt]], n(m.iser), am * s, 3, '#fde047'))
    HTML(svg, 'dC', dots([[450, 294], [450, yt]], n(m.icom), am * s, 3, '#fbbf24'))
    HTML(svg, 'dD', dots([[450, yout], [500, yout], [500, 150], [570, 150]], n(m.iout), am * s, 3, '#fde047'))
    TX(svg, 'lbVo', nz(up ? v.vin : m.vout, 0) + ' V ' + (up ? 'in' : 'out')); TX(svg, 'lbVi', nz(up ? m.vout : v.vin, 0) + ' V ' + (up ? 'out' : 'in')); TX(svg, 'lbSv', nz(v.vin, 0) + ' V')
    TX(svg, 'lbA', nz(m.iin, 1) + ' A'); TX(svg, 'lbB', nz(m.iser, 1) + ' A'); TX(svg, 'lbC', nz(m.icom, 1) + ' A')
    A(svg, 'hotRing', 'opacity', clamp(m.iser / 120, 0, .35).toFixed(2))
  }

  PARTS.add({
    id: 'autotransformer', group: G, name: 'Autotransformer (variac and motor starter)',
    tag: 'One winding with a tap: part of the winding is shared by input and output, so it is smaller and more efficient than a two-winding unit, but it gives no isolation.',
    keywords: 'autotransformer variac variable transformer tap motor starter reduced voltage autotransformer starting 50 65 80 percent no isolation common winding series winding',
    svg: tf4svg,
    parts: [
      { id: 'core', name: 'Toroidal core', what: 'A ring of laminated steel or tape-wound silicon steel. A ring has no air gap, so the flux stays inside it.', does: 'Carries the alternating flux that makes every turn of the single winding generate the same volts per turn.', look: 'Variacs are wound on toroids. Fixed autotransformers and motor starters use stacked laminations like other power transformers.', calc: 'Volts per turn = V ÷ N, same for the whole winding' },
      { id: 'winding', name: 'Single winding', what: 'One continuous coil of enamel-insulated copper wire wrapped around the ring, with the insulation scraped off the outer surface to expose a bare track.', does: 'Is both primary and secondary. Voltage along the winding is proportional to the number of turns, so any tap gives a proportional voltage.', look: 'The bare copper track is where the brush rides. On a fixed unit, the tap is a lead soldered to one turn.', calc: 'V(tap) = V(whole winding) × turns up to the tap ÷ total turns' },
      { id: 'brush', name: 'Carbon brush (wiper)', what: 'A carbon block on a spring arm that slides along the bare winding.', does: 'Makes the movable tap. Carbon is used because it conducts, slides smoothly, and is not harmed by arcing as the brush moves from one turn to the next.', look: 'A worn or dirty brush causes flicker and arcing at the track. It is a maintenance item.' },
      { id: 'knob', name: 'Control knob and shaft', what: 'The hand wheel that turns the brush arm around the ring.', does: 'Sets the tap position, so it sets the output voltage by turning one knob. The scale is printed in percent of input voltage or in volts.', look: 'Many variacs can boost to about 117 percent of the input, but at a lower current rating. Read the nameplate for the current limit at the top of the scale.' },
      { id: 'terms', name: 'Terminals: COM, TAP, END', what: 'Three connections: the common end of the winding, the brush tap, and the far end.', does: 'Step-down use: the source goes across COM and END, and the load across COM and TAP. Step-up use: the source goes across COM and TAP and the load across COM and END.', look: 'There is a direct electrical connection between input and output. No terminals are isolated.', calc: 'Vout = Vin × x (step-down)' },
      { id: 'schem', name: 'Schematic and currents', what: 'The same circuit drawn as a symbol: one winding, a tap, and the load.', does: 'The series section carries the input current, the common section carries only the difference between the output and input currents. That is why the common section can use thinner wire.', look: 'The core lines sit on the left of the coil in this symbol. When you see one coil and a tap, it is an autotransformer.', calc: 'Icommon = Iout − Iin (step-down)' },
      { id: 'load', name: 'Load (motor)', what: 'What the output drives: a motor, a lamp, a test load.', does: 'A motor starter uses fixed taps, typically 50, 65 or 80 percent, to start a large motor at reduced voltage and then bypasses the autotransformer for the run condition.', look: 'Reduced-voltage starting cuts line current and mechanical shock but also torque: at 65 percent voltage, torque is about 42 percent.', calc: 'Torque ∝ V²' }
    ],
    controls: [
      { id: 'vin', label: 'Input voltage', min: 0, max: 600, step: 10, val: 240, unit: 'V' },
      { id: 'mode', label: 'Connection', type: 'select', val: 0, opts: [[0, 'Step-down (source across full winding)'], [1, 'Step-up (source across the tap)']] },
      { id: 'tap', label: 'Tap position along the winding', min: 30, max: 100, step: 1, val: 50, unit: '%' },
      { id: 'load', label: 'Load current at the output', min: 0, max: 100, step: 1, val: 20, unit: 'A' }
    ],
    calc: function (v) {
      var m = M4(v), rows = [], notes = []
      rows.push(['Tap fraction x', num(m.x, 2)])
      rows.push(['Output voltage', m.vout, 'V'])
      rows.push(['Ratio Vin : Vout', num(v.vin, 0) + ' : ' + num(m.vout, 0)])
      rows.push(['Output current (set by load)', m.iout, 'A'])
      rows.push(['Input current', m.iin, 'A'])
      rows.push(['Load VA', m.sl / 1000, 'kVA'])
      rows.push(['Magnetically transformed VA', m.st / 1000, 'kVA'])
      rows.push(['Conducted straight through', m.sc / 1000, 'kVA'])
      rows.push(['Series section: volts × amps', num(m.vser, 0) + ' V × ' + num(m.iser, 1) + ' A'])
      rows.push(['Common section: volts × amps', num(m.vcom, 0) + ' V × ' + num(m.icom, 1) + ' A'])
      rows.push(['Size versus two-winding unit', m.st > 0 ? num(m.st / Math.max(m.sl, 1) * 100, 0) + ' % of the VA' : 'about 0 % (ratio near 1:1)', '', m.frac < .6 ? 'good' : ''])
      rows.push(['Isolation between input and output', 'None', '', 'bad'])
      if (!m.up) rows.push(['As a motor starter tap: voltage, torque, line current', num(m.x * 100, 0) + ' %, ' + num(m.x * m.x * 100, 0) + ' %, ' + num(m.x * m.x * 100, 0) + ' % of full-voltage start'])
      notes.push('When the ratio is close to 1:1 almost all of the power passes straight through the shared winding, so the transformer carries very little magnetically. The efficiency is higher and the size smaller than an isolating transformer.')
      notes.push('There is no isolation. The output is connected to the input conductively, so a ground fault or a high voltage on the source side is present on the output. An open common winding can put full input voltage on the load.')
      if (m.vout > v.vin * 1.001) notes.push('Step-up: the output is higher than the input. The brush is on the input side.')
      return { rows: rows, notes: notes }
    },
    draw: drawTf4,
    formulas: [
      { name: 'Ratio of a tapped winding', eq: 'Vout ÷ Vin = N(tap section) ÷ N(whole winding)', why: 'Every turn on the core makes the same voltage, so voltage is proportional to the turns you span.', ex: 'Tap at 50 percent of the turns on 480 V in gives 240 V out.' },
      { name: 'Current relationships (step-down)', eq: 'Iin = Iout × Vout ÷ Vin    I(common) = Iout − Iin', why: 'Power in equals power out (ideal). The shared section carries only the difference.', ex: '480 V in, 240 V out, 40 A load: Iin = 20 A, common section = 20 A.' },
      { name: 'Transformed power', eq: 'S(transformed) = S(load) × (1 − Vlow ÷ Vhigh)', why: 'Only this part of the power goes through the magnetic circuit; the rest is conducted. The smaller this fraction, the smaller and cheaper the core and winding.', ex: '240 V from 480 V: half the power is transformed. 460 V from 480 V: only 4 percent.' },
      { name: 'Size advantage', eq: 'Autotransformer kVA ÷ Equivalent two-winding kVA = 1 − Vlow ÷ Vhigh', why: 'This is why autotransformers are used where the ratio is small (480 to 440 V, 230 to 208 V) and why they are not worth it for large ratios where you also want isolation.', ex: '208 V from 240 V: 13 percent.' },
      { name: 'Reduced-voltage motor starting', eq: 'Motor current = x × LRC    Line current = x² × LRC    Starting torque = x² × full-voltage torque', vars: 'x is the tap fraction, LRC is locked-rotor current', why: 'The motor sees less voltage so draws proportionally less current. The line carries the autotransformer ratio on top, so line current falls as the square. Torque falls as the square too.', ex: '65 percent tap: motor current 65 percent, line current 42 percent, torque 42 percent of full voltage.' },
      { name: 'Voltage and current in each section', eq: 'Series section: V = |Vin − Vout|, I = the current of the higher-voltage side    Common section: V = lower voltage, I = |Iout − Iin|', why: 'Use this to size the winding wire. The common section carries a small current when the ratio is near 1:1, so the wire there can be thin.', ex: '480 V in, 240 V out, 40 A: series section 240 V at 20 A, common section 240 V at 20 A.' }
    ],
    variations: [
      { name: 'Variac (variable autotransformer)', text: 'A toroidal winding with a carbon brush on a knob. Output can be set continuously from zero to the input voltage (and often to about 117 percent of input). Used for testing, lamp dimming, bench supplies and heater control.', set: { vin: 120, tap: 100, load: 5, mode: 0 } },
      { name: 'Motor-starting autotransformer (reduced voltage)', text: 'A fixed set of taps at 50, 65 and 80 percent. The motor starts on the chosen tap, then contactors take the transformer out and put the motor across the line. Line current at start is lower than other reduced-voltage methods for the same torque.', set: { vin: 480, tap: 65, load: 40, mode: 0 } },
      { name: 'Step-up use', text: 'Connect the source across the tap and take the output across the whole winding. Same math, but the output is higher than the input.', set: { mode: 1, tap: 65, vin: 208, load: 20 } },
      { name: 'Boost and buck of a few percent', text: 'Small ratios, such as 208 to 240 V, give a huge saving in size, which is why a small buck-boost transformer connected as an autotransformer can correct line voltage for much larger loads than its own nameplate.', set: { vin: 208, tap: 87, load: 30 } },
      { name: 'Three-phase autotransformers', text: 'Wye-connected autotransformers are used in power transmission to tie two high-voltage systems together. A delta-connected set is possible but less common. A zig-zag autotransformer is used as a grounding transformer.' },
      { name: 'Why not use one everywhere?', text: 'Because it does not isolate. If the neutral or the common winding opens, the load can see the full source voltage. Code and safety standards restrict where non-isolating transformers can be used; for example, an autotransformer cannot establish a separately derived system.' }
    ],
    field: [
      'Never power a variac-fed device that needs isolation from the line. An autotransformer connects the output hot to the input line directly, so touching it is as dangerous as touching the line.',
      'A variac with the wiper at zero is not de-energized: the whole winding is still across the line.',
      'Check the neutral first: the common terminal should be the grounded conductor on the source. Reversing hot and neutral on a plug-in variac can put the output “common” at line potential.',
      'Starter autotransformers carry heavy current for only a few seconds. They are rated for intermittent duty, so repeated starts overheat them.',
      'Burnt smell and a darkened brush track are signs of overloaded or worn variacs. Brush contact area limits current: do not run a variac above its rated current at any setting.',
      'Because of the shared winding, grounding rules for autotransformers differ from isolation transformers. Check the NEC and the equipment instructions before using one to create a new grounded conductor.',
      'Fault current on an autotransformer is typically high, because the impedance is low. Check the available fault current at the output before choosing breakers.'
    ],
    tour: [
      { title: 'What an autotransformer is', focus: ['core', 'winding'], zoom: false, explode: 0, text: 'An ordinary transformer has two separate coils. An autotransformer has just one coil, and the output is taken from a tap partway along it. Because the input and output share part of the same winding, there is a direct electrical connection between them.' },
      { title: 'The core and the winding', focus: ['core', 'winding'], explode: 80, text: 'This is a variable autotransformer, often called by a brand name, the variac. A ring-shaped iron core is wrapped with one long coil of copper wire. The outside surface of the coil is cleaned so a moving contact can touch the bare copper of each turn.' },
      { title: 'The brush and the knob', focus: ['brush', 'knob'], explode: 50, text: 'A carbon brush rides on the bare copper. Turning the knob swings the brush around the ring. The farther it goes, the more turns it spans and the higher the output voltage. Output can be set smoothly from zero up to the full input voltage.' },
      { title: 'Which terminals are which', focus: ['terms'], explode: 40, text: 'Connect the source across the common and the far end of the winding. Take the output between common and the tap. Common is shared by input and output. In the schematic, the red line is the output tap and the blue arc is the part of the winding that makes the input.' },
      { title: 'Shared winding, shared current', focus: ['schem', 'load'], explode: 0, text: 'In the schematic, the top section carries the input current. The bottom section, shared with the output, carries only the difference between the output and input currents. That is why less copper is needed. Slide the tap position in Explore and watch the current labels change.' },
      { title: 'Why it is more efficient', focus: ['schem'], explode: 0, text: 'In a two-winding transformer, all the power goes through the magnetic field. Here only part of it does. The rest goes straight through the copper. When the ratio is close to one, almost nothing is transformed magnetically, so the core, copper and losses are all small.' },
      { title: 'The price: no isolation', focus: ['terms', 'schem'], explode: 0, text: 'The output is connected to the input. If the source has a hot-to-ground voltage, so does the output. If the shared section of winding opens, the load can see the full source voltage. Never use an autotransformer where isolation or a separately derived system is needed.' },
      { title: 'Motor starting', focus: ['load', 'schem'], explode: 0, text: 'Large motors use autotransformers for reduced-voltage starts. With a sixty-five percent tap, the motor current is sixty-five percent and the line current is about forty-two percent of a full-voltage start, but so is the torque. After the motor comes up to speed, contactors take the autotransformer out of the circuit.' }
    ],
    summary: ['One winding with a tap: V out ÷ V in = turns spanned ÷ total turns.', 'Only the fraction 1 − Vlow ÷ Vhigh of the power is transformed magnetically; the rest conducts, so size and losses fall.', 'There is no isolation between input and output.', 'A variac is a toroidal autotransformer with a sliding brush.', 'Reduced-voltage starter: motor current = x, line current and torque = x², where x is the tap fraction.'],
    quiz: [
      { q: 'An autotransformer is fed 480 V and the tap is at 50 percent of the turns. What is the output?', opts: ['120 V', '240 V', '480 V', '960 V'], a: 1, why: '480 × 0.5 = 240 V.' },
      { q: 'In the same arrangement, the load draws 40 A at 240 V. What is the input current?', opts: ['20 A', '40 A', '80 A', '10 A'], a: 0, why: '240 × 40 = 9600 VA; 9600 ÷ 480 = 20 A.' },
      { q: 'Which statement about autotransformers is true?', opts: ['They isolate the output', 'They are smaller than two-winding units for small ratios', 'They only step up', 'They do not need a core'], a: 1, why: 'They share a winding, so they need less copper and iron, most of all when the ratio is close to 1.' },
      { q: 'A motor starter autotransformer is on the 65 percent tap. Approximately what fraction of full-voltage starting torque does the motor produce?', opts: ['65 %', '42 %', '81 %', '100 %'], a: 1, why: 'Torque goes with voltage squared: 0.65² = 0.42.' },
      { q: 'What is a major disadvantage of an autotransformer?', opts: ['Poor efficiency', 'No electrical isolation', 'Only works on DC', 'Needs a neutral'], a: 1, why: 'Input and output share part of the same winding, so they are electrically connected.' }
    ],
    assume: ['Ideal autotransformer: no losses, no leakage reactance, unity power factor loads, in-phase currents.', 'The toroidal variac is used for the picture. A fixed autotransformer works the same way with a lead instead of a brush.', 'Starter figures ignore magnetizing current and motor power factor changes during acceleration.', 'Tap fraction is the fraction of the winding turns spanned by the lower-voltage side.'],
    refs: [
            { t: 'Reduced-voltage autotransformer starter performance misunderstood, EC&M (tap, motor current and line current figures)', u: 'https://www.ecmweb.com/content/article/20892322/reduced-voltage-autotransformer-starter-performance-misunderstood' },
      { t: 'NEMA ICS and manufacturer application notes on reduced-voltage autotransformer starters (50, 65, 80 percent taps)' },
      { t: 'NFPA 70 (NEC) 2023 Section 450.4 (autotransformers, 1000 V and less) and 430 Part VII (motor controllers)' }
    ]
  })

  /* ===================== 5. Three-phase transformer ===================== */
  var CONN_NAME = ['Delta-wye', 'Wye-wye', 'Delta-delta', 'Wye-delta', 'Open delta (V-V)', 'Delta, center-tapped (high-leg)']
  var PRI_SHAPE = ['D', 'Y', 'D', 'Y', 'V', 'D'], SEC_SHAPE = ['Y', 'Y', 'D', 'D', 'V', 'T']
  var PHC = [RD, '#111827', BL]
  function M5(v) {
    var c = v.conn, pw = PRI_SHAPE[c] === 'Y', sw = SEC_SHAPE[c] === 'Y'
    var vpw = pw ? v.vll / SQ3 : v.vll, vsw = vpw / v.a, vl2 = sw ? SQ3 * vsw : vsw
    var cap = c === 4 ? v.kva * 0.577 : v.kva, S = cap * v.load / 100, P = S * v.pf / 100
    var il2 = S * 1000 / (SQ3 * vl2), il1 = S * 1000 / (SQ3 * v.vll), v1 = c === 4
    var isw = sw || v1 ? il2 : il2 / SQ3, ipw = pw || v1 ? il1 : il1 / SQ3
    var flS = cap * 1000 / (SQ3 * vl2)
    return { pw: pw, sw: sw, vpw: vpw, vsw: vsw, vl2: vl2, ln: sw ? vsw : (c === 5 ? vl2 / 2 : 0), hi: c === 5 ? vl2 * SQ3 / 2 : 0, cap: cap, S: S, P: P, il2: il2, il1: il1, isw: isw, ipw: ipw, shift: (c === 0 || c === 3) ? 30 : 0, isc: flS / 0.05, fls: flS, flp: cap * 1000 / (SQ3 * v.vll) }
  }
  function wdg(x1, y1, x2, y2, dashed) { return '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="' + (dashed ? '#94a3b8' : CU) + '" stroke-width="' + (dashed ? 3 : 7) + '"' + (dashed ? ' stroke-dasharray="4 4"' : '') + ' stroke-linecap="round"/>' }
  function shape(kind, cx, cy, lab) { // kind D delta, Y wye, V open delta, T center-tapped delta; lab = [top, left, right, neutral]
    var Tp = [cx, cy - 46], L = [cx - 50, cy + 36], R = [cx + 50, cy + 36], h = '', st = '<path d="M' + Tp[0] + ' ' + Tp[1] + 'V' + (cy - 62) + 'M' + L[0] + ' ' + L[1] + 'L' + (L[0] - 12) + ' ' + (L[1] + 14) + 'M' + R[0] + ' ' + R[1] + 'L' + (R[0] + 12) + ' ' + (R[1] + 14) + '" stroke="#111827" stroke-width="2.4" fill="none"/>'
    if (kind === 'Y') {
      var Lw = [cx - 44, cy + 30], Rw = [cx + 44, cy + 30], O = [cx, cy + 4]
      h = wdg(O[0], O[1], Tp[0], Tp[1]) + wdg(O[0], O[1], Lw[0], Lw[1]) + wdg(O[0], O[1], Rw[0], Rw[1]) + '<circle cx="' + O[0] + '" cy="' + O[1] + '" r="4.5" fill="#111827"/>'
      st = '<path d="M' + Tp[0] + ' ' + Tp[1] + 'V' + (cy - 62) + 'M' + Lw[0] + ' ' + Lw[1] + 'L' + (Lw[0] - 12) + ' ' + (Lw[1] + 14) + 'M' + Rw[0] + ' ' + Rw[1] + 'L' + (Rw[0] + 12) + ' ' + (Rw[1] + 14) + '" stroke="#111827" stroke-width="2.4" fill="none"/>'
      if (lab[3]) st += '<path d="M' + O[0] + ' ' + O[1] + 'V' + (cy + 52) + '" stroke="#16a34a" stroke-width="2.6"/>' + T(cx, cy + 66, lab[3], { a: 'middle', b: 1, c: '#15803d' })
      return h + st + T(cx, cy - 66, lab[0], { a: 'middle', b: 1 }) + T(Lw[0] - 14, Lw[1] + 26, lab[1], { a: 'end', b: 1 }) + T(Rw[0] + 14, Rw[1] + 26, lab[2], { a: 'start', b: 1 })
    }
    h = wdg(Tp[0], Tp[1], L[0], L[1]) + wdg(Tp[0], Tp[1], R[0], R[1]) + wdg(L[0], L[1], R[0], R[1], kind === 'V')
    if (kind === 'T') h += '<circle cx="' + cx + '" cy="' + (cy + 36) + '" r="4.5" fill="#111827"/><path d="M' + cx + ' ' + (cy + 36) + 'V' + (cy + 52) + '" stroke="#16a34a" stroke-width="2.6"/>' + T(cx, cy + 66, 'X0', { a: 'middle', b: 1, c: '#15803d' }) + T(cx, cy - 80, 'high leg (orange)', { a: 'middle', s: 12, c: '#c2410c' })
    return h + st + T(cx, cy - 66, lab[0], { a: 'middle', b: 1 }) + T(L[0] - 14, L[1] + 26, lab[1], { a: 'end', b: 1 }) + T(R[0] + 14, R[1] + 26, lab[2], { a: 'start', b: 1 })
  }
  function connP(c) { return shape(PRI_SHAPE[c], 385, 132, ['H1', 'H2', 'H3', '']) }
  function connS(c) { return shape(SEC_SHAPE[c], 545, 132, ['X1', 'X2', 'X3', SEC_SHAPE[c] === 'Y' ? 'X0' : '']) }
  function phasors(cx, cy, ang, shift, ghost) {
    var h = '', i; for (i = 0; i < 3; i++) { var p = ang - i * 2 * Math.PI / 3 - shift * Math.PI / 180, x = cx + 33 * Math.cos(p), y = cy - 33 * Math.sin(p); h += '<path d="M' + cx + ' ' + cy + 'L' + x.toFixed(1) + ' ' + y.toFixed(1) + '" stroke="' + PHC[i] + '" stroke-width="3"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="' + PHC[i] + '"/>' + T((cx + 44 * Math.cos(p)).toFixed(1), (cy - 44 * Math.sin(p) + 4).toFixed(1), 'ABC'.charAt(i), { a: 'middle', b: 1, c: PHC[i] }) }
    if (ghost) { var g = ang; h = '<path d="M' + cx + ' ' + cy + 'L' + (cx + 33 * Math.cos(g)).toFixed(1) + ' ' + (cy - 33 * Math.sin(g)).toFixed(1) + '" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 3"/>' + h }
    return h
  }
  function leg3(x, y, w, h) { return ironRect(x, y, w, h, true) }
  var D5 = M5({ conn: 0, vll: 480, a: 4, kva: 75, load: 70, pf: 90 })
  var tf5svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    '<g data-p="legs">' + leg3(65, 90, 30, 180) + leg3(165, 90, 30, 180) + leg3(265, 90, 30, 180) + T(80, 282, 'Leg', { a: 'middle', b: 1, c: '#fff', h: IROND }) + '</g>' +
    '<g data-p="yoke-top" data-ex="0,-30">' + ironRect(65, 60, 230, 30, false) + T(180, 84, 'Yoke', { a: 'middle', b: 1, c: '#fff', h: IROND }) + '<g id="fxT"></g></g>' +
    '<g data-p="yoke-bot" data-ex="0,30">' + ironRect(65, 270, 230, 30, false) + T(180, 294, 'Yoke', { a: 'middle', b: 1, c: '#fff', h: IROND }) + '<g id="fxB"></g></g>' +
    '<g data-p="primary" data-ex="0,-12">' + [80, 180, 280].map(function (x, i) { return coilBody(x - 30, 98, 60, 78, 8) + '<rect x="' + (x - 24) + '" y="125" width="48" height="24" rx="5" fill="#5a3314" opacity=".8"/>' + T(x, 142, 'H' + (i + 1) + ' ' + 'ABC'.charAt(i), { a: 'middle', c: '#fff', b: 1 }) }).join('') + '</g>' +
    '<g data-p="secondary" data-ex="0,12">' + [80, 180, 280].map(function (x, i) { return coilBody(x - 30, 182, 60, 78, 5) + '<rect x="' + (x - 24) + '" y="209" width="48" height="24" rx="5" fill="#5a3314" opacity=".8"/>' + T(x, 226, 'X' + (i + 1) + ' ' + 'abc'.charAt(i), { a: 'middle', c: '#fff', b: 1 }) }).join('') + '</g>' +
    '<g data-p="conn" data-ex="10,0">' + T(385, 28, 'Primary: delta', { a: 'middle', b: 1, id: 'lbPri' }) + T(545, 28, 'Secondary: wye', { a: 'middle', b: 1, id: 'lbSec' }) + '<g id="connP">' + connP(0) + '</g><g id="connS">' + connS(0) + '</g>' +
    T(385, 218, 'Line ' + nz(D5.vpw * (D5.pw ? SQ3 : 1), 0) + ' V', { a: 'middle', s: 12, id: 'lbP1' }) + T(385, 233, 'Winding 480 V', { a: 'middle', s: 12, id: 'lbP2' }) + T(545, 218, 'Line ' + nz(D5.vl2, 0) + ' V', { a: 'middle', s: 12, id: 'lbS1' }) + T(545, 233, 'Winding ' + nz(D5.vsw, 0) + ' V', { a: 'middle', s: 12, id: 'lbS2' }) + '</g>' +
    '<g data-p="phasors">' + T(385, 252, 'Primary phasors', { a: 'middle', b: 1, s: 12 }) + T(545, 252, 'Secondary phasors', { a: 'middle', b: 1, s: 12 }) +
    '<circle cx="385" cy="294" r="33" fill="#fff" stroke="#cbd5e1"/><circle cx="545" cy="294" r="33" fill="#fff" stroke="#cbd5e1"/><g id="phP">' + phasors(385, 294, 1.2, 0) + '</g><g id="phS">' + phasors(545, 294, 1.2, 30, 1) + '</g>' + T(465, 291, 'lag', { a: 'middle', s: 12, c: '#475569' }) + T(465, 306, '30°', { a: 'middle', s: 12, b: 1, c: '#475569', id: 'lbShift' }) + '</g>' +
    '<g><rect x="12" y="338" width="310" height="56" rx="6" fill="#fff" stroke="#cbd5e1"/><path d="M12 366H322" stroke="#e2e8f0"/><path id="i3a" d="' + wave(18, 316, 366, 20, 2, 0, Math.sin) + '" stroke="' + PHC[0] + '" stroke-width="2" fill="none"/><path id="i3b" d="' + wave(18, 316, 366, 20, 2, 2.0944, Math.sin) + '" stroke="' + PHC[1] + '" stroke-width="2" fill="none"/><path id="i3c" d="' + wave(18, 316, 366, 20, 2, -2.0944, Math.sin) + '" stroke="' + PHC[2] + '" stroke-width="2" fill="none"/>' + T(18, 333, 'Three phase currents, 120° apart', { s: 12, b: 1 }) + '</g>' +
    T(340, 362, 'Line voltage = √3 × phase voltage (wye)', { s: 12 }) + T(340, 377, 'Line current = √3 × phase current (delta)', { s: 12 }) + T(340, 392, 'kVA = √3 × V(line) × I(line) ÷ 1000', { s: 12, b: 1 }) +
    '</svg>'

  function drawTf5(svg, v, res, t) {
    var m = M5(v), c = v.conn, th = t * 1.7
    if (svg.__c !== c) { svg.__c = c; HTML(svg, 'connP', connP(c)); HTML(svg, 'connS', connS(c)); TX(svg, 'lbPri', 'Primary: ' + (PRI_SHAPE[c] === 'Y' ? 'wye' : PRI_SHAPE[c] === 'V' ? 'open delta' : 'delta')); TX(svg, 'lbSec', 'Secondary: ' + (SEC_SHAPE[c] === 'Y' ? 'wye' : SEC_SHAPE[c] === 'V' ? 'open delta' : SEC_SHAPE[c] === 'T' ? 'delta, center-tapped' : 'delta')) }
    HTML(svg, 'phP', phasors(385, 294, th, 0)); HTML(svg, 'phS', phasors(545, 294, th, m.shift, 1)); TX(svg, 'lbShift', m.shift + '°')
    TX(svg, 'lbP1', 'Line ' + nz(v.vll, 0) + ' V'); TX(svg, 'lbP2', 'Winding ' + nz(m.vpw, 0) + ' V'); TX(svg, 'lbS1', 'Line ' + nz(m.vl2, 0) + ' V'); TX(svg, 'lbS2', 'Winding ' + nz(m.vsw, 0) + ' V')
    A(svg, 'i3a', 'd', wave(18, 316, 366, 20, 2, -th, Math.sin)); A(svg, 'i3b', 'd', wave(18, 316, 366, 20, 2, -th - 2.0944, Math.sin)); A(svg, 'i3c', 'd', wave(18, 316, 366, 20, 2, -th + 2.0944, Math.sin))
    var pA = Math.sin(th), pB = Math.sin(th - 2.0944), pC = Math.sin(th + 2.0944), k, hT = '', hB = ''
    function seg(x0, f, y, sgn) { var o = ''; for (k = 0; k < 6; k++) o += '<circle cx="' + (x0 + 10 + k * 16 + sgn * 6 * f).toFixed(1) + '" cy="' + y + '" r="3.2" fill="#60a5fa" stroke="#1e3a8a" stroke-width=".8" opacity="' + clamp(.3 + .7 * Math.abs(f), .2, 1).toFixed(2) + '"/>'; return o }
    hT = seg(80, pA, 71, 1) + seg(180, -pC, 71, 1); hB = seg(80, -pA, 285, 1) + seg(180, pC, 285, 1)
    HTML(svg, 'fxT', hT); HTML(svg, 'fxB', hB)
    var hot = clamp((v.load - 100) / 40, 0, .5);[].forEach.call(svg.querySelectorAll('.hotc'), function (e) { e.setAttribute('opacity', hot.toFixed(2)) })
  }

  PARTS.add({
    id: 'transformer-three-phase', group: G, name: 'Three-phase transformer (delta-wye and other connections)',
    tag: 'Three windings on each side on a three-leg core; how you connect them, delta or wye, sets the voltages, the currents and the 30 degree phase shift.',
    keywords: 'three phase transformer delta wye 480 208Y/120 480Y/277 line phase voltage current root 3 phase shift 30 degrees open delta high leg grounding neutral kVA',
    svg: tf5svg,
    parts: [
      { id: 'legs', name: 'Core legs (limbs)', what: 'Three vertical steel limbs, one for each phase. Each carries its own primary and secondary coil.', does: 'In a balanced three-phase load the three fluxes are 120 degrees apart and add to zero at every instant, so no return leg is needed. Each leg’s flux is the return path for the other two.', look: 'Most dry-type three-phase transformers have a three-leg core. Five-leg cores (shell-form) are used when a zero-sequence path is needed.', calc: 'ΦA + ΦB + ΦC = 0' },
      { id: 'yoke-top', name: 'Yoke (top)', what: 'The horizontal part joining the tops of the three legs.', does: 'Carries each leg’s flux across to the others and closes the magnetic circuit.', look: 'The clamped frame around it is bonded to ground. Mitered corners are visible on larger units.' },
      { id: 'yoke-bot', name: 'Yoke (bottom)', what: 'The yoke across the bottom of the legs.', does: 'The same function at the bottom.', look: 'Oil-filled units lower it into the tank bottom; dry-types sit on rubber isolation pads to reduce hum.' },
      { id: 'primary', name: 'Primary (high-voltage) windings', what: 'Three coils, H1 H2 H3, one on each leg. Whether they are connected in delta or wye decides the voltage across each one.', does: 'In delta, the winding voltage equals the line voltage. In wye, each winding sees the line voltage divided by √3.', look: 'The terminal board or bushings are marked H1, H2, H3. A fourth H0 bushing exists on a grounded-wye primary.', calc: 'Vwinding = Vline (delta), Vline ÷ √3 (wye)' },
      { id: 'secondary', name: 'Secondary (low-voltage) windings', what: 'Three coils X1 X2 X3 on the same legs, with X0 as the neutral when connected in wye.', does: 'The winding voltage is the primary winding voltage divided by the turns ratio. The connection then sets the line voltage: ×√3 in wye, ×1 in delta.', look: 'A wye secondary has a neutral terminal X0, from which 120 V or 277 V single-phase loads are served.', calc: 'Vline = √3 × Vphase (wye)' },
      { id: 'conn', name: 'Connection diagram', what: 'The same six windings redrawn as a delta triangle or a wye star, with the terminal markings.', does: 'Lines are the terminals; phases are the windings. In a wye the line current equals the phase current but the line voltage is √3 times the phase voltage. In a delta it is the other way around.', look: 'Use the connection selector in Explore to switch between delta-wye, wye-wye, delta-delta, wye-delta, open delta and the center-tapped delta.', calc: 'Delta: IL = √3 × IΦ. Wye: VL = √3 × VΦ' },
      { id: 'phasors', name: 'Rotating phasors', what: 'The three voltages drawn as arrows that rotate once per cycle, 120 degrees apart.', does: 'Show the sequence A, B, C and the phase displacement between the primary and secondary. In delta-wye, the low side lags the high side by 30 degrees.', look: 'The phase shift matters when you parallel transformers or feed from different sources: a delta-wye and a wye-wye cannot be paralleled.' }
    ],
    controls: [
      { id: 'conn', label: 'Connection (primary to secondary)', type: 'select', val: 0, opts: CONN_NAME.map(function (n, i) { return [i, n] }) },
      { id: 'vll', label: 'Primary line-to-line voltage', type: 'select', val: 480, opts: [[208, '208 V'], [240, '240 V'], [480, '480 V'], [600, '600 V'], [2400, '2400 V'], [4160, '4160 V'], [12470, '12 470 V']] },
      { id: 'a', label: 'Winding ratio (primary winding : secondary winding)', min: 0.5, max: 40, step: 0.01, val: 4, unit: ': 1' },
      { id: 'kva', label: 'Bank rating', type: 'select', val: 75, opts: [[15, '15 kVA'], [30, '30 kVA'], [45, '45 kVA'], [75, '75 kVA'], [112.5, '112.5 kVA'], [150, '150 kVA'], [225, '225 kVA'], [300, '300 kVA'], [500, '500 kVA'], [750, '750 kVA'], [1000, '1000 kVA']] },
      { id: 'load', label: 'Load (percent of capacity)', min: 0, max: 125, step: 1, val: 70, unit: '%' },
      { id: 'pf', label: 'Load power factor', min: 50, max: 100, step: 1, val: 90, unit: '%' }
    ],
    calc: function (v) {
      var m = M5(v), c = v.conn, rows = [], notes = []
      rows.push(['Connection', CONN_NAME[c]])
      rows.push(['Primary line voltage', v.vll, 'V'])
      rows.push(['Primary winding voltage', m.vpw, 'V'])
      rows.push(['Secondary winding voltage', m.vsw, 'V'])
      rows.push(['Secondary line-to-line voltage', m.vl2, 'V'])
      rows.push(['Secondary line-to-neutral', c === 5 ? nz(m.ln, 0) + ' V on two phases, ' + nz(m.hi, 0) + ' V on the high leg' : m.sw ? nz(m.ln, 1) + ' V' : 'no neutral'])
      rows.push(['Capacity of the bank', m.cap, 'kVA'])
      rows.push(['Load', m.S, 'kVA', v.load > 100 ? 'bad' : v.load > 85 ? 'warn' : 'good'])
      rows.push(['Real power', m.P, 'kW'])
      rows.push(['Secondary line current', m.il2, 'A'])
      rows.push(['Secondary winding (phase) current', m.isw, 'A'])
      rows.push(['Primary line current', m.il1, 'A'])
      rows.push(['Primary winding (phase) current', m.ipw, 'A'])
      rows.push(['Phase shift, secondary versus primary', m.shift ? '30° lag (ANSI delta-wye)' : '0°'])
      rows.push(['Full-load secondary amps (kVA × 1000 ÷ √3 ÷ V)', m.fls, 'A'])
      rows.push(['Available fault current, 5 % impedance, infinite source', m.isc, 'A'])
      if (c === 4) notes.push('Open delta uses only two transformers. Each carries the full line current, so the bank delivers only about 57.7 percent of the capacity of three, not two thirds. It is used as an emergency or growth arrangement.')
      if (c === 5) notes.push('On a 4-wire delta with a center tap, one phase (the high leg) measures about 208 V to the neutral. Never connect single-phase 120 V loads to it. The high-leg conductor is identified by an orange finish or tag (NEC 110.15).')
      if (c === 0) notes.push('Delta-wye is the common step-down for 480 V in a building: 480 V delta primary and 208Y/120 V or 480Y/277 V secondary. The wye gives you a neutral.')
      if (m.shift) notes.push('Delta-wye and wye-delta shift the phase by 30 degrees between primary and secondary. Do not parallel across different groups.')
      if (!m.sw && c !== 5) notes.push('A delta secondary has no neutral. Without a deliberate ground reference it is ungrounded; delta systems can also be corner-grounded.')
      if (v.load > 100) notes.push('Load is above the bank capacity.')
      return { rows: rows, notes: notes }
    },
    draw: drawTf5,
    formulas: [
      { name: 'Line and phase values: wye', eq: 'VL = √3 × VΦ    IL = IΦ', vars: 'L line, Φ phase (one winding)', why: 'In a wye, the line current flows through the winding, but the line voltage is across two windings 120 degrees apart, so it is √3 times one winding voltage.', ex: '277 V per winding gives 277 × 1.732 = 480 V line to line.' },
      { name: 'Line and phase values: delta', eq: 'VL = VΦ    IL = √3 × IΦ', why: 'In a delta each winding is across two lines, so the winding voltage equals the line voltage. The line current is the phasor sum of two winding currents, √3 times one.', ex: '480 V delta, line current 100 A: each winding carries 57.7 A.' },
      { name: 'Three-phase kVA', eq: 'kVA = √3 × VL × IL ÷ 1000    kW = kVA × power factor', why: 'The √3 comes from the 120 degree phasor sum, not from a rating convention. Use line-to-line voltage and line current.', ex: '75 kVA at 208 V: IL = 75 000 ÷ (1.732 × 208) = 208 A.' },
      { name: 'Full-load amps from kVA', eq: 'FLA = kVA × 1000 ÷ (√3 × VL)', why: 'The starting point for conductor and overcurrent device selection on each side.', ex: '75 kVA, 480 V primary: 90.2 A. 208 V secondary: 208.2 A.' },
      { name: 'Delta-wye voltages', eq: 'Vsec line = (Vprimary line ÷ a) × √3 for a delta primary and wye secondary', vars: 'a is the winding turns ratio, primary winding to secondary winding', why: 'The ratio of the windings sets the phase voltage, and the wye connection multiplies it by √3.', ex: '480 V delta, a = 4: winding 120 V, secondary line 208 V, line to neutral 120 V.' },
      { name: 'Ratio of line voltages', eq: 'Delta-wye: VL(sec) ÷ VL(pri) = √3 ÷ a    Wye-wye or delta-delta: 1 ÷ a', why: 'The connection changes the effective ratio. A delta-wye with a = √3 gives equal line voltages (480 to 480).', ex: '480 V delta to 480Y/277 V: a = 480 ÷ 277 = 1.73.' },
      { name: 'Open delta capacity', eq: 'kVA(V-V) = √3 × kVA(each) = 0.577 × kVA(closed delta of three)', why: 'Two units in open delta give about 86.6 percent of their combined rating, or 57.7 percent of what three would give.', ex: 'Two 25 kVA units: 43.3 kVA, not 50.' },
      { name: 'Impedance and fault current', eq: 'Isc = FLA ÷ (%Z ÷ 100)', why: 'The nameplate %Z limits fault current at the secondary terminals for an infinitely strong source. Real fault current is less, because of source impedance.', ex: '75 kVA at 208 V: FLA 208 A, 5 percent Z: about 4160 A.' }
    ],
    variations: [
      { name: '480 V delta to 208Y/120 V', text: 'The standard building distribution step-down. 480 V delta primary, a = 4, 120 V per winding, 208 V line to line, 120 V to neutral.', set: { conn: 0, vll: 480, a: 4 } },
      { name: '480 V delta to 480Y/277 V', text: 'Used for large commercial lighting and mechanical loads. The turns ratio is about the square root of three so the secondary line voltage equals the primary line voltage.', set: { conn: 0, vll: 480, a: 1.73 } },
      { name: 'Wye-wye', text: 'No phase shift and a neutral on both sides. But if the primary neutral is floating, unbalanced loads shift the neutral voltage and third-harmonic currents have no path. It is rare in building distribution and used with a tertiary delta or a five-leg core where needed.', set: { conn: 1, vll: 12470, a: 25.9 } },
      { name: 'Delta-delta', text: 'No phase shift, no neutral, and it keeps working in open delta if one winding fails. Common in industrial three-wire systems and ungrounded or corner-grounded 240 V and 480 V supplies.', set: { conn: 2, vll: 480, a: 2 } },
      { name: 'Wye-delta', text: 'A step-down used on the utility side: grounded wye primary on the distribution line, delta secondary. The delta traps triplen harmonics, and a ground fault on the secondary does not reflect to the primary neutral.', set: { conn: 3, vll: 12470, a: 15 } },
      { name: 'Open delta (V-V)', text: 'Two transformers connected to make three-phase. It delivers 57.7 percent of what three units of the same size would. Used for emergency or when a small three-phase load is added to a single-phase service.', set: { conn: 4, vll: 480, a: 2 } },
      { name: 'The 120/240 V high-leg delta', text: 'A 240 V delta with one winding center-tapped for the neutral gives 120 V on two phases, 240 V line to line, but 208 V from the third phase to neutral. Never put 120 V loads on the high leg. Mark it orange. The center-tapped winding carries both the lighting and its share of the three-phase load, so it is usually bigger.', set: { conn: 5, vll: 480, a: 2 } }
    ],
    field: [
      'Read the nameplate for the vector group: Dyn11 or Dyn1 means delta primary, wye secondary with neutral, and the clock position for the phase shift. ANSI standard is that the low voltage lags 30 degrees.',
      'A delta-wye bank: three bushings or a terminal board on the primary (H1, H2, H3) and four on the secondary (X0, X1, X2, X3). Four secondary leads usually mean a wye and three mean delta; a high-leg delta is the exception, so verify with a meter.',
      'The high leg: on a 4-wire delta, measure each phase to neutral. Two read 120 V, the third reads about 208 V. The 208 V conductor is orange.',
      'Never ground a delta system without understanding how: a corner-grounded delta, a high-leg delta, and an ungrounded delta all behave differently on ground faults. NEC 250.30 sets how the separately derived system is bonded.',
      'Phase rotation and phase shift matter. If you swap two primary leads you reverse the rotation of the secondary. Motors then run backward.',
      'A K-rated dry-type (K-4, K-13, K-20) is built for harmonic current from non-linear loads. A normal transformer carrying much nonlinear load runs hot at less than rated current.',
      'Triplen harmonics (3rd, 9th) add in the neutral instead of cancelling. A wye secondary neutral serving computers, LED drivers and drives can carry more than the phase currents.',
      'Dry-type versus oil-filled: dry-types are ventilated cabinets; oil-filled units have a tank, radiators, a pressure relief valve and sometimes a conservator; indoors they generally need a vault or other protection under NEC Article 450, Part III.',
      'Buzzing at 120 Hz is normal. A loud buzz at 120 Hz plus harmonics is common with nonlinear loads. A sudden change in sound, a hot spot, or discoloration at a terminal means trouble.'
    ],
    tour: [
      { title: 'What a three-phase transformer is', focus: ['legs', 'primary', 'secondary'], zoom: false, explode: 0, text: 'Three-phase power needs three coils on each side. A three-phase transformer puts all six coils on one core. The core has three legs, one for each phase, joined at top and bottom by yokes.' },
      { title: 'Core legs and yokes', focus: ['legs', 'yoke-top', 'yoke-bot'], explode: 80, text: 'The three fluxes are one hundred twenty degrees apart, so at every moment they add up to zero. That means a three-leg core needs no extra return leg. Each leg carries the return flux for the other two.' },
      { title: 'Primary and secondary windings', focus: ['primary', 'secondary'], explode: 80, text: 'Each leg has one high-voltage coil and one low-voltage coil. How these coils are tied together outside is what makes it a delta or a wye.' },
      { title: 'Wye: line voltage is root three times phase', focus: ['conn'], explode: 0, text: 'In a wye connection one end of each coil goes to a common point, the neutral. A line voltage is measured across two windings, so it is the square root of three, about one point seven three two, times a single winding voltage. One hundred twenty volts per winding gives two hundred eight volts line to line.' },
      { title: 'Delta: line current is root three times phase', focus: ['conn'], explode: 0, text: 'In a delta the coils form a closed triangle. Each coil is across two lines, so the winding voltage equals the line voltage. The line current is the combination of two winding currents, so it is root three times the winding current.' },
      { title: 'Delta primary, wye secondary', focus: ['conn', 'phasors'], explode: 0, text: 'Four hundred eighty volt delta in, two hundred eight wye out is the most common building transformer. The wye gives you a neutral for one hundred twenty volt loads. Use the connection selector in Explore to try the other arrangements.' },
      { title: 'The thirty degree shift', focus: ['phasors'], explode: 0, text: 'The rotating arrows are the three voltages. Primary on the left, secondary on the right. In a delta-wye the secondary lags the primary by thirty degrees. That has no effect on a single bank but it matters when you parallel transformers, because they must match.' },
      { title: 'High leg, open delta and grounding', focus: ['conn'], explode: 0, text: 'A four-wire delta with a center tap has a high leg that reads two hundred eight volts to neutral. It must be marked orange. An open delta uses only two transformers and gives only fifty-eight percent of the capacity of three. Grounding follows the rules for a separately derived system.' },
      { title: 'Reading and sizing it in the field', focus: ['conn', 'primary', 'secondary'], zoom: false, explode: 0, text: 'On the nameplate, find the kVA, the voltages, the vector group and the impedance. Full load amps are kilovolt-amps times one thousand, divided by root three times the line voltage. Four wires on the low side usually mean a wye, but a high-leg delta also has four, so measure. Hum is normal; a changing sound or a hot terminal is not.' }
    ],
    summary: ['Three-leg core, six windings. Delta: VL = VΦ, IL = √3 × IΦ. Wye: VL = √3 × VΦ, IL = IΦ.', 'kVA = √3 × VL × IL ÷ 1000. FLA = kVA × 1000 ÷ (√3 × VL).', 'Delta-wye changes the line voltage by √3 ÷ a and shifts the phase by 30 degrees (low side lags).', 'A wye secondary gives a neutral. Common: 480 V delta to 208Y/120 V or 480Y/277 V.', 'Open delta gives 57.7 percent; a high-leg delta has a 208 V leg to neutral that must be marked orange.'],
    quiz: [
      { q: 'A wye secondary has 277 V from each line to the neutral. What is the line-to-line voltage?', opts: ['277 V', '480 V', '208 V', '554 V'], a: 1, why: '277 × 1.732 = 480 V.' },
      { q: 'A 75 kVA, 208 V three-phase secondary. What is the full-load line current?', opts: ['208 A', '360 A', '120 A', '75 A'], a: 0, why: '75 000 ÷ (1.732 × 208) = 208 A.' },
      { q: 'In a delta connection the line current is...', opts: ['equal to the phase current', '√3 times the phase current', '1/√3 of the phase current', 'three times the phase current'], a: 1, why: 'The line current is the phasor sum of two phase currents: √3 times one.' },
      { q: 'Two 50 kVA transformers in open delta supply what capacity?', opts: ['100 kVA', '86.6 kVA', '50 kVA', '57.7 kVA'], a: 1, why: 'Open delta capacity = √3 × 50 = 86.6 kVA.' },
      { q: 'On a 120/240 V four-wire delta, the phase-to-neutral voltage of the high leg is about...', opts: ['120 V', '208 V', '240 V', '277 V'], a: 1, why: 'The high leg is √3 ÷ 2 × 240 = 208 V to neutral.' },
      { q: 'In a standard delta-wye transformer the secondary voltage is displaced from the primary by...', opts: ['0 degrees', '30 degrees, secondary lagging', '90 degrees', '120 degrees'], a: 1, why: 'ANSI practice: the low-voltage side lags the high-voltage side by 30 degrees in delta-wye.' }
    ],
    assume: ['Three identical single-phase windings in balanced operation; the 120/240 V center-tapped delta is treated as equal windings for capacity, which understates the lighting winding size.', 'Ideal ratios with no losses or voltage drop. Currents refer through ideal windings.', 'Fault current uses a fixed 5 percent impedance; real %Z is on the nameplate and varies with size.', 'Phase shift follows the ANSI convention that the low-voltage side lags in delta-wye; IEC clock numbers (Dyn1, Dyn11) vary by manufacturer and standard.'],
    refs: [
      { t: 'Delta-wye transformer polarity and phase shift, Industrial Monitor Direct', u: 'https://industrialmonitordirect.com/blogs/knowledgebase/delta-wye-transformer-polarity-phase-shift-correction' },
      { t: 'Loading transformers with non-sinusoidal currents and K-factor, ABB', u: 'https://library.e.abb.com/public/be0cadaf6a6708fcc1257792005162cb/Loading_transformers_with_non_sinusoidal_currents_KFactor.pdf' },
      { t: 'IEEE Std C57.12.00 and C57.12.01 (ratings, terminal markings, angular displacement)' },
      { t: 'NFPA 70 (NEC) 2023: 110.15 high-leg marking; 250.30 separately derived systems; Article 450 transformers' }
    ]
  })

  /* ===================== 6. Instrument transformers: current transformer (CT) and potential transformer (PT) ===================== */
  function M6(v) {
    var ratio = v.ctr / 5, sec = v.sec, isec = sec === 2 ? 0 : v.ip / ratio, bur = sec === 1 ? 0.01 : v.burden
    var vs = isec * bur, va = isec * isec * bur
    var ptv = v.ptr * 120 * v.vpt / 100, pts = ptv / v.ptr
    var flux = sec === 2 ? (v.ip > 0 ? 3 + v.ip / v.ctr * 6 : 0) : clamp(vs / 100, 0, 1.2) * .6 + .02
    return { ratio: ratio, isec: isec, vs: vs, va: va, bur: bur, ptv: ptv, pts: pts, flux: flux, red: isec * ratio, c100: 100 * v.burden }
  }
  function ticks6(r0, r1) { var d = '', a; for (a = 120; a <= 420.01; a += 6) { var q = a * Math.PI / 180, c = Math.cos(q), s = Math.sin(q); d += 'M' + (150 + r0 * c).toFixed(1) + ' ' + (150 + r0 * s).toFixed(1) + 'L' + (150 + r1 * c).toFixed(1) + ' ' + (150 + r1 * s).toFixed(1) } return d }
  function ringAt(cx, cy, r, a0, a1) { var q0 = a0 * Math.PI / 180, q1 = a1 * Math.PI / 180; return 'M' + (cx + r * Math.cos(q0)).toFixed(1) + ' ' + (cy + r * Math.sin(q0)).toFixed(1) + 'A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(q1)).toFixed(1) + ' ' + (cy + r * Math.sin(q1)).toFixed(1) }
  var D6 = M6({ ctr: 400, ip: 300, burden: 0.2, sec: 0, ptr: 4, vpt: 100 })
  var tf6svg = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
    T(12, 13, 'Current transformer (CT), end view', { b: 1, s: 13 }) +
    '<g data-p="ct-core"><circle cx="150" cy="150" r="70" fill="none" stroke="' + IRON + '" stroke-width="44"/><circle cx="150" cy="150" r="92" fill="none" stroke="' + IROND + '" stroke-width="1.6"/><circle cx="150" cy="150" r="48" fill="#f1f5f9" stroke="' + IROND + '" stroke-width="1.6"/><circle cx="150" cy="150" r="58" fill="none" stroke="#6b7785" opacity=".5"/><circle cx="150" cy="150" r="70" fill="none" stroke="#6b7785" opacity=".5"/><circle cx="150" cy="150" r="82" fill="none" stroke="#6b7785" opacity=".5"/><circle id="hotCT" cx="150" cy="150" r="70" fill="none" stroke="#ef4444" stroke-width="44" opacity="0"/>' + T(12, 62, 'Iron ring', { b: 1, s: 12 }) + '<path d="M44 66L84 92" stroke="#475569" stroke-width="1.5"/><g id="fxCT"></g></g>' +
    '<g data-p="ct-wind" data-ex="-50,36"><path d="' + ticks6(47, 93) + '" stroke="' + CUD + '" stroke-width="5.4" stroke-linecap="round" fill="none"/><path d="' + ticks6(48, 92) + '" stroke="' + CU + '" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M118 238L120 290M182 238L180 290" stroke="' + CU + '" stroke-width="4" fill="none"/>' + T(52, 256, 'Secondary', { b: 1, s: 12 }) + T(52, 270, 'winding', { b: 1, s: 12 }) + '<path d="M62 246L96 226" stroke="#475569" stroke-width="1.5"/></g>' +
    '<g data-p="cable" data-ex="0,-92"><circle cx="150" cy="150" r="30" fill="#1f2937" stroke="#0f172a" stroke-width="2"/><circle cx="150" cy="150" r="20" fill="' + CU + '" stroke="' + CUD + '" stroke-width="2"/><g id="curSym"><circle cx="150" cy="150" r="3.5" fill="#fff"/></g>' + T(150, 117, 'Primary', { a: 'middle', b: 1, s: 12, c: '#fff', h: '#334155' }) + T(150, 194, '1 turn', { a: 'middle', b: 1, s: 12, c: '#fff', h: '#334155' }) + '</g>' +
    '<g data-p="short" data-ex="0,12"><path id="sbar" d="M120 284H180" stroke="' + RD + '" stroke-width="5" stroke-linecap="round" opacity="0"/>' + pad(98, 290, 44, 24, 'S1', 1) + pad(158, 290, 44, 24, 'S2') + T(92, 304, 'Shorting', { a: 'end', s: 12, b: 1 }) + T(92, 318, 'block', { a: 'end', s: 12, b: 1 }) +
    '<g id="spark" opacity="0"><path d="M142 296L148 288L152 298L158 290" stroke="#f59e0b" stroke-width="2.4" fill="none"/><path d="M132 300L140 294L146 304L150 296L158 306L166 296" stroke="#ef4444" stroke-width="2" fill="none"/></g></g>' +
    '<g data-p="burden" data-ex="0,20"><path d="M120 314V358H265V340M180 314V330H240" stroke="#111827" stroke-width="2.4" fill="none"/><rect x="240" y="300" width="90" height="40" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="2"/>' + T(285, 318, 'Meter', { a: 'middle', s: 12 }) + T(285, 334, '3.75 A', { a: 'middle', b: 1, s: 14, id: 'lbMeter' }) + T(285, 292, 'Burden 0.2 Ω', { a: 'middle', s: 12, id: 'lbBur' }) + '<g id="dSec"></g></g>' +
    T(150, 380, 'Never open a live CT secondary', { a: 'middle', b: 1, s: 12, c: RD, id: 'lbWarn' }) +
    T(500, 36, 'Potential transformer (PT)', { a: 'middle', b: 1, s: 13 }) +
    '<g data-p="pt-core">' + ironRect(440, 75, 26, 140, true) + ironRect(534, 75, 26, 140, true) + ironRect(440, 75, 120, 26, false) + ironRect(440, 189, 120, 26, false) + T(500, 94, 'Core', { a: 'middle', b: 1, c: '#fff', s: 12, h: IROND }) + '<g id="fxPT"></g></g>' +
    '<g data-p="pt-pri" data-ex="-26,0"><path d="M428 112H394M428 178H394" stroke="' + CU + '" stroke-width="4" fill="none"/>' + coilBody(428, 103, 50, 84, 9) + '<rect x="394" y="105" width="24" height="14" rx="2" fill="#fef3c7" stroke="#92400e" stroke-width="1.6"/><rect x="394" y="171" width="24" height="14" rx="2" fill="#fef3c7" stroke="#92400e" stroke-width="1.6"/>' + T(404, 100, 'fuse', { a: 'middle', s: 12 }) + T(380, 116, 'L1', { a: 'end', b: 1 }) + T(380, 182, 'L2', { a: 'end', b: 1 }) + '<rect x="432" y="130" width="42" height="30" rx="5" fill="#5a3314" opacity=".78"/>' + T(453, 145, 'Np', { a: 'middle', b: 1, c: '#fff' }) + T(453, 158, 'many', { a: 'middle', c: '#fff', s: 12 }) + '<g id="dPT"></g></g>' +
    '<g data-p="pt-sec" data-ex="14,0"><path d="M572 112H608V178M572 178H580V246H608V222" stroke="#111827" stroke-width="2.4" fill="none"/>' + coilBody(522, 103, 50, 84, 3) + '<rect x="526" y="130" width="42" height="30" rx="5" fill="#5a3314" opacity=".78"/>' + T(547, 145, 'Ns', { a: 'middle', b: 1, c: '#fff' }) + T(547, 158, 'few', { a: 'middle', c: '#fff', s: 12 }) + '</g>' +
    '<g data-p="pt-meter" data-ex="8,0"><circle cx="608" cy="200" r="22" fill="#f8fafc" stroke="#334155" stroke-width="2.4"/>' + T(608, 207, 'V', { a: 'middle', b: 1, s: 20 }) + T(572, 268, '120 V', { a: 'middle', b: 1, s: 14, id: 'lbPTv', c: RD }) + T(572, 284, 'ratio 4 : 1', { a: 'middle', s: 12, id: 'lbPTr' }) + '</g>' +
    '<g data-p="clamp" data-ex="0,-10"><path id="jaw" d="' + ringAt(410, 322, 24, -40, 250) + '" stroke="' + IRON + '" stroke-width="9" fill="none" stroke-linecap="butt"/><path d="' + ringAt(410, 322, 28.5, -40, 250) + '" stroke="' + IROND + '" stroke-width="1.5" fill="none"/><path d="' + ringAt(410, 322, 19.5, -40, 250) + '" stroke="' + IROND + '" stroke-width="1.5" fill="none"/><circle cx="410" cy="322" r="7" fill="' + CU + '" stroke="' + CUD + '"/><rect x="380" y="347" width="60" height="42" rx="7" fill="#334155" stroke="#0f172a"/><rect x="388" y="354" width="44" height="14" rx="2" fill="#bbf7d0"/>' + T(410, 365, '37.5', { a: 'middle', b: 1, s: 12, id: 'lbClamp' }) + T(446, 322, 'Clamp meter = split-core CT', { b: 1, s: 12 }) + T(446, 338, 'Wire = one-turn primary,', { s: 12 }) + T(446, 354, 'jaw winding feeds the meter.', { s: 12 }) + T(446, 370, 'AC only: no change, no flux.', { s: 12 }) + '</g></svg>'

  function drawTf6(svg, v, res, t) {
    var m = M6(v), s = Math.sin(t * 3.4), sec = v.sec, open = sec === 2
    HTML(svg, 'curSym', s >= 0 ? '<circle cx="150" cy="150" r="3.6" fill="#fff"/>' : '<path d="M144 144L156 156M156 144L144 156" stroke="#fff" stroke-width="2.6"/>')
    var fx = '', k, fr = clamp(m.flux, 0, 3.2)
    for (k = 0; k < 14; k++) { var ang = k / 14 * 2 * Math.PI + .5 * s * Math.min(1, .3 + fr * .2), x = 150 + 70 * Math.cos(ang), y = 150 + 70 * Math.sin(ang); fx += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (1.4 + 1.6 * fr).toFixed(1) + '" fill="' + (open ? '#f97316' : '#60a5fa') + '" stroke="#1e3a8a" stroke-width=".6" opacity="' + clamp(.3 + .7 * Math.abs(s), .2, 1).toFixed(2) + '"/>' }
    HTML(svg, 'fxCT', fx)
    A(svg, 'hotCT', 'opacity', open && v.ip > 0 ? clamp(.25 + .3 * Math.abs(s), 0, .6).toFixed(2) : '0')
    A(svg, 'sbar', 'opacity', sec === 1 ? 1 : 0); A(svg, 'spark', 'opacity', open && v.ip > 0 ? (Math.random() > .35 ? 1 : .2) : 0)
    var loop = [[182, 238], [180, 290], [180, 330], [240, 330], [265, 330], [265, 358], [120, 358], [120, 290], [118, 238]], n = clamp(Math.round(m.isec / 5 * 6), m.isec > 0.05 ? 1 : 0, 9)
    HTML(svg, 'dSec', n && !open ? dots(sec === 1 ? [[182, 238], [180, 290], [120, 290], [118, 238]] : loop, n, .05 * s, 3, '#fde047') : '')
    TX(svg, 'lbMeter', open ? '0 A' : sec === 1 ? 'bypassed' : nz(m.isec, 2) + ' A'); TX(svg, 'lbBur', 'Burden ' + nz(v.burden, 2) + ' Ω')
    TX(svg, 'lbWarn', open ? 'OPEN: thousands of volts' : sec === 1 ? 'Shorted: safe to change the meter' : 'Never open a live CT secondary')
    TX(svg, 'lbPTv', nz(m.pts, 1) + ' V'); TX(svg, 'lbPTr', 'ratio ' + nz(v.ptr, 2) + ' : 1'); TX(svg, 'lbClamp', nz(m.isec * m.ratio / 10, 1))
    var fp = '', pts = [[453, 92], [547, 92], [547, 198], [453, 198], [453, 92]]
    for (k = 0; k < 10; k++) { var pp = pt(pts, k / 10 + .03 * s * clamp(v.vpt / 100, 0, 1.2)); fp += '<circle cx="' + pp[0].toFixed(1) + '" cy="' + pp[1].toFixed(1) + '" r="2.8" fill="#60a5fa" stroke="#1e3a8a" stroke-width=".7" opacity="' + clamp(.3 + .7 * Math.abs(s), .2, 1).toFixed(2) + '"/>' }
    HTML(svg, 'fxPT', fp)
    ;[].forEach.call(svg.querySelectorAll('.hotc'), function (e) { e.setAttribute('opacity', '0') })
  }

  PARTS.add({
    id: 'instrument-transformers', group: G, name: 'Instrument transformers (CT and PT)',
    tag: 'A current transformer scales big currents down to a safe 5 amps for meters and relays; a potential transformer scales high voltage down to 120 volts. A CT secondary must never be left open.',
    keywords: 'current transformer CT potential transformer PT VT burden ratio 400:5 shorting block metering relay clamp meter split core open circuit secondary accuracy class C100 B-0.5',
    svg: tf6svg,
    parts: [
      { id: 'cable', name: 'Primary conductor (one turn)', what: 'The cable or bus bar that carries the line current. It passes once through the middle of the CT window, so it is the primary winding with a single turn.', does: 'Its current creates the magnetic field that drives the CT. Passing the conductor through the window more than once multiplies the effect: two passes halve the ratio, three passes divide it by three.', look: 'The CT does not break the circuit. It is clamped or slipped over a conductor, and the primary is insulated from the secondary.', calc: 'Effective ratio = (CT ratio) ÷ (turns through the window)' },
      { id: 'ct-core', name: 'CT core (ring)', what: 'A ring of laminated steel or tape-wound silicon steel around the conductor. Its flux is the key to the next part.', does: 'In normal use the secondary winding almost cancels the primary current’s magnetizing effect, leaving only a tiny flux that drives the burden. Open the secondary and nothing cancels the primary, so the core goes into deep saturation.', look: 'Cores for protection are bigger so they do not saturate at fault currents. Metering cores are smaller and accurate at normal current.', calc: 'Primary amp-turns ≈ secondary amp-turns' },
      { id: 'ct-wind', name: 'Secondary winding', what: 'Many turns of fine wire wrapped around the core. A 400:5 CT has about 80 turns for each primary turn.', does: 'Makes a current proportional to the primary current, 5 amps at full rated primary current, flowing through the burden. The secondary voltage is whatever it takes to push that current through the burden.', look: 'S1 and S2 are the secondary terminals. P1 faces the source on the primary side (polarity matters for power and directional relays).', calc: 'Is = Ip × 5 ÷ ratio' },
      { id: 'short', name: 'Shorting terminal block', what: 'A terminal block (or test switch) that can short the secondary leads together at the CT before the meter is disconnected.', does: 'A shorted CT secondary is safe: it just carries the secondary current with almost no voltage. This is how a meter is changed out on an energized circuit.', look: 'Gray or red-handled blocks in switchgear marked with a shorting bar. The shorting bar must be closed before you open the meter links.', calc: 'Short first, then open the meter leads' },
      { id: 'burden', name: 'Burden (meter, relay and wiring)', what: 'Everything connected to the CT secondary: the meter or relay coil plus the lead wires, in ohms or volt-amps.', does: 'The CT’s accuracy and saturation limit depend on burden. Burden voltage = Is × burden. A burden above what the CT is rated for makes the CT saturate and read low.', look: 'A long run of thin wire adds burden. Using 1 A secondary CTs reduces the wire’s burden by 25 to 1 for the same length.', calc: 'VA = Is² × burden (Ω)' },
      { id: 'pt-core', name: 'PT core', what: 'A small laminated core, like any single-phase transformer.', does: 'Provides the flux path. Because a PT is a constant-voltage device, its flux is set by the line voltage and stays near constant.', look: 'PTs are voltage transformers (VTs) in IEC language. The cases are often cast resin or oil-filled for high voltage.' },
      { id: 'pt-pri', name: 'PT primary winding and fuses', what: 'The high-voltage winding connected across two lines or from line to neutral, with small current-limiting fuses.', does: 'Takes a tiny current (milliamps) from the system. The fuses protect the system if the PT fails; they are not for the PT’s own load.', look: 'In switchgear the PTs are on drawout trays with their own fuses. De-energize and ground the primary before changing a fuse.' },
      { id: 'pt-sec', name: 'PT secondary winding', what: 'The 120 V (or 115 V) low-voltage winding.', does: 'Produces a scaled copy of the system voltage for meters, relays and controls. A PT secondary is never shorted. A shorted PT draws a very large current and overheats.', look: 'A PT is the opposite of a CT: short-circuit a PT secondary at your peril; leave it connected to a high-impedance meter.', calc: 'Vs = Vp ÷ ratio' },
      { id: 'pt-meter', name: 'Voltmeter or relay input', what: 'The device on the secondary of the PT.', does: 'A high-impedance load that draws very little current. The reading is scaled up by the PT ratio for the displayed system voltage.', look: 'Typical PT ratios: 4:1 (480 to 120 V), 20:1 (2400 to 120 V), 35:1 (4160 to 120 V), 60:1 (7200 to 120 V), 120:1 (14.4 kV to 120 V).', calc: 'Vsystem = Vmeter × PT ratio' },
      { id: 'clamp', name: 'Clamp meter (split-core CT)', what: 'A clamp-on ammeter has a jaw that opens so it can be placed around a wire. The jaw is a CT core and the jaw winding feeds the meter.', does: 'The wire you clamp is the one-turn primary. The meter converts the secondary current to a number and scales it back to the primary reading. It only works on AC for this type.', look: 'Clamp one conductor at a time. Clamping a whole cable, with the hot and neutral together, reads about zero because their fields cancel. Hall-effect clamps read DC too.', calc: 'Reading = Isecondary × turns ratio' }
    ],
    controls: [
      { id: 'ctr', label: 'CT ratio (primary : 5 A)', type: 'select', val: 400, opts: [[50, '50:5'], [100, '100:5'], [150, '150:5'], [200, '200:5'], [300, '300:5'], [400, '400:5'], [600, '600:5'], [800, '800:5'], [1000, '1000:5'], [1200, '1200:5'], [2000, '2000:5']] },
      { id: 'ip', label: 'Primary current', min: 0, max: 1200, step: 10, val: 300, unit: 'A' },
      { id: 'burden', label: 'Burden connected to the CT', min: 0.05, max: 3, step: 0.05, val: 0.2, unit: 'Ω' },
      { id: 'sec', label: 'CT secondary condition', type: 'select', val: 0, opts: [[0, 'Connected to the meter (normal)'], [1, 'Shorted at the block'], [2, 'OPEN (dangerous)']] },
      { id: 'ptr', label: 'PT ratio', type: 'select', val: 4, opts: [[4, '4:1 (480 to 120 V)'], [20, '20:1 (2400 to 120 V)'], [34.67, '34.67:1 (4160 to 120 V)'], [60, '60:1 (7200 to 120 V)'], [120, '120:1 (14 400 to 120 V)']] },
      { id: 'vpt', label: 'System voltage (percent of rated)', min: 0, max: 120, step: 1, val: 100, unit: '%' }
    ],
    calc: function (v) {
      var m = M6(v), rows = [], notes = [], open = v.sec === 2
      rows.push(['CT ratio', v.ctr + ':5  (' + num(m.ratio, 0) + ' to 1)'])
      rows.push(['Primary current', v.ip, 'A'])
      rows.push(['Secondary current', m.isec, 'A', m.isec > 5.05 ? 'warn' : 'good'])
      rows.push(['Meter reading scaled back to primary', m.red, 'A'])
      rows.push(['Burden connected', v.sec === 1 ? 'shorted (about 0 Ω)' : num(v.burden, 2) + ' Ω'])
      rows.push(['Burden volt-amps (Is² × R)', v.sec === 2 ? 0 : m.va, 'VA', m.va > 25 ? 'warn' : 'good'])
      rows.push(['Voltage across the secondary terminals', open ? (v.ip > 0 ? 'DANGEROUS: can reach thousands of volts' : '0 V (no primary current)') : nz(m.vs, 2) + ' V', '', open && v.ip > 0 ? 'bad' : 'good'])
      rows.push(['CT burden check (assumed C100, 1 Ω limit)', v.burden <= 1 ? 'within the 1 Ω rating' : 'above 1 Ω: may saturate', '', v.burden <= 1 ? 'good' : 'warn'])
      rows.push(['Core flux', open && v.ip > 0 ? 'very high, core saturating' : 'low: secondary cancels the primary', '', open && v.ip > 0 ? 'bad' : 'good'])
      rows.push(['PT primary voltage', m.ptv, 'V'])
      rows.push(['PT secondary voltage', m.pts, 'V'])
      rows.push(['PT secondary, if shorted', 'never: very large current'])
      if (open && v.ip > 0) notes.push('With the secondary open there is nothing to cancel the primary’s magnetizing effect. The core saturates every half cycle and the flux changes very rapidly at the zero crossings, producing sharp voltage peaks that can run to thousands of volts. This breaks down insulation, arcs at the terminals and can kill you. Never open a CT secondary with primary current flowing.')
      if (v.sec === 1) notes.push('A shorted secondary is the safe state: the CT delivers its current into a near-zero burden and the voltage is tiny. Close the shorting block, then open the meter.')
      if (v.ip > v.ctr * 1.05) notes.push('Primary current is above the CT’s rated primary, and the secondary is above 5 A. Standard CTs commonly have a rating factor; check the nameplate.')
      if (v.burden > 1 && v.sec === 0) notes.push('The burden is higher than a C100 CT would carry accurately. Shorten the leads, use a lower-burden meter or a 1 A secondary.')
      notes.push('A CT behaves as a current source. A PT behaves as a voltage source. That is why a CT is made safe by shorting its secondary, while a PT is made safe by leaving its secondary open and never shorting it.')
      return { rows: rows, notes: notes }
    },
    draw: drawTf6,
    formulas: [
      { name: 'CT ratio and secondary current', eq: 'Is = Ip × 5 ÷ (CT primary rating)    ratio = Ip(rated) ÷ Is(rated)', why: 'Standard CTs deliver 5 A (or 1 A) at the rated primary current, so secondary current is directly proportional.', ex: '400:5 CT with 300 A in the primary: Is = 300 × 5 ÷ 400 = 3.75 A.' },
      { name: 'Multiple passes through the window', eq: 'Effective ratio = (rated primary) ÷ (turns through the window)', why: 'Each pass adds a primary turn. It is a trick for reading small currents with a clamp or a small CT.', ex: 'Three passes through a 50:5 CT acts like 16.7:5.' },
      { name: 'Reading the meter in primary amps', eq: 'Iprimary = Imeter × (CT rating ÷ 5)', why: 'Many meters are scaled for you, but analog 5 A meters are only labeled in secondary amps unless the scale is replaced.', ex: '4.2 A on a 600:5 CT means 4.2 × 120 = 504 A.' },
      { name: 'Burden', eq: 'VA = Is² × R(burden)    V(secondary) = Is × R(burden)', vars: 'R includes the meter or relay plus the round-trip lead resistance', why: 'More ohms of burden mean a higher voltage that the core must make. ANSI classes name the limit in volts: C100 means 100 V at 20 times rated current (100 A secondary) with no more than 10 percent error, so up to 1 ohm at 5 A.', ex: '0.5 Ω at 5 A is 12.5 VA, 2.5 V.' },
      { name: 'PT ratio', eq: 'Vsecondary = Vprimary ÷ ratio    Vsystem = Vmeter × ratio', why: 'Just the turns ratio of a transformer, but with a very light load and tight accuracy.', ex: '4160 V on a 34.67:1 PT reads 120 V.' },
      { name: 'Power metering with CT and PT', eq: 'P (actual) = P (meter) × CT ratio × PT ratio', why: 'Meter multiplier, the factor the utility applies to a CT-rated or CT-and-PT meter.', ex: '400:5 CT and 4:1 PT: multiplier 80 × 4 = 320.' }
    ],
    variations: [
      { name: 'Window (donut) CT versus bar type versus wound CT', text: 'A window or donut CT slips over a conductor. A bar-type CT has the primary conductor built in. A wound-primary CT has primary turns on the core and is used for small ratios and high accuracy.' },
      { name: 'Split-core CT and the clamp meter', text: 'A split-core CT opens on a hinge so it can be fitted without disconnecting the conductor. The clamp-on ammeter in the drawing is a small split-core CT with a built-in meter.', set: { ctr: 1000, ip: 150, burden: 0.1 } },
      { name: 'Metering CT versus protection CT', text: 'Metering classes (0.3, 0.6, 1.2 percent) are accurate within the rated current and saturate quickly at fault. Protection classes (C, T) are made to stay accurate to 20 times rated current so relays see the fault correctly.' },
      { name: 'Shorted for safety', text: 'Close the shorting block, then work on the meter. Try the shorted state in Explore.', set: { sec: 1 } },
      { name: 'Open secondary: the hazard', text: 'Set the secondary to open and watch the core flux, the sparks and the warning. This is why CT circuits have shorting blocks or test switches, and why nobody opens a CT circuit live.', set: { sec: 2 } },
      { name: 'Too much burden', text: 'Long, thin leads add ohms. With a burden over the rating, the CT saturates at high current and reads low.', set: { burden: 2.5 } },
      { name: 'PT ratios and voltage transformers', text: 'Typical PT ratios are 4:1 on 480 V, 20:1 on 2400 V, 35:1 on 4160 V, 60:1 on 7200 V and 120:1 on 14.4 kV. Open-delta PT connections use two PTs for three-phase voltage.', set: { ptr: 20, vpt: 100 } },
      { name: '1 A and 5 A secondaries', text: '5 A secondaries are the norm in buildings. 1 A secondaries are used in substations with long wire runs, because the burden of the leads is 25 times smaller.' }
    ],
    field: [
      'Never open a CT secondary while the primary has current. Always short at the block or test switch first. Use insulated tools and treat a CT circuit as potentially lethal.',
      'A clamp meter only works around a single conductor. Clamping both hot and neutral of a cable gives about zero, and clamping a three-phase cable reads nearly zero.',
      'Polarity matters. The P1 mark faces the source. Reverse a CT and the kW reading on a power meter goes negative or the phase angle is 180 degrees off.',
      'Check the CT ratio on the nameplate against the meter multiplier. The wrong multiplier is a common billing and monitoring mistake.',
      'CT secondaries are grounded at one point only, usually at the first terminal block or switchgear, per the manufacturer and the NEC.',
      'A CT does not need a primary fuse and cannot be protected by one; protection is by the circuit the primary conductor is in. A PT has primary fuses, and they are small.',
      'Check the burden of long leads. A 100 ft run of 14 AWG is roughly 0.5 ohms round trip; with 5 A that is 12 VA the CT must supply just for the wire.',
      'If the meter reads low only at high current, suspect saturation from excess burden, a small CT, or a saturated metering class core.',
      'Never short a PT secondary and never leave PT primary fuses unprotected. Opening a PT is safe, and shorting is not. This is the reverse of a CT.'
    ],
    tour: [
      { title: 'Why instrument transformers exist', focus: ['ct-core', 'pt-core'], zoom: false, explode: 0, text: 'Meters and relays cannot handle hundreds of amps or thousands of volts. Instrument transformers scale those down to safe, standard values and also isolate the meter from the power circuit. There are two kinds: the current transformer, or CT, and the potential transformer, or PT.' },
      { title: 'The primary goes through the window', focus: ['cable', 'ct-core'], explode: 60, text: 'The CT is a ring of steel with the conductor passing through the middle. The conductor is the primary and has just one turn. The ring is not connected to the power circuit at all, so you can fit a split-core CT without cutting the conductor.' },
      { title: 'The secondary winding', focus: ['ct-wind', 'ct-core'], explode: 50, text: 'Wrapped around the ring are many turns of fine wire. A four hundred to five CT has about eighty turns for every primary turn. The secondary current is the primary current divided by the ratio, so three hundred amps in a four hundred to five CT gives three point seven five amps.' },
      { title: 'Burden', focus: ['burden', 'ct-wind'], explode: 20, text: 'Whatever the secondary current flows through is the burden: the meter, plus the wire. The CT only has to make enough voltage to push its current through the burden, so the core flux is tiny. Too much burden and the CT saturates and reads low.' },
      { title: 'Why the secondary must never be opened', focus: ['ct-core', 'short'], explode: 0, text: 'The secondary current is what holds the core flux down. Open the circuit while the primary is carrying current and nothing opposes it. The core saturates, the voltage on the secondary leads spikes to thousands of volts, the core overheats and you can be killed. Choose the open option in Explore to see it.' },
      { title: 'The shorting block', focus: ['short', 'burden'], explode: 25, text: 'Before a meter is removed, the secondary is shorted at a shorting block or test switch. A shorted CT is perfectly safe because there is almost no voltage. Short first, open second, and when you are done reverse the sequence: reconnect the meter, then remove the short.' },
      { title: 'The potential transformer', focus: ['pt-core', 'pt-pri', 'pt-sec', 'pt-meter'], explode: 50, text: 'A PT is an ordinary two-winding transformer with a very light load, designed for accuracy. High voltage on the primary, one hundred twenty volts on the secondary. The ratio is the turns ratio, and the primary has small fuses. Unlike a CT, a PT secondary must never be shorted.' },
      { title: 'How a clamp meter works', focus: ['clamp'], explode: 0, text: 'The jaws of a clamp meter are a split-core CT. The wire you clamp around is the one-turn primary. The meter reads the secondary current and multiplies it back to show the primary amps. It must surround only one conductor, since opposing currents cancel.' },
      { title: 'Spotting and sizing in the field', focus: ['burden', 'short', 'ct-wind'], zoom: false, explode: 0, text: 'Read the ratio on the CT label, check the polarity mark faces the source, and verify the meter multiplier. Keep leads short and heavy. Keep a shorting block closed whenever the meter is out. If a CT circuit ever opens live, treat it as an emergency and de-energize the primary.' }
    ],
    summary: ['CT: Is = Ip × 5 ÷ rated primary. The conductor is a one-turn primary through the window.', 'A CT is a current source. Never open its secondary while the primary carries current; short at the block first.', 'Burden (VA = Is² × R) limits accuracy; leads count.', 'PT: Vs = Vp ÷ ratio, very light load. A PT secondary must never be shorted.', 'A clamp meter is a split-core CT; clamp one conductor only.'],
    quiz: [
      { q: 'A 600:5 CT has 450 A in the primary. What is the secondary current?', opts: ['3.75 A', '5 A', '2.5 A', '7.5 A'], a: 0, why: '450 × 5 ÷ 600 = 3.75 A.' },
      { q: 'What must you do before disconnecting a meter from a live CT circuit?', opts: ['Open the primary fuse', 'Short the CT secondary', 'Ground the core', 'Nothing'], a: 1, why: 'Shorting the secondary gives the current a path. Open circuiting it can make thousands of volts.' },
      { q: 'A meter on a 400:5 CT reads 4.5 A. What is the primary current?', opts: ['360 A', '450 A', '4.5 A', '900 A'], a: 0, why: '4.5 × 400 ÷ 5 = 360 A.' },
      { q: 'A clamp meter around a cable with both hot and neutral will read...', opts: ['The sum of the two', 'Twice the load', 'Almost zero', 'The line voltage'], a: 2, why: 'The currents are in opposite directions, so their magnetic fields cancel.' },
      { q: 'A CT secondary carries 5 A through a total burden of 0.4 Ω. What is the burden in VA?', opts: ['2 VA', '10 VA', '25 VA', '0.4 VA'], a: 1, why: 'VA = I² × R = 25 × 0.4 = 10 VA.' },
      { q: 'Which statement about a PT is correct?', opts: ['Its secondary must never be opened', 'Its secondary must never be shorted', 'It measures current', 'It has no fuses'], a: 1, why: 'A PT is a constant-voltage device; a short circuit across its secondary causes a very large current.' }
    ],
    assume: ['Ideal CT ratio with a fixed assumed C100 class (1 ohm burden limit); real classes and ratings vary and the nameplate rules.', 'Open-circuit voltage is described qualitatively because it depends on core design and frequency; it can reach thousands of volts peak.', 'A PT is shown with a light burden, an exact ratio and negligible phase error.', 'Flux dots are illustrative: during normal operation core flux is small, but it grows when the secondary is open.'],
    refs: [
      { t: 'Current Transformer Sizing, Hazards and Troubleshooting Guide, Industrial Monitor Direct', u: 'https://industrialmonitordirect.com/blogs/knowledgebase/current-transformer-sizing-hazards-and-troubleshooting-guide' },
      { t: 'Instrument transformers technical information and application guide, ABB', u: 'https://library.e.abb.com/public/e2462bd7f816437ac1256f9a007629cf/ITTechInfoAppGuide.pdf' },
      { t: 'Electrical sensors: potential transformers (PTs) and current transformers (CTs), control.com textbook', u: 'https://control.com/textbook/electric-power-measurement-and-control/electrical-sensors/' },
      { t: 'IEEE Std C57.13, standard requirements for instrument transformers (accuracy classes, burdens)' }
    ]
  })
})()
