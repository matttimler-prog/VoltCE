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
      '<g data-p="common" data-ex="10,-34"><g id="rl-a2" transform="rotate(0 136 138)"><rect x="372" y="132" width="40" height="12" fill="' + CU + '" stroke="' + CUD + '"/><rect x="392" y="126" width="16" height="6" rx="2" fill="#f1c27d" stroke="' + CUD + '"/><rect x="392" y="144" width="16" height="6" rx="2" fill="#f1c27d" stroke="' + CUD + '"/>' + T(358, 170, 'COM blade', { b: 1, s: 11 }) + '</g></g>' +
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
        ['Pick up at about', 0.75 * v.rated, 'V', ''], ['Drop out below about', 0.10 * v.rated, 'V', ''],
        ['Relay state', rl.on ? 'Energized: COM-NO closed' : (v.pct > 10 ? 'Released (between 10% and 75%)' : 'Released: COM-NC closed'), '', rl.on ? 'good' : ''],
        ['Contact load vs rating', use.toFixed(0) + '% of ' + lim + ' A', '', use > 100 ? 'bad' : use > 80 ? 'warn' : 'good'],
        ['Coil spike when turned off', v.dio ? 'About -0.7 V (clamped by diode)' : 'Hundreds of volts (ouch)', '', v.dio ? 'good' : 'bad']]
      var notes = []
      if (v.pct > 10 && v.pct < 75 && !rl.on) notes.push('Below pickup: the spring wins. Many relays specify pickup at 75% or less of rated voltage.')
      if (v.pct > 10 && v.pct < 75 && rl.on) notes.push('Dropout is far below pickup (hysteresis): once pulled in, the relay holds at a much lower voltage.')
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
      { name: 'Pickup and dropout', eq: 'Pickup ≤ about 75% of rated V   Dropout ≥ about 10% of rated V', vars: 'Typical for small DC power relays; always use the datasheet', why: 'The magnetic pull climbs steeply as the air gap closes, so once the armature is in, less coil current holds it than it took to pull it in. The gap between the two numbers is hysteresis. Low battery voltage can leave a relay chattering between the two states.', ex: 'A 12 V relay must close at 9 V or less and will not release until the coil falls below about 1.2 V.' },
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
      { name: 'Low coil voltage', text: 'Try 40% of rated voltage. The relay stays released. Raise it to 80% and it pulls in; lower it back to 40% and it stays in until about 10%. This is the pickup and dropout gap.', set: { pct: 40 } }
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
      { title: 'Pickup and dropout', focus: ['coil', 'spring'], explode: 20, text: 'It takes more coil voltage to pull the armature in than to hold it in, because the pull gets stronger as the gap closes. Typical numbers are pickup at three quarters of rated volts and dropout near one tenth. A weak battery sits in between and the relay chatters.' },
      { title: 'Coil rating versus contact rating', focus: ['coil', 'common', 'no'], explode: 30, text: 'Two ratings, two circuits. The coil rating is a voltage, for example twelve volts DC. The contact rating is a voltage and an amp rating, for example ten amps at 250 volts AC. A relay with a tiny coil can still switch heavy loads, but never beyond the contact rating, and inductive loads cut that rating sharply.' },
      { title: 'The flyback diode', focus: ['diode', 'coil'], explode: 40, text: 'When you switch off a DC coil, its collapsing magnetic field tries to keep current flowing and creates a high voltage spike. A diode wired across the coil with the banded end toward positive gives that current a safe loop. Without it, your transistor or switch takes the hit.' },
      { title: 'How it fails and how you spot it', focus: ['common', 'no', 'coil'], explode: 0, text: 'Contacts wear, pit and weld. Coils burn open from overheating. Test the coil with an ohmmeter, then look at the contact action with a meter while the coil is energized. A relay that clicks but does not pass current has bad contacts; one that does not click has a coil, supply or mechanical problem.' }
    ],
    summary: ['A relay uses a small coil current to move contacts in a separate circuit.', 'Common, normally open and normally closed: the contacts show their state with power off.', 'Coil rating and contact rating are different and both must be respected.', 'Pickup is around 75% of rated coil voltage; dropout is much lower.', 'Fit a flyback diode on DC coils to stop switching spikes.'],
    quiz: [
      { q: 'A relay coil is rated 24 V DC and 0.6 W. About what resistance should you measure across the coil with the relay out of circuit?', opts: ['24 ohms', '960 ohms', '14.4 ohms', '1440 ohms'], a: 1, why: 'R = V² ÷ P = 576 ÷ 0.6 = 960 ohms.' },
      { q: 'A diode is fitted across a DC relay coil. Which way does the banded cathode go?', opts: ['Toward the positive side', 'Toward the negative side', 'It does not matter', 'Toward the contacts'], a: 0, why: 'Normally the diode is reverse biased by the supply. Only when the switch opens does the coil current flow through it.' },
      { q: 'A relay pulls in at 9 V on a 12 V coil. When battery voltage sags to 4 V while it is closed, what does it do?', opts: ['Drops out immediately', 'Stays closed', 'Burns out', 'Chatters'], a: 1, why: 'Dropout is usually near 10% of rated voltage, here about 1.2 V. The armature is already in, so the holding force is greater.' },
      { q: 'Contacts rated 10 A resistive switch a motor that draws 8 A running. What is the problem?', opts: ['None; 8 is under 10', 'The inrush and arc exceed the inductive rating', 'The coil voltage is wrong', 'Contacts cannot carry AC'], a: 1, why: 'Motor loads are inductive with a big starting surge, so the usable contact rating is much lower than the resistive rating.' },
      { q: 'On a standard automotive relay, which terminal is the normally open contact?', opts: ['30', '85', '87', '87a'], a: 2, why: '30 is common, 85 and 86 are the coil, 87 is normally open and 87a is normally closed.' }
    ],
    assume: ['Coil assumed 0.4 W for all voltages to give resistance; real coils range from 0.2 W (sensitive) to 2 W.', 'Pickup 75% and dropout 10% of rated voltage are typical figures, not guaranteed. The datasheet has must-operate and must-release values.', 'Contact rating assumed 10 A for all load circuits and halved for inductive loads. Real ratings depend on contact material and life requirements.', 'Mechanical animation is schematic and not to scale.'],
    refs: [
      { t: 'Eaton: Relay and contactor basics, UL 508 control relays (manufacturer application notes)', u: 'https://www.eaton.com/us/en-us/products/industrial-automation-controls.html' },
      { t: 'ISO 7588 automotive relay terminal numbering (85, 86, 30, 87, 87a) and DIN EN 50005 terminal markings 11, 12, 14 (standard references)' },
      { t: 'Manufacturer datasheets for general purpose power relays: typical must-operate 75% and must-release 10% of nominal coil voltage' }
    ]
  })
})()
