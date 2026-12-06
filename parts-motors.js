/* VoltCE Component Explorer content: Motors and generators.
   Six components: three-phase induction motor, motor leads and connections, single-phase motors, brushed DC motor,
   synchronous motor and alternator, brushless DC and stepper motors. Illustrations are original teaching drawings. */
(function () {
  'use strict'
  var G = 'Motors and generators'
  var C = { cu: '#c97b3a', cuD: '#9a5a24', fe: '#8d99a6', feD: '#64707d', feL: '#c4ccd4', tan: '#e6d3b3', tanD: '#a8946f', dk: '#334155', bl: '#2563eb', rd: '#dc2626', ink: '#1e293b', gr: '#16a34a', am: '#f59e0b', al: '#d5dbe1' }
  var PH = ['#dc2626', '#2563eb', '#16a34a']
  function rc(x, y, w, h, f, s, r, e) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" stroke="' + (s || 'none') + '"' + (r ? ' rx="' + r + '"' : '') + (e || '') + '/>' }
  function ln(x1, y1, x2, y2, s, w, e) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + s + '" stroke-width="' + (w || 1) + '"' + (e || '') + '/>' }
  function tx(x, y, t, sz, f, a, e) { return '<text x="' + x + '" y="' + y + '" font-size="' + (sz || 12) + '" fill="' + (f || C.ink) + '"' + (a ? ' text-anchor="' + a + '"' : '') + (e || '') + '>' + t + '</text>' }
  function ci(cx, cy, r, f, s, e) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (f || 'none') + '" stroke="' + (s || 'none') + '"' + (e || '') + '/>' }
  function pa(d, f, s, w, e) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (s || 'none') + '" stroke-width="' + (w || 1) + '"' + (e || '') + '/>' }
  function gp(p, ex, inner, e) { return '<g data-p="' + p + '"' + (ex ? ' data-ex="' + ex + '"' : '') + (e || '') + '>' + inner + '</g>' }
  function $(svg, id) { return svg.querySelector('#' + id) }
  function at(el, k, v) { if (el) el.setAttribute(k, v) }
  function pos(cx, cy, r, a) { var t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)] }
  function f1(x, d) { return (+x).toFixed(d == null ? 1 : d) }
  var HALO = ' stroke="#fff" stroke-width="3" paint-order="stroke"'
  var DEFS = '<defs><linearGradient id="gMet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7dde3"/><stop offset=".5" stop-color="#9aa6b2"/><stop offset="1" stop-color="#66727e"/></linearGradient>' +
    '<linearGradient id="gCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a066"/><stop offset=".5" stop-color="#c97b3a"/><stop offset="1" stop-color="#8f531f"/></linearGradient>' +
    '<linearGradient id="gMetH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7dde3"/><stop offset=".5" stop-color="#9aa6b2"/><stop offset="1" stop-color="#66727e"/></linearGradient></defs>'
  /* ===================== 1. THREE-PHASE INDUCTION MOTOR ===================== */
  var HPS = [1, 2, 3, 5, 7.5, 10, 15, 25, 50, 100]
  var FLC = { 208: [4.6, 7.5, 10.6, 16.7, 24.2, 30.8, 46.2, 74.8, 143, 273], 230: [4.2, 6.8, 9.6, 15.2, 22, 28, 42, 68, 130, 248], 460: [2.1, 3.4, 4.8, 7.6, 11, 14, 21, 34, 65, 124], 575: [1.7, 2.7, 3.9, 6.1, 9, 11, 17, 27, 52, 99] }
  var EFFR = [85.5, 86.5, 89.5, 89.5, 91.7, 91.7, 92.4, 93.6, 94.5, 95.4]
  var CODE = ['K', 'J', 'J', 'H', 'H', 'G', 'G', 'G', 'G', 'G'], KVA = [8.5, 7.5, 7.5, 6.7, 6.7, 5.9, 5.9, 5.9, 5.9, 5.9]
  var IMV = { cx: 556, cy: 196 }
  function imCalc(v) {
    var i = Math.max(0, HPS.indexOf(v.hp)), hp = HPS[i], P = v.P, f = v.f, L = v.L / 100, Vp = v.vp / 100, Vr = v.vr
    var FLA = FLC[Vr][i], Vl = Vr * Vp, Ns = 120 * f / P, Ns60 = 7200 / P
    var sr = 0.045 - 0.0075 * Math.log(hp), rpmR = Ns60 * (1 - sr), Tr = 5252 * hp / rpmR
    var rr = Vp / (f / 60), Tmax = 2.5 * Tr * rr * rr, sm = 4.79 * sr * 60 / f
    var T = L * Tr, ratio = T / Tmax, stalled = ratio >= 1, s
    if (stalled) s = 1; else s = ratio <= 0 ? 0 : sm / ratio * (1 - Math.sqrt(1 - ratio * ratio))
    var rpm = stalled ? 0 : Ns * (1 - s), hpo = stalled ? 0 : T * rpm / 5252
    var LRA = KVA[i] * hp * 1000 / (Math.sqrt(3) * Vr) * Vp
    var Ia = stalled ? LRA : FLA * Math.sqrt(Math.pow(0.4 * rr, 2) + Math.pow(0.9 * L / rr, 2)) / 0.985
    var Pout = hpo * 746, Plr = hp * 746 * (1 / (EFFR[i] / 100) - 1), loss = 0.4 * Plr + 0.6 * Plr * Math.pow(Ia / FLA, 2)
    var Pin = Pout + loss, eff = Pin > 0 ? Pout / Pin : 0, pf = Math.min(0.97, Pin / (Math.sqrt(3) * Vl * Ia))
    var rows = [['Synchronous speed Ns = 120 f / P', f1(Ns, 0), 'rpm'], ['Slip', stalled ? 'stalled' : f1(s * 100, 2), stalled ? '' : '%', stalled ? 'bad' : s > 0.06 ? 'warn' : 'good'], ['Rotor speed', f1(rpm, 0), 'rpm'],
      ['Rotor current frequency (slip x f)', stalled ? f : s * f, 'Hz'], ['Shaft torque', f1(stalled ? 0 : T, 1), 'lb-ft'], ['Shaft power', f1(hpo, 2), 'hp'],
      ['Line current', Ia, 'A', Ia / FLA > 1.25 ? 'bad' : Ia / FLA > 1.05 ? 'warn' : 'good'], ['Table FLC (NEC 430.250) at ' + Vr + ' V', FLA, 'A'], ['Line current as % of table FLC', f1(Ia / FLA * 100, 0), '%'],
      ['Input power', Pin, 'W'], ['Efficiency', f1(eff * 100, 1), '%'], ['Power factor', f1(pf, 2), '', pf < 0.5 ? 'warn' : 'good'],
      ['Breakdown torque available', f1(Tmax, 1), 'lb-ft', ratio > 0.85 ? 'warn' : 'good'], ['Locked-rotor current (typical code ' + CODE[i] + ')', LRA, 'A', 'warn']]
    var n = []
    if (stalled) n.push('The load torque is more than the motor can ever produce at this voltage and frequency. It stalls, draws locked-rotor current and will cook the windings in seconds unless protection trips.')
    else if (L > 1) n.push('Overloaded: above 100 percent torque the slip and current climb and the windings heat. Service factor 1.15 allows brief overload, not continuous abuse.')
    if (rr > 1.1) n.push('Volts per hertz is high (' + f1(rr, 2) + ' times normal). The core runs near saturation, so current and heat rise. A VFD lowers voltage along with frequency to prevent this.')
    if (rr < 0.85) n.push('Volts per hertz is low (' + f1(rr, 2) + ' times normal). Flux and breakdown torque fall with the square, so the motor is weak and the current rises for the same load.')
    if (f > 60) n.push('Above 60 Hz the voltage cannot rise further, so you are in the constant-horsepower region: speed goes up, available torque goes down.')
    if (rpm > 3600) n.push('Rotor speed is above 3600 rpm. Check the bearing and rotor speed limits with the manufacturer before running any motor that fast.')
    if (!n.length) n.push('Normal operation. Nameplate FLA is a little lower than the NEC table value; use the nameplate for overload sizing and the table for conductor and short-circuit sizing.')
    return { rows: rows, notes: n, m: { Ns: Ns, s: s, rpm: rpm, FLA: FLA, hp: hp, Vr: Vr, f: f, P: P, Tr: Tr, Tmax: Tmax, sm: sm, rr: rr, T: T, L: L, stalled: stalled, eff: EFFR[i], code: CODE[i], Ia: Ia } }
  }
  var IM_PH = [[90, 0, 1], [270, 0, -1], [210, 1, 1], [30, 1, -1], [330, 2, 1], [150, 2, -1]]
  function imSvg() {
    var cx = IMV.cx, cy = IMV.cy, h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    // end bells (stay in place)
    h += gp('end-bells', '', rc(68, 112, 24, 146, C.fe, C.feD, 5) + rc(54, 156, 38, 58, C.feL, C.feD, 4) + ci(73, 185, 14, '#f1f5f9', C.feD) + rc(306, 112, 24, 146, C.fe, C.feD, 5) + rc(306, 156, 38, 58, C.feL, C.feD, 4) + ci(325, 185, 14, '#f1f5f9', C.feD) +
      ln(80, 118, 80, 252, C.feD, 1, ' opacity=".5"') + ln(318, 118, 318, 252, C.feD, 1, ' opacity=".5"') + tx(64, 106, 'End bells', 12, C.ink, 'end') + tx(334, 106, 'End bell', 12, C.ink))
    // stator core
    var lam = ''
    for (var x = 124; x < 278; x += 7) lam += ln(x, 133, x, 156, C.feD, .6) + ln(x, 214, x, 237, C.feD, .6)
    h += gp('stator-core', '', rc(120, 133, 158, 23, 'url(#gMet)', C.feD) + rc(120, 214, 158, 23, 'url(#gMet)', C.feD) + lam + tx(199, 230, 'Stator core (laminations)', 12, C.ink, 'middle', HALO))
    // stator windings
    h += gp('stator-windings', '0,-30', pa('M120 150 C 94 150 94 220 120 220', 'none', C.cuD, 10) + pa('M120 150 C 94 150 94 220 120 220', 'none', C.cu, 7) + pa('M120 157 C 103 157 103 213 120 213', 'none', C.cuD, 4) +
      pa('M278 150 C 304 150 304 220 278 220', 'none', C.cuD, 10) + pa('M278 150 C 304 150 304 220 278 220', 'none', C.cu, 7) + pa('M278 157 C 295 157 295 213 278 213', 'none', C.cuD, 4) +
      rc(124, 148, 150, 7, 'url(#gCu)', C.cuD) + rc(124, 215, 150, 7, 'url(#gCu)', C.cuD) +
      pa('M284 152 C 290 120 196 130 190 106', 'none', C.cuD, 2) + pa('M284 156 C 292 124 206 132 205 106', 'none', C.cu, 2) + pa('M284 160 C 296 128 216 134 220 106', 'none', C.cuD, 2) +
      tx(6, 244, 'Windings', 12) + ln(40, 238, 98, 206, C.ink, 1))
    // rotor
    var rb = ''
    for (var k = 0; k < 12; k++) rb += ln(122, 185 + 22 * Math.sin(k * 0.5236), 272, 185 + 22 * Math.sin(k * 0.5236 + 0.25), '#7b8794', 3.5, ' id="rb' + k + '" opacity=".6"')
    h += gp('rotor', '0,105', rc(120, 159, 154, 52, 'url(#gMet)', C.feD) + rb + rc(112, 156, 11, 58, C.al, C.feD, 2) + rc(271, 156, 11, 58, C.al, C.feD, 2) + tx(197, 189, 'Rotor (bars + end rings)', 12, C.ink, 'middle', HALO))
    // shaft
    h += gp('shaft', '0,150', rc(8, 178, 360, 14, 'url(#gMet)', C.feD, 2) + rc(14, 175, 34, 4, C.dk, C.dk, 1) + tx(8, 214, 'Shaft and key', 12) + ln(30, 202, 30, 192, C.ink, 1))
    // bearings
    var bearing = function (x) { return rc(x, 162, 24, 4, '#cbd5e1', C.dk) + rc(x, 204, 24, 4, '#cbd5e1', C.dk) + rc(x, 174, 24, 4, '#e2e8f0', C.dk) + rc(x, 192, 24, 4, '#e2e8f0', C.dk) + ci(x + 12, 170, 4, '#f8fafc', C.dk) + ci(x + 12, 200, 4, '#f8fafc', C.dk) }
    h += gp('bearings', '0,150', bearing(61) + bearing(309) + tx(18, 146, 'Bearings', 12))
    // frame (upper half shown)
    var fins = ''
    for (var xx = 98; xx < 296; xx += 11) fins += rc(xx, 100, 6, 11, C.fe, C.feD)
    h += gp('frame', '0,-40', fins + rc(92, 110, 214, 23, '#a9b5c1', C.feD, 4) + tx(250, 126, 'Frame (upper half)', 12, C.ink, 'middle'))
    // terminal box
    h += gp('terminal-box', '0,-78', rc(158, 91, 14, 11, '#475569', C.dk) + rc(172, 84, 66, 26, '#64748b', C.dk, 3) + rc(168, 78, 74, 8, '#475569', C.dk, 2) + ci(190, 97, 4, C.cu, C.cuD) + ci(205, 97, 4, C.cu, C.cuD) + ci(220, 97, 4, C.cu, C.cuD) + tx(154, 98, 'Terminal box', 12, C.ink, 'end'))
    // fan + cowl
    var fan = ''
    for (var j = 0; j < 4; j++) fan += rc(351, 185 + 36 * Math.sin(j * 1.5708) - 3, 12, 6, '#475569', C.dk, 1, ' id="fb' + j + '"')
    h += gp('fan-cowl', '66,0', rc(348, 173, 18, 24, '#64748b', C.dk, 3) + fan + pa('M336 142 L336 132 L396 132 L396 238 L336 238 L336 228', 'none', C.feD, 5) + rc(334, 132, 64, 10, '#aab6c3', C.feD, 3) + rc(334, 228, 64, 10, '#aab6c3', C.feD, 3) + rc(392, 132, 8, 106, '#aab6c3', C.feD, 2) +
      ln(393, 150, 399, 150, C.dk, 2) + ln(393, 165, 399, 165, C.dk, 2) + ln(393, 180, 399, 180, C.dk, 2) + ln(393, 195, 399, 195, C.dk, 2) + ln(393, 210, 399, 210, C.dk, 2) + ln(393, 225, 399, 225, C.dk, 2) + tx(366, 256, 'Fan + cowl', 12, C.ink, 'middle'))
    // nameplate
    h += gp('nameplate', '', rc(478, 6, 156, 122, '#dfe4ea', C.feD, 6) + ci(488, 16, 2.5, C.feD) + ci(624, 16, 2.5, C.feD) + ci(488, 118, 2.5, C.feD) + ci(624, 118, 2.5, C.feD) + tx(556, 26, '3-PHASE INDUCTION', 11, C.ink, 'middle', ' font-weight="700"') +
      tx(492, 44, 'HP 10    RPM 1750', 12, C.ink, '', ' id="np1"') + tx(492, 60, 'V 460    A 14.0', 12, C.ink, '', ' id="np2"') + tx(492, 76, 'HZ 60  PH 3  SF 1.15', 12, C.ink, '', ' id="np3"') + tx(492, 92, 'CODE G   INS CL F', 12, C.ink, '', ' id="np4"') + tx(492, 108, 'DES B  AMB 40C  EFF 91.7', 11, C.ink, '', ' id="np5"'))
    // end view inset (decoration)
    var ev = ci(cx, cy, 62, '#aab6c3', C.feD) + ci(cx, cy, 44, '#f1f5f9', C.feD)
    for (var a = 0; a < 360; a += 30) { var q = pos(cx, cy, 53, a); ev += ci(q[0].toFixed(1), q[1].toFixed(1), 4.2, '#e2e8f0', C.feD, ' opacity=".7"') }
    IM_PH.forEach(function (p, idx) { var q = pos(cx, cy, 53, p[0]); ev += ci(q[0].toFixed(1), q[1].toFixed(1), 5.4, PH[p[1]], '#fff', ' id="sl' + idx + '" opacity=".4"') + tx(q[0].toFixed(1), (q[1] + 4).toFixed(1), '', 11, '#fff', 'middle', ' id="sg' + idx + '"') })
    ev += '<g id="rotv">' + ci(cx, cy, 38, '#cbd5e1', C.feD)
    for (var b = 0; b < 12; b++) { var qb = pos(cx, cy, 31, b * 30); ev += ci(qb[0].toFixed(1), qb[1].toFixed(1), b === 0 ? 4.6 : 3, b === 0 ? '#f59e0b' : '#7b8794', '#475569', ' id="bar' + b + '"') }
    ev += ci(cx, cy, 8, '#64748b', C.dk) + ln(cx, cy, cx + 20, cy, C.dk, 2) + '</g>'
    ev += '<g id="fld"><g id="polem"></g><line id="farrow" x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 34) + '" y2="' + cy + '" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><polygon points="' + (cx + 40) + ',' + cy + ' ' + (cx + 30) + ',' + (cy - 6) + ' ' + (cx + 30) + ',' + (cy + 6) + '" fill="#f59e0b"/></g>'
    ev += tx(cx, 270, 'End view: rotating field', 12, C.ink, 'middle')
    h += '<g>' + ev + '</g>'
    // torque speed chart
    h += '<g><rect x="482" y="278" width="152" height="136" rx="6" fill="#f8fafc" stroke="#cbd5e1"/><path id="tsc" d="" fill="none" stroke="' + C.bl + '" stroke-width="2"/><line id="tsl" x1="496" x2="624" y1="380" y2="380" stroke="' + C.rd + '" stroke-dasharray="3 3"/><circle id="tsp" cx="620" cy="380" r="5" fill="' + C.rd + '" stroke="#fff"/>' +
      '<line x1="496" y1="296" x2="496" y2="394" stroke="#64748b"/><line x1="496" y1="394" x2="626" y2="394" stroke="#64748b"/>' + tx(560, 296, 'Torque vs speed', 11, C.ink, 'middle') + tx(496, 408, '0', 10) + tx(626, 408, 'Ns', 10, C.ink, 'end') + tx(560, 408, 'speed', 10, C.ink, 'middle') + '</g>'
    return h + '</svg>'
  }
  PARTS.add({
    id: 'induction-motor-3ph', group: G, name: 'Three-phase induction motor (squirrel cage)',
    tag: 'The workhorse of industry: three-phase power makes a rotating magnetic field that drags a simple cage rotor around, with no brushes and no wires to the rotor.',
    keywords: 'induction motor squirrel cage three phase slip synchronous speed rotating field nameplate service factor locked rotor code letter fla torque speed hp',
    svg: imSvg(),
    parts: [
      { id: 'frame', name: 'Frame (housing)', what: 'The cast iron, aluminum or rolled steel shell around the stator, usually with cooling fins. This drawing shows the upper half only so you can see inside.', does: 'Holds the stator core in place, carries the mounting feet, and spreads heat from the windings to the air. On a totally enclosed fan-cooled (TEFC) motor the fan blows air over the fins.', look: 'NEMA frame numbers (143T, 215T, 256T and so on) set the shaft height and foot pattern, so a replacement with the same frame bolts straight on. Clogged fins are a common reason for a hot motor.' },
      { id: 'terminal-box', name: 'Terminal box (conduit box)', what: 'A bolted-on box on the frame where the motor leads meet the supply conductors.', does: 'Protects the connections and holds the lead lugs. The T1 to T9 or T12 leads are tied here to set the voltage and starting method.', look: 'Open it to read the connection diagram on the nameplate or lid. Check for moisture, burned lugs and pinched lead insulation. The NEC requires the housing to be of adequate size for the connections (Article 430).', calc: 'Reverse rotation: swap any two supply leads' },
      { id: 'stator-core', name: 'Stator core (laminations)', what: 'A stack of thin insulated steel sheets pressed into a ring, with slots cut around the inside.', does: 'Gives the magnetic flux an easy path. Thin, varnish-coated sheets stop large eddy currents from circulating in the iron and wasting power.', look: 'You see the lamination stack through the end bell gap or when the rotor is out. Burned or blue spots on the iron mean a serious fault such as a rotor rub or shorted laminations.' },
      { id: 'stator-windings', name: 'Stator windings', what: 'Three phase groups of insulated copper magnet wire laid in the stator slots, with end turns bulging out each side.', does: 'When three-phase current flows, the three windings add up to a magnetic field that rotates around the bore at synchronous speed: Ns = 120 × f ÷ P.', look: 'Dark brown or black, brittle varnish, a burnt smell and low megger readings are signs of insulation breakdown. Each phase should measure the same low resistance, within a few percent.', calc: 'Ns = 120 × f ÷ poles' },
      { id: 'rotor', name: 'Rotor (squirrel cage)', what: 'A laminated steel cylinder with aluminum or copper bars through it, shorted together at both ends by end rings. The bars form a shape like an exercise wheel cage.', does: 'The rotating field cuts the bars and induces current in them. That current makes its own field, and the two fields pull on each other to create torque. The rotor must turn slower than the field, otherwise nothing is induced. That difference is slip.', look: 'Cracked end rings or broken bars show up as slow starts, low speed, pulsing current and a growling sound. The bars are slightly skewed to keep the motor quiet.', calc: 'Slip s = (Ns - N) ÷ Ns' },
      { id: 'shaft', name: 'Shaft and key', what: 'A hardened steel bar carrying the rotor, with a keyway at the drive end.', does: 'Transfers torque to the load through a coupling, pulley or gearbox, and keeps the rotor centered in the bore.', look: 'A bent shaft, worn keyway or scored bearing seat means the motor needs a shop rebuild. Misalignment with the driven load is the usual root cause of shaft and bearing damage.', calc: 'Torque lb-ft = 5252 × hp ÷ rpm' },
      { id: 'bearings', name: 'Bearings', what: 'Ball or roller bearings, one at each end bell, pressed onto the shaft. Many are sealed; larger motors have grease fittings.', does: 'Hold the rotor spinning smoothly with a very small air gap between rotor and stator.', look: 'Bearings are the number one failure point. Too little grease, too much grease, contamination, misalignment and shaft currents from a VFD all kill them. Listen for a rumble or squeal; infrared thermometers and vibration meters catch trouble early.' },
      { id: 'end-bells', name: 'End bells (end shields)', what: 'Two machined covers bolted to each end of the frame. They contain the bearing housings.', does: 'Locate the rotor exactly in the center of the stator bore and close the motor up. Total accuracy here keeps the air gap even.', look: 'The drive-end bell is on the shaft output side; the fan-end bell is opposite. Do not mix them up on reassembly; the grease passages and drain plugs are positioned for each end.' },
      { id: 'fan-cowl', name: 'Cooling fan and cowl', what: 'A plastic or metal fan on the shaft at the non-drive end, covered by a perforated cowl.', does: 'Pulls outside air along the frame fins. Motor speed sets the airflow, so a motor slowed by a VFD has less cooling at the same load.', look: 'A cracked fan, a blocked cowl or a missing cowl screen causes overheating. Turning an inverter-fed motor down to low speed under full torque often needs an external blower.' },
      { id: 'nameplate', name: 'Nameplate', what: 'A metal plate riveted to the frame with the motor rating.', does: 'Gives voltage, full-load amps (FLA), horsepower, rpm, frequency, phases, service factor, insulation class, ambient, frame size, NEMA design letter and the locked-rotor code letter.', look: 'Always read it before you wire, size overloads or replace a motor. Overload relays are sized from nameplate FLA; conductors and short-circuit protection are sized from the NEC tables (NEC 430.6).', calc: 'Locked-rotor kVA per hp is set by the code letter' }
    ],
    controls: [
      { id: 'P', label: 'Poles', type: 'select', val: 4, opts: [[2, '2 poles'], [4, '4 poles'], [6, '6 poles'], [8, '8 poles'], [12, '12 poles']] },
      { id: 'f', label: 'Supply frequency', min: 10, max: 120, step: 1, val: 60, unit: 'Hz' },
      { id: 'hp', label: 'Motor size', type: 'select', val: 10, opts: HPS.map(function (h) { return [h, h + ' hp'] }) },
      { id: 'L', label: 'Load (percent of rated torque)', min: 0, max: 150, step: 1, val: 75, unit: '%' },
      { id: 'vp', label: 'Supply voltage vs rated', min: 70, max: 110, step: 1, val: 100, unit: '%' },
      { id: 'vr', label: 'Rated voltage', type: 'select', val: 460, opts: [[208, '208 V'], [230, '230 V'], [460, '460 V'], [575, '575 V']] }
    ],
    calc: imCalc,
    draw: function (svg, v, res, t) {
      var m = res.m, cx = IMV.cx, cy = IMV.cy, dt = Math.max(0, Math.min(0.1, t - (svg._t == null ? t : svg._t))); svg._t = t
      svg._af = (svg._af || 0) + dt * m.Ns * 6 * 0.012; svg._ar = (svg._ar || 0) + dt * m.rpm * 6 * 0.012
      var af = svg._af, ar = svg._ar, th = af * m.P / 2 * Math.PI / 180
      at($(svg, 'fld'), 'transform', 'rotate(' + (-af).toFixed(1) + ' ' + cx + ' ' + cy + ')'); at($(svg, 'rotv'), 'transform', 'rotate(' + (-ar).toFixed(1) + ' ' + cx + ' ' + cy + ')')
      var cur = [Math.cos(th), Math.cos(th - 2.0944), Math.cos(th + 2.0944)]
      IM_PH.forEach(function (p, k) { var i = cur[p[1]] * p[2]; at($(svg, 'sl' + k), 'opacity', (0.25 + 0.75 * Math.abs(i)).toFixed(2)); var tg = $(svg, 'sg' + k); if (tg) tg.textContent = Math.abs(i) < 0.15 ? '' : i > 0 ? '•' : '×' })
      var pm = $(svg, 'polem'), n = m.P, h = ''
      if (pm.getAttribute('data-n') !== String(n)) { for (var q = 0; q < n; q++) { var a = q * 360 / n, p1 = pos(cx, cy, 36, a); h += '<circle cx="' + p1[0].toFixed(1) + '" cy="' + p1[1].toFixed(1) + '" r="4.5" fill="' + (q % 2 ? '#2563eb' : '#dc2626') + '" stroke="#fff" opacity=".9"/>' } pm.innerHTML = h; pm.setAttribute('data-n', String(n)) }
      for (var b = 0; b < 12; b++) at($(svg, 'bar' + b), 'fill', b === 0 ? '#f59e0b' : 'rgb(' + Math.round(123 + 120 * Math.min(1, m.s * 8)) + ',' + Math.round(135 - 40 * Math.min(1, m.s * 8)) + ',' + Math.round(148 - 100 * Math.min(1, m.s * 8)) + ')')
      for (var k = 0; k < 12; k++) { var an = ar * Math.PI / 180 + k * 0.5236, y1 = 185 + 22 * Math.sin(an), y2 = 185 + 22 * Math.sin(an + 0.25), e = $(svg, 'rb' + k); at(e, 'y1', y1.toFixed(1)); at(e, 'y2', y2.toFixed(1)); at(e, 'opacity', (0.15 + 0.7 * Math.max(0, Math.cos(an))).toFixed(2)) }
      for (var j = 0; j < 4; j++) { var aj = ar * Math.PI / 180 + j * 1.5708, e2 = $(svg, 'fb' + j); at(e2, 'y', (185 + 36 * Math.sin(aj) - 3).toFixed(1)); at(e2, 'opacity', (0.3 + 0.7 * Math.max(0, Math.cos(aj))).toFixed(2)) }
      var np = function (id, s) { var e = $(svg, id); if (e) e.textContent = s }
      np('np1', 'HP ' + m.hp + '    RPM ' + Math.round(7200 / m.P * (1 - (0.045 - 0.0075 * Math.log(m.hp))))); np('np2', 'V ' + m.Vr + '    A ' + f1(m.FLA * 0.92, 1)); np('np3', 'HZ 60  PH 3  SF 1.15'); np('np4', 'CODE ' + m.code + '   INS CL F'); np('np5', 'DES B  AMB 40C  EFF ' + m.eff)
      var x0 = 496, w = 128, y0 = 394, hh = 92, pts = [], Tl = 0.84 * m.Tr * m.rr * m.rr, ymax = 3.2 * m.Tr * Math.max(0.5, m.rr * m.rr)
      for (var s = 1; s >= 0.0015; s -= (s > 0.3 ? 0.04 : s > 0.05 ? 0.01 : 0.003)) { var T = m.Tmax * 2 / (s / m.sm + m.sm / s) + Tl * s * s * s; pts.push((x0 + w * (1 - s)).toFixed(1) + ',' + (y0 - hh * Math.min(1, T / ymax)).toFixed(1)) }
      at($(svg, 'tsc'), 'd', 'M' + pts.join(' L')); var py = y0 - hh * Math.min(1, m.T / ymax); at($(svg, 'tsl'), 'y1', py.toFixed(1)); at($(svg, 'tsl'), 'y2', py.toFixed(1)); at($(svg, 'tsp'), 'cx', (x0 + w * (1 - Math.min(1, m.s))).toFixed(1)); at($(svg, 'tsp'), 'cy', Math.max(298, py).toFixed(1))
    },
    formulas: [
      { name: 'Synchronous speed', eq: 'Ns = 120 × f ÷ P', vars: 'Ns in rpm, f in hertz, P number of poles', why: 'The rotating field makes one trip around the stator for every two poles per cycle. More poles means a slower field; more frequency means a faster one. This is the speed a motor would reach with no load and no losses, which it never quite does.', ex: '4 poles on 60 Hz: 120 × 60 ÷ 4 = 1800 rpm. 2 poles gives 3600, 6 poles 1200, 8 poles 900.' },
      { name: 'Slip', eq: 's = (Ns - N) ÷ Ns   N = Ns × (1 - s)', vars: 'N rotor speed in rpm; s as a fraction', why: 'Slip is how far the rotor lags the field. It is the whole reason an induction motor works: the lag is what cuts the bars and induces rotor current. More load means more slip.', ex: 'A nameplate that reads 1750 rpm on a 4-pole 60 Hz motor: (1800 - 1750) ÷ 1800 = 0.0278, or 2.8 percent.' },
      { name: 'Rotor frequency', eq: 'fr = s × f', vars: 'fr in hertz', why: 'The rotor sees the field slip past at only a few cycles per second at full load. At the instant of starting (slip = 1) the rotor sees the full line frequency, which is why starting current is so high.', ex: '2.8 percent slip on 60 Hz: 1.7 Hz in the rotor.' },
      { name: 'Torque from horsepower', eq: 'T (lb-ft) = 5252 × hp ÷ rpm', vars: 'T in pound-feet. Metric: T (N·m) = 9.549 × kW × 1000 ÷ rpm', why: 'Horsepower is torque times speed. At a given power a slower motor has more torque, which is why a 1200 rpm motor is physically bigger than a 3600 rpm motor of the same hp.', ex: '10 hp at 1750 rpm: 5252 × 10 ÷ 1750 = 30.0 lb-ft.' },
      { name: 'Three-phase current', eq: 'I = hp × 746 ÷ (√3 × V × efficiency × power factor)', vars: 'V line-to-line volts', why: 'Tells you what the motor draws from the line at full load, and why a motor drawing more than its nameplate is overloaded, unbalanced or at the wrong voltage.', ex: '10 hp, 460 V, 91.7 percent, power factor 0.84: 7460 ÷ (1.732 × 460 × 0.917 × 0.84) = 12.2 A. The NEC table value for the same motor is 14 A.' },
      { name: 'Locked-rotor current from code letter', eq: 'LRA = kVA per hp × hp × 1000 ÷ (√3 × V)', vars: 'kVA per hp comes from the code letter, for example G is 5.6 to 6.29', why: 'The code letter on the nameplate tells you the starting kVA per horsepower, so you can predict inrush for breaker, generator and starter selection. Letters run from A (lowest) up to V.', ex: '10 hp, code G (about 5.9): 5.9 × 10 × 1000 ÷ (1.732 × 460) = 74 A, roughly 5 to 6 times full-load current.' },
      { name: 'Voltage and torque', eq: 'Torque is proportional to V²', vars: 'at fixed frequency and slip', why: 'Torque depends on the square of the applied voltage. A long run of undersized wire or a weak supply can leave a motor too weak to start or to carry its load.', ex: 'At 90 percent voltage the torque is 0.9 × 0.9 = 81 percent of normal.' },
      { name: 'Speed-torque shape (approximation)', eq: 'T ÷ Tmax = 2 ÷ (s ÷ sb + sb ÷ s)', vars: 'sb slip at breakdown torque Tmax', why: 'Near full load the curve is nearly a straight line: a small change in slip makes a large change in torque. The curve peaks at breakdown torque, then drops. Past that point the motor stalls.', ex: 'Tmax is 2.5 times full-load torque on a typical Design B motor, so the slip at full load is about a fifth of the breakdown slip.' }
    ],
    variations: [
      { name: 'Speed by pole count', text: 'Same frame, different winding: 2 poles gives 3600 rpm synchronous, 4 poles 1800, 6 poles 1200, 8 poles 900. The nameplate speed is a little under these. Lower speed means more torque for the same hp.', set: { P: 6 } },
      { name: 'Run it on a VFD (30 Hz)', text: 'A variable frequency drive changes f (and V with it, to keep volts per hertz constant) and so changes Ns. Here, f is 30 Hz with the voltage not lowered, so you can see why the drive must lower voltage with frequency: the flux is too strong.', set: { f: 30, P: 4 } },
      { name: 'Overloaded motor', text: 'At 150 percent torque the slip climbs and current goes well over the FLA. Without overload protection the winding heat will cut insulation life quickly.', set: { L: 150 } },
      { name: 'Low supply voltage (undersized feeder)', text: 'At 85 percent voltage torque is only 72 percent of normal and the current for the same load rises. Motors often fail to start this way, or run hot.', set: { vp: 85, L: 100 } },
      { name: 'NEMA design letters', text: 'Design B is the general-purpose motor (about 150 percent starting torque and 5 to 6 times locked-rotor current). Design C has higher starting torque for loaded conveyors and compressors. Design D has very high slip, for punch presses and hoists. Design A has high breakdown torque and higher inrush.' },
      { name: 'Wound-rotor (slip-ring) induction motor', text: 'The rotor has three real windings brought out to slip rings. Resistors in the rotor circuit give a high starting torque with a low starting current, then are shorted out. Rare today, replaced by VFDs.' },
      { name: 'Inverter-duty and premium-efficiency', text: 'Inverter-duty motors have better insulation to survive fast voltage edges from a VFD, and often insulated bearings or a shaft grounding ring. Premium-efficiency motors use more copper and better steel, so they run cooler, but they draw a slightly higher starting current.' }
    ],
    field: [
      'Read the nameplate first: voltage, FLA, service factor, insulation class, code letter and connection diagram. Size overloads from the nameplate FLA (NEC 430.6(A)(2) and 430.32); size conductors and short-circuit protection from the NEC full-load current table (NEC 430.6(A)(1), 430.22, 430.52 and Table 430.250).',
      'To reverse rotation on a three-phase motor, swap any two of the three supply leads. The motor does not care which two. Always bump-test an uncoupled motor, and lock out before touching the leads.',
      'Megger test: disconnect the motor from the drive or starter, test each winding to frame. A common rule of thumb is at least 1 megohm per kV of rating plus 1 megohm, and many shops want 100 megohms or more on a healthy low-voltage motor. Trend the readings over time; a falling trend matters more than one number.',
      'Check winding resistance with a low-ohm meter: all three phases should match within about 5 percent. A mismatch means a shorted turn or a bad connection. A normal ohm reading does not prove a good winding; turn-to-turn shorts hide.',
      'Single-phasing (one phase lost) is a top reason for burned-up motors. The motor keeps running on two phases, draws about 1.7 times more current in the remaining legs, and cooks. Overloads sized right and a phase-loss relay protect against it.',
      'Voltage unbalance of just 3 percent can cause 18 to 30 percent current unbalance and heat the motor severely. Measure line voltage at the motor under load.',
      'Bearing failure shows as noise, heat at the end bell and vibration. Over-greasing is as bad as under-greasing: grease heats and cooks, and pushes into the windings.',
      'Insulation class (A 105, B 130, F 155, H 180 degrees C) is a limit on the hot-spot temperature. A common rule: each 10 degrees C over rating roughly halves insulation life.',
      'VFD-duty: use inverter-duty motors on drives, keep the leads short, use VFD-rated cable, ground properly and consider shaft grounding rings or insulated bearings to stop fluting damage.',
      'Locked rotor: a stalled motor draws 5 to 8 times FLA and burns up in seconds. If an overload trips repeatedly, find the mechanical cause. Do not just raise the setting.'
    ],
    tour: [
      { title: 'What an induction motor is', focus: ['frame', 'stator-core', 'rotor'], explode: 0, zoom: false, text: 'The three-phase induction motor is the most common electric motor in the world. It has only two main assemblies: a stationary stator that connects to the supply, and a rotor that connects to nothing. The rotor turns because of a magnetic field the stator creates, which is why there are no brushes to wear out.' },
      { title: 'Opening it up', focus: ['frame', 'terminal-box', 'stator-windings'], explode: 70, zoom: false, text: 'Pull the pieces apart and you see the frame with its cooling fins, the terminal box on top where the supply connects, and the stator windings inside. The terminal box is where you work as an electrician. The rest is mostly the shop\'s job.' },
      { title: 'The stator makes a rotating field', focus: ['stator-core', 'stator-windings'], explode: 70, text: 'The stator core is a stack of thin steel sheets. Copper windings sit in its slots, in three groups. Three-phase power peaks in each group one third of a cycle apart, so the combined magnetic field does not just pulse. It rotates. Watch the end view on the right of the drawing. At sixty hertz on a four-pole motor, that field makes thirty turns every second.' },
      { title: 'The rotor chases the field', focus: ['rotor'], explode: 70, text: 'The rotor is a steel cylinder with aluminum or copper bars connected by end rings. As the field sweeps over the bars it induces current in them, and that current creates the rotor\'s own magnetic field. The two fields pull together and the rotor follows. It can never quite catch up, because if it did there would be nothing to induce. That small lag is called slip.' },
      { title: 'Speed, slip and the sliders', focus: ['rotor', 'stator-windings'], explode: 0, zoom: false, text: 'Try the sliders. Synchronous speed equals one hundred twenty times the frequency divided by the number of poles. Raise the load and slip grows a little, so the rpm falls a little. A four-pole motor on sixty hertz runs about eighteen hundred rpm unloaded and about seventeen fifty at full load.' },
      { title: 'Shaft, bearings and end bells', focus: ['shaft', 'bearings', 'end-bells'], explode: 100, text: 'The shaft carries the torque out to the load. Ball bearings in the end bells hold the rotor so it spins in the middle of the stator with a gap as small as a few hundredths of an inch. Bearings are the most common failure in a healthy winding, so grease them correctly and align the coupling.' },
      { title: 'Fan, cowl and cooling', focus: ['fan-cowl', 'frame'], explode: 100, text: 'On a totally enclosed motor, a fan on the back of the shaft blows air over the fins on the frame. The cowl guides the air. If the fins get clogged, or a drive slows the fan down while the motor stays loaded, the windings get hot and insulation ages fast.' },
      { title: 'The nameplate', focus: ['nameplate'], explode: 0, zoom: false, text: 'Everything you need is on the nameplate: volts, full-load amps, horsepower, rpm, service factor, insulation class and the code letter for starting current. Overload relays are set from this plate. Conductors and short-circuit protection come from the NEC tables, so you need both.' },
      { title: 'How it fails and how to spot it', focus: ['bearings', 'stator-windings', 'rotor'], explode: 100, text: 'Most motors die from heat, bearings, or a lost phase. Look for discolored windings and a burnt smell, listen for noisy bearings, and check all three line currents. A megger test from winding to frame tells you how healthy the insulation is before it fails.' }
    ],
    summary: [
      'Three-phase current in the stator makes a rotating magnetic field with speed Ns = 120 × f ÷ P.',
      'The rotor is induced, not connected. It always lags the field; that lag is slip, about 2 to 5 percent at full load.',
      'Torque goes with voltage squared. Low voltage means weak torque and high current.',
      'A stalled or locked rotor draws roughly 5 to 8 times full-load current. Overload and short-circuit protection are chosen with the NEC motor rules (Article 430).',
      'Swap any two leads to reverse. Check bearings, balance of the three line currents and winding insulation to find trouble early.'
    ],
    quiz: [
      { q: 'What is the synchronous speed of a 6-pole motor on 60 Hz?', opts: ['900 rpm', '1200 rpm', '1800 rpm', '3600 rpm'], a: 1, why: 'Ns = 120 × 60 ÷ 6 = 1200 rpm.' },
      { q: 'A 4-pole motor on 60 Hz turns at 1740 rpm under load. What is its slip?', opts: ['1.7 percent', '3.3 percent', '5 percent', '0.33 percent'], a: 1, why: '(1800 - 1740) ÷ 1800 = 0.0333, or 3.3 percent.' },
      { q: 'How do you reverse a three-phase induction motor?', opts: ['Swap the two leads of any one phase of the motor winding only', 'Swap any two of the three supply leads', 'Reverse polarity of the supply', 'Change the frequency'], a: 1, why: 'Swapping any two of the three lines reverses the phase sequence, so the field turns the other way.' },
      { q: 'Supply voltage sags to 80 percent of the rating. Starting and breakdown torque are about...', opts: ['80 percent', '64 percent', '90 percent', '50 percent'], a: 1, why: 'Torque goes with the square of voltage: 0.8 × 0.8 = 0.64.' },
      { q: 'What does the code letter on a motor nameplate tell you?', opts: ['The insulation class', 'The frame size', 'Locked-rotor kVA per horsepower', 'The service factor'], a: 2, why: 'The code letter groups motors by starting kVA per hp. Letter A is the lowest and V is the highest.' },
      { q: 'A 10 hp, 460 V three-phase motor has what NEC Table 430.250 full-load current?', opts: ['11 A', '14 A', '21 A', '28 A'], a: 1, why: 'The table gives 14 A at 460 V (28 A at 230 V) for 10 hp.' }
    ],
    assume: [
      'Torque-speed curve is a smooth Design B-style model: breakdown 250 percent, locked-rotor torque 150 percent, rated slip estimated from horsepower. Real curves vary by design and manufacturer.',
      'Current, efficiency and power factor are simple models fitted to typical premium-efficiency motors; real values differ by motor and should come from the nameplate or data sheet.',
      'Full-load current is the NEC Table 430.250 value (used for conductor and protection sizing). A real nameplate FLA is usually a little lower. The nameplate in the drawing shows about 92 percent of the table value as an example.',
      'Locked-rotor code letters per horsepower size are typical, not guaranteed. The code letter table is taken from NEMA MG 1.',
      'The animation runs much slower than the true speed so you can see the field turn; the relative lag between field and rotor is accurate.'
    ],
    refs: [
      { t: 'NEMA MG 1, Motors and Generators (locked-rotor code letters, insulation classes, design letters)', u: 'https://www.nema.org/standards/view/motors-and-generators' },
      { t: 'Locked rotor design code letters and kVA per hp ranges (Engineering ToolBox)', u: 'https://www.engineeringtoolbox.com/locked-rotor-code-d_917.html' },
      { t: 'Three-phase full-load current table (NEC Table 430.250 values, Elliott Electric reference)', u: 'https://static.elliottelectric.com/StaticPages/ElectricalReferences/ElectricalTables/FullLoad_Current.aspx' },
      { t: 'NFPA 70 (2023 National Electrical Code), Article 430 Motors, Motor Circuits and Controllers (430.6, 430.22, 430.32, 430.52, Table 430.250)', u: 'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70' },
      { t: 'IEEE Std 43, Recommended Practice for Testing Insulation Resistance of Electric Machinery', u: 'https://standards.ieee.org/ieee/43/190/' }
    ]
  })
  /* ===================== 2. MOTOR LEADS AND CONNECTIONS ===================== */
  var LX = [110, 200, 290], LY = [100, 175, 250, 325], S3 = Math.sqrt(3)
  var NC = { L1: '#7a4a21', L2: '#ea580c', L3: '#ca8a04', star: '#475569', tie: '#7c3aed' }
  var CONN = {
    1: { n: '3-lead, single voltage (wye connected inside)', ext: [1, 2, 3], int: [4, 5, 6], L: [[1], [2], [3]], ties: [], stars: [], istars: [[4, 5, 6]], fac: 1 / S3, des: 460 / S3, np: '460', nl: 3, I: '14 A on 460 V (10 hp)', how: 'Nothing to reconnect. Swap any two line leads to reverse.' },
    2: { n: '6-lead wye-start, delta-run: START step (wye)', ext: [1, 2, 3, 4, 5, 6], int: [], L: [[1], [2], [3]], ties: [], stars: [[4, 5, 6]], istars: [], fac: 1 / S3, des: 460, np: '460 (wye-delta)', nl: 6, I: 'about 1/3 of the delta-start inrush', how: 'T4, T5, T6 tied together. Each coil sees only 58 percent of line voltage, so line current and torque are about one third. Switch to delta after the motor accelerates.', start: true },
    3: { n: '6-lead wye-start, delta-run: RUN step (delta)', ext: [1, 2, 3, 4, 5, 6], int: [], L: [[1, 6], [2, 4], [3, 5]], ties: [], stars: [], istars: [], fac: 1, des: 460, np: '460 (wye-delta)', nl: 6, I: '14 A on 460 V (10 hp)', how: 'Delta: T1 with T6, T2 with T4, T3 with T5, each pair to one line. The three windings are joined end to end in a triangle.' },
    4: { n: '9-lead wye, HIGH voltage (series)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9], int: [10, 11, 12], L: [[1], [2], [3]], ties: [[4, 7], [5, 8], [6, 9]], stars: [], istars: [[10, 11, 12]], fac: 1 / (2 * S3), des: 460 / (2 * S3), np: '230 / 460', nl: 9, I: '14 A on 460 V (10 hp)', how: 'Tie 4 to 7, 5 to 8, and 6 to 9. Line leads go to T1, T2, T3. The two coils of each phase are in series.' },
    5: { n: '9-lead wye, LOW voltage (parallel)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9], int: [10, 11, 12], L: [[1, 7], [2, 8], [3, 9]], ties: [], stars: [[4, 5, 6]], istars: [[10, 11, 12]], fac: 1 / S3, des: 460 / (2 * S3), np: '230 / 460', nl: 9, I: '28 A on 230 V (10 hp)', how: 'Line L1 to T1 and T7, L2 to T2 and T8, L3 to T3 and T9. Tie T4, T5, T6 together. The two coils of each phase are in parallel.' },
    6: { n: '12-lead wye, HIGH voltage (series)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], int: [], L: [[1], [2], [3]], ties: [[4, 7], [5, 8], [6, 9]], stars: [[10, 11, 12]], istars: [], fac: 1 / (2 * S3), des: 460 / (2 * S3), np: '230 / 460', nl: 12, I: '14 A on 460 V (10 hp)', how: 'Tie 4-7, 5-8, 6-9 in pairs, and tie 10, 11, 12 together as the star point. Line to T1, T2, T3.' },
    7: { n: '12-lead wye, LOW voltage (parallel)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], int: [], L: [[1, 7], [2, 8], [3, 9]], ties: [], stars: [[4, 5, 6, 10, 11, 12]], istars: [], fac: 1 / S3, des: 460 / (2 * S3), np: '230 / 460', nl: 12, I: '28 A on 230 V (10 hp)', how: 'Line L1 to T1 and T7, L2 to T2 and T8, L3 to T3 and T9. Tie T4, T5, T6, T10, T11, T12 all together.' },
    8: { n: '12-lead delta, HIGH voltage (series)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], int: [], L: [[1, 12], [2, 10], [3, 11]], ties: [[4, 7], [5, 8], [6, 9]], stars: [], istars: [], fac: 0.5, des: 230, np: '230 / 460 (delta)', nl: 12, I: '14 A on 460 V (10 hp)', how: 'Tie 4-7, 5-8, 6-9. L1 to T1 and T12, L2 to T2 and T10, L3 to T3 and T11.' },
    9: { n: '12-lead delta, LOW voltage (parallel)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], int: [], L: [[1, 6, 7, 12], [2, 4, 8, 10], [3, 5, 9, 11]], ties: [], stars: [], istars: [], fac: 1, des: 230, np: '230 / 460 (delta)', nl: 12, I: '28 A on 230 V (10 hp)', how: 'L1 to T1, T6, T7 and T12. L2 to T2, T4, T8 and T10. L3 to T3, T5, T9 and T11. No separate ties.' },
    10: { n: 'Part-winding start, STEP 1 (first half-winding only)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9], int: [10, 11, 12], L: [[1], [2], [3]], ties: [], stars: [[4, 5, 6]], istars: [[10, 11, 12]], fac: 1 / S3, des: 460 / (2 * S3), np: '230 (part-winding)', nl: 9, I: 'about 60 percent of normal starting current', how: 'Only T1, T2, T3 are energized (T4, T5, T6 tied). T7, T8, T9 stay open for the first step, then the second contactor adds them after a short delay. NEC 430.4 covers the overload protection of part-winding motors.', start: true },
    11: { n: 'Part-winding start, STEP 2 (both half-windings)', ext: [1, 2, 3, 4, 5, 6, 7, 8, 9], int: [10, 11, 12], L: [[1, 7], [2, 8], [3, 9]], ties: [], stars: [[4, 5, 6]], istars: [[10, 11, 12]], fac: 1 / S3, des: 460 / (2 * S3), np: '230 (part-winding)', nl: 9, I: '28 A on 230 V (10 hp)', how: 'The second half-winding (T7, T8, T9) joins the first. The motor now runs as a normal low-voltage parallel wye.' }
  }
  function ldTerm(n) { return [LX[(n - 1) % 3], LY[Math.floor((n - 1) / 3)]] }
  function ldNet(list, col) {
    var d = '', i, pts = list.slice().sort(function (a, b) { return a - b }), all = []
    for (var k = 1; k <= 12; k++) all.push(k)
    for (i = 0; i + 1 < pts.length; i++) {
      var p = ldTerm(pts[i]), q = ldTerm(pts[i + 1]), bend = null, best = 15
      all.forEach(function (r) { if (r === pts[i] || r === pts[i + 1]) return; var t = ldTerm(r), dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy, u = Math.max(0, Math.min(1, ((t[0] - p[0]) * dx + (t[1] - p[1]) * dy) / L2)), cx = p[0] + u * dx, cy = p[1] + u * dy, dd = Math.sqrt(Math.pow(t[0] - cx, 2) + Math.pow(t[1] - cy, 2)); if (dd < best) { best = dd; bend = t } })
      d += 'M' + p[0] + ' ' + p[1]
      if (bend) { var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = -(q[1] - p[1]), ny = q[0] - p[0], nl = Math.sqrt(nx * nx + ny * ny) || 1; nx /= nl; ny /= nl; var sg = ((mx - bend[0]) * nx + (my - bend[1]) * ny) >= 0 ? 1 : -1; d += ' Q' + (mx + sg * nx * 46).toFixed(0) + ' ' + (my + sg * ny * 46).toFixed(0) + ' ' + q[0] + ' ' + q[1] } else d += ' L' + q[0] + ' ' + q[1]
    }
    return pa(d, 'none', '#fff', 9, ' stroke-linecap="round" opacity=".9"') + pa(d, 'none', col, 5, ' stroke-linecap="round"')
  }
  function ldNets(cn) {
    var h = ''
    cn.istars.forEach(function (s) { h += pa(ldNet(s, '#999').match(/d="([^"]+)"/)[1], 'none', '#94a3b8', 2, ' stroke-dasharray="4 3"') })
    cn.L.forEach(function (l, i) { h += ldNet(l, NC['L' + (i + 1)]) })
    cn.ties.forEach(function (t) { h += ldNet(t, NC.tie) })
    cn.stars.forEach(function (s) { h += ldNet(s, NC.star) })
    return h
  }
  function ldTermStyle(cn, n) {
    var col = null, st = 'none'
    if (cn.ext.indexOf(n) >= 0) st = 'ext'; else if (cn.int.indexOf(n) >= 0) st = 'int'
    cn.L.forEach(function (l, i) { if (l.indexOf(n) >= 0) col = NC['L' + (i + 1)] })
    cn.ties.forEach(function (t) { if (t.indexOf(n) >= 0) col = NC.tie })
    cn.stars.forEach(function (t) { if (t.indexOf(n) >= 0) col = NC.star })
    return { st: st, col: col }
  }
  function ldSvg() {
    var cn = CONN[6], h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    h += gp('board', '', rc(14, 50, 366, 358, '#e8edf2', C.dk, 10) + tx(26, 396, 'Terminal board and winding coils (12-lead motor shown)', 12, '#475569') + tx(110, 366, 'Phase A', 12, C.dk, 'middle') + tx(200, 366, 'Phase B', 12, C.dk, 'middle') + tx(290, 366, 'Phase C', 12, C.dk, 'middle') + '')
    var co = ''
    for (var col = 0; col < 3; col++) for (var r = 0; r < 2; r++) {
      var x = LX[col], y0 = LY[r * 2] + 12, hump = (LY[r * 2 + 1] - LY[r * 2] - 24) / 4, d = 'M' + x + ' ' + y0
      for (var k = 0; k < 4; k++) d += ' a9,' + (hump / 2).toFixed(1) + ' 0 0 1 0,' + hump.toFixed(1)
      co += pa(d, 'none', C.cuD, 6, ' stroke-linecap="round"') + pa(d, 'none', C.cu, 3.5, ' stroke-linecap="round" id="cl' + (col + r * 3) + '"')
    }
    h += gp('coils', '-50,0', co + tx(24, 82, 'Windings', 12, '#475569') + tx(24, 142, 'Coil 1', 12, '#475569') + tx(24, 292, 'Coil 2', 12, '#475569'))
    h += gp('ties', '24,24', '<g id="nets">' + ldNets(cn) + '</g>')
    var st = ''
    for (var n = 1; n <= 12; n++) { var p = ldTerm(n), s = ldTermStyle(cn, n); st += ci(p[0], p[1], 12, s.col || '#fff', C.dk, ' id="tm' + n + '" stroke-width="2"') + tx(p[0], p[1] + 4.5, n, 12, s.col ? '#fff' : C.dk, 'middle', ' id="tn' + n + '" font-weight="700"') }
    h += gp('studs', '', st)
    var lp = ''
    for (var c = 0; c < 3; c++) lp += ln(LX[c], 64, LX[c], 88, NC['L' + (c + 1)], 3) + rc(LX[c] - 18, 56, 36, 20, NC['L' + (c + 1)], '#fff', 10) + tx(LX[c], 71, 'L' + (c + 1), 12, '#fff', 'middle', ' font-weight="700"')
    h += gp('line-leads', '0,-16', lp)
    h += gp('nameplate', '', rc(392, 50, 236, 168, '#dfe4ea', C.feD, 6) + tx(510, 70, 'MOTOR NAMEPLATE   3 PH 60 HZ', 12, C.ink, 'middle', ' font-weight="700"') +
      tx(404, 90, 'VOLTS 230 / 460', 12, C.ink, '', ' id="lp0"') + tx(404, 108, '12 LEADS T1 TO T12', 12, C.ink, '', ' id="lp1"') + tx(404, 130, 'L1: T1', 12, NC.L1, '', ' id="lp2" font-weight="700"') + tx(404, 148, 'L2: T2', 12, NC.L2, '', ' id="lp3" font-weight="700"') + tx(404, 166, 'L3: T3', 12, '#a16207', '', ' id="lp4" font-weight="700"') +
      tx(404, 186, 'Tie: 4-7  5-8  6-9', 12, NC.tie, '', ' id="lp5" font-weight="700"') + tx(404, 205, 'Star: 10-11-12', 12, NC.star, '', ' id="lp6" font-weight="700"'))
    h += gp('coil-voltage', '0,20', rc(392, 230, 236, 170, '#f8fafc', '#cbd5e1', 6) + tx(404, 250, 'Voltage across each coil', 12, C.ink, '', ' font-weight="700"') + rc(404, 262, 212, 14, '#e2e8f0', '#94a3b8', 3) + rc(404, 262, 100, 14, '#16a34a', 'none', 3, ' id="bd"') + tx(404, 292, 'Design 133 V', 12, '#475569', '', ' id="bdt"') +
      rc(404, 302, 212, 14, '#e2e8f0', '#94a3b8', 3) + rc(404, 302, 100, 14, '#16a34a', 'none', 3, ' id="ba"') + tx(404, 332, 'Actual 133 V', 12, C.ink, '', ' id="bat"') + tx(404, 354, 'Supply 460 V', 12, C.ink, '', ' id="bst"') + tx(404, 374, 'OK for this connection', 12, '#15803d', '', ' id="bvt" font-weight="700"') + tx(404, 392, '', 12, C.ink, '', ' id="bvt2"'))
    return h + '</svg>'
  }
  function ldCalc(v) {
    var cn = CONN[v.conn] || CONN[6], Vs = v.vs, vc = Vs * cn.fac, pct = vc / cn.des * 100, cls = pct >= 95 && pct <= 105 ? 'good' : pct >= 90 && pct <= 110 ? 'warn' : 'bad', verdict
    if (cn.start) { verdict = 'Start step only: ' + (v.conn === 2 ? 'run it for a few seconds, then switch to delta.' : 'add the second half-winding after a short delay.'); cls = pct > 110 ? 'bad' : 'warn'; if (v.conn === 10) { cls = Vs * 1 / S3 / (460 / (2 * S3)) * 100 > 110 ? 'bad' : 'warn' } }
    else if (pct > 110) verdict = 'Too much voltage on each coil. The core saturates, current soars, and the windings burn.'
    else if (pct < 90) verdict = 'Too little voltage on each coil. Weak torque and high current under load. It may not start.'
    else if (cls === 'warn') verdict = 'Within the 10 percent tolerance but off the nameplate. Expect derated, warmer running.'
    else verdict = 'Correct connection for this supply.'
    var L = cn.L.map(function (l, i) { return 'L' + (i + 1) + ': ' + l.map(function (n) { return 'T' + n }).join(', ') })
    var rows = [['Connection', cn.n], ['Supply (line to line)', Vs, 'V'], ['Line connections', L.join('   ')], ['Tied together', cn.ties.length ? cn.ties.map(function (t) { return t.join('-') }).join(', ') : cn.stars.length ? 'star point ' + cn.stars[0].join(', ') : 'none'], ['Voltage across each coil', vc, 'V'], ['Coil design voltage', cn.des, 'V'], ['Coil voltage vs design', f1(pct, 0), '%', cls], ['Result', verdict, '', cls], ['Typical line amps for a 10 hp motor', cn.I]]
    var n = [cn.how, 'Why the nameplate matters: winding voltage is what the insulation and iron are designed for. Line voltage alone does not tell you that. A 230/460 volt motor is the same copper either way; only the series or parallel tie-together changes.']
    if (cn.nl === 12 || cn.nl === 9) n.push('Wrong-way mistakes: using the 460 volt (series) connection on a 230 volt supply leaves each coil at half voltage. The motor is weak and draws about double current under load, so it cooks. The reverse, a 230 volt (parallel) connection on a 460 volt supply, puts double voltage on each coil, which quickly burns the windings.')
    if (v.conn === 6 || v.conn === 4 || v.conn === 8) n.push('Swapped numbering: tying 4-8, 5-9, 6-7 instead of 4-7, 5-8, 6-9 puts the wrong coils in series and unbalances the phases. The motor hums, draws uneven current and runs hot. Always follow the numbers on the nameplate diagram, not guesswork.')
    return { rows: rows, notes: n, m: { cn: cn, vc: vc, pct: pct, cls: cls, verdict: verdict, vs: Vs } }
  }
  PARTS.add({
    id: 'motor-leads-connections', group: G, name: 'Motor lead numbering and connections (T1 to T12)',
    tag: 'Why a motor has 3, 6, 9 or 12 leads, which ones you tie together for 230 or 460 volts, wye or delta, and how a wrong tie ruins a winding.',
    keywords: 'T1 T2 T3 T4 T5 T6 T7 T8 T9 T10 T11 T12 lead identification dual voltage wye delta part winding start wye-start delta-run 230/460 nameplate connection diagram nine lead twelve lead',
    svg: ldSvg(),
    parts: [
      { id: 'board', name: 'Terminal board and diagram', what: 'The insulating plate and the printed or stamped connection diagram in the terminal box. This drawing shows the six internal winding coils in a grid, with terminal numbers on their ends.', does: 'Gives you a map: each phase (A, B, C) has two coils on a 9 or 12-lead motor, wired between terminals that carry matching numbers.', look: 'The diagram on the nameplate or inside the box lid shows the exact ties for each voltage. Use that, not this drawing, on a real motor, because manufacturers differ, especially for nonstandard lead sets.' },
      { id: 'coils', name: 'Winding coils', what: 'Six coils on a 12-lead motor: two per phase (1-4 and 7-10 in phase A; 2-5 and 8-11 in B; 3-6 and 9-12 in C). Each coil has a start end and a finish end brought to a numbered lead.', does: 'Each pair of coils can be put in series for the high voltage, or in parallel for the low voltage. The coil sees the same voltage either way, which is the whole trick of dual voltage.', look: 'A 9-lead motor has the 10, 11, 12 ends already joined inside. A 6-lead motor has just one coil per phase and a 3-lead motor is connected inside.', calc: 'Series: coil gets V ÷ 2 per phase. Parallel: coil gets V per phase' },
      { id: 'studs', name: 'Terminal studs (leads T1 to T12)', what: 'Numbered studs or lead ends. The numbers come from NEMA MG-1 and are always the same on a given type of motor.', does: 'You connect supply conductors and tie-together jumpers here. Numbering sets the phase relationship, so a wrong jumper changes the phase order of the coils, not just the lead name.', look: 'On a 9 or 12-lead motor, check each lead tag against the numbering when you open the box. Lead tags fall off or burn off; if you must identify leads yourself, you need a winding test method, or better, ask the manufacturer.', calc: 'Reverse rotation: swap any two supply leads (L1 to L2, say)' },
      { id: 'ties', name: 'Tie-together jumpers (colored paths)', what: 'The colored paths show which leads are connected. Brown, orange and yellow-brown are the three supply lines. Purple pairs are series ties. Gray-blue is the star (wye) point.', does: 'Series ties (4-7, 5-8, 6-9) double the winding length per phase for the high voltage. Tying 4-5-6 and 10-11-12 into a star point makes it a wye. Delta connects each phase between two lines instead.', look: 'Each tie must be insulated, torqued and taped, and the motor box must stay big enough for the lead bundle. Loose ties burn the stud and cause single-phase conditions.' },
      { id: 'line-leads', name: 'Line leads (L1, L2, L3)', what: 'The supply conductors from the starter or drive.', does: 'In every connection shown, L1 lands on T1, L2 on T2 and L3 on T3. Parallel connections and delta also put the other numbered leads on the same line.', look: 'To reverse a three-phase motor, swap any two of L1, L2, L3 at the starter or the motor. Never rewire the internal ties to reverse.' },
      { id: 'nameplate', name: 'Nameplate (voltage and connection card)', what: 'The card in this drawing lists the voltage, lead count and the exact line, tie and star connections for the connection you picked.', does: 'On a real motor the nameplate lists the voltage options, FLA at each, and the connection diagram. Always match the connection to the supply voltage.', look: 'Dual-voltage motors show something like 230/460. The lower voltage uses the parallel connection and draws twice the current.' },
      { id: 'coil-voltage', name: 'Coil voltage check', what: 'A gauge comparing what each coil sees with what it was built for.', does: 'Wye puts line voltage divided by the square root of three on each coil. Delta puts full line voltage. Series cuts that in half; parallel does not.', look: 'Within about 10 percent is the NEMA tolerance. Far off means a burned winding or a motor that will not start.', calc: 'Wye: Vcoil = Vline ÷ √3   Delta: Vcoil = Vline' }
    ],
    controls: [
      { id: 'conn', label: 'Lead count and connection', type: 'select', val: 6, opts: [[1, '3 leads: internal wye'], [2, '6 leads: wye start (T4-T6 tied)'], [3, '6 leads: delta run'], [4, '9 leads: wye, high voltage'], [5, '9 leads: wye, low voltage'], [6, '12 leads: wye, high voltage'], [7, '12 leads: wye, low voltage'], [8, '12 leads: delta, high voltage'], [9, '12 leads: delta, low voltage'], [10, 'Part-winding: step 1 (half)'], [11, 'Part-winding: step 2 (full)']] },
      { id: 'vs', label: 'Supply voltage (line to line)', type: 'select', val: 460, opts: [[208, '208 V'], [230, '230 V'], [460, '460 V'], [575, '575 V']] }
    ],
    calc: ldCalc,
    draw: function (svg, v, res) {
      var m = res.m, cn = m.cn
      at($(svg, 'nets'), 'data-x', 1); var nets = $(svg, 'nets'); if (nets && nets.getAttribute('data-c') !== String(v.conn)) { nets.innerHTML = ldNets(cn); nets.setAttribute('data-c', String(v.conn)) }
      for (var n = 1; n <= 12; n++) {
        var s = ldTermStyle(cn, n), c = $(svg, 'tm' + n), t = $(svg, 'tn' + n)
        at(c, 'fill', s.st === 'int' ? '#e2e8f0' : s.col || '#fff'); at(c, 'opacity', s.st === 'none' ? 0.22 : 1); at(c, 'stroke-dasharray', s.st === 'int' ? '3 2' : 'none'); at(t, 'fill', s.col && s.st === 'ext' ? '#fff' : C.dk); at(t, 'opacity', s.st === 'none' ? 0.3 : 1)
      }
      for (var k = 0; k < 6; k++) { var on = k < 3 || cn.nl > 6; at($(svg, 'cl' + k), 'opacity', on ? 1 : 0.2) }
      var set = function (id, s) { var e = $(svg, id); if (e) e.textContent = s }
      set('lp0', 'VOLTS ' + cn.np); set('lp1', cn.nl + ' LEADS ' + (cn.nl === 3 ? 'T1 T2 T3' : 'T1 TO T' + cn.nl))
      for (var i = 0; i < 3; i++) set('lp' + (2 + i), 'L' + (i + 1) + ': ' + cn.L[i].map(function (q) { return 'T' + q }).join(' '))
      set('lp5', cn.ties.length ? 'Tie: ' + cn.ties.map(function (q) { return q.join('-') }).join('  ') : 'Tie: none'); set('lp6', cn.stars.length ? 'Star: ' + cn.stars[0].join('-') : cn.istars.length ? 'Star: inside the motor' : 'Star: none')
      var sc = Math.max(cn.des, m.vc, 1) * 1.05, col = m.cls === 'good' ? '#16a34a' : m.cls === 'warn' ? '#f59e0b' : '#dc2626'
      at($(svg, 'bd'), 'width', (212 * cn.des / sc).toFixed(1)); at($(svg, 'ba'), 'width', (212 * m.vc / sc).toFixed(1)); at($(svg, 'ba'), 'fill', col)
      set('bdt', 'Design: ' + Math.round(cn.des) + ' V per coil'); set('bat', 'Actual: ' + Math.round(m.vc) + ' V per coil (' + Math.round(m.pct) + '%)'); set('bst', 'Supply ' + m.vs + ' V line to line')
      var vt = $(svg, 'bvt'); if (vt) { vt.textContent = m.cls === 'good' ? 'OK for this connection' : m.cls === 'warn' ? (cn.start ? 'Start step only' : 'Outside nameplate') : 'WRONG for this supply'; vt.setAttribute('fill', col === '#f59e0b' ? '#b45309' : col) }
    },
    formulas: [
      { name: 'Wye (star) coil voltage', eq: 'Vcoil = Vline ÷ √3   Iline = Icoil', vars: '√3 is about 1.732', why: 'In a wye each coil sits between a line and the shared star point, so it sees the phase voltage, which is line voltage divided by √3. The coil current is the line current.', ex: '460 V line: 460 ÷ 1.732 = 266 V on each coil of a wye motor.' },
      { name: 'Delta coil voltage', eq: 'Vcoil = Vline   Iline = √3 × Icoil', why: 'In a delta each coil connects line to line, so it sees the full line voltage, and the line current is √3 times the coil current.', ex: '230 V delta motor with 8 A in each coil: line current 1.732 × 8 = 13.9 A.' },
      { name: 'Series versus parallel (dual voltage)', eq: 'Series: coil gets V ÷ 2   Parallel: coil gets V   Parallel current = 2 × series current', why: 'Two coils per phase in series share the voltage, so a 460 volt motor is two 230 volt coils in series. Parallel puts each coil across the full lower voltage. Power is the same either way, so current doubles at half the voltage.', ex: 'The same motor takes 14 A on 460 volts (series) and 28 A on 230 volts (parallel).' },
      { name: 'Wye start, delta run', eq: 'Start: each coil gets 58% of line voltage. Start current and torque are about one third of delta start.', why: 'A motor connected in delta for running can be started in wye so each coil sees only 1 ÷ √3 of the line voltage. Because current and torque go with voltage squared, you get about one third of both. You must switch to delta after the motor speeds up.', ex: 'A delta motor with 600 A locked-rotor current draws about 200 A starting in wye.' },
      { name: 'Part-winding start', eq: 'Step 1 energizes half of each phase. Typical starting current: 50 to 65 percent of normal', why: 'The motor starts on one half of its winding, which has about half the starting current and torque. After a short delay (about one to three seconds) the second half joins and it runs on the full winding. NEC 430.4 requires overload protection on each winding and covers the rating of the overloads.', ex: 'A 230 volt part-winding motor with 300 A across-the-line starting current draws about 150 to 195 A for the first step.' },
      { name: 'Per-coil voltage ratio', eq: 'Ratio = actual coil volts ÷ design coil volts', why: 'Compare what the connection puts across a coil to what the winding was built for. 95 to 105 percent is ideal; NEMA allows 90 to 110 percent for rated performance.', ex: 'A series connection (design 133 V per coil in a wye) on a 230 V supply: 230 ÷ (2 × 1.732) = 66 V, which is 50 percent of design.' }
    ],
    variations: [
      { name: '3-lead motor', text: 'Just T1, T2, T3. The windings are tied inside, so there is no voltage choice. Common on small motors and many submersible pump motors. Reverse by swapping two lines.', set: { conn: 1 } },
      { name: '6-lead wye-delta (wye-start, delta-run) motor', text: 'One coil per phase, six leads T1 to T6. Wye for start (T4, T5, T6 tied), then delta for run. A starter with three contactors does the switching. Also used with a single-voltage delta and a wye-delta drive.', set: { conn: 2, vs: 460 } },
      { name: '9-lead dual-voltage wye', text: 'The most common dual-voltage industrial motor in North America. Numbers T1 to T9 are brought out and 10, 11, 12 are joined inside. Series ties for high voltage; parallel for low.', set: { conn: 5, vs: 230 } },
      { name: '12-lead dual-voltage', text: 'All twelve ends come out, so each phase can be series or parallel, in wye or in delta. Check the nameplate for which combinations the maker actually rated, because the wye and delta voltages are not the same numbers.', set: { conn: 9, vs: 230 } },
      { name: 'Part-winding start', text: 'Starts on half of the winding (T1, T2, T3 with T4, T5, T6 tied) and then adds T7, T8, T9. Reduces inrush and torque a bit, but the motor must be built for it. Not for heavy-starting loads.', set: { conn: 10, vs: 230 } },
      { name: 'The classic mistake: wrong tie for the supply', text: 'Series (high voltage) connection on a 230 volt supply. Every coil is at 50 percent of design. The motor cannot make torque, and draws high current trying.', set: { conn: 6, vs: 230 } },
      { name: 'The other mistake: low-voltage connection on 460', text: 'Parallel connection on 460 volts doubles the voltage on every coil. The insulation and iron are overloaded immediately. Stop and re-check before closing the contactor.', set: { conn: 7, vs: 460 } }
    ],
    field: [
      'Always trust the nameplate connection diagram over memory. NEMA numbering is standard (T1 to T12), but IEC motors use U1, V1, W1, U2, V2, W2 and the groupings differ. Foreign and old motors may be marked differently.',
      'Before closing a starter on a reconnected motor, megger the windings to frame and read winding resistance on each phase. Equal readings on each phase mean the ties are probably right; unequal mean a wrong tie or a shorted coil.',
      'To reverse a three-phase motor you swap any two line leads, not the internal ties. On a 6, 9 or 12 lead motor never re-number just to reverse.',
      'If leads are lost: for a 9 or 12-lead motor use the manufacturer or a motor shop to ID them. Ohmmeter pairing gives the coil pairs, but series versus parallel polarity needs a polarity test with a reduced-voltage supply and a meter. Do not energize on a guess.',
      'The NEMA numbering spirals: coil ends 1 to 4, 2 to 5, 3 to 6, 7 to 10, 8 to 11, 9 to 12. Lead 4 is the finish of 1; lead 7 is the start of the second coil in phase A.',
      'Tag and photograph the connection before disassembling a box. Tape each tie with rated tape or sleeving, and remember to restore the box gasket and lid.',
      'On wye-delta starters, the open transition between wye and delta can make a surge. A closed transition starter keeps the motor connected through a resistor.',
      'Check the nameplate for dual-voltage motors on a VFD. A 230/460 motor on a 460 volt drive is wired for 460. Wire the motor for the voltage the drive supplies, not the line voltage upstream of an autotransformer or step-up.',
      'Single-voltage 6-lead or 3-lead motors cannot be changed. If the motor is rated 460 only, it will not run at 230 even if the leads look similar.'
    ],
    tour: [
      { title: 'Why motors have more than three leads', focus: ['board', 'coils'], explode: 0, zoom: false, text: 'A basic motor needs three supply leads. But many motors are built with a way to change the winding connection, so one motor can run on two voltages, or start gently. That is why you see six, nine or twelve numbered leads in the terminal box.' },
      { title: 'The coils inside', focus: ['coils'], explode: 80, text: 'A twelve-lead motor has six coils: two for each phase. Think of each phase as having a first coil and a second coil. Each coil has a start end and a finish end, and the twelve ends are numbered one through twelve. Phase A holds leads one, four, seven and ten.' },
      { title: 'Wye high voltage: series coils', focus: ['ties', 'studs'], explode: 60, text: 'For the high voltage, you put the two coils of each phase in series. Tie lead four to seven, five to eight, six to nine. Tie ten, eleven and twelve together to form the star point of the wye. Then connect lines one, two and three to T1, T2 and T3.' },
      { title: 'Wye low voltage: parallel coils', focus: ['ties', 'line-leads'], explode: 60, text: 'For the low voltage, each phase gets both coils in parallel. Line one goes to T1 and T7, line two to T2 and T8, line three to T3 and T9. Then tie four, five, six, ten, eleven and twelve all together. The coils see the same voltage as before, but now at half the line voltage, so the current is double.' },
      { title: 'Delta and the six lead motor', focus: ['ties', 'studs'], explode: 40, text: 'In a delta, each coil sits between two lines, so every coil gets full line voltage. A six-lead motor can be wye for starting and delta for running. Start with T4, T5 and T6 tied so each coil sees only fifty-eight percent of the voltage, then switch to the delta connection when the motor is up to speed.' },
      { title: 'Part-winding start', focus: ['ties', 'line-leads'], explode: 40, text: 'A nine lead motor on its low voltage connection can also start on part-winding. The first contactor energizes T1, T2 and T3 with T4, T5 and T6 tied. A second contactor adds T7, T8 and T9 after a short delay. It cuts starting current, but also starting torque.' },
      { title: 'Why the voltage matters', focus: ['coil-voltage', 'nameplate'], explode: 0, zoom: false, text: 'The nameplate voltage tells you which connection the motor needs. Look at the coil voltage panel and flip the supply. A motor tied for high voltage but run on low voltage gets half the voltage on every coil and cannot make torque. The opposite mistake doubles the voltage on every coil and burns the winding.' },
      { title: 'Common mistakes and checks', focus: ['studs', 'ties', 'nameplate'], explode: 0, zoom: false, text: 'The usual mistakes are swapped numbering on the series ties, running the high-voltage connection on a low-voltage supply, and forgetting to tie the star point. Always check the nameplate diagram, megger the windings, check phase resistance, and bump the motor uncoupled before you trust it. To reverse rotation, swap any two supply leads.' }
    ],
    summary: [
      'Motor leads are numbered T1 to T12 under NEMA, so the same numbers mean the same coil ends on any standard motor.',
      'Dual-voltage motors put two coils per phase in series (high voltage) or parallel (low voltage). Coil voltage stays the same.',
      'Wye coil voltage is line voltage divided by √3; delta coil voltage is full line voltage.',
      'Wye-start delta-run and part-winding start cut inrush by starting on part of the winding, at the price of starting torque.',
      'Always follow the nameplate diagram, and reverse a three-phase motor by swapping any two supply leads.'
    ],
    quiz: [
      { q: 'A 12-lead motor is connected for high voltage wye. Which leads are tied in pairs?', opts: ['1-4, 2-5, 3-6', '4-7, 5-8, 6-9', '7-10, 8-11, 9-12', '1-7, 2-8, 3-9'], a: 1, why: 'Series ties for the high-voltage wye are 4-7, 5-8, 6-9, with 10, 11, 12 tied as the star point.' },
      { q: 'A 230/460 volt motor is wired for 460 (series) but connected to 230 volts. What happens?', opts: ['It runs fine, only slower', 'It runs with double torque', 'Each coil gets half its design voltage; it is weak and draws high current', 'Nothing, the nameplate covers both'], a: 2, why: 'Half the voltage on every coil means a quarter of the torque and high current for any load.' },
      { q: 'Line voltage is 460 V on a wye connected motor. What voltage is across each coil of a single-voltage wye motor?', opts: ['460 V', '230 V', '266 V', '796 V'], a: 2, why: '460 ÷ 1.732 = 266 V.' },
      { q: 'In a 9-lead low-voltage wye, which leads join each line?', opts: ['L1 to T1 only', 'L1 to T1 and T7', 'L1 to T4 and T7', 'L1 to T1 and T4'], a: 1, why: 'Low voltage (parallel): L1 to T1 and T7, L2 to T2 and T8, L3 to T3 and T9, and T4, T5, T6 are tied together.' },
      { q: 'What is the approximate starting current of a wye-start motor compared with a delta start?', opts: ['The same', 'About one third', 'Half', 'Double'], a: 1, why: 'In wye each coil gets 58 percent of the voltage, so current and torque are about one third.' },
      { q: 'How do you reverse a 9-lead motor connected for either voltage?', opts: ['Swap T4 and T5', 'Swap any two supply lines', 'Swap the two tie jumpers', 'Reverse T1 and T7 only'], a: 1, why: 'Swapping any two of the three supply lines reverses the rotation. Leave the internal ties alone.' }
    ],
    assume: [
      'Lead numbering follows the NEMA MG-1 scheme for 3, 6, 9 and 12-lead motors: each phase has coils 1-4 and 7-10 (phase A), 2-5 and 8-11 (B), 3-6 and 9-12 (C). IEC motors use U, V, W numbering instead.',
      'The motor in each example is assumed to have a wye winding rated 230/460 (9 and 12-lead), a delta winding rated 230/460 (12-lead delta), or a single-voltage 460 V winding (3 and 6-lead). Coil design voltages follow from that assumption.',
      'Part-winding start is drawn on a 9-lead, low-voltage wye motor, which is the common arrangement. A few manufacturers use different lead groupings; check the nameplate.',
      'Typical starting current for part-winding and wye-delta start varies with design. The one-third and 50 to 65 percent numbers are typical, not guaranteed.',
      'Diagram traces are drawn as straight lines or arcs for clarity; they show which leads are connected, not the physical wire routing.'
    ],
    refs: [
      { t: 'Motor lead connections: 9-lead motors and numbering (BCcampus Basic Motor Control)', u: 'https://opentextbc.ca/basicmotorcontrol/chapter/motor-lead-connections/' },
      { t: 'Common motor windings and wiring for three-phase motors (control.com)', u: 'https://control.com/technical-articles/common-motor-windings-and-wiring-for-three-phase-motors/' },
      { t: 'NEMA MG 1, Motors and Generators (terminal marking for three-phase motors)', u: 'https://www.nema.org/standards/view/motors-and-generators' },
      { t: 'Why wye, why delta (Pumps and Systems)', u: 'https://www.pumpsandsystems.com/motors/why-wye-why-delta' },
      { t: 'NFPA 70 (2023 NEC), Article 430, including 430.4 part-winding start motors', u: 'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70' }
    ]
  })
  /* ===================== 3. SINGLE-PHASE MOTORS ===================== */
  var SPT = {
    1: { n: 'Split-phase (resistance-start)', sw: 1, sc: 0, rcap: 0, st: 'about 150 to 200 percent of full-load torque', ci: 'about 6 to 8 times full-load current', hp: 'up to about 1/3 hp', use: 'belt-driven fans, small pumps, washers, shop blowers', ph: 30, sw2: 'The start winding is thin wire with high resistance, so its current is only about 30 degrees out of step with the main winding.' },
    2: { n: 'Capacitor-start, induction-run', sw: 1, sc: 1, rcap: 0, st: 'about 200 to 350 percent', ci: 'about 4 to 6 times full-load current', hp: 'about 1/6 to 10 hp', use: 'air compressors, pumps, conveyors, shop tools, hard-starting loads', ph: 80, sw2: 'The start capacitor shifts the start winding current close to 90 degrees ahead, giving strong starting torque.' },
    3: { n: 'Capacitor-start, capacitor-run', sw: 1, sc: 1, rcap: 1, st: 'about 200 to 350 percent', ci: 'about 4 to 6 times full-load current', hp: 'about 1 to 15 hp', use: 'large compressors, pumps, woodworking and farm equipment', ph: 80, sw2: 'A big start capacitor helps start, then drops out; a smaller run capacitor stays in with the start winding to improve power factor and efficiency.' },
    4: { n: 'Permanent split capacitor (PSC)', sw: 0, sc: 0, rcap: 1, st: 'low, about 30 to 100 percent', ci: 'about 3 to 5 times full-load current', hp: 'fractional, up to about 1 hp (larger fan motors)', use: 'fans, blowers, HVAC condenser and air handler fans, gate and garage door operators', ph: 85, sw2: 'One capacitor stays in series with the auxiliary winding all the time. No switch, quiet, smooth, and the motor is easily reversible, but starting torque is low.' },
    5: { n: 'Shaded-pole', sw: 0, sc: 0, rcap: 0, st: 'very low, about 25 to 50 percent', ci: 'low, only about 1.5 to 2 times full-load current', hp: 'tiny, up to about 1/6 hp', use: 'small fans, range hoods, appliance fans, turntables, drain pumps', ph: 40, sw2: 'There is no start winding. A solid copper ring around part of each pole tip delays the flux there, creating a weak sweep toward the shaded side.' }
  }
  var SPPATH = {
    1: [['s', 'sw', [[300, 262], [300, 402]]]],
    2: [['s', 'sw', [[300, 262], [300, 402]]]],
    3: [['s', '', [[300, 262], [300, 274]]], ['s', '', [[300, 274], [250, 274], [250, 334], [300, 334]]], ['s', 'sw', [[300, 274], [350, 274], [350, 334], [300, 334]]], ['s', '', [[300, 334], [300, 402]]]],
    4: [['s', '', [[300, 262], [300, 402]]]],
    5: []
  }
  var SPTHR = 75
  function spCapV(x, y, id) { return ln(x, y, x, y + 9, '#334155', 2) + ln(x - 12, y + 9, x + 12, y + 9, '#334155', 3) + ln(x - 12, y + 15, x + 12, y + 15, '#334155', 3) + ln(x, y + 15, x, y + 24, '#334155', 2) + (id ? tx(x + 18, y + 18, id, 12, '#334155') : '') }
  function spCoilV(x, y0, y1, w, col) { var h = (y1 - y0) / 4, d = 'M' + x + ' ' + y0; for (var k = 0; k < 4; k++) d += ' a10,' + (h / 2).toFixed(1) + ' 0 0 1 0,' + h.toFixed(1); return pa(d, 'none', col, w, ' stroke-linecap="round"') }
  function spSchem(t) {
    var h = ln(40, 262, 600, 262, '#334155', 2) + ln(40, 402, 600, 402, '#334155', 2) + tx(22, 258, 'L1', 12, '#334155', '', ' font-weight="700"') + tx(22, 398, 'L2', 12, '#334155', '', ' font-weight="700"')
    h += ln(90, 262, 90, 290, '#334155', 2) + spCoilV(90, 290, 376, 5, C.cuD) + ln(90, 376, 90, 402, '#334155', 2) + tx(108, 326, 'Main (run) winding', 12) + tx(108, 342, 'thick wire, low resistance', 12, '#64748b')
    var T = SPT[t]
    if (t === 1) { h += ln(300, 262, 300, 274, '#334155', 2) + ln(300, 274, 300, 292, '#334155', 2) + '<g id="sws">' + ln(300, 274, 300, 292, '#334155', 2, ' id="swb"') + '</g>' + ln(300, 292, 300, 308, '#334155', 2) + spCoilV(300, 308, 392, 3, '#0f766e') + ln(300, 392, 300, 402, '#334155', 2) + tx(318, 288, 'Centrifugal switch', 12) + tx(318, 344, 'Start winding', 12) + tx(318, 360, 'thin wire, high resistance', 12, '#64748b') }
    if (t === 2) { h += ln(300, 262, 300, 272, '#334155', 2) + ln(300, 272, 300, 290, '#334155', 2, ' id="swb"') + ln(300, 290, 300, 296, '#334155', 2) + spCapV(300, 296, '') + ln(300, 320, 300, 328, '#334155', 2) + spCoilV(300, 328, 392, 3, '#0f766e') + ln(300, 392, 300, 402, '#334155', 2) + tx(318, 288, 'Centrifugal switch', 12) + tx(318, 314, 'Start capacitor', 12) + tx(318, 360, 'Start winding', 12) }
    if (t === 3) { h += ln(300, 262, 300, 274, '#334155', 2) + ln(250, 274, 350, 274, '#334155', 2) + ln(250, 274, 250, 284, '#334155', 2) + spCapV(250, 284, '') + ln(250, 308, 250, 334, '#334155', 2) + ln(350, 274, 350, 284, '#334155', 2) + ln(350, 284, 350, 300, '#334155', 2, ' id="swb"') + ln(350, 300, 350, 304, '#334155', 2) + spCapV(350, 304, '') + ln(350, 328, 350, 334, '#334155', 2) + ln(250, 334, 350, 334, '#334155', 2) + ln(300, 334, 300, 342, '#334155', 2) + spCoilV(300, 342, 396, 3, '#0f766e') + ln(300, 396, 300, 402, '#334155', 2) + tx(184, 300, 'Run cap', 12) + tx(364, 292, 'Switch', 12) + tx(364, 322, 'Start cap', 12) + tx(318, 374, 'Start winding', 12) }
    if (t === 4) { h += ln(300, 262, 300, 282, '#334155', 2) + spCapV(300, 282, '') + ln(300, 306, 300, 318, '#334155', 2) + spCoilV(300, 318, 392, 3, '#0f766e') + ln(300, 392, 300, 402, '#334155', 2) + tx(318, 300, 'Run capacitor (always in)', 12) + tx(318, 354, 'Auxiliary winding', 12) }
    if (t === 5) { h += ci(330, 330, 22, 'none', C.cu, ' stroke-width="7"') + ci(330, 330, 11, '#e2e8f0', C.feD) + tx(330, 372, 'Shading ring', 12, C.ink, 'middle') + tx(330, 388, '(a shorted copper loop on the pole tip)', 12, '#64748b', 'middle') + tx(200, 300, 'No switch, no capacitor, no start winding', 12) }
    return h + '<g id="fl"></g>'
  }
  function spSvg() {
    var h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    // bells (stay)
    h += gp('end-bells', '', rc(68, 62, 22, 116, C.fe, C.feD, 5) + rc(56, 104, 34, 32, C.feL, C.feD, 4) + rc(272, 62, 22, 116, C.fe, C.feD, 5) + rc(272, 104, 38, 32, C.feL, C.feD, 4) + tx(30, 54, 'End bells', 12))
    var lam = ''; for (var x = 116; x < 248; x += 7) lam += ln(x, 74, x, 94, C.feD, .6) + ln(x, 146, x, 166, C.feD, .6)
    h += gp('stator-core', '', rc(112, 74, 138, 20, 'url(#gMet)', C.feD) + rc(112, 146, 138, 20, 'url(#gMet)', C.feD) + lam + tx(181, 184, 'Stator core', 12, C.ink, 'middle', HALO))
    h += gp('main-winding', '0,-30', pa('M112 90 C 88 90 88 150 112 150', 'none', C.cuD, 10) + pa('M112 90 C 88 90 88 150 112 150', 'none', C.cu, 7) + pa('M250 90 C 274 90 274 150 250 150', 'none', C.cuD, 10) + pa('M250 90 C 274 90 274 150 250 150', 'none', C.cu, 7) + rc(116, 82, 130, 6, 'url(#gCu)', C.cuD, 0, ' id="mws"') + rc(116, 152, 130, 6, 'url(#gCu)', C.cuD) + tx(8, 214, 'Main winding', 12) + ln(56, 204, 98, 150, C.ink, 1))
    h += gp('start-winding', '0,22', pa('M112 98 C 98 98 98 142 112 142', 'none', '#0f766e', 5, ' id="swl"') + pa('M250 98 C 264 98 264 142 250 142', 'none', '#0f766e', 5, ' id="swr"') + rc(116, 92, 130, 3, '#14b8a6', '#0f766e') + rc(116, 145, 130, 3, '#14b8a6', '#0f766e') + tx(332, 214, 'Start winding', 12, C.ink, 'end') + ln(270, 205, 262, 146, C.ink, 1))
    var rb = ''; for (var k = 0; k < 10; k++) rb += ln(116, 120 + 20 * Math.sin(k * 0.628), 246, 120 + 20 * Math.sin(k * 0.628 + 0.2), '#7b8794', 3, ' id="sr' + k + '" opacity=".6"')
    h += gp('rotor', '0,60', rc(30, 113, 270, 14, 'url(#gMet)', C.feD, 2) + rc(114, 97, 134, 46, 'url(#gMet)', C.feD) + rb + rc(110, 95, 8, 50, C.al, C.feD, 2) + rc(244, 95, 8, 50, C.al, C.feD, 2) + tx(181, 123, 'Rotor and shaft', 12, C.ink, 'middle', HALO))
    h += gp('thermal-protector', '0,-30', rc(170, 54, 40, 20, '#475569', C.dk, 3) + rc(176, 48, 28, 7, '#94a3b8', C.dk, 2) + ln(180, 74, 180, 82, C.dk, 2) + tx(190, 44, 'Thermal protector', 12, C.ink, 'middle'))
    // right panel: switch, caps
    var sw = rc(372, 12, 126, 142, '#f1f5f9', '#cbd5e1', 8) + ln(380, 82, 492, 82, '#64748b', 12, ' stroke-linecap="butt"') + tx(380, 28, 'Centrifugal switch', 12, C.ink, '', ' font-weight="700"') + rc(396, 46, 8, 72, '#94a3b8', C.dk, 2) + rc(466, 52, 8, 60, '#94a3b8', C.dk, 2) + rc(462, 66, 5, 32, C.cu, C.cuD)
    sw += '<g id="swk"><rect id="swc" x="448" y="68" width="14" height="28" fill="#cbd5e1" stroke="#334155"/><rect id="swp" x="460" y="74" width="3" height="16" fill="' + C.cu + '"/></g><line id="lw1" x1="400" y1="62" x2="440" y2="72" stroke="#334155" stroke-width="2"/><line id="lw2" x1="400" y1="102" x2="440" y2="92" stroke="#334155" stroke-width="2"/><rect id="wt1" x="400" y="58" width="14" height="10" rx="3" fill="#475569"/><rect id="wt2" x="400" y="96" width="14" height="10" rx="3" fill="#475569"/>'
    sw += tx(380, 134, 'Closed at rest', 12, '#475569') + tx(380, 148, 'opens ~75% speed', 12, '#475569')
    h += gp('centrifugal-switch', '', sw)
    h += gp('start-capacitor', '0,0', '<g id="scap">' + rc(512, 38, 46, 78, '#1f2937', '#0b1220', 6) + rc(522, 28, 8, 11, '#cbd5e1', '#64748b') + rc(540, 28, 8, 11, '#cbd5e1', '#64748b') + tx(535, 60, 'START', 12, '#fff', 'middle', ' font-weight="700"') + tx(535, 78, '189 µF', 12, '#fff', 'middle', ' id="sct"') + tx(535, 96, '250 VAC', 11, '#cbd5e1', 'middle') + '</g>' + tx(535, 134, 'Start cap', 12, C.ink, 'middle'))
    h += gp('run-capacitor', '0,0', '<g id="rcap">' + rc(572, 46, 48, 70, '#cbd5e1', '#64748b', 18) + rc(584, 36, 8, 11, '#94a3b8', '#475569') + rc(600, 36, 8, 11, '#94a3b8', '#475569') + tx(596, 72, 'RUN', 12, C.ink, 'middle', ' font-weight="700"') + tx(596, 90, '25 µF', 12, C.ink, 'middle', ' id="rct"') + tx(596, 106, '370 V', 11, '#475569', 'middle') + '</g>' + tx(596, 134, 'Run cap', 12, C.ink, 'middle'))
    // scope
    h += '<g>' + rc(372, 164, 258, 64, '#fff', '#cbd5e1', 6) + '<path id="scm" d="" fill="none" stroke="#2563eb" stroke-width="2"/><path id="scs" d="" fill="none" stroke="#dc2626" stroke-width="2"/>' + tx(380, 178, 'Main', 12, '#2563eb', '', ' font-weight="700"') + tx(380, 224, 'Start', 12, '#dc2626', '', ' font-weight="700"') + tx(622, 178, '', 12, C.ink, 'end', ' id="scl"') + '</g>'
    h += '<g>' + rc(10, 236, 620, 178, '#f8fafc', '#cbd5e1', 6) + '<g id="sch">' + spSchem(2) + '</g></g>'
    return h + '</svg>'
  }
  function spPt(pts, s) { var acc = 0; for (var i = 0; i + 1 < pts.length; i++) { var a = pts[i], b = pts[i + 1], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (s <= acc + l || i + 2 === pts.length) { var u = Math.max(0, Math.min(1, (s - acc) / (l || 1))); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u] } acc += l } return pts[0] }
  function spLen(pts) { var s = 0; for (var i = 0; i + 1 < pts.length; i++) s += Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]); return s }
  function spCalc(v) {
    var T = SPT[v.type] || SPT[2], f = 60, Ns = 1800, spd = v.spd / 100, rpm = Ns * spd, open = T.sw && v.spd >= SPTHR, hasSw = !!T.sw
    var startOn = v.type === 5 ? false : hasSw ? !open : true
    var scIn = !!T.sc && !open, rcIn = !!T.rcap
    var xcs = 1e6 / (2 * Math.PI * f * v.cs), xcr = 1e6 / (2 * Math.PI * f * v.cr)
    var rows = [['Type', T.n], ['Synchronous speed (4 poles, 60 Hz)', Ns, 'rpm'], ['Rotor speed', rpm, 'rpm'], ['Slip', f1((1 - spd) * 100, 1), '%'],
      ['Centrifugal switch', hasSw ? (open ? 'OPEN (motor is up to speed)' : 'CLOSED (start winding on)') : 'none in this type', '', hasSw ? (open ? 'good' : 'warn') : ''],
      ['Start (auxiliary) winding energized', v.type === 5 ? 'none (shading rings instead)' : startOn ? 'yes' : 'no', '', startOn && spd > 0.5 && hasSw ? 'bad' : ''],
      ['Start capacitor in circuit', T.sc ? (scIn ? 'yes' : 'no, switched out') : 'not used'], ['Run capacitor in circuit', rcIn ? 'yes, continuously' : 'not used']]
    if (T.sc) rows.push(['Start capacitor reactance Xc at ' + v.cs + ' µF', xcs, 'Ω'])
    if (T.rcap) rows.push(['Run capacitor reactance Xc at ' + v.cr + ' µF', xcr, 'Ω'])
    rows.push(['Current phase shift, start vs main (typical)', T.ph, 'degrees'], ['Typical starting torque', T.st], ['Typical starting current', T.ci], ['Typical size range', T.hp], ['Common uses', T.use], ['Rotation', v.dir ? 'reversed (start winding leads swapped)' : 'forward'])
    var n = [T.sw2, 'Why single-phase motors need help to start: one AC winding makes a pulsing field that does not rotate, so a stopped rotor feels equal pulls both ways and just hums. A second field, shifted in time and place, makes the field sweep around so the rotor can start.']
    if (hasSw && !open && v.spd > 0) n.push('The centrifugal switch is still closed. If the motor sits here (hums at partial speed, draws high current), the start winding is staying energized and will overheat quickly. Suspect a stuck switch or a failed start capacitor.')
    if (hasSw && open) n.push('The switch has opened at about 75 percent of synchronous speed. The motor now runs on the main winding' + (T.rcap ? ' and the run capacitor' : '') + '.')
    if (v.type === 5) n.push('A shaded-pole motor always turns toward the shaded side of the pole and cannot be reversed by swapping wires. Reversing means flipping the whole stator or using a special double-shaded design.')
    else n.push('To reverse a ' + (v.type === 4 ? 'PSC motor, swap the leads of the auxiliary winding relative to the main (many fan motors bring this out as a reversing connection). Do not swap the two line wires; that does nothing.' : 'dual-winding motor, swap the leads of the start winding only (or the main only, never both). Swapping L1 and L2 does nothing because it is just the same AC.'))
    n.push('Capacitors store charge. Switch off, lock out, and discharge through a resistor (about 20 kilohm, 5 watt) before touching a capacitor or its terminals.')
    return { rows: rows, notes: n, m: { T: T, spd: spd, rpm: rpm, open: open, startOn: startOn, scIn: scIn, rcIn: rcIn } }
  }
  PARTS.add({
    id: 'single-phase-motors', group: G, name: 'Single-phase motors (split-phase, capacitor, shaded-pole)',
    tag: 'How a motor runs on one phase, why it needs a start winding or capacitor to get going, and how to tell the five common types apart.',
    keywords: 'single phase motor split phase capacitor start capacitor run permanent split capacitor psc shaded pole centrifugal switch start winding run winding reversing hard starting',
    svg: spSvg(),
    parts: [
      { id: 'stator-core', name: 'Stator core', what: 'Laminated steel ring with slots for the windings, pressed into the frame.', does: 'Provides the magnetic path. Both the main winding and the start winding sit in its slots, spaced apart around the bore so their fields are out of step in space.', look: 'Same construction as a three-phase motor, just with two windings rather than three phase groups.' },
      { id: 'main-winding', name: 'Main (run) winding', what: 'Heavy copper wire, low resistance, connected to the line for the whole time the motor runs.', does: 'Makes the working magnetic field. Alone, it makes a pulsing field that cannot start the rotor, but once the rotor is turning it keeps going and produces torque.', look: 'Lowest resistance of the two windings on a three-lead meter test (start winding is higher). Typically a few ohms on a 1/3 hp motor.' },
      { id: 'start-winding', name: 'Start (auxiliary) winding', what: 'A second winding, offset 90 electrical degrees around the stator from the main winding. Thin wire on split-phase, or heavier wire when used with a capacitor.', does: 'Its current is shifted in time (by resistance or a capacitor) so the two windings together make a rotating field to start the rotor.', look: 'Higher resistance than the main on split-phase and capacitor-start motors. On a PSC motor the two windings look alike and may be the same size.' },
      { id: 'rotor', name: 'Rotor and shaft', what: 'A squirrel-cage rotor, exactly like the three-phase type: aluminum bars in a laminated core.', does: 'Follows the rotating field set up during starting, then keeps turning in the pulsing field of the running winding, slightly below synchronous speed.', look: 'Rotor bar damage shows up as slow acceleration and poor torque. A single-phase motor spins whichever way it is started, so the direction depends on the winding connection.' },
      { id: 'centrifugal-switch', name: 'Centrifugal switch', what: 'A spring-loaded mechanism on the shaft with weights and a sliding collar, plus fixed contacts in the end bell.', does: 'Closed at rest, so the start winding is powered. At about 75 percent of full speed the weights fly outward, the collar slides away, and the contacts open and drop out the start winding.', look: 'Sticking contacts cause a motor that hums and trips on overload. Worn weights or dirt give a motor that will not start. The click when the motor coasts down is the switch closing again.' },
      { id: 'start-capacitor', name: 'Start capacitor', what: 'A black plastic or aluminum can, rated in microfarads (typically about 70 to 600), with high capacitance and a short-duty rating.', does: 'Placed in series with the start winding, it makes that winding current lead the main winding current by close to 90 degrees. That gives a strong start. It drops out with the switch.', look: 'Bulging end, leaking oil or a burn mark means it has failed. Never leave a start capacitor energized for more than a few seconds. Use a capacitor meter to check microfarads against the label.', calc: 'Xc = 1 ÷ (2π × f × C)' },
      { id: 'run-capacitor', name: 'Run capacitor', what: 'An oval or round metal can, small value (about 2 to 80 µF), rated for continuous duty at 370 or 440 volts AC.', does: 'Stays in the circuit with the auxiliary winding all the time. It improves running torque, power factor and efficiency, and quiets the motor.', look: 'The common failure is slow, weak or noisy running. A tired run capacitor can cost the motor a lot of efficiency before it fails outright. Replace with the same microfarad value and voltage rating or higher.', calc: 'Xc = 1 ÷ (2π × f × C)' },
      { id: 'thermal-protector', name: 'Thermal protector', what: 'A small heat-sensing overload device on the stator, in series with the line (auto-reset or manual-reset).', does: 'Opens the line current if the winding gets too hot, protecting a stalled or overloaded motor.', look: 'Auto-reset types restart on their own after cooling, a hazard to anyone working on the machine. Check the nameplate for "thermally protected" and the reset type.' },
      { id: 'end-bells', name: 'End bells and bearings', what: 'Cast end shields with sleeve or ball bearings. The switch contacts are mounted in the non-drive bell.', does: 'Hold the rotor in the bore and carry the switch and the lead bundle.', look: 'Sleeve-bearing motors need oil on a schedule; sealed ball-bearing motors do not. Worn bearings let the rotor rub the stator and smoke.' }
    ],
    controls: [
      { id: 'type', label: 'Motor type', type: 'select', val: 2, opts: [[1, 'Split-phase'], [2, 'Capacitor-start'], [3, 'Capacitor-start, capacitor-run'], [4, 'Permanent split capacitor'], [5, 'Shaded-pole']] },
      { id: 'spd', label: 'Speed (percent of synchronous)', min: 0, max: 99, step: 1, val: 0, unit: '%' },
      { id: 'dir', label: 'Direction', type: 'select', val: 0, opts: [[0, 'Forward'], [1, 'Reversed (swap start winding leads)']] },
      { id: 'cs', label: 'Start capacitor', type: 'select', val: 189, opts: [[88, '88-106 µF (use 88)'], [130, '130-156 µF (use 130)'], [189, '189-227 µF (use 189)'], [250, '250-300 µF (use 250)'], [324, '324-389 µF (use 324)']] },
      { id: 'cr', label: 'Run capacitor', min: 2, max: 80, step: 1, val: 25, unit: 'µF' }
    ],
    calc: spCalc,
    draw: function (svg, v, res, t) {
      var m = res.m, T = m.T, dt = Math.max(0, Math.min(0.1, t - (svg._t == null ? t : svg._t))); svg._t = t
      var sch = $(svg, 'sch'); if (sch && sch.getAttribute('data-t') !== String(v.type)) { sch.innerHTML = spSchem(v.type); sch.setAttribute('data-t', String(v.type)) }
      svg._a = (svg._a || 0) + dt * m.rpm * 6 * 0.012 * (v.dir ? -1 : 1); svg._u = (svg._u == null ? 0 : svg._u) + ((m.open ? 1 : 0) - (svg._u || 0)) * Math.min(1, dt * 8); var u = svg._u, a = svg._a * Math.PI / 180
      for (var k = 0; k < 10; k++) { var an = a + k * 0.628, y1 = 120 + 20 * Math.sin(an), y2 = 120 + 20 * Math.sin(an + 0.2), e = $(svg, 'sr' + k); at(e, 'y1', y1.toFixed(1)); at(e, 'y2', y2.toFixed(1)); at(e, 'opacity', (0.15 + 0.7 * Math.max(0, Math.cos(an))).toFixed(2)) }
      var sOn = m.startOn ? 1 : 0.18; at($(svg, 'swl'), 'opacity', sOn); at($(svg, 'swr'), 'opacity', sOn); at($(svg, 'swc'), 'x', (448 - 22 * u).toFixed(1)); at($(svg, 'swp'), 'x', (460 - 22 * u).toFixed(1))
      at($(svg, 'wt1'), 'y', (58 - 10 * u).toFixed(1)); at($(svg, 'wt2'), 'y', (96 + 10 * u).toFixed(1)); at($(svg, 'lw1'), 'y1', 62 - 10 * u); at($(svg, 'lw2'), 'y1', 102 + 10 * u); at($(svg, 'lw1'), 'x2', (440 - 22 * u).toFixed(1)); at($(svg, 'lw2'), 'x2', (440 - 22 * u).toFixed(1)); at($(svg, 'lw1'), 'y1', (62 - 10 * u).toFixed(1)); at($(svg, 'lw2'), 'y1', (102 + 10 * u).toFixed(1))
      at($(svg, 'scap'), 'opacity', T.sc ? (m.scIn ? 1 : 0.4) : 0.2); at($(svg, 'rcap'), 'opacity', T.rcap ? 1 : 0.2)
      var e1 = $(svg, 'sct'); if (e1) e1.textContent = v.cs + ' µF'; var e2 = $(svg, 'rct'); if (e2) e2.textContent = v.cr + ' µF'
      var sb = $(svg, 'swb'); if (sb) { var closed = !m.open, x2 = sb.getAttribute('x1'); var y1b = +sb.getAttribute('y1'), y2b = +sb.getAttribute('y2'); if (!sb._y) sb._y = y2b; sb.setAttribute('x2', (+x2 + (closed ? 0 : 11)).toFixed(0)); sb.setAttribute('y2', closed ? sb._y : (y1b + (sb._y - y1b) * 0.55).toFixed(0)) }
      var w = 2 * Math.PI * 1.2 * t, h = '', paths = [[[[90, 262], [90, 402]]]], mainAmp = 1
      var drive = function (pts, ph, amp, col) { var L = spLen(pts), n = Math.max(3, Math.round(L / 22)); for (var i = 0; i < n; i++) { var s = L * (i + 0.5) / n + 9 * amp * Math.sin(w + ph) * 1; var p = spPt(pts, Math.max(0, Math.min(L, s))); h += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="' + col + '" opacity="' + (0.4 + 0.5 * Math.abs(Math.sin(w + ph))).toFixed(2) + '"/>' } }
      drive([[90, 262], [90, 402]], -0.5, 1, '#2563eb')
      var sh = v.type === 3 && m.open ? 70 : T.ph, pr = -sh * Math.PI / 180 - 0.5; (SPPATH[v.type] || []).forEach(function (p) { var live = p[1] === 'sw' ? !m.open : m.startOn || v.type === 3 || v.type === 4; if (live) drive(p[2], pr, 1, '#dc2626') })
      var fl = $(svg, 'fl'); if (fl) fl.innerHTML = h
      var dm = '', ds = '', shift = (m.startOn || v.type === 4 || (v.type === 3)) ? sh : 0, sa = v.type === 5 ? 0.6 : (m.startOn || v.type >= 3 ? 1 : 0), dirsgn = v.dir ? -1 : 1
      for (var q = 0; q <= 60; q++) { var xq = 400 + q * 3.6, ph = (q / 60) * 4 * Math.PI - w; dm += (q ? 'L' : 'M') + xq.toFixed(1) + ' ' + (196 - 22 * Math.sin(ph)).toFixed(1); ds += (q ? 'L' : 'M') + xq.toFixed(1) + ' ' + (196 - 22 * sa * Math.sin(ph + dirsgn * shift * Math.PI / 180)).toFixed(1) }
      at($(svg, 'scm'), 'd', dm); at($(svg, 'scs'), 'd', ds); var lb = $(svg, 'scl'); if (lb) lb.textContent = sa ? (v.type === 5 ? 'shading-ring flux lags ' : 'start leads by ') + shift + '°' : 'start winding off'
    },
    formulas: [
      { name: 'Synchronous speed and slip', eq: 'Ns = 120 × f ÷ P   s = (Ns - N) ÷ Ns', vars: 'P poles (2, 4, 6)', why: 'The same relationship as a three-phase motor. Four-pole single-phase motors are the most common: 1800 rpm synchronous, about 1725 under load.', ex: '1725 rpm: (1800 - 1725) ÷ 1800 = 4.2 percent slip.' },
      { name: 'Capacitor reactance', eq: 'Xc = 1 ÷ (2π × f × C)', vars: 'C in farads; Xc in ohms', why: 'The capacitor acts like a resistance that depends on frequency. A smaller capacitor has more reactance, so it passes less current. This reactance, combined with the winding, sets the phase shift.', ex: '189 µF at 60 Hz: 1 ÷ (377 × 0.000189) = 14.0 ohms.' },
      { name: 'Why the start winding needs a time shift', eq: 'Starting torque is proportional to Imain × Istart × sin(phase angle)', why: 'The torque is greatest when the two currents are 90 degrees apart. A capacitor can get close to that. A resistance-start winding only gets to about 30 degrees, so the starting torque is much weaker.', ex: 'sin(80°) = 0.98, but sin(30°) = 0.50, so for the same currents the capacitor motor gets almost twice the starting torque.' },
      { name: 'Single-phase full-load current', eq: 'I = hp × 746 ÷ (V × efficiency × power factor)', why: 'A rough check of how much a motor should draw. NEC Table 430.248 lists conservative full-load amps used to size circuits and conductors; they are higher than this estimate.', ex: '1 hp, 230 V, 72 percent efficiency, 0.8 power factor: 746 ÷ (230 × 0.72 × 0.8) = 5.6 A. NEC Table 430.248 lists 8 A for 1 hp at 230 V.' },
      { name: 'Switch operating point', eq: 'Switch opens at about 75% of Ns', why: 'The weights are tuned to open the contacts at roughly three quarters of synchronous speed (the exact value is a design choice, typically 70 to 80 percent). If the motor cannot reach this speed under load, the start winding stays on and burns.', ex: '75 percent of 1800 rpm is 1350 rpm.' },
      { name: 'Reversing', eq: 'Swap start winding leads only', why: 'The rotation follows whichever winding leads in phase. Swapping the start winding connection changes the sign of the phase shift and the rotor spins the other way. Swapping both windings or the line leads does nothing.', ex: 'On many NEMA-numbered dual-voltage motors the start winding leads are T5 and T8, and swapping them reverses the motor. Always follow the connection diagram on the nameplate.' }
    ],
    variations: [
      { name: 'Split-phase', text: 'A thin, high-resistance start winding and a centrifugal switch, no capacitor. Cheap and simple, with modest starting torque. Common in older fans, furnace blowers and washers.', set: { type: 1 } },
      { name: 'Capacitor-start, induction-run', text: 'The start winding gets a start capacitor in series, switched out by the centrifugal switch. Strong starting torque, so used on compressors, pumps and shop machinery.', set: { type: 2 } },
      { name: 'Capacitor-start, capacitor-run', text: 'Adds a continuously connected run capacitor with the start winding, so the motor has strong starting and efficient running. Common on 1.5 hp and larger.', set: { type: 3 } },
      { name: 'Permanent split capacitor', text: 'The capacitor stays in, there is no switch. Smooth and quiet, with low starting torque, so it suits fans and blowers rather than compressors.', set: { type: 4 } },
      { name: 'Shaded-pole', text: 'No start winding, no switch, no capacitor. Cheap, low efficiency, low torque, and not reversible. Usually found as small fan motors.', set: { type: 5, spd: 60 } },
      { name: 'Running up the speed: switch opening', text: 'Slide speed above 75 percent in the capacitor-start type and watch the switch open, the start winding drop out, and the start capacitor go dead.', set: { type: 2, spd: 80 } },
      { name: 'Dual-voltage 115/230 motor', text: 'Two main (run) windings in parallel for 115 V or in series for 230 V. The start winding connects across one of them. Many have a lead diagram printed in the cover; check it and move the jumpers for the voltage.' }
    ],
    field: [
      'Hum but no start: suspect a bad start capacitor or a switch that is not closing. Spin the shaft by hand with power off to check it is free, then check the capacitor with a capacitance meter.',
      'Motor starts but trips the thermal protector: suspect a stuck centrifugal switch (the start winding stays on), a low supply voltage or a seized load.',
      'A click or ping when the motor stops is the centrifugal switch closing again as the rotor slows. A rattle or scraping at speed means the weights or springs are damaged.',
      'Test capacitors with the power off and the capacitor discharged. Start capacitors should read within the range marked on the case (for example 189 to 227 µF). Run capacitors normally allow about 5 to 6 percent from the marked value.',
      'To check winding resistance with the leads out: the main winding reads lowest, the start winding higher, and the combined reading between the two outer leads equals the sum. If the readings do not add up, one winding is open or shorted.',
      'To reverse rotation, swap the two leads of the start winding (or main) at the motor terminals, never both windings together and never L1 with L2. Use the connection diagram on the nameplate; many motors need a jumper change at the terminal board.',
      'Capacitors hold charge after power is off. Discharge through a bleed resistor, not with a screwdriver. A bulged or leaking can must be replaced.',
      'Auto-reset thermal protectors can restart a motor unexpectedly. Lock out and verify before working on any thermally protected motor.',
      'Single-phase motors are sized from NEC Table 430.248, not from the nameplate, when sizing conductors and the short-circuit device. Overload protection is sized from the nameplate (NEC 430.32).',
      'Megger from each lead to the frame with the capacitors disconnected, because the capacitor can look like a leak path.'
    ],
    tour: [
      { title: 'The problem: one phase has no rotation', focus: ['main-winding', 'stator-core'], explode: 0, zoom: false, text: 'A single AC winding makes a magnetic field that only pulses back and forth. It does not rotate. A rotor sitting still feels equal pulls in both directions and just hums. Single-phase motors need a second field that is shifted in time and in space to get things turning.' },
      { title: 'Main and start windings', focus: ['main-winding', 'start-winding', 'stator-core'], explode: 70, text: 'The stator holds two windings, placed ninety electrical degrees apart. The main winding is heavy wire and carries the load. The start winding is a second winding with its current shifted in time, either by using thin high-resistance wire, or with a capacitor in series.' },
      { title: 'The rotor', focus: ['rotor'], explode: 70, text: 'The rotor is the same squirrel-cage design as the three-phase motor. Once the start winding has the rotor going, it keeps turning in the pulsing field of the main winding, at a speed a little under synchronous.' },
      { title: 'The centrifugal switch', focus: ['centrifugal-switch'], explode: 0, zoom: false, text: 'The start winding is only needed for starting. A centrifugal switch on the shaft keeps its contacts closed at rest. As the motor reaches about three quarters of full speed, spinning weights open the contacts and drop the start winding out of the circuit. Slide the speed control and watch it open.' },
      { title: 'The start capacitor', focus: ['start-capacitor'], explode: 0, zoom: false, text: 'In a capacitor-start motor, a big start capacitor sits in series with the start winding. It makes that winding current lead the main current by nearly ninety degrees, which gives the best starting torque. It is only meant to be on for a few seconds, so it drops out with the switch.' },
      { title: 'Run capacitors and PSC motors', focus: ['run-capacitor'], explode: 0, zoom: false, text: 'A run capacitor is small and stays in the circuit. In a capacitor-start capacitor-run motor it adds efficiency while running. In a permanent split capacitor motor it is the only capacitor, and there is no switch at all. That makes the motor simple and quiet but weak at starting.' },
      { title: 'Shaded-pole motors', focus: ['stator-core', 'rotor'], explode: 0, zoom: false, text: 'The simplest single-phase motor uses no start winding at all. A shorted copper ring on one side of each pole delays the flux there just enough to make a weak sweeping field. It is cheap, but low in torque and efficiency, and found only on tiny fans.' },
      { title: 'Protection, reversing and failure', focus: ['thermal-protector', 'start-winding', 'start-capacitor'], explode: 100, text: 'A thermal protector in the winding opens if the motor overheats. To reverse a split-phase or capacitor motor, swap the start winding leads only. Common failures are weak capacitors, stuck switches, burned start windings and worn bearings. Always discharge capacitors before you touch them.' }
    ],
    summary: [
      'A single winding only pulses. A second winding with a time-shifted current is needed to start the rotor.',
      'Split-phase uses resistance for the shift; capacitor types use a capacitor, which gives much better starting torque.',
      'A centrifugal switch opens at about 75 percent of speed and drops out the start winding (and start capacitor).',
      'PSC motors keep the capacitor in all the time; shaded-pole motors use no start winding at all.',
      'Swap the start winding leads only to reverse. Discharge capacitors before testing.'
    ],
    quiz: [
      { q: 'Why does a single-phase induction motor need a start winding?', opts: ['To make more power at full speed', 'A single winding makes a pulsing field that cannot start the rotor', 'To protect against overload', 'To raise the voltage'], a: 1, why: 'A single winding makes a field that alternates but does not rotate, so a stationary rotor has no net starting torque.' },
      { q: 'At roughly what speed does the centrifugal switch open?', opts: ['10 percent of synchronous', '50 percent', '75 percent', '100 percent'], a: 2, why: 'Typically around 70 to 80 percent of synchronous speed.' },
      { q: 'A 60 Hz capacitor of 100 µF has what reactance? (Xc = 1 ÷ 2πfC)', opts: ['26.5 ohms', '2.65 ohms', '265 ohms', '0.0265 ohms'], a: 0, why: '1 ÷ (377 × 0.0001) = 26.5 ohms.' },
      { q: 'How do you reverse a capacitor-start motor?', opts: ['Swap L1 and L2', 'Swap the leads of the start winding only', 'Swap both windings', 'Add a second capacitor'], a: 1, why: 'The start winding leading or lagging the main winding sets the direction. Swapping line leads does nothing for AC.' },
      { q: 'Which type has no switch and keeps one capacitor in the circuit at all times?', opts: ['Split-phase', 'Capacitor-start', 'Permanent split capacitor', 'Shaded-pole'], a: 2, why: 'A permanent split capacitor motor has the capacitor in series with the auxiliary winding continuously.' },
      { q: 'A motor hums and will not start, but the shaft turns freely by hand. What is the first likely cause?', opts: ['Bad start capacitor or switch', 'Too much grease', 'Wrong frame size', 'High supply voltage'], a: 0, why: 'A free shaft and a hum point to a start circuit problem, a failed capacitor or a switch not closing.' }
    ],
    assume: [
      'All types are drawn as four-pole, 60 Hz, 1800 rpm synchronous. Two-pole (3600 rpm) motors work the same way.',
      'Typical torque, current and size ranges are rule-of-thumb values for general-purpose motors and vary widely by design.',
      'Phase shifts of 30, 80 and 85 degrees are typical values; the real angle changes with speed, load and capacitor size.',
      'The start capacitor ranges (for example 189 to 227 µF) are stock sizes in the common rating series; I show the lower value in the example. The sliders use a single value for a simple calculation.',
      'Current flow animation shows the idea of the shift between windings; the dots do not represent actual electron speed.'
    ],
    refs: [
      { t: 'NEMA MG 1, Motors and Generators (single-phase motor types and ratings)', u: 'https://www.nema.org/standards/view/motors-and-generators' },
      { t: 'NFPA 70 (2023 NEC), Article 430 and Table 430.248, Full-Load Currents, Single-Phase AC Motors', u: 'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70' },
      { t: 'Motor lead connections and numbering (BCcampus Basic Motor Control)', u: 'https://opentextbc.ca/basicmotorcontrol/chapter/motor-lead-connections/' }
    ]
  })
  /* ===================== 4. BRUSHED DC MOTOR ===================== */
  var DC = { Ra: 1.0, Rse: 0.15, Rf: 240, Vr: 120, Iar: 8, nr: 1750, Ke: 0, Tfr: 0.82 }
  DC.Ke = (DC.Vr - DC.Iar * DC.Ra) / (DC.nr * 2 * Math.PI / 60) // V per rad/s at rated flux
  var DCT = { 1: 'Permanent magnet', 2: 'Shunt wound', 3: 'Series wound', 4: 'Compound wound (cumulative)', 5: 'Separately excited' }
  function dcPhi(type, x, Vs, fl) {
    var shunt = Vs / DC.Vr * fl / 100, ser = x * 1.6 / (1 + 0.6 * x)
    if (type === 1) return 1
    if (type === 2) return shunt
    if (type === 3) return ser
    if (type === 4) return 0.85 * shunt + 0.15 * ser
    return fl / 100
  }
  function dcCalc(v) {
    var type = v.type, Vs = v.V, fl = v.fl, L = v.L / 100, w = 2 * Math.PI / 60
    var Ra = DC.Ra + (type === 3 ? DC.Rse : type === 4 ? DC.Rse * 0.7 : 0)
    var Tshaft = L * (746 / (DC.nr * w)), Tem = Tshaft + DC.Tfr
    var lo = 0, hi = Vs / Ra, i, Ia
    for (i = 0; i < 60; i++) { Ia = (lo + hi) / 2; var phi = dcPhi(type, Ia / DC.Iar, Vs, fl), T = DC.Ke * phi * Ia; if (T < Tem) lo = Ia; else hi = Ia }
    Ia = (lo + hi) / 2; var phi2 = Math.max(0.02, dcPhi(type, Ia / DC.Iar, Vs, fl)), stalled = Ia >= Vs / Ra - 0.05
    var Eb = Math.max(0, Vs - Ia * Ra), n = stalled ? 0 : Eb / (DC.Ke * phi2) * 60 / (2 * Math.PI), Ish = type === 2 || type === 4 ? Vs / DC.Rf * fl / 100 : 0
    var Pout = Math.max(0, (Tem - DC.Tfr) * n * w), Pin = Vs * (Ia + Ish), eff = Pin > 0 ? Pout / Pin : 0, Ia0 = Vs / Ra
    var rows = [['Motor type', DCT[type]], ['Supply voltage', Vs, 'V', Vs > 132 ? 'bad' : Vs > 120 ? 'warn' : ''], ['Armature current Ia', Ia, 'A', Ia > 2 * DC.Iar ? 'bad' : Ia > 1.2 * DC.Iar ? 'warn' : 'good'], ['Back EMF Eb = V - Ia × Ra', Eb, 'V'], ['Relative flux', f1(phi2 * 100, 0), '%'],
      ['Torque developed T = Kt × flux × Ia', f1(Tem, 2), 'N·m'], ['Shaft torque (after friction)', f1(Math.max(0, Tshaft), 2), 'N·m'], ['Speed', f1(n, 0), 'rpm', n > 2.2 * DC.nr ? 'bad' : n > 1.3 * DC.nr ? 'warn' : 'good'], ['Shaft power', f1(Pout / 746, 2), 'hp'], ['Input power', Pin, 'W'], ['Efficiency', f1(eff * 100, 0), '%'], ['Starting current with no starter or drive (V ÷ Ra)', Ia0, 'A', 'bad']]
    if (type === 2 || type === 4) rows.splice(4, 0, ['Shunt field current', Ish, 'A'])
    var nt = []
    if (n > 2.2 * DC.nr) nt.push('Dangerous speed. A series motor with little or no load, or a shunt motor that loses its field, keeps speeding up until the armature flies apart. Series motors must always be connected directly to their load (never by a belt that can slip or break) and a field-loss relay protects shunt motors.')
    if (type === 3 && L < 0.2) nt.push('Series motor running nearly unloaded: flux falls with the current, so speed climbs without limit. This is the classic runaway.')
    if (stalled) nt.push('Stalled: with no speed there is no back EMF, so the armature current is only limited by its small resistance. It will burn the armature or trip protection.')
    if (Ia > 1.2 * DC.Iar && !stalled) nt.push('Armature current is above rated. Heat rises as the square of current, so overload protection must trip before the windings are damaged.')
    if (Vs > 120) nt.push('Supply is over the 120 V nameplate. Speed and commutator stress both go up.')
    if ((type === 1 || type === 3) && fl < 100) nt.push('The field slider does nothing for this type: a permanent magnet or series field cannot be weakened with a field rheostat.')
    if (type === 2 || type === 5) { if (fl < 100) nt.push('Weakening the field raises speed above base speed, but torque per amp falls with the field. Do not weaken the field of a heavily loaded motor.') }
    if (!nt.length) nt.push('Normal running. Speed falls only a little with load because back EMF nearly balances the supply. Back EMF is what limits the current once the armature is turning.')
    return { rows: rows, notes: nt, m: { type: type, Ia: Ia, Ish: Ish, n: n, phi: phi2, Eb: Eb, stalled: stalled, Vs: Vs, L: L } }
  }
  function dcCoil(x, y0, y1, w, col) { var h = (y1 - y0) / 4, d = 'M' + x + ' ' + y0; for (var k = 0; k < 4; k++) d += ' a10,' + (h / 2).toFixed(1) + ' 0 0 1 0,' + h.toFixed(1); return pa(d, 'none', col, w, ' stroke-linecap="round"') }
  var DCP = {
    1: [['a', [[150, 278], [150, 404]]]], 2: [['a', [[150, 278], [150, 404]]], ['f', [[330, 278], [330, 404]]]], 3: [['a', [[150, 278], [150, 404]]]],
    4: [['a', [[150, 278], [150, 404]]], ['f', [[330, 278], [330, 404]]]], 5: [['a', [[150, 278], [150, 404]]], ['f', [[330, 372], [330, 288], [430, 288], [430, 372], [330, 372]]]]
  }
  function dcSchem(t) {
    var h = ln(30, 278, 600, 278, '#dc2626', 2) + ln(30, 404, 600, 404, '#2563eb', 2) + tx(14, 282, '+', 16, '#dc2626', '', ' font-weight="700"') + tx(14, 408, '-', 16, '#2563eb', '', ' font-weight="700"')
    var ser = t === 3 || t === 4
    h += ln(150, 278, 150, ser ? 288 : 318, C.ink, 2) + (ser ? dcCoil(150, 288, 312, 5, C.cuD) + ln(150, 312, 150, 318, C.ink, 2) + tx(170, 304, 'Series field S1-S2', 12) : '')
    h += ci(150, 342, 24, '#fff', C.ink, ' stroke-width="2"') + tx(150, 348, 'M', 16, C.ink, 'middle', ' font-weight="700"') + rc(122, 336, 6, 12, '#1f2937') + rc(172, 336, 6, 12, '#1f2937') + ln(150, 366, 150, 404, C.ink, 2) + tx(176, 372, 'Armature A1-A2', 12) + tx(176, 326, '', 12)
    if (t === 2 || t === 4) h += ln(330, 278, 330, 288, C.ink, 2) + rc(322, 288, 16, 24, '#f8fafc', C.ink) + ln(316, 316, 344, 284, C.ink, 2) + ln(330, 312, 330, 322, C.ink, 2) + dcCoil(330, 322, 388, 3.5, C.cuD) + ln(330, 388, 330, 404, C.ink, 2) + tx(352, 302, 'Field rheostat', 12) + tx(352, 356, 'Shunt field F1-F2', 12)
    if (t === 5) h += dcCoil(330, 300, 360, 3.5, C.cuD) + ln(330, 288, 330, 300, C.ink, 2) + ln(330, 288, 430, 288, C.ink, 2) + ln(430, 288, 430, 318, C.ink, 2) + ln(418, 318, 442, 318, C.ink, 3) + ln(424, 326, 436, 326, C.ink, 2) + ln(430, 326, 430, 372, C.ink, 2) + ln(430, 372, 330, 372, C.ink, 2) + ln(330, 360, 330, 372, C.ink, 2) + tx(446, 324, 'Separate field supply', 12) + tx(352, 340, 'Field F1-F2', 12)
    if (t === 1) h += rc(262, 326, 40, 18, '#dc2626', '#7f1d1d', 3) + tx(282, 339, 'N', 12, '#fff', 'middle', ' font-weight="700"') + rc(262, 346, 40, 18, '#2563eb', '#1e3a8a', 3) + tx(282, 359, 'S', 12, '#fff', 'middle', ' font-weight="700"') + tx(312, 350, 'Permanent magnets', 12)
    return h + '<g id="dfl"></g>'
  }
  function dcSvg() {
    var h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    h += gp('yoke', '0,-60', rc(64, 79, 248, 16, '#a9b5c1', C.feD, 4) + tx(150, 91, 'Yoke (frame)', 12, C.ink, 'middle') + rc(64, 95, 8, 6, '#a9b5c1', C.feD) + rc(304, 95, 8, 6, '#a9b5c1', C.feD))
    h = h.replace('</defs>', '</defs>' + '<g>' + rc(40, 77, 20, 176, C.fe, C.feD, 5) + rc(316, 77, 20, 176, C.fe, C.feD, 5) + rc(30, 150, 30, 30, C.feL, C.feD, 4) + rc(316, 148, 34, 34, C.feL, C.feD, 4) + tx(14, 270, '', 12) + '</g>')
    h += gp('shaft-bearings', '190,40', rc(22, 158, 330, 14, 'url(#gMet)', C.feD, 2) + rc(26, 155, 36, 4, C.dk, C.dk, 1) + rc(42, 148, 16, 32, '#e2e8f0', C.dk, 2) + rc(42, 156, 16, 4, '#cbd5e1', C.dk) + rc(318, 148, 16, 32, '#e2e8f0', C.dk, 2) + ci(50, 152, 3, '#f8fafc', C.dk) + ci(326, 152, 3, '#f8fafc', C.dk) + tx(4, 70, 'Shaft and bearings', 12) + ln(30, 74, 30, 158, C.ink, 1))
    h += gp('field-poles', '', rc(150, 95, 50, 14, '#7d8a97', C.feD, 0, ' id="pt"') + rc(112, 109, 126, 8, '#7d8a97', C.feD, 2, ' id="pt2"') + rc(150, 221, 50, 14, '#7d8a97', C.feD, 0, ' id="pb"') + rc(112, 213, 126, 8, '#7d8a97', C.feD, 2, ' id="pb2"') + tx(175, 105, 'Pole', 11, '#fff', 'middle') + tx(175, 231, 'Pole', 11, '#fff', 'middle'))
    var fc = function (x, y) { var s = rc(x, y, 28, 13, 'url(#gCu)', C.cuD, 2); for (var q = x + 5; q < x + 27; q += 5) s += ln(q, y + 1, q, y + 12, C.cuD, 1); return s }
    h += gp('field-coils', '0,-28', '<g id="fcl">' + fc(122, 96) + fc(200, 96) + fc(122, 222) + fc(200, 222) + '</g>' + tx(175, 252, 'Field coils', 12, C.ink, 'middle'))
    var ab = ''; for (var k = 0; k < 12; k++) ab += ln(96, 165 + 38 * Math.sin(k * 0.5236), 246, 165 + 38 * Math.sin(k * 0.5236 + 0.18), '#7b8794', 3, ' id="ab' + k + '" opacity=".6"')
    h += gp('armature', '150,40', rc(92, 121, 158, 88, 'url(#gMet)', C.feD) + ab + pa('M92 134 C 70 134 70 196 92 196', 'none', C.cuD, 9) + pa('M92 134 C 70 134 70 196 92 196', 'none', C.cu, 6, ' id="aw1"') + pa('M250 134 C 272 134 272 196 250 196', 'none', C.cuD, 9) + pa('M250 134 C 272 134 272 196 250 196', 'none', C.cu, 6, ' id="aw2"') + rc(96, 123, 150, 5, 'url(#gCu)', C.cuD) + rc(96, 202, 150, 5, 'url(#gCu)', C.cuD) + tx(171, 170, 'Armature', 12, C.ink, 'middle', HALO))
    var cb = ''; for (var j = 0; j < 12; j++) cb += ln(264, 165 + 27 * Math.sin(j * 0.5236), 298, 165 + 27 * Math.sin(j * 0.5236), '#e3a066', 4, ' id="cb' + j + '"')
    h += gp('commutator', '225,40', rc(262, 135, 38, 60, '#8f531f', C.cuD, 3) + cb + ln(250, 150, 262, 150, C.cu, 2) + ln(250, 180, 262, 180, C.cu, 2) + tx(281, 214, 'Commutator', 12, C.ink, 'middle'))
    h += gp('brushes', '0,-50', rc(262, 100, 18, 22, '#475569', C.dk, 2) + rc(284, 100, 18, 22, '#475569', C.dk, 2) + pa('M271 102 l-5 4 l10 4 l-10 4 l5 4', 'none', '#f59e0b', 1.5) + pa('M293 102 l-5 4 l10 4 l-10 4 l5 4', 'none', '#f59e0b', 1.5) + rc(264, 120, 14, 16, '#111827', '#000', 1) + rc(286, 120, 14, 16, '#111827', '#000', 1) + pa('M279 130 C 284 112 290 112 296 120', 'none', C.cu, 1.5) + tx(284, 96, 'Brushes', 12, C.ink, 'middle'))
    h += gp('terminals', '', rc(10, 258, 620, 154, '#f8fafc', '#cbd5e1', 6) + '<g id="dsch">' + dcSchem(2) + '</g>' + tx(480, 398, '', 12))
    return h + '</svg>'
  }
  PARTS.add({
    id: 'dc-motor-brushed', group: G, name: 'Brushed DC motor (shunt, series, compound, PM)',
    tag: 'A magnet field and a rotating armature kept pushing in one direction by a commutator and brushes, with speed and torque you can set with voltage or flux.',
    keywords: 'dc motor brushed commutator brushes armature field winding shunt series compound permanent magnet back emf runaway torque speed control',
    svg: dcSvg(),
    parts: [
      { id: 'yoke', name: 'Yoke (frame)', what: 'The steel cylinder that holds the poles. It is also the return path for the field flux.', does: 'Completes the magnetic circuit between the north and south poles and supports everything. The drawing shows the upper half only.', look: 'Cast or rolled steel; solid on older motors, laminated on motors fed from a drive with SCR or PWM output because the ripple current would heat solid iron.' },
      { id: 'field-poles', name: 'Field poles (or permanent magnets)', what: 'Iron pole pieces bolted to the yoke with wide shoes at the tips next to the armature. On a small PM motor they are ceramic or rare-earth magnets bonded to the yoke instead.', does: 'Concentrate the field flux across the air gap into the armature. Torque and back EMF are directly proportional to this flux.', look: 'A permanent-magnet motor has no field winding or field terminals, only the two armature leads. If you see F1 and F2 on the nameplate, it has field coils.' },
      { id: 'field-coils', name: 'Field coils', what: 'Copper windings on the poles. Shunt fields are many turns of fine wire; series fields are a few turns of heavy wire.', does: 'Make the field flux when current flows. A shunt field connects across the supply (or a separate source) and gives nearly constant flux; a series field carries the armature current and the flux rises and falls with load.', look: 'Resistance check: shunt field is tens to hundreds of ohms, series field a fraction of an ohm. Open shunt field at speed makes the motor race, a hazard.', calc: 'Shunt: flux set by Vf ÷ Rf. Series: flux set by Ia' },
      { id: 'armature', name: 'Armature (rotor core and windings)', what: 'A laminated slotted iron core on the shaft with copper coils in the slots. Coil ends connect to the commutator bars.', does: 'Current in the conductors in the field flux makes force, and torque is the sum around the armature. It also generates a voltage as it spins in the field, called back EMF.', look: 'Burned windings smell sour, bars blacken. A growler or bar-to-bar resistance test finds shorted coils. A grounded armature shows low megger readings.', calc: 'T = Kt × flux × Ia   Eb = Ke × flux × speed' },
      { id: 'commutator', name: 'Commutator', what: 'A ring of copper bars insulated from each other by mica, mounted on the shaft. Each bar connects to an armature coil.', does: 'Flips the current in each coil as it passes the neutral zone, so the torque on the coil keeps pushing the same way. It is a mechanical rectifier.', look: 'A healthy commutator is smooth with a dark chocolate-brown polish film. Burned bars, flat spots, raised mica or heavy copper dust mean trouble. Never sand with coarse paper; a fine stone is used.' },
      { id: 'brushes', name: 'Brushes and holders', what: 'Blocks of carbon-graphite pressed onto the commutator by springs in holders, with a flexible copper pigtail to the terminal.', does: 'Carry current from the stationary supply into the rotating armature. Only wear parts: brushes wear and must be replaced.', look: 'Sparking at the brushes is the first sign of trouble. Replace brushes before they wear down to the wear line or the spring bottoms. Brushes must be the grade the maker specifies and sit on the neutral plane.' },
      { id: 'shaft-bearings', name: 'Shaft, end bells and bearings', what: 'A steel shaft turning in two bearings carried by the end bells. One end bell carries the brush gear.', does: 'Transfers torque to the load, and holds the armature in the exact center with a small air gap.', look: 'Same bearing failures as any motor. Lubricant creeping on to the commutator ruins the brushes. A brush end bell has to be reassembled with the brush rigging in the exact original position.' },
      { id: 'terminals', name: 'Terminal markings and connections', what: 'NEMA terminal markings: A1 and A2 for the armature, F1 and F2 for a shunt field, S1 and S2 for a series field. The diagram shows the connection you select.', does: 'The way you tie field and armature together decides the character of the motor: speed regulation, starting torque and runaway risk.', look: 'To reverse a DC motor swap the armature leads (A1 and A2) or the field leads, never both. Wrong field polarity on a compound motor makes it differential and unstable.', calc: 'Reverse: swap A1/A2 or F1/F2, not both' }
    ],
    controls: [
      { id: 'type', label: 'Field connection', type: 'select', val: 2, opts: [[1, 'Permanent magnet'], [2, 'Shunt'], [3, 'Series'], [4, 'Compound (cumulative)'], [5, 'Separately excited']] },
      { id: 'V', label: 'Armature supply', min: 20, max: 150, step: 5, val: 120, unit: 'V' },
      { id: 'fl', label: 'Field strength (rheostat)', min: 30, max: 100, step: 5, val: 100, unit: '%' },
      { id: 'L', label: 'Load (percent of rated torque)', min: 0, max: 150, step: 5, val: 50, unit: '%' },
      { id: 'dir', label: 'Direction', type: 'select', val: 0, opts: [[0, 'Forward'], [1, 'Reverse (swap armature leads)']] }
    ],
    calc: dcCalc,
    draw: function (svg, v, res, t) {
      var m = res.m, dt = Math.max(0, Math.min(0.1, t - (svg._t == null ? t : svg._t))); svg._t = t
      var sch = $(svg, 'dsch'); if (sch && sch.getAttribute('data-t') !== String(v.type)) { sch.innerHTML = dcSchem(v.type); sch.setAttribute('data-t', String(v.type)) }
      svg._a = (svg._a || 0) + dt * Math.min(520, m.n * 6 * 0.012) * (v.dir ? -1 : 1); var a = svg._a * Math.PI / 180
      for (var k = 0; k < 12; k++) { var an = a + k * 0.5236, e = $(svg, 'ab' + k); at(e, 'y1', (165 + 38 * Math.sin(an)).toFixed(1)); at(e, 'y2', (165 + 38 * Math.sin(an + 0.18)).toFixed(1)); at(e, 'opacity', (0.15 + 0.7 * Math.max(0, Math.cos(an))).toFixed(2)) }
      for (var j = 0; j < 12; j++) { var aj = a + j * 0.5236, ec = $(svg, 'cb' + j), cs = Math.cos(aj), sn = Math.sin(aj); at(ec, 'y1', (165 + 27 * sn).toFixed(1)); at(ec, 'y2', (165 + 27 * sn).toFixed(1)); at(ec, 'opacity', cs > 0 ? 1 : 0.1); at(ec, 'stroke', sn > 0.92 ? '#f59e0b' : '#e3a066'); at(ec, 'stroke-width', (1.5 + 3.5 * Math.max(0, cs)).toFixed(1)) }
      var heat = Math.min(1, m.Ia / (2 * DC.Iar)), wc = 'rgb(' + Math.round(201 + 54 * heat) + ',' + Math.round(123 - 40 * heat) + ',' + Math.round(58 - 20 * heat) + ')'
      at($(svg, 'aw1'), 'stroke', wc); at($(svg, 'aw2'), 'stroke', wc)
      var pm = v.type === 1, fo = pm ? 0.12 : Math.max(0.35, Math.min(1, m.phi))
      at($(svg, 'fcl'), 'opacity', fo)
      ;['pt', 'pt2'].forEach(function (id) { at($(svg, id), 'fill', pm ? '#dc2626' : '#7d8a97') }); ;['pb', 'pb2'].forEach(function (id) { at($(svg, id), 'fill', pm ? '#2563eb' : '#7d8a97') })
      var h = '', sp = 25 + m.Ia * 9
      ;(DCP[v.type] || []).forEach(function (p) {
        var pts = p[1], L = spLen(pts), cur = p[0] === 'a' ? m.Ia : (v.type === 5 ? 0.5 * v.fl / 100 : m.Ish), n = Math.max(3, Math.round(L / 20)), spd = p[0] === 'a' ? sp : 20 + cur * 40
        if (cur < 0.02) return
        for (var i = 0; i < n; i++) { var s = (L * i / n + t * spd) % L, q = spPt(pts, s); h += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="3.3" fill="' + (p[0] === 'a' ? '#dc2626' : '#2563eb') + '" opacity=".9"/>' }
      })
      var fl = $(svg, 'dfl'); if (fl) fl.innerHTML = h
    },
    formulas: [
      { name: 'Back EMF and armature current', eq: 'Eb = V - Ia × Ra   so   Ia = (V - Eb) ÷ Ra', vars: 'Eb back EMF (volts), Ra armature resistance (ohms)', why: 'A spinning armature in a magnetic field is also a generator. Its voltage opposes the supply. The armature resistance is tiny, so the current is set by the small difference between the supply and the back EMF, and falls as the motor speeds up.', ex: '120 V supply, armature resistance 1 ohm, back EMF 112 V: Ia = (120 - 112) ÷ 1 = 8 A.' },
      { name: 'Starting current', eq: 'Ia(start) = V ÷ Ra', why: 'At standstill the back EMF is zero, so only the armature resistance limits the current. That can be 10 to 20 times rated current, so large DC motors need a starting resistor or a drive that limits current.', ex: '120 V ÷ 1 ohm = 120 A, fifteen times the 8 A rating.' },
      { name: 'Torque', eq: 'T = Kt × flux × Ia', vars: 'Kt a constant of the machine', why: 'Torque depends on flux and armature current only. Weaken the field and you need more armature current for the same torque.', ex: 'Halve the flux at the same torque and the armature current doubles.' },
      { name: 'Speed', eq: 'n = (V - Ia × Ra) ÷ (Ke × flux)', why: 'Speed rises with voltage and falls as flux goes up. That is why you raise speed by lowering the field (above base speed) or by raising armature voltage (below base speed).', ex: 'Cutting the field of a shunt motor by 20 percent with the same load raises speed by about 25 percent.' },
      { name: 'Series motor load behavior', eq: 'Flux is roughly proportional to Ia, so T goes with Ia² and speed rises as load falls', why: 'More load pulls more current, which strengthens the field, so torque climbs very quickly (great for starting). But with no load the current and flux fall low and speed climbs toward destruction.', ex: 'Twice the armature current gives about four times the torque (below saturation).' },
      { name: 'Power and horsepower', eq: 'Pdeveloped = Eb × Ia   hp = T (lb-ft) × rpm ÷ 5252', why: 'The electrical power converted to mechanical power is back EMF times armature current. The rest of the input power is losses in the armature and field copper, brushes, and friction.', ex: '112 V × 8 A = 896 W developed, about 1.2 hp, and about 1 hp after losses.' },
      { name: 'Speed regulation', eq: 'Regulation = (no-load speed - full-load speed) ÷ full-load speed', why: 'A shunt or PM motor drops only a few percent from no load to full load. A series motor changes enormously.', ex: 'No load 1810, full load 1750: (1810 - 1750) ÷ 1750 = 3.4 percent.' }
    ],
    variations: [
      { name: 'Permanent-magnet motor', text: 'Magnets replace the field coils. Good starting torque, simple, no field loss, speed controlled by armature voltage. Used in small tools, wipers, fans, golf carts and servo motors. Magnets can weaken if overheated or disassembled.', set: { type: 1 } },
      { name: 'Shunt motor', text: 'The field coil is across the supply. Speed is nearly constant from no load to full load, and a field rheostat gives speed control above base speed. Used for machine tools, fans and printing presses. Never open the field circuit while running.', set: { type: 2 } },
      { name: 'Series motor', text: 'Field in series with the armature. Huge starting torque and speed that falls with load. Used for starters, cranes, hoists and traction. Must never run unloaded; no belt drives.', set: { type: 3, L: 15 } },
      { name: 'Compound motor', text: 'Both a shunt and a series field. Strong starting torque like a series motor and a limited no-load speed like a shunt motor. Cumulative compound (fields aiding) is the normal arrangement; differential compound is unstable.', set: { type: 4 } },
      { name: 'Separately excited', text: 'The field has its own supply, so flux and armature voltage are independent. The basis of Ward-Leonard and DC drives, with two control knobs: field for speed above base, armature for below.', set: { type: 5 } },
      { name: 'Field weakening: speed up', text: 'In a shunt or separately excited motor, lowering the field current weakens flux, raises speed and lowers torque per amp. Do not push it far on a loaded motor because the armature current rises.', set: { type: 2, fl: 60, L: 30 } },
      { name: 'Universal motor', text: 'A series DC motor built with laminated iron runs on AC too, because current and flux reverse together and torque stays one way. Found in drills, saws, vacuums, and blenders. It has brushes and a commutator, and runs at high speed.' }
    ],
    field: [
      'Always check for field-loss danger: a shunt or compound motor that loses field current can race. DC drives include field-loss detection; do not defeat it.',
      'Reverse a DC motor by swapping armature leads or field leads, never both. Most drive and starter diagrams swap the armature.',
      'Brush inspection: replace brushes before they are worn to the minimum length or the pigtail contacts the holder. Use the exact brush grade, seat new brushes to the commutator, and keep all brushes in a set the same grade.',
      'Commutator condition: even dark brown polish is good. Bar-edge burning, flat spots, grooving and heavy sparking need service. High mica between bars needs undercutting by a motor shop.',
      'Heavy brush sparking can come from worn brushes, wrong brush position, overload, weak spring pressure, a dirty commutator or a shorted armature coil.',
      'Starting a DC motor straight across the line draws about 10 to 20 times the rated current. Use a starter with a resistor or current-limited drive, as set by the NEC rules for motors (Article 430) and the manufacturer.',
      'Megger the armature and field separately to ground. Check each field coil resistance against the data plate. A winding that reads open is bad; one that reads low may have shorted turns.',
      'Check brush dust, oil and carbon dust conductivity inside the motor. Carbon dust can track across the commutator risers and cause flashover.',
      'Series motors on starters and hoists must be geared or directly coupled to the load, never belted, because a belt that breaks removes the load and the motor runs away.'
    ],
    tour: [
      { title: 'What a brushed DC motor does', focus: ['armature', 'field-poles'], explode: 0, zoom: false, text: 'A brushed DC motor turns direct current into rotation using a magnetic field and a commutator. The field is fixed and the armature turns inside it. Its current and field create torque, and its spinning also creates a voltage called back EMF that limits the current.' },
      { title: 'The stator: yoke, poles and field', focus: ['yoke', 'field-poles', 'field-coils'], explode: 80, text: 'The yoke is the steel body. Bolted inside are the field poles, with copper field coils around them. Current in the coils makes north and south poles facing each other. On small motors, permanent magnets replace the coils. Pull the pieces apart to see how they fit.' },
      { title: 'The armature', focus: ['armature'], explode: 100, text: 'The armature is a laminated iron core with copper coils in slots. Current in conductors sitting in the magnetic field creates a force, and the sum of all those forces is torque. As it turns, the coils also generate voltage, which opposes the supply.' },
      { title: 'Commutator and brushes', focus: ['commutator', 'brushes'], explode: 100, text: 'Each armature coil goes to a pair of commutator bars. Carbon brushes press on the bars and carry current in from the outside. As the armature turns, the bar under each brush changes, so the current in each coil reverses just as it passes between the poles. That keeps the torque in one direction. Watch the bars slide under the brushes in the animation.' },
      { title: 'Back EMF and speed', focus: ['armature', 'commutator'], explode: 0, zoom: false, text: 'At standstill there is no back EMF, so current is only limited by the tiny armature resistance, often fifteen times rated. As speed rises, back EMF rises and the current drops until torque matches the load. That is why a loaded DC motor draws more current and slows a little.' },
      { title: 'Shunt, series and compound', focus: ['terminals', 'field-coils'], explode: 0, zoom: false, text: 'How you connect the field makes three different motors. A shunt field gives steady speed. A series field gives huge starting torque but runs away with no load. Compound has both. Use the select control to see each connection and how the current flows.' },
      { title: 'Speed control', focus: ['field-coils', 'armature'], explode: 0, zoom: false, text: 'To change speed below base speed, change the armature voltage. To go above base speed, weaken the field. Try both sliders and compare speed and current. A modern drive does this with SCRs or transistors rather than rheostats.' },
      { title: 'Runaway, wear and what fails', focus: ['brushes', 'commutator', 'field-coils'], explode: 100, text: 'Brushes wear and need replacing, and commutators get burned bars from sparking. The big danger is runaway: a series motor with no load, or a shunt motor that loses its field, will accelerate until it destroys itself. Use direct coupling for series motors and field-loss protection on shunt motors.' }
    ],
    summary: [
      'A commutator and brushes keep reversing the current in each armature coil so torque always pushes one way.',
      'Back EMF Eb = V - Ia × Ra opposes the supply and limits current once the motor is turning.',
      'Torque goes with flux × armature current; speed goes with (V - Ia × Ra) ÷ flux.',
      'Series motors have great starting torque but run away with no load. Shunt motors hold nearly steady speed. Never open a shunt field.',
      'Reverse by swapping the armature leads or the field leads, not both. Check brushes, commutator and brush position for trouble.'
    ],
    quiz: [
      { q: 'A DC motor on 120 V has an armature resistance of 0.5 ohm and runs at 104 V back EMF. What is the armature current?', opts: ['16 A', '32 A', '208 A', '8 A'], a: 1, why: 'Ia = (120 - 104) ÷ 0.5 = 32 A.' },
      { q: 'Why is starting current so high on a DC motor?', opts: ['The field is too strong', 'There is no back EMF at standstill, so only the armature resistance limits current', 'The brushes short out', 'The supply voltage doubles'], a: 1, why: 'Back EMF is proportional to speed. Zero speed means zero back EMF.' },
      { q: 'Which motor can run away if its load is removed?', opts: ['Shunt motor with intact field', 'Permanent magnet motor', 'Series motor', 'Separately excited motor with full field'], a: 2, why: 'In a series motor the flux falls with current, so with no load the speed keeps climbing.' },
      { q: 'How do you reverse a DC shunt motor?', opts: ['Swap both the armature and field leads', 'Swap the armature leads or the field leads, but not both', 'Swap the supply and ground', 'Change the brush grade'], a: 1, why: 'Reversing either field polarity or armature current reverses torque. Swapping both would cancel.' },
      { q: 'Weakening the field of a loaded shunt motor does what?', opts: ['Lowers speed', 'Raises speed and raises armature current for the same torque', 'Nothing', 'Stops it'], a: 1, why: 'Less flux means less back EMF at a given speed, so speed rises, and more armature current is needed for the same torque.' },
      { q: 'What is a commutator?', opts: ['A mechanical rectifier that reverses coil current', 'A cooling fan', 'A field coil', 'A sensor'], a: 0, why: 'It switches each coil as it passes the neutral zone so torque stays in one direction.' }
    ],
    assume: [
      'The model is a 1 hp, 120 V motor rated 8 A and 1750 rpm with 1 ohm armature resistance and constant friction loss. Real motors have different numbers.',
      'Magnetic saturation is approximated by a simple curve for the series field. Armature reaction, brush drop and commutation effects are ignored.',
      'Compound motor is cumulative, with the shunt field supplying 85 percent of rated flux and the series field 15 percent at rated current.',
      'Shunt flux is assumed proportional to field current; field rheostat modeled as a percentage of rated field current.',
      'The animation speed is capped so you can see it. Runaway speeds are indicated by the readout and warnings, not by faster spinning.'
    ],
    refs: [
      { t: 'NEMA MG 1, Motors and Generators (DC machines, terminal markings A1 A2 F1 F2 S1 S2)', u: 'https://www.nema.org/standards/view/motors-and-generators' },
      { t: 'NFPA 70 (2023 NEC), Article 430 and Table 430.247, Full-Load Current, Direct-Current Motors', u: 'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70' },
      { t: 'Hyperphysics: DC motor basics and back EMF (Georgia State University)', u: 'http://hyperphysics.phy-astr.gsu.edu/hbase/magnetic/motdc.html' },
      { t: 'IEEE Std 43, Insulation resistance testing of rotating machinery', u: 'https://standards.ieee.org/ieee/43/190/' }
    ]
  })
  /* ===================== 5. SYNCHRONOUS MOTOR AND ALTERNATOR ===================== */
  function syPhi(x) { return 1.25 * x / (1 + 0.25 * x) }
  function syCalc(v) {
    var P = v.P, gen = v.mode === 0, x = v.If / 100, phi = syPhi(x), L = v.L / 100, rows, n = [], m
    if (gen) {
      var N = v.rpm, f = P * N / 120, fr = f / 60, Xs = 1.0 * fr, E = 1.8 * phi * fr, sinp = 0.6, cosp = 0.8, rad = E * E - Math.pow(L * Xs * cosp, 2)
      var Vpu = rad > 0 ? Math.max(0, -L * Xs * sinp + Math.sqrt(rad)) : 0, V = Vpu * 480, I = L * 150.4, kVA = Math.sqrt(3) * V * I / 1000, kW = kVA * 0.8
      var Ereq = Math.sqrt(Math.pow(1 + L * Xs * sinp, 2) + Math.pow(L * Xs * cosp, 2)), phReq = Math.min(4.9, Ereq / (1.8 * fr)), xReq = phReq / (1.25 - 0.25 * phReq) * 100, vhz = fr > 0 ? Vpu / fr : 0
      var fcl = Math.abs(f - 60) <= 0.6 ? 'good' : Math.abs(f - 60) <= 3 ? 'warn' : 'bad', vcl = Math.abs(Vpu - 1) <= 0.05 ? 'good' : Math.abs(Vpu - 1) <= 0.1 ? 'warn' : 'bad'
      rows = [['Mode', 'AC generator (alternator)'], ['Poles', P], ['Prime mover speed N', N, 'rpm'], ['Output frequency f = P × N ÷ 120', f1(f, 1), 'Hz', fcl], ['Field current', f1(v.If, 0), '% of rated'], ['Terminal voltage (line to line)', V, 'V', vcl], ['Volts per hertz (1.00 = normal)', f1(vhz, 2), '', vhz > 1.1 ? 'bad' : vhz > 1.05 ? 'warn' : 'good'], ['Load current (0.8 power factor lagging)', I, 'A'], ['Output', f1(kVA, 1), 'kVA'], ['Real power', f1(kW, 1), 'kW'],
        ['Field needed to hold 480 V at this load', f1(xReq, 0), '% of rated', 'good'], ['Rated nameplate (this model)', '125 kVA, 100 kW, 480 V, 150 A, 60 Hz']]
      if (vhz > 1.1) n.push('High volts per hertz: the iron is overexcited and the generator, and any transformer on it, will overheat. An AVR with under-frequency roll-off protects against this when the engine slows down.')
      if (vcl === 'bad' && Vpu < 0.9) n.push('Voltage is low. Either the field current is too low for this load or the speed is too slow. A regulator (AVR) would raise the field to compensate.')
      if (Vpu > 1.1) n.push('Voltage is high. Reduce field current, or let an AVR do it, before the load equipment is damaged by overvoltage.')
      if (fcl === 'bad') n.push('The frequency is off. Frequency follows engine speed exactly: f = P × N ÷ 120. Frequency drift means a governor problem on the engine, not a generator field problem.')
      if (L > 1.0) n.push('Overloaded: current is above the nameplate. The stator windings overheat and the engine droops, dragging frequency down.')
      if (rad <= 0) n.push('Voltage collapse: the field is too weak to carry this much load current through the generator reactance.')
      n.push('Adding load drops voltage because of the voltage drop in the stator windings (synchronous reactance) and so an AVR raises field current as load goes up. Field needed for rated voltage is shown above.')
      m = { gen: true, f: f, N: N, V: Vpu, Vpu: Vpu, I: I, rpm: N, kW: kW, xReq: xReq, fr: fr }
    } else {
      var Fm = v.f, Ns = 120 * Fm / P, Xs2 = 0.6, E2 = 1.166 * phi, hp = 134 * L, Tq = Ns > 0 ? 5252 * hp / Ns : 0, kW2 = 100 * L
      var sd = L * Xs2 / E2, out = sd >= 1 || E2 < 0.01, d = out ? Math.PI / 2 : Math.asin(Math.min(1, sd)), Ip = L, Iq = out ? 0 : -(1 - E2 * Math.cos(d)) / Xs2, Ia = Math.sqrt(Ip * Ip + Iq * Iq), pf = Ia > 0 ? Ip / Ia : 1, kvar = Iq * 120.3 * 480 * Math.sqrt(3) / 1000
      var pm = E2 / Xs2 * 100
      rows = [['Mode', 'Synchronous motor'], ['Poles', P], ['Supply frequency', Fm, 'Hz'], ['Rotor speed = synchronous speed Ns = 120 f ÷ P', f1(Ns, 0), 'rpm'], ['Slip', 0, '%'], ['Field current', f1(v.If, 0), '% of rated'], ['Shaft load', f1(kW2, 0), 'kW'], ['Shaft torque', f1(Tq, 1), 'lb-ft'],
        ['Load angle', out ? 'pulled out of step' : f1(d * 180 / Math.PI, 0), out ? '' : 'degrees', out ? 'bad' : d > 1.05 ? 'warn' : 'good'], ['Pull-out torque available (this field)', f1(pm, 0), '% of rated', pm < 130 ? 'warn' : 'good'], ['Line current', f1(out ? 0 : Ia * 120.3, 0), 'A'],
        ['Power factor', out ? '-' : f1(pf, 2) + (Iq > 0.005 ? ' leading' : Iq < -0.005 ? ' lagging' : ''), '', Iq >= -0.005 ? 'good' : 'warn'], ['Reactive power (positive = leading, like a capacitor)', out ? 0 : f1(kvar, 0), 'kVAR'], ['Rated nameplate (this model)', '100 kW (134 hp), 480 V, unity pf']]
      if (out) n.push('The motor has pulled out of step: the load torque is more than the field can hold. The rotor stops locking to the rotating field, it slips poles, and protection must trip it. Strengthen the field or reduce the load.')
      else if (Iq > 0.005) n.push('Overexcited: strong field makes the motor draw leading current. It acts like a capacitor and supplies reactive power to the plant, correcting the power factor of other motors.')
      else if (Iq < -0.005) n.push('Underexcited: weak field makes the motor draw lagging current like an induction motor. Raise the field current to bring the power factor up to unity or leading.')
      else n.push('Unity power factor: the field is just right and the motor draws only real power.')
      n.push('A synchronous motor runs at exactly synchronous speed, no matter the load (until it pulls out). Speed changes only with supply frequency.')
      n.push('It cannot start on its own from a standstill. It is started as an induction motor using damper (amortisseur) bars in the rotor pole faces, and the DC field is applied when it is near full speed.')
      m = { gen: false, f: Fm, N: Ns, rpm: Ns, Vpu: 1, I: Ia * 120.3, d: d, out: out, Iq: Iq, pf: pf, kvar: kvar, kW: kW2, fr: 1 }
    }
    return { rows: rows, notes: n, m: m }
  }
  var SYP = [[90, 0, 1], [270, 0, -1], [210, 1, 1], [30, 1, -1], [330, 2, 1], [150, 2, -1]]
  function sySvg() {
    var cx = 557, cy = 112, h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    h += gp('shaft-bearings', '0,88', rc(18, 158, 350, 14, 'url(#gMet)', C.feD, 2) + rc(22, 155, 34, 4, C.dk, C.dk, 1) + rc(40, 148, 16, 32, '#e2e8f0', C.dk, 2) + rc(310, 148, 16, 32, '#e2e8f0', C.dk, 2) + ci(48, 152, 3, '#f8fafc', C.dk) + ci(318, 152, 3, '#f8fafc', C.dk) + tx(4, 70, 'Shaft and bearings', 12) + ln(30, 74, 30, 158, C.ink, 1))
    h += rc(78, 84, 20, 162, C.fe, C.feD, 5) + rc(304, 84, 20, 162, C.fe, C.feD, 5) + rc(70, 148, 28, 34, C.feL, C.feD, 4) + rc(304, 148, 32, 34, C.feL, C.feD, 4) + tx(52, 78, 'End bells', 12) + tx(314, 78, 'End bell', 12)
    var lam = ''; for (var x = 128; x < 282; x += 7) lam += ln(x, 105, x, 129, C.feD, .6) + ln(x, 201, x, 225, C.feD, .6)
    h += gp('stator-core', '', rc(124, 105, 162, 24, 'url(#gMet)', C.feD) + rc(124, 201, 162, 24, 'url(#gMet)', C.feD) + lam + tx(205, 118, 'Stator core', 12, C.ink, 'middle', HALO))
    var cr = ''; for (var p = 0; p < 3; p++) cr += pa('M124 ' + (126 + p * 3) + ' C ' + (98 - p * 3) + ' ' + (126 + p * 3) + ' ' + (98 - p * 3) + ' ' + (204 - p * 3) + ' 124 ' + (204 - p * 3), 'none', PH[p], 5) + pa('M286 ' + (126 + p * 3) + ' C ' + (312 + p * 3) + ' ' + (126 + p * 3) + ' ' + (312 + p * 3) + ' ' + (204 - p * 3) + ' 286 ' + (204 - p * 3), 'none', PH[p], 5)
    h += gp('stator-windings', '0,-34', cr + rc(128, 124, 154, 3, PH[0], '#7f1d1d') + rc(128, 128, 154, 3, PH[1], '#1e3a8a') + rc(128, 199, 154, 3, PH[2], '#14532d') + tx(4, 238, 'Windings', 12) + ln(40, 232, 100, 205, C.ink, 1))
    var rb = ''; for (var k = 0; k < 12; k++) rb += ln(130, 165 + 33 * Math.sin(k * 0.5236), 282, 165 + 33 * Math.sin(k * 0.5236), '#dc2626', 5, ' id="rp' + k + '" opacity=".7"')
    h += gp('rotor', '0,56', rc(128, 131, 154, 68, 'url(#gMet)', C.feD) + rb + rc(118, 134, 12, 62, 'url(#gCu)', C.cuD, 2) + rc(280, 134, 12, 62, 'url(#gCu)', C.cuD, 2) + tx(205, 169, 'Rotor: poles and field coil', 12, C.ink, 'middle', HALO))
    h += gp('frame', '0,-24', rc(100, 87, 210, 18, '#a9b5c1', C.feD, 4) + tx(205, 100, 'Frame', 12, C.ink, 'middle'))
    h += gp('output-terminals', '0,-44', rc(150, 63, 66, 24, '#64748b', C.dk, 3) + rc(146, 58, 74, 7, '#475569', C.dk, 2) + ci(164, 75, 3.5, PH[0]) + ci(178, 75, 3.5, PH[1]) + ci(192, 75, 3.5, PH[2]) + ci(206, 75, 3.5, '#94a3b8') + tx(184, 54, 'Output terminals', 12, C.ink, 'middle'))
    h += gp('slip-rings', '0,88', rc(338, 144, 10, 28, 'url(#gCu)', C.cuD) + rc(354, 144, 10, 28, 'url(#gCu)', C.cuD) + rc(338, 150, 26, 16, 'none', 'none') + tx(351, 196, 'Slip rings', 12, C.ink, 'middle'))
    h += gp('brushes', '0,-40', rc(336, 112, 14, 18, '#475569', C.dk, 2) + rc(352, 112, 14, 18, '#475569', C.dk, 2) + rc(338, 128, 10, 14, '#111827', '#000', 1) + rc(354, 128, 10, 14, '#111827', '#000', 1) + ln(343, 112, 343, 100, '#dc2626', 2) + ln(359, 112, 359, 100, '#2563eb', 2) + tx(351, 94, 'Brushes', 12, C.ink, 'middle'))
    h += gp('exciter', '', ln(343, 100, 343, 76, '#dc2626', 2) + ln(359, 100, 359, 70, '#2563eb', 2) + rc(384, 40, 88, 82, '#f1f5f9', C.dk, 6) + tx(428, 60, 'Exciter + AVR', 12, C.ink, 'middle', ' font-weight="700"') + tx(428, 78, 'DC field supply', 12, C.ink, 'middle') + tx(428, 98, 'If 100%', 12, '#15803d', 'middle', ' id="sxi" font-weight="700"') + tx(428, 114, '', 12, C.ink, 'middle') + ln(343, 76, 384, 76, '#dc2626', 2) + ln(359, 70, 362, 70, '#2563eb', 2) + ln(362, 70, 362, 92, '#2563eb', 2) + ln(362, 92, 384, 92, '#2563eb', 2))
    // end view inset
    var ev = ci(cx, cy, 62, '#aab6c3', C.feD) + ci(cx, cy, 42, '#f1f5f9', C.feD)
    for (var a = 0; a < 360; a += 30) { var q = pos(cx, cy, 52, a); ev += ci(q[0].toFixed(1), q[1].toFixed(1), 4, '#e2e8f0', C.feD, ' opacity=".7"') }
    SYP.forEach(function (p, i) { var q = pos(cx, cy, 52, p[0]); ev += ci(q[0].toFixed(1), q[1].toFixed(1), 5.4, PH[p[1]], '#fff', ' id="ss' + i + '" opacity=".4"') })
    ev += '<g id="sro"><g id="spo"></g>' + ci(cx, cy, 7, '#64748b', C.dk) + '</g>' + tx(cx, 190, 'End view: rotating field poles', 12, C.ink, 'middle')
    h += '<g>' + ev + '</g>'
    h += '<g>' + rc(480, 198, 154, 66, '#fff', '#cbd5e1', 6) + '<path id="sa" d="" fill="none" stroke="' + PH[0] + '" stroke-width="2"/><path id="sb" d="" fill="none" stroke="' + PH[1] + '" stroke-width="2"/><path id="sc" d="" fill="none" stroke="' + PH[2] + '" stroke-width="2"/>' + tx(486, 212, 'Three-phase output', 12, C.ink, '', ' id="sof"') + '</g>'
    // system strip
    var bx = function (x, w, a, b, id) { return rc(x, 296, w, 72, '#f8fafc', C.dk, 8) + tx(x + w / 2, 322, a, 12, C.ink, 'middle', ' font-weight="700"') + tx(x + w / 2, 340, b, 12, '#475569', 'middle', ' id="' + id + '"') }
    var ar = function (x1, x2) { return ln(x1, 332, x2, 332, C.dk, 2) + '<polygon points="' + x2 + ',332 ' + (x2 - 8) + ',327 ' + (x2 - 8) + ',337" fill="' + C.dk + '"/>' }
    h += gp('standby-system', '', rc(10, 276, 620, 136, '#f8fafc', '#cbd5e1', 6) + tx(20, 292, 'System view', 12, '#475569') + bx(24, 124, 'Engine', '1800 rpm', 'sy1') + ar(148, 188) + bx(188, 124, 'Alternator', '60 Hz', 'sy2') + ar(312, 352) + bx(352, 124, 'Transfer switch', 'on generator', 'sy3') + ar(476, 516) + bx(516, 104, 'Load', '480 V', 'sy4') + tx(20, 392, 'The engine sets the speed, the field sets the voltage, the transfer switch keeps utility and generator apart.', 12, '#475569', '', ' id="sys"') + ln(414, 296, 414, 284, '#16a34a', 2) + tx(420, 288, 'Utility', 12, '#16a34a'))
    return h + '</svg>'
  }
  PARTS.add({
    id: 'synchronous-alternator', group: G, name: 'Synchronous motor and alternator (AC generator)',
    tag: 'A DC-fed spinning magnet inside a three-phase winding: turn it with an engine and it makes power, or feed the stator and it runs at exactly line-frequency speed.',
    keywords: 'alternator ac generator synchronous motor rotor field slip rings exciter avr voltage regulator frequency power factor correction over-excited standby generator damper windings',
    svg: sySvg(),
    parts: [
      { id: 'frame', name: 'Frame (housing)', what: 'The outer steel shell that holds the stator core and the end bells. The drawing shows the upper half only.', does: 'Supports the machine, carries ventilation passages, and supports the terminal box and mounting feet.', look: 'The nameplate gives kVA, kW, power factor (usually 0.8), voltage, frequency, rpm, phases and insulation class, and field amps and volts.' },
      { id: 'stator-core', name: 'Stator core', what: 'Laminated steel ring with slots. In a generator this is the armature core.', does: 'Carries the rotating magnetic flux and holds the three-phase windings in its slots.', look: 'Shorted laminations or rotor rubbing leave hot spots and blue-burned steel.' },
      { id: 'stator-windings', name: 'Stator (armature) windings', what: 'Three separate phase windings spaced 120 electrical degrees apart, in the stator slots, with end turns at the ends.', does: 'In a generator the rotating field cuts these windings and induces the three-phase output voltage. In a motor they carry the supply current that makes the rotating field. The output frequency is set by the speed and pole count.', look: 'Meggering them and reading phase-to-phase resistance quickly shows winding trouble. Generator windings usually have 6 or 12 leads brought out, like a dual-voltage motor.', calc: 'f = P × N ÷ 120' },
      { id: 'rotor', name: 'Rotor (field poles and field winding)', what: 'An electromagnet: salient poles with copper field coils (or a round rotor with slots for high-speed machines). The field coil carries DC.', does: 'Makes the north and south poles that revolve with the shaft. More field current means more flux and more output voltage. Motor rotors also carry damper bars in the pole faces for starting.', look: 'Field winding insulation is tested separately by megger. A grounded or shorted field gives low voltage, erratic output or high field current.', calc: 'Generated voltage rises with field flux and with speed' },
      { id: 'slip-rings', name: 'Slip rings', what: 'Two smooth copper or brass rings on the shaft, insulated from each other and the shaft, connected to the two ends of the field winding.', does: 'Let DC current flow into the spinning field winding from stationary brushes.', look: 'Rings should be smooth and polished by the brushes. Grooves, pitting and carbon build-up cause arcing and field loss.' },
      { id: 'brushes', name: 'Brushes', what: 'Spring-loaded carbon blocks that ride on the slip rings.', does: 'Carry the DC field current to the rotor. Brushless generators avoid them by feeding the field from a rotating exciter.', look: 'Brush wear, short springs and dirt are the main maintenance items on brush-type machines. Most modern standby generators are brushless.' },
      { id: 'exciter', name: 'Exciter and voltage regulator (AVR)', what: 'The DC source for the field. It may be a small DC generator, a static rectifier, or a brushless exciter (a small alternator on the shaft with rotating diodes) controlled by the AVR.', does: 'The AVR watches the output voltage and adjusts field current to hold it steady as load changes. On a synchronous motor it sets the power factor.', look: 'Loss of field gives no voltage, or in a motor, loss of synchronism. A failed rotating diode in a brushless exciter gives low output. Voltage hunting often points to the AVR.' },
      { id: 'output-terminals', name: 'Output (or supply) terminals', what: 'Lugs in the terminal box for T1, T2, T3 and neutral (T0).', does: 'A generator delivers power through them to a breaker or transfer switch. A motor takes power in.', look: 'NEC Article 445 covers generators; conductors from the generator terminals to the first overcurrent device must be at least 115 percent of the nameplate current (NEC 445.13).', calc: 'Conductor ampacity at least 115% of nameplate amps' },
      { id: 'shaft-bearings', name: 'Shaft and bearings', what: 'Steel shaft carrying the rotor and slip rings, in two bearings.', does: 'Transmits engine torque to the alternator, or motor torque to the load, and holds the air gap constant.', look: 'Standby gensets run rarely, so bearings and brushes often fail from sitting idle; exercising the set weekly keeps grease and surfaces in condition.' },
      { id: 'standby-system', name: 'Standby generator system', what: 'The generator set (engine plus alternator), a transfer switch and the load. The diagram below the machine shows the flow.', does: 'The engine sets the speed and so the frequency; the AVR sets the voltage; the automatic transfer switch moves the load between utility and generator and prevents them ever being connected together.', look: 'Article 702 covers optional standby systems and Articles 700 and 701 cover emergency and legally required systems. Size the set for starting kVA of motors, not just running load.' }
    ],
    controls: [
      { id: 'mode', label: 'Operating mode', type: 'select', val: 0, opts: [[0, 'AC generator (alternator)'], [1, 'Synchronous motor']] },
      { id: 'P', label: 'Poles', type: 'select', val: 4, opts: [[2, '2 poles'], [4, '4 poles'], [6, '6 poles'], [8, '8 poles'], [12, '12 poles']] },
      { id: 'rpm', label: 'Engine speed (generator mode)', min: 600, max: 3600, step: 30, val: 1800, unit: 'rpm' },
      { id: 'f', label: 'Supply frequency (motor mode)', min: 20, max: 70, step: 1, val: 60, unit: 'Hz' },
      { id: 'If', label: 'Field current', min: 0, max: 150, step: 1, val: 100, unit: '%' },
      { id: 'L', label: 'Load (generator: current; motor: shaft load)', min: 0, max: 120, step: 1, val: 100, unit: '%' }
    ],
    calc: syCalc,
    draw: function (svg, v, res, t) {
      var m = res.m, dt = Math.max(0, Math.min(0.1, t - (svg._t == null ? t : svg._t))); svg._t = t
      svg._a = (svg._a || 0) + dt * m.rpm * 6 * 0.012; var a = svg._a, ar = a * Math.PI / 180, cx = 557, cy = 112, nn = v.P
      var po = $(svg, 'spo'); if (po && po.getAttribute('data-n') !== String(nn)) { var s = ''; for (var q = 0; q < nn; q++) { var a0 = q * 360 / nn - 360 / nn * 0.34, a1 = q * 360 / nn + 360 / nn * 0.34, p0 = pos(cx, cy, 40, a0), p1 = pos(cx, cy, 40, a1), p2 = pos(cx, cy, 18, a1), p3 = pos(cx, cy, 18, a0); s += '<path d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A40 40 0 0 0 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) + ' A18 18 0 0 1 ' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + ' Z" fill="' + (q % 2 ? '#2563eb' : '#dc2626') + '" stroke="#fff" opacity=".92"/>' } po.innerHTML = s; po.setAttribute('data-n', String(nn)) }
      at($(svg, 'sro'), 'transform', 'rotate(' + (-a).toFixed(1) + ' ' + cx + ' ' + cy + ')')
      var th = ar * nn / 2, cur = [Math.cos(th), Math.cos(th - 2.0944), Math.cos(th + 2.0944)], amp = m.gen ? Math.min(1, m.Vpu * 1.1) : 1
      SYP.forEach(function (p, i) { at($(svg, 'ss' + i), 'opacity', (0.2 + 0.8 * amp * Math.abs(cur[p[1]] * p[2])).toFixed(2)) })
      for (var k = 0; k < 12; k++) { var an = ar + k * 0.5236, e = $(svg, 'rp' + k), pc = Math.cos(nn / 2 * an), vis = Math.max(0, Math.cos(an)); at(e, 'y1', (165 + 33 * Math.sin(an)).toFixed(1)); at(e, 'y2', (165 + 33 * Math.sin(an)).toFixed(1)); at(e, 'stroke', pc >= 0 ? '#dc2626' : '#2563eb'); at(e, 'opacity', (0.1 + 0.8 * vis).toFixed(2)); at(e, 'stroke-width', (2 + 4 * vis).toFixed(1)) }
      var cyc = Math.max(0.5, m.f / 20), pa1 = '', pb1 = '', pc1 = '', amp2 = 20 * Math.max(0.15, Math.min(1.3, m.Vpu)) * (m.gen ? 1 : 1)
      for (var j = 0; j <= 60; j++) { var xj = 486 + j * 2.4, ph = j / 60 * cyc * 2 * Math.PI - t * 6; pa1 += (j ? 'L' : 'M') + xj.toFixed(1) + ' ' + (237 - amp2 * Math.sin(ph)).toFixed(1); pb1 += (j ? 'L' : 'M') + xj.toFixed(1) + ' ' + (237 - amp2 * Math.sin(ph - 2.0944)).toFixed(1); pc1 += (j ? 'L' : 'M') + xj.toFixed(1) + ' ' + (237 - amp2 * Math.sin(ph + 2.0944)).toFixed(1) }
      at($(svg, 'sa'), 'd', pa1); at($(svg, 'sb'), 'd', pb1); at($(svg, 'sc'), 'd', pc1)
      var set = function (id, s) { var el = $(svg, id); if (el) el.textContent = s }
      set('sxi', 'If ' + Math.round(v.If) + '%'); set('sof', m.gen ? 'Output ' + Math.round(m.Vpu * 480) + ' V, ' + f1(m.f, 1) + ' Hz' : 'Supply 480 V, ' + v.f + ' Hz')
      if (m.gen) { set('sy1', Math.round(m.N) + ' rpm'); set('sy2', f1(m.f, 1) + ' Hz  ' + Math.round(m.Vpu * 480) + ' V'); set('sy3', 'on generator'); set('sy4', Math.round(m.I) + ' A'); set('sys', 'The engine sets the speed, the field sets the voltage, the transfer switch keeps utility and generator apart.') }
      else { set('sy1', Math.round(v.f * 120 / v.P) + ' rpm sync'); set('sy2', 'Synchronous motor'); set('sy3', m.out ? 'pulled out of step' : 'load angle ' + f1(m.d * 180 / Math.PI, 0) + '°'); set('sy4', Math.round(m.I) + ' A'); set('sys', 'Engine box: sync speed. Right: line current. The field current decides the power factor the plant sees.') }
    },
    formulas: [
      { name: 'Generator frequency', eq: 'f = P × N ÷ 120   (same as N = 120 f ÷ P)', vars: 'P poles, N rpm, f hertz', why: 'The same relationship as motor synchronous speed. The engine speed locks the frequency. Slow engine, low frequency, and a clock or motor on that supply runs slow.', ex: '4 poles at 1800 rpm: 4 × 1800 ÷ 120 = 60 Hz. A 2-pole set needs 3600 rpm. A 6-pole needs 1200.' },
      { name: 'Generated voltage', eq: 'E is proportional to (field flux) × (speed)', why: 'A stronger field cuts more flux per second, and so does a faster speed, so voltage rises with both. Field current sets voltage; engine speed sets frequency, and also gets voltage.', ex: 'Halve the field current (below saturation) and no-load voltage roughly halves. Speed down by 5 percent drops both frequency and voltage by 5 percent.' },
      { name: 'Terminal voltage under load', eq: 'Vt = E - I × Zs   (phasor subtraction)', vars: 'Zs synchronous impedance of the stator', why: 'Stator current causes a voltage drop in the winding resistance and reactance, plus armature reaction. Voltage falls as load grows, especially with a lagging power factor, so the AVR must raise the field to hold voltage.', ex: 'A generator might need about twice the no-load field current to hold rated voltage at full load and 0.8 lagging power factor.' },
      { name: 'Generator sizing and current', eq: 'kVA = kW ÷ power factor   I = kVA × 1000 ÷ (√3 × V)', why: 'Generators are rated in kVA with a stated power factor, usually 0.8. Real power is limited by the engine; current is limited by the alternator.', ex: '100 kW at 0.8 pf is 125 kVA. At 480 V: 125,000 ÷ (1.732 × 480) = 150 A.' },
      { name: 'Power angle (synchronous machine)', eq: 'P = 3 × V × E × sin(δ) ÷ Xs   (per-phase volts, ohms)', vars: 'δ load angle between rotor field and stator field', why: 'Load pushes the rotor behind the rotating field by the angle δ. Torque rises with sin(δ) until 90 degrees, then the motor pulls out of step. A stronger field gives more pull-out torque.', ex: 'At 30 degrees the machine carries half its maximum power, because sin(30°) is 0.5.' },
      { name: 'Power factor correction by overexcitation', eq: 'Q = P × (tan θ1 - tan θ2)', vars: 'P real power; θ1 and θ2 the angles before and after', why: 'A synchronous motor with a strong field takes leading current and supplies reactive power to the system, like a capacitor bank, while doing real work.', ex: '500 kW load at 0.80 lagging needs 500 × 0.75 = 375 kVAR. To get to 0.95, 500 × 0.329 = 164 kVAR remains, so a synchronous machine must supply 211 kVAR.' },
      { name: 'Synchronous motor speed', eq: 'N = 120 f ÷ P, no slip', why: 'Unlike an induction motor, the rotor locks to the rotating field. Speed does not drop with load. Only frequency (or a drive) changes it.', ex: '8 poles at 60 Hz: 900 rpm at no load and at full load.' }
    ],
    variations: [
      { name: 'Standby generator (4-pole, 1800 rpm)', text: 'Commercial and residential standby sets are mostly 4-pole machines running 1800 rpm for 60 Hz. The engine governor holds speed; the AVR holds voltage. Light-duty residential units may run 2-pole at 3600 rpm.', set: { mode: 0, P: 4, rpm: 1800, If: 100, L: 100 } },
      { name: 'Low-speed engine: low volts and low hertz', text: 'An engine running slow gives both low frequency and low voltage. Many AVRs cut voltage at low frequency (underfrequency roll-off) to protect the iron from overexcitation and to help the engine recover.', set: { mode: 0, rpm: 1500, If: 100 } },
      { name: 'Overloaded generator', text: 'Push the load past 100 percent and watch the voltage sag: the field has to increase. Beyond the field limit voltage collapses.', set: { mode: 0, L: 120, If: 100 } },
      { name: 'Synchronous motor at unity power factor', text: 'A motor with just the right field current draws only real power. Used for large, constant-speed loads such as compressors, mill drives and pumps above several hundred hp.', set: { mode: 1, P: 8, If: 100, L: 70 } },
      { name: 'Overexcited synchronous motor (power factor correction)', text: 'Raise the field current and the motor draws leading current. It supplies kVAR to the plant while it works, the same job as a capacitor bank, but adjustable.', set: { mode: 1, If: 140, L: 40 } },
      { name: 'Underexcited motor and pull-out', text: 'A weak field has low pull-out torque. At heavy load the rotor can no longer lock to the rotating field. It falls out of step, and protection trips it.', set: { mode: 1, If: 45, L: 80 } },
      { name: 'Synchronous condenser', text: 'A synchronous machine with no mechanical load, run just to supply or absorb reactive power. Used for voltage support on utility and industrial systems.', set: { mode: 1, If: 140, L: 0 } }
    ],
    field: [
      'Before starting a genset, check the nameplate for kVA, kW, voltage, phases, rpm and the lead configuration. Many are 12-lead, reconnectable for 120/208, 277/480 and others, and the voltage connection must match the load.',
      'Generator output frequency follows engine speed exactly (f = P × N ÷ 120). A frequency problem is a governor or fuel problem; a voltage problem is an AVR or field problem.',
      'Transfer equipment must prevent the generator and utility from ever feeding each other (Article 702 for optional standby systems). Check that the transfer switch is rated for the available fault current.',
      'Ampacity of conductors from the generator terminals to the first overcurrent device is not less than 115 percent of the generator nameplate current (NEC 445.13).',
      'Whether the neutral is switched in the transfer switch decides if the generator is a separately derived system and how it is grounded. Follow Article 250 and the equipment manufacturer drawings.',
      'Standby generators that sit idle are often killed by stale fuel, dead batteries and corroded brushes or sticking bearings. Weekly exercise under load is the best practice.',
      'Megger the stator windings and the rotor field (with the diodes and AVR disconnected so you do not damage them). Check PI trends for large machines, as for any motor.',
      'Never parallel a generator with another source unless the phase sequence, voltage, frequency and phase angle all match (synchronizing). Wrong closing can blow up the machine.',
      'Do not bolt non-linear loads such as UPSs and VFDs on a generator without checking harmonics and the stator voltage distortion; the generator impedance is much higher than the utility.',
      'Synchronous motors have a field supply and starting protection of their own: check pole-slip protection and the field discharge resistor used during starting.'
    ],
    tour: [
      { title: 'One machine, two jobs', focus: ['rotor', 'stator-windings'], explode: 0, zoom: false, text: 'A synchronous machine is the same hardware whether it is a generator or a motor. A DC electromagnet spins on the rotor and a three-phase winding sits in the stator. Turn the shaft with an engine and the stator makes power. Feed the stator with power and the shaft turns at an exact speed.' },
      { title: 'The stator', focus: ['stator-core', 'stator-windings', 'frame'], explode: 80, text: 'The stator looks like an induction motor stator. Laminated steel holds three phase windings, a hundred and twenty degrees apart. The frame supports it all and the terminal box holds the output lugs.' },
      { title: 'The rotor field', focus: ['rotor'], explode: 100, text: 'The rotor carries poles with copper field coils, fed with direct current. That makes fixed north and south poles on the rotor. As the shaft spins, those poles sweep past the stator coils. Watch the end view as the poles rotate.' },
      { title: 'Slip rings, brushes and the exciter', focus: ['slip-rings', 'brushes', 'exciter'], explode: 100, text: 'The field current has to reach a spinning rotor. Two slip rings on the shaft and carbon brushes do that, fed by the exciter. A brushless machine puts a small alternator and rotating diodes on the shaft instead. The voltage regulator adjusts this DC to control the output.' },
      { title: 'Frequency from speed', focus: ['rotor', 'stator-windings'], explode: 0, zoom: false, text: 'Every time a north pole and a south pole pass a stator coil, one cycle of AC is made. So frequency equals poles times speed divided by one hundred twenty. Four poles at eighteen hundred rpm is sixty hertz. Change the engine speed slider and watch the frequency follow.' },
      { title: 'Voltage from the field', focus: ['exciter', 'rotor'], explode: 0, zoom: false, text: 'Voltage depends on the strength of the field and on speed. More field current gives more voltage. Under load the voltage sags, so the regulator raises the field to hold it steady. Try the field and load sliders and see how much field the generator needs for full load.' },
      { title: 'As a motor, and power factor', focus: ['stator-windings', 'rotor'], explode: 0, zoom: false, text: 'Switch to motor mode. The rotor locks onto the rotating field and runs at exactly synchronous speed no matter the load. Field current sets the power factor. Overexcited, the motor draws leading current and acts like a capacitor bank for the plant. Too much load pulls it out of step.' },
      { title: 'Standby generators in the field', focus: ['standby-system', 'output-terminals'], explode: 0, zoom: false, text: 'A standby set is an engine, an alternator and a transfer switch. The engine holds frequency, the regulator holds voltage, and the transfer switch keeps the generator and utility from backfeeding each other. Size the set for the motor starting kVA, and check the nameplate before connecting.' }
    ],
    summary: [
      'The rotor is a DC electromagnet fed through slip rings or a brushless exciter; the stator holds the three-phase winding.',
      'Generator frequency f = P × N ÷ 120. Engine speed sets frequency; field current sets voltage.',
      'Voltage sags under load, so the AVR raises the field current as load rises.',
      'A synchronous motor runs at exactly synchronous speed, can be overexcited to supply leading kVAR, and pulls out of step if overloaded.',
      'Standby systems need a transfer switch and wiring that follow the NEC (Articles 445 and 702 and others).'
    ],
    quiz: [
      { q: 'A 6-pole alternator turns at 1200 rpm. What is the frequency?', opts: ['40 Hz', '60 Hz', '72 Hz', '120 Hz'], a: 1, why: 'f = P × N ÷ 120 = 6 × 1200 ÷ 120 = 60 Hz.' },
      { q: 'What controls the output voltage of a generator at fixed speed?', opts: ['The number of brushes', 'The field current', 'The load power factor only', 'The transfer switch'], a: 1, why: 'Field flux sets the generated EMF; the AVR adjusts field current to hold voltage.' },
      { q: 'A synchronous motor is overexcited. What does it do to the system power factor?', opts: ['Makes it more lagging', 'Draws leading current and helps correct lagging power factor', 'Makes the motor slip', 'Nothing'], a: 1, why: 'Overexcited synchronous motors draw leading current, acting as a capacitor.' },
      { q: 'What is the full-load current of a 125 kVA, 480 V three-phase generator?', opts: ['75 A', '130 A', '150 A', '260 A'], a: 2, why: '125,000 ÷ (1.732 × 480) = 150 A.' },
      { q: 'At 8 poles on 60 Hz, how fast does a synchronous motor run at full load?', opts: ['870 rpm', '900 rpm', '1200 rpm', '1800 rpm'], a: 1, why: 'No slip: 120 × 60 ÷ 8 = 900 rpm.' },
      { q: 'What does a transfer switch for standby power have to do?', opts: ['Raise the voltage', 'Prevent the generator and utility from being connected together', 'Boost the frequency', 'Measure the field current'], a: 1, why: 'It switches the load from one source to the other, never paralleling them, to prevent backfeed.' }
    ],
    assume: [
      'The generator is modeled as a 125 kVA, 100 kW, 480 V, 60 Hz unit with a synchronous reactance of 1.0 per-unit. The load is assumed to run at 0.8 power factor lagging. Real machines vary.',
      'The magnetization curve (field to flux) is a smooth saturating curve; real curves must come from the manufacturer data sheet.',
      'The synchronous motor model is a 100 kW, 480 V machine with a synchronous reactance of 0.6 per unit and unity power factor at rated field and load. V/Hz is assumed constant for different frequencies.',
      'Frequency effects on reactance are included in the generator calculation only; the motor model assumes a drive keeps volts per hertz constant.',
      'Armature resistance, saturation of the stator and damper-winding behavior are ignored.'
    ],
    refs: [
      { t: 'NFPA 70 (2023 NEC), Article 445 Generators (445.13) and Article 702 Optional Standby Systems', u: 'https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70' },
      { t: 'IEEE Std 115, Test Procedures for Synchronous Machines', u: 'https://standards.ieee.org/ieee/115/1873/' },
      { t: 'NEMA MG 1, Part 22 and 32 (synchronous generators and motors)', u: 'https://www.nema.org/standards/view/motors-and-generators' },
      { t: 'Hyperphysics: synchronous motor and alternator basics (Georgia State University)', u: 'http://hyperphysics.phy-astr.gsu.edu/hbase/magnetic/motsyn.html' }
    ]
  })
  /* ===================== 6. BRUSHLESS DC AND STEPPER ===================== */
  var BL_TAB = [{ h: '101', p: 'B+  C-', a: [0, 1, -1] }, { h: '100', p: 'B+  A-', a: [-1, 1, 0] }, { h: '110', p: 'C+  A-', a: [-1, 0, 1] }, { h: '010', p: 'C+  B-', a: [0, -1, 1] }, { h: '011', p: 'A+  B-', a: [1, -1, 0] }, { h: '001', p: 'A+  C-', a: [1, 0, -1] }]
  var BL_F = [90, 150, 210, 270, 330, 30]
  var BL_K = { kv: 200, R: 0.25, T: 0.4, V: 24, Th: 0.5, Ihold: 2.0 }
  function blCalc(v) {
    var rows, n = [], m, rpm = v.rpm, L = v.L / 100
    if (v.type === 0) {
      var P = v.P, fe = rpm / 60 * P / 2, Kt = 9.549 / BL_K.kv, T = L * BL_K.T, I = T / Kt + 0.25, Eb = rpm / BL_K.kv, duty = Math.min(1.5, (Eb + I * BL_K.R) / BL_K.V), Pm = T * rpm * 2 * Math.PI / 60, Pin = BL_K.V * duty * I
      rows = [['Type', 'Brushless DC, 3-phase, ' + P + ' poles'], ['Speed', rpm, 'rpm'], ['Electrical frequency (poles ÷ 2 × rev/s)', f1(fe, 1), 'Hz'], ['Commutation steps per second (6 per electrical cycle)', f1(6 * fe, 0), '/s'], ['Hall sensor signal frequency (each)', f1(fe, 1), 'Hz'],
        ['Back EMF (rpm ÷ Kv, Kv = 200 rpm/V)', Eb, 'V'], ['Shaft torque', f1(T, 2), 'N·m'], ['Phase current needed (torque ÷ Kt, plus a little for friction)', I, 'A', I > 15 ? 'bad' : I > 10 ? 'warn' : 'good'], ['PWM duty from the controller', f1(duty * 100, 0), '%', duty > 1 ? 'bad' : duty > 0.9 ? 'warn' : 'good'], ['Shaft power', Pm, 'W'], ['No-load speed at 24 V (Kv × V)', BL_K.kv * BL_K.V, 'rpm']]
      if (duty > 1) n.push('The controller would need more than 100 percent duty: the bus voltage is too low for this speed and torque. The motor cannot reach it.')
      n.push('There is no brush or commutator. The controller does the commutating: it reads the Hall sensors, and turns on the right two of the six switches to keep the stator field about 90 electrical degrees ahead of the rotor magnets.')
      n.push('Reverse by changing the controller direction input or swapping two phase wires (with Hall sensor wiring re-matched). Generic ESCs handle this in firmware.')
      m = { bl: true, rpm: rpm, fe: fe, I: I, duty: duty, cls: 'good', P: P }
    } else {
      var Nf = 360 / v.ang, mic = v.type === 1 ? 1 : v.type === 2 ? 2 : 16, spr = Nf * mic, rate = rpm / 60 * Nf, ratem = rate * mic, fc = 1000, Tav = BL_K.Th / (1 + rate / fc), Tl = L * BL_K.Th, ok = Tl <= Tav, d = ok ? Math.asin(Math.min(1, Tl / Tav)) * 180 / Math.PI : 90
      rows = [['Type', 'Two-phase hybrid stepper, ' + (v.type === 1 ? 'full step' : v.type === 2 ? 'half step' : '1/16 microstep')], ['Full steps per revolution (360 ÷ step angle)', f1(Nf, 0)], ['Positions per revolution with this drive mode', f1(spr, 0)], ['Angle per move', f1(v.ang / mic, 3), 'degrees'], ['Speed', rpm, 'rpm'], ['Full-step rate', f1(rate, 0), 'steps/s'], ['Pulses per second from the controller', f1(ratem, 0), '/s'],
        ['Holding torque (this model)', BL_K.Th, 'N·m'], ['Torque available at this speed (falls with step rate)', f1(Tav, 2), 'N·m', ok ? 'good' : 'bad'], ['Load torque', f1(Tl, 2), 'N·m'], ['Load angle (rotor behind the field)', ok ? f1(d, 0) : 'lost steps', ok ? 'electrical degrees' : '', ok ? (d > 60 ? 'warn' : 'good') : 'bad'], ['Coil current per phase (rated)', BL_K.Ihold, 'A']]
      if (!ok) n.push('The load torque is more than the motor can produce at this step rate. The rotor falls behind the field and the motor skips steps or stalls. No sensor tells an open-loop stepper that it lost position.')
      n.push('A stepper is moved by pulses, not by voltage level. Each pulse moves the field one step; the rotor follows, so position equals pulses counted, as long as torque is available.')
      if (v.type === 3) n.push('Microstepping drives the two coils with sine and cosine currents so the rotor can rest between full-step positions. It gives smoother, quieter motion but each microstep has less holding torque than a full step, and accuracy is limited by the motor, not by the drive.')
      n.push('The controller (driver) is a chopper current regulator: it applies a higher voltage and switches it to hold the set coil current, so current can build quickly against the coil inductance.')
      m = { bl: false, rpm: rpm, rate: rate, ok: ok, d: d, mic: mic, type: v.type, cls: ok ? 'good' : 'bad', I: 1, P: 2 }
    }
    return { rows: rows, notes: n, m: m }
  }
  function blCtl(t) {
    var h = ''
    if (t === 0) {
      h += ln(486, 38, 628, 38, '#dc2626', 2) + ln(486, 176, 628, 176, '#2563eb', 2) + tx(630, 34, '+24 V', 11, '#dc2626', 'end') + tx(630, 172, '0 V', 11, '#2563eb', 'end')
      ;[506, 555, 604].forEach(function (x, i) { h += ln(x, 38, x, 58, C.ink, 2) + rc(x - 12, 58, 24, 26, '#e2e8f0', C.dk, 3, ' id="sw' + i + '"') + tx(x, 75, 'Q' + (i * 2 + 1), 11, C.ink, 'middle') + ln(x, 84, x, 122, C.ink, 2) + rc(x - 12, 122, 24, 26, '#e2e8f0', C.dk, 3, ' id="sw' + (i + 3) + '"') + tx(x, 139, 'Q' + (i * 2 + 2), 11, C.ink, 'middle') + ln(x, 148, x, 176, C.ink, 2) + ci(x, 103, 5, '#fff', C.ink) + tx(x + 10, 107, 'ABC'[i], 12, PH[i], '', ' font-weight="700"') })
      h += tx(556, 196, 'Six-switch inverter bridge', 12, C.ink, 'middle')
    } else {
      ;[[498, 'A'], [570, 'B']].forEach(function (p, i) {
        var x = p[0]; h += ln(x, 38, x + 54, 38, '#dc2626', 2) + ln(x, 176, x + 54, 176, '#2563eb', 2) + ln(x + 6, 38, x + 6, 60, C.ink, 2) + ln(x + 48, 38, x + 48, 60, C.ink, 2) + rc(x - 6, 60, 24, 22, '#e2e8f0', C.dk, 3, ' id="h' + i + '0"') + rc(x + 36, 60, 24, 22, '#e2e8f0', C.dk, 3, ' id="h' + i + '1"') + ln(x + 6, 82, x + 6, 100, C.ink, 2) + ln(x + 48, 82, x + 48, 100, C.ink, 2) + ln(x + 6, 100, x + 20, 100, C.ink, 2) + dcCoilH(x + 20, x + 34, 100) + ln(x + 34, 100, x + 48, 100, C.ink, 2) + ln(x + 6, 100, x + 6, 118, C.ink, 2) + ln(x + 48, 100, x + 48, 118, C.ink, 2) + rc(x - 6, 118, 24, 22, '#e2e8f0', C.dk, 3, ' id="h' + i + '2"') + rc(x + 36, 118, 24, 22, '#e2e8f0', C.dk, 3, ' id="h' + i + '3"') + ln(x + 6, 140, x + 6, 176, C.ink, 2) + ln(x + 48, 140, x + 48, 176, C.ink, 2) + tx(x + 27, 94, 'Coil ' + p[1], 11, PH[i], 'middle', ' font-weight="700"')
      })
      h += tx(556, 196, 'Two H-bridges (chopper driver)', 12, C.ink, 'middle')
    }
    return h
  }
  function dcCoilH(x0, x1, y) { var w = (x1 - x0) / 3, d = 'M' + x0 + ' ' + y; for (var k = 0; k < 3; k++) d += ' a' + (w / 2).toFixed(1) + ',7 0 0 1 ' + w.toFixed(1) + ',0'; return pa(d, 'none', C.cuD, 3) }
  function blSeq(type) {
    var h = '', i
    if (type === 0) {
      h += tx(24, 316, 'Step', 12, '#475569', '', ' font-weight="700"') + tx(86, 316, 'Hall sensors H1 H2 H3', 12, '#475569', '', ' font-weight="700"') + tx(274, 316, 'Switches on (high side +, low side -)', 12, '#475569', '', ' font-weight="700"') + tx(520, 316, 'Field at', 12, '#475569', '', ' font-weight="700"')
      for (i = 0; i < 6; i++) h += rc(18, 322 + i * 14.5, 604, 14, 'none', 'none', 2, ' id="sq' + i + '"') + tx(24, 333 + i * 14.5, i + 1, 12) + tx(86, 333 + i * 14.5, BL_TAB[i].h, 12) + tx(274, 333 + i * 14.5, BL_TAB[i].p, 12) + tx(520, 333 + i * 14.5, BL_F[i] + ' deg', 12)
    } else if (type === 1 || type === 2) {
      var full = type === 1, rows = full ? [['A+  B+', 45], ['A-  B+', 135], ['A-  B-', 225], ['A+  B-', 315]] : [['A+', 0], ['A+  B+', 45], ['B+', 90], ['A-  B+', 135], ['A-', 180], ['A-  B-', 225], ['B-', 270], ['A+  B-', 315]]
      h += tx(24, 316, 'Step', 12, '#475569', '', ' font-weight="700"') + tx(86, 316, 'Coils energized (+ and - are current directions)', 12, '#475569', '', ' font-weight="700"') + tx(520, 316, 'Field at', 12, '#475569', '', ' font-weight="700"')
      var rh = full ? 22 : 12.5
      rows.forEach(function (r, k) { h += rc(18, 321 + k * rh, 604, rh - 1, 'none', 'none', 2, ' id="sq' + k + '"') + tx(24, 321 + k * rh + rh - 4, k + 1, 12) + tx(86, 321 + k * rh + rh - 4, r[0], 12) + tx(520, 321 + k * rh + rh - 4, r[1] + ' deg', 12) })
    } else {
      h += tx(24, 316, 'Microstepping', 12, '#475569', '', ' font-weight="700"') + tx(24, 336, 'The driver sets coil A to I × cos(θ) and coil B to I × sin(θ), in 16 small angle steps per full step.', 12) + tx(24, 356, 'The field vector, and so the rotor, moves 1/16 of a full step per pulse (5.6 electrical degrees).', 12) + tx(24, 376, 'Smoother and quieter, but the torque of each small step is weaker, and real accuracy depends on the motor.', 12) + tx(24, 396, 'Resolution: 3200 positions per revolution on a 1.8 degree motor.', 12)
    }
    return h
  }
  function blScope(v) {
    var A = '', B = '', C = '', i, x0 = 356, w = 262, y0 = 250, a = 16
    var pts = function (fn) { var s = ''; for (i = 0; i <= 120; i++) { var th = i / 120 * 360; s += (i ? 'L' : 'M') + (x0 + w * i / 120).toFixed(1) + ' ' + (fn(th)).toFixed(1) } return s }
    if (v.type === 0) {
      var cur = function (ph) { return function (th) { var s = Math.floor((((th - ph + 30) % 360) + 360) % 360 / 60) % 6; return y0 - a * BL_TAB[s].a[0] } }
      A = pts(function (th) { var s = Math.floor((((th + 30) % 360) + 360) % 360 / 60) % 6; return y0 - a * BL_TAB[s].a[0] }); B = pts(function (th) { var s = Math.floor((((th + 30) % 360) + 360) % 360 / 60) % 6; return y0 - a * BL_TAB[s].a[1] }); C = pts(function (th) { var s = Math.floor((((th + 30) % 360) + 360) % 360 / 60) % 6; return y0 - a * BL_TAB[s].a[2] })
    } else if (v.type === 3) { A = pts(function (th) { return y0 - a * Math.cos(th * Math.PI / 180) }); B = pts(function (th) { return y0 - a * Math.sin(th * Math.PI / 180) }) }
    else if (v.type === 1) { A = pts(function (th) { return y0 - a * (Math.cos((Math.floor(th / 90) * 90 + 45) * Math.PI / 180) > 0 ? 1 : -1) }); B = pts(function (th) { return y0 - a * (Math.sin((Math.floor(th / 90) * 90 + 45) * Math.PI / 180) > 0 ? 1 : -1) }) }
    else { var hs = function (f) { return function (th) { var F = Math.floor(th / 45 + 0.001) * 45, c = f(F * Math.PI / 180); return y0 - a * (c > 0.5 ? 1 : c < -0.5 ? -1 : 0) } }; A = pts(hs(Math.cos)); B = pts(hs(Math.sin)) }
    return [A, B, C]
  }
  function blInset(type) {
    var cx = 405, cy = 100, h = ci(cx, cy, 58, '#aab6c3', C.feD) + ci(cx, cy, 36, '#f1f5f9', C.feD), n = type === 0 ? 6 : 8, k
    for (k = 0; k < n; k++) {
      var a = type === 0 ? k * 60 : k * 45, p0 = pos(cx, cy, 36, a), p1 = pos(cx, cy, 52, a), ph = type === 0 ? [0, 2, 1, 0, 2, 1][k] : k % 2
      h += ln(p0[0].toFixed(1), p0[1].toFixed(1), p1[0].toFixed(1), p1[1].toFixed(1), PH[type === 0 ? [0, 2, 1, 0, 2, 1][k] : [0, 1][k % 2] ], 9, ' id="ic' + k + '" stroke-linecap="round" opacity=".35"') + tx(pos(cx, cy, 44, a)[0].toFixed(1), (pos(cx, cy, 44, a)[1] + 4).toFixed(1), '', 11, '#fff', 'middle', ' id="it' + k + '" font-weight="700"')
    }
    return h + '<line id="ifa" x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 28) + '" y2="' + cy + '" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" opacity=".9"/>' + '<g id="irt"><circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#e2e8f0" stroke="#475569"/><path d="M' + (cx - 22) + ' ' + cy + ' A22 22 0 0 1 ' + (cx + 22) + ' ' + cy + ' Z" fill="#dc2626" opacity=".9" transform="rotate(90 ' + cx + ' ' + cy + ')"/><path d="M' + (cx - 22) + ' ' + cy + ' A22 22 0 0 0 ' + (cx + 22) + ' ' + cy + ' Z" fill="#2563eb" opacity=".9" transform="rotate(90 ' + cx + ' ' + cy + ')"/><text x="' + (cx + 8) + '" y="' + (cy + 4) + '" font-size="12" fill="#fff" font-weight="700">N</text><text x="' + (cx - 17) + '" y="' + (cy + 4) + '" font-size="12" fill="#fff" font-weight="700">S</text><circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#64748b"/></g>'
  }
  function blSvg() {
    var h = '<svg viewBox="0 0 640 420" xmlns="http://www.w3.org/2000/svg">' + DEFS
    h += rc(38, 72, 20, 132, C.fe, C.feD, 5) + rc(242, 72, 20, 132, C.fe, C.feD, 5) + rc(30, 118, 28, 34, C.feL, C.feD, 4) + rc(242, 118, 30, 34, C.feL, C.feD, 4) + tx(6, 60, 'End bells', 12)
    h += gp('shaft-bearings', '0,98', rc(14, 128, 290, 14, 'url(#gMet)', C.feD, 2) + rc(18, 125, 30, 4, C.dk, C.dk, 1) + rc(36, 118, 14, 34, '#e2e8f0', C.dk, 2) + rc(250, 118, 14, 34, '#e2e8f0', C.dk, 2) + ci(43, 122, 3, '#f8fafc', C.dk) + ci(257, 122, 3, '#f8fafc', C.dk) + tx(8, 112, 'Shaft', 12))
    var lam = ''; for (var x = 84; x < 218; x += 7) lam += ln(x, 80, x, 98, C.feD, .6) + ln(x, 172, x, 190, C.feD, .6)
    h += gp('stator-core', '', rc(80, 78, 142, 20, 'url(#gMet)', C.feD) + rc(80, 172, 142, 20, 'url(#gMet)', C.feD) + lam + tx(151, 186, 'Stator core', 12, C.ink, 'middle', HALO))
    var cr = ''; for (var p = 0; p < 3; p++) cr += pa('M80 ' + (96 + p * 3) + ' C ' + (58 - p * 3) + ' ' + (96 + p * 3) + ' ' + (58 - p * 3) + ' ' + (174 - p * 3) + ' 80 ' + (174 - p * 3), 'none', PH[p], 5) + pa('M222 ' + (96 + p * 3) + ' C ' + (244 + p * 3) + ' ' + (96 + p * 3) + ' ' + (244 + p * 3) + ' ' + (174 - p * 3) + ' 222 ' + (174 - p * 3), 'none', PH[p], 5)
    h += gp('coils', '0,-38', cr + rc(84, 96, 134, 3, PH[0], '#7f1d1d') + rc(84, 100, 134, 3, PH[1], '#1e3a8a') + rc(84, 168, 134, 3, PH[2], '#14532d') + tx(98, 226, 'Phase coils (copper)', 12) + ln(120, 216, 96, 178, C.ink, 1))
    var rb = ''; for (var k = 0; k < 12; k++) rb += ln(86, 135 + 28 * Math.sin(k * 0.5236), 216, 135 + 28 * Math.sin(k * 0.5236), '#dc2626', 5, ' id="bm' + k + '" opacity=".7"')
    h += gp('rotor-magnets', '0,68', rc(86, 107, 130, 56, '#64748b', C.dk) + rb + tx(151, 140, 'Rotor with magnets', 12, '#fff', 'middle', ' font-weight="700"'))
    h += gp('frame', '0,-34', rc(60, 62, 184, 16, '#a9b5c1', C.feD, 4) + tx(152, 74, 'Frame', 12, C.ink, 'middle'))
    h += gp('hall-sensors', '40,0', rc(272, 92, 10, 86, '#166534', '#14532d', 2, ' id="hpcb"') + rc(262, 100, 10, 12, '#111827', '#000', 1) + rc(262, 130, 10, 12, '#111827', '#000', 1) + rc(262, 158, 10, 12, '#111827', '#000', 1) + tx(268, 196, 'Hall sensors', 12, C.ink, 'middle'))
    h += '<g>' + rc(340, 34, 126, 132, '#f8fafc', '#cbd5e1', 8) + '<g id="iv">' + blInset(0) + '</g></g>' + tx(404, 182, 'End view (electrical angle)', 12, C.ink, 'middle')
    h += gp('controller', '', rc(478, 12, 156, 204, '#f1f5f9', C.dk, 8) + '<g id="ctl">' + blCtl(0) + '</g>')
    h += '<g>' + rc(340, 212, 292, 82, '#fff', '#cbd5e1', 6) + '<path id="wa" d="" fill="none" stroke="' + PH[0] + '" stroke-width="2"/><path id="wb" d="" fill="none" stroke="' + PH[1] + '" stroke-width="2"/><path id="wc" d="" fill="none" stroke="' + PH[2] + '" stroke-width="2"/><line id="wcur" x1="356" x2="356" y1="218" y2="290" stroke="#f59e0b" stroke-width="2"/>' + tx(348, 226, 'Phase currents over one electrical cycle', 12, C.ink, '', ' id="wtl"') + '</g>'
    h += '<g id="seq">' + blSeq(0) + '</g>'
    return h + '</svg>'
  }
  PARTS.add({
    id: 'bldc-stepper', group: G, name: 'Brushless DC and stepper motors',
    tag: 'Permanent-magnet rotors with no brushes: the controller does the switching, using Hall sensors for a BLDC or counted pulses for a stepper.',
    keywords: 'brushless dc motor bldc stepper microstepping hall sensor electronic commutation esc vfd driver servo steps per revolution holding torque',
    svg: blSvg(),
    parts: [
      { id: 'frame', name: 'Frame (housing)', what: 'The metal can or housing around the stator. The drawing shows the upper half only.', does: 'Holds the stator, mounts the motor and carries heat away. NEMA stepper frames (NEMA 17, 23, 34) are named by the face size in tenths of an inch.', look: 'Motors are rated by frame size, voltage, current per phase, holding torque and step angle (steppers) or Kv and torque constant (BLDC).' },
      { id: 'stator-core', name: 'Stator core', what: 'Laminated steel with slots or poles. A stepper has more poles or teeth than a BLDC.', does: 'Guides the flux from the coils into the rotor. Hybrid steppers have many small teeth on both stator and rotor, which gives the fine 1.8 degree step.', look: 'Cogging (a bumpy feel when you turn the shaft with no power) comes from the magnets being attracted to the stator teeth.' },
      { id: 'coils', name: 'Phase coils', what: 'BLDC: three phase windings, usually connected in wye. Stepper: two coils (bipolar, four wires) or two center-tapped coils (unipolar, six wires).', does: 'The controller energizes them in sequence to make a rotating or stepping magnetic field that pulls the magnets around.', look: 'Identify stepper wires with a meter: coil pairs show a few ohms, different pairs read open. A bipolar motor can be wired as bipolar series or parallel from an 8-wire motor.', calc: 'BLDC: Kt ≈ 9.55 ÷ Kv  (N·m per amp, Kv in rpm per volt)' },
      { id: 'rotor-magnets', name: 'Rotor with permanent magnets', what: 'A steel core with strong magnets (usually neodymium) glued or buried in it, magnetized N and S alternately around the rotor.', does: 'Provides the rotor field with no current at all, so there are no rotor copper losses and no brushes. The magnets are pulled around by the stator field.', look: 'Magnets lose strength if overheated beyond their rating or demagnetized by excessive current. A shaft that is hard to turn by hand is a bearing issue; a ratchety feel is normal cogging.' },
      { id: 'hall-sensors', name: 'Hall sensors (BLDC)', what: 'Three small magnetic sensors on a board near the rotor magnets, 120 electrical degrees apart.', does: 'Tell the controller which rotor magnet is passing, giving a three-bit code that picks which two phases to energize. Steppers usually have none and count commands instead; servo steppers add an encoder.', look: 'Wrong Hall wiring order makes a BLDC jerk, vibrate and draw high current. Many controllers can run sensorless using the motor back EMF instead.' },
      { id: 'shaft-bearings', name: 'Shaft and bearings', what: 'Steel shaft in two small ball bearings.', does: 'Carries load torque, and sets the tiny air gap. A stepper shaft can be flatted or keyed.', look: 'Radial and axial load limits are in the datasheet. Belt tension and side loads kill small bearings quickly.' },
      { id: 'controller', name: 'Controller / driver (ESC or stepper driver)', what: 'A power electronics stage with MOSFET switches, plus logic. For a BLDC it is an ESC or a servo drive; the same power stage topology is in a VFD for AC induction motors. A stepper uses two H-bridges.', does: 'Switches the DC bus onto the coils in the right order. Without it, the motor will not turn. It also limits current, so it protects the motor from the start. A VFD does the same for AC motors but with a sine-wave output of variable frequency.', look: 'Most failures are in the drive: overheated MOSFETs, wrong supply voltage, shorted motor leads. Make sure drive current and voltage match the motor, and keep the motor leads short and shielded.', calc: 'Duty = (Eb + I × R) ÷ Vbus' }
    ],
    controls: [
      { id: 'type', label: 'Motor and drive mode', type: 'select', val: 0, opts: [[0, 'Brushless DC (6-step, Hall)'], [1, 'Stepper: full step'], [2, 'Stepper: half step'], [3, 'Stepper: 1/16 microstep']] },
      { id: 'ang', label: 'Stepper step angle', type: 'select', val: 1.8, opts: [[0.9, '0.9 degrees (400 steps)'], [1.8, '1.8 degrees (200 steps)'], [7.5, '7.5 degrees (48 steps)'], [15, '15 degrees (24 steps)']] },
      { id: 'rpm', label: 'Speed', min: 0, max: 4000, step: 10, val: 120, unit: 'rpm' },
      { id: 'L', label: 'Load (percent of rated torque)', min: 0, max: 120, step: 1, val: 40, unit: '%' },
      { id: 'P', label: 'BLDC rotor poles', type: 'select', val: 4, opts: [[2, '2 poles'], [4, '4 poles'], [8, '8 poles'], [14, '14 poles']] }
    ],
    calc: blCalc,
    draw: function (svg, v, res, t) {
      var m = res.m, dt = Math.max(0, Math.min(0.1, t - (svg._t == null ? t : svg._t))); svg._t = t
      var tp = String(v.type); var iv = $(svg, 'iv'); if (iv && iv.getAttribute('data-t') !== (v.type === 0 ? 'b' : 's')) { iv.innerHTML = blInset(v.type === 0 ? 0 : 1); iv.setAttribute('data-t', v.type === 0 ? 'b' : 's') }
      var ctl = $(svg, 'ctl'); if (ctl && ctl.getAttribute('data-t') !== (v.type === 0 ? 'b' : 's')) { ctl.innerHTML = blCtl(v.type === 0 ? 0 : 1); ctl.setAttribute('data-t', v.type === 0 ? 'b' : 's') }
      var sq = $(svg, 'seq'); if (sq && sq.getAttribute('data-t') !== tp) { sq.innerHTML = blSeq(v.type); sq.setAttribute('data-t', tp) }
      var wv = $(svg, 'wtl'); if (wv && wv.getAttribute('data-t') !== tp + v.ang) { var w = blScope(v); at($(svg, 'wa'), 'd', w[0]); at($(svg, 'wb'), 'd', w[1]); at($(svg, 'wc'), 'd', w[2]); wv.textContent = v.type === 0 ? 'Phase currents over one electrical cycle' : 'Coil A and B current over one electrical cycle'; wv.setAttribute('data-t', tp + v.ang) }
      var mech = m.rpm * 6 * 0.012, eRate, Nf = 360 / (v.ang || 1.8)
      if (m.bl) eRate = Math.min(1080, mech * m.P / 2); else eRate = Math.min(1080, m.rpm / 60 * Nf * 90 * 0.012)
      svg._e = ((svg._e || 0) + dt * eRate) % 360; svg._ma = (svg._ma || 0) + dt * Math.min(520, mech)
      var E = svg._e, cx = 405, cy = 100, fa, rot, cu = [0, 0, 0], k
      if (m.bl) {
        rot = E; var s = Math.floor((((rot + 30) % 360) + 360) % 360 / 60) % 6; fa = BL_F[s]; cu = BL_TAB[s].a
        for (k = 0; k < 6; k++) { var ph = [0, 2, 1, 0, 2, 1][k], sg = cu[ph] * (k < 3 ? 1 : -1); at($(svg, 'ic' + k), 'opacity', cu[ph] === 0 ? 0.25 : 0.95); var tt = $(svg, 'it' + k); if (tt) tt.textContent = cu[ph] === 0 ? '' : sg > 0 ? 'S' : 'N' }
        for (k = 0; k < 6; k++) { var on = k < 3 ? (cu[k] > 0) : (cu[k - 3] < 0); at($(svg, 'sw' + k), 'fill', on ? '#22c55e' : '#e2e8f0') }
        var sc = $(svg, 'sq0'); for (k = 0; k < 6; k++) at($(svg, 'sq' + k), 'fill', k === s ? '#fde68a' : 'none')
      } else {
        var q = v.type === 1 ? 90 : v.type === 2 ? 45 : 5.625, base = v.type === 1 ? 45 : 0, F = base + Math.floor(E / q) * q, ia, ib
        if (v.type === 1) { ia = Math.cos(F * Math.PI / 180) > 0 ? 1 : -1; ib = Math.sin(F * Math.PI / 180) > 0 ? 1 : -1 } else if (v.type === 2) { var c1 = Math.cos(F * Math.PI / 180), s1 = Math.sin(F * Math.PI / 180); ia = c1 > 0.5 ? 1 : c1 < -0.5 ? -1 : 0; ib = s1 > 0.5 ? 1 : s1 < -0.5 ? -1 : 0 } else { ia = Math.cos(F * Math.PI / 180); ib = Math.sin(F * Math.PI / 180) }
        fa = F; var target = F - m.d, df = ((target - (svg._r == null ? target : svg._r) + 540) % 360) - 180; svg._r = (svg._r == null ? target : svg._r) + df * Math.min(1, dt * 14); rot = svg._r
        for (k = 0; k < 8; k++) { var cv = k % 2 ? ib : ia, sgn = [1, 1, -1, -1, 1, 1, -1, -1][k] * (k % 2 ? 1 : 1); at($(svg, 'ic' + k), 'opacity', Math.abs(cv) < 0.05 ? 0.25 : 0.35 + 0.6 * Math.abs(cv)); var tt2 = $(svg, 'it' + k); if (tt2) tt2.textContent = Math.abs(cv) < 0.3 ? '' : (cv * sgn > 0 ? 'S' : 'N') }
        var sw = function (id, on) { at($(svg, id), 'fill', on ? '#22c55e' : '#e2e8f0') }
        sw('h00', ia > 0.3); sw('h03', ia > 0.3); sw('h01', ia < -0.3); sw('h02', ia < -0.3); sw('h10', ib > 0.3); sw('h13', ib > 0.3); sw('h11', ib < -0.3); sw('h12', ib < -0.3)
        var idx = v.type === 1 ? Math.floor((F + 315) % 360 / 90) : v.type === 2 ? Math.floor(((F % 360) + 360) % 360 / 45) : -1
        for (k = 0; k < 8; k++) at($(svg, 'sq' + k), 'fill', k === idx ? '#fde68a' : 'none')
        cu = [ia, ib, 0]
      }
      at($(svg, 'ifa'), 'x2', (cx + 30 * Math.cos(fa * Math.PI / 180)).toFixed(1)); at($(svg, 'ifa'), 'y2', (cy - 30 * Math.sin(fa * Math.PI / 180)).toFixed(1)); at($(svg, 'irt'), 'transform', 'rotate(' + (-rot).toFixed(1) + ' ' + cx + ' ' + cy + ')')
      var sat = m.bl ? 1 : 0, ph2 = (((E % 360) + 360) % 360)
      at($(svg, 'wcur'), 'x1', (356 + 262 * ph2 / 360).toFixed(1)); at($(svg, 'wcur'), 'x2', (356 + 262 * ph2 / 360).toFixed(1))
      for (k = 0; k < 12; k++) { var an = svg._ma * Math.PI / 180 + k * 0.5236, e = $(svg, 'bm' + k), pcs = Math.cos((m.bl ? m.P / 2 : 6) * an), vis = Math.max(0, Math.cos(an)); at(e, 'y1', (135 + 28 * Math.sin(an)).toFixed(1)); at(e, 'y2', (135 + 28 * Math.sin(an)).toFixed(1)); at(e, 'stroke', m.bl ? (pcs >= 0 ? '#dc2626' : '#2563eb') : (pcs >= 0 ? '#cbd5e1' : '#64748b')); at(e, 'opacity', (0.1 + 0.8 * vis).toFixed(2)); at(e, 'stroke-width', (2 + 4 * vis).toFixed(1)) }
      at($(svg, 'hpcb'), 'opacity', m.bl ? 1 : 0.25)
    },
    formulas: [
      { name: 'BLDC speed and electrical frequency', eq: 'fe = (rpm ÷ 60) × (poles ÷ 2)   commutation steps per second = 6 × fe', why: 'Each pole pair passing a coil is one electrical cycle, and a three-phase trapezoidal drive makes six switching steps per cycle. This is what the controller must keep up with.', ex: '3000 rpm, 4 poles: 50 rev/s × 2 = 100 Hz, and 600 commutation steps per second.' },
      { name: 'Kv, back EMF and torque constant', eq: 'Eb = rpm ÷ Kv   Kt = 9.549 ÷ Kv  (N·m per amp)', vars: 'Kv in rpm per volt', why: 'A BLDC motor is a permanent magnet DC motor with electronic commutation. A low Kv means more torque per amp and less speed per volt.', ex: 'Kv 200, 3000 rpm: Eb = 15 V. Kt = 9.549 ÷ 200 = 0.048 N·m per amp.' },
      { name: 'PWM duty cycle', eq: 'Duty ≈ (Eb + I × R) ÷ Vbus', why: 'The controller chops the bus voltage so that the average voltage matches back EMF plus the resistive drop. Duty above 100 percent means the bus voltage is not enough for that speed and torque.', ex: '24 V bus, Eb 15 V, 8 A, 0.25 ohm: duty = (15 + 2) ÷ 24 = 71 percent.' },
      { name: 'Stepper steps per revolution', eq: 'Steps per rev = 360 ÷ step angle   Microstepped positions = steps × microsteps', why: 'The motor itself defines full steps by its rotor and stator teeth. The driver divides them further, but accuracy per microstep is not equal to the resolution.', ex: '1.8 degrees: 200 steps. With 16 microsteps: 3200 positions per revolution.' },
      { name: 'Stepper speed from pulse rate', eq: 'rpm = pulses per second × 60 ÷ (steps per rev × microsteps)', why: 'The speed of a stepper is set by the pulse frequency from the controller, not by voltage. Position equals the number of pulses counted.', ex: '4000 pulses/s at 3200 positions per rev: 4000 × 60 ÷ 3200 = 75 rpm.' },
      { name: 'Stepper torque and speed', eq: 'Available torque falls as the step rate rises (coil inductance limits current)', why: 'At high step rate the coil current cannot build up, so torque falls. Higher drive voltage or a chopper driver helps. If the load exceeds the available torque, the motor skips steps.', ex: 'A motor with 0.5 N·m of holding torque may deliver under 0.25 N·m at a thousand full steps per second.' },
      { name: 'Six-step commutation', eq: 'Two of three phases are driven at any time; the third floats', why: 'Each 60 degree step energizes one phase to the positive bus and another to the negative bus, so the stator field jumps in 60 degree steps, always ahead of the rotor. The floating phase lets sensorless drives read the back EMF.', ex: 'Hall code 101 in this example: B high, C low. Next code 100: B high, A low.' }
    ],
    variations: [
      { name: 'BLDC fan or drone motor', text: 'Outrunner designs put the magnets on an outer rotor bell. High speed, small size, and controlled by a hobby ESC. Same electrical principle as the inner-rotor motor drawn here.', set: { type: 0, P: 14, rpm: 3000, L: 30 } },
      { name: 'BLDC in HVAC and appliances (ECM)', text: 'Electronically commutated motors (ECM) in furnace blowers and ECM compressors are BLDC motors with built-in controllers, and are much more efficient than a PSC motor. Brushless by design, but fed line voltage and need no external ESC.', set: { type: 0, P: 4, rpm: 1100, L: 60 } },
      { name: 'Stepper, full step', text: 'The simplest drive: both coils on, field moves 90 electrical degrees per pulse. On a 1.8 degree motor this is 200 pulses per rev. Strongest torque per step, but vibration and resonance.', set: { type: 1, ang: 1.8, rpm: 60, L: 40 } },
      { name: 'Stepper, half step', text: 'Alternates one coil on and two coils on, giving double the positions and a smoother motion at a slight torque variation.', set: { type: 2, rpm: 60, L: 40 } },
      { name: 'Stepper, microstepping', text: 'Sine and cosine currents give 16 or more positions between full steps. Quiet and smooth, used in 3D printers and light CNC. Accuracy between microsteps is not guaranteed.', set: { type: 3, rpm: 60, L: 30 } },
      { name: 'Overloaded stepper loses steps', text: 'At high speed and load, the available torque falls below the load, and the rotor falls out of step. A stepper has no way of knowing unless you add an encoder (closed-loop stepper).', set: { type: 1, rpm: 900, L: 90 } },
      { name: 'AC induction motor on a VFD (for comparison)', text: 'A VFD uses the same six-switch bridge as a BLDC controller, but makes a sine-wave output that varies frequency and voltage together to run an ordinary AC induction motor at any speed. No Hall sensors are needed.' }
    ],
    field: [
      'A BLDC or stepper will not run on its own supply. It needs the matching driver and the right DC bus voltage. Check the driver rating against the motor current and voltage before powering up.',
      'Stepper wiring: use a meter to find coil pairs (a few ohms each). Swap one coil pair polarity to reverse. Never connect or disconnect a stepper motor while the driver is powered; the inductive spike can kill the driver.',
      'BLDC phase and Hall wiring must match. If the motor jerks or buzzes, try swapping phase leads in pairs until it runs smoothly, or use the controller auto-detect function.',
      'To reverse a brushless motor, use the controller direction input or swap two phase wires and match the Hall code. Do not swap the wires on a controller that uses sensor feedback without checking the manual.',
      'Steppers run hot by design. Case temperatures of 60 to 80 degrees C are normal at full current, but they should not exceed the winding rating. Lowering the hold current when idle reduces heat.',
      'Common failures: shorted motor leads (shielded cable crushed), overheated driver, a loose coupling that lets the stepper lose steps, or noise on the pulse signal causing wrong counts.',
      'A VFD, an ESC and a servo drive are cousins: all use six switches and a DC bus. A VFD is for AC induction motors, an ESC or servo drive for permanent magnet motors. Match the drive to the motor type.',
      'Insulation resistance tests on motors with electronics: disconnect the motor from the drive first. A megger can destroy the drive output stage.',
      'Magnetic rotors attract steel chips. Keep the motor clean and never disassemble a magnet rotor without proper tools; the force of strong magnets can injure fingers.'
    ],
    tour: [
      { title: 'Motors with no brushes', focus: ['rotor-magnets', 'coils'], explode: 0, zoom: false, text: 'A brushless motor flips the layout of a brushed DC motor. The magnets are on the rotor and the coils are on the stationary stator. With no commutator or brushes, nothing wears out except the bearings. The price is that electronics have to do the switching.' },
      { title: 'Stator and phase coils', focus: ['stator-core', 'coils', 'frame'], explode: 80, text: 'The stator is a laminated core with three phase windings on a BLDC, or two windings on a typical stepper. The controller sends current into pairs of coils in sequence to make a stator magnetic field that steps around the circle.' },
      { title: 'The permanent-magnet rotor', focus: ['rotor-magnets'], explode: 100, text: 'The rotor has permanent magnets with alternating north and south poles. The stator field pulls them around and tries to line up with the rotor magnets. By keeping the field always ahead of the rotor, the controller keeps the rotor turning.' },
      { title: 'Hall sensors and electronic commutation', focus: ['hall-sensors', 'controller'], explode: 100, text: 'A BLDC controller needs to know where the rotor is. Three Hall sensors give a three-bit code, six codes per electrical cycle. Each code tells the controller which two of the three phases to energize. Watch the table at the bottom light up as the rotor moves.' },
      { title: 'The controller', focus: ['controller'], explode: 0, zoom: false, text: 'The controller is a bridge of six switches. For a BLDC, two switches are on at a time, one connecting a phase to the positive bus and another to the negative. Switching on and off quickly controls the average voltage, which sets speed and torque. A variable frequency drive uses the same bridge to run an AC motor.' },
      { title: 'How a stepper moves', focus: ['coils', 'rotor-magnets'], explode: 0, zoom: false, text: 'A stepper is built for position. Each pulse from the controller moves the field one step and the rotor follows. A 1.8 degree motor makes two hundred steps a revolution. Choose a stepper mode from the select control and watch the rotor jump from step to step.' },
      { title: 'Half step and microstepping', focus: ['coils', 'controller'], explode: 0, zoom: false, text: 'Half stepping alternates one coil on with two coils on, doubling the positions. Microstepping drives the two coils with sine and cosine currents, so the rotor rests between full steps. It is smoother and quieter, though accuracy per microstep is not as good as the resolution suggests.' },
      { title: 'Failures and what to check', focus: ['controller', 'hall-sensors', 'shaft-bearings'], explode: 100, text: 'The usual problems are in the drive or wiring: overheated drivers, wrong Hall wiring, shorted motor leads, or a stepper overloaded so it skips steps. Match the drive to the motor, keep the leads short, and never connect or disconnect motor leads while powered.' }
    ],
    summary: [
      'Brushless motors put the magnets on the rotor and the coils on the stator; electronics replace the commutator.',
      'A BLDC uses Hall sensors (or back EMF) to decide which two of three phases to drive, six steps per electrical cycle.',
      'A stepper moves one fixed angle per pulse, such as 1.8 degrees, and microstepping divides this further.',
      'Steppers lose torque as step rate climbs and skip steps if overloaded; with no feedback, they will not know.',
      'A VFD is the AC cousin of a BLDC controller: the same six-switch bridge, running an induction motor.'
    ],
    quiz: [
      { q: 'How many steps per revolution does a 1.8 degree stepper make in full-step mode?', opts: ['100', '180', '200', '360'], a: 2, why: '360 ÷ 1.8 = 200 steps.' },
      { q: 'How many positions per revolution with a 1.8 degree stepper at 16 microsteps?', opts: ['200', '1600', '3200', '6400'], a: 2, why: '200 × 16 = 3200.' },
      { q: 'A BLDC motor with 4 poles turns 3000 rpm. What is the electrical frequency?', opts: ['50 Hz', '100 Hz', '200 Hz', '25 Hz'], a: 1, why: '50 rev/s × (4 ÷ 2) = 100 Hz.' },
      { q: 'What do the Hall sensors in a BLDC motor do?', opts: ['Measure temperature', 'Tell the controller where the rotor magnets are', 'Supply the motor power', 'Limit current'], a: 1, why: 'They give the controller the rotor position so it can pick the right phases.' },
      { q: 'A stepper motor misses steps at high speed and load. Why?', opts: ['The magnets lose strength', 'Available torque falls with step rate, and the load exceeds it', 'The windings short', 'It runs out of poles'], a: 1, why: 'Coil inductance limits current at high step rates, so torque falls.' },
      { q: 'What does a BLDC controller need that a brushed DC motor does not?', opts: ['A transformer', 'Electronic commutation (switches driven by rotor position)', 'A rheostat', 'An extra neutral'], a: 1, why: 'The commutation done by brushes and the commutator in a brushed motor is replaced by electronic switches.' }
    ],
    assume: [
      'The BLDC example is a 24 V motor with Kv 200 rpm/V, 0.25 ohm phase resistance and 0.4 N·m rated torque. The stepper is a NEMA-style 0.5 N·m holding torque motor rated 2 A per phase. These are illustrative.',
      'The stepper torque-speed falloff is a simple single-pole curve with a 1000 step/s corner; real curves depend on drive voltage and inductance.',
      'The end view is drawn as a 2-pole electrical equivalent. A real 4-pole BLDC turns half an electrical cycle per mechanical turn, and a 200-step stepper turns 7.2 degrees per electrical cycle.',
      'Hall codes and phase pairs follow one common 6-step convention. Manufacturers vary the code order and phase labels.',
      'Animation speed is scaled to be visible; discrete stepper steps are drawn at a slowed rate.'
    ],
    refs: [
      { t: 'NEMA ICS 16, Motion/Position Control Motors, Controls and Feedback Devices (stepper and servo motors)', u: 'https://www.nema.org/standards/view/motion-position-control-motors-controls-and-feedback-devices' },
      { t: 'Microchip AN885, Brushless DC (BLDC) Motor Fundamentals (six-step commutation and Hall sensors)', u: 'https://ww1.microchip.com/downloads/en/appnotes/00885a.pdf' },
      { t: 'Texas Instruments, Understanding stepper motors and microstepping (application notes)', u: 'https://www.ti.com/lit/an/slva416/slva416.pdf' },
      { t: 'NEMA MG 1, Motors and Generators', u: 'https://www.nema.org/standards/view/motors-and-generators' }
    ]
  })
})()
