/* VoltCE Ladder Logic helper: describe-it builder, presets, troubleshooter. Pure logic first (testable in node), UI after. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./ladder-core.js')); else root.LadderPlus = factory(root.LadderCore)
})(typeof self !== 'undefined' ? self : this, function (C) {
  'use strict'
  var E = C.elem, P = C.par, Rg = C.rung, S = C.newSeries, T = C.tag
  var xic = function (t) { return E('XIC', t) }, xio = function (t) { return E('XIO', t) }, ote = function (t) { return E('OTE', t) }
  var ton = function (t, s) { return E('TON', t, { preset: s }) }
  function alt(list) { return P(list.map(function (t) { return S([xic(t)]) })) }  // parallel contacts
  function seal(starts, stops, out, extra, comment, sealTag) {
    var nodes = [P(starts.map(function (s) { return S([xic(s)]) }).concat([S([xic(sealTag || out)])]))]
    stops.forEach(function (s) { nodes.push(xio(s)) })
    ;(extra || []).forEach(function (n) { nodes.push(n) })
    nodes.push(ote(out)); return Rg(nodes, comment)
  }
  function pb(n, c) { return T(n, 'input', c, 'pb') }
  function sw(n, c) { return T(n, 'input', c, 'sw') }
  function outT(n, c) { return T(n, 'output', c) }
  function prog(name, tags, rungs) { var p = C.newProgram(name); p.tags = tags; p.rungs = rungs; return p }

  /* ---------- generators (all take plain options and return a program) ---------- */
  function gStartStop(o) {
    var name = o.name || 'MOTOR', tags = [], rungs = [], starts = [], stops = [], extra = []
    for (var i = 1; i <= (o.starts || 1); i++) { var n = (o.starts || 1) > 1 ? 'START' + i : 'START'; starts.push(n); tags.push(pb(n, 'Start pushbutton (normally open)')) }
    for (i = 1; i <= (o.stops || 1); i++) { n = (o.stops || 1) > 1 ? 'STOP' + i : 'STOP'; stops.push(n); tags.push(pb(n, 'Stop pushbutton (normally closed in the field, shown as XIO)')) }
    if (o.estop) { stops.push('E_STOP'); tags.push(sw('E_STOP', 'Emergency stop (on = pressed)')) }
    if (o.ovl) { stops.push('OL_TRIP'); tags.push(sw('OL_TRIP', 'Overload relay tripped (on = tripped)')) }
    if (o.runfor) { extra.push(xio('T_RUN.DN')) }
    if (o.permit) { tags.push(sw(o.permit, o.permit.replace('_', ' ').toLowerCase() + ' (must be on to run)')); extra.push(xic(o.permit)) }
    var run = o.delay ? 'RUN_CALL' : name
    if (o.delay) {
      tags.push(outT('RUN_CALL', 'Run request (seals in)')); tags.push(outT(name, name + ' output'))
      rungs.push(seal(starts, stops, 'RUN_CALL', extra, 'Start and stop with seal-in'))
      rungs.push(Rg([xic('RUN_CALL'), ton('T_DELAY', o.delay)], 'Wait ' + o.delay + ' s after the start request'))
      rungs.push(Rg([xic('T_DELAY.DN'), xic('RUN_CALL'), ote(name)], name + ' turns on when the delay is done'))
    } else { tags.push(outT(name, name + ' output')); rungs.push(seal(starts, stops, name, extra, 'Start and stop with seal-in')) }
    if (o.runfor) rungs.push(Rg([xic(run), ton('T_RUN', o.runfor)], 'Run time limit ' + o.runfor + ' s, then it drops out'))
    if (o.light) { tags.push(outT('RUN_LIGHT', 'Run indicator')); rungs.push(Rg([xic(name), ote('RUN_LIGHT')], 'Indicator on while ' + name + ' is on')) }
    return prog('Start / stop ' + name.toLowerCase(), tags, rungs)
  }
  function gSequence(names, delays) {
    var tags = [pb('START', 'Start'), pb('STOP', 'Stop')], rungs = []
    names.forEach(function (n) { tags.push(outT(n, n)) })
    rungs.push(seal(['START'], ['STOP'], names[0], [], names[0] + ' start and stop'))
    for (var i = 1; i < names.length; i++) {
      var d = delays[i - 1] || delays[delays.length - 1] || 5
      rungs.push(Rg([xic(names[i - 1]), ton('T' + i, d)], 'Time ' + d + ' s after ' + names[i - 1] + ' is running'))
      rungs.push(Rg([xic('T' + i + '.DN'), ote(names[i])], names[i] + ' starts when T' + i + ' is done'))
    }
    return prog('Sequence start', tags, rungs)
  }
  function gFwdRev(name) {
    var N = name || 'MOTOR'
    return prog('Forward / reverse', [pb('FWD_PB', 'Forward pushbutton'), pb('REV_PB', 'Reverse pushbutton'), pb('STOP', 'Stop'), outT('FWD', N + ' forward contactor'), outT('REV', N + ' reverse contactor')],
      [seal(['FWD_PB'], ['STOP', 'REV'], 'FWD', [], 'Forward, interlocked against reverse'), seal(['REV_PB'], ['STOP', 'FWD'], 'REV', [], 'Reverse, interlocked against forward')])
  }
  function gStarDelta(sec) {
    return prog('Star-delta starter', [pb('START', 'Start'), pb('STOP', 'Stop'), outT('MAIN', 'Main contactor'), outT('STAR', 'Star contactor'), outT('DELTA', 'Delta contactor')], [
      seal(['START'], ['STOP'], 'MAIN', [], 'Main contactor with seal-in'),
      Rg([xic('MAIN'), ton('T1', sec || 5)], 'Star time'),
      Rg([xic('MAIN'), xio('T1.DN'), xio('DELTA'), ote('STAR')], 'Star until the timer is done (interlocked with delta)'),
      Rg([xic('T1.DN'), ton('T2', 0.5)], 'Short open transition so star and delta never overlap'),
      Rg([xic('T2.DN'), xio('STAR'), ote('DELTA')], 'Delta after the transition')])
  }
  function gCounter(n, thing) {
    var th = (thing || 'SENSOR').toUpperCase()
    return prog('Counter to ' + n, [pb(th, 'Part sensor'), pb('RESET', 'Reset'), outT('FULL', 'Count reached')],
      [Rg([xic(th), E('CTU', 'C1', { preset: n })], 'Count each part'), Rg([xic('C1.DN'), ote('FULL')], 'Output on when the count is reached'), Rg([xic('RESET'), E('RES', 'C1')], 'Reset the counter')])
  }
  function gFlasher(on, off, name) {
    var L = name || 'LAMP'
    return prog('Flasher', [sw('RUN', 'Enable'), outT(L, L)], [
      Rg([xic('RUN'), xio('T2.DN'), ton('T1', on)], 'On time ' + on + ' s'),
      Rg([xic('T1.DN'), ton('T2', off)], 'Off time ' + off + ' s, then both timers reset'),
      Rg([xic('RUN'), xio('T1.DN'), ote(L)], L + ' is on while T1 is timing')])
  }
  function gOnDelay(trig, out, s) {
    return prog('On-delay', [sw(trig, 'Trigger'), outT(out, out)], [Rg([xic(trig), ton('T1', s)], 'Time ' + s + ' s while ' + trig + ' is on'), Rg([xic('T1.DN'), ote(out)], out + ' follows the timer')])
  }
  function gOffDelay(trig, out, s) {
    return prog('Off-delay', [sw(trig, 'Trigger'), outT(out, out)], [Rg([xic(trig), E('TOF', 'T1', { preset: s })], 'Off-delay timer ' + s + ' s'), Rg([xic('T1.DN'), ote(out)], out + ' stays on ' + s + ' s after ' + trig + ' turns off')])
  }
  function gTwoHand(name) {
    var N = name || 'PRESS'
    return prog('Two-hand control', [pb('PB_LEFT', 'Left button'), pb('PB_RIGHT', 'Right button'), outT('LOCK', 'Anti-tie-down lock'), outT(N, N)], [
      Rg([xic('PB_LEFT'), xio('PB_RIGHT'), ton('T1', 0.5)], 'Left alone for 0.5 s'),
      Rg([xic('PB_RIGHT'), xio('PB_LEFT'), ton('T2', 0.5)], 'Right alone for 0.5 s'),
      Rg([alt(['T1.DN', 'T2.DN']), E('OTL', 'LOCK')], 'One button held alone locks the cycle out'),
      Rg([xio('PB_LEFT'), xio('PB_RIGHT'), E('OTU', 'LOCK')], 'Release both to clear the lock'),
      Rg([xic('PB_LEFT'), xic('PB_RIGHT'), xio('LOCK'), ote(N)], 'Runs only while both buttons are held')])
  }
  function gLevel(name, mode) {
    var N = name || 'PUMP', hi = sw('LEVEL_HI', 'High level float (on = tank at high level)'), lo = sw('LEVEL_LO', 'Low level float (on = level above the low float)')
    if (mode === 'drain') return prog('Sump / drain pump', [hi, lo, outT(N, N)], [Rg([P([S([xic('LEVEL_HI')]), S([xic(N)])]), xic('LEVEL_LO'), ote(N)], 'Starts at high level, runs until the level drops below the low float')])
    return prog('Tank fill pump', [hi, lo, outT(N, N)], [Rg([P([S([xio('LEVEL_LO')]), S([xic(N)])]), xio('LEVEL_HI'), ote(N)], 'Starts when level falls below the low float, runs until the high float')])
  }
  function gAlternate() {
    return prog('Duplex pump alternation', [sw('LEVEL_HI', 'High level'), sw('LEVEL_LO', 'Above low float'), outT('CALL', 'Pumping call'), outT('PUMP1', 'Pump 1'), outT('PUMP2', 'Pump 2')], [
      Rg([P([S([xic('LEVEL_HI')]), S([xic('CALL')])]), xic('LEVEL_LO'), ote('CALL')], 'A call starts at high level and ends at low level'),
      Rg([xic('CALL'), E('CTU', 'C1', { preset: 2 })], 'Count calls: odd call uses pump 1, even call uses pump 2'),
      Rg([xic('CALL'), xio('C1.DN'), ote('PUMP1')], 'Pump 1 on calls 1, 3, 5...'),
      Rg([xic('CALL'), xic('C1.DN'), ote('PUMP2')], 'Pump 2 on calls 2, 4, 6...'),
      Rg([xic('C1.DN'), xio('CALL'), E('RES', 'C1')], 'Reset the count after the second call ends')])
  }
  function gTraffic(g, y, r) {
    return prog('Traffic light', [sw('RUN', 'Enable'), outT('GREEN', 'Green'), outT('YELLOW', 'Yellow'), outT('RED', 'Red')], [
      Rg([xic('RUN'), xio('T3.DN'), ton('T1', g)], 'Green time'), Rg([xic('T1.DN'), ton('T2', y)], 'Yellow time'), Rg([xic('T2.DN'), ton('T3', r)], 'Red time, then the cycle restarts'),
      Rg([xic('RUN'), xio('T1.DN'), ote('GREEN')], 'Green'), Rg([xic('T1.DN'), xio('T2.DN'), ote('YELLOW')], 'Yellow'), Rg([xic('T2.DN'), ote('RED')], 'Red')])
  }
  function gJog() {
    return prog('Jog and run', [pb('RUN_PB', 'Run'), pb('JOG_PB', 'Jog (runs only while held)'), pb('STOP', 'Stop'), outT('RUN_CR', 'Run relay (seals in)'), outT('MOTOR', 'Motor contactor')], [
      seal(['RUN_PB'], ['STOP'], 'RUN_CR', [], 'Run relay seals in; jog never uses this seal'),
      Rg([alt(['RUN_CR', 'JOG_PB']), xio('STOP'), ote('MOTOR')], 'Motor runs from the run relay or while JOG is held')])
  }
  function gCooldown(name, s) {
    var N = name || 'FAN'
    return prog('Cool-down fan', [sw('HEAT', 'Heater call'), outT('HEATER', 'Heater'), outT(N, N + ' (runs on after the heater)')], [Rg([xic('HEAT'), ote('HEATER')], 'Heater follows the call'), Rg([xic('HEATER'), E('TOF', 'T1', { preset: s || 30 })], 'Keep the fan on after the heater drops out'), Rg([xic('T1.DN'), ote(N)], N + ' runs until the off-delay ends')])
  }
  function gEstop() {
    return prog('E-stop with reset', [pb('START', 'Start'), sw('ESTOP', 'E-stop (on = pressed)'), pb('RESET', 'Reset after the e-stop is released'), outT('OK', 'Safe to run (latched)'), outT('MOTOR', 'Motor')], [
      Rg([xic('RESET'), xio('ESTOP'), E('OTL', 'OK')], 'Reset only works with the e-stop released'),
      Rg([xic('ESTOP'), E('OTU', 'OK')], 'Pressing the e-stop clears OK'),
      Rg([P([S([xic('START')]), S([xic('MOTOR')])]), xic('OK'), xio('ESTOP'), ote('MOTOR')], 'Motor needs OK and runs with a seal-in')])
  }
  function gGarage() {
    return prog('Gate open / close', [pb('OPEN_PB', 'Open'), pb('CLOSE_PB', 'Close'), pb('STOP', 'Stop'), sw('LS_OPEN', 'Fully open limit (on = at limit)'), sw('LS_CLOSED', 'Fully closed limit'), outT('OPENING', 'Opening'), outT('CLOSING', 'Closing')], [
      seal(['OPEN_PB'], ['STOP', 'LS_OPEN', 'CLOSING'], 'OPENING', [], 'Open until the open limit, interlocked with close'),
      seal(['CLOSE_PB'], ['STOP', 'LS_CLOSED', 'OPENING'], 'CLOSING', [], 'Close until the closed limit, interlocked with open')])
  }
  function gConveyorJam() {
    return prog('Conveyor with jam detect', [pb('START', 'Start'), pb('STOP', 'Stop'), sw('EYE', 'Photo-eye (on = part present)'), pb('ACK', 'Jam reset'), outT('CONV', 'Conveyor'), outT('JAM', 'Jam alarm (latched)')], [
      seal(['START'], ['STOP', 'JAM'], 'CONV', [], 'Conveyor start/stop, blocked while jammed'),
      Rg([xic('CONV'), xic('EYE'), ton('T1', 8)], 'A part blocking the eye for 8 s is a jam'),
      Rg([xic('T1.DN'), E('OTL', 'JAM')], 'Latch the jam alarm'),
      Rg([xic('ACK'), xio('EYE'), E('OTU', 'JAM')], 'Reset only when the eye is clear')])
  }
  function gLighting() {
    return prog('Timed lighting', [pb('SWITCH', 'Wall switch (momentary)'), outT('LIGHTS', 'Lights')], [Rg([xic('SWITCH'), E('OTL', 'LIGHTS')], 'Switch turns the lights on'), Rg([xic('LIGHTS'), ton('T1', 20)], 'Timeout 20 s'), Rg([xic('T1.DN'), E('OTU', 'LIGHTS')], 'Turn off when the timeout is done')])
  }
  function gPurge() {
    return prog('Burner pre-purge', [pb('START', 'Start'), pb('STOP', 'Stop'), outT('BLOWER', 'Blower'), outT('IGNITER', 'Igniter'), outT('GAS', 'Gas valve')], [
      seal(['START'], ['STOP'], 'BLOWER', [], 'Blower runs first'), Rg([xic('BLOWER'), ton('T1', 10)], 'Pre-purge 10 s'), Rg([xic('T1.DN'), ote('IGNITER')], 'Igniter after purge'),
      Rg([xic('IGNITER'), ton('T2', 3)], 'Trial for ignition 3 s'), Rg([xic('T2.DN'), xic('BLOWER'), ote('GAS')], 'Main gas after the trial, only with the blower on')])
  }
  function gTimedPulse() {
    return prog('One-shot pulse', [pb('PB', 'Pushbutton'), outT('PULSE', 'Pulse output')], [Rg([xic('PB'), E('ONS', 'ONS1'), E('OTL', 'PULSE')], 'Each press starts a pulse'), Rg([xic('PULSE'), ton('T1', 2)], 'Pulse width 2 s'), Rg([xic('T1.DN'), E('OTU', 'PULSE')], 'End the pulse')])
  }

  /* ---------- preset catalog (adds to the 7 built-in examples) ---------- */
  var PRESETS = [
    { id: 'two-station', cat: 'Motor control', title: 'Two-station start / stop', kw: 'two station multiple start stop pushbutton', note: 'Either START button starts the motor and either STOP button stops it. Start buttons go in parallel, stop buttons in series.', build: function () { return gStartStop({ name: 'MOTOR', starts: 2, stops: 2 }) } },
    { id: 'ovl-estop', cat: 'Motor control', title: 'Start / stop with overload and e-stop', kw: 'overload trip emergency stop protection', note: 'Switch <b>OL_TRIP</b> or <b>E_STOP</b> on and the motor drops out and cannot restart.', build: function () { return gStartStop({ name: 'MOTOR', ovl: true, estop: true, light: true }) } },
    { id: 'jog', cat: 'Motor control', title: 'Jog and run', kw: 'jog inch run', note: 'RUN seals in. JOG runs the motor only while the button is held.', build: gJog },
    { id: 'delayed-start', cat: 'Motor control', title: 'Delayed start (5 s after the button)', kw: 'delay start time', note: 'Press START: the request seals in and the motor starts 5 s later.', build: function () { return gStartStop({ name: 'MOTOR', delay: 5 }) } },
    { id: 'timed-run', cat: 'Motor control', title: 'Run for 10 s then stop', kw: 'timed run limit shutoff', note: 'Press START: it runs for 10 s and drops out.', build: function () { return gStartStop({ name: 'MOTOR', runfor: 10 }) } },
    { id: 'seq3', cat: 'Motor control', title: 'Three conveyors in sequence', kw: 'sequence conveyors motors delay', note: 'START runs C1, then C2 after 5 s and C3 5 s after that. STOP kills all.', build: function () { return gSequence(['CONV1', 'CONV2', 'CONV3'], [5, 5]) } },
    { id: 'stardelta', cat: 'Motor control', title: 'Star-delta starter', kw: 'star delta wye reduced voltage', note: 'Main and star start together. After 5 s star drops out, there is a 0.5 s open transition, then delta closes.', build: function () { return gStarDelta(5) } },
    { id: 'e-stop', cat: 'Safety', title: 'E-stop with latched reset', kw: 'emergency stop reset safe', note: 'Press RESET (e-stop released) to arm. Pressing ESTOP clears it. This is a teaching example, not a safety-rated circuit.', build: gEstop },
    { id: 'two-hand', cat: 'Safety', title: 'Two-hand control with anti-tie-down', kw: 'two hand press palm', note: 'Hold both buttons to run. Holding one button alone for 0.5 s locks the cycle out until both are released. Teaching example, not safety rated.', build: function () { return gTwoHand('PRESS') } },
    { id: 'pump-fill', cat: 'Pumps and levels', title: 'Tank fill pump (low and high float)', kw: 'tank fill water level float', note: 'Turn LEVEL_LO off (low level) and the pump starts. It stops when LEVEL_HI comes on.', build: function () { return gLevel('PUMP', 'fill') } },
    { id: 'pump-drain', cat: 'Pumps and levels', title: 'Sump / drain pump', kw: 'sump drain pump out level float', note: 'LEVEL_HI starts the pump and it runs until LEVEL_LO goes off.', build: function () { return gLevel('SUMP', 'drain') } },
    { id: 'duplex', cat: 'Pumps and levels', title: 'Duplex pump alternation', kw: 'lead lag alternate pumps duplex', note: 'Each pumping call uses the other pump. Cycle LEVEL_HI on, then LEVEL_LO off, and watch PUMP1 and PUMP2 swap.', build: gAlternate },
    { id: 'cooldown', cat: 'HVAC and process', title: 'Cool-down fan after the heater', kw: 'fan heater cool down off delay', note: 'The fan runs 30 s after the heater drops out.', build: function () { return gCooldown('FAN', 30) } },
    { id: 'purge', cat: 'HVAC and process', title: 'Burner pre-purge sequence', kw: 'boiler burner purge ignition gas', note: 'Blower, 10 s purge, igniter, 3 s trial, then gas. Teaching example only. Real burners need a listed flame safeguard.', build: gPurge },
    { id: 'lighting', cat: 'HVAC and process', title: 'Timed lighting (20 s timeout)', kw: 'light timer timeout stairwell', note: 'Tap SWITCH and the lights stay on 20 s.', build: gLighting },
    { id: 'jam', cat: 'Conveyors and counting', title: 'Conveyor with jam detection', kw: 'conveyor jam photo eye sensor alarm', note: 'Hold EYE on for 8 s while running and the conveyor stops with a latched jam alarm.', build: gConveyorJam },
    { id: 'gate', cat: 'Doors and gates', title: 'Gate open / close with limits', kw: 'gate door garage open close limit', note: 'OPEN and CLOSE seal in until the matching limit switch is reached. Each direction is interlocked.', build: gGarage },
    { id: 'traffic', cat: 'Timers', title: 'Traffic light cycle', kw: 'traffic light green yellow red', note: 'Turn RUN on. Green 10 s, yellow 3 s, red 10 s, repeat.', build: function () { return gTraffic(10, 3, 10) } },
    { id: 'pulse', cat: 'Timers', title: 'One-shot 2 s pulse', kw: 'one shot pulse edge', note: 'Each press of PB gives a clean 2 s pulse, even if the button is held.', build: gTimedPulse },
    { id: 'offdelay', cat: 'Timers', title: 'Off-delay: lamp stays on 10 s', kw: 'off delay timer tof', note: 'Turn SW on then off: the lamp stays on 10 s.', build: function () { return gOffDelay('SW', 'LAMP', 10) } }
  ]
  var BUILTIN = [['seal', 'Motor control', 'Start / stop (seal-in)'], ['fwdrev', 'Motor control', 'Forward / reverse with interlock'], ['startup', 'Motor control', 'Motor 2 starts 5 s after motor 1'], ['ondelay', 'Timers', 'On-delay: light 3 s after switch'], ['flasher', 'Timers', 'Flasher (two timers)'], ['counter', 'Conveyors and counting', 'Batch counter (5 parts)'], ['latch', 'Safety', 'Latch and unlatch (alarm)']]

  function gLogic(out, n, or) {
    var tags = [], c = []
    for (var i = 1; i <= n; i++) { tags.push(sw('SW' + i, 'Switch ' + i)); c.push('SW' + i) }
    tags.push(outT(out, out)); return prog((or ? 'Either switch runs ' : 'All switches needed for ') + out.toLowerCase(), tags, [Rg((or ? [alt(c)] : c.map(xic)).concat([ote(out)]), or ? 'Contacts in parallel: any switch turns it on' : 'Contacts in series: every switch must be on')])
  }
  /* ---------- describe-it parser ---------- */
  var THINGS = ['motor', 'pump', 'fan', 'compressor', 'conveyor', 'heater', 'valve', 'lamp', 'light', 'horn', 'alarm', 'door', 'gate', 'mixer', 'blower', 'press', 'drill', 'saw', 'crane', 'hoist', 'furnace', 'boiler', 'agitator', 'feeder', 'elevator', 'siren', 'solenoid']
  function secsOf(t) { var out = [], re = /(\d+(?:\.\d+)?)\s*(seconds?|secs?|s\b|minutes?|mins?|m\b|hours?|hrs?)/g, m; while ((m = re.exec(t))) { var v = +m[1], u = m[2][0]; out.push(u === 'm' ? v * 60 : u === 'h' ? v * 3600 : v) } return out }
  function thingNames(t) { var out = [], re = new RegExp('\\b(' + THINGS.join('|') + ')s?\\s*(?:#|no\\.?|number)?\\s*(\\d+(?!\\d|\\.\\d|\\s*(?:seconds?|secs?|s\\b|minutes?|mins?|hours?|hrs?|%))|[a-d]\\b)?', 'g'), m; while ((m = re.exec(t))) { var n = m[1].toUpperCase() + (m[2] ? m[2].toUpperCase() : ''); if (out.indexOf(n) < 0) out.push(n) } return out }
  function words(s) { return s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 }) }
  function describe(text) {
    var raw = String(text || '').trim(), t = ' ' + raw.toLowerCase().replace(/[,;]|\.(?!\d)/g, ' , ').replace(/\s+/g, ' ') + ' '
    if (raw.length < 4) return { fail: true, msg: 'Describe what you want in a sentence, for example "start and stop a pump with an overload and a run light".', suggestions: [] }
    t = t.replace(/\b(two|three|four|five|six)\s+(motors|pumps|fans|conveyors|compressors)/g, function (_, w, th) { return ({ two: 2, three: 3, four: 4, five: 5, six: 6 })[w] + ' ' + th })
    t = t.replace(/\b(a |one )?half (a |of a )?(second|minute)/g, function (_, a, b, u) { return '0.5 ' + u + 's' }).replace(/\ban hour\b/g, '1 hour').replace(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|sixty) (seconds?|minutes?|hours?)/g, function (_, w, u) { return ({ a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, thirty: 30, sixty: 60 })[w] + ' ' + u })
      .replace(/\bpress(es|ed|ing)? (the |a |on )?(start|stop|button|pushbutton|it)/g, '$3').replace(/\b(i|you|we|someone|is|are) press(es|ed)?\b/g, 'push')
    var U = '(\\d+(?:\\.\\d+)?)\\s*(seconds?|secs?|s\\b|minutes?|mins?|hours?|hrs?)', toS = function (m) { return +m[1] * (m[2][0] === 'm' ? 60 : m[2][0] === 'h' ? 3600 : 1) }
    var offAfter = t.match(new RegExp('\\b(?:stop|shut|turn|switch|goe?|drop)(?:s|es|ing)?\\b(?:(?! after| when| if).){0,28}? after ' + U)), runFor = t.match(new RegExp('\\b(?:run|on|operate|start)(?:s|ning)?\\b(?:(?! after| when| then).){0,28}? (?:for|only) ' + U))
    if (offAfter && /\b(turns?|go(es)?|comes?|switch(es)?) on\b/.test(offAfter[0])) offAfter = null
    var stayOn = /\b(stay|keep|remain|leave|continue)s?\b/.test(t) && /after|once/.test(t) && !/then/.test(t), startDelay = t.match(new RegExp('delay(?:s|ed)?\\b.{0,30}\\bstart.{0,30}?(?:by|for|of)? ' + U)) || t.match(new RegExp('\\bstarts?\\b.{0,20}? ' + U + ' after .{0,12}(?:start|button|push)'))
    var secs = secsOf(t), names = thingNames(t), say = [], p = null, has = function (re) { return re.test(t) }
    var first = names[0] || 'MOTOR'
    var out1 = names[0] || 'MOTOR', oneSw = function (kind) { return prog(out1 + ' ' + kind, [pb('PB', 'Pushbutton'), outT(out1, out1)], [Rg([xic('PB'), ote(out1)], 'On only while the button is held')]) }
    var cycle = t.match(new RegExp(U + ' on\\b.{0,12}?' + U + ' off')), notRestart = has(/(not|never|can.?t|cannot) (be )?re-?start/) && secs.length, waitStart = t.match(new RegExp('wait(?:s|ing)? ' + U + ' (?:before|then|and|,)'))
    if (cycle) { var c1 = toS(cycle), c2 = toS([0, cycle[3], cycle[4]]); p = gFlasher(c1, c2, out1); say.push(out1 + ' cycles ' + c1 + ' s on and ' + c2 + ' s off while RUN is on.') }
    else if (notRestart) { p = gStartStop({ name: out1 }); p.tags.push(outT('LOCKOUT', 'Restart lockout'), outT('WAS_ON', 'Remembers that it ran')); p.rungs[0].nodes.splice(p.rungs[0].nodes.length - 1, 0, xio('LOCKOUT')); p.rungs.push(Rg([xic(out1), E('OTL', 'WAS_ON')], 'It has run'), Rg([xic('WAS_ON'), xio(out1), xio('T_OFF.DN'), ote('LOCKOUT')], 'Block a restart after it stops'), Rg([xic('WAS_ON'), xio(out1), ton('T_OFF', secs[0])], 'Off time ' + secs[0] + ' s'), Rg([xic('T_OFF.DN'), E('OTU', 'WAS_ON')], 'Off time done, clear the lockout')); say.push(out1 + ' cannot restart until it has been off for ' + secs[0] + ' s.') }
    else if (has(/press(ed)? again|one button|same button|toggle|push.?on.?push.?off/)) { p = prog('One-button on / off', [pb('PB', 'Pushbutton'), outT('PULSE', 'One-scan pulse'), outT(out1, out1)], [Rg([xic('PB'), E('ONS', 'ONS1'), ote('PULSE')], 'One pulse per press'), Rg([P([S([xic('PULSE'), xio(out1)]), S([xio('PULSE'), xic(out1)])]), ote(out1)], 'Each pulse flips the output')]); say.push('Each press of one button flips ' + out1 + ' on or off.') }
    else if (has(/while (i |you |we )?(hold|holding|press)|only while .*(held|pressed)|as long as .*(held|hold|press)/) && !has(/both|two.?hand/)) { p = oneSw('while held'); say.push(out1 + ' runs only while PB is held. There is no seal-in.') }
    else if (/\b(LAMP|LIGHT|HORN|ALARM|SIREN)/.test(names.join(' ')) && has(/(when|while|if) (the |a )?\w+( \d)? (is |has )?(stopped|off|not running|stops)/) && !secs.length) { var mo = names.filter(function (n) { return !/LAMP|LIGHT|HORN|ALARM|SIREN/.test(n) })[0] || 'MOTOR', la = names.filter(function (n) { return /LAMP|LIGHT|HORN|ALARM|SIREN/.test(n) })[0]; p = gStartStop({ name: mo }); p.tags.push(outT(la, la)); p.rungs.push(Rg([xio(mo), ote(la)], la + ' is on while ' + mo + ' is off')); say.push('Start and stop for ' + mo + '. ' + la + ' is on whenever ' + mo + ' is off.') }
    else if (names.length >= 2 && has(/longer than|more than|over/) && secs.length && /ALARM|HORN|SIREN|LAMP|LIGHT/.test(names.join(' '))) { var al = names.filter(function (n) { return /ALARM|HORN|SIREN|LAMP|LIGHT/.test(n) })[0], mm = names.filter(function (n) { return n !== al })[0]; p = gStartStop({ name: mm }); p.tags.push(outT(al, al)); p.rungs.push(Rg([xic(mm), ton('T_LONG', secs[0])], 'Time how long ' + mm + ' has run'), Rg([xic('T_LONG.DN'), ote(al)], al + ' after ' + secs[0] + ' s of running')); say.push(al + ' comes on when ' + mm + ' has run longer than ' + secs[0] + ' s.') }
    else if (waitStart && names.length < 2) { p = gStartStop({ name: out1, delay: toS(waitStart) }); say.push('Start and stop for ' + out1 + ' with a ' + toS(waitStart) + ' s start delay.') }
    else if (has(/delay(s|ed|ing)? (turning |shutting |switching )?.{0,14}off/) && secs.length || (offAfter && has(/after (the )?(last |a )?(part|box|switch|door|sensor|eye)/)) || (secs.length && has(/(turn|shut|switch)(s|ing)?\b.{0,22}\boff \d+ \w+ after|(turn|shut|switch)(s|ing)? off .{0,20}\d+ \w+ after/))) { var sn = has(/part|box|sensor|eye/) ? 'SENSOR' : 'SW', o2 = names.filter(function (n) { return !/DOOR|GATE/.test(n) })[0] || 'LAMP'; p = gOffDelay(sn, o2, secs[0]); say.push(o2 + ' stays on ' + secs[0] + ' s after ' + sn + ' turns off.') }
    else if (names.length >= 2 && has(/same time|together|at once/) || (has(/(\d) (motors|pumps|fans|conveyors)/) && has(/same time|together|at once/))) { var kk = t.match(/(\d) (motor|pump|fan|conveyor)s/), arr2 = kk ? Array.apply(0, Array(Math.min(6, +kk[1]))).map(function (_, i) { return kk[2].toUpperCase() + (i + 1) }) : names.slice(0, 6); p = gStartStop({ name: arr2[0] }); arr2.slice(1).forEach(function (n) { p.tags.push(outT(n, n)); p.rungs.push(Rg([xic(arr2[0]), ote(n)], n + ' runs with ' + arr2[0])) }); p.name = 'Start together'; say.push(arr2.join(' and ') + ' start and stop together from one START and one STOP.') }
    else if (has(/star.?delta|wye.?delta|\by.?delta/)) { p = gStarDelta(secs[0] || 5); say.push('Star-delta starter with a ' + (secs[0] || 5) + ' s star time.') }
    else if (has(/two.?hand|both hands|palm button/)) { p = gTwoHand((names[0] || 'PRESS')); say.push('Two-hand control that runs only while both buttons are held, with anti-tie-down. This is a teaching circuit, not safety rated.') }
    else if (has(/alternat|lead.?lag|duplex|swap pumps|take turns/)) { p = gAlternate(); say.push('Two pumps that swap on every pumping call, with high and low level floats.') }
    else if (has(/traffic|stop light|red.*yellow.*green|green.*yellow.*red/)) { p = gTraffic(secs[0] || 10, secs[1] || 3, secs[2] || secs[0] || 10); say.push('Green ' + (secs[0] || 10) + ' s, yellow ' + (secs[1] || 3) + ' s, red ' + (secs[2] || secs[0] || 10) + ' s, repeating.') }
    else if (has(/flash|blink/)) { var nm = names[0] && /LAMP|LIGHT|HORN|SIREN|ALARM/.test(names[0]) ? names[0] : 'LAMP'; p = gFlasher(secs[0] || 1, secs[1] || secs[0] || 1, nm); say.push(nm + ' flashes ' + (secs[0] || 1) + ' s on and ' + (secs[1] || secs[0] || 1) + ' s off while RUN is on.') }
    else if (has(/forward|reverse|reversing|\bfwd\b|\brev\b/)) { p = gFwdRev(names[0]); say.push('Forward and reverse with seal-ins and a mutual interlock so both can never be on together.') }
    else if (has(/\bjog\b|inch/)) { p = gJog(); say.push('Run with seal-in, plus a jog button that runs only while held.') }
    else if (has(/count|(every|after) \d+ (parts|bottles|boxes|items|cars|people)/) && /\d+/.test(raw)) { var n = +(raw.match(/(\d+)/) || [0, 5])[1]; var th = (t.match(/(parts?|bottles?|boxes|items?|cars?|people)/) || [])[1]; p = gCounter(n, 'SENSOR'); var stopIt = has(/stop/) && names.filter(function (x) { return !/LAMP|LIGHT/.test(x) })[0], lampIt = names.filter(function (x) { return /LAMP|LIGHT|HORN|ALARM/.test(x) })[0]; if (stopIt) { p.tags.push(pb('START', 'Start'), pb('STOP', 'Stop'), outT(stopIt, stopIt)); p.rungs.push(seal(['START'], ['STOP', 'FULL'], stopIt, [], stopIt + ' runs until the count is full')); say.push(stopIt + ' stops when the count is reached.') } else if (lampIt) { p.tags.push(outT(lampIt, lampIt)); p.rungs.push(Rg([xic('FULL'), ote(lampIt)], lampIt + ' at the full count')) } say.push('Counts ' + n + ' ' + (th || 'pulses') + ' from a sensor, turns FULL on, and has a RESET button.') }
    else if ((has(/tank|level|float|sump|drain|fill/) && has(/pump|valve/) || has(/sump/))) { var drain = has(/sump|drain|empty|pump out|pump down/) && !has(/fill/); p = gLevel(names.indexOf('PUMP') >= 0 ? 'PUMP' : (names[0] || 'PUMP'), drain ? 'drain' : 'fill'); say.push((drain ? 'Drains' : 'Fills') + ' using a high and a low float switch with a seal-in.') }
    else if (has(/e.?stop|emergency/) && has(/reset/) && !has(/overload/)) { p = gEstop(); say.push('E-stop that must be reset before the motor can start. Teaching circuit, not safety rated.') }
    else if (has(/conveyor/) && has(/jam|blocked|stuck/)) { p = gConveyorJam(); say.push('Conveyor that stops on a jam (photo-eye blocked 8 s) and needs a reset.') }
    else if (has(/gate|door|garage|open.*clos/) && has(/open/) && has(/clos/)) { p = gGarage(); say.push('Open and close with limit switches and an interlock.') }
    else if (has(/purge|burner|igniter|ignition/) && !(stayOn || has(/keeps? running/))) { p = gPurge(); say.push('Blower, pre-purge, igniter, trial and gas sequence. Teaching circuit only.') }
    else if ((has(/cool.?down|run.?on|keeps? running after/) || (has(/stays? on|keeps? running|continues?/) && has(/heater|furnace|burner|boiler|heat/))) && has(/fan|blower/)) { p = gCooldown(/FAN|BLOWER/.test(names[0] || '') ? names[0] : 'FAN', secs[0] || 30); say.push('The fan keeps running ' + (secs[0] || 30) + ' s after the heater drops out.') }
    else if (has(/(both|two|2|three|3|all|either|any) (of the |three |two |3 |2 )?(switches|sensors|inputs|contacts)|(either|any) (switch|sensor|input)/) && !has(/start.*stop/)) { var or = has(/either|any/), ns = has(/three|\b3\b/) ? 3 : 2; p = gLogic(names[0] || 'LAMP', ns, or); say.push((names[0] || 'LAMP') + (or ? ' comes on when any one of ' + ns + ' switches is on.' : ' comes on only when all ' + ns + ' switches are on.')) }
    else if (names.length >= 2 && !stayOn && has(/then|after|followed|next|sequence|apart|stagger|wait/)) { if (names.length === 2 && /\bafter (the )?[a-z]+/.test(t) && !/then|, after|after \d/.test(t)) names.reverse(); p = gSequence(names.slice(0, 6), secs.length ? secs : [5]); say.push('Sequence start: ' + names.slice(0, 6).join(' then ') + ', delays ' + (secs.length ? secs.join(', ') : '5') + ' s.') }
    else if (has(/(\d+)\s*(motors|pumps|fans|conveyors)/) && has(/sequence|one after|in order|staggered|apart|seconds? (after|later|between)|delay/)) { var k = Math.min(6, +(t.match(/(\d+)\s*(motors|pumps|fans|conveyors)/)[1])), base = (t.match(/(motor|pump|fan|conveyor)s/) || [0, 'motor'])[1].toUpperCase(), arr = []; for (var i = 1; i <= k; i++) arr.push(base + i); p = gSequence(arr, secs.length ? secs : [5]); say.push('Sequence start of ' + k + ' ' + base.toLowerCase() + 's, ' + (secs[0] || 5) + ' s apart.') }
    else if ((has(/stays? on|keeps? running|off.?delay|delay(ed)? off/) || stayOn) && secs.length) { p = gOffDelay(has(/sensor|eye/) ? 'SENSOR' : 'SW', names.filter(function (x) { return x }).slice(-1)[0] || 'LAMP', secs[0]); say.push('The output stays on ' + secs[0] + ' s after the input turns off.') }
    else if (has(/(turns? on|starts?|comes? on|energi[sz]es?).*(after|delay)|on.?delay|delay(ed)? on|after \d+/) && secs.length && !offAfter && !startDelay && !has(/start.*stop|stop.*start|(stop|stops|shut|shuts|off) (off )?after/)) { p = gOnDelay(has(/sensor|eye/) ? 'SENSOR' : 'SW', names[0] || 'LAMP', secs[0]); say.push((names[0] || 'LAMP') + ' turns on ' + secs[0] + ' s after the input turns on.') }
    else if (has(/alarm|horn|siren/) && has(/latch|ack|acknowledge|stay on|reset/)) { p = prog('Latching alarm', [sw('FAULT', 'Fault input'), pb('ACK', 'Acknowledge'), outT('ALARM', 'Alarm')], [Rg([xic('FAULT'), E('OTL', 'ALARM')], 'Latch the alarm on'), Rg([xic('ACK'), xio('FAULT'), E('OTU', 'ALARM')], 'Clear only when acknowledged and the fault is gone')]); say.push('Alarm that latches on a fault and clears only after acknowledge with the fault gone.') }
    else if (has(/start|stop|run|turn on|control|motor|pump|fan|compressor|conveyor/) || (names.length && offAfter)) {
      var o = { name: first, starts: has(/two (start|station)|2 (start|station)|both stations|multiple|from two|from 2/) ? 2 : 1, stops: has(/two (stop|station)|2 (stop|station)|both stations|multiple|from two|from 2/) ? 2 : 1, ovl: has(/overload|thermal|\bol\b|trip/), estop: has(/e.?stop|emergency/), light: !/LIGHT|LAMP/.test(first) && has(/light|lamp|indicator|pilot/) && has(/run|on|indicator|pilot/) }
      var dm = t.match(/(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|s)\s*(?:after|delay)|(?:after|delay(?:ed)?(?: of| by)?)\s*(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|s\b)/)
      if (startDelay) o.delay = toS(startDelay)
      else if (dm && !offAfter && has(/delay|after/) && !has(/run (for|only)|for \d+|stop after|shut.*after/)) o.delay = +(dm[1] || dm[2])
      var fm = offAfter || runFor
      if (fm) o.runfor = toS(fm)
      var pm = t.match(/\b(?:if|when|unless|while|until) (?:the |a |its )?(guard|door|gate|cover|lid|low water|pressure|temperature|flow|level)\b/)
      if (pm) o.permit = pm[1].toUpperCase().replace(' ', '_') + '_OK'
      p = gStartStop(o); say.push('Start and stop for ' + first + ' with a seal-in' + (o.starts > 1 ? ', two start buttons in parallel' : '') + (o.stops > 1 ? ', two stop buttons in series' : '') + (o.ovl ? ', an overload trip' : '') + (o.estop ? ', an emergency stop' : '') + (o.light ? ', a run light' : '') + (o.delay ? ', a ' + o.delay + ' s start delay' : '') + (o.runfor ? ', a ' + o.runfor + ' s run limit' : '') + '.')
      if (o.permit) say.push('It runs only while ' + o.permit + ' is on, and drops out when that contact opens.')
      if (has(/\d+ (motors|pumps|fans|conveyors|compressors)/)) say.push('Check this: you mentioned more than one, and I built one. For several, say how far apart they start, like "two pumps start 5 seconds apart".')
    }
    if (!p) {
      var w = words(raw), score = PRESETS.map(function (x) { var hay = words(x.title + ' ' + x.kw), n = 0; w.forEach(function (a) { if (hay.indexOf(a) >= 0) n++ }); return { x: x, n: n } }).filter(function (s) { return s.n }).sort(function (a, b) { return b.n - a.n }).slice(0, 3).map(function (s) { return s.x })
      return { fail: true, msg: 'I could not tell what circuit that is. Try naming the thing and the behaviour, like "pump with high and low float" or "three conveyors start 5 seconds apart".', suggestions: score }
    }
    var ign = (t.match(/\b(when|if|while|unless|until|either|hold|again|fails?|before|not)\b/g) || []).filter(function (w, i, a) { return a.indexOf(w) === i })
    if (/^Start and stop for/.test(say[0] || '') && say.length === 1 && ign.length && !/overload|emergency|run limit|start delay/.test(say[0]) && !/_OK is on/.test(say.join(' ')) && !/T_OFF|T_LONG/.test(JSON.stringify(p)) && p.tags.length < 5) say.push('Check this: I built a basic start and stop. The "' + ign.join('" and "') + '" part of your sentence was not used.')
    if (/^Sequence start/.test(say[0] || '') && has(/\bstops?\b|for (\d+) (hour|minute|second)/)) say.push('Check this: this sequence only times the starts. The stopping part of your sentence was not used.')
    // name anything in the sentence that the basic start / stop did not use
    if (/^Start and stop for/.test(say[0] || '')) {
      var usedAll = JSON.stringify(p), missed = names.filter(function (n) { return usedAll.indexOf(n) < 0 && !(/^(LIGHT|LAMP)$/.test(n) && /run light/.test(say[0])) }).map(function (n) { return n.toLowerCase() })
      var odd = (t.match(/\b(high|low|hot|cold|either|both|soft)\b/g) || []).filter(function (w, i, a) { return a.indexOf(w) === i && !(w === 'low' && /LOW_WATER/.test(usedAll)) && !(w === 'both' && /two (start|stop)/.test(say[0])) })
      var tripDoes = has(/(overload|trips?)\b.{0,20}\bturns? on\b/)
      if (missed.length || odd.length || tripDoes) say = say.filter(function (x) { return !/^Check this: I built a basic/.test(x) }).concat('Check this: ' + (missed.length ? 'I did not build the ' + missed.join(' or the ') + '. ' : '') + (odd.length ? 'I did not use the word "' + odd.join('" or "') + '". ' : '') + (tripDoes ? 'I did not build the part that turns something on when the overload trips. ' : '') + 'Read the rungs before you rely on them, or describe that part on its own.')
    }
    if (/^(Fills|Drains) using/.test(say[0] || '') && has(/\beither\b|\bany\b/)) say.push('Check this: I built one low and one high float. The "either" part of your sentence was not used.')
    // be honest about times that did not make it into the program
    var used = JSON.stringify(p), lost = secs.filter(function (s) { return used.indexOf('"preset":' + s) < 0 })
    if (lost.length) say.push('Not used: I could not place the time of ' + lost.join(' s and ') + ' s. Add a timer for it, or reword that part.')
    return { prog: p, say: say, name: p.name }
  }

  /* ---------- troubleshooter ---------- */
  function nodesOf(prog) { var out = []; prog.rungs.forEach(function (r, i) { (function f(s) { s.nodes.forEach(function (n) { if (n.t === 'par') n.branches.forEach(f); else out.push({ n: n, rung: i, ser: s }) }) })(r) }); return out }
  function analyze(prog) {
    var out = [], all = nodesOf(prog), coils = {}, defined = {}, timers = {}, counters = {}, resets = {}, unl = {}, lat = {}
    prog.tags.forEach(function (t) { defined[t.name] = t.kind })
    all.forEach(function (o) {
      var n = o.n, k = n.kind, tg = n.tag
      if (k === 'OTE') (coils[tg] = coils[tg] || []).push(o.rung)
      if (k === 'OTL') lat[tg] = (lat[tg] || []).concat(o.rung)
      if (k === 'OTU') unl[tg] = 1
      if (k === 'TON' || k === 'TOF') timers[tg] = n
      if (k === 'CTU' || k === 'CTD') counters[tg] = n
      if (k === 'RES') resets[tg] = 1
    })
    Object.keys(coils).forEach(function (t) { if (coils[t].length > 1) out.push({ level: 'bad', msg: 'Double coil: ' + t + ' is energized in rungs ' + coils[t].join(' and ') + '. The last rung scanned wins, so the earlier one is ignored.', fix: 'Combine the conditions into one rung with a branch (OR), or use different output names.' }) })
    Object.keys(lat).forEach(function (t) { if (coils[t]) out.push({ level: 'bad', msg: t + ' has both an OTE and a latch (OTL) instruction. They fight each other every scan.', fix: 'Use OTE alone, or OTL with a matching OTU.' }); if (!unl[t]) out.push({ level: 'warn', msg: t + ' is latched with OTL but nothing ever unlatches it (no OTU).', fix: 'Add an OTU for ' + t + ' on a reset or stop condition.' }) })
    all.forEach(function (o) {
      var n = o.n, tg = n.tag || ''
      if (!tg && n.kind !== 'ONS') { out.push({ level: 'warn', msg: 'Rung ' + o.rung + ': a ' + n.kind + ' has no tag name.', fix: 'Click it and type a tag, or press Auto-fix.' }); return }
      if (/^(XIC|XIO|CMP)$/.test(n.kind)) {
        var base = tg.split('.')[0], member = tg.split('.')[1]
        if (!defined[tg] && !defined[base] && !coils[tg] && !lat[tg] && !timers[base] && !counters[base]) out.push({ level: 'bad', msg: 'Rung ' + o.rung + ': ' + n.kind + ' ' + tg + ' is never driven. Nothing turns it on, so this contact stays ' + (n.kind === 'XIC' ? 'open' : 'closed') + '.', fix: 'Make ' + tg + ' an input, or drive it from an output coil.' })
        if (member && !timers[base] && !counters[base]) out.push({ level: 'bad', msg: 'Rung ' + o.rung + ': ' + tg + ' reads a timer or counter that does not exist.', fix: 'Add a TON, TOF, CTU or CTD named ' + base + '.' })
      }
      if ((n.kind === 'TON' || n.kind === 'TOF') && !(+n.preset > 0)) out.push({ level: 'warn', msg: 'Rung ' + o.rung + ': timer ' + tg + ' has a preset of 0, so it finishes instantly.', fix: 'Set a preset in seconds.' })
    })
    Object.keys(counters).forEach(function (t) { if (!resets[t] && counters[t].kind === 'CTU') out.push({ level: 'warn', msg: 'Counter ' + t + ' counts up but is never reset.', fix: 'Add a rung with a RES ' + t + ' on a reset pushbutton.' }) })
    prog.rungs.forEach(function (r, i) {
      var tg = {}, conflict = null, sealTag = null, hasXio = false, outTag = null
      r.nodes.forEach(function (n) {
        if (n.t === 'par') { n.branches.forEach(function (b) { b.nodes.forEach(function (m) { if (m.t !== 'par' && m.kind === 'XIC') sealTag = sealTag || m.tag }) }) }
        else { if (n.kind === 'XIC') { if (tg[n.tag] === 'XIO') conflict = n.tag; tg[n.tag] = 'XIC' } if (n.kind === 'XIO') { hasXio = true; if (tg[n.tag] === 'XIC') conflict = n.tag; tg[n.tag] = 'XIO' } if (n.kind === 'OTE') outTag = n.tag }
      })
      if (conflict) out.push({ level: 'bad', msg: 'Rung ' + i + ' needs ' + conflict + ' on and off at the same time, so it can never be true.', fix: 'Remove one of the two contacts.' })
      if (outTag && sealTag === outTag && !hasXio) out.push({ level: 'warn', msg: 'Rung ' + i + ' seals ' + outTag + ' in, but has no stop (an XIO in series). Once on, it can never turn off.', fix: 'Add an XIO for a stop pushbutton in series with the seal-in.' })
    })
    var seals = []; prog.rungs.forEach(function (r, i) { r.nodes.forEach(function (n) { if (n.t === 'elem' && n.kind === 'OTE' && /^(FWD|REV|UP|DOWN|OPEN|CLOS|CW|CCW|STAR|DELTA|RAISE|LOWER)/i.test(n.tag)) seals.push({ tag: n.tag, i: i }) }) })
    seals.forEach(function (a) { seals.forEach(function (b) { if (a.i < b.i || (a.i === b.i && a.tag < b.tag)) { var ra = prog.rungs[a.i], rb = prog.rungs[b.i]; var refB = JSON.stringify(ra).indexOf('"tag":"' + b.tag + '"') >= 0, refA = JSON.stringify(rb).indexOf('"tag":"' + a.tag + '"') >= 0; if (!refB && !refA && a.tag !== b.tag) out.push({ level: 'warn', msg: a.tag + ' and ' + b.tag + ' look like opposite directions, but neither rung checks the other. Both could turn on together.', fix: 'Add an XIO ' + b.tag + ' in the ' + a.tag + ' rung and an XIO ' + a.tag + ' in the ' + b.tag + ' rung.' }) } }) })
    return out
  }
  /* live: why is this output off (or on)? uses the running scan's power flow */
  function why(prog, R, tag) {
    var rung = -1, coil = null
    prog.rungs.forEach(function (r, i) { (function f(s) { s.nodes.forEach(function (n) { if (n.t === 'par') n.branches.forEach(f); else if ((n.kind === 'OTE' || n.kind === 'OTL' || n.kind === 'OTU') && n.tag === tag && !coil) { coil = n; rung = i } }) })(r) })
    if (!coil) return { msg: 'No rung energizes ' + tag + '. Nothing in this program can turn it on.' }
    var r = prog.rungs[rung], pw = R && R.power ? R.power : {}, on = !!(R && R.read && R.read(tag))
    if (on) return { msg: tag + ' is on because rung ' + rung + ' is energized.' }
    for (var i = 0; i < r.nodes.length; i++) {
      var n = r.nodes[i], q = pw[n.id]
      if (q && q.i && !q.o) {
        if (n.t === 'par') { var names = []; n.branches.forEach(function (b) { b.nodes.forEach(function (m) { if (m.t !== 'par' && m.tag) names.push(m.kind + ' ' + m.tag) }) }); return { msg: 'Rung ' + rung + ' stops at a branch: none of its paths conduct (' + names.join(', ') + ').', node: n.id } }
        var st = R.read(n.tag)
        return { msg: 'Rung ' + rung + ' stops at ' + n.kind + ' ' + n.tag + '. ' + (n.kind === 'XIC' ? n.tag + ' is off, so this contact is open.' : n.kind === 'XIO' ? n.tag + ' is on, so this normally closed contact is open.' : 'That condition is false right now.'), node: n.id }
      }
      if (q && !q.i) return { msg: 'Rung ' + rung + ' has no power reaching ' + n.kind + ' ' + (n.tag || '') + '.', node: n.id }
    }
    return { msg: 'Rung ' + rung + ' is false, so ' + tag + ' is off.' }
  }
  var SYMPTOMS = [
    { id: 'wontstart', q: 'An output will not turn on', pick: 'out', tips: ['Press RUN and toggle the inputs the rung needs. The wires turn green as far as power gets.', 'Find the first contact where green stops. That condition is false.', 'Remember a stop button wired normally closed is an XIO: pressing it (switch on) opens it.', 'If the coil is in two rungs, the later one overrides the earlier.'] },
    { id: 'wontstop', q: 'An output will not turn off', pick: 'out', tips: ['Look for an OTL with no OTU, or a seal-in with no XIO stop in series.', 'Check for a second coil of the same name in a lower rung.', 'A timer done bit stays on while its rung stays true.'] },
    { id: 'flicker', q: 'An output flickers or chatters', pick: null, tips: ['Two rungs may be driving the same coil with different results.', 'A seal-in that reads its own output is fine, but a contact that depends on a timer that the coil also resets will oscillate.', 'Use a one-shot (ONS) if you only want one scan of action.'] },
    { id: 'timer', q: 'A timer never finishes', pick: null, tips: ['A TON resets whenever its rung goes false. Keep the rung true for the whole preset time.', 'Check the preset is in seconds and the speed selector is not at 1x when you expect 20x.', 'If another rung resets the timer (RES), it may be firing each scan.'] },
    { id: 'counter', q: 'A counter counts wrong', pick: null, tips: ['CTU counts only the false-to-true change, so a held input counts once.', 'Without a RES the count never goes back to zero.', 'Use the Reset button on the left to clear counts between tests.'] },
    { id: 'both', q: 'Two outputs are on at the same time', pick: null, tips: ['Add an XIO of each output into the other rung (an electrical interlock).', 'Press START for both and confirm only the first one seals.', 'Real forward/reverse starters also add a mechanical interlock between the two contactors.'] }
  ]
  return { PRESETS: PRESETS, BUILTIN: BUILTIN, describe: describe, analyze: analyze, why: why, SYMPTOMS: SYMPTOMS, gen: { startStop: gStartStop, sequence: gSequence } }
})
