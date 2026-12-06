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

  /* ================= 2. CONTACTOR + OVERLOAD RELAY ================= */
  var ct = { on: false, k: 0, lt: 0, h: 0, trip: false }
  function fmtT(t) { return t < 120 ? t.toFixed(1) + ' s' : t < 7200 ? (t / 60).toFixed(1) + ' min' : 'over 2 hours' }
  function ctSvg() {
    var s = '<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg"><rect x="30" y="262" width="374" height="12" fill="#475569"/>', i, P = [125, 190, 255]
    s += '<g data-p="core" data-ex="0,-34"><rect x="84" y="60" width="212" height="16" fill="' + FE + '" stroke="' + FED + '"/><rect x="84" y="76" width="20" height="54" fill="' + FE + '" stroke="' + FED + '"/><rect x="276" y="76" width="20" height="54" fill="' + FE + '" stroke="' + FED + '"/><rect x="170" y="76" width="40" height="54" fill="' + FE + '" stroke="' + FED + '"/>' + T(108, 72, 'Fixed laminated core', { s: 10 }) + '</g>'
    s += '<g data-p="coil" data-ex="0,-62"><rect x="120" y="80" width="48" height="46" fill="' + CU + '" stroke="' + CUD + '"/><rect x="212" y="80" width="48" height="46" fill="' + CU + '" stroke="' + CUD + '"/>' + winding(122, 82, 44, 42, 8, CUD) + winding(214, 82, 44, 42, 8, CUD) + T(129, 107, 'Coil', { b: 1, f: '#fff' }) + '</g>'
    s += '<g data-p="shade" data-ex="52,-40"><rect x="172" y="120" width="9" height="10" fill="#f1c27d" stroke="' + CUD + '"/><rect x="199" y="120" width="9" height="10" fill="#f1c27d" stroke="' + CUD + '"/><path d="M208 125 L300 103" stroke="' + INK + '" stroke-width="1" fill="none"/>' + T(302, 106, 'Shading ring', { s: 11, b: 1 }) + '<path id="ct-brk" d="M170 118 l12 16 M208 118 l-12 16" stroke="' + RD + '" stroke-width="3" fill="none" opacity="0"/></g>'
    s += '<g data-p="armature" data-ex="0,-30"><g id="ct-a"><rect x="40" y="140" width="300" height="16" fill="' + FED + '" stroke="#475569"/><rect x="41" y="156" width="10" height="54" fill="' + DK + '"/><rect x="329" y="156" width="10" height="54" fill="' + DK + '"/><rect x="40" y="210" width="372" height="14" fill="' + DK + '"/>' + T(100, 152, 'Moving core (armature)', { s: 10, f: '#fff' }) + T(52, 221, 'Contact carrier', { s: 10, f: '#fff' }) + '</g></g>'
    s += '<g data-p="poles" data-ex="0,12">'
    for (i = 0; i < 3; i++) s += '<rect x="' + (P[i] - 24) + '" y="164" width="12" height="26" fill="' + CU + '" stroke="' + CUD + '"/><rect x="' + (P[i] + 12) + '" y="164" width="12" height="26" fill="' + CU + '" stroke="' + CUD + '"/>' + T(P[i], 243, 'L' + (i + 1) + '-T' + (i + 1), { s: 10, a: 'middle', b: 1 })
    s += '<g id="ct-b">'; for (i = 0; i < 3; i++) s += '<rect x="' + (P[i] - 26) + '" y="204" width="52" height="6" fill="' + CU + '" stroke="' + CUD + '"/><rect x="' + (P[i] - 24) + '" y="200" width="12" height="4" fill="#f1c27d"/><rect x="' + (P[i] + 12) + '" y="200" width="12" height="4" fill="#f1c27d"/>'; s += '</g><g id="ct-arc"></g></g>'
    s += '<g data-p="arcchute" data-ex="-14,10">'; [[146, 152, 158], [211, 217, 223], [84, 90, 96], [288, 294, 300]].forEach(function (g) { g.forEach(function (x) { s += '<path d="M' + x + ' 170 V214" stroke="' + FED + '" stroke-width="2.2"/>' }) }); s += T(304, 182, 'Arc', { s: 10, b: 1 }) + T(304, 193, 'chute', { s: 10, b: 1 }) + '</g>'
    s += '<g data-p="spring" data-ex="0,18"><polyline id="ct-sp" points="' + zig(157.5, 224, 157.5, 262, 7, 6) + '" fill="none" stroke="#475569" stroke-width="2.4"/>' + T(168, 258, 'Return spring', { s: 10 }) + '</g>'
    s += '<g data-p="aux" data-ex="36,-14"><rect x="404" y="160" width="102" height="94" rx="4" fill="#f1f5f9" stroke="#94a3b8"/><g id="ct-x"><rect x="412" y="170" width="8" height="78" fill="' + DK + '"/><rect x="420" y="176" width="76" height="6" fill="' + CU + '"/><rect x="420" y="238" width="76" height="6" fill="' + CU + '"/></g>' +
      '<rect x="432" y="182" width="12" height="14" fill="' + CU + '"/><rect x="474" y="182" width="12" height="14" fill="' + CU + '"/><rect x="432" y="214" width="12" height="14" fill="' + CU + '"/><rect x="474" y="214" width="12" height="14" fill="' + CU + '"/>' + T(428, 172, 'NC 21-22', { s: 10, b: 1 }) + T(430, 209, 'NO 13-14', { s: 10, b: 1 }) + T(412, 266, 'Auxiliary contacts', { s: 11, b: 1 }) + '</g>'
    s += '<g data-p="overload" data-ex="0,16"><rect x="30" y="282" width="378" height="112" rx="6" fill="#eef2f7" stroke="#94a3b8" stroke-dasharray="5 4"/>'
    for (i = 0; i < 3; i++) s += '<g id="ct-bi' + i + '" transform="rotate(0 ' + P[i] + ' 370)"><rect x="' + (P[i] - 5) + '" y="312" width="4" height="58" fill="' + CU + '"/><rect x="' + (P[i] - 1) + '" y="312" width="4" height="58" fill="' + FE + '"/><polyline points="' + zig(P[i], 318, P[i], 364, 10, 10) + '" fill="none" stroke="#ea580c" stroke-width="2.4"/></g><rect x="' + (P[i] - 9) + '" y="368" width="18" height="8" fill="' + DK + '"/>'
    s += '<g id="ct-tb" transform="translate(0 0)"><rect x="100" y="304" width="218" height="6" fill="' + DK + '"/></g><rect x="312" y="316" width="12" height="7" fill="' + CU + '"/><g id="ct-nc" transform="rotate(0 329 352)"><rect x="326" y="306" width="6" height="46" fill="#cbd5e1" stroke="#64748b"/><rect x="324" y="316" width="3" height="7" fill="#f1c27d"/></g>' +
      '<rect x="360" y="298" width="40" height="22" rx="4" fill="' + RD + '"/>' + T(380, 313, 'RESET', { a: 'middle', s: 10, f: '#fff', b: 1 }) + '<rect x="358" y="332" width="44" height="40" rx="6" fill="#fff" stroke="#94a3b8"/><text id="ct-cls" x="380" y="357" text-anchor="middle" font-size="12" font-weight="700" fill="' + INK + '">CLASS 10</text>' + T(60, 296, 'Thermal overload: heater + bimetal strip (one per phase)', { s: 11, b: 1 }) + T(40, 389, '95-96 NC contact opens the control circuit', { s: 11 }) + '</g>'
    s += '<g data-p="ctrl" data-ex="0,0"><rect x="428" y="268" width="204" height="128" rx="8" fill="#fff" stroke="#cbd5e1"/>' + T(436, 284, '3-wire start-stop control', { s: 11, b: 1 }) +
      '<path d="M446 292 V380 M620 292 V380 M446 312 H452 M486 312 H502 M540 312 H552 M578 312 H590 M614 312 H620 M494 312 V356 H508 M538 356 H546 V312" stroke="' + INK + '" stroke-width="1.8" fill="none"/>' +
      '<rect x="452" y="302" width="34" height="20" fill="#fee2e2" stroke="' + RD + '"/>' + T(469, 316, 'STOP', { a: 'middle', s: 10, b: 1 }) + '<rect x="502" y="302" width="38" height="20" fill="#dcfce7" stroke="' + GRN + '"/>' + T(521, 316, 'START', { a: 'middle', s: 10, b: 1 }) + '<rect x="552" y="302" width="26" height="20" fill="#fef3c7" stroke="' + AMB + '"/>' + T(565, 316, 'OL', { a: 'middle', s: 10, b: 1 }) + '<circle cx="602" cy="312" r="12" fill="#e0e7ff" stroke="' + BL + '"/>' + T(602, 316, 'M', { a: 'middle', s: 11, b: 1 }) +
      '<rect id="ct-mc" x="508" y="347" width="30" height="18" fill="#e2e8f0" stroke="' + INK + '"/>' + T(523, 360, 'M', { a: 'middle', s: 10, b: 1 }) + T(446, 388, 'L1', { a: 'middle', s: 10 }) + T(620, 388, 'L2', { a: 'middle', s: 10 }) + T(524, 342, 'seal-in', { a: 'middle', s: 10 }) + '<g id="ct-d1"></g><g id="ct-d2"></g></g>'
    s += T(30, 36, 'Cutaway: three-pole magnetic contactor with overload relay', { b: 1, s: 14 }) + '<text id="ct-st" x="30" y="52" font-size="13" fill="' + BL + '">De-energized</text></svg>'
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
      var st = q(svg, 'ct-st'); if (st) { st.textContent = ct.trip ? 'OVERLOAD TRIPPED: control circuit open, contactor dropped' : run && seal ? 'Energized: poles closed' + (m > 1.1 ? ', bimetal heating' : '') : r >= 0.5 && r < 0.85 ? 'Under-voltage: chattering' : 'De-energized'; st.setAttribute('fill', ct.trip ? RD : BL) }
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
})()
