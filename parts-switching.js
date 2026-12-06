/* VoltCE Component Explorer: group "Relays, switches and protection".
   Relay, contactor and overload, thermal-magnetic breaker, GFCI, fuse, solenoid, 3-way and 4-way switching, battery cell.
   Original teaching illustrations. Schema: parts-README.md. */
(function () {
  var G = 'Relays, switches and protection'
  var CU = '#c97b3a', CUD = '#9a5a26', FE = '#8d99a6', FED = '#6b7a8a', TAN = '#e6d3b3', TAND = '#a8946f', DK = '#334155', BL = '#2563eb', RD = '#dc2626', INK = '#1e293b', GRN = '#16a34a', AMB = '#f59e0b'
  function q(svg, id) { return svg.querySelector('#' + id) }
  function set(svg, id, a, v) { var e = svg.querySelector('#' + id); if (e) e.setAttribute(a, v); return e }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)) }
  function T(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 12) + '" fill="' + (o.f || INK) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.b ? ' font-weight="700"' : '') + '>' + s + '</text>' }
  function winding(x, y, w, h, n, col) { var s = ''; for (var i = 0; i < n; i++) { var yy = y + (i + 0.5) * h / n; s += '<path d="M' + x + ' ' + yy.toFixed(1) + ' H' + (x + w) + '" stroke="' + (col || CU) + '" stroke-width="' + Math.max(2, h / n - 2).toFixed(1) + '" stroke-linecap="round"/>' }; return s }
  function zig(x1, y1, x2, y2, n, amp) { var p = [], i; for (i = 0; i <= n; i++) { var k = i / n, x = x1 + (x2 - x1) * k + (i === 0 || i === n ? 0 : (i % 2 ? amp : -amp)), y = y1 + (y2 - y1) * k; p.push(x.toFixed(1) + ',' + y.toFixed(1)) } return p.join(' ') }
  function zigH(x1, y1, x2, y2, n, amp) { var p = [], i; for (i = 0; i <= n; i++) { var k = i / n, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k + (i === 0 || i === n ? 0 : (i % 2 ? amp : -amp)); p.push(x.toFixed(1) + ',' + y.toFixed(1)) } return p.join(' ') }
  function dots(svg, id, pts, t, on, col, spd) { /* current dots along a polyline path of [x,y] points */
    var el = q(svg, id); if (!el) return; if (!on) { el.innerHTML = ''; return }
    var L = [], tot = 0, i; for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d }
    var n = Math.max(3, Math.round(tot / 28)), h = '', k
    for (k = 0; k < n; k++) { var s = ((k / n) * tot + t * (spd || 60)) % tot, j = 0; while (j < L.length - 1 && s > L[j]) { s -= L[j]; j++ }
      var f = L[j] ? s / L[j] : 0, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f
      h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.6" fill="' + (col || BL) + '" opacity=".95"/>' }
    el.innerHTML = h
  }
  function fnum(x, d) { return (Math.round(x * Math.pow(10, d || 1)) / Math.pow(10, d || 1)) }

  /* ================= 1. ELECTROMECHANICAL RELAY ================= */
  var rl = { on: false, ang: 0, lt: 0, spike: -9, was: false }
  PARTS.add({
    id: 'relay', group: G, name: 'Electromechanical relay (SPDT / DPDT)',
    tag: 'A small coil magnet that moves a switch, so a tiny control signal can switch a separate, isolated circuit.',
    keywords: 'relay coil armature spring NO NC common SPDT DPDT 85 86 87 87a flyback diode pickup dropout contact rating control relay automotive',
    svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
      '<g data-p="base" data-ex="0,34"><rect x="90" y="332" width="400" height="20" rx="3" fill="' + DK + '"/>' +
      '<rect x="114" y="352" width="12" height="26" fill="' + CU + '"/><rect x="204" y="352" width="12" height="26" fill="' + CU + '"/><rect x="294" y="352" width="12" height="26" fill="' + CU + '"/><rect x="420" y="352" width="12" height="26" fill="' + CU + '"/><rect x="452" y="352" width="12" height="26" fill="' + CU + '"/>' +
      T(120, 394, 'COM', { a: 'middle' }) + T(210, 394, 'A1', { a: 'middle' }) + T(300, 394, 'A2', { a: 'middle' }) + T(426, 394, 'NO', { a: 'middle' }) + T(458, 394, 'NC', { a: 'middle' }) + T(310, 346, 'Base and pins', { f: '#fff' }) + '</g>' +
      '<g data-p="yoke" data-ex="-34,10"><rect x="110" y="132" width="22" height="200" fill="' + FE + '" stroke="' + FED + '"/><rect x="110" y="314" width="170" height="18" fill="' + FE + '" stroke="' + FED + '"/><rect x="232" y="159" width="36" height="160" fill="' + FE + '" stroke="' + FED + '"/>' +
      '<circle cx="136" cy="138" r="4" fill="' + DK + '"/>' + T(140, 328, 'Yoke + core', { b: 1, s: 11 }) +
      '<path id="rl-flux" d="M250 322 V140 H124 V324 H250" fill="none" stroke="' + BL + '" stroke-width="3" stroke-dasharray="7 6" opacity="0"/></g>' +
      '<g data-p="coil" data-ex="0,-20"><rect x="186" y="170" width="128" height="8" rx="2" fill="' + DK + '"/><rect x="186" y="306" width="128" height="8" rx="2" fill="' + DK + '"/>' + winding(190, 180, 120, 124, 12) +
      '<path d="M190 312 L210 340 M310 312 L296 340" stroke="' + CUD + '" stroke-width="3" fill="none"/>' + T(138, 246, 'Coil', { b: 1 }) + T(138, 260, '(copper)', { s: 11 }) + '</g>' +
      '<g data-p="armature" data-ex="0,-56"><g id="rl-a1" transform="rotate(0 136 138)"><rect x="126" y="131" width="260" height="14" fill="' + FED + '" stroke="#475569"/>' + T(162, 123, 'Armature', { b: 1 }) + '</g></g>' +
      '<g data-p="spring" data-ex="36,22"><polyline id="rl-sp" points="' + zig(350, 145, 350, 314, 9, 7) + '" fill="none" stroke="#475569" stroke-width="2.5"/>' + T(364, 280, 'Return', { s: 11 }) + T(364, 293, 'spring', { s: 11 }) + '</g>' +
      '<g data-p="common" data-ex="10,-34"><g id="rl-a2" transform="rotate(0 136 138)"><rect x="372" y="132" width="40" height="12" fill="' + CU + '" stroke="' + CUD + '"/><rect x="392" y="126" width="16" height="6" rx="2" fill="#f1c27d" stroke="' + CUD + '"/><rect x="392" y="144" width="16" height="6" rx="2" fill="#f1c27d" stroke="' + CUD + '"/>' + T(296, 118, 'COM blade', { b: 1, s: 11 }) + '</g></g>' +
      '<g data-p="nc" data-ex="40,-30"><rect x="452" y="106" width="12" height="226" fill="' + CU + '" stroke="' + CUD + '"/><rect x="390" y="106" width="74" height="12" fill="' + CU + '" stroke="' + CUD + '"/><rect x="392" y="118" width="16" height="8" rx="2" fill="#f1c27d" stroke="' + CUD + '"/>' + T(392, 98, 'NC (normally closed)', { b: 1, s: 11 }) + '</g>' +
      '<g data-p="no" data-ex="20,30"><rect x="420" y="190" width="12" height="142" fill="' + CU + '" stroke="' + CUD + '"/><rect x="390" y="190" width="42" height="12" fill="' + CU + '" stroke="' + CUD + '"/><rect x="392" y="182" width="16" height="8" rx="2" fill="#f1c27d" stroke="' + CUD + '"/>' + T(440, 232, 'NO', { b: 1 }) + T(440, 245, '(normally', { s: 11 }) + T(440, 257, 'open)', { s: 11 }) + '</g>' +
      '<g data-p="diode" data-ex="10,-6"><g transform="translate(12 0)"><rect x="500" y="100" width="120" height="226" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>' + T(566, 118, 'Coil circuit', { a: 'middle', b: 1 }) +
      '<path d="M522 140 H600 M522 140 V190 M522 262 V316 H600 M600 140 V190 M600 262 V316" stroke="' + INK + '" stroke-width="2" fill="none"/><path d="M522 190 q0 -6 8 -6 q8 0 8 6 q0 -6 8 -6" fill="none" stroke="none"/>' +
      '<g stroke="' + INK + '" stroke-width="2" fill="none"><path d="M522 190 v6 c-14 0 -14 10 0 10 c-14 0 -14 10 0 10 c-14 0 -14 10 0 10 c-14 0 -14 10 0 10 v6"/></g>' +
      '<polygon points="590,238 610,238 600,216" fill="' + BL + '" stroke="' + INK + '" stroke-width="2"/><path d="M590 214 H610" stroke="' + INK + '" stroke-width="3"/>' +
      T(538, 232, 'coil') + T(612, 212, 'cathode', { a: 'end', s: 11 }) + T(612, 258, 'anode', { a: 'end', s: 11 }) + T(566, 132, '+ supply', { a: 'middle', s: 11 }) + T(566, 332, '- return', { a: 'middle', s: 11 }) +
      '<path id="rl-spk" d="M540 150 l8 14 l-10 0 l12 22" stroke="' + RD + '" stroke-width="3" fill="none" opacity="0"/>' + T(566, 300, 'Flyback diode', { a: 'middle', b: 1 }) + '<g id="rl-dpath"></g></g></g>' +
      T(110, 36, 'Cutaway: SPDT relay', { b: 1, s: 14 }) + '<text id="rl-st" x="110" y="58" font-size="13" fill="' + BL + '">Released: COM-NC closed</text><g id="rl-dots"></g></svg>',
    parts: [
      { id: 'coil', name: 'Coil (electromagnet winding)', what: 'Many turns of fine enamelled copper wire on a plastic bobbin around an iron core. Typical control relays use 5, 12, 24 volt DC or 24, 120, 240 volt AC coils.', does: 'Current in the winding creates a magnetic field. The field only depends on amp-turns, so more turns of thin wire need very little current. A 12 volt coil of about 400 milliwatts draws only about 33 milliamps.', look: 'The coil voltage and type (AC or DC) is printed or molded on the case. Measure the coil with the power off: about 360 ohms is normal for a 12 volt, 400 milliwatt coil. Open means OL, and a much lower reading means shorted turns.', calc: 'Coil resistance R = rated V squared ÷ coil power; coil current = V ÷ R' },
      { id: 'yoke', name: 'Yoke and core', what: 'The soft iron frame and the iron core running through the coil.', does: 'Gives the magnetic flux an easy path, so the small coil field becomes a strong pull at the one air gap between core and armature. Soft iron is used so the magnetism drops away when the coil is turned off.', look: 'Hidden inside the case. On a clear-cover relay it is the shiny L shaped steel frame.' },
      { id: 'armature', name: 'Armature (moving iron plate)', what: 'A hinged steel plate sitting a short distance above the core pole face.', does: 'When the pull of the core is stronger than the return spring, the armature swings down and closes the gap. The pull gets much stronger as the gap closes, so a relay snaps shut rather than easing shut.', look: 'You can sometimes hear and feel a click. A relay that hums or buzzes on AC has a dirty or cracked pole face or a lost shading ring.' },
      { id: 'spring', name: 'Return spring', what: 'A coil or leaf spring that holds the armature open when the coil is off.', does: 'It sets the dropout point. A stiff spring needs more coil voltage to pull in; it also releases at a higher voltage. When the coil loses power the spring returns the contacts to their rest state.', look: 'A weak or broken spring can leave a relay stuck energized or slow to drop out, which looks like a contact that will not release.' },
      { id: 'common', name: 'Common (COM) blade and moving contacts', what: 'A copper blade carried by the armature with a contact button on each face.', does: 'It is the moving center of the switch. It connects to the common terminal through the hinge or a flexible lead and toggles between the NC and NO contacts. This is called break-before-make in most relays.', look: 'Terminal 30 on automotive relays, terminal 11 on DIN style relays.' },
      { id: 'nc', name: 'Normally closed (NC) contact', what: 'A fixed contact that touches the common blade when the coil is off.', does: 'Closed at rest, opens when the coil energizes. Use it for the "on until the relay is told to turn it off" function, such as a fail-safe.', look: 'Terminal 87a on automotive relays; terminal 12 on DIN style relays.' },
      { id: 'no', name: 'Normally open (NO) contact', what: 'A fixed contact that the common blade touches only when the coil is energized.', does: 'Open at rest, closes when the coil energizes. This is the usual "relay on, load on" contact.', look: 'Terminal 87 on automotive relays; terminal 14 on DIN style relays. Burned or pitted silver contacts show black or gray crust.' },
      { id: 'diode', name: 'Flyback (freewheel) diode', what: 'A diode wired across the DC coil with its cathode (banded end) toward the positive side.', does: 'A coil resists a change in current. When the control switch opens, the collapsing field pushes the current to keep going, and without a path it makes a voltage spike of hundreds of volts that damages transistors, PLC outputs and switch contacts. The diode gives the current a safe loop to die out in.', look: 'Often built into automotive and DIN socket relays, or snapped onto the coil terminals. Polarity matters: a backwards diode shorts the supply the moment you power the coil. Only use it on DC coils; AC coils use an RC snubber or varistor.' },
      { id: 'base', name: 'Base, pins and terminals', what: 'The molded header that holds the pins or screw terminals and keeps the coil circuit separated from the contact circuit.', does: 'Provides mounting and insulation between coil and contacts. A good relay has several millimeters of creepage between them, so the control side stays isolated from line voltage.', look: 'Coil terminals are A1 and A2, or 85 and 86. Terminal numbers on the diagram are printed on the side of the relay.' }
    ],
    controls: [
      { id: 'rated', label: 'Coil rating (DC)', type: 'select', val: 12, opts: [[5, '5 V DC coil'], [12, '12 V DC coil'], [24, '24 V DC coil']] },
      { id: 'pct', label: 'Voltage applied to coil', min: 0, max: 150, step: 1, val: 100, unit: '% of rated' },
      { id: 'load', label: 'Contact load current', min: 0, max: 20, step: 0.5, val: 5, unit: 'A' },
      { id: 'lv', label: 'Load circuit', type: 'select', val: 120, opts: [[12, '12 V DC'], [24, '24 V DC'], [120, '120 V AC'], [240, '240 V AC']] },
      { id: 'ind', label: 'Load type', type: 'select', val: 0, opts: [[0, 'Resistive (heater, lamp)'], [1, 'Inductive (motor, solenoid)']] },
      { id: 'dio', label: 'Flyback diode on coil', type: 'select', val: 1, opts: [[0, 'No diode'], [1, 'Diode fitted']] }
    ],
    calc: function (v) {
      var P = 0.4, R = v.rated * v.rated / P, V = v.pct / 100 * v.rated, I = V / R, W = V * I
      if (v.pct >= 75) rl.on = true; else if (v.pct <= 10) rl.on = false
      var lim = (v.lv <= 24 ? 10 : 10) * (v.ind ? 0.5 : 1), use = v.load / lim * 100, dc = v.lv <= 24
      var rows = [['Coil resistance', R, 'Ω'], ['Voltage on coil', V, 'V'], ['Coil current', I, 'A'], ['Coil power', W, 'W', v.pct > 110 ? 'warn' : ''],
        ['Guaranteed to operate at', 0.75 * v.rated, 'V', ''], ['Guaranteed to release at or below', 0.10 * v.rated, 'V', ''],
        ['Relay state', rl.on ? 'Energized: COM-NO closed' : (v.pct > 10 ? 'Released (between 10% and 75%)' : 'Released: COM-NC closed'), '', rl.on ? 'good' : ''],
        ['Contact load vs rating', use.toFixed(0) + '% of ' + lim + ' A', '', use > 100 ? 'bad' : use > 80 ? 'warn' : 'good'],
        ['Coil spike when turned off', v.dio ? 'About -0.7 V (clamped by diode)' : 'Hundreds of volts (ouch)', '', v.dio ? 'good' : 'bad']]
      var notes = []
      if (v.pct > 10 && v.pct < 75 && !rl.on) notes.push('Below the guaranteed operate voltage (75% here) the relay may or may not pull in. Datasheets only promise operation at the operate percentage and above.')
      if (v.pct > 10 && v.pct < 75 && rl.on) notes.push('Hysteresis: once pulled in, a relay holds at a much lower voltage than it took to pull it in. The model here releases at 10%; real relays release somewhere between 10% and the operate voltage.')
      if (v.pct > 120) notes.push('Continuous coil overvoltage overheats the coil. Heat goes with the square of the voltage.')
      if (use > 100) notes.push('Load exceeds the contact rating. Contacts will weld or pit. Use a contactor or a bigger relay.')
      if (dc && v.load > 0) notes.push('DC arcs do not self-extinguish at a current zero, so DC contact ratings are lower than AC ratings at the same current.')
      if (v.ind) notes.push('Motor and solenoid loads draw a surge of several times the running current and make a bigger arc. Use the inductive rating.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - rl.lt)); if (t < rl.lt) dt = 0; rl.lt = t
      var tgt = rl.on ? 7 : 0; rl.ang += (tgt - rl.ang) * Math.min(1, dt * 20 + (dt ? 0 : 1))
      var a = rl.ang, tr = 'rotate(' + a.toFixed(2) + ' 136 138)'
      set(svg, 'rl-a1', 'transform', tr); set(svg, 'rl-a2', 'transform', tr)
      var r = a * Math.PI / 180, ty = 145 + 214 * Math.sin(r), tx = 136 + 214 * Math.cos(r) - 7 * Math.sin(r)
      set(svg, 'rl-sp', 'points', zig(tx, ty, 350, 314, 9, 7))
      var fl = clamp(v.pct / 100, 0, 1.2) * (rl.on ? 1 : .35)
      set(svg, 'rl-flux', 'opacity', fl > 0.02 ? Math.min(.9, fl * .9).toFixed(2) : '0'); set(svg, 'rl-flux', 'stroke-dashoffset', (-t * 18).toFixed(1))
      if (!rl.on && rl.was) rl.spike = t; rl.was = rl.on
      var sp = (!v.dio && t - rl.spike < .8) ? 1 - (t - rl.spike) / .8 : 0
      set(svg, 'rl-spk', 'opacity', sp.toFixed(2))
      var st = q(svg, 'rl-st'); if (st) st.textContent = rl.on ? 'Energized: COM-NO closed, NC open' : 'Released: COM-NC closed, NO open'
      /* contact current path */
      var el = q(svg, 'rl-dots'); if (el) { var sx = rl.on ? 421 : 458, h = '', k
        if (v.load > 0) { var path = rl.on ? [[120, 378], [120, 332], [120, 150], [400, 150], [400, 190], [426, 200], [426, 378]] : [[120, 378], [120, 332], [120, 150], [400, 130], [400, 112], [458, 112], [458, 378]]
          var tot = 0, L = [], i; for (i = 1; i < path.length; i++) { var d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(d); tot += d }
          var n = Math.round(tot / 34); for (k = 0; k < n; k++) { var s = ((k / n) * tot + t * 50) % tot, j = 0; while (j < L.length - 1 && s > L[j]) { s -= L[j]; j++ } var f = s / L[j]; h += '<circle cx="' + (path[j][0] + (path[j + 1][0] - path[j][0]) * f).toFixed(1) + '" cy="' + (path[j][1] + (path[j + 1][1] - path[j][1]) * f).toFixed(1) + '" r="3" fill="' + AMB + '"/>' } }
        el.innerHTML = h }
    },
    formulas: [
      { name: 'Coil resistance and current', eq: 'I = V ÷ R   P = V × I = V² ÷ R', vars: 'V coil volts, R coil ohms (power off, at room temperature)', why: 'A DC coil is just a resistor as far as steady current goes. The datasheet gives rated power, so you can check a coil with a meter: R should be close to V squared over P.', ex: 'A 24 V coil rated 0.55 W: R = 24² ÷ 0.55 = 1047 ohms, current = 24 ÷ 1047 = 23 mA.' },
      { name: 'Operate and release voltage', eq: 'Operate: at 75% of rated V or more.   Release: at 10% of rated V or less.', vars: 'Typical catalog figures for small DC power relays (for example 75% max operate and 10% min release); use the datasheet', why: 'The magnetic pull climbs steeply as the air gap closes, so once the armature is in, less coil current holds it than it took to pull it in. The catalog numbers are guarantees: it will always operate at the first figure and above, and always release at the second figure and below. In between, the state depends on history (hysteresis), and low battery voltage can leave a relay chattering.', ex: 'A 12 V relay is guaranteed to close at 9 V and above, and guaranteed to release at 1.2 V and below.' },
      { name: 'Contact rating', eq: 'I load ≤ contact rating × derate', vars: 'Resistive rating on the nameplate; derate for inductive or lamp loads', why: 'Ratings are listed for resistive loads. Motors, solenoids and lamps draw 3 to 10 times their running current at start and make a bigger arc, which is why a relay rated 10 A resistive may be rated only a fraction of that for a motor.', ex: 'A 10 A 250 V AC relay switching a 240 V motor that draws 6 A running with a 36 A start surge: pick a motor-rated contactor instead.' },
      { name: 'Coil power at overvoltage', eq: 'P2 = P1 × (V2 ÷ V1)²', vars: 'Power rises with the square of voltage', why: 'Coils are built to run continuously at rated volts. Pushing 130% of rated volts makes 1.7 times the heat.', ex: '12 V coil at 15.6 V: (15.6 ÷ 12)² = 1.69 times the heat.' },
      { name: 'Flyback energy', eq: 'E = ½ × L × I²', vars: 'L coil inductance in henries, I amps just before opening', why: 'The energy stored in the coil has to go somewhere. A diode turns it into a short, harmless current loop; with no diode, it arcs across the switch or breaks down the transistor.', ex: 'A coil of 0.5 H carrying 33 mA stores about 0.27 millijoules, small but enough to destroy a 40 V transistor.' }
    ],
    variations: [
      { name: 'SPDT and DPDT', text: 'SPDT has one common, one NO and one NC: a changeover switch. DPDT has two independent sets of these on the same armature, so one coil can switch two circuits at once (for example, two phases or a motor reversal). They are galvanically isolated from each other, so always check voltage ratings between poles.', set: { load: 5 } },
      { name: 'Automotive ISO relay (85, 86, 30, 87, 87a)', text: '85 and 86 are the coil, 30 is common, 87 is NO and 87a is NC. Four-pin versions have no 87a. Many of these include a diode or resistor across 85 and 86, so polarity matters.' },
      { name: 'DIN-rail and socket relay', text: 'Plugs into a socket with screw terminals. Coil A1 and A2, contacts 11 (COM), 12 (NC), 14 (NO). A test button and an LED are common. The socket makes swapping a failed relay a two-minute job.', set: { rated: 24, pct: 100 } },
      { name: 'Latching (bistable) relay', text: 'Stays in the last position without coil power. A brief pulse on one coil sets it and a pulse on the other resets it. Used for lighting control and for saving power. The state after a power loss is whatever it was last left in.' },
      { name: 'Reed relay and solid-state relay', text: 'A reed relay has two thin contacts in a glass tube, fast and quiet but low current. A solid-state relay has no moving parts (an optocoupler plus a triac or MOSFET). It has no coil click, no contact wear, but a voltage drop and leakage current when off, and it fails shorted more often than open.' },
      { name: 'Time-delay and control relays', text: 'Add a timer circuit, giving on-delay or off-delay. Ice-cube relays with an 8 or 11 pin base are the standard control panel size.' },
      { name: 'Low coil voltage', text: 'Try 40% of rated voltage. The relay stays released. Raise it to 80% and it pulls in; lower it back to 40% and it stays in in this model until about 10%. This is the pickup and dropout gap (hysteresis).', set: { pct: 40 } }
    ],
    field: [
      'Coil circuit and contact circuit are isolated. Never assume that a coil voltage and the load voltage match; read the coil rating on the case and the contact rating on the case separately.',
      'Check a suspected dead relay by measuring coil resistance with power off. OL means an open winding, and a reading much lower than expected means shorted turns.',
      'To test contacts: with the relay out of circuit, use continuity from COM to NC (should beep) and COM to NO (should be open); then power the coil from a proper supply and the readings should swap. Also check the voltage drop across closed contacts under load. It should be millivolts. Hundreds of millivolts means pitted contacts.',
      'A chattering or buzzing relay means low coil voltage or a bad coil supply. Measure at the relay coil while it is loaded; a long thin control wire can drop the voltage.',
      'Welded contacts (stuck closed) show as load that will not turn off even with the coil de-energized, or as COM-NC open at rest. Contacts do not forgive overload: replace them rather than clean them.',
      'Look for the diode band on DC relays and the polarity mark. LED-lit sockets also tell you whether the coil has voltage, which tells you the problem is the coil circuit or the contact circuit.',
      'AC coils are labeled AC; putting 120 V AC on a 24 V DC coil burns it up and putting DC on an AC coil (which has low DC resistance) draws too much current.'
    ],
    tour: [
      { title: 'What a relay is', focus: ['coil', 'armature', 'common'], text: 'A relay is a switch that is operated by an electromagnet. A small current through the coil moves a set of contacts that can carry a much bigger current in a completely separate circuit. That gives you amplification and isolation in one part.', zoom: false },
      { title: 'The coil and the core', focus: ['coil', 'yoke'], explode: 60, text: 'The coil is many turns of thin copper wire wound around a soft iron core. When current flows, the core becomes a magnet. The iron yoke wraps around to give the magnetic field an easy return path, so the pull is strong where it counts.' },
      { title: 'The armature pulls in', focus: ['armature', 'yoke'], explode: 40, text: 'A hinged iron plate called the armature sits just above the core. Once the pull of the magnet beats the spring, the armature snaps down and closes the air gap. Watch it move in the Explore tab as you raise the coil voltage.' },
      { title: 'The spring and the contacts', focus: ['spring', 'common', 'nc', 'no'], explode: 70, text: 'The common blade rides on the armature. At rest, the spring holds it against the normally closed contact. When the coil energizes, the blade swings across and touches the normally open contact. That is a single pole, double throw switch.' },
      { title: 'Operate and release voltage', focus: ['coil', 'spring'], explode: 20, text: 'It takes more coil voltage to pull the armature in than to hold it in, because the pull gets stronger as the gap closes. Catalogs guarantee operation at about three quarters of rated volts or more, and release at about one tenth or less. A weak battery sits in between, and the relay may chatter.' },
      { title: 'Coil rating versus contact rating', focus: ['coil', 'common', 'no'], explode: 30, text: 'Two ratings, two circuits. The coil rating is a voltage, for example twelve volts DC. The contact rating is a voltage and an amp rating, for example ten amps at 250 volts AC. A relay with a tiny coil can still switch heavy loads, but never beyond the contact rating, and inductive loads cut that rating sharply.' },
      { title: 'The flyback diode', focus: ['diode', 'coil'], explode: 40, text: 'When you switch off a DC coil, its collapsing magnetic field tries to keep current flowing and creates a high voltage spike. A diode wired across the coil with the banded end toward positive gives that current a safe loop. Without it, your transistor or switch takes the hit.' },
      { title: 'How it fails and how you spot it', focus: ['common', 'no', 'coil'], explode: 0, text: 'Contacts wear, pit and weld. Coils burn open from overheating. Test the coil with an ohmmeter, then look at the contact action with a meter while the coil is energized. A relay that clicks but does not pass current has bad contacts; one that does not click has a coil, supply or mechanical problem.' }
    ],
    summary: ['A relay uses a small coil current to move contacts in a separate circuit.', 'Common, normally open and normally closed: the contacts show their state with power off.', 'Coil rating and contact rating are different and both must be respected.', 'Operate is guaranteed at about 75% of rated coil voltage or more; release only at about 10% or less.', 'Fit a flyback diode on DC coils to stop switching spikes.'],
    quiz: [
      { q: 'A relay coil is rated 24 V DC and 0.6 W. About what resistance should you measure across the coil with the relay out of circuit?', opts: ['24 ohms', '960 ohms', '14.4 ohms', '1440 ohms'], a: 1, why: 'R = V² ÷ P = 576 ÷ 0.6 = 960 ohms.' },
      { q: 'A diode is fitted across a DC relay coil. Which way does the banded cathode go?', opts: ['Toward the positive side', 'Toward the negative side', 'It does not matter', 'Toward the contacts'], a: 0, why: 'Normally the diode is reverse biased by the supply. Only when the switch opens does the coil current flow through it.' },
      { q: 'A 12 V relay is listed as operate 75% max, release 10% min. What is the lowest coil voltage at which it is guaranteed to pull in?', opts: ['1.2 V', '4 V', '9 V', '12 V'], a: 2, why: '75% of 12 V is 9 V. Below that it may or may not operate, and the release guarantee is only at 1.2 V and below.' },
      { q: 'Contacts rated 10 A resistive switch a motor that draws 8 A running. What is the problem?', opts: ['None; 8 is under 10', 'The inrush and arc exceed the inductive rating', 'The coil voltage is wrong', 'Contacts cannot carry AC'], a: 1, why: 'Motor loads are inductive with a big starting surge, so the usable contact rating is much lower than the resistive rating.' },
      { q: 'On a standard automotive relay, which terminal is the normally open contact?', opts: ['30', '85', '87', '87a'], a: 2, why: '30 is common, 85 and 86 are the coil, 87 is normally open and 87a is normally closed.' }
    ],
    assume: ['Coil assumed 0.4 W for all voltages to give resistance; real coils range from 0.2 W (sensitive) to 2 W.', 'Operate 75% and release 10% of rated voltage are typical catalog guarantees (for example, Omron lists 75% max operate and 10% min release on some power relays). The model releases at 10%; the datasheet has the real values and real relays release somewhere in between.', 'Contact rating assumed 10 A for all load circuits and halved for inductive loads. Real ratings depend on contact material and life requirements.', 'Mechanical animation is schematic and not to scale.'],
    refs: [
      { t: 'Digi-Key forum, explaining Omron relay catalog figures (operate 75% max, release 10% min, example 24 V coil)', u: 'https://forum.digikey.com/t/the-relay-operating-voltage-is-max-the-release-voltage-is-or-higher-what-is-the-difference/33833' },
      { t: 'Automotive relay terminal numbering 85, 86, 30, 87, 87a (ISO 7588) and DIN-style markings 11, 12, 14: common industry conventions, not re-checked here' }
    ]
  })

  /* ================= 2. CONTACTOR + OVERLOAD RELAY ================= */
  var ct = { on: false, k: 0, lt: 0, h: 0, trip: false }
  function fmtT(t) { return t < 120 ? t.toFixed(1) + ' s' : t < 7200 ? (t / 60).toFixed(1) + ' min' : 'over 2 hours' }
  function ctSvg() {
    var s = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="262" width="374" height="12" fill="#475569"/>', i, P = [125, 190, 255]
    s += '<g data-p="core" data-ex="0,-40"><rect x="84" y="60" width="212" height="16" fill="' + FE + '" stroke="' + FED + '"/><rect x="84" y="76" width="20" height="54" fill="' + FE + '" stroke="' + FED + '"/><rect x="276" y="76" width="20" height="54" fill="' + FE + '" stroke="' + FED + '"/><rect x="170" y="76" width="40" height="54" fill="' + FE + '" stroke="' + FED + '"/>' + T(108, 72, 'Fixed laminated core', { s: 10 }) + '</g>'
    s += '<g data-p="coil" data-ex="0,-12"><rect x="120" y="80" width="48" height="46" fill="' + CU + '" stroke="' + CUD + '"/><rect x="212" y="80" width="48" height="46" fill="' + CU + '" stroke="' + CUD + '"/>' + winding(122, 82, 44, 42, 8, CUD) + winding(214, 82, 44, 42, 8, CUD) + T(129, 107, 'Coil', { b: 1, f: '#fff' }) + '</g>'
    s += '<g data-p="shade" data-ex="52,-24"><rect x="172" y="120" width="9" height="10" fill="#f1c27d" stroke="' + CUD + '"/><rect x="199" y="120" width="9" height="10" fill="#f1c27d" stroke="' + CUD + '"/><path d="M208 125 L300 103" stroke="' + INK + '" stroke-width="1" fill="none"/>' + T(302, 106, 'Shading ring', { s: 11, b: 1 }) + '<path id="ct-brk" d="M170 118 l12 16 M208 118 l-12 16" stroke="' + RD + '" stroke-width="3" fill="none" opacity="0"/></g>'
    s += '<g data-p="armature" data-ex="0,-22"><g id="ct-a"><rect x="40" y="140" width="300" height="16" fill="' + FED + '" stroke="#475569"/><rect x="41" y="156" width="10" height="54" fill="' + DK + '"/><rect x="329" y="156" width="10" height="54" fill="' + DK + '"/><rect x="40" y="210" width="372" height="14" fill="' + DK + '"/>' + T(100, 152, 'Moving core (armature)', { s: 10, f: '#fff' }) + T(52, 221, 'Contact carrier', { s: 10, f: '#fff' }) + '</g></g>'
    s += '<g data-p="poles" data-ex="0,12">'
    for (i = 0; i < 3; i++) s += '<rect x="' + (P[i] - 24) + '" y="164" width="12" height="26" fill="' + CU + '" stroke="' + CUD + '"/><rect x="' + (P[i] + 12) + '" y="164" width="12" height="26" fill="' + CU + '" stroke="' + CUD + '"/>' + T(P[i], 243, 'L' + (i + 1) + '-T' + (i + 1), { s: 10, a: 'middle', b: 1 })
    s += '<g id="ct-b">'; for (i = 0; i < 3; i++) s += '<rect x="' + (P[i] - 26) + '" y="204" width="52" height="6" fill="' + CU + '" stroke="' + CUD + '"/><rect x="' + (P[i] - 24) + '" y="200" width="12" height="4" fill="#f1c27d"/><rect x="' + (P[i] + 12) + '" y="200" width="12" height="4" fill="#f1c27d"/>'; s += '</g><g id="ct-arc"></g></g>'
    s += '<g data-p="arcchute" data-ex="-14,10">'; [[146, 152, 158], [211, 217, 223], [84, 90, 96], [288, 294, 300]].forEach(function (g) { g.forEach(function (x) { s += '<path d="M' + x + ' 170 V214" stroke="' + FED + '" stroke-width="2.2"/>' }) }); s += T(304, 182, 'Arc', { s: 10, b: 1 }) + T(304, 193, 'chute', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="spring" data-ex="0,18"><polyline id="ct-sp" points="' + zig(157.5, 224, 157.5, 262, 7, 6) + '" fill="none" stroke="#475569" stroke-width="2.4"/>' + T(168, 258, 'Return spring', { s: 10 }) + '</g>'
    s += '<g data-p="aux" data-ex="36,-14"><rect x="404" y="160" width="102" height="94" rx="4" fill="#f1f5f9" stroke="#94a3b8"/><g id="ct-x"><rect x="412" y="170" width="8" height="78" fill="' + DK + '"/><rect x="420" y="176" width="76" height="6" fill="' + CU + '"/><rect x="420" y="238" width="76" height="6" fill="' + CU + '"/></g>' +
      '<rect x="432" y="182" width="12" height="14" fill="' + CU + '"/><rect x="474" y="182" width="12" height="14" fill="' + CU + '"/><rect x="432" y="214" width="12" height="14" fill="' + CU + '"/><rect x="474" y="214" width="12" height="14" fill="' + CU + '"/>' + T(428, 172, 'NC 21-22', { s: 10, b: 1 }) + T(430, 209, 'NO 13-14', { s: 10, b: 1 }) + T(412, 266, 'Auxiliary contacts', { s: 11, b: 1 }) + '</g>'
    s += '<g data-p="overload" data-ex="0,4"><rect x="30" y="282" width="378" height="106" rx="6" fill="#eef2f7" stroke="#94a3b8" stroke-dasharray="5 4"/>'
    for (i = 0; i < 3; i++) s += '<g id="ct-bi' + i + '" transform="rotate(0 ' + P[i] + ' 370)"><rect x="' + (P[i] - 5) + '" y="312" width="4" height="58" fill="' + CU + '"/><rect x="' + (P[i] - 1) + '" y="312" width="4" height="58" fill="' + FE + '"/><polyline points="' + zig(P[i], 318, P[i], 364, 10, 10) + '" fill="none" stroke="#ea580c" stroke-width="2.4"/></g><rect x="' + (P[i] - 9) + '" y="368" width="18" height="8" fill="' + DK + '"/>'
    s += '<g id="ct-tb" transform="translate(0 0)"><rect x="100" y="304" width="218" height="6" fill="' + DK + '"/></g><rect x="312" y="316" width="12" height="7" fill="' + CU + '"/><g id="ct-nc" transform="rotate(0 329 352)"><rect x="326" y="306" width="6" height="46" fill="#cbd5e1" stroke="#64748b"/><rect x="324" y="316" width="3" height="7" fill="#f1c27d"/></g>' +
      '<rect x="360" y="298" width="40" height="22" rx="4" fill="' + RD + '"/>' + T(380, 313, 'RESET', { a: 'middle', s: 10, f: '#fff', b: 1 }) + '<rect x="358" y="332" width="44" height="40" rx="6" fill="#fff" stroke="#94a3b8"/><text id="ct-cls" x="380" y="357" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">CLASS 10</text>' + T(60, 296, 'Thermal overload: heater + bimetal strip (one per phase)', { s: 11, b: 1 }) + T(40, 383, '95-96 NC contact opens the control circuit', { s: 11 }) + '</g>'
    s += '<g data-p="ctrl" data-ex="0,0"><rect x="428" y="268" width="204" height="128" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(436, 284, '3-wire start-stop control', { s: 11, b: 1 }) +
      '<path d="M446 292 V380 M620 292 V380 M446 312 H452 M486 312 H502 M540 312 H552 M578 312 H590 M614 312 H620 M494 312 V356 H508 M538 356 H546 V312" stroke="' + INK + '" stroke-width="1.8" fill="none"/><g id="ct-d1"></g><g id="ct-d2"></g>' +
      '<rect x="452" y="302" width="34" height="20" fill="#fee2e2" stroke="' + RD + '"/>' + T(469, 316, 'STOP', { a: 'middle', s: 10, b: 1 }) + '<rect x="502" y="302" width="38" height="20" fill="#dcfce7" stroke="' + GRN + '"/>' + T(521, 316, 'START', { a: 'middle', s: 10, b: 1 }) + '<rect x="552" y="302" width="26" height="20" fill="#fef3c7" stroke="' + AMB + '"/>' + T(565, 316, 'OL', { a: 'middle', s: 10, b: 1 }) + '<circle cx="602" cy="312" r="12" fill="#e0e7ff" stroke="' + BL + '"/>' + T(602, 316, 'M', { a: 'middle', s: 11, b: 1 }) +
      '<rect id="ct-mc" x="508" y="347" width="30" height="18" fill="#e2e8f0" stroke="' + INK + '"/>' + T(523, 360, 'M', { a: 'middle', s: 10, b: 1 }) + T(446, 388, 'L1', { a: 'middle', s: 10 }) + T(620, 388, 'L2', { a: 'middle', s: 10 }) + T(524, 342, 'seal-in', { a: 'middle', s: 10 })+ '</g>'
    s += T(350, 36, 'Contactor + overload relay', { b: 1, s: 14 }) + '<text id="ct-st" x="350" y="54" font-size="12" fill="' + BL + '">De-energized</text></svg>'
    return s
  }
  PARTS.add({
    id: 'contactor-overload', group: G, name: 'Magnetic contactor and thermal overload relay (motor starter)',
    tag: 'A big relay that switches motor current, plus a heat-sensing overload that opens the control circuit if the motor draws too much for too long.',
    keywords: 'contactor motor starter overload relay trip class 10 20 shading coil start stop seal-in 3-wire arc chute auxiliary contact coil voltage NEMA IEC',
    svg: ctSvg(),
    parts: [
      { id: 'coil', name: 'Coil (operating coil)', what: 'A winding on the center leg of the fixed core, rated for one specific voltage, for example 24, 120, 208, 240 or 480 volts AC (or DC on DC-operated contactors).', does: 'Draws a high inrush current while the armature is open and the magnetic circuit has a large air gap. Once the armature closes, inductance rises and the current drops to a small sealed value, often about a tenth of the inrush.', look: 'The coil rating is printed on the coil itself. Matching the coil to the control voltage is non-negotiable. The wrong voltage either never pulls in or burns up.', calc: 'Inrush current ≈ 6 to 10 × sealed current' },
      { id: 'core', name: 'Fixed core (laminated E-shaped steel)', what: 'A stack of thin insulated steel sheets, shaped like the letter E, with the coil on the center leg.', does: 'Carries the magnetic flux. Laminations cut eddy currents that would otherwise heat a solid iron block on AC.', look: 'Pole faces are ground flat. Rust, dirt, or a coat of paint on the faces causes a hum and a weak hold.' },
      { id: 'shade', name: 'Shading coil (shading ring)', what: 'A single copper loop sunk into the pole face, enclosing part of it.', does: 'AC flux falls to zero 120 times a second. Without help, the armature would release and rattle that often. The ring carries an induced current that keeps a second, delayed flux alive when the main flux crosses zero, so there is always some holding force.', look: 'A broken or missing ring gives a loud buzz or chatter and rapid wear on the pole faces. DC coils do not need one.' },
      { id: 'armature', name: 'Armature and contact carrier', what: 'The moving half of the magnet, joined to a plastic carrier bar that holds the movable contacts.', does: 'Pulled in by the magnet, it pushes the main and auxiliary contacts together all at once. When the coil de-energizes the spring pushes it back.', look: 'A contactor that is stuck in the middle may be a damaged carrier or a stuck armature. Never block it closed by hand when it is live.' },
      { id: 'spring', name: 'Return (reaction) spring', what: 'A coil spring that pushes the carrier open.', does: 'Sets drop-out. It also provides the contact opening force. Weak spring or dirty guides means contacts open slowly and arc longer.', look: 'If a contactor will not drop out with the coil off, suspect welded contacts first, then a sticky carrier.' },
      { id: 'poles', name: 'Main power poles (silver contacts)', what: 'Three bridges, one for each phase, each making two breaks in series with two fixed contacts.', does: 'Carry the motor current. A double-break bridge halves the voltage across each gap, so arcs are easier to extinguish. Silver alloy tips conduct well and resist welding.', look: 'Pitted, blackened or blue (overheated) tips, or tips worn to a thin sliver, mean it is time to replace the contact kit. Never file silver contacts.' , calc: 'Heat per pole = I² × contact resistance' },
      { id: 'arcchute', name: 'Arc chutes', what: 'Stacks of steel splitter plates, with arc-resistant walls, around each pole.', does: 'When contacts open under load an arc forms. The magnetic plates draw the arc in and split it into many short arcs in series, which cools it and raises the arc voltage so it can no longer hold on.', look: 'Missing or cracked arc chutes are an immediate reason to take the contactor out of service.' },
      { id: 'aux', name: 'Auxiliary contacts', what: 'Small, low-current NO and NC contacts, built in or snapped on the side, operated by the carrier.', does: 'Used for seal-in (holding) circuits, indicator lights, interlocks and signals to a PLC. They are not rated for motor current.', look: 'Numbered 13-14 for NO and 21-22 for NC. The first digit is the position, the second is the function.' },
      { id: 'overload', name: 'Thermal overload relay (heater and bimetal)', what: 'A heater element in series with each motor phase heats a strip of two metals bonded together. A current-set dial adjusts the trip point; a class marking (10, 20, 30) tells how fast it trips.', does: 'Overload current heats the bimetal. The two metals expand differently, so it bends and pushes a trip bar. The trip bar opens a normally closed contact (95-96) in the control circuit. The coil drops, the contactor opens, the motor stops. A manual or auto reset can only be used after it cools.', look: 'Check the amp dial against the motor nameplate FLA. Class 10 trips quickly (for fast-heating motors); class 20 gives a typical motor time to accelerate; class 30 suits slow-starting, high-inertia loads.', calc: 'Class 10 trips within 10 s, class 20 within 20 s, class 30 within 30 s at 600% of the setting' },
      { id: 'ctrl', name: '3-wire start-stop control circuit', what: 'A normally closed STOP button, a normally open START button, the contactor auxiliary NO contact wired across START, and the overload 95-96 contact all in series with the coil.', does: 'Press START: the coil energizes, the aux contact closes and "seals in" (holds) the coil, so you can release the button. Pressing STOP, an overload trip, or a loss of power breaks the rung. When power returns the motor does not restart by itself, which is a safety feature (low-voltage release).', look: 'Two wires to START (3-wire = START, STOP and the seal-in). A 2-wire control (a maintained switch) would restart automatically after a power loss.' }
    ],
    controls: [
      { id: 'coil', label: 'Coil voltage rating (AC)', type: 'select', val: 120, opts: [[24, '24 V AC'], [120, '120 V AC'], [240, '240 V AC'], [480, '480 V AC']] },
      { id: 'sup', label: 'Control voltage applied', type: 'select', val: 120, opts: [[24, '24 V'], [120, '120 V'], [208, '208 V'], [240, '240 V'], [480, '480 V']] },
      { id: 'load', label: 'Motor current (% of overload setting)', min: 50, max: 800, step: 5, val: 100, unit: '%' },
      { id: 'cls', label: 'Overload trip class', type: 'select', val: 20, opts: [[10, 'Class 10 (fast)'], [20, 'Class 20 (standard)'], [30, 'Class 30 (slow)']] },
      { id: 'wear', label: 'Main contact wear', min: 0, max: 100, step: 1, val: 5, unit: '%' },
      { id: 'shade', label: 'Shading coil', type: 'select', val: 0, opts: [[0, 'Intact'], [1, 'Broken (cracked)']] }
    ],
    calc: function (v) {
      var r = v.sup / v.coil, mism = r < 0.85 || r > 1.1
      if (r >= 0.85) ct.on = true; else if (r <= 0.5) ct.on = false
      var open = !ct.on || (r < 0.85), Zo = v.coil * v.coil / 70, Zs = v.coil * v.coil / 8
      var I = ct.on && r >= 0.85 ? Math.min(v.sup / Zs * (r > 1.1 ? r : 1), v.sup / Zo) : v.sup / Zo, heat = Math.pow(I / (8 / v.coil), 2)
      var FLA = 20, m = v.load / 100, Im = FLA * m, tr = m <= 1.1 ? Infinity : v.cls * 34.9 / (m * m - 1.1)
      var Rc = 0.001 * (1 + 9 * v.wear / 100), dV = Im * Rc, Ph = 3 * Im * Im * Rc
      var rows = [['Coil rated / applied', v.coil + ' / ' + v.sup + ' V (' + Math.round(r * 100) + '%)', '', mism ? 'bad' : 'good'],
        ['Contactor', ct.on && r >= 0.85 ? 'Pulled in and sealed' : (r >= 0.5 && ct.on ? 'Marginal: buzzing, may not seat' : r >= 0.5 ? 'Will not seal: chatter' : 'Released'), '', mism && r > 0.5 && r < 0.85 ? 'bad' : ct.on ? 'good' : ''],
        ['Coil current now', I, 'A', heat > 4 ? 'bad' : ''], ['Coil heating vs normal', heat.toFixed(1) + ' ×', '', heat > 4 ? 'bad' : heat > 1.5 ? 'warn' : 'good'],
        ['Motor current (FLA 20 A)', Im, 'A', m > 1.1 ? 'warn' : ''], ['Overload trip time (cold)', tr === Infinity ? 'No trip below about 105%' : fmtT(tr), '', tr < 60 ? 'bad' : tr === Infinity ? 'good' : 'warn'],
        ['Voltage drop across one pole', dV, 'V', dV > 0.15 ? 'warn' : 'good'], ['Heat in all 3 poles', Ph, 'W', Ph > 8 ? 'bad' : Ph > 3 ? 'warn' : 'good'],
        ['Buzz and chatter', v.shade ? 'Loud 120 Hz buzz' : (ct.on && r >= 0.85 ? 'Quiet hum' : 'n/a'), '', v.shade ? 'bad' : '']]
      var notes = ['Overload curve is an I² t model (cold start), tuned so class 10, 20, 30 trip in 10, 20 and 30 seconds at 600%. Hot motors trip sooner.']
      if (r > 1.1) notes.push('Over-voltage on the coil: more current, more heat, shorter life. Use the coil rated for your control voltage.')
      else if (r < 0.85 && r > 0.5) notes.push('Below the 85% pick-up voltage, the armature may not seat. The coil then stays at inrush and burns out in minutes.')
      if (v.shade) notes.push('A broken shading ring makes the armature release a little at every zero crossing: loud buzz, vibration, pole face wear and early coil failure.')
      if (v.wear > 60) notes.push('Worn contacts run hot and drop voltage. A 3-phase motor then sees unequal voltages and extra heating.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - ct.lt)); if (t < ct.lt) dt = 0; ct.lt = t
      var r = v.sup / v.coil, m = v.load / 100, seal = ct.on && r >= 0.85
      /* overload heat model (time compressed) */
      var tr = m <= 1.1 ? 1e9 : v.cls * 34.9 / (m * m - 1.1), sp = 6
      if (m > 1.1) ct.h += dt * sp / tr; else ct.h -= dt * 0.04
      if (!ct.on || ct.trip) ct.h -= dt * 0.03
      ct.h = clamp(ct.h, 0, 1.05); if (ct.h >= 1) ct.trip = true; if (ct.trip && ct.h < 0.35) ct.trip = false
      var run = ct.on && !ct.trip && r >= 0.5
      var tgt = (run && seal) ? 1 : 0
      if (run && !seal) tgt = 0.35 + 0.3 * Math.sin(t * 40)
      if (v.shade && tgt === 1) tgt = 1 - 0.08 * Math.abs(Math.sin(t * 38))
      ct.k += (tgt - ct.k) * Math.min(1, dt * 22 + (dt ? 0 : 1))
      var dy = (-10 * ct.k).toFixed(2), tf = 'translate(0 ' + dy + ')'
      set(svg, 'ct-a', 'transform', tf); set(svg, 'ct-b', 'transform', tf); set(svg, 'ct-x', 'transform', tf)
      set(svg, 'ct-sp', 'points', zig(157.5, 224 - 10 * ct.k, 157.5, 262, 7, 6)); set(svg, 'ct-brk', 'opacity', v.shade ? 1 : 0)
      var ang = ct.h * 14, tx = 58 * Math.sin(ang * Math.PI / 180)
      for (var i = 0; i < 3; i++) set(svg, 'ct-bi' + i, 'transform', 'rotate(' + ang.toFixed(2) + ' ' + [125, 190, 255][i] + ' 370)')
      set(svg, 'ct-tb', 'transform', 'translate(' + tx.toFixed(2) + ' 0)')
      set(svg, 'ct-nc', 'transform', 'rotate(' + (Math.max(0, tx - 9) / 46 * 57.3).toFixed(2) + ' 329 352)')
      var c = q(svg, 'ct-cls'); if (c) c.textContent = 'CLASS ' + v.cls
      set(svg, 'ct-mc', 'fill', run && seal ? '#bbf7d0' : '#e2e8f0')
      var st = q(svg, 'ct-st'); if (st) { st.textContent = ct.trip ? 'OVERLOAD TRIPPED: contactor dropped' : run && seal ? 'Energized: poles closed' + (m > 1.1 ? ', bimetal heating' : '') : r >= 0.5 && r < 0.85 ? 'Under-voltage: chattering' : 'De-energized'; st.setAttribute('fill', ct.trip ? RD : BL) }
      var live = run && seal && !ct.trip
      dots(svg, 'ct-d1', [[446, 300], [446, 312], [590, 312], [620, 312], [620, 372]], t, live, BL, 70)
      dots(svg, 'ct-d2', [[494, 312], [494, 356], [546, 356], [546, 312]], t, live, BL, 70)
      var arc = q(svg, 'ct-arc'); if (arc) arc.innerHTML = (!ct.trip && !live && ct.k > 0.02 && ct.k < .98 || v.wear > 85 && live) ? '<path d="M113 190 l-4 8 l6 -3 l-3 9 M149 190 l4 8 l-6 -3 l3 9" stroke="' + AMB + '" stroke-width="2.4" fill="none"/>' : ''
    },
    formulas: [
      { name: 'Coil inrush versus sealed current', eq: 'I inrush ≈ 6 to 10 × I sealed   (VA inrush ÷ V)', vars: 'Typical for AC contactors; read the coil data from the manufacturer', why: 'With the armature open there is a big air gap, so the coil has low inductance and low impedance. As the armature closes the gap disappears, inductance soars, and current falls to a small value. This is why a coil that cannot seat the armature gets hot very quickly.', ex: 'Coil VA 70 inrush, 8 sealed at 120 V: inrush 0.58 A, sealed 0.067 A. A stuck-open armature draws the 0.58 A all the time, about 75 times the heat.' },
      { name: 'Overload trip time (thermal)', eq: 't ≈ K ÷ (M² - 1.1)   M = motor amps ÷ dial setting', vars: 'K = trip class seconds × 34.9 (so class 20 trips in 20 s at 6 times)', why: 'Heat in the bimetal goes with the square of the current, and the strip loses heat to its surroundings. So double the current makes about four times the heating rate. A class number is defined at 600% so the curves can be compared.', ex: 'Class 20 at 300%: t = 20 × 34.9 ÷ (9 - 1.1) = 88 s.' },
      { name: 'Overload relay setting (motor FLA)', eq: 'Dial ≈ 115% to 125% of nameplate FLA, by NEC 430.32', vars: '125% for service factor 1.15 or more or temperature rise 40 °C or less; 115% for other motors', why: 'The NEC sets a maximum for the overload trip setting based on the nameplate full-load current (not the table value), so normal motor operation does not nuisance trip but a stalled or overloaded motor is caught. The setting is also what the relay is adjusted to; check the code and the motor nameplate for your case.', ex: 'Nameplate 20 A with service factor 1.15: maximum setting is 20 × 1.25 = 25 A.' },
      { name: 'Contact heating', eq: 'P = I² × R contact   Voltage drop = I × R contact', vars: 'R contact for new silver contacts is typically around one milliohm per pole', why: 'Worn contacts have higher resistance, so they make more heat at the same current. This can run away: more heat, more oxidation, more resistance.', ex: '20 A through 10 milliohms: 4 watts per pole and a 0.2 V drop.' },
      { name: 'Minimum voltage', eq: 'Pick-up ≥ 85% of rated coil voltage (NEMA); drop-out lower', vars: 'Under-voltage lowers the pull force', why: 'The pull of a magnet goes about with the square of voltage, so 70% voltage gives about half the pull. Starting a large motor can pull supply voltage down enough to make nearby contactors drop out.', ex: 'A 120 V coil should pick up at 102 V or higher.' }
    ],
    variations: [
      { name: 'NEMA versus IEC', text: 'NEMA contactors and starters come in sizes 00 through 9 and are built to be rebuilt; IEC contactors are rated in amps and utilization categories (AC-3 motor starting, AC-4 plugging and inching) and are usually replaced as a unit.' },
      { name: 'Motor starter versus contactor', text: 'A contactor only switches. A motor starter is a contactor plus an overload relay (and often a disconnect or breaker with short-circuit protection). Short-circuit and ground-fault protection are still needed ahead of it; the overload relay does not protect against short circuits.' },
      { name: 'Thermal bimetal, melting alloy and electronic overload', text: 'Bimetal relays are simple and ambient compensated. Melting-alloy (solder pot) types trip on a solder joint that softens. Electronic overloads use CTs and electronics, with selectable class and phase-loss protection.', set: { cls: 10 } },
      { name: 'Manual versus automatic reset', text: 'A manual-reset overload requires someone to press reset, which is the safer choice where unexpected restart could hurt someone. An automatic reset restarts the motor once cool, so use it only with a 3-wire control circuit that will not restart on its own.' },
      { name: 'Lighting and capacitor contactors', text: 'Lighting contactors have a mechanically held or electrically held design for large lighting loads. Capacitor-switching contactors use pre-insertion resistors to limit the huge inrush when a capacitor bank is energized.' },
      { name: 'Coil voltage mismatch', text: 'Try 120 V applied to a 240 V coil: the armature does not seat, the coil stays at inrush and chatters. Put 240 V on a 120 V coil and it burns up. This is the most common reason a new contactor fails right away.', set: { sup: 240, coil: 120 } },
      { name: 'Worn contacts', text: 'Set contact wear to 90%. Contacts run hot, show voltage drop, and arc visibly on opening.', set: { wear: 90 } },
      { name: 'Broken shading coil', text: 'Turn the shading coil to Broken to see the buzz indicator. The contactor still works, but the noise and chatter quickly beat up the pole faces.', set: { shade: 1 } }
    ],
    field: [
      'Always match the coil to the control voltage on the nameplate of the coil, not the line voltage. A 480 V motor is often started with a 120 V coil fed from a control transformer.',
      'Buzzing: check pole faces for rust, grease or a broken shading ring; check the coil voltage at the coil terminals during pull-in. Voltage sag during motor start is a common cause.',
      'With power off and locked out, press the carrier by hand to check it moves freely and that all three poles close together. Look at the contacts for pitting and shiny metal; silver tips that are worn to the carrier base are done.',
      'Measure voltage drop across each pole under load; the three readings should be about equal and in millivolts. A hot pole is a bad contact or a loose lug, so check with an infrared thermometer or camera when the load is running.',
      'An overload that keeps tripping: measure real motor amps first. If the motor is truly overloaded, find out why (bearing, belt, voltage, single-phasing). Do not turn up the dial past what the nameplate and the NEC allow.',
      'Single-phasing: if one pole fails to close or a fuse blows, the motor sees two phases and draws high current. A good overload relay trips; this is a leading cause of burned motors.',
      'Aux contact numbering: 13-14 is NO, 21-22 is NC. Overload trip contact is 95-96 (NC) and 97-98 (NO).',
      'Before replacing contacts or an overload: lock out and tag out, verify dead with a meter, and check against the manufacturer instructions for the correct kit.'
    ],
    tour: [
      { title: 'What a motor starter is', focus: ['poles', 'coil', 'overload'], text: 'A motor starter is made of two things. A magnetic contactor is a big relay that connects the motor to the line with heavy duty contacts, and an overload relay watches the motor current and shuts it off if the motor is being cooked. Together they start, stop and protect a motor.', zoom: false },
      { title: 'The coil and the core', focus: ['coil', 'core'], explode: 60, text: 'The coil sits on the center leg of a laminated steel core. A small control voltage, often 120 volts, makes it a magnet. The laminations are thin insulated sheets, which keeps eddy current losses low on alternating current.' },
      { title: 'The shading coil', focus: ['shade', 'core'], explode: 60, text: 'On AC the magnetic pull falls to zero twice every cycle, so the armature would try to let go one hundred and twenty times a second. A single turn copper ring on the pole face carries an induced current that keeps some flux alive, so the armature stays pulled in. If the ring cracks, you get a loud buzz.' },
      { title: 'The armature and the carrier', focus: ['armature', 'spring', 'coil'], explode: 50, text: 'The armature is pulled to the core and drives a plastic carrier. Inrush current is large until the gap closes, and then it drops to a small holding current. If the armature cannot close because of low voltage or dirt, the coil stays at inrush and quickly overheats.' },
      { title: 'Main poles and arc chutes', focus: ['poles', 'arcchute'], explode: 60, text: 'The carrier closes three silver contact bridges at once, one per phase. When the contacts open under load an arc forms, and the arc chutes stretch and split it into small arcs until it dies. Worn contacts get hot and drop voltage.' },
      { title: 'Auxiliary contacts and the 3-wire circuit', focus: ['aux', 'ctrl'], explode: 40, text: 'A small auxiliary contact closes with the poles. Wired across the START button, it seals in the coil. The circuit is: line, the normally closed STOP button, the START button with the aux contact in parallel, the overload contact, the coil, and back to the other side of the line. Press START and let go, and the motor keeps running.' },
      { title: 'The thermal overload relay', focus: ['overload'], explode: 40, text: 'Each motor phase passes through a heater on a bimetal strip. Too much current heats the strip, it bends, and a trip bar opens the normally closed contact in the control circuit. The class number says how long it takes: class 10 is fast, class 20 is the standard, class 30 is slow.' },
      { title: 'How it fails and how to tell', focus: ['coil', 'poles', 'shade', 'overload'], explode: 0, text: 'A wrong coil voltage never seals in or burns out. A broken shading ring buzzes. Worn contacts run hot and show a voltage drop. A tripped overload means look for the cause, not the reset button. Measure the coil, the voltage at the coil while starting, and the current in each leg.' }
    ],
    summary: ['A contactor switches heavy current with a small control coil; a starter adds an overload relay.', 'The coil voltage must match the control voltage. Inrush is far higher than sealed current.', 'A shading ring keeps an AC magnet from chattering. A broken one buzzes.', 'The 3-wire start-stop circuit holds itself in through an auxiliary contact and drops out on stop, overload or power loss.', 'Overload class 10, 20, 30 sets how fast the relay trips at 600% of setting; it does not protect against short circuits.'],
    quiz: [
      { q: 'A 120 V AC contactor coil is fed 240 V. What is the likely outcome?', opts: ['Works normally', 'Burns out quickly', 'Pulls in more slowly', 'Does not pick up'], a: 1, why: 'The coil gets twice the voltage, so much more current and about four times the heat at least.' },
      { q: 'In a 3-wire start-stop circuit, what keeps the contactor energized after START is released?', opts: ['The STOP button', 'An auxiliary NO contact across START', 'The overload relay', 'The main poles'], a: 1, why: 'The aux contact closes with the poles and bridges START.' },
      { q: 'Which part keeps an AC contactor from chattering at the zero crossing of flux?', opts: ['Return spring', 'Arc chute', 'Shading coil', 'Auxiliary contact'], a: 2, why: 'The induced current in the shading ring creates a delayed flux that is not zero when the main flux is.' },
      { q: 'A class 20 overload sees 600% of its setting. Which is correct?', opts: ['It trips within 20 s', 'It trips instantly', 'It never trips', 'It trips in 2 hours'], a: 0, why: 'Class numbers are the maximum seconds to trip at 6 times the setting.' },
      { q: 'A 25 A overload setting is used on a motor whose nameplate says 20 A and service factor 1.15. What is the NEC maximum overload setting?', opts: ['20 A', '23 A', '25 A', '30 A'], a: 2, why: '125% of 20 A for service factor 1.15 or more is 25 A (NEC 430.32, subject to the allowed adjustments).' }
    ],
    assume: ['Coil inrush 70 VA and sealed 8 VA assumed for all voltages; these are typical for a small size 0/1 contactor.', 'Overload curve uses a simple I² t law with a small no-trip offset, tuned to the class definitions at 600%. Real curves are a band, are affected by ambient and by hot or cold starts.', 'Contact resistance 1 milliohm when new, up to 10 milliohms worn; heat is a rough estimate.', 'The overload trip in the animation runs faster than real time for display.', 'NEC 430.32 percentages summarized; read the code section and its exceptions for a real job.'],
    refs: [
      { t: 'Schneider Electric: trip class definitions for overload relays (10, 20, 30 at 600%)', u: 'https://www.se.com/us/en/faqs/FA87530/' },
      { t: 'NFPA 70 (NEC 2023) Article 430, Motors, motor circuits and controllers (430.32 overload sizing) and 430.6 for current values' },
      { t: 'NEMA ICS 2 industrial controls and systems: contactors and overload relays (pick-up 85% of rated coil voltage)' }
    ]
  })

  /* ================= 3. THERMAL-MAGNETIC CIRCUIT BREAKER ================= */
  var br = { st: 'on', h: 0, ts: 0, lt: 0, ha: 16, arm: 0, pl: 0, kind: '', kx: 204, ky: 171 }
  function brThermal(m) { return m < 1.06 ? Infinity : 174 / (m * m - 1.1) }
  function brX(m) { return 392 + 114 * (Math.log(m) / Math.LN10 + 0.301) }
  function brY(t) { return 330 - 40.67 * (Math.log(Math.max(t, 0.01)) / Math.LN10 + 2) }
  function brCurve(mag) {
    var up = [], lo = [], mid = [], i, m, t
    for (i = 0; i <= 40; i++) { m = 1.08 * Math.pow(mag / 1.08, i / 40); t = brThermal(m); var tm = Math.min(10000, t)
      mid.push(brX(m).toFixed(1) + ',' + brY(tm).toFixed(1)); up.push(brX(m).toFixed(1) + ',' + brY(Math.min(10000, t * 2)).toFixed(1)); lo.push(brX(m).toFixed(1) + ',' + brY(Math.max(0.01, Math.min(10000, t * 0.5))).toFixed(1)) }
    return { mid: mid.join(' '), band: up.join(' ') + ' ' + lo.reverse().join(' ') }
  }
  function brSvg() {
    var s = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">', i
    s += '<g data-p="case"><rect x="60" y="44" width="290" height="328" rx="14" fill="#e8edf3" stroke="' + DK + '" stroke-width="2"/><rect x="72" y="56" width="266" height="304" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>' + T(96, 60, 'OFF', { s: 10, b: 1 }) + T(228, 60, 'ON', { s: 10, b: 1 }) + '<text id="br-rt" x="150" y="344" font-size="22" font-weight="800" fill="#475569">20 A</text><text x="214" y="344" font-size="10" fill="#475569">1-pole</text></g>'
    s += '<g data-p="arcchute" data-ex="-34,-22"><rect x="94" y="206" width="66" height="50" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="3 3"/>'; for (i = 0; i < 6; i++) s += '<path d="M100 ' + (212 + i * 8) + ' H154" stroke="' + FED + '" stroke-width="3"/>'; s += T(96, 200, 'Arc chute plates', { s: 10, b: 1 }) + '<path id="br-arc" d="M124 258 l-6 -12 l10 -4 l-8 -14" stroke="' + AMB + '" stroke-width="3" fill="none" opacity="0"/></g>'
    s += '<g data-p="terminals" data-ex="0,22"><rect x="84" y="352" width="50" height="14" fill="' + CU + '" stroke="' + CUD + '"/><rect x="102" y="298" width="16" height="54" fill="' + CU + '" stroke="' + CUD + '"/><rect x="290" y="60" width="52" height="14" fill="' + CU + '" stroke="' + CUD + '"/><circle cx="316" cy="67" r="4" fill="' + FED + '"/>' + T(92, 349, 'LINE (bus stab)', { s: 10, b: 1 }) + T(256, 52, 'LOAD (lug)', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="contacts" data-ex="0,36"><rect x="112" y="291" width="30" height="7" fill="#f1c27d" stroke="' + CUD + '"/><g id="br-arm" transform="rotate(0 300 292)"><rect x="112" y="284" width="196" height="8" fill="' + CU + '" stroke="' + CUD + '"/><rect x="112" y="291" width="28" height="4" fill="#f1c27d"/></g><circle cx="300" cy="292" r="5" fill="' + DK + '"/><path d="M300 292 C 330 286, 318 262, 272 250" stroke="' + CUD + '" stroke-width="3" fill="none" stroke-dasharray="2 2"/>' + T(176, 316, 'Moving arm + silver contacts', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="bimetal" data-ex="46,12"><path id="br-bi1" d="M268 250 V170" stroke="' + CU + '" stroke-width="4" fill="none"/><path id="br-bi2" d="M272 250 V170" stroke="' + FED + '" stroke-width="4" fill="none"/><rect x="262" y="246" width="18" height="10" fill="' + DK + '"/>' + T(282, 215, 'Bimetal', { s: 10, b: 1 }) + T(282, 227, 'strip', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="magnetic" data-ex="38,-14"><rect x="274" y="110" width="60" height="30" rx="3" fill="' + CU + '" stroke="' + CUD + '"/>' + winding(276, 112, 56, 26, 6, CUD) + '<g id="br-pl"><rect x="262" y="122" width="62" height="10" fill="' + FED + '" stroke="#475569"/></g>' + T(266, 104, 'Trip coil + plunger', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="latch" data-ex="-26,0"><g id="br-bar" transform="rotate(0 253 200)"><rect x="250" y="110" width="6" height="90" fill="#64748b"/><rect x="236" y="163" width="16" height="10" fill="#64748b"/></g><circle cx="253" cy="200" r="4" fill="' + DK + '"/><polyline id="br-lk" points="170,96 204,171 200,292" fill="none" stroke="' + DK + '" stroke-width="5" stroke-linejoin="round"/><line id="br-lk2" x1="204" y1="171" x2="238" y2="171" stroke="#475569" stroke-width="3"/><circle id="br-kn" cx="204" cy="171" r="5" fill="' + AMB + '" stroke="' + DK + '"/>' + T(174, 138, 'Toggle linkage', { s: 10, b: 1 }) + T(224, 208, 'Trip bar and latch', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="handle" data-ex="-14,-26"><g id="br-h" transform="rotate(16 170 96)"><rect x="158" y="26" width="24" height="70" rx="6" fill="' + DK + '" stroke="#0f172a"/><rect x="161" y="30" width="18" height="14" rx="3" fill="#475569"/></g><circle cx="170" cy="96" r="6" fill="#94a3b8" stroke="' + DK + '"/><text id="br-hs" x="122" y="82" font-size="11" font-weight="700" fill="' + GRN + '">ON</text></g>'
    s += '<g data-p="curve" data-ex="0,0"><rect x="360" y="46" width="272" height="326" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(496, 66, 'Trip curve (log-log)', { a: 'middle', b: 1 }) +
      '<rect x="392" y="86" width="228" height="244" fill="#f8fafc" stroke="#94a3b8"/>'; [0.01, 0.1, 1, 10, 100, 1000, 10000].forEach(function (tv) { var y = brY(tv); s += '<path d="M392 ' + y.toFixed(1) + ' H620" stroke="#e2e8f0"/>' }); [[0.01, '0.01 s'], [1, '1 s'], [100, '100 s'], [10000, '3 h']].forEach(function (a) { s += T(388, (brY(a[0]) + 4).toFixed(1), a[1], { a: 'end', s: 10 }) }); [[0.5, '0.5×'], [1, '1×'], [10, '10×'], [50, '50×']].forEach(function (a) { var x = brX(a[0]); s += '<path d="M' + x.toFixed(1) + ' 86 V330" stroke="#e2e8f0"/>' + T(x.toFixed(1), 344, a[1], { a: 'middle', s: 10 }) })
    s += T(506, 362, 'Current, multiple of breaker rating', { a: 'middle', s: 10 }) + '<polygon id="br-band" points="0,0" fill="#fde68a" opacity=".6"/><polyline id="br-th" points="0,0" fill="none" stroke="' + RD + '" stroke-width="2.5"/><rect id="br-im" x="500" y="86" width="120" height="244" fill="' + RD + '" opacity=".10"/><path id="br-iv" d="M500 86 V330" stroke="' + RD + '" stroke-width="2.5"/>' + T(586, 300, 'Instant', { s: 10, b: 1, f: RD, a: 'middle' }) + T(586, 311, '(magnetic)', { s: 10, b: 1, f: RD, a: 'middle' }) + T(398, 100, 'Overload', { s: 10, b: 1, f: RD }) + T(398, 111, '(thermal delay)', { s: 10, b: 1, f: RD }) +
      '<path id="br-mx" d="M0 86 V330" stroke="' + BL + '" stroke-dasharray="4 3"/><circle id="br-mk" cx="426" cy="330" r="6" fill="' + BL + '" stroke="#fff" stroke-width="2"/></g>'
    s += T(60, 30, 'Cutaway: thermal-magnetic breaker', { b: 1, s: 14 }) + '<text id="br-st" x="360" y="30" font-size="12" fill="' + BL + '"></text><g id="br-dots"></g></svg>'
    return s
  }
  PARTS.add({
    id: 'circuit-breaker', group: G, name: 'Thermal-magnetic circuit breaker',
    tag: 'Opens on its own when current is too high: slowly for a mild overload, instantly for a short circuit, and it can be reset.',
    keywords: 'breaker bimetal magnetic trip instantaneous long time AIC interrupting rating trip-free tripped handle arc chute 15 amp 20 amp trip curve',
    svg: brSvg(),
    parts: [
      { id: 'case', name: 'Molded case', what: 'A tough insulating housing, made in two halves, with the ampere rating, voltage rating, interrupting rating and listing on the label.', does: 'Holds everything in position, insulates the live parts and vents the gas from interrupting a fault. The case also holds the interrupting rating label.', look: 'Read the rating label: amps, volts (120/240, 277/480), AIC or interrupting rating in amps, the listing mark and the catalog number. Heavily discolored or cracked cases mean heat damage.' },
      { id: 'handle', name: 'Handle (toggle)', what: 'The lever on the front of the breaker. It has three positions: ON, OFF and a tripped position between them.', does: 'Manual switching and visual status. It is trip-free: even if someone holds the handle in the ON position the breaker will still open on overload or short circuit.', look: 'A breaker handle sitting midway between ON and OFF means it tripped. To reset, push the handle fully to OFF first (to re-latch the mechanism), then to ON.' },
      { id: 'latch', name: 'Toggle linkage, latch and trip bar', what: 'A spring-loaded toggle mechanism held over center by a small latch. Both the thermal and magnetic elements act on a trip bar.', does: 'Either element pushes the trip bar, which unlatches the toggle. The operating spring then throws the contacts open fast, independently of how fast the handle moves, so the contacts open quickly enough to limit arcing.', look: 'You cannot see it, but a weak or sticky latch is what makes a breaker fail to trip or trip too easily. This is why old, heavily used breakers are replaced.' },
      { id: 'contacts', name: 'Contacts (moving arm and fixed contact)', what: 'A silver alloy contact on the moving arm and a mating one on the line side stab.', does: 'Carry the load current when closed and make and break the circuit. A spring supplies contact pressure.', look: 'A breaker that is warm or discolored at the lug often has high contact or lug resistance. Contact heating is a leading cause of nuisance trips with loaded breakers.' },
      { id: 'arcchute', name: 'Arc chute (arc splitter)', what: 'A stack of steel plates inside a fiber or ceramic enclosure next to the contacts.', does: 'When contacts open under current an arc forms. The magnetic plates pull the arc in and split it into many series arcs, each with a voltage drop, until the combined voltage is too high for the circuit to sustain it. This is how a breaker interrupts a fault current of thousands of amps.', look: 'Gas vents and arc chute condition are not visible, but a burnt smell or scorching around the case is a sign it has interrupted a big fault.' },
      { id: 'bimetal', name: 'Bimetal strip (thermal element)', what: 'Two metals with different expansion rates bonded together, carrying the load current (or heated by it).', does: 'Heat from I² R makes one side expand more, so the strip bends. Bend enough, and it pushes the trip bar. Heat takes time to build, so the strip gives an inverse time characteristic: small overloads take minutes, big overloads take seconds. It also compensates for ambient temperature, to a point.', look: 'Thermal trips are slow and depend on temperature. Breakers in hot panels or fully loaded breakers next to each other trip sooner than the curve suggests.', calc: 'Heating rate goes with I² (current squared)' },
      { id: 'magnetic', name: 'Magnetic trip coil and plunger', what: 'A coil carrying the load current with an iron plunger inside it, held back by a spring.', does: 'At very high currents (short circuits) the field is strong enough to slam the plunger and strike the trip bar within about a half cycle. No heat delay at all. The pickup point (5 to 10 times rating on many branch breakers) is the "instantaneous" setting.', look: 'Pickup is built in on most small breakers; larger molded case breakers may have an adjustable instantaneous dial.' },
      { id: 'terminals', name: 'Terminals (line stab and load lug)', what: 'The line side connects by a bus stab or clip; the load side is a screw lug for the branch circuit conductor.', does: 'Carries current in and out. Lug torque matters. A loose lug makes heat, and a heat-damaged lug makes more heat.', look: 'Check lug torque with a torque screwdriver to the value on the breaker. Discolored insulation on the conductor or a melted breaker case is a warning.' },
      { id: 'curve', name: 'Trip curve (time-current chart)', what: 'A log-log graph of trip time against current as a multiple of the breaker rating.', does: 'The sloping part is the thermal region: more current, shorter delay. The vertical part is the magnetic region: above the pickup the time falls to a fraction of a second. The shaded band shows that real breakers trip somewhere in a band, not on a line.', look: 'Use curves to coordinate breakers so the one nearest the fault opens first.', calc: 'Thermal t ≈ 174 ÷ (M² - 1.1), where M is the multiple of rating' }
    ],
    controls: [
      { id: 'rate', label: 'Breaker rating', type: 'select', val: 20, opts: [[15, '15 A'], [20, '20 A'], [30, '30 A'], [50, '50 A'], [100, '100 A']] },
      { id: 'mult', label: 'Current, multiple of rating', min: 0.5, max: 30, step: 0.05, val: 2, unit: '×' },
      { id: 'mag', label: 'Magnetic pickup', type: 'select', val: 8, opts: [[5, '5× (low)'], [8, '8× (typical)'], [10, '10× (high)']] },
      { id: 'aic', label: 'Breaker AIC rating', type: 'select', val: 10, opts: [[5, '5 kA'], [10, '10 kA'], [22, '22 kA'], [42, '42 kA'], [65, '65 kA']] },
      { id: 'fault', label: 'Available fault current', min: 1, max: 80, step: 1, val: 8, unit: 'kA' }
    ],
    calc: function (v) {
      var I = v.mult * v.rate, mag = v.mag, inst = v.mult >= mag, tt = brThermal(v.mult)
      var tripT = inst ? 0.008 : tt, how = inst ? 'Magnetic: instant' : (tt === Infinity ? 'None: carries it' : 'Thermal: delayed')
      var rows = [['Current', I, 'A'], ['Multiple of rating', v.mult.toFixed(2) + ' ×', '', v.mult > 1.05 ? 'warn' : 'good'], ['Trips by', how, '', inst ? 'bad' : tt === Infinity ? 'good' : 'warn'],
        ['Time to trip (typical)', inst ? 'Under 1/2 cycle (about 8 ms or less)' : tt === Infinity ? 'No trip (below about 105 %)' : fmtT(tt), '', inst ? 'bad' : tt < 60 ? 'warn' : ''],
        ['Pickup of instant trip', mag * v.rate, 'A'],
        ['Available fault current', v.fault + ' kA vs ' + v.aic + ' kA AIC', '', v.fault > v.aic ? 'bad' : 'good']]
      var notes = ['Thermal curve is one typical shape (cold start), shown with a wide band because real breakers vary. Use the manufacturer curve for coordination.']
      if (v.mult > 1.05 && v.mult < 1.35) notes.push('Between 105% and 135% the breaker may run for a long time: UL 489 breakers 50 A and under must trip within an hour at 135%.')
      if (v.fault > v.aic) notes.push('Available fault current is higher than the breaker interrupting rating. The breaker may not clear the fault safely. Use a higher-AIC breaker or limit fault current (NEC 110.9, 240.83).')
      if (inst) notes.push('Instantaneous region: in a real fault the current is limited by system impedance and the breaker opens in a few thousandths of a second.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - br.lt)); if (t < br.lt) { dt = 0; br.ts = 0 } br.lt = t
      var m = v.mult, tt = brThermal(m), inst = m >= v.mag
      /* state machine */
      if (br.st === 'on') {
        if (inst && t - br.ts > .7) { br.st = 'trip'; br.ts = t; br.kind = 'mag' }
        else if (!inst && tt < 7200) { var D = 1.2 + 3.2 * Math.log(1 + tt) / Math.LN10 / 3.5; br.h += dt / D; br.pl = Math.max(0, br.pl - dt * 6); if (br.h >= 1) { br.st = 'trip'; br.ts = t; br.kind = 'th' } }
        else if (!inst) br.h += (Math.min(.5, 0.25 + (m - 1) * .5) - br.h) * Math.min(1, dt * 1.5)
        if (inst && br.st === 'on') br.pl = Math.min(1, br.pl + dt * .8)
      } else if (br.st === 'trip') { br.h = Math.max(0, br.h - dt * .5); if (t - br.ts > 2.6) { br.st = 'off'; br.ts = t } }
      else if (br.st === 'off') { br.h = Math.max(0, br.h - dt * .5); br.pl = Math.max(0, br.pl - dt * 3); if (t - br.ts > 1.0) { br.st = 'on'; br.ts = t; br.h = 0; br.pl = 0 } }
      var on = br.st === 'on', tgtH = br.st === 'on' ? 16 : br.st === 'off' ? -16 : 0, tgtA = on ? 0 : 11
      br.ha += (tgtH - br.ha) * Math.min(1, dt * 14 + (dt ? 0 : 1)); br.arm += (tgtA - br.arm) * Math.min(1, dt * 30 + (dt ? 0 : 1))
      set(svg, 'br-h', 'transform', 'rotate(' + br.ha.toFixed(1) + ' 170 96)'); set(svg, 'br-arm', 'transform', 'rotate(' + br.arm.toFixed(2) + ' 300 292)')
      var barA = br.st === 'trip' ? -8 : 0; set(svg, 'br-bar', 'transform', 'rotate(' + barA + ' 253 200)')
      /* toggle linkage */
      var ph = br.arm * Math.PI / 180, bx = 300 - 100 * Math.cos(ph), by = 292 - 100 * Math.sin(ph), tk = br.st === 'on' ? 0 : br.st === 'trip' ? 1 : 1
      var kxT = on ? 204 : 150, kyT = on ? 171 : 176; br.kx += (kxT - br.kx) * Math.min(1, dt * 18 + (dt ? 0 : 1)); br.ky += (kyT - br.ky) * Math.min(1, dt * 18 + (dt ? 0 : 1))
      set(svg, 'br-lk', 'points', '170,96 ' + br.kx.toFixed(1) + ',' + br.ky.toFixed(1) + ' ' + bx.toFixed(1) + ',' + by.toFixed(1)); set(svg, 'br-kn', 'cx', br.kx.toFixed(1)); set(svg, 'br-kn', 'cy', br.ky.toFixed(1)); set(svg, 'br-lk2', 'x1', br.kx.toFixed(1)); set(svg, 'br-lk2', 'y1', br.ky.toFixed(1)); set(svg, 'br-lk2', 'y2', br.ky.toFixed(1))
      set(svg, 'br-lk2', 'x2', br.st === 'on' ? 238 : 238)
      /* bimetal and plunger */
      var hh = Math.min(1, br.h), d = 13 * hh, ptsL = [], ptsR = [], yy
      for (yy = 250; yy >= 170; yy -= 8) { var xo = 270 - d * Math.pow((250 - yy) / 80, 2); ptsL.push((xo - 2).toFixed(1) + ' ' + yy); ptsR.push((xo + 2).toFixed(1) + ' ' + yy) }
      set(svg, 'br-bi1', 'd', 'M' + ptsL.join(' L')); set(svg, 'br-bi2', 'd', 'M' + ptsR.join(' L'))
      var plx = (br.st === 'trip' && br.kind === 'mag') || (inst && on && br.pl > .6) ? -7 : -7 * Math.min(.85, br.pl); set(svg, 'br-pl', 'transform', 'translate(' + plx.toFixed(1) + ' 0)')
      set(svg, 'br-arc', 'opacity', (br.st === 'trip' && t - br.ts < .25) ? '1' : '0')
      var hs = q(svg, 'br-hs'); if (hs) { hs.textContent = on ? 'ON' : br.st === 'off' ? 'OFF' : 'TRIPPED'; hs.setAttribute('fill', on ? GRN : br.st === 'off' ? '#64748b' : RD) }
      var rt = q(svg, 'br-rt'); if (rt) rt.textContent = v.rate + ' A'
      var st = q(svg, 'br-st'); if (st) st.textContent = on ? 'Closed, carrying ' + (v.mult * v.rate).toFixed(0) + ' A' : br.st === 'trip' ? (br.kind === 'mag' ? 'Tripped by magnet' : 'Tripped by heat') : 'Resetting'
      /* trip curve */
      var cv = brCurve(v.mag); set(svg, 'br-th', 'points', cv.mid); set(svg, 'br-band', 'points', cv.band)
      var xm = brX(v.mag); set(svg, 'br-im', 'x', xm.toFixed(1)); set(svg, 'br-im', 'width', Math.max(0, 620 - xm).toFixed(1)); set(svg, 'br-iv', 'd', 'M' + xm.toFixed(1) + ' 86 V330')
      var mx = brX(clamp(m, 0.5, 50)), my = inst ? 330 : brY(Math.min(10000, tt)); set(svg, 'br-mx', 'd', 'M' + mx.toFixed(1) + ' 86 V330'); set(svg, 'br-mk', 'cx', mx.toFixed(1)); set(svg, 'br-mk', 'cy', my.toFixed(1))
      /* current flow */
      dots(svg, 'br-dots', on ? [[109, 366], [109, 300], [126, 292], [300, 292], [300, 280], [271, 250], [271, 170], [271, 140], [330, 126], [330, 66]] : [], t, on, AMB, 50 + v.mult * 6)
    },
    formulas: [
      { name: 'Time-current (thermal) behavior', eq: 't ≈ K ÷ (M² - 1.1)   M = current ÷ rating', vars: 'K about 174 s for the illustrated breaker', why: 'The bimetal heats in proportion to I² R, so doubling the current roughly quadruples the heating rate. The trip time is therefore inverse with the square of the overload multiple, until the magnetic element takes over.', ex: 'A 20 A breaker with 40 A (2×): t ≈ 174 ÷ (4 - 1.1) = 60 s.' },
      { name: 'Magnetic (instantaneous) pickup', eq: 'I pickup = N × I rating   (N = 5 to 10 typical for branch circuit breakers)', vars: 'Often called the "instantaneous trip"', why: 'The coil force depends on the amp-turns, and it must overcome the plunger spring. Below pickup the thermal element does the work; above it the trip is within about half a cycle.', ex: 'Typical 20 A breaker at 8×: pickup near 160 A.' },
      { name: 'Fault current available and AIC', eq: 'I fault ≤ AIC of every device that must interrupt it', vars: 'AIC: ampere interrupting capacity, in amps rms symmetrical', why: 'The breaker must be able to open the largest fault it can ever see at its location. If the available fault current is higher, the breaker can fail violently. The NEC requires equipment to be rated for the available fault current (110.9) and breakers to be marked with their interrupting rating (240.83).', ex: 'Service with 22 kA available: a 10 kA breaker is not acceptable, use a 22 kA or higher rating or a series-rated combination.' },
      { name: 'Standard ampere ratings', eq: '15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200', vars: 'NEC 240.6(A) standard sizes of fuses and breakers', why: 'The overcurrent device protects the conductor. Selection of the breaker size follows the conductor ampacity, with some rules (240.4) for next higher size and for small conductors. The device rating and the conductor ampacity are not always the same number.', ex: '12 AWG copper small conductor rule: 20 A maximum overcurrent device under 240.4(D).' },
      { name: 'Heat in a loaded breaker', eq: 'P = I² × R', vars: 'R is the total of contacts, lug connections and the thermal element', why: 'This is why continuous loads and bad lug torque matter. A breaker is usually rated to carry 80% of its rating continuously, unless it is listed for 100%.', ex: '20 A × 20 A × 5 milliohm = 2 watts.' }
    ],
    variations: [
      { name: 'Standard (1-pole, 2-pole, 3-pole)', text: 'A 2-pole or 3-pole breaker has an internal common trip or a handle tie, so an overload on one pole opens all of them. Do not simply tie two single poles for a 240 V circuit: a handle tie does not give a common trip.' },
      { name: 'Instantaneous (magnetic) only, motor circuit protectors', text: 'A magnetic-only breaker (an MCP) has no thermal element and is used for short-circuit protection ahead of a motor starter with its own overload relay.' },
      { name: 'GFCI and AFCI breakers', text: 'A combination breaker adds sensing electronics and a trip coil to the same mechanism. Same latch, trip bar and contacts; different triggers.' },
      { name: 'Electronic trip units', text: 'Larger breakers use current transformers and a microprocessor trip unit with long time, short time, instantaneous and ground fault settings. They are adjustable and much more precise.' },
      { name: 'Series rating and current-limiting breakers', text: 'A downstream breaker with a low AIC can be used if tested and listed in combination with an upstream current-limiting breaker or fuse. Combinations must be tested, listed and marked on the equipment.' },
      { name: 'Short circuit (fault) test', text: 'Set the multiple to 20 times and watch the magnetic element slam, and set the fault current above the AIC to see the warning.', set: { mult: 20, fault: 30 } },
      { name: 'A mild overload', text: 'At 1.25 times the rating, a 20 A breaker carries 25 A for a long time, in minutes.', set: { mult: 1.25 } }
    ],
    field: [
      'A tripped breaker rests in the middle position. Push it all the way to OFF and then ON. If it trips again right away, do not keep resetting it. Find the fault.',
      'Fast trip on reset with nothing connected is a short circuit or a ground fault in the wiring. A slow trip (minutes) under load is an overload, a loose connection or a weak breaker.',
      'Test with a meter: power off, locked out. A closed breaker should read near zero ohms from line to load, and open should read infinite. High resistance when ON means worn contacts. Measure voltage drop across the breaker under load: a few millivolts.',
      'Use a thermal camera under load. A hot breaker or lug compared with its neighbors indicates a loose lug or a failing breaker. Torque lugs to the marked value.',
      'Check that the breaker is the type the panel is listed for. Mixing brands is a code and safety violation. A breaker that does not seat flat against the bus is a fire risk.',
      'Never open the case of a breaker. They are calibrated at the factory, and a breaker that tripped on a big fault should be treated as suspect and replaced, as should one that is stuck or burnt.',
      'AIC is on the label: look for a number like 10,000 or 22,000. Look at the available fault current and label of the service equipment. Equipment must be rated for it (NEC 110.9).',
      'Do not choose a larger breaker to stop nuisance trips: the breaker protects the conductor, and the next size up can overheat the wire.'
    ],
    tour: [
      { title: 'What a breaker does', focus: ['case', 'handle', 'curve'], text: 'A circuit breaker is an automatic switch that you can reset. Its job is to protect the wire. It lets a small overload run for a while and cuts a short circuit off almost at once.', zoom: false },
      { title: 'The handle and three positions', focus: ['handle'], explode: 30, text: 'The handle has ON and OFF positions, and a third place in the middle when the breaker has tripped. The breaker is trip free: holding the handle on will not keep the contacts closed if there is a fault.' },
      { title: 'Current path', focus: ['terminals', 'contacts', 'bimetal', 'magnetic'], explode: 60, text: 'Current enters the line terminal, crosses the contacts, passes through the bimetal strip and the magnetic coil, and leaves by the load lug. Everything the circuit carries goes through those protective elements.' },
      { title: 'The thermal element', focus: ['bimetal'], explode: 50, text: 'A bimetal strip bends as it heats. A mild overload heats it slowly, so the breaker takes minutes to trip. More current, much more heat, shorter delay. That delay lets motors start and lets short surges ride through.' },
      { title: 'The magnetic element', focus: ['magnetic', 'latch'], explode: 50, text: 'For a short circuit the current rises many times higher in a few milliseconds. The coil makes a strong field that pulls a plunger into the trip bar and unlatches the mechanism right away. There is no time delay at all.' },
      { title: 'The latch and the contacts', focus: ['latch', 'contacts', 'handle'], explode: 60, text: 'The tripped latch lets a spring throw the contacts open quickly. The speed of that snap, rather than how quickly the handle moves, is what limits arc damage. The handle falls to the middle position to show that it tripped.' },
      { title: 'Arc chute and interrupting rating', focus: ['arcchute', 'contacts'], explode: 60, text: 'When the contacts part, an arc forms. Steel plates in the arc chute pull it in and split it into many small arcs, which cool and snuff it out. The AIC rating on the label says the highest fault current the breaker can safely interrupt.' },
      { title: 'The trip curve and what failure looks like', focus: ['curve', 'bimetal', 'magnetic'], explode: 0, text: 'The curve puts it all together. The slope is the thermal region and the drop is the magnetic region. In the field, a breaker that trips immediately on reset has a fault downstream; one that trips slowly means an overload or a loose connection. A hot or discolored breaker needs replacing.' }
    ],
    summary: ['Thermal element: slow, based on heat (I² R). Magnetic element: instant, based on magnetic force.', 'The trip curve is a band, with an inverse time region and an instantaneous region.', 'A tripped breaker rests between ON and OFF. Reset by going to OFF first.', 'AIC (interrupting rating) must be at least the available fault current.', 'A breaker protects the conductor. Do not upsize it to stop nuisance trips.'],
    quiz: [
      { q: 'A breaker handle is in the middle position. What does this mean?', opts: ['Half on', 'It tripped', 'It is broken', 'Locked off'], a: 1, why: 'The tripped position is between ON and OFF. Reset by moving to OFF first.' },
      { q: 'Which element opens a breaker for a short circuit within half a cycle?', opts: ['Bimetal strip', 'Magnetic trip coil', 'Arc chute', 'Handle'], a: 1, why: 'The magnetic element reacts directly to current with no heating delay.' },
      { q: 'Available fault current at a panel is 18,000 A. Which breaker AIC is acceptable?', opts: ['10,000 A', '14,000 A', '22,000 A', 'It does not matter'], a: 2, why: 'The interrupting rating must be at least the available fault current.' },
      { q: 'A 20 A breaker carries 40 A. With the model t = 174 ÷ (M² - 1.1), about how long to trip?', opts: ['6 s', '60 s', '600 s', '0.01 s'], a: 1, why: 'M = 2, so t = 174 ÷ 2.9 = 60 s.' },
      { q: 'A breaker keeps tripping on a motor start, so someone wants to replace a 20 A with a 30 A on 12 AWG wire. Why is that unsafe?', opts: ['The breaker is bigger', 'It no longer protects the wire', 'The handle will not fit', 'Not unsafe'], a: 1, why: '12 AWG copper is limited to 20 A overcurrent protection in most cases. The 30 A breaker lets the wire overheat.' }
    ],
    assume: ['One typical thermal curve with a ±wide band is shown. Real breaker curves differ by manufacturer, frame and rating, and depend on ambient temperature.', 'Magnetic pickup of 5 to 10 times rating is typical for UL 489 branch circuit breakers; adjustable trip units are different.', 'The 135% within one hour figure is quoted from the UL 489 calibration requirement as commonly published; check the standard for details and for other test points.', 'Animation time is compressed. Real thermal trips take much longer.'],
    refs: [
      { t: 'Schneider Electric: UL 489 breaker calibration and field testing (135% and 200% tests on thermal-magnetic breakers)', u: 'https://www.se.com/us/en/faqs/FA98008/' },
      { t: 'NFPA 70 (NEC 2023) Article 240 Overcurrent protection (240.4, 240.6, 240.83) and 110.9 Interrupting rating' },
      { t: 'UL 489 Molded-case circuit breakers (standard, general reference)' }
    ]
  })

  /* ================= 4. GFCI ================= */
  var gf = { st: 'on', ts: 0, lt: 0, ang: 0, pl: 0 }
  function gfImb(v) { return Math.abs((v.leak + (v.test ? 8 : 0)) / 1000 - v.other) }
  PARTS.add({
    id: 'gfci', group: G, name: 'GFCI (ground-fault circuit interrupter)',
    tag: 'Compares the current going out on the hot with the current coming back on the neutral, and trips in a fraction of a second if even a few thousandths of an amp go missing.',
    keywords: 'GFCI GFI ground fault differential current transformer 5 mA class A test reset shared neutral 210.8 590.6 AFCI nuisance trip outlet breaker',
    svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
      '<g data-p="conductors" data-ex="0,-14"><path d="M30 156 H500" stroke="' + INK + '" stroke-width="7" fill="none"/><path d="M30 184 H500" stroke="#94a3b8" stroke-width="7" fill="none"/><path d="M30 156 H500" stroke="#475569" stroke-width="3" fill="none"/>' + T(34, 148, 'LINE hot', { b: 1, s: 11 }) + T(34, 208, 'LINE neutral', { b: 1, s: 11 }) + T(440, 148, 'LOAD hot', { b: 1, s: 11 }) + T(440, 208, 'LOAD neutral', { b: 1, s: 11 }) + '<g id="gf-d1"></g><g id="gf-d2"></g></g>' +
      '<g data-p="core" data-ex="0,20"><circle cx="230" cy="170" r="52" fill="none" stroke="' + FE + '" stroke-width="36"/><circle id="gf-glow" cx="230" cy="170" r="52" fill="none" stroke="' + RD + '" stroke-width="36" opacity="0"/><circle cx="230" cy="170" r="70" fill="none" stroke="' + FED + '"/><circle cx="230" cy="170" r="34" fill="none" stroke="' + FED + '"/>' + T(230, 258, 'Differential transformer core', { a: 'middle', s: 11, b: 1 }) + '</g>' +
      '<g data-p="sense" data-ex="0,-32"><circle cx="230" cy="170" r="52" fill="none" stroke="' + CU + '" stroke-width="42" stroke-dasharray="2.5 4.5"/><path d="M200 104 C 150 100,140 220,170 272 L192 290" fill="none" stroke="' + CUD + '" stroke-width="2.5"/>' + T(246, 96, 'Sensing coil', { s: 11, b: 1 }) + '</g>' +
      '<g data-p="amp" data-ex="-30,26"><rect x="190" y="276" width="86" height="50" rx="5" fill="' + DK + '"/><rect x="204" y="288" width="34" height="26" fill="#0f172a" stroke="#64748b"/>' + T(221, 305, 'IC', { a: 'middle', s: 11, f: '#e2e8f0', b: 1 }) + '<polygon points="252,288 266,288 259,306" fill="' + AMB + '"/><path d="M252 308 H266" stroke="' + AMB + '" stroke-width="3"/>' + T(259, 320, 'SCR', { a: 'middle', s: 10, f: '#e2e8f0' }) + T(233, 340, 'Amplifier + SCR', { a: 'middle', s: 11, b: 1 }) + '</g>' +
      '<g data-p="contacts" data-ex="24,-24"><rect x="344" y="152" width="8" height="8" fill="' + CU + '"/><rect x="344" y="180" width="8" height="8" fill="' + CU + '"/><rect x="392" y="152" width="8" height="8" fill="' + CU + '"/><rect x="392" y="180" width="8" height="8" fill="' + CU + '"/><g id="gf-c1" transform="rotate(0 348 156)"><rect x="348" y="154" width="48" height="4" fill="' + CU + '" stroke="' + CUD + '"/></g><g id="gf-c2" transform="rotate(0 348 184)"><rect x="348" y="182" width="48" height="4" fill="' + CU + '" stroke="' + CUD + '"/></g><rect x="368" y="140" width="6" height="60" fill="#475569" opacity=".35"/>' + T(318, 132, 'Contacts (hot + neutral)', { s: 11, b: 1 }) + '</g>' +
      '<g data-p="trip" data-ex="14,20"><rect x="380" y="256" width="60" height="30" rx="3" fill="' + CU + '" stroke="' + CUD + '"/>' + winding(382, 258, 56, 26, 6, CUD) + '<g id="gf-pl"><rect x="403" y="214" width="14" height="42" fill="' + FED + '" stroke="#475569"/><circle cx="410" cy="212" r="5" fill="' + AMB + '"/></g>' + T(448, 276, 'Trip solenoid', { s: 11, b: 1 }) + T(448, 289, '+ latch', { s: 11 }) + '</g>' +
      '<g data-p="reset" data-ex="-10,30"><rect x="310" y="248" width="38" height="26" rx="4" fill="#2563eb" stroke="#1e40af"/>' + T(329, 265, 'RESET', { a: 'middle', s: 10, f: '#fff', b: 1 }) + '<path d="M329 248 V230 H410" stroke="#475569" stroke-width="3" fill="none"/>' + T(300, 292, 'Reset button', { s: 11, b: 1 }) + '</g>' +
      '<g data-p="test" data-ex="0,10"><path d="M470 160 V350 H110 V188" stroke="#7c3aed" stroke-width="2" stroke-dasharray="5 4" fill="none"/><g id="gf-td"></g><rect x="150" y="340" width="40" height="20" rx="4" fill="#f59e0b" stroke="#b45309"/>' + T(170, 354, 'TEST', { a: 'middle', s: 10, b: 1 }) + '<polyline points="' + zigH(330, 350, 410, 350, 10, 6) + '" fill="none" stroke="#7c3aed" stroke-width="2.4"/>' + T(210, 376, 'Test path: a deliberate small leak around the core', { s: 11, b: 1 }) + '</g>' +
      '<g data-p="leak" data-ex="8,0"><path d="M500 156 V250 M500 250 l-8 8 l16 8 l-16 8 l16 8 l-8 8" stroke="' + RD + '" stroke-width="2.4" fill="none" stroke-dasharray="1 0"/><path d="M486 306 H514 M490 311 H510 M495 316 H505" stroke="' + INK + '" stroke-width="2.4"/><g id="gf-d3"></g>' + T(520, 262, 'Leakage to ground', { s: 11, b: 1 }) + T(520, 275, '(fault or person)', { s: 11 }) + '<rect x="530" y="150" width="90" height="40" rx="6" fill="#e0f2fe" stroke="#0284c7"/>' + T(575, 175, 'Load', { a: 'middle', b: 1 }) + '</g>' +
      T(30, 36, 'GFCI: comparing out and back', { b: 1, s: 14 }) + '<text id="gf-st" x="30" y="56" font-size="13" fill="' + BL + '">Normal</text></svg>',
    parts: [
      { id: 'conductors', name: 'Hot and neutral conductors', what: 'The two current carrying conductors of the circuit. Both pass together through the center of the sensing core. The ground (equipment grounding conductor) never goes through it.', does: 'In a healthy circuit every amp that leaves on the hot comes back on the neutral, so the two currents cancel inside the core. Only a leak to ground, or return current taking another path, upsets that balance.', look: 'On a GFCI receptacle, LINE terminals are the supply side and LOAD terminals feed downstream outlets. Swapping them defeats the protection of downstream receptacles and, on many models, the device will not reset.' },
      { id: 'core', name: 'Differential current transformer (core)', what: 'A ring of magnetic material with hot and neutral running through its hole as a one-turn primary.', does: 'Each conductor sets up a magnetic field in the ring. Equal and opposite currents make fields that cancel, so there is no net flux. A difference makes net flux.', look: 'Hidden inside the device. The rating is how small a difference it can detect, 4 to 6 milliamps in a Class A GFCI.', calc: 'Net flux ∝ (hot current - neutral current)' },
      { id: 'sense', name: 'Sensing coil', what: 'A fine winding around the core.', does: 'The tiny net flux from an imbalance induces a small voltage in the winding at line frequency. A balanced circuit induces nothing.', look: 'Damaged or open sensing circuits cause a device that tests dead, or never trips. Moisture and corrosion in a worn GFCI are common causes.' },
      { id: 'amp', name: 'Amplifier and SCR', what: 'A small integrated circuit (often with a thyristor, SCR) supplied from the line.', does: 'Compares the sensed signal to a threshold. When the imbalance is above about 5 milliamps, it fires the SCR, which sends current through the trip solenoid.', look: 'Surge damage can kill these electronics so that the device stops protecting while still passing power. That is why the monthly TEST matters.' },
      { id: 'trip', name: 'Trip solenoid and latch', what: 'A small coil with a plunger that holds a spring-loaded latch.', does: 'When the SCR fires, the coil pulls the plunger and unlatches the contacts. The contacts are thrown open by a spring, so the whole action takes a few hundredths of a second.', look: 'The click you hear when a GFCI trips is the latch releasing.' },
      { id: 'contacts', name: 'Interrupting contacts', what: 'A pair of contacts that open both the hot and the neutral at the same time.', does: 'Disconnects the load side completely, not just the hot, so no part of the load side can still carry a return path through a person.', look: 'A GFCI that trips and will not reset may have a failed latch or contact, or may be wired with line and load reversed.' },
      { id: 'reset', name: 'Reset button', what: 'A spring loaded plunger that re-latches the contacts.', does: 'Pressing it re-cocks the mechanism. A GFCI will refuse to reset if there is still a ground fault on the load side, if the electronics have failed, or on some models if line and load are swapped.', look: 'If a GFCI does not stay reset, do not defeat it. Find the fault.' },
      { id: 'test', name: 'Test button and test resistor', what: 'A push button and a resistor that connect the load side of the hot to the line side of the neutral, bypassing the core.', does: 'The path carries a leak of about 8 milliamps (more than the trip level) that the core cannot see cancel. Pressing TEST should trip the device immediately.', look: 'Test monthly, and after a storm or power surge. A GFCI that does not trip on TEST is dead and must be replaced.' },
      { id: 'leak', name: 'Ground-fault path (leak)', what: 'Any path to ground that does not return on the neutral: a person, a wet appliance, a damaged cord, or a cable with a nicked insulation.', does: 'The leaked current leaves on the hot but does not return on the neutral through the core. The shortfall equals the leakage.', look: 'Typical causes: moisture in outdoor boxes, damaged cords, neutral-to-ground faults or a neutral shared with another circuit.', calc: 'Imbalance = leakage current' }
    ],
    controls: [
      { id: 'load', label: 'Load current on the circuit', min: 0, max: 15, step: 0.5, val: 5, unit: 'A' },
      { id: 'leak', label: 'Leakage to ground', min: 0, max: 40, step: 0.5, val: 0, unit: 'mA' },
      { id: 'other', label: 'Other circuit on the same neutral', min: 0, max: 10, step: 0.5, val: 0, unit: 'A' },
      { id: 'test', label: 'TEST button', type: 'select', val: 0, opts: [[0, 'Not pressed'], [1, 'Pressed (adds about 8 mA)']] }
    ],
    calc: function (v) {
      var lk = v.leak + (v.test ? 8 : 0), D = gfImb(v), Dm = D * 1000, neu = Math.max(0, v.load - lk / 1000 + v.other)
      var tt = Dm >= 6 ? Math.max(0.025, Math.pow(20 / Dm, 1.43)) : Infinity, will = Dm >= 6, may = Dm > 4 && Dm < 6
      var eff = lk < 1 ? 'Below perception' : lk < 6 ? 'Tingle (perceptible)' : lk < 16 ? 'Painful, may not let go' : lk < 50 ? 'Muscle lock, cannot let go' : 'Dangerous: fibrillation risk'
      var rows = [['Hot current through core', v.load, 'A'], ['Neutral current through core', neu, 'A'], ['Imbalance seen by the core', Dm.toFixed(Dm < 100 ? 1 : 0) + ' mA', '', will ? 'bad' : may ? 'warn' : 'good'],
        ['Class A trip window', '4 mA no trip, 6 mA must trip', ''], ['Result', will ? 'TRIPS' : may ? 'May or may not trip' : 'Does not trip', '', will ? 'bad' : may ? 'warn' : 'good'],
        ['Trip time (UL 943 limit)', will ? (tt < 0.03 ? '25 ms or less' : (tt * 1000).toFixed(0) + ' ms or less') : 'n/a', ''], ['Person leakage effect (typical)', eff, '', lk >= 6 ? 'warn' : '']]
      var notes = ['Trip time uses the UL 943 formula T = (20 ÷ I)^1.43 with I in milliamps and T in seconds. Devices can trip faster.']
      if (v.other > 0.0) notes.push('A neutral shared with another circuit puts that circuit\'s return current through this neutral but not through this hot. The core sees it as a leak and trips, even with no fault.')
      if (v.test) notes.push('TEST adds a deliberate leak of about 8 mA that bypasses the core. The device must trip.')
      if (Dm >= 4 && Dm < 6) notes.push('Between 4 and 6 mA a Class A GFCI is allowed to trip or not. Anything under 4 mA must not trip; 6 mA and over must trip.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - gf.lt)); if (t < gf.lt) dt = 0; gf.lt = t
      var D = gfImb(v) * 1000, will = D >= 6
      if (gf.st === 'on' && will) { gf.st = 'trip'; gf.ts = t }
      if (gf.st === 'trip' && !(D >= 4) && t - gf.ts > 2) { gf.st = 'reset'; gf.ts = t }
      if (gf.st === 'reset' && t - gf.ts > .5) gf.st = (D >= 6 ? 'trip' : 'on')
      var on = gf.st !== 'trip', tgt = on ? 0 : -20; gf.ang += (tgt - gf.ang) * Math.min(1, dt * 22 + (dt ? 0 : 1))
      set(svg, 'gf-c1', 'transform', 'rotate(' + gf.ang.toFixed(1) + ' 348 156)'); set(svg, 'gf-c2', 'transform', 'rotate(' + (-gf.ang).toFixed(1) + ' 348 184)')
      gf.pl += ((on ? 0 : -12) - gf.pl) * Math.min(1, dt * 22 + (dt ? 0 : 1)); set(svg, 'gf-pl', 'transform', 'translate(0 ' + gf.pl.toFixed(1) + ')')
      set(svg, 'gf-glow', 'opacity', on ? Math.min(.85, D / 6 * .8).toFixed(2) : '0')
      var spd = 40 + v.load * 6, ar = [[30, 156], [344, 156]], br2 = [[344, 184], [30, 184]]
      dots(svg, 'gf-d1', v.load > 0 ? (on ? [[30, 156], [500, 156]] : ar) : [], t, v.load > 0, '#1e293b', spd)
      dots(svg, 'gf-d2', v.load > 0 || v.other > 0 ? (on ? [[500, 184], [30, 184]] : br2) : [], t, v.load > 0 || v.other > 0, '#475569', spd)
      var lk = v.leak + (v.test ? 8 : 0)
      dots(svg, 'gf-d3', [[500, 156], [500, 250], [500, 300]], t, on && v.leak > 0, RD, 40)
      dots(svg, 'gf-td', [[470, 160], [470, 350], [110, 350], [110, 188]], t, on && v.test === 1, '#7c3aed', 60)
      var st = q(svg, 'gf-st'); if (st) { st.textContent = gf.st === 'trip' ? 'TRIPPED: imbalance ' + D.toFixed(1) + ' mA, load side is dead' : gf.st === 'reset' ? 'Reset' : (D > 4 ? 'Imbalance ' + D.toFixed(1) + ' mA (in the grey zone)' : 'Normal: hot and neutral balanced'); st.setAttribute('fill', gf.st === 'trip' ? RD : BL) }
    },
    formulas: [
      { name: 'What the GFCI measures', eq: 'I imbalance = I hot - I neutral', vars: 'Both measured through the same core', why: 'By Kirchhoff, all the current that leaves must return. Any difference went somewhere else, and "somewhere else" is a path to ground that could be a person.', ex: 'Hot 8.000 A out, neutral 7.994 A back: the missing 6 mA went to ground. The Class A device trips.' },
      { name: 'Class A trip window', eq: 'Trips for I ≥ 6 mA. Must not trip for I ≤ 4 mA. Nominal 5 mA.', vars: 'UL 943 Class A personnel protection', why: 'The levels are low enough to prevent a lethal shock from a hand-to-hand or hand-to-feet path, yet high enough to avoid constant nuisance trips from normal leakage in cords and appliances.', ex: '4.5 mA of leakage: may or may not trip.' },
      { name: 'Trip time (UL 943)', eq: 'T = (20 ÷ I)^1.43 seconds, I in mA', vars: 'Valid from 6 mA up to 264 mA', why: 'A small leak is allowed to take a moment. A big one has to be cleared quickly because the danger of fibrillation depends on both current and time.', ex: 'At 6 mA, the limit is (20 ÷ 6)^1.43 = 5.6 s; at 20 mA, 1 s; at 100 mA, about 0.1 s.' },
      { name: 'Test button leak', eq: 'I test = V ÷ R test', vars: 'R test is a few kilohms to tens of kilohms', why: 'The built-in resistor is chosen so the test leak is a few milliamps above the trip level, which proves the sensing, amplifier and trip mechanism, but not the supply or ground wiring.', ex: '120 V ÷ 15 kilohms = 8 mA.' },
      { name: 'Shared neutral imbalance', eq: 'I seen = |I leak - I other|', vars: 'I other: return current of another circuit flowing in this neutral', why: 'The core has no way to know which circuit the neutral current belongs to. If another circuit drops current into this neutral, the core sees a mismatch.', ex: 'Multiwire circuit: GFCI on hot A, hot B shares the neutral and carries 5 A. The neutral through the core shows the 5 A mismatch and trips.' }
    ],
    variations: [
      { name: 'GFCI receptacle, breaker and portable', text: 'Same sensing principle in all three. A receptacle protects itself and anything downstream wired to the LOAD terminals. A breaker protects the whole circuit and its wiring. Portable GFCIs plug into the outlet and protect cords for tools and temporary power.' },
      { name: 'Class A versus other classes', text: 'Class A is the personnel protection type in the US: trips at about 5 mA. Equipment protection ("GFPE", trip at 30 mA) is listed differently and is not for people. Older codes allow different devices for specific uses; look at the listing.' },
      { name: 'Where it is required', text: 'NEC 210.8 requires GFCI protection for personnel in the listed locations (bathrooms, kitchens, garages, outdoors, basements, laundry areas and others, in dwellings and some non-dwellings). NEC 590.6 requires it for temporary power receptacles on construction sites.' },
      { name: 'AFCI (arc-fault) comparison', text: 'An arc-fault circuit interrupter looks for the electrical signature of an arc (a high frequency noise pattern in the current) rather than an imbalance. It is aimed at fires, not shock, and is covered by NEC 210.12. A dual function (AFCI plus GFCI) breaker does both. They are not the same thing.' },
      { name: 'Shared neutral trip (multiwire circuits)', text: 'Put 5 A in the "other circuit on the same neutral" control and the GFCI trips with no fault at all. Fix: protect a multiwire circuit with a 2-pole GFCI breaker so both hots go through the same core, or separate the neutrals.', set: { other: 5 } },
      { name: 'Press TEST', text: 'A healthy GFCI trips when you press the button. Releasing the button and a reset restores the power.', set: { test: 1 } },
      { name: 'Small leak versus big leak', text: 'Try 3 mA (stays on), 5 mA (grey zone) and 30 mA (trips fast).', set: { leak: 30 } }
    ],
    field: [
      'Press TEST then RESET at installation, and monthly. A GFCI that does not trip on TEST is not protecting anyone.',
      'LINE and LOAD terminals are marked. Do not reverse them. Use a plug-in GFCI tester, and with a proper meter confirm which side the power arrives at.',
      'A GFCI that trips only when it rains: moisture in an outdoor box or a downstream fitting. Look for a damaged cord, a leaky box cover or in-use cover and wet splices.',
      'A GFCI that trips with nothing plugged in (and the load wires disconnected) is faulty. If it trips only with wires connected, look for a neutral that touches ground downstream, or a shared neutral.',
      'Neutral and ground tied together beyond the service: a "bootleg" neutral-to-ground connection shunts some of the neutral current onto the ground path, so the core sees an imbalance. This is a very common cause.',
      'Multiwire branch circuit (shared neutral) with only one hot through the GFCI: replace with a 2-pole breaker, or use independent neutrals. Do not just swap devices.',
      'A GFCI does not protect from line-to-neutral or line-to-line shock (both hand on hot and neutral). It does not limit current in a short circuit. It does not need a ground to operate (an ungrounded outlet protected by a GFCI must be labeled as such per code).',
      'Some devices are required to be listed for the location (outdoor weather resistant, tamper resistant). Check the labels.'
    ],
    tour: [
      { title: 'What a GFCI is', focus: ['conductors', 'core', 'leak'], text: 'A GFCI watches the current going out on the hot and coming back on the neutral. If they are not equal, the missing current went somewhere it should not, perhaps through a person. It cuts off the power in a fraction of a second.', zoom: false },
      { title: 'The two conductors', focus: ['conductors'], explode: 40, text: 'The hot and the neutral run side by side through a ring-shaped core. Notice the ground wire does not go through the ring. In a healthy circuit, the same amps go out as come back.' },
      { title: 'The differential core', focus: ['core', 'conductors'], explode: 60, text: 'Each conductor makes a magnetic field in the ring. Current going one way and the same current coming back make fields that cancel exactly, so the ring has no net flux. A leak breaks that cancellation.' },
      { title: 'The sensing coil', focus: ['sense', 'core'], explode: 70, text: 'A fine coil on the ring picks up any net flux and turns it into a tiny voltage. When the circuit is balanced it makes nothing at all. A few milliamps of leakage makes a small signal.' },
      { title: 'Amplifier and SCR', focus: ['sense', 'amp'], explode: 60, text: 'A small circuit amplifies the signal and compares it with a threshold of about five milliamps. A Class A device must trip at six milliamps and not at four. Above the threshold, it fires an SCR, a tiny electronic switch.' },
      { title: 'Trip solenoid, latch and contacts', focus: ['amp', 'trip', 'contacts'], explode: 60, text: 'The SCR passes current through a solenoid, which pulls a latch free. A spring snaps open both the hot and the neutral contacts. That is the click you hear. The whole thing takes a few hundredths of a second.' },
      { title: 'Test and reset', focus: ['test', 'reset'], explode: 50, text: 'The test button makes a small deliberate leak around the core, about eight milliamps. Pressing it should trip the device. The reset button re-latches the contacts, and will refuse if a fault is still present.' },
      { title: 'Why a shared neutral trips it, and field checks', focus: ['conductors', 'leak', 'core'], explode: 0, text: 'The core cannot tell whose neutral current it is. If another circuit puts current into this neutral, or neutral touches ground downstream, the balance is upset and it trips. Test monthly, never reverse line and load, and look for moisture, bootleg neutrals and shared neutrals when it trips with no obvious fault.' }
    ],
    summary: ['A GFCI compares hot and neutral current. Any difference is leakage to ground.', 'Class A trips at 6 mA and above, must not trip at 4 mA or below, and acts within a fraction of a second.', 'A shared neutral or a neutral-to-ground connection downstream causes false trips.', 'Test monthly. The test button proves the electronics and the trip mechanism, not the wiring.', 'GFCI is for shock. AFCI is for arcs and fires. They do different jobs.'],
    quiz: [
      { q: 'Hot current through a GFCI is 10.000 A and neutral is 9.990 A. What does it do?', opts: ['Nothing', 'Trips: 10 mA imbalance', 'Trips only on reset', 'Depends on the ground'], a: 1, why: 'The missing 10 mA exceeds the 6 mA trip level.' },
      { q: 'What is the trip threshold of a Class A personnel GFCI?', opts: ['30 mA', '15 A', 'About 5 mA (trips at 6, not at 4)', '100 mA'], a: 2, why: 'Class A: no trip at 4 mA or below, must trip at 6 mA or above.' },
      { q: 'A GFCI on one hot of a multiwire circuit trips as soon as the other hot is loaded. Why?', opts: ['Bad ground', 'The shared neutral carries the other circuit\'s current, so it does not match this hot', 'Overload', 'Test button stuck'], a: 1, why: 'Part of the neutral current belongs to the other circuit, and the core sees the mismatch.' },
      { q: 'You press TEST and nothing happens. What is the right action?', opts: ['Ignore it', 'Replace the GFCI', 'Press harder', 'Reverse line and load'], a: 1, why: 'A GFCI that does not trip on TEST is not protecting, whatever the cause.' },
      { q: 'Which statement is true about a GFCI?', opts: ['It protects against overload', 'It protects against hot-to-neutral shock', 'It detects leakage to ground', 'It replaces the ground wire'], a: 2, why: 'It detects current leaving the circuit by any path other than the neutral.' }
    ],
    assume: ['The "other circuit" control simply adds current to the neutral without the hot; the actual phase relationship determines the sign but not whether it trips.', 'Test leak assumed to be 8 mA; real devices use various resistor values.', 'UL 943 trip time formula is applied above 6 mA and extrapolated beyond 264 mA to a 25 ms floor.', 'Human current effects are rough, from published threshold studies, and vary by person, path and duration.'],
    refs: [
      { t: 'Schneider Electric FAQ: UL 943 GFCI trip time formula T = (20/I)^1.43, 6 mA to 264 mA', u: 'https://www.se.com/us/en/faqs/FA105578' },
      { t: 'UL 943 Standard for Ground-Fault Circuit-Interrupters (Class A: trip at 6 mA, no trip at 4 mA)' },
      { t: 'NFPA 70 (NEC 2023): 210.8 GFCI protection for personnel, 210.12 AFCI protection, 590.6 temporary installations' }
    ]
  })

  /* ================= 5. FUSE ================= */
  var fu = { st: 'on', ts: 0, lt: 0, h: 0 }
  var FCLS = { 0: { n: 'Class CC', v: 600, max: 30, ir: 200, d: '13/32 × 1½ in' }, 1: { n: 'Class J', v: 600, max: 600, ir: 200, d: 'own size, no rejection of others' }, 2: { n: 'Class RK5', v: 600, max: 600, ir: 200, d: 'ferrule or knife blade, rejection feature' } }
  function fuMelt(v) { var m = v.mult; return m < 1.35 ? Infinity : (v.td ? 288 : 30) / (m * m - 1) }
  function fuLimit(v) {
    var If = v.fault * 1000, Ith = 12 * v.rate, pk = 2.3 * If, r = If <= Ith ? 1 : Math.min(1, Math.pow(Ith / If, 0.7) * (v.td ? 1.2 : 1))
    return { pk: pk, ip: pk * r, r: r, Ith: Ith }
  }
  function fuSvg() {
    var s = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="fu-sand" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#f3e6c8"/><circle cx="2" cy="2" r="1" fill="#d9c28f"/><circle cx="6" cy="5" r="1" fill="#d9c28f"/><circle cx="3" cy="7" r=".8" fill="#e8d5a8"/></pattern></defs>', i, k, necks = [200, 250, 300, 350]
    s += '<g data-p="label" data-ex="0,-14"><rect x="210" y="52" width="230" height="34" rx="4" fill="#fff" stroke="#94a3b8"/><text id="fu-l1" x="325" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="' + INK + '">CLASS J  TIME-DELAY</text><text id="fu-l2" x="325" y="81" text-anchor="middle" font-size="11" fill="' + INK + '">20 A   600 V AC   200 kA IR</text></g>'
    s += '<g data-p="fill" data-ex="0,12"><rect x="150" y="106" width="340" height="84" fill="url(#fu-sand)"/>' + T(160, 120, 'Silica sand filler', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="body" data-ex="0,-14"><rect x="120" y="92" width="400" height="14" fill="#cbd5e1" stroke="#64748b"/><rect x="120" y="190" width="400" height="14" fill="#cbd5e1" stroke="#64748b"/>' + T(380, 202, 'Tube (glass-melamine or ceramic)', { s: 10 }) + '</g>'
    s += '<g data-p="cap-l" data-ex="-44,0"><rect x="100" y="86" width="52" height="124" rx="6" fill="' + CU + '" stroke="' + CUD + '"/><rect x="108" y="86" width="6" height="124" fill="#e8a766"/>' + T(126, 226, 'End cap', { a: 'middle', s: 10, b: 1 }) + '</g>'
    s += '<g data-p="cap-r" data-ex="44,0"><rect x="488" y="86" width="52" height="124" rx="6" fill="' + CU + '" stroke="' + CUD + '"/><rect x="496" y="86" width="6" height="124" fill="#e8a766"/></g>'
    s += '<g data-p="element" data-ex="0,-30"><g id="fu-ribs">'
    for (i = 0; i < 2; i++) { var y = i ? 166 : 130; s += '<rect x="150" y="' + (y - 5) + '" width="250" height="10" fill="#d1d5db" stroke="#6b7280" stroke-width=".8"/>'; necks.forEach(function (xn) { s += '<polygon points="' + (xn - 10) + ',' + (y - 5) + ' ' + xn + ',' + (y - 1.5) + ' ' + (xn + 10) + ',' + (y - 5) + '" fill="#f3e6c8"/><polygon points="' + (xn - 10) + ',' + (y + 5) + ' ' + xn + ',' + (y + 1.5) + ' ' + (xn + 10) + ',' + (y + 5) + '" fill="#f3e6c8"/>' }) }
    s += '<rect x="396" y="130" width="8" height="40" fill="#d1d5db" stroke="#6b7280" stroke-width=".8"/><rect x="400" y="144" width="90" height="8" fill="#d1d5db" stroke="#6b7280" stroke-width=".8"/><rect x="150" y="124" width="6" height="48" fill="#d1d5db"/></g>'
    for (i = 0; i < 2; i++) necks.forEach(function (xn, kk) { s += '<ellipse id="fu-g' + i + kk + '" cx="' + xn + '" cy="' + (i ? 166 : 130) + '" rx="12" ry="9" fill="#ff5a00" opacity="0"/><rect id="fu-x' + i + kk + '" x="' + (xn - 5) + '" y="' + ((i ? 166 : 130) - 6) + '" width="10" height="12" fill="#3b3b3b" opacity="0"/>' })
    s += T(160, 150, 'Element (notched strip)', { s: 10, b: 1 }) + '<g id="fu-d1"></g><g id="fu-d2"></g></g>'
    s += '<g data-p="td" data-ex="10,38"><g id="fu-tdg"><polyline points="' + zigH(414, 168, 474, 168, 12, 7) + '" fill="none" stroke="#475569" stroke-width="2.4"/><rect x="472" y="160" width="14" height="16" fill="#9ca3af" stroke="#4b5563"/><rect x="404" y="148" width="12" height="24" fill="#d1d5db" stroke="#6b7280"/>' + T(414, 188, 'spring + solder link', { s: 9 }) + T(414, 160, 'Time-delay section', { s: 10, b: 1 }) + '</g></g>'
    s += '<g data-p="clip" data-ex="0,0"><rect x="100" y="238" width="440" height="152" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(320, 256, 'Current-limiting action: first half cycle of a short circuit', { a: 'middle', s: 11, b: 1 }) + '<path d="M120 374 H520 M120 374 V268" stroke="#64748b" fill="none"/>' + T(120, 387, '0', { a: 'middle', s: 10 }) + T(520, 387, '8.3 ms', { a: 'middle', s: 10 }) +
      '<path id="fu-pk" d="M120 374" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4" fill="none"/><path id="fu-ac" d="M120 374" stroke="' + RD + '" stroke-width="3" fill="none"/><text id="fu-ct" x="130" y="286" font-size="11" fill="' + INK + '"></text></g>'
    s += '<text x="30" y="36" font-size="14" font-weight="700" fill="' + INK + '">Cartridge fuse cutaway</text><text id="fu-st" x="632" y="28" text-anchor="end" font-size="12" fill="' + BL + '"></text></svg>'
    return s
  }
  PARTS.add({
    id: 'fuse', group: G, name: 'Fuse (cartridge, current-limiting)',
    tag: 'A deliberately weak link that melts and opens the circuit; the good ones squeeze a short circuit down before it reaches its peak.',
    keywords: 'fuse cartridge class J RK5 CC time delay fast acting current limiting let-through interrupting rating element link silica sand 240 never upsize',
    svg: fuSvg(),
    parts: [
      { id: 'label', name: 'Label (class and ratings)', what: 'Printed or stamped on the tube or the end cap: UL class (J, RK5, CC), ampere rating, voltage rating, interrupting rating and often "time-delay" or "fast acting".', does: 'The label is the part number for the job. It tells you what can replace it and what it will interrupt.', look: 'Match the class, the amperes and the voltage. A fuse can have a lower voltage rating than the system only if the code and listing allow it. Never go lower than the system voltage.', calc: 'Voltage rating ≥ system voltage; interrupting rating ≥ available fault current' },
      { id: 'body', name: 'Tube (barrel)', what: 'Glass-melamine, fiber or ceramic tube that contains the heat, pressure and arc of the operation.', does: 'Holds the sand and the element in place and resists the pressure of the gas generated when the element vaporizes.', look: 'Cracks, blistering or blackening of the tube are a sign of a poor connection or repeated overload. Replace.' },
      { id: 'cap-l', name: 'End cap (ferrule or blade), line side', what: 'Brass or copper cap crimped or soldered to the tube, with the element welded to it.', does: 'Provides the connection to the fuse clip or block. Poor clip tension or corroded caps cause heating, discoloration and sometimes premature opening.', look: 'A bluish, brown or melted cap or fuse clip means a loose or corroded connection. Fuse clips lose tension over time and need replacement.' },
      { id: 'cap-r', name: 'End cap, load side', what: 'The second cap on the other end.', does: 'Same job at the other end. Fuses have no polarity.', look: 'Compare both ends with an infrared thermometer under load. A hot end means a bad clip.' },
      { id: 'element', name: 'Element (fuse link)', what: 'One or more thin strips of silver or copper with deliberate narrow necks (notches) between wide sections.', does: 'Current heats the narrow necks the most, because they have less metal. At the neck, melting begins, and the arc that follows is divided among several necks in series. The number and shape of the necks set how fast it opens and the arc voltage.', look: 'You can see an element through a clear window on some small fuses. A blown fuse often shows a gap, soot or a melted section.', calc: 'Melting energy I²t is fixed by the geometry' },
      { id: 'fill', name: 'Silica sand filler', what: 'Clean quartz sand, tightly packed around the element.', does: 'The vaporized element makes an arc that is cooled and absorbed by the sand, which melts into a glassy material. This is what lets a fuse interrupt a very large fault in a very small space, and it is the reason current-limiting fuses work at 200,000 amps.', look: 'You cannot see it, but a fuse that is heavy and sealed has sand. Never open or repair a cartridge fuse.' },
      { id: 'td', name: 'Time-delay section (spring and solder link)', what: 'In a dual-element or time-delay fuse, a spring-loaded thermal cutout (a solder joint that melts at a set temperature) is in series with the short-circuit element.', does: 'A motor start surge of 5 to 8 times lasts a few seconds. The thermal cutout needs sustained heat, so the fuse rides through the surge. A sustained overload melts the solder and the spring pulls the link apart, while a short circuit is cleared by the notched elements.', look: 'Time-delay fuses are marked "time-delay" or "dual element". They must hold 500% of rating for at least 10 seconds.' , calc: 'Time-delay: hold 500% for at least 10 s' },
      { id: 'clip', name: 'Current-limiting (let-through) chart', what: 'A graph of one half cycle of a short circuit with and without the fuse.', does: 'A current-limiting fuse melts and arcs so fast that the current is forced to zero before it reaches the peak it would have had. The peak current actually let through is much smaller than the prospective (available) peak, so the energy and magnetic forces on the equipment are far lower.', look: 'The manufacturer gives peak let-through curves and I²t values for each fuse. They are used to check that downstream equipment can take it.', calc: 'Let-through peak = prospective peak × limiting factor' }
    ],
    controls: [
      { id: 'cls', label: 'Fuse class', type: 'select', val: 1, opts: [[0, 'Class CC (to 30 A)'], [1, 'Class J'], [2, 'Class RK5']] },
      { id: 'rate', label: 'Fuse rating', type: 'select', val: 60, opts: [[10, '10 A'], [20, '20 A'], [30, '30 A'], [60, '60 A'], [100, '100 A'], [200, '200 A']] },
      { id: 'td', label: 'Speed', type: 'select', val: 1, opts: [[0, 'Fast-acting'], [1, 'Time-delay']] },
      { id: 'mult', label: 'Current, multiple of rating', min: 0.5, max: 12, step: 0.05, val: 3, unit: '×' },
      { id: 'fault', label: 'Available fault current', min: 1, max: 200, step: 1, val: 10, unit: 'kA' },
      { id: 'sysv', label: 'System voltage', type: 'select', val: 480, opts: [[120, '120 V'], [240, '240 V'], [480, '480 V'], [600, '600 V'], [690, '690 V']] }
    ],
    calc: function (v) {
      var c = FCLS[v.cls], I = v.mult * v.rate, tm = fuMelt(v), L = fuLimit(v), over = v.rate > c.max, vv = v.sysv > c.v, ir = v.fault > c.ir
      var rows = [['Class', c.n + ': ' + c.v + ' V max, up to ' + c.max + ' A, ' + c.ir + ' kA IR', '', over || vv ? 'bad' : 'good'], ['Current', I, 'A'], ['Time to open (typical)', tm === Infinity ? 'Carries it; may open after a long time' : fmtT(tm), '', tm < 10 ? 'bad' : tm === Infinity ? 'good' : 'warn'],
        ['Prospective peak (fault)', L.pk, 'A'], ['Peak let-through (illustrative)', L.ip, 'A', L.r < 0.5 ? 'good' : 'warn'], ['Limiting', (L.r * 100).toFixed(0) + '% of the prospective peak' + (v.fault * 1000 <= L.Ith ? ' (not in the current-limiting range)' : ''), ''], ['Fuse fits the system?', vv ? 'No: system voltage above fuse rating' : over ? 'No: rating above class maximum' : ir ? 'No: fault above interrupting rating' : 'Yes', '', vv || over || ir ? 'bad' : 'good']]
      var notes = ['Open-time uses a simple I² t model; real fuses have a band. Use the manufacturer time-current curve to choose and to coordinate.', 'Let-through is a made-up smooth model (about 12 times rating threshold). Real values come from manufacturer peak let-through charts.']
      if (v.td && tm !== Infinity) notes.push('Time-delay: at 500% it must hold at least 10 seconds. Try 5 times to check.')
      if (!v.td) notes.push('Fast-acting fuses open quickly on overload and do not ride through motor starting surges.')
      if (v.cls === 2) notes.push('Class RK5 fuses are time-delay or fast, and let through more energy than RK1 or Class J. Check let-through if equipment has a short-circuit current rating.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - fu.lt)); if (t < fu.lt) dt = 0; fu.lt = t
      var tm = fuMelt(v), fast = v.mult >= 10 || tm < 0.2
      if (fu.st === 'on') { if (tm === Infinity) { fu.h += (Math.min(.45, (v.mult - 0.8) * .7) - fu.h) * Math.min(1, dt * 2) } else { var D = fast ? .9 : 1.2 + 3.2 * Math.log(1 + tm) / Math.LN10 / 3.5; fu.h += dt / D; if (fu.h >= 1) { fu.st = 'blown'; fu.ts = t } } }
      else if (fu.st === 'blown' && t - fu.ts > 2.6) { fu.st = 'on'; fu.h = 0 }
      var on = fu.st === 'on', ht = clamp(fu.h, 0, 1)
      for (var i = 0; i < 2; i++) for (var k = 0; k < 4; k++) { var g = (!on) ? 0 : clamp(ht * (0.8 + 0.2 * Math.sin(t * 3 + k * 1.7 + i)), 0, 1); set(svg, 'fu-g' + i + k, 'opacity', (on ? g * .85 : 0).toFixed(2)); set(svg, 'fu-x' + i + k, 'opacity', on ? 0 : 1) }
      set(svg, 'fu-tdg', 'opacity', v.td ? 1 : .22)
      var c = FCLS[v.cls], l1 = q(svg, 'fu-l1'), l2 = q(svg, 'fu-l2'); if (l1) l1.textContent = c.n.toUpperCase() + (v.td ? '  TIME-DELAY' : '  FAST-ACTING'); if (l2) l2.textContent = v.rate + ' A   ' + (v.cls === 2 && v.sysv <= 250 ? '250' : c.v) + ' V AC   ' + c.ir + ' kA IR'
      var st = q(svg, 'fu-st'); if (st) { st.textContent = on ? (ht > .6 ? 'Heating: necks glowing' : 'Closed, carrying ' + (v.mult * v.rate).toFixed(0) + ' A') : 'OPEN (blown): replace like for like'; st.setAttribute('fill', on ? BL : RD) }
      dots(svg, 'fu-d1', on ? [[104, 148], [150, 148], [150, 130], [400, 130], [400, 148], [540, 148]] : [], t, on, BL, 40 + v.mult * 14)
      dots(svg, 'fu-d2', on ? [[104, 148], [150, 148], [150, 166], [400, 166], [400, 148], [540, 148]] : [], t, on, BL, 40 + v.mult * 14)
      /* let-through chart */
      var L = fuLimit(v), A = 90, pts = [], pts2 = [], T0 = 8.333, x, r = L.r, tmelt = r >= 1 ? T0 : Math.asin(r) / Math.PI * T0, tarc = Math.min(T0 - tmelt, tmelt * 1.3 + 0.2), n
      for (n = 0; n <= 60; n++) { x = n / 60 * T0; pts.push((120 + x / T0 * 400).toFixed(1) + ',' + (374 - A * Math.sin(Math.PI * x / T0)).toFixed(1)) }
      for (n = 0; n <= 60; n++) { x = n / 60 * T0; var y; if (r >= 1) y = A * Math.sin(Math.PI * x / T0); else if (x <= tmelt) y = A * Math.sin(Math.PI * x / T0); else if (x <= tmelt + tarc) { var f = (x - tmelt) / tarc; y = A * r * (1 - f) * (1 - f * .2) } else y = 0; pts2.push((120 + x / T0 * 400).toFixed(1) + ',' + (374 - y).toFixed(1)) }
      set(svg, 'fu-pk', 'd', 'M' + pts.join(' L')); set(svg, 'fu-ac', 'd', 'M' + pts2.join(' L'))
      var ct = q(svg, 'fu-ct'); if (ct) ct.textContent = 'Prospective peak ' + (L.pk / 1000).toFixed(1) + ' kA (dashed), let-through ' + (L.ip / 1000).toFixed(1) + ' kA (red)'
    },
    formulas: [
      { name: 'Melting energy (I² t)', eq: 'I² × t = constant (for fast opening)', vars: 'I in amps, t in seconds; the constant belongs to the fuse', why: 'When opening takes only a few milliseconds, the heat has no time to leave the neck, so the energy needed to melt it is fixed. This means doubling the current cuts the time to a quarter.', ex: 'A fuse that melts at 10,000 A² s opens a 1000 A fault in 10 milliseconds, and a 2000 A fault in 2.5 milliseconds.' },
      { name: 'Prospective peak current', eq: 'I peak ≈ 1.41 × K × I rms,   K ≈ 1.6 for X/R of about 6.6', vars: 'K is the asymmetry factor, about 1.4 to 2 for typical systems; the maximum is about 2.3 when you combine 1.41 and 1.64', why: 'A fault on a mostly inductive circuit starts with a DC offset, so its first peak is bigger than the rms value suggests. The peak is what creates the mechanical force on bus bars.', ex: '50,000 A rms available: first peak up to about 115,000 A.' },
      { name: 'Time-delay requirement', eq: 'Time-delay: hold 500% of rating for at least 10 seconds', vars: 'Typical listing requirement for time-delay Class J, RK5 and CC fuses (8 s for some small sizes)', why: 'Motor locked rotor current is about 6 times full load for several seconds. A time-delay fuse can be sized near the motor current without nuisance blowing, and still protect against sustained overload and short circuit.', ex: 'A 20 A time-delay fuse must hold 100 A for at least 10 s.' },
      { name: 'Choosing the fuse', eq: 'Rating ≥ load requirement; voltage rating ≥ system volts; IR ≥ available fault', vars: 'And the rating protects the conductor, per NEC Article 240', why: 'A fuse has three jobs: carry the load, protect the wire, interrupt the fault. Standard sizes follow NEC 240.6(A). Motor circuits have their own rules in Article 430, with larger permitted ratings for time-delay fuses.', ex: '480 V system, 50 kA available: use a 600 V class with at least 100 kA IR, such as Class J, which has 200 kA.' },
      { name: 'Current-limiting definition', eq: 'Peak let-through < prospective peak', vars: 'Only above the fuse threshold current', why: 'A fuse is current-limiting only if the available current is high enough to melt the element within the first quarter cycle or so. Below that threshold the fuse acts like an ordinary delayed device.', ex: 'Threshold about 12 times rating in this model: a 100 A fuse starts limiting around 1,200 A.' }
    ],
    variations: [
      { name: 'Class J', text: '600 V, 0 to 600 A, 200 kA interrupting rating, current-limiting. Smaller than an RK fuse of the same rating, with its own dimensions so it cannot be mixed up with other classes: ferrule ends up to 60 A, blade ends above. Very popular on motor circuits and disconnects.', set: { cls: 1 } },
      { name: 'Class RK5 (and RK1)', text: 'Available at 250 V or 600 V, 0 to 600 A, 200 kA interrupting rating, current-limiting. They have a rejection feature to keep non-limiting Class H fuses out of blocks built for them. RK5 lets through more energy than RK1, which is the better limiter.', set: { cls: 2 } },
      { name: 'Class CC', text: '600 V, up to 30 A, 200 kA interrupting rating, current-limiting. Small (13/32 × 1½ inch) and used for control transformers, small motors and branch circuits. It is not interchangeable with 10 × 38 mm or midget fuses of lower rating.', set: { cls: 0, rate: 10 } },
      { name: 'Fast-acting versus time-delay', text: 'Fast-acting fuses react quickly to a small overload and protect sensitive equipment. Time-delay fuses ride through short surges, such as motor starting or transformer inrush, but still blow on sustained overload.', set: { td: 0 } },
      { name: 'Non-current-limiting fuses (Class H, plug fuses)', text: 'Class H "one-time" and "renewable" fuses have low interrupting ratings (10,000 A) and no current limiting. They are found on older panels. Replace them, or check the available fault current, before relying on them.' },
      { name: 'Short circuit', text: 'Set the multiple to 12 and the fault current to 100 kA to see the let-through chart flatten.', set: { mult: 12, fault: 100 } },
      { name: 'Fuse rating above class maximum or too little voltage', text: 'Try Class CC with a 100 A rating, or a 120 V rated device on 480 V. The "fits" row will flag it.', set: { cls: 0, rate: 100 } }
    ],
    field: [
      'Never replace a fuse with a larger one, a copper penny, a bit of foil or a wire. The fuse rating protects the conductor and the equipment. The next size up can overheat the wire.',
      'Match everything: class (J, RK5, CC), ampere rating, voltage rating, interrupting rating, and speed. A class H fuse is not an RK5.',
      'Test fuses with the power off. A good fuse reads near zero ohms across it; a blown fuse reads open (OL). Fuses in a live circuit can be checked with a voltmeter across the fuse: full voltage across a blown fuse, near zero across a good one.',
      'Pull fuses with an insulated puller, with the circuit off and proper PPE. Never pull a fuse under load.',
      'Check the clips: if a fuse end is discolored or the clip has lost tension, the connection is hot. Replace clips, and torque lugs.',
      'A fuse that blows repeatedly points to an overload, a failing motor or a ground fault. Find the cause instead of upsizing.',
      'In a 3-phase system, when one fuse blows, check the others and the motor. Single phasing can burn out a motor. Replace all three at once if the fuses are the same age and one opened on a fault.',
      'Check the label: look for a rejection feature and the interrupting rating (200 kA IR for these classes). Fuses with an indicator or open-fuse alarm are useful.'
    ],
    tour: [
      { title: 'What a fuse is', focus: ['body', 'element', 'label'], text: 'A fuse is a purposely weak piece of metal in a protective tube. If the current is too high for too long, it melts, and that opens the circuit. Once it has blown, it has to be replaced.', zoom: false },
      { title: 'The label', focus: ['label'], explode: 40, text: 'The label is the key information. It shows the class, such as J, RK5 or CC, the amp rating, the voltage rating, the interrupting rating, and whether it is fast-acting or time-delay. Replace a blown fuse only with one that matches in every one of those.' },
      { title: 'Tube and end caps', focus: ['body', 'cap-l', 'cap-r'], explode: 60, text: 'The tube holds everything together and contains the pressure of an interruption. The end caps are the electrical contacts. Current enters on one cap, goes through the element and leaves on the other. Hot or discolored caps point to a loose or corroded clip.' },
      { title: 'The element and the notches', focus: ['element'], explode: 60, text: 'Inside is a thin ribbon of silver or copper with narrow necks along it. The necks have less metal, so they heat most, and they melt first. A big fault makes all of them open at the same time, splitting the arc into several short ones in series.' },
      { title: 'The sand', focus: ['fill', 'element'], explode: 50, text: 'The element is surrounded by pure quartz sand. When the necks vaporize, the arc is cooled and absorbed by the sand, which melts into glass. That lets a small fuse safely clear a fault of 200 thousand amps.' },
      { title: 'Time-delay', focus: ['td'], explode: 50, text: 'A time-delay fuse adds a spring-loaded link held by solder. A brief motor starting surge does not heat the solder enough to let go, so the fuse stays whole. A sustained overload melts the solder and the spring pulls the link apart.' },
      { title: 'Current limiting', focus: ['clip'], explode: 0, text: 'A current-limiting fuse acts so fast that the fault current never reaches its prospective peak. The chart shows the dashed prospective current and the actual current in red. Less peak current means far less force and heat in the equipment.' },
      { title: 'Never upsize, and how to find a blown fuse', focus: ['label', 'element'], explode: 0, text: 'A fuse protects the wire, so putting in a larger one defeats the protection. To find a blown fuse, de-energize and test across it for continuity, or measure the voltage across it in a live circuit with a meter, where a blown fuse shows full voltage across it.' }
    ],
    summary: ['A fuse is a calibrated link that melts on overcurrent. It protects wire and equipment and is a one-time device.', 'Class J, RK5 and CC are current-limiting types with 200 kA interrupting rating.', 'Time-delay fuses ride through motor starting surges; fast-acting fuses do not.', 'Current-limiting fuses cut the peak of a short circuit. Sand cools and absorbs the arc.', 'Replace with the same class, rating, voltage and speed. Never upsize.'],
    quiz: [
      { q: 'A blown fuse is checked in a live circuit with a voltmeter across the fuse. What reads for a blown fuse?', opts: ['0 V', 'Full circuit voltage', 'Half voltage', 'Negative voltage'], a: 1, why: 'The open fuse is in series with the load, so the full voltage drops across the open gap.' },
      { q: 'Which statement describes a time-delay fuse?', opts: ['Opens instantly on any overload', 'Holds 500% of rating for at least about 10 seconds', 'Has no interrupting rating', 'Is only for DC'], a: 1, why: 'That is the listing definition and it is why they suit motor starting.' },
      { q: 'A 600 V system has 80 kA of fault current. Which is acceptable?', opts: ['Class H, 10 kA', 'Plug fuse', 'Class J, 200 kA IR', 'Any fuse'], a: 2, why: 'Class J is rated 600 V and 200 kA interrupting.' },
      { q: 'Fault current available is 60 kA rms, with a peak factor of 2.3. What is the prospective peak?', opts: ['60 kA', '85 kA', '138 kA', '14 kA'], a: 2, why: '60 kA × 2.3 = 138 kA.' },
      { q: 'A 20 A fuse keeps blowing on a 12 AWG copper circuit. What should you do?', opts: ['Use a 40 A fuse', 'Find the cause of the overload', 'Use a copper penny', 'Remove the fuse'], a: 1, why: 'The fuse is doing its job of protecting the conductor. Upsizing it defeats that protection; find the overload or fault.' }
    ],
    assume: ['Melting time uses a simple I² t law with two constants (fast 30, time-delay 288). Real fuses vary and are given as bands.', 'The let-through model (threshold 12 times rating, exponent 0.7) is illustrative, not from any manufacturer curve.', 'Class limits (CC 30 A, J and RK5 600 A, 600 V, 200 kA IR) are as published by major manufacturers; RK5 is also made in 250 V versions.', 'Peak factor 2.3 is a worst-case figure for X/R about 6.6; actual systems vary.'],
    refs: [
      { t: 'Eaton Bussmann: Class RK5 fuses (250 and 600 V, 0 to 600 A, 200 kA IR, time-delay at least 10 s at 500%)', u: 'https://www.eaton.com/in/en-us/catalog/fuses-and-fuse-holders/bussmann-series-class-rk5-fuses.html' },
      { t: 'Eaton Bussmann: Class CC fuses (600 V, 1/10 to 30 A, 200 kA IR, current limiting)', u: 'https://eaton.com/in/en-us/catalog/fuses-and-fuse-holders/bussmann-series-class-cc-fuses.html' },
      { t: 'UL 248 Low-voltage fuses (Class J: 600 V, 0 to 600 A, 200 kA; reference)' },
      { t: 'NFPA 70 (NEC 2023) Article 240 (240.4, 240.6, 240.60) and 110.9 Interrupting rating' }
    ]
  })

  /* ================= 6. SOLENOID ================= */
  var so = { gap: 12, lt: 0, heat: 0 }
  function soF(g, v) { return 40 / (1 + Math.pow(g / 2.5, 1.5)) * Math.pow(v.volts / 100, 2) }
  function soR(g, v) { return 1.5 + 0.25 * (12 - g) + v.load }
  function soFinal(v) {
    if (!v.on) return 12
    var g, tgt = 0
    for (g = 12; g >= 0; g -= 0.1) { if (soF(g, v) <= soR(g, v)) { tgt = g; break } }
    if (tgt > 0) tgt = Math.min(12, tgt + 0.1)
    if (v.jam) tgt = Math.max(tgt, Math.min(12, v.jamgap))
    return tgt
  }
  function soI(g, v) { return v.type ? 1 + 5 * g / 12 : 1 }
  var SOPX = 20
  function soFx(g) { return 60 + g * SOPX }
  function soFy(n) { return 380 - Math.min(n, 45) * 80 / 45 }
  function soIy(r) { return 380 - Math.min(r, 6.5) * 84 / 6.5 }
  PARTS.add({
    id: 'solenoid', group: G, name: 'Solenoid (linear, plunger type)',
    tag: 'A coil that pulls an iron plunger in with real force: the part that moves valve pins, door latches and relay armatures.',
    keywords: 'solenoid plunger armature stroke force air gap inrush holding current burnout valve door lock latch coil AC DC stop spring',
    svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
      '<g data-p="frame" data-ex="0,-26"><rect x="80" y="104" width="340" height="16" fill="' + FE + '" stroke="' + FED + '"/><rect x="80" y="240" width="340" height="16" fill="' + FE + '" stroke="' + FED + '"/><rect x="80" y="104" width="16" height="152" fill="' + FE + '" stroke="' + FED + '"/><path d="M404 104 H420 V166 H404 Z M404 194 H420 V256 H404 Z" fill="' + FE + '" stroke="' + FED + '"/>' + T(150, 116, 'Steel frame (flux return path)', { s: 10, b: 1 }) +
      '<path id="so-fl" d="M200 180 H400 V112 H88 V180 H170" fill="none" stroke="' + BL + '" stroke-width="2.5" stroke-dasharray="6 5" opacity="0"/></g>' +
      '<g data-p="coil" data-ex="0,-6"><rect id="so-c1" x="110" y="124" width="282" height="34" rx="3" fill="' + CU + '" stroke="' + CUD + '"/><rect id="so-c2" x="110" y="202" width="282" height="34" rx="3" fill="' + CU + '" stroke="' + CUD + '"/>' + winding(112, 126, 278, 30, 7, CUD) + winding(112, 204, 278, 30, 7, CUD) + T(250, 146, 'Coil winding', { a: 'middle', s: 11, b: 1, f: '#fff' }) + '<g id="so-smoke"></g></g>' +
      '<g data-p="stop" data-ex="-34,0"><rect x="96" y="158" width="74" height="44" fill="' + FED + '" stroke="#475569"/><polygon points="170,158 170,202 158,190 158,170" fill="' + FED + '" stroke="#475569" opacity="0"/>' + T(102, 184, 'Fixed stop', { s: 11, b: 1, f: '#fff' }) + T(102, 197, '(pole piece)', { s: 10, f: '#fff' }) + '</g>' +
      '<g data-p="spring" data-ex="0,36"><polyline id="so-sp" points="170,180 242,180" fill="none" stroke="#475569" stroke-width="2.4"/></g>' +
      '<g data-p="plunger" data-ex="0,-12"><g id="so-pl" transform="translate(0 0)"><rect x="170" y="162" width="140" height="36" fill="#a8b4c2" stroke="#475569"/><polygon points="170,162 182,162 170,172" fill="#7c8a9a"/><path d="M178 170 H300" stroke="#64748b" stroke-width="1" opacity=".5"/>' + T(190, 184, 'Plunger (armature)', { s: 11, b: 1 }) + '</g></g>' +
      '<g data-p="shaft" data-ex="30,0"><g id="so-sh" transform="translate(0 0)"><rect x="310" y="176" width="172" height="8" fill="#cbd5e1" stroke="#64748b"/><rect x="470" y="160" width="60" height="40" rx="4" fill="#bfdbfe" stroke="#2563eb"/>' + T(500, 185, 'Load', { a: 'middle', s: 11, b: 1 }) + T(500, 214, '(valve pin,', { a: 'middle', s: 10 }) + T(500, 226, 'door bolt)', { a: 'middle', s: 10 }) + '</g></g>' +
      '<g data-p="gap" data-ex="0,0"><text id="so-gt" x="170" y="265" font-size="11" font-weight="700" fill="' + RD + '"></text></g>' +
      '<g data-p="chartF" data-ex="0,0"><rect x="30" y="268" width="296" height="124" rx="6" fill="#fff" stroke="#cbd5e1"/>' + T(180, 283, 'Force versus air gap', { a: 'middle', s: 11, b: 1 }) + '<path d="M60 296 V380 H300" stroke="#64748b" fill="none"/><polyline id="so-fm" points="0,0" fill="none" stroke="' + BL + '" stroke-width="2.5"/><polyline id="so-fr" points="0,0" fill="none" stroke="' + RD + '" stroke-width="2"/><circle id="so-fk" cx="60" cy="380" r="5" fill="' + AMB + '" stroke="#fff" stroke-width="1.5"/>' +
      T(62, 292, 'N', { s: 10 }) + T(60, 390, '0', { a: 'middle', s: 10 }) + T(300, 390, '12 mm gap', { a: 'end', s: 10 }) + T(200, 311, 'Magnet pull', { s: 10, f: BL, b: 1 }) + T(200, 323, 'Spring + load', { s: 10, f: RD, b: 1 }) + '</g>' +
      '<g data-p="chartI" data-ex="0,0"><rect x="340" y="268" width="290" height="124" rx="6" fill="#fff" stroke="#cbd5e1"/>' + T(485, 283, 'Coil current versus air gap', { a: 'middle', s: 11, b: 1 }) + '<path d="M370 296 V380 H600" stroke="#64748b" fill="none"/><polyline id="so-ci" points="0,0" fill="none" stroke="' + GRN + '" stroke-width="2.5"/><circle id="so-ck" cx="370" cy="380" r="5" fill="' + AMB + '" stroke="#fff" stroke-width="1.5"/>' + T(372, 292, 'x holding', { s: 10 }) + T(370, 390, '0', { a: 'middle', s: 10 }) + T(600, 390, '12 mm gap', { a: 'end', s: 10 }) + '<text id="so-ct" x="480" y="323" font-size="10" font-weight="700" fill="' + INK + '"></text></g>' +
      '<text x="30" y="36" font-size="14" font-weight="700" fill="' + INK + '">Cutaway: plunger solenoid</text><text id="so-st" x="30" y="56" font-size="13" fill="' + BL + '"></text></svg>',
    parts: [
      { id: 'frame', name: 'Frame (housing and flux return)', what: 'A steel shell that surrounds the coil, usually with an end plate that has a hole for the plunger.', does: 'Completes the magnetic circuit. Flux leaves the plunger, passes through the frame and returns to the stop. It concentrates the field and shields it, so the pull is much larger than a bare coil would give.', look: 'Open-frame solenoids are cheaper and weaker. A tubular, fully enclosed frame gives more force for the same coil.' },
      { id: 'coil', name: 'Coil (winding on a bobbin)', what: 'Enamelled copper wire on a plastic bobbin, sized for 12, 24, 120 or 240 volts, AC or DC.', does: 'Current through the winding makes a magnetic field. The force goes with the square of the amp-turns, so more turns and more current give more pull. It also makes heat, and a continuous-duty coil is sized to dissipate it.', look: 'Voltage and type (AC or DC) and duty cycle (continuous or intermittent) are on the label. A burnt or blistered coil smells of varnish and usually reads open or has too little resistance on the meter.', calc: 'DC: I = V ÷ R. AC: current depends on the air gap' },
      { id: 'stop', name: 'Fixed stop (pole piece)', what: 'An iron core fixed in the frame that the plunger comes up against.', does: 'It is the other half of the magnet. It becomes a magnet when the coil is on, pulls the plunger in and stops it. The faces are shaped (flat, conical or stepped) to tune the force-stroke curve.', look: 'On AC solenoids this part has a shading ring (like a contactor), and a laminated design. Rust or dirt on the faces causes hum and weak pull.' },
      { id: 'plunger', name: 'Plunger (armature)', what: 'A moving iron slug that slides in the coil bore.', does: 'It is pulled toward the stop by the magnetic field. Stroke (travel) is the distance it moves. The pull is very small at the full open position and rises steeply as it gets close to the stop.', look: 'A sticky plunger from dirt, corrosion or a bent shaft is what makes AC solenoids burn out: the gap stays open, the current stays high.' },
      { id: 'spring', name: 'Return spring', what: 'A compression spring that pushes the plunger back out of the coil.', does: 'When the coil is turned off, there is no more magnetic force and the spring resets the device. It also sets the minimum pull needed to start motion. A stronger spring gives a quicker reset, but needs a stronger magnet.', look: 'A broken or weakened spring makes the plunger slow to return or stuck in. Valves may fail to close.' },
      { id: 'shaft', name: 'Shaft and load (valve pin, latch bolt)', what: 'A rod that carries the plunger motion out through the frame to whatever you are operating.', does: 'Door locks, water and gas valves, brake releases, starter solenoids and lock bolts all work this way. The load adds to the spring force the magnet has to overcome.', look: 'Worn shafts, a leaking seal on a valve, or a misaligned door strike causes the load to bind the plunger.' },
      { id: 'gap', name: 'Air gap (stroke position)', what: 'The distance between the plunger face and the stop.', does: 'The pull is strongest when the gap is smallest. Doubling the gap can cut the pull to a quarter or less. On AC coils, a big gap also means a small inductance and much higher current, which is why a jammed AC solenoid overheats.', look: 'If a plunger is left half way open (for example because of a jammed valve), an AC coil can burn out in minutes.', calc: 'Force roughly ∝ 1/gap² for a simple magnet' },
      { id: 'chartF', name: 'Force versus gap chart', what: 'The blue curve is the magnetic pull; the red line is spring plus load.', does: 'Where blue is above red, the plunger keeps moving in. Where blue drops below red, it stalls. A solenoid must have more pull than the load across its whole stroke, not just at the end.', look: 'Manufacturers publish a force-stroke curve for each model. Use the pull at the beginning of the stroke, not the number at the end.' },
      { id: 'chartI', name: 'Coil current versus gap chart', what: 'The green line shows coil current as the plunger moves in.', does: 'A DC coil draws the same current at any gap (only the force changes). An AC coil has high impedance when the iron closes the magnetic path and low impedance when the gap is open, so its current is high when open (inrush) and falls to a small holding value when seated.', look: 'This is the reason you never hold an AC plunger open by hand while energized, and why AC solenoids are chosen for a short duty with a free plunger.' }
    ],
    controls: [
      { id: 'type', label: 'Coil type', type: 'select', val: 0, opts: [[0, 'DC solenoid'], [1, 'AC solenoid']] },
      { id: 'on', label: 'Coil', type: 'select', val: 1, opts: [[0, 'De-energized'], [1, 'Energized']] },
      { id: 'volts', label: 'Applied voltage', min: 70, max: 115, step: 1, val: 100, unit: '% of rated' },
      { id: 'load', label: 'Load force on the plunger', min: 0, max: 25, step: 0.5, val: 1, unit: 'N' },
      { id: 'jam', label: 'Plunger condition', type: 'select', val: 0, opts: [[0, 'Moves freely'], [1, 'Jammed open']] },
      { id: 'jamgap', label: 'Gap if jammed', min: 0, max: 12, step: 0.5, val: 6, unit: 'mm' }
    ],
    calc: function (v) {
      var g = soFinal(v), seated = g < 0.15, Fm = soF(g, v), Rq = soR(g, v), Ir = soI(g, v) * (v.volts / 100), heat = v.on ? Ir * Ir : 0
      var rows = [['Coil', v.on ? 'Energized' : 'Off', '', v.on ? 'good' : ''], ['Plunger ends at gap', v.on ? g.toFixed(1) + ' mm' : '12 mm (spring)', '', v.on && !seated ? 'warn' : 'good'], ['Magnet pull at that gap', Fm, 'N'], ['Spring + load there', Rq, 'N'],
        ['Result', !v.on ? 'Spring returns it open' : seated ? 'Pulls in and seats' : v.jam ? 'Jammed open at ' + g.toFixed(1) + ' mm' : 'Stalls at ' + g.toFixed(1) + ' mm (too much load)', '', !v.on || seated ? 'good' : 'bad'],
        ['Coil current vs holding', v.on ? Ir.toFixed(2) + ' ×' : '0', '', v.on && v.type && Ir > 2 ? 'bad' : ''], ['Coil heating vs rated', heat.toFixed(1) + ' ×', '', heat > 3 ? 'bad' : heat > 1.3 ? 'warn' : 'good']]
      var notes = ['Force curve is an illustrative shape (about 40 N seated at rated voltage, falling quickly with gap). Use the force-stroke curve in the datasheet of your solenoid.']
      if (v.on && v.type && !seated) notes.push('AC coil with the plunger not seated: current is several times the holding current, so the coil gets many times hotter. Burn out in minutes is common.')
      if (v.on && !v.type && !seated) notes.push('A DC coil draws the same current whether the plunger is in or out, so jamming does not raise the current, but the load is not moved and the coil may still overheat if it is intermittent-duty.')
      if (v.on && v.volts < 85) notes.push('Low voltage: pull drops with the square of voltage. 80% voltage gives about 64% of the force.')
      if (v.on && seated) notes.push('Seated: a good iron-to-iron seal. DC coils then hold with a very small power; AC coils settle to the low sealed current.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var dt = Math.max(0, Math.min(.1, t - so.lt)); if (t < so.lt) dt = 0; so.lt = t
      var tg = soFinal(v), df = tg - so.gap, step = (v.on ? 70 : 90) * dt + (dt ? 0 : 99); so.gap += Math.abs(df) < step ? df : Math.sign(df) * step
      var g = clamp(so.gap, 0, 12), xf = 170 + g * 6, shift = g * 6
      set(svg, 'so-pl', 'transform', 'translate(' + shift.toFixed(1) + ' 0)'); set(svg, 'so-sh', 'transform', 'translate(' + shift.toFixed(1) + ' 0)')
      set(svg, 'so-sp', 'points', g < 0.3 ? '170,180 172,180' : zigH(170, 180, xf, 180, Math.max(2, Math.round(g * 1.6)), 7))
      set(svg, 'so-fl', 'd', 'M' + (xf + 30) + ' 180 H400 V112 H88 V180 H' + xf); set(svg, 'so-fl', 'opacity', v.on ? Math.min(.95, .35 + Math.pow(v.volts / 100, 2) * .5).toFixed(2) : '0'); set(svg, 'so-fl', 'stroke-dashoffset', (-t * 20).toFixed(1))
      var Ir = soI(g, v) * (v.volts / 100), heat = v.on ? Ir * Ir : 0; so.heat += (heat - so.heat) * Math.min(1, dt * 1.5 + (dt ? 0 : 1))
      var hk = clamp((so.heat - 1) / 6, 0, 1), col = 'rgb(' + Math.round(201 + (239 - 201) * hk) + ',' + Math.round(123 + (68 - 123) * hk) + ',' + Math.round(58 + (68 - 58) * hk) + ')'; set(svg, 'so-c1', 'fill', col); set(svg, 'so-c2', 'fill', col)
      var sm = q(svg, 'so-smoke'); if (sm) { var h = ''; if (so.heat > 6) for (var k = 0; k < 4; k++) { var ph = (t * .5 + k / 4) % 1; h += '<circle cx="' + (200 + k * 40 + Math.sin(t * 2 + k) * 8).toFixed(1) + '" cy="' + (118 - ph * 40).toFixed(1) + '" r="' + (6 + ph * 8).toFixed(1) + '" fill="#6b7280" opacity="' + (0.5 * (1 - ph)).toFixed(2) + '"/>' } sm.innerHTML = h }
      var gt = q(svg, 'so-gt'); if (gt) { gt.textContent = g > 0.3 ? 'gap ' + g.toFixed(1) + ' mm' : ''; gt.setAttribute('x', (170 + g * 3 - 20).toFixed(0)) }
      var st = q(svg, 'so-st'); if (st) { st.textContent = !v.on ? 'De-energized: spring holds the plunger out' : g < .15 ? 'Pulled in, seated' : (so.heat > 6 ? 'JAMMED: coil overheating (AC inrush current)' : Math.abs(df) < .01 ? 'Stopped short of the stop' : 'Moving'); st.setAttribute('fill', so.heat > 6 ? RD : BL) }
      var pts = [], pr = [], pc = [], n; for (n = 0; n <= 24; n++) { var gg = n / 2; pts.push(soFx(gg).toFixed(1) + ',' + soFy(soF(gg, v)).toFixed(1)); pr.push(soFx(gg).toFixed(1) + ',' + soFy(soR(gg, v)).toFixed(1)); pc.push((370 + gg * 19.2).toFixed(1) + ',' + soIy(soI(gg, v) * (v.volts / 100)).toFixed(1)) }
      set(svg, 'so-fm', 'points', pts.join(' ')); set(svg, 'so-fr', 'points', pr.join(' ')); set(svg, 'so-ci', 'points', pc.join(' '))
      set(svg, 'so-fk', 'cx', soFx(g).toFixed(1)); set(svg, 'so-fk', 'cy', soFy(soF(g, v)).toFixed(1)); set(svg, 'so-ck', 'cx', (370 + g * 19.2).toFixed(1)); set(svg, 'so-ck', 'cy', soIy(soI(g, v) * (v.volts / 100)).toFixed(1))
      var ct = q(svg, 'so-ct'); if (ct) ct.textContent = v.type ? 'AC: ' + soI(g, v).toFixed(1) + ' × holding at this gap' : 'DC: same current at any gap'
    },
    formulas: [
      { name: 'Magnet pull (idealized)', eq: 'F ≈ (N × I)² × k ÷ gap²', vars: 'N turns, I amps, k a constant of geometry', why: 'The pull depends on the amp-turns squared and falls with the square of the gap. Real solenoids flatten the curve with shaped pole faces, but the trend holds: the force is much bigger when seated than when open.', ex: 'Halve the gap and the pull is about four times as large. Halve the voltage and the pull is about a quarter.' },
      { name: 'DC coil current and power', eq: 'I = V ÷ R   P = V² ÷ R', vars: 'R measured at the coil with power off', why: 'In steady state a DC coil is just a resistor. Heat is constant whether or not the plunger moves, and rises with the square of the voltage. As the coil heats, copper resistance rises about 0.4% per degree C, so the current and the force fall.', ex: '24 V coil with 57.6 ohms: 0.417 A and 10 W.' },
      { name: 'AC coil current', eq: 'I = V ÷ Z   Z = √(R² + X²)   X = 2π f L', vars: 'L changes strongly with the air gap', why: 'With the gap open, inductance is low, impedance is low, and current is large (inrush). Seated, the inductance is much higher, so current falls. A plunger that cannot seat keeps the inrush current flowing.', ex: 'A coil that draws 0.25 A seated may draw 1.5 A with the plunger fully out, six times the current and 36 times the heat.' },
      { name: 'Work done in one stroke', eq: 'W = F average × stroke', vars: 'Newtons times meters gives joules', why: 'Energy supplied by the coil is the limit of what a solenoid can do. A long stroke needs a bigger solenoid than a short stroke with the same force.', ex: '10 N average over 12 mm: 0.12 J.' },
      { name: 'Duty cycle', eq: 'Duty = on time ÷ (on time + off time)', vars: 'Intermittent-duty coils are rated for a duty cycle, such as 25%', why: 'Many solenoids are smaller and cheaper because they are rated only for short pulses. Energizing them continuously makes them overheat.', ex: 'A solenoid rated 25% duty with 10 s maximum on-time: on for 10 s, off for 30 s.' }
    ],
    variations: [
      { name: 'DC versus AC solenoids', text: 'DC coils are quiet and draw constant current, so a jammed plunger does not burn the coil out from inrush. AC coils use laminated iron and a shading ring, and draw high inrush when the plunger is open. Many AC designs have faster pulling force but must be allowed to seat.', set: { type: 1 } },
      { name: 'Valve solenoids (water, gas, hydraulic)', text: 'A direct-acting valve uses the plunger to open the seat directly. A pilot-operated valve uses a small solenoid to open a pilot port and uses line pressure to move a larger diaphragm, so a small coil can control a large valve. Normally closed valves close on loss of power; normally open valves open.' },
      { name: 'Door lock and latch solenoids', text: 'A fail-secure lock keeps the door locked without power; a fail-safe (mag lock style) releases when power is lost. Fire codes decide which one is permitted. Look for voltage drop in long cable runs when a lock does not pull in.' },
      { name: 'Starter solenoid and contactor', text: 'A starter solenoid is a heavy-duty relay: it pulls a plunger that closes big contacts for the starter motor. A contactor is the AC cousin, with a hinged or straight-acting armature.' },
      { name: 'Latching and proportional solenoids', text: 'Latching solenoids use a permanent magnet to hold the plunger without power. Proportional solenoids give a force that follows the current, for hydraulic control.' },
      { name: 'Jammed AC solenoid', text: 'Set coil type to AC, plunger to jammed open at 6 mm and watch the heating. This is the typical way AC solenoids die.', set: { type: 1, jam: 1, on: 1 } },
      { name: 'Too much load', text: 'Increase the load to 7 newtons on a DC solenoid and see the plunger stall short of the stop.', set: { load: 7, jam: 0 } }
    ],
    field: [
      'Measure the coil with the power off and disconnected. DC coils read a steady resistance (a few ohms to a few hundred ohms); open means OL, and a reading far below the nameplate suggests shorted turns.',
      'Verify the voltage at the coil while it is energized. A lock or valve that does not pull in may be caused by voltage drop in a long run of small wire, not by the solenoid.',
      'A coil that is hot to the touch, discolored or smells of varnish is overheating. Check voltage, duty cycle, and that the plunger moves freely and seats fully.',
      'On an AC solenoid, a hum or buzz means dirty stop faces or a broken shading ring. Clean faces and look for rust. Never run an AC coil with the plunger removed or blocked.',
      'A DC solenoid across a switch or transistor needs a flyback diode or varistor. Without one, you get big voltage spikes when it turns off, and contact or transistor damage.',
      'Check polarity and orientation on valves: some have a flow direction arrow, and a solenoid mounted upside down can leave the plunger stuck.',
      'Safety: solenoid valves may be controlling hazardous gas, steam or hydraulic oil. Isolate and relieve pressure before you disconnect or remove a coil or valve body. Lock out energy.'
    ],
    tour: [
      { title: 'What a solenoid is', focus: ['coil', 'plunger', 'shaft'], text: 'A solenoid is a coil of wire with an iron plunger that slides inside it. When the coil is energized, the plunger is pulled in, and that motion can push a valve open, release a latch, or close contacts.', zoom: false },
      { title: 'The coil', focus: ['coil'], explode: 50, text: 'Many turns of copper wire on a bobbin make the magnetic field. Voltage and type, AC or DC, are on the label. The coil also makes heat, so duty cycle matters.' },
      { title: 'Frame and stop', focus: ['frame', 'stop'], explode: 60, text: 'A steel frame wraps the coil and gives the flux a return path. The fixed stop at one end becomes a magnet and catches the plunger. Together they make a magnetic circuit with one air gap.' },
      { title: 'The plunger and the stroke', focus: ['plunger', 'gap'], explode: 50, text: 'The plunger moves toward the stop, and the distance it travels is called the stroke. The pull is weak when the gap is wide and strong when the gap is small. A solenoid has to beat its load across the whole stroke.' },
      { title: 'Spring and load', focus: ['spring', 'shaft'], explode: 60, text: 'A spring pushes the plunger back out when power is off. The shaft carries the motion to the load, which might be a valve pin or a door bolt. The spring and the load together are what the magnet has to overcome.' },
      { title: 'Force versus gap', focus: ['chartF'], explode: 0, text: 'The blue curve is the magnet pull and the red line is the spring plus load. If the blue curve stays above the red line all the way, the solenoid pulls in. Raise the load and you can see it stall part way.' },
      { title: 'Inrush and holding current', focus: ['chartI', 'gap'], explode: 0, text: 'A DC coil draws the same current at any gap. An AC coil draws a high inrush current while the plunger is out, and a small holding current once it is seated. If it never seats, the coil keeps drawing inrush current.' },
      { title: 'How it fails and how to spot it', focus: ['coil', 'plunger'], explode: 20, text: 'A jammed AC solenoid overheats and burns out, often with a smell of hot varnish. Check the coil resistance with power off, check voltage at the coil while it is energized, and make sure the plunger moves freely and seats.' }
    ],
    summary: ['A solenoid turns coil current into a straight line pull.', 'Pull is strongest when the plunger is seated and falls fast as the air gap opens.', 'The magnet must beat spring plus load over the whole stroke.', 'AC coils draw high inrush when the plunger is open and will burn out if it jams. DC coils do not.', 'Use a flyback diode on a DC solenoid.'],
    quiz: [
      { q: 'What usually kills an AC solenoid when its plunger jams open?', opts: ['Low voltage', 'High inrush current heating the coil', 'Too little force', 'Spring failure'], a: 1, why: 'The open gap leaves impedance low, so inrush-level current flows continuously.' },
      { q: 'A solenoid gap is cut from 4 mm to 2 mm. Using the simple model F ∝ 1/gap², the pull becomes…', opts: ['Half', 'Double', 'Four times', 'Unchanged'], a: 2, why: 'Halving the gap raises the force by a factor of four in the idealized model.' },
      { q: 'A 24 V DC solenoid coil measures 48 ohms. What power does it use on 24 V?', opts: ['0.5 W', '12 W', '24 W', '1152 W'], a: 1, why: 'P = V² ÷ R = 576 ÷ 48 = 12 W.' },
      { q: 'Voltage on a solenoid drops to 80%. About how much force is left (idealized)?', opts: ['80%', '64%', '40%', '100%'], a: 1, why: 'Force goes with the square of the voltage, so 0.8² = 0.64.' },
      { q: 'Which parts of the magnetic circuit are fixed?', opts: ['Plunger and shaft', 'Frame and stop', 'Spring and load', 'Shaft and frame'], a: 1, why: 'The frame and stop hold still. The plunger and shaft move.' }
    ],
    assume: ['Force-stroke curve is a simple illustrative shape with 40 N seated at rated voltage. Real curves depend on the pole face design.', 'AC coil current is modeled as rising linearly from the sealed value to 6 times at the full 12 mm gap. Real solenoids vary from 3 to 10 times.', 'DC current is constant (inductance ignored in steady state).', 'Heating is shown as the square of the current ratio, ignoring the thermal time constant.'],
    refs: [
      { t: 'Power & Motion: Why solenoid coils on hydraulic valves burn out (AC inrush vs holding current, unseated plunger, DC contrast)', u: 'https://powermotiontech.com/hydraulics-at-work/article/21884598/why-solenoid-coils-on-hydraulic-valves-burnout' },
      { t: 'Force-versus-gap curve and the 6x inrush figure are illustrative, not from a specific datasheet' }
    ]
  })

  /* ================= 7. THREE-WAY AND FOUR-WAY SWITCHING ================= */
  function twState(v) {
    var k1 = v.sw1, k2 = v.mid === 2 ? 1 - k1 : k1, on = k2 === v.sw2
    return { k1: k1, k2: k2, on: on }
  }
  function twY(k) { return k ? 250 : 170 }
  function twBucket(x) { return x < 100 ? 0 : x < 170 ? 1 : x < 262 ? 2 : x < 340 ? 3 : x < 432 ? 2 : x < 512 ? 4 : 5 }
  function twScrew(x, y, col) { return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + col + '" stroke="#0f172a" stroke-width="1.5"/><path d="M' + (x - 4) + ' ' + y + ' H' + (x + 4) + '" stroke="#0f172a" stroke-width="1.5"/>' }
  PARTS.add({
    id: 'three-four-way', group: G, name: 'Three-way and four-way switching',
    tag: 'Control one light from two places with two 3-way switches, and from three or more places by adding 4-way switches in the middle.',
    keywords: 'three way four way 3-way 4-way switch traveler common stairway hallway light switch loop 404.2 neutral at switch SPDT DPDT reversing',
    svg: '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">' +
      '<g data-p="source" data-ex="-12,-8"><path id="t-hot" d="M70 110 H80 V210 H98" stroke="#111" stroke-width="4" fill="none" stroke-linejoin="round"/><path id="t-neu" d="M45 134 V340 H560 V286" stroke="#94a3b8" stroke-width="4" fill="none" stroke-linejoin="round"/><g id="t-box" transform="translate(0 0)"><rect x="20" y="86" width="52" height="48" rx="6" fill="#fef3c7" stroke="' + AMB + '" stroke-width="1.5"/>' + T(46, 107, '120 V', { a: 'middle', b: 1, s: 12 }) + T(46, 123, 'source', { a: 'middle', s: 11 }) + '</g>' + T(95, 105, 'hot (black)', { s: 11, b: 1 }) + T(60, 332, 'neutral (white)', { s: 11, b: 1 }) + '<g id="t-d0"></g></g>' +
      '<g data-p="sw1" data-ex="-18,0"><rect x="92" y="140" width="78" height="140" rx="8" fill="#f8fafc" stroke="' + DK + '" stroke-width="2"/>' + T(131, 296, '3-way switch 1', { a: 'middle', b: 1, s: 12 }) + '<line id="t-b1" x1="98" y1="210" x2="162" y2="170" stroke="' + CU + '" stroke-width="5" stroke-linecap="round"/>' + twScrew(162, 170, '#d4a017') + twScrew(162, 250, '#d4a017') + twScrew(98, 210, '#1f2937') + '<rect id="t-tg1" x="122" y="186" width="16" height="26" rx="4" fill="' + DK + '"/><g id="t-d1"></g></g>' +
      '<g data-p="travelers" data-ex="0,34"><path d="M165 170 H265 M335 170 H435" stroke="' + RD + '" stroke-width="4" fill="none"/><path d="M165 250 H265 M335 250 H435" stroke="#111" stroke-width="4" fill="none"/><path id="t-bp1" d="M265 170 H335" stroke="' + RD + '" stroke-width="4"/><path id="t-bp2" d="M265 250 H335" stroke="#111" stroke-width="4"/>' + T(215, 160, 'traveler 1', { a: 'middle', b: 1, s: 11, f: RD }) + T(215, 272, 'traveler 2', { a: 'middle', b: 1, s: 11 }) + T(385, 160, 'traveler 1', { a: 'middle', b: 1, s: 11, f: RD }) + T(385, 272, 'traveler 2', { a: 'middle', b: 1, s: 11 }) + '<g id="t-d2"></g></g>' +
      '<g data-p="fourway" data-ex="0,-38"><rect id="t-4b" x="262" y="140" width="78" height="140" rx="8" fill="#f8fafc" stroke="' + DK + '" stroke-width="2"/>' + T(301, 296, '4-way switch', { a: 'middle', b: 1, s: 12 }) + T(272, 156, 'IN', { s: 10 }) + T(318, 156, 'OUT', { s: 10 }) + '<line id="t-fa" x1="268" y1="170" x2="332" y2="170" stroke="' + CU + '" stroke-width="5" stroke-linecap="round"/><line id="t-fb" x1="268" y1="250" x2="332" y2="250" stroke="' + CU + '" stroke-width="5" stroke-linecap="round"/>' + twScrew(268, 170, '#d4a017') + twScrew(268, 250, '#d4a017') + twScrew(332, 170, '#d4a017') + twScrew(332, 250, '#d4a017') + '<text id="t-4t" x="301" y="214" text-anchor="middle" font-size="11" fill="' + INK + '"></text><g id="t-d3"></g></g>' +
      '<g data-p="sw2" data-ex="18,0"><rect x="432" y="140" width="78" height="140" rx="8" fill="#f8fafc" stroke="' + DK + '" stroke-width="2"/>' + T(471, 296, '3-way switch 2', { a: 'middle', b: 1, s: 12 }) + '<line id="t-b2" x1="502" y1="210" x2="438" y2="170" stroke="' + CU + '" stroke-width="5" stroke-linecap="round"/>' + twScrew(438, 170, '#d4a017') + twScrew(438, 250, '#d4a017') + twScrew(502, 210, '#1f2937') + '<rect id="t-tg2" x="462" y="186" width="16" height="26" rx="4" fill="' + DK + '"/><g id="t-d4"></g></g>' +
      '<g data-p="commonT" data-ex="0,-28"><circle cx="98" cy="210" r="13" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="3 3"/><circle cx="502" cy="210" r="13" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="3 3"/>' + T(98, 236, 'COM', { a: 'middle', b: 1, s: 11 }) + T(502, 236, 'COM', { a: 'middle', b: 1, s: 11 }) + T(98, 190, 'black', { a: 'middle', s: 10 }) + T(502, 190, 'black', { a: 'middle', s: 10 }) + '</g>' +
      '<g data-p="lamp" data-ex="22,0"><path d="M502 210 H560 V234" stroke="#111" stroke-width="4" fill="none"/><circle id="t-glow" cx="560" cy="260" r="46" fill="#fde047" opacity="0"/><circle id="t-bulb" cx="560" cy="260" r="26" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/><path d="M548 270 q12 -30 24 0" fill="none" stroke="#94a3b8" stroke-width="2"/><rect x="548" y="284" width="24" height="14" rx="2" fill="#94a3b8"/>' + T(560, 318, 'Lamp', { a: 'middle', b: 1, s: 12 }) + '<g id="t-d5"></g></g>' +
      '<text x="30" y="36" font-size="14" font-weight="700" fill="' + INK + '">Three-way and four-way switch circuit</text><text id="t-st" x="30" y="56" font-size="13" fill="' + BL + '"></text></svg>',
    parts: [
      { id: 'source', name: 'Supply: hot feed and neutral', what: 'The 120 volt source. The hot (ungrounded) conductor goes to the first switch common, and the neutral goes straight to the lamp.', does: 'Only the hot conductor is switched. NEC 404.2(A) requires that three-way and four-way switches break only the ungrounded conductor. A neutral is also normally required at the switch location for smart switches and electronic controls (404.2(C)).', look: 'In a typical house, power can come in at the first switch box or at the light fixture box (a "switch loop"). Both layouts are in Explore. Black is the usual hot color, white is the neutral. A white wire used as a hot in a switch loop must be re-marked with black or red tape (the code allows it in cable assemblies at the switch).' },
      { id: 'sw1', name: 'Three-way switch (first)', what: 'A single-pole, double-throw (SPDT) switch with three terminals: one common and two travelers. It has no ON or OFF marking.', does: 'Connects the common to one traveler or the other. By itself it cannot turn a light off or on, but the pair of switches together can: a change in either one reverses the result.', look: 'The common terminal is a different color (usually black or dark) from the two brass traveler screws. Metered with an ohmmeter, common-to-one-traveler is closed and the other is open, and they swap when you flip it.' },
      { id: 'commonT', name: 'Common terminals (black screws)', what: 'On each 3-way switch the common is the terminal that goes to the "outside": the hot feed on switch 1 and the switch leg to the lamp on switch 2.', does: 'Identify the common and you can wire any 3-way. Mixing up a common and a traveler is the most frequent 3-way wiring mistake. The result is a light that works from one switch only, or trips a breaker when you operate a switch.', look: 'Use a meter or a continuity tester to find the common: it is the terminal that has continuity to a different terminal in each toggle position.' },
      { id: 'travelers', name: 'Travelers (two conductors)', what: 'Two conductors running between the two 3-way switches (through any 4-way switches in between). In a 3-wire cable with ground they are the red and the black.', does: 'Each traveler is a path from switch 1 to switch 2. Switch 1 chooses which one gets the hot; switch 2 picks which one to listen to. The lamp is on only if they pick the same traveler.', look: 'In the typical 14/3 or 12/3 cable, black and red are the travelers or the hot and one traveler depending on layout, and white is neutral. Always trace and test rather than assume colors.' },
      { id: 'fourway', name: 'Four-way switch (optional, in the middle)', what: 'A double-pole, double-throw switch with four terminals: two in and two out, internally wired either straight through or crossed.', does: 'In one position it passes the travelers straight through; in the other it swaps them. Swapping the travelers reverses the logic, so flipping it toggles the lamp like any other switch. Any number of 4-way switches can be placed between the two 3-ways.', look: 'Four traveler screws (and a green ground screw). Brass screws only, with no black common. The in pair and out pair are marked on some models; wire them as pairs, with in-pair from one side and out-pair to the other.' },
      { id: 'sw2', name: 'Three-way switch (last)', what: 'The second 3-way switch, with its common connected toward the lamp.', does: 'Chooses which traveler is connected to the lamp. The lamp is energized only if that traveler is carrying the hot.', look: 'Same hardware as the first switch. Do not install a 3-way as a single-pole; you may be able to use one as a single-pole with a traveler left unused, but check the labeling.' },
      { id: 'lamp', name: 'Lamp (load)', what: 'The light fixture and the switch leg that feeds it, with the neutral return.', does: 'The lamp only sees the hot when the path through both switches (and any 4-way) is closed. Current is the same everywhere in the loop: the lamp watts divided by 120 volts.', look: 'A lamp that is always on or always off, or that comes on dim when the other switch is off, suggests a miswired traveler, bad switch or a neutral problem.' }
    ],
    controls: [
      { id: 'sw1', label: 'Switch 1 position', type: 'select', val: 0, opts: [[0, 'Up: common to traveler 1'], [1, 'Down: common to traveler 2']] },
      { id: 'mid', label: 'Middle switch', type: 'select', val: 0, opts: [[0, 'None (two 3-ways only)'], [1, '4-way, straight'], [2, '4-way, crossed']] },
      { id: 'sw2', label: 'Switch 2 position', type: 'select', val: 0, opts: [[0, 'Up: common to traveler 1'], [1, 'Down: common to traveler 2']] },
      { id: 'lay', label: 'Where the power enters', type: 'select', val: 0, opts: [[0, 'At the first switch box'], [1, 'At the light box (switch loop)']] },
      { id: 'watts', label: 'Lamp load', min: 0, max: 300, step: 5, val: 60, unit: 'W' }
    ],
    calc: function (v) {
      var s = twState(v), I = v.watts / 120
      var rows = [['Switch 1 passes the hot to', 'traveler ' + (s.k1 + 1), ''], ['Middle switch', v.mid === 0 ? 'none' : v.mid === 1 ? 'straight: traveler stays ' + (s.k1 + 1) : 'crossed: traveler becomes ' + (s.k2 + 1), ''], ['Switch 2 is listening to', 'traveler ' + (v.sw2 + 1), ''],
        ['Circuit complete?', s.on ? 'Yes' : 'No: the hot reaches switch 2 on the wrong traveler', '', s.on ? 'good' : 'warn'], ['Lamp', s.on ? 'ON' : 'OFF', '', s.on ? 'good' : ''], ['Load current at 120 V', s.on ? I : 0, 'A'],
        ['Switches in series', 2 + (v.mid ? 1 : 0), ''], ['Flip any one switch', 'toggles the lamp', '']]
      var notes = ['Check the rule: the lamp is on when switch 1\'s traveler (after any 4-way crossing) equals switch 2\'s. Change any single switch and the result inverts. That is the whole trick.']
      if (v.lay === 1) notes.push('Power at the light: the hot runs from the light box to switch 1 and the switch leg returns from switch 2 to the light. Neutral is already at the light but, per NEC 404.2(C), a neutral must be available at the switch locations for most new lighting circuits.')
      if (v.mid) notes.push('A 4-way switch swaps the two travelers or passes them straight. With several 4-way switches, the number of crossed ones decides the polarity.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var s = twState(v), y1 = twY(s.k1), y2 = twY(s.k2), ys2 = twY(v.sw2), i
      set(svg, 't-b1', 'y2', y1); set(svg, 't-b2', 'y2', ys2); set(svg, 't-tg1', 'y', v.sw1 ? 214 : 182); set(svg, 't-tg2', 'y', v.sw2 ? 214 : 182)
      set(svg, 't-fa', 'y2', v.mid === 2 ? 250 : 170); set(svg, 't-fb', 'y2', v.mid === 2 ? 170 : 250)
      set(svg, 't-bp1', 'opacity', v.mid ? 0 : 1); set(svg, 't-bp2', 'opacity', v.mid ? 0 : 1); set(svg, 't-4b', 'stroke-dasharray', v.mid ? '' : '5 4'); set(svg, 't-4b', 'opacity', v.mid ? 1 : .45)
      var f4 = q(svg, 't-fa'); if (f4) { f4.setAttribute('opacity', v.mid ? 1 : 0); set(svg, 't-fb', 'opacity', v.mid ? 1 : 0) }
      var t4 = q(svg, 't-4t'); if (t4) t4.textContent = v.mid === 0 ? '(not installed)' : v.mid === 1 ? 'straight' : 'crossed'
      /* source layout */
      if (v.lay === 1) { set(svg, 't-hot', 'd', 'M570 110 H80 V210 H98'); set(svg, 't-neu', 'd', 'M595 134 V340 H560 V286'); set(svg, 't-box', 'transform', 'translate(550 0)') }
      else { set(svg, 't-hot', 'd', 'M70 110 H80 V210 H98'); set(svg, 't-neu', 'd', 'M45 134 V340 H560 V286'); set(svg, 't-box', 'transform', 'translate(0 0)') }
      /* lamp */
      set(svg, 't-glow', 'opacity', s.on ? Math.min(.8, .25 + v.watts / 300 * .55).toFixed(2) : 0); set(svg, 't-bulb', 'fill', s.on ? '#fef08a' : '#f1f5f9')
      /* current path with buckets */
      var segs = [{ b: 0, p: v.lay === 1 ? [[570, 110], [80, 110], [80, 210], [98, 210]] : [[70, 110], [80, 110], [80, 210], [98, 210]] }, { b: 1, p: [[98, 210], [162, y1]] }, { b: 2, p: [[162, y1], [265, y1]] }, { b: 3, p: v.mid ? [[265, y1], [268, y1], [332, y2], [335, y2]] : [[265, y1], [335, y1]] }, { b: 2, p: [[335, y2], [435, y2]] }]
      if (s.on) { segs.push({ b: 4, p: [[435, y2], [502, 210]] }); segs.push({ b: 5, p: [[502, 210], [560, 210], [560, 286]] }); segs.push({ b: 0, p: v.lay === 1 ? [[560, 286], [560, 340], [595, 340], [595, 134]] : [[560, 286], [560, 340], [45, 340], [45, 134]] }) }
      var tot = 0, lens = []; segs.forEach(function (sg) { var l = 0, k; for (k = 1; k < sg.p.length; k++) l += Math.hypot(sg.p[k][0] - sg.p[k - 1][0], sg.p[k][1] - sg.p[k - 1][1]); lens.push(l); tot += l })
      var html = ['', '', '', '', '', ''], n = Math.max(6, Math.round(tot / 30)), spd = 40 + v.watts * .25, d, a
      if (v.watts > 0 || !s.on) for (d = 0; d < n; d++) { var pos = ((d / n) * tot + t * spd) % tot, si = 0; while (si < segs.length - 1 && pos > lens[si]) { pos -= lens[si]; si++ }
        var sg = segs[si], acc = 0, k = 1; for (k = 1; k < sg.p.length; k++) { var L = Math.hypot(sg.p[k][0] - sg.p[k - 1][0], sg.p[k][1] - sg.p[k - 1][1]); if (pos <= acc + L || k === sg.p.length - 1) { var f = L ? Math.min(1, (pos - acc) / L) : 0; var x = sg.p[k - 1][0] + (sg.p[k][0] - sg.p[k - 1][0]) * f, y = sg.p[k - 1][1] + (sg.p[k][1] - sg.p[k - 1][1]) * f; html[sg.b] += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.8" fill="' + (sg.b === 0 && si > 4 ? '#475569' : AMB) + '" stroke="#fff" stroke-width=".8"/>'; break } acc += L } }
      for (i = 0; i < 6; i++) { var g = q(svg, 't-d' + i); if (g) g.innerHTML = html[i] }
      var st = q(svg, 't-st'); if (st) { st.textContent = s.on ? 'Lamp ON: hot passes through every switch to the lamp' : 'Lamp OFF: hot stops at switch 2 (it is on the other traveler)'; st.setAttribute('fill', s.on ? '#047857' : '#b45309') }
    },
    formulas: [
      { name: 'The three-way logic rule', eq: 'Lamp ON when (switch 1 traveler) = (switch 2 traveler)', vars: 'Each 3-way chooses traveler 1 or traveler 2', why: 'Switch 1 sends the hot to one traveler; switch 2 listens to one. They only meet when both agree. Flip either one and agreement turns to disagreement. That is why neither switch has an ON or OFF position.', ex: 'Switch 1 up (traveler 1), switch 2 up (traveler 1): lamp on. Flip switch 2 down: lamp off. Flip switch 1 down: lamp on again.' },
      { name: 'Adding 4-way switches', eq: 'Lamp ON when (switch 1 traveler) XOR (number of crossed 4-ways is odd) = (switch 2 traveler)', vars: 'A crossed 4-way swaps the two travelers', why: 'Each 4-way is a reversing switch: crossed, it swaps which wire carries the hot. Each flip of any switch changes the answer, so the lamp toggles from any location.', ex: 'Switch 1 on traveler 1, 4-way crossed, switch 2 on traveler 2: lamp on.' },
      { name: 'Number of switch locations', eq: 'Locations = 2 + (number of 4-way switches)', vars: 'Always 3-way at each end, 4-way in between', why: 'A circuit with n locations has two 3-ways and n minus 2 four-ways.', ex: 'Three locations: 3-way, 4-way, 3-way.' },
      { name: 'Load current', eq: 'I = P ÷ V', vars: 'P lamp watts, V line volts', why: 'The whole series loop carries the lamp current. Switches in a lighting circuit must be rated for the load. An LED load of 8 W is only 0.07 A, but a 15 A snap switch can handle a lot more.', ex: '300 W at 120 V is 2.5 A.' },
      { name: 'Conductors needed between boxes', eq: 'Two travelers + neutral + ground', vars: '14/3 or 12/3 with ground (3 conductors plus a bare ground)', why: 'Between the first and last switch, the two travelers are always needed. Neutral may be needed at each switch for electronic controls (NEC 404.2(C)), which is why many modern installations use 14/3 or 12/3.', ex: 'From switch 1 to switch 2, one 3-wire cable: red and black for travelers, white neutral.' }
    ],
    variations: [
      { name: 'Power at the first switch', text: 'The hot enters at switch 1 and a 3-wire cable goes from switch 1 to switch 2; a 2-wire cable continues to the light. Easy, because switch 1 has the hot and neutral in the same box.', set: { lay: 0 } },
      { name: 'Power at the light (switch loop)', text: 'The cable enters at the light box. A 3-wire cable runs from the light to switch 1, then more 3-wire to switch 2, and a 2-wire switch leg comes back. The neutral is not at the switches unless pulled, which is why the code asks for a neutral at most switch locations that control lighting loads (NEC 404.2(C), with exceptions). The white wire used as the hot to switch 1 must be re-identified.', set: { lay: 1 } },
      { name: 'Power at switch 2 (end of run)', text: 'The mirror image: the first switch is closest to the lamp. The wiring is the same electrically, since a 3-way has no direction, but the common terminals are swapped.' },
      { name: 'Four locations with two 4-way switches', text: 'Chain any number of 4-ways between the two 3-ways. Each is an extra place to switch. Flip any one switch and the lamp toggles.', set: { mid: 1 } },
      { name: 'Smart (electronic) switches', text: 'Most smart 3-way switches need a neutral, and many use a main smart switch plus a "companion" switch, with fewer wires needed on the traveler. Follow the manufacturer wiring diagram. Dimmers on 3-way and 4-way circuits must be listed for it.' },
      { name: 'Wrong common: common mix-up', text: 'If the first common is connected to a traveler terminal instead, the hot goes onto the wrong wire and the lamp works from one switch only (or does strange things, such as one switch position always dead). Test with a meter and relocate.' }
    ],
    field: [
      'Find the common first. With power off, use a continuity tester: the common has continuity to one traveler in one position and the other in the other position. Mark the common wire with tape before disconnecting.',
      'Mixed up common and traveler is the number one problem: one switch controls the lamp and the other does nothing. Check each switch separately.',
      'Typical cable colors (in 14/3 or 12/3 with ground): black and red are travelers, white is neutral, bare is ground. In a switch loop, a white wire used as hot should be marked black or red.',
      'Do not switch the neutral. Per NEC 404.2(A), only the ungrounded conductor is switched. Switching the neutral leaves the fixture hot at all times.',
      'A 4-way switch has four traveler terminals and no common. Connect each pair of travelers from the same side: the two coming from switch 1 on one side, and the two going to switch 2 on the other side.',
      'To test if the hot is getting through: with the switch in each position, measure from the common to neutral. A hot reading means that the switch is on the powered traveler.',
      'Ghost voltage: induced voltage on an unused traveler reads some volts with a high-impedance meter. Use a low impedance (solenoid-type) tester or check with a load connected to avoid confusion.',
      'If a dimmer or smart switch will replace a 3-way, check that it is rated for three-way use, and that it needs a neutral in the box.'
    ],
    tour: [
      { title: 'The problem to solve', focus: ['sw1', 'sw2', 'lamp'], text: 'You want to turn one light on and off from two places, such as the top and bottom of a staircase. An ordinary switch cannot do that, because it has only on and off. A three-way switch has a different job: it chooses between two paths.', zoom: false },
      { title: 'The supply and the common', focus: ['source', 'commonT', 'sw1'], explode: 50, text: 'The hot wire enters the common terminal of the first three-way switch. The neutral goes straight to the lamp and is never switched. The common is the terminal marked with a darker screw, and it is the only one that is not a traveler.' },
      { title: 'Choosing a traveler', focus: ['sw1', 'travelers'], explode: 50, text: 'Inside the switch is a lever that connects the common to one of two traveler terminals. Flip it and the hot moves from traveler one to traveler two. Use the select control in Explore to flip switch one and watch the current path jump.' },
      { title: 'The second switch', focus: ['travelers', 'sw2', 'lamp'], explode: 50, text: 'At the far end the second three-way switch connects its common to one of the same two travelers. Its common goes to the lamp. If it is listening to the traveler carrying the hot, the lamp is on. If it picks the other one, the circuit is open and the lamp is off.' },
      { title: 'Why there is no on or off', focus: ['sw1', 'sw2'], explode: 20, text: 'The lamp is on only when both switches pick the same traveler. Flip either switch and they disagree, so the lamp goes off. Flip again and they agree. That is why a three-way switch has no on or off mark.' },
      { title: 'Adding a four-way switch', focus: ['fourway', 'travelers'], explode: 60, text: 'To control the lamp from a third place, put a four-way switch in the middle of the two travelers. It has two positions. Straight through passes the wires along. Crossed swaps them, which also toggles the result. Add as many as you like.' },
      { title: 'Wiring layouts and code', focus: ['source', 'lamp', 'commonT'], explode: 0, text: 'Power can enter at the first switch or at the light. Either way, only the hot conductor is switched, and the code calls for a neutral at the switch location in most new work. Mixed up commons and travelers are the usual mistakes.' },
      { title: 'Testing and troubleshooting', focus: ['commonT', 'travelers', 'sw1'], explode: 0, text: 'With power off, use a continuity tester to find the common on each switch. Then test the travelers and each switch position. A light that works from one switch only points to a common on a traveler terminal. Always lock out and verify no voltage before touching wires.' }
    ],
    summary: ['A 3-way switch is a single-pole, double-throw switch: one common and two travelers.', 'The lamp is on when both switches select the same traveler; flipping either switch toggles it.', 'A 4-way switch sits between the 3-ways and either passes the travelers straight or swaps them.', 'Only the hot conductor is switched (NEC 404.2(A)); a neutral is normally needed at switch locations (404.2(C)).', 'Find the common first. It is the most common source of wiring errors.'],
    quiz: [
      { q: 'Switch 1 is on traveler 1 and switch 2 is on traveler 2, no 4-way. What is the lamp doing?', opts: ['On', 'Off', 'Dimmed', 'Depends on the neutral'], a: 1, why: 'The hot reaches switch 2 on traveler 1, but switch 2 is listening to traveler 2.' },
      { q: 'How many travelers go through a 4-way switch?', opts: ['One', 'Two', 'Three', 'Four'], a: 1, why: 'Two travelers pass in and out of a 4-way. It has four terminals for them.' },
      { q: 'A new 3-way setup works only from switch 1. Which fault is most likely?', opts: ['Bad lamp', 'Common wired to a traveler terminal at switch 2', 'Bad neutral', 'Open ground'], a: 1, why: 'A common landed on a traveler terminal breaks the choice at the second switch.' },
      { q: 'A 4-way is crossed and switch 1 selects traveler 1. Which traveler arrives at switch 2?', opts: ['Traveler 1', 'Traveler 2', 'Both', 'Neither'], a: 1, why: 'Crossing swaps traveler 1 and 2.' },
      { q: 'Which conductor does NEC 404.2(A) say is switched?', opts: ['Grounded conductor', 'Equipment grounding conductor', 'Ungrounded (hot) conductor', 'Any of them'], a: 2, why: 'Three-way and four-way switching is done only in the ungrounded conductor.' }
    ],
    assume: ['Shows the standard "power at switch" layout and the "power at light" layout; many other cable arrangements exist.', 'Cable conductor colors are typical, not required, except that white and gray normally mean neutral and green or bare means ground.', 'Only one lamp and ideal switches are modeled; dimmers and smart switches differ.', 'NEC 404.2(A) and 404.2(C) paraphrased; check the current edition and local amendments.'],
    refs: [
      { t: 'NFPA 70 (NEC 2023) 404.2(A) three-way and four-way switches, switching only the ungrounded conductor; 404.2(C) neutral at switch locations' },
      { t: 'Standard electrician training texts on three-way and four-way switch wiring (general reference; layouts shown are the common textbook ones)' }
    ]
  })

  /* ================= 8. BATTERY CELL ================= */
  var BT = [
    { n: 'Lead-acid', nom: 2.0, cut: 1.75, rah: 100, k: 1.2, i0: 20, neg: 'Lead sponge (Pb)', pos: 'Lead dioxide (PbO2)', el: 'Sulfuric acid + water', ng: '#6b7280', pg: '#7c4a2a' },
    { n: 'Lithium-ion (NMC)', nom: 3.6, cut: 3.0, rah: 150, k: 1.05, i0: 5, neg: 'Graphite (carbon)', pos: 'Lithium metal oxide', el: 'Lithium salt in solvent', ng: '#374151', pg: '#a8a29e' },
    { n: 'Lithium iron phosphate', nom: 3.2, cut: 2.5, rah: 100, k: 1.03, i0: 5, neg: 'Graphite (carbon)', pos: 'Iron phosphate (LFP)', el: 'Lithium salt in solvent', ng: '#374151', pg: '#78716c' }
  ]
  var BOCV = [null, [[0, 3.0], [5, 3.3], [10, 3.45], [20, 3.55], [40, 3.67], [60, 3.8], [80, 3.98], [100, 4.2]], [[0, 2.8], [5, 3.0], [10, 3.2], [20, 3.25], [50, 3.3], [80, 3.33], [90, 3.35], [100, 3.4]]]
  function btOcv(c, soc) {
    if (c === 0) return 1.95 + 0.165 * soc / 100
    var p = BOCV[c], i; for (i = 1; i < p.length; i++) if (soc <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (soc - p[i - 1][0]) / (p[i][0] - p[i - 1][0])
    return p[p.length - 1][1]
  }
  function btCalc(v) {
    var c = BT[v.chem], s = v.soc / 100, ocvC = btOcv(v.chem, v.soc), Rc = c.rah / 1000 / v.Ah * (1 + 1.2 * (1 - s)), Voc = ocvC * v.ser, Rp = Rc * v.ser / v.par
    var I = v.load, Vt = Voc - I * Rp, ahT = v.Ah * v.par, I0 = ahT / c.i0, run = I < 0.01 ? Infinity : (s * ahT) * Math.pow(Math.max(I0 / I, 0.2), c.k - 1) / I
    return { c: c, ocvC: ocvC, Rc: Rc, Voc: Voc, Rp: Rp, Vt: Vt, VtC: Vt / v.ser, ahT: ahT, run: run, P: Math.max(0, Vt) * I, Ploss: I * I * Rp, Isc: Voc / Rp, low: Vt / v.ser < c.cut }
  }
  function btSvg() {
    var s = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg">', r, k
    s += '<g data-p="case" data-ex="0,12"><rect x="40" y="100" width="240" height="224" rx="10" fill="#e2e8f0" stroke="' + DK + '" stroke-width="2.5"/><rect x="128" y="88" width="64" height="12" rx="3" fill="#94a3b8"/>' + T(160, 82, 'vent cap', { a: 'middle', s: 10 }) + T(160, 352, 'Case (one cell)', { a: 'middle', b: 1, s: 12 }) + '</g>'
    s += '<g data-p="electrolyte" data-ex="0,0"><rect x="48" y="134" width="224" height="182" fill="#bfdbfe" opacity=".75"/><g id="bt-ions"></g><text id="bt-el" x="160" y="306" text-anchor="middle" font-size="11" font-weight="700" fill="' + INK + '">Sulfuric acid + water</text><text id="bt-sg" x="160" y="124" text-anchor="middle" font-size="11" fill="' + INK + '"></text></g>'
    s += '<g data-p="sep" data-ex="0,-34"><rect x="150" y="124" width="12" height="168" fill="#e6d3b3" stroke="' + TAND + '"/><path d="M152 134 V288 M156 134 V288 M160 134 V288" stroke="#c8b389" stroke-width="1" stroke-dasharray="2 4"/>' + '<text x="157" y="222" transform="rotate(-90 157 222)" text-anchor="middle" font-size="10" font-weight="700" fill="' + INK + '">Separator</text>' + '</g>'
    s += '<g data-p="neg" data-ex="-34,0"><rect id="bt-ng" x="78" y="126" width="30" height="164" fill="#6b7280" stroke="#111827"/><rect x="86" y="96" width="14" height="32" fill="' + CU + '"/>' + T(93, 214, '−', { a: 'middle', s: 22, b: 1, f: '#fff' }) + '<text id="bt-nl" x="93" y="338" text-anchor="middle" font-size="10" font-weight="700" fill="' + INK + '">Lead sponge (Pb)</text></g>'
    s += '<g data-p="pos" data-ex="34,0"><rect id="bt-pg" x="204" y="126" width="30" height="164" fill="#7c4a2a" stroke="#111827"/><rect x="212" y="96" width="14" height="32" fill="' + CU + '"/>' + T(219, 214, '+', { a: 'middle', s: 22, b: 1, f: '#fff' }) + '<text id="bt-pl" x="219" y="338" text-anchor="middle" font-size="10" font-weight="700" fill="' + INK + '">Lead dioxide (PbO2)</text></g>'
    s += '<g data-p="terminals" data-ex="0,-12"><rect x="80" y="70" width="26" height="30" rx="3" fill="' + CU + '" stroke="' + CUD + '"/><rect x="206" y="70" width="26" height="30" rx="3" fill="' + CU + '" stroke="' + CUD + '"/>' + T(93, 64, '−', { a: 'middle', s: 16, b: 1 }) + T(219, 64, '+', { a: 'middle', s: 16, b: 1, f: RD }) + T(240, 86, 'Terminals', { b: 1, s: 11 }) + '</g>'
    s += '<g data-p="circuit" data-ex="0,0"><rect x="318" y="56" width="312" height="190" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(474, 74, 'What the load sees', { a: 'middle', b: 1, s: 12 }) +
      '<path d="M350 100 V118 M350 150 V200 H600 V176 M600 116 V100 H450 M394 100 H350 M358 100 H394" stroke="' + INK + '" stroke-width="2" fill="none"/><path d="M336 118 H364 M342 126 H358 M336 142 H364 M342 150 H358" stroke="' + INK + '" stroke-width="2"/>' + T(326, 140, 'E', { s: 14, b: 1, f: BL }) +
      '<polyline points="' + zigH(394, 100, 450, 100, 8, 6) + '" fill="none" stroke="' + RD + '" stroke-width="2.2"/><polyline points="' + zig(600, 116, 600, 176, 8, 7).replace(/(\d+\.?\d*),(\d+\.?\d*)/g, '$1,$2') + '" fill="none" stroke="' + INK + '" stroke-width="2.2"/>' + T(422, 90, 'R internal', { a: 'middle', s: 11, b: 1, f: RD }) + T(586, 150, 'Load', { s: 11, b: 1, a: 'end' }) + '<g id="bt-d"></g>' +
      '<text id="bt-voc" x="330" y="222" font-size="11" fill="' + INK + '"></text><text id="bt-vt" x="330" y="238" font-size="12" font-weight="700" fill="' + INK + '"></text><rect x="476" y="206" width="140" height="14" fill="#e2e8f0" stroke="#94a3b8"/><rect id="bt-bar" x="476" y="206" width="140" height="14" fill="' + GRN + '"/><text id="bt-cur" x="474" y="236" font-size="11" fill="' + INK + '"></text></g>'
    s += '<g data-p="pack" data-ex="0,12"><rect x="318" y="254" width="312" height="140" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(474, 270, 'Pack: series adds volts, parallel adds Ah', { a: 'middle', b: 1, s: 11 })
    for (r = 0; r < 3; r++) for (k = 0; k < 6; k++) { var x = 328 + k * 49, y = 278 + r * 38; s += '<g id="bt-c' + r + k + '"><rect x="' + x + '" y="' + y + '" width="38" height="28" rx="4" fill="#e0e7ff" stroke="' + BL + '"/><rect x="' + (x + 38) + '" y="' + (y + 10) + '" width="4" height="8" fill="' + BL + '"/><text id="bt-t' + r + k + '" x="' + (x + 19) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="10" font-weight="700" fill="' + INK + '"></text></g>' }
    s += '</g><text x="30" y="24" font-size="14" font-weight="700" fill="' + INK + '">Battery cell cutaway</text><text id="bt-st" x="30" y="42" font-size="13" fill="' + BL + '"></text></svg>'
    return s
  }
  PARTS.add({
    id: 'battery-cell', group: G, name: 'Battery cell (and battery pack)',
    tag: 'Chemical energy turned into a steady voltage; every real cell also has internal resistance, so the voltage sags under load.',
    keywords: 'battery cell electrode electrolyte separator EMF internal resistance series parallel amp-hour capacity voltage sag lead-acid lithium-ion LiFePO4 12 V six cells hydrometer state of charge',
    svg: btSvg(),
    parts: [
      { id: 'case', name: 'Case and vent', what: 'A sealed container (plastic or metal) that holds the electrodes, separators and electrolyte, with a vent or safety valve.', does: 'Contains the electrolyte, keeps the cell sealed and releases gas safely if it builds pressure. Lead-acid cells vent hydrogen while charging; lithium cells have a burst disc or valve that opens on overpressure.', look: 'Swollen or bulging cases (especially lithium) mean internal gas and should be taken out of service, as a fire risk. A cracked lead-acid case leaks acid.' },
      { id: 'neg', name: 'Negative electrode (anode on discharge)', what: 'A plate or foil coated with the material that gives up electrons: lead sponge in lead-acid, graphite in lithium-ion.', does: 'On discharge, this material oxidizes and releases electrons into the external circuit. It is the negative terminal side of the cell.', look: 'Often the negative plate is gray (lead) or black (graphite). Sulfation (hard white or gray crystals) on lead plates in a poorly charged cell raises resistance and cuts capacity.' },
      { id: 'pos', name: 'Positive electrode (cathode on discharge)', what: 'A plate or foil coated with a material that accepts electrons: lead dioxide in lead-acid, lithium metal oxides or iron phosphate in lithium cells.', does: 'It receives the electrons coming back from the load and is reduced. The chemistry of the two electrodes sets the cell voltage.', look: 'Lead dioxide is dark brown. Shedding of this material falls to the bottom of the case as sediment, which will eventually short out a lead-acid cell.' },
      { id: 'sep', name: 'Separator', what: 'A thin porous sheet (microporous plastic, glass mat or paper) between the plates.', does: 'Keeps the electrodes from touching, which would short the cell, but lets ions pass through the electrolyte. A failed separator makes an internal short.', look: 'A cell with a shorted separator reads low voltage, gets hot on charging, or self-discharges quickly. This is one reason damaged lithium cells are dangerous.' },
      { id: 'electrolyte', name: 'Electrolyte', what: 'The ionic conductor: dilute sulfuric acid in lead-acid, a lithium salt in an organic solvent in lithium-ion.', does: 'Carries ions between the electrodes inside the cell, while electrons travel through the outside circuit. In lead-acid the acid takes part in the reaction, so its density falls as the cell discharges.', look: 'A hydrometer reads specific gravity in each flooded lead-acid cell: about 1.265 is full, about 1.12 is flat. Lithium cells have no accessible electrolyte, so use voltage and capacity tests.', calc: 'Specific gravity ≈ 1.12 + 0.145 × state of charge (flooded lead-acid)' },
      { id: 'terminals', name: 'Terminals (posts)', what: 'The metal posts or tabs that connect the plates to the outside world, marked + and -.', does: 'Carry the current. Their connections and corrosion add resistance, so clean, tight terminals matter, especially on high-current loads.', look: 'White or blue-green corrosion, melted post covers and burnt cable ends mean a high-resistance connection. Measure voltage drop across a terminal under load.' },
      { id: 'circuit', name: 'EMF, internal resistance and the load', what: 'The model of every cell: an ideal voltage source E (the open-circuit voltage) in series with a small internal resistance, feeding the load.', does: 'Terminal voltage = E minus (current × internal resistance). Draw more current and the terminal voltage sags. A worn cell shows high internal resistance, so it reads fine unloaded but collapses under load.', look: 'Always test batteries under load. An unloaded reading can look normal on a dying battery.', calc: 'V terminal = E - I × R internal' },
      { id: 'pack', name: 'Pack: series and parallel', what: 'Cells connected end to end add voltage (series); cells connected side by side add capacity and cut resistance (parallel).', does: 'A 12 V lead-acid battery is six 2-volt cells in series inside one case. A 100 Ah pack made of two 50 Ah strings in parallel keeps the voltage and doubles the capacity.', look: 'Never mix old and new, or different chemistries or capacities, in the same series or parallel group. The weakest cell sets the limits.', calc: 'Series: V × N, same Ah. Parallel: same V, Ah × M.' }
    ],
    controls: [
      { id: 'chem', label: 'Chemistry', type: 'select', val: 0, opts: [[0, 'Lead-acid (2 V cells)'], [1, 'Lithium-ion NMC (3.6 V)'], [2, 'LiFePO4 (3.2 V)']] },
      { id: 'soc', label: 'State of charge', min: 0, max: 100, step: 1, val: 80, unit: '%' },
      { id: 'load', label: 'Load current', min: 0, max: 400, step: 1, val: 50, unit: 'A' },
      { id: 'ser', label: 'Cells in series', type: 'select', val: 6, opts: [[1, '1 cell'], [2, '2 cells'], [4, '4 cells'], [6, '6 cells']] },
      { id: 'par', label: 'Strings in parallel', type: 'select', val: 1, opts: [[1, '1 string'], [2, '2 strings'], [3, '3 strings']] },
      { id: 'Ah', label: 'Capacity of each cell', min: 5, max: 200, step: 5, val: 100, unit: 'Ah' }
    ],
    calc: function (v) {
      var b = btCalc(v), c = b.c, hrs = b.run, ok = b.Vt > 0 && !b.low
      var rtxt = hrs === Infinity ? 'no load' : hrs >= 1 ? hrs.toFixed(1) + ' h' : (hrs * 60).toFixed(0) + ' min'
      var rows = [['Open-circuit voltage E', b.Voc, 'V'], ['Per cell (resting)', b.ocvC, 'V'], ['Internal resistance, whole pack', b.Rp, 'Ω'], ['Terminal voltage under load', Math.max(0, b.Vt), 'V', b.low ? 'bad' : (b.Voc - b.Vt) / b.Voc > .08 ? 'warn' : 'good'],
        ['Voltage sag', ((b.Voc - Math.max(0, b.Vt)) / b.Voc * 100).toFixed(1) + ' %', '', (b.Voc - b.Vt) / b.Voc > .1 ? 'warn' : ''], ['Power into the load', b.P, 'W'], ['Heat in the battery (I² R)', b.Ploss, 'W', b.Ploss > 150 ? 'warn' : ''],
        ['Capacity (all strings)', b.ahT, 'Ah'], ['Energy (nominal)', c.nom * v.ser * b.ahT, 'Wh'], ['Runtime at this load (estimate)', rtxt, '', hrs !== Infinity && hrs < 0.2 ? 'warn' : ''], ['Short-circuit current (theory)', b.Isc, 'A', 'warn']]
      var notes = ['Open-circuit voltage curves are typical values at rest. LiFePO4 is nearly flat from 10% to 90%, so voltage tells little about state of charge.']
      if (b.low) notes.push('Terminal voltage is below the low-voltage cutoff for this chemistry (' + (c.cut * v.ser).toFixed(1) + ' V). A real load would see a brown-out or the BMS would disconnect.')
      if (v.chem === 0) notes.push('Lead-acid: do not discharge below about 50% regularly. Deep cycling shortens life. Specific gravity here ≈ ' + (1.12 + 0.145 * v.soc / 100).toFixed(3) + '.')
      if (v.chem > 0) notes.push('Lithium cells need a battery management system (BMS) to protect against over-charge, over-discharge, over-current and temperature.')
      notes.push('Runtime uses a Peukert exponent (' + c.k + ') and a reference rate; high currents deliver less than the rated amp-hours.')
      return { rows: rows, notes: notes }
    },
    draw: function (svg, v, res, t) {
      var b = btCalc(v), c = b.c, i
      set(svg, 'bt-ng', 'fill', c.ng); set(svg, 'bt-pg', 'fill', c.pg)
      var nl = q(svg, 'bt-nl'); if (nl) nl.textContent = c.neg; nl = q(svg, 'bt-pl'); if (nl) nl.textContent = c.pos; nl = q(svg, 'bt-el'); if (nl) nl.textContent = c.el
      var sg = q(svg, 'bt-sg'); if (sg) sg.textContent = v.chem === 0 ? 'SG ' + (1.12 + 0.145 * v.soc / 100).toFixed(3) : ''
      /* ions crossing the separator */
      var h = '', n = 10, flow = v.load > 0 ? 1 : 0, sp = 12 + Math.min(70, v.load / 4)
      for (i = 0; i < n; i++) { var ph = (i / n + (flow ? t * sp / 100 : 0)) % 1, x = 112 + ph * 88, y = 146 + (i * 37) % 150 + Math.sin(t * 2 + i) * (flow ? 1 : 4); var op = (v.soc / 100 * .7 + .3); h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="' + (v.chem === 0 ? '#f97316' : '#06b6d4') + '" opacity="' + op.toFixed(2) + '"/><text x="' + x.toFixed(1) + '" y="' + (y + 3.2).toFixed(1) + '" font-size="8" text-anchor="middle" fill="#fff">+</text>' }
      var io = q(svg, 'bt-ions'); if (io) io.innerHTML = h
      /* circuit dots */
      var d = q(svg, 'bt-d'); if (d) { var path = [[350, 118], [350, 100], [600, 100], [600, 200], [350, 200], [350, 150]], tot = 0, L = [], k; for (k = 1; k < path.length; k++) { var lg = Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]); L.push(lg); tot += lg }
        var m = v.load > 0 ? Math.max(3, Math.min(16, Math.round(v.load / 25 + 3))) : 0, hh = ''; for (k = 0; k < m; k++) { var s0 = ((k / m) * tot + t * (30 + v.load * .4)) % tot, j = 0; while (j < L.length - 1 && s0 > L[j]) { s0 -= L[j]; j++ } var f = s0 / L[j]; hh += '<circle cx="' + (path[j][0] + (path[j + 1][0] - path[j][0]) * f).toFixed(1) + '" cy="' + (path[j][1] + (path[j + 1][1] - path[j][1]) * f).toFixed(1) + '" r="3.4" fill="' + AMB + '"/>' } d.innerHTML = hh }
      var a = q(svg, 'bt-voc'); if (a) a.textContent = 'E (open circuit) = ' + b.Voc.toFixed(2) + ' V'; a = q(svg, 'bt-vt'); if (a) { a.textContent = 'At the load = ' + Math.max(0, b.Vt).toFixed(2) + ' V'; a.setAttribute('fill', b.low ? RD : INK) }
      a = q(svg, 'bt-cur'); if (a) a.textContent = ''
      var frac = clamp(b.Vt / (BT[v.chem].nom * v.ser * 1.1 + 1e-9), 0, 1); set(svg, 'bt-bar', 'width', (140 * frac).toFixed(1)); set(svg, 'bt-bar', 'fill', b.low ? RD : frac < 0.85 ? AMB : GRN)
      for (var r = 0; r < 3; r++) for (var kk = 0; kk < 6; kk++) { var g = q(svg, 'bt-c' + r + kk); if (g) g.setAttribute('opacity', (kk < v.ser && r < v.par) ? 1 : 0.18); var tx = q(svg, 'bt-t' + r + kk); if (tx) tx.textContent = (kk < v.ser && r < v.par) ? b.VtC.toFixed(2) : '' }
      var st = q(svg, 'bt-st'); if (st) { st.textContent = b.low ? 'Under load the pack is below its cutoff voltage' : v.load > 0 ? 'Discharging ' + v.load + ' A: ions cross inside, electrons go around outside' : 'Open circuit: no current'; st.setAttribute('fill', b.low ? RD : BL) }
    },
    formulas: [
      { name: 'Terminal voltage under load', eq: 'V terminal = E - I × R internal', vars: 'E open-circuit voltage, I load current, R internal in ohms', why: 'Internal resistance is in series with the load, so some of the cell voltage is dropped inside the cell as heat. It is why a car battery that reads 12.6 V resting can fall below 10 V while cranking.', ex: '12.6 V battery, 5 milliohms, 200 A: drop = 1.0 V, so 11.6 V at the battery posts.' },
      { name: 'Series and parallel', eq: 'Series: V = N × V cell, Ah same. Parallel: V same, Ah = M × Ah cell', vars: 'N cells in series, M strings in parallel', why: 'Series adds voltage and internal resistance. Parallel adds capacity and cuts internal resistance. Energy is volts times amp-hours either way.', ex: 'Six 2.1 V lead-acid cells in series: 12.6 V. Two 100 Ah batteries in parallel: 200 Ah at 12.6 V.' },
      { name: 'Capacity and runtime', eq: 'Runtime ≈ Ah × (state of charge) ÷ I (ideal)', vars: 'Real batteries deliver less at high current (Peukert effect)', why: 'The amp-hour rating is a promise at a specific discharge rate (20 hours for most lead-acid). Pull the current out faster and you get less capacity out. Lithium cells lose much less.', ex: '100 Ah at 80% charge feeding 10 A: about 8 hours in theory.' },
      { name: 'Power and heat', eq: 'P load = V terminal × I   P lost = I² × R internal', vars: 'P in watts', why: 'The heat inside the battery grows with the square of the current. Heavy loads heat the battery and age it quickly. An internal short or a dead short can force huge currents.', ex: '200 A through 5 milliohms: 200 W of heat inside the battery.' },
      { name: 'Hydrometer (flooded lead-acid)', eq: 'SG ≈ 1.12 + 0.145 × SOC', vars: 'SG at 25 °C, SOC between 0 and 1', why: 'The acid takes part in the discharge reaction, so its density drops as the cell discharges. A difference of 0.050 or more between the best and worst cell means a weak cell.', ex: '1.265 is full, about 1.19 is half, 1.12 is flat.' }
    ],
    variations: [
      { name: 'A 12 V lead-acid battery is six cells', text: 'Six 2 V cells connected in series inside one case, about 2.1 volts each at rest, 12.6 volts total. A reading of 12.0 V rested is roughly 25% charged; a reading of 10.5 V or less under load is discharged. A dead cell (one of six) leaves about 10.5 V at rest and a battery that cannot crank.', set: { chem: 0, ser: 6, par: 1 } },
      { name: 'Lead-acid types', text: 'Flooded (open vent, add water), AGM (acid held in glass mat, sealed, low resistance) and gel (acid thickened, sealed). Starting batteries have many thin plates for high current; deep cycle batteries use thicker plates for repeated discharge.' },
      { name: 'Lithium-ion (NMC) and LiFePO4', text: 'Higher energy per kilogram and little voltage sag. NMC cells are about 3.6 V nominal (3.0 to 4.2 V); LiFePO4 cells about 3.2 V (2.5 to 3.65 V) with a very flat curve. LiFePO4 is more thermally stable. A 12.8 V LiFePO4 battery is four cells in series. All lithium batteries need a BMS.', set: { chem: 2, ser: 4 } },
      { name: 'Series strings (higher voltage)', text: 'Two 12 V batteries in series make 24 V. Batteries in a series string must be the same age, type and capacity; one weak battery limits the string and can be driven into reverse.', set: { chem: 0, ser: 6 } },
      { name: 'Parallel strings (more capacity)', text: 'Two or three identical strings in parallel give more amp-hours and lower resistance. Interconnect wires should be equal length so strings share the current evenly. Each string should have its own fuse.', set: { par: 3 } },
      { name: 'Primary versus rechargeable cells', text: 'Alkaline and lithium primary cells are not rechargeable. Rechargeable chemistries (lead-acid, NiMH, lithium-ion) have different charging voltages; always use the right charger.' },
      { name: 'Heavy starting load', text: 'Set the load to 300 A on a 6-cell lead-acid battery to see voltage sag, then change the capacity to 40 Ah for a small battery.', set: { load: 300, chem: 0, ser: 6, Ah: 40 } }
    ],
    field: [
      'Always test under load. A resting voltage test can look fine on a weak battery. A load tester, or a measured drop during cranking (about 9.6 V or more at 70 °F is a typical pass for a 12 V starting battery), tells the real state.',
      'Resting voltage of a 12 V lead-acid battery: about 12.7 V full, 12.4 V about 75%, 12.2 V about 50%, 12.0 V about 25%. Rest the battery for several hours after charging or discharging before you read it.',
      'On flooded cells, a hydrometer shows each cell. A cell 0.050 or more below the others points to a failed cell. Never hold a flame near a battery. Hydrogen gas is explosive.',
      'Check the terminals: corrosion, heat discoloration or loose clamps add resistance. Measure the voltage drop from the post to the cable clamp under load; more than about 0.1 to 0.2 V is a connection problem.',
      'Battery safety: a battery can deliver thousands of amps into a short circuit. Remove rings and watches, use insulated tools, disconnect the negative first and reconnect it last, and wear eye protection. Spilled acid needs baking soda and water.',
      'Lithium cells: swollen, hot, smelly or dented packs must be taken out of service. Never charge a lithium pack with a lead-acid charger. Check that a BMS is present and the fuse matches the wiring.',
      'Stationary batteries (UPS, emergency lighting, solar storage) are covered by NEC Article 480 (storage batteries) and, for modern lithium systems, Article 706 (energy storage systems). Check them before work and follow the manufacturer lockout and disconnect procedure.',
      'Do not mix old and new batteries or different capacities in series or parallel strings; the weakest limits the rest.'
    ],
    tour: [
      { title: 'What a cell is', focus: ['case', 'neg', 'pos', 'electrolyte'], text: 'A battery cell turns stored chemical energy into electricity. Two different materials in a conductive liquid make a voltage, and when you connect a load, electrons flow through the outside circuit while ions carry the charge through the liquid inside.', zoom: false },
      { title: 'The two electrodes', focus: ['neg', 'pos'], explode: 70, text: 'The negative electrode gives up electrons when the cell discharges. The positive electrode takes them. The two materials, such as lead and lead dioxide, or graphite and a lithium metal oxide, decide the voltage. A lead-acid cell is about two volts, a lithium-ion cell about three and a half.' },
      { title: 'Electrolyte and separator', focus: ['electrolyte', 'sep'], explode: 70, text: 'The electrolyte lets ions move between the plates. A thin porous separator keeps the plates from touching. If the separator fails, the cell shorts out inside. In lead-acid, the acid density falls as the cell discharges, which is what a hydrometer measures.' },
      { title: 'Terminals and the case', focus: ['terminals', 'case'], explode: 50, text: 'Posts bring current in and out, and the case holds everything and vents gas. Dirty or loose terminals add resistance, so they get hot and drop voltage right where you do not want it.' },
      { title: 'EMF and internal resistance', focus: ['circuit'], explode: 0, text: 'Electrically, a cell is an ideal voltage source with a small resistor in series. The voltage with no load is called the EMF. Draw current, and some of the voltage is lost across the internal resistance. The more current, the more sag. Increase the load slider and watch.' },
      { title: 'Series versus parallel', focus: ['pack'], explode: 30, text: 'Cells in series add their voltages. A 12 volt lead-acid battery is six two-volt cells in a row. Cells in parallel keep the voltage and add capacity in amp-hours. Series strings add resistance, and parallel strings reduce it.' },
      { title: 'Capacity and chemistry', focus: ['pack', 'circuit'], explode: 0, text: 'Capacity in amp-hours says how long a battery can supply a current. Pull current faster and you get less than the label says. Lead-acid sags and loses capacity under heavy loads, while lithium holds its voltage better, and LiFePO4 stays almost flat until near empty.' },
      { title: 'How to test and how it fails', focus: ['circuit', 'electrolyte', 'terminals'], explode: 0, text: 'Test under load, not just at rest, because a weak battery often reads fine unloaded. Use a hydrometer on flooded cells, check terminals for voltage drop, and watch for swelling or heat on lithium packs. A battery can deliver enormous current into a short, so treat it with respect.' }
    ],
    summary: ['A cell is an EMF in series with an internal resistance. Terminal voltage = E minus I times R.', 'Series cells add voltage; parallel strings add capacity and cut resistance.', 'A 12 V lead-acid battery is six cells of about 2.1 V.', 'Amp-hour capacity depends on the discharge rate. High currents give less.', 'Test under load, and respect the short-circuit current.'],
    quiz: [
      { q: 'How many cells are in a 12 V lead-acid battery?', opts: ['3', '4', '6', '12'], a: 2, why: 'Each cell is about 2 V (2.1 V charged), so 6 cells make 12.6 V.' },
      { q: 'A battery reads 12.6 V resting and 10.0 V while cranking at 200 A. What is the internal resistance, roughly?', opts: ['5 mΩ', '13 mΩ', '50 mΩ', '0.5 Ω'], a: 1, why: '(12.6 - 10.0) ÷ 200 = 0.013 Ω = 13 mΩ, high for a healthy battery.' },
      { q: 'Two 12 V 100 Ah batteries are wired in parallel. What do you get?', opts: ['24 V 100 Ah', '12 V 200 Ah', '24 V 200 Ah', '12 V 100 Ah'], a: 1, why: 'Parallel keeps voltage and adds amp-hours.' },
      { q: 'What does a hydrometer measure in a flooded lead-acid cell?', opts: ['Temperature', 'Electrolyte specific gravity', 'Internal resistance', 'Plate size'], a: 1, why: 'The acid gets less dense as the cell discharges, so SG shows state of charge.' },
      { q: 'Why do you test a battery under load?', opts: ['To measure E exactly', 'Because internal resistance only shows when current flows', 'To charge it', 'It is not needed'], a: 1, why: 'The sag from internal resistance only appears while current flows.' }
    ],
    assume: ['Open-circuit voltage curves and internal resistance (about 100 mΩ·Ah for lead-acid and LiFePO4, 150 for NMC, rising at low charge) are typical illustrative values, not any specific product.', 'Peukert exponents 1.2 (lead-acid) and 1.03 to 1.05 (lithium) and reference rates are rough.', 'Temperature, aging and charge/discharge history are ignored.', 'Specific gravity 1.265 full to 1.12 empty is for flooded cells at room temperature.'],
    refs: [
      { t: 'EE Power: Lead-acid battery basics (about 2 V per cell; 12 V battery about 12.7 V full to 11.7 V near discharge)', u: 'https://eepower.com/technical-articles/lead-acid-battery-basics/' },
      { t: 'Wevolver: LiFePO4 voltage chart (3.2 V nominal cell, 12.8 V four-cell packs)', u: 'https://www.wevolver.com/article/lifepo4-voltage-chart-soc-voltages-for-32v12v24v48v-systems' },
      { t: 'NFPA 70 (NEC 2023) Article 480 Storage batteries and Article 706 Energy storage systems' }
    ]
  })
})()
