/* Ladder Logic helper panel: Describe it, Presets, Troubleshoot, Lessons. */
(function () {
  'use strict'
  var LP = window.LadderPlus, host = null, panel = null, open = null
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function note(t) { var n = host.querySelector('.lad-note'); if (n) { n.innerHTML = t || ''; n.style.display = t ? '' : 'none' } }
  function say(t) { var r = panel.querySelector('.lp-out'); if (r) r.innerHTML = t }
  function allPresets() {
    var out = LP.BUILTIN.map(function (b) { return { id: b[0], cat: b[1], title: b[2], builtin: true } })
    return out.concat(LP.PRESETS)
  }
  function loadPreset(id) {
    var b = LP.PRESETS.filter(function (p) { return p.id === id })[0]
    if (b) { var pr = b.build(); Ladder.load(pr, b.title); note(b.note); return b }
    Ladder.loadExample(id); return null
  }

  var FREE = [
    { id: 'l1', title: 'What ladder logic is', time: '4 min', sections: [
      { h: 'A circuit drawn as a program', p: ['Ladder logic looks like the relay diagrams electricians already read. Two vertical <b>rails</b> carry power, and each horizontal <b>rung</b> is one circuit. If a path of closed contacts links the left rail to a coil, the coil turns on.'] },
      { h: 'The scan', p: ['A PLC does not wire anything. It repeats a loop called the <b>scan</b>: read the inputs, solve every rung from top to bottom, write the outputs. This is why rung order matters and why two rungs driving the same coil cause trouble.'], load: 'seal' },
      { h: 'The two parts of a rung', points: ['<b>Conditions</b> on the left (contacts, timer bits, comparisons).', '<b>Actions</b> on the right (coils, timers, counters).', 'Contacts in series are AND. Contacts in parallel are OR.'] }
    ], quiz: [
      { q: 'What does a PLC do on each scan?', o: ['Reads inputs, solves the rungs, updates outputs', 'Only runs the rung you press', 'Rewires the field devices', 'Resets all timers'], a: 0, e: 'Input scan, program scan, output update, over and over.' },
      { q: 'Two contacts in series on a rung act like', o: ['OR', 'AND', 'NOT', 'XOR'], a: 1, e: 'Both must be true for power to reach the coil.' },
      { q: 'Contacts in parallel act like', o: ['AND', 'OR', 'a timer', 'a counter'], a: 1, e: 'Either path can pass power.' }] },
    { id: 'l2', title: 'Contacts and coils: XIC and XIO', time: '5 min', sections: [
      { h: 'XIC and XIO', p: ['<b>XIC</b> (examine if closed) is true when its bit is on, like a normally open contact. <b>XIO</b> (examine if open) is true when its bit is off, like a normally closed contact.'] },
      { h: 'Why a stop button is an XIO', p: ['A real stop button is wired <b>normally closed</b> so a broken wire stops the machine. In the program the input is on while the circuit is healthy, so you read it as XIC. In this simulator the STOP switch is on when pressed, so it is shown as an XIO that opens when you press it. Always check which way a device is wired before you choose.'], load: 'seal' },
      { h: 'Coils', p: ['<b>OTE</b> energizes while its rung is true. <b>OTL</b> latches on and <b>OTU</b> unlatches. Use one OTE per output name.'] }
    ], quiz: [
      { q: 'XIO is true when its bit is', o: ['On', 'Off', 'Latched', 'Counting'], a: 1, e: 'It passes power when the bit is off, like a normally closed contact.' },
      { q: 'Why are stop buttons normally closed in real panels?', o: ['They are cheaper', 'A broken wire then stops the machine', 'PLCs need it', 'To save power'], a: 1, e: 'Fail-safe: loss of the circuit looks like pressing stop.' },
      { q: 'How many OTE coils should drive one output?', o: ['One', 'Two', 'As many as you like', 'None'], a: 0, e: 'With two, the last rung scanned wins and the first is ignored.' }] },
    { id: 'l3', title: 'The seal-in (holding circuit)', time: '5 min', sections: [
      { h: 'Remembering with a contact', p: ['A pushbutton is only on while you hold it. To keep a motor running, the motor coil\'s own contact is placed in parallel with START. Once the coil is on, that contact closes and keeps the rung true after you let go.'], load: 'seal' },
      { h: 'Where the stop goes', p: ['The stop contact goes in series with the whole rung, after the branch. Pressing stop breaks the path, the coil drops, the seal contact opens, and START must be pressed again.'] },
      { h: 'Common mistake', p: ['A seal-in with no stop in series can never turn off. The Troubleshoot tab flags this for you.'] }
    ], quiz: [
      { q: 'In a seal-in, the seal contact is wired', o: ['In series with STOP', 'In parallel with START', 'After the coil', 'On its own rung only'], a: 1, e: 'It parallels START so the rung stays true once the coil is on.' },
      { q: 'Where does the stop contact go?', o: ['In parallel with the seal', 'In series with the whole rung', 'Nowhere', 'On a different coil'], a: 1, e: 'Breaking the series path drops the coil.' },
      { q: 'You release START and the motor stops. The likely cause is', o: ['Missing seal-in contact', 'Too big a timer', 'A counter', 'A one-shot'], a: 0, e: 'Without the seal contact the rung is true only while START is held.' }] },
    { id: 'l4', title: 'Timers: TON and TOF', time: '5 min', sections: [
      { h: 'On-delay (TON)', p: ['A TON counts while its rung is true. When it reaches the preset, its <b>DN</b> (done) bit turns on. When the rung goes false, it resets to zero.'], load: 'ondelay' },
      { h: 'Off-delay (TOF)', p: ['A TOF turns its done bit on as soon as the rung is true and keeps it on for the preset time after the rung goes false. It is the tool for cool-down fans and lights that stay on after you leave.'], load: 'offdelay' },
      { h: 'Using the bits', p: ['Read a timer with a contact on its bit, for example <b>T1.DN</b>. The timer instruction itself does not switch anything, so a separate rung uses its bit to drive an output.'] }
    ], quiz: [
      { q: 'A TON resets when', o: ['The preset is reached', 'Its rung goes false', 'The PLC scans', 'DN turns on'], a: 1, e: 'It only holds its count while the rung stays true.' },
      { q: 'Which timer keeps an output on after the input turns off?', o: ['TON', 'TOF', 'CTU', 'ONS'], a: 1, e: 'TOF delays the turn-off.' },
      { q: 'To use a timer to drive a lamp you', o: ['Wire the lamp to the timer', 'Use a contact on T1.DN in a rung with an OTE', 'Use an OTU', 'Nothing, it is automatic'], a: 1, e: 'The timer sets a bit and another rung acts on it.' }] },
    { id: 'l5', title: 'Counters and one-shots', time: '4 min', sections: [
      { h: 'CTU counts changes', p: ['A CTU adds one each time its rung goes from false to true. Holding the input on counts once. Its DN bit turns on at the preset, and a RES instruction clears it.'], load: 'counter' },
      { h: 'One-shots', p: ['An <b>ONS</b> passes power for a single scan on each rising edge. Use it to count or trigger something exactly once per button press.'] }
    ], quiz: [
      { q: 'A CTU counts', o: ['Every scan the input is on', 'Each false-to-true change', 'Each true-to-false change', 'Seconds'], a: 1, e: 'Rising edges only.' },
      { q: 'What clears a counter?', o: ['A TON', 'A RES with the same name', 'An XIO', 'Nothing'], a: 1, e: 'RES sets the count back to zero.' }] },
    { id: 'l6', title: 'Interlocks and safe habits', time: '5 min', sections: [
      { h: 'Electrical interlocks', p: ['Forward and reverse contactors must never be on together. Put an XIO of each output in the other\'s rung. Real starters also use a mechanical interlock between the two contactors, because software alone is not enough.'], load: 'fwdrev' },
      { h: 'Habits that prevent trouble', points: ['One coil per output name.', 'Stops and overloads in series, read as fail-safe.', 'Name tags clearly (PUMP1, not O:3).', 'Test each rung with RUN and the speed control before connecting real equipment.', 'Safety functions such as e-stops belong in listed safety hardware, not only in a general PLC program.'] }
    ], quiz: [
      { q: 'What stops forward and reverse from both turning on?', o: ['A bigger fuse', 'An XIO of each in the other rung', 'A counter', 'A one-shot'], a: 1, e: 'Each rung checks that the other is off.' },
      { q: 'Software interlocks alone are enough for forward/reverse starters.', o: ['True', 'False, add a mechanical interlock too'], a: 1, e: 'A welded contactor or a program fault would defeat software-only protection.' }] }
  ]

  function build(h) {
    host = h
    if (host.querySelector('.lp-bar')) return
    var bar = document.createElement('div'); bar.className = 'lp-bar'
    bar.innerHTML = '<button class="lp-pill" data-lp="describe">✨ Describe it</button><button class="lp-pill" data-lp="presets">Presets</button><button class="lp-pill" data-lp="trouble">Troubleshoot</button><button class="lp-pill" data-lp="lessons">Lessons</button>'
    var main = host.querySelector('.lad-main'); main.parentNode.insertBefore(bar, main)
    panel = document.createElement('div'); panel.className = 'lp-panel'; panel.hidden = true; main.parentNode.insertBefore(panel, main)
    bar.onclick = function (e) { var b = e.target.closest('[data-lp]'); if (!b) return; toggle(b.dataset.lp) }
  }
  function toggle(k) {
    var bar = host.querySelector('.lp-bar')
    if (open === k) { open = null; panel.hidden = true; bar.querySelectorAll('.lp-pill').forEach(function (b) { b.classList.remove('on') }); return }
    open = k; panel.hidden = false
    bar.querySelectorAll('.lp-pill').forEach(function (b) { b.classList.toggle('on', b.dataset.lp === k) })
    ;({ describe: pDescribe, presets: pPresets, trouble: pTrouble, lessons: pLessons })[k]()
  }

  function pDescribe() {
    var ex = ['start and stop a pump with an overload and a run light', 'three conveyors that start 5 seconds apart', 'fill a tank with a pump using low and high float switches', 'flash a lamp 2 seconds on and 1 second off', 'alternate two pumps', 'count 12 bottles and light a lamp']
    panel.innerHTML = '<div class="lp-h">Tell me what you want the circuit to do</div><div class="lp-row"><input class="lp-in" id="lp-text" type="text" maxlength="240" placeholder="for example: start and stop a pump with an overload and a run light" aria-label="Describe the circuit"><button class="lp-go" id="lp-build">Build it</button></div><div class="lp-chips">' + ex.map(function (x) { return '<button class="lp-chip" data-ex="' + esc(x) + '">' + esc(x) + '</button>' }).join('') + '</div><div class="lp-out" aria-live="polite"></div><div class="lp-fine">This builds from patterns it knows: start/stop with options, sequences, timers, counters, forward/reverse, star-delta, pump and tank control, alternation, traffic light, alarms and more. Check the result before you use it on real equipment.</div>'
    var inp = panel.querySelector('#lp-text')
    function go() {
      var d = LP.describe(inp.value)
      if (d.fail) { say('<div class="lp-warn">' + esc(d.msg) + '</div>' + (d.suggestions.length ? '<div class="lp-chips">Closest presets: ' + d.suggestions.map(function (s) { return '<button class="lp-chip" data-pre="' + s.id + '">' + esc(s.title) + '</button>' }).join('') + '</div>' : '')); return }
      Ladder.load(d.prog, d.name); note('Built from your description. Press <b>RUN</b>, then switch the inputs to test it.')
      say('<div class="lp-ok"><b>Built: ' + esc(d.name) + '.</b><ul>' + d.say.map(function (s) { return '<li>' + esc(s) + '</li>' }).join('') + '</ul>Every rung has a comment. Switch inputs in the right panel to test.</div>')
    }
    panel.querySelector('#lp-build').onclick = go
    inp.onkeydown = function (e) { if (e.key === 'Enter') go() }
    panel.onclick = function (e) { var c = e.target.closest('[data-ex]'); if (c) { inp.value = c.dataset.ex; go() } var p = e.target.closest('[data-pre]'); if (p) { loadPreset(p.dataset.pre) } }
    inp.focus()
  }

  function pPresets() {
    var all = allPresets(), cats = []
    all.forEach(function (p) { if (cats.indexOf(p.cat) < 0) cats.push(p.cat) })
    panel.innerHTML = '<div class="lp-h">Presets <span class="lp-sub">' + all.length + ' ready-to-run circuits</span></div>' + cats.map(function (c) {
      return '<div class="lp-cat">' + esc(c) + '</div><div class="lp-chips">' + all.filter(function (p) { return p.cat === c }).map(function (p) { return '<button class="lp-chip lp-pre" data-pre="' + p.id + '">' + esc(p.title) + '</button>' }).join('') + '</div>'
    }).join('') + '<div class="lp-out" aria-live="polite"></div>'
    panel.onclick = function (e) { var b = e.target.closest('[data-pre]'); if (!b) return; var p = loadPreset(b.dataset.pre); say('<div class="lp-ok">' + (p ? p.note : 'Loaded. See the note above the ladder.') + '</div>') }
  }

  function outputs() { var m = Ladder.model(), o = {}; m.tags.forEach(function (t) { if (t.kind === 'output') o[t.name] = 1 }); (function () { var all = []; m.rungs.forEach(function (r) { (function f(s) { s.nodes.forEach(function (n) { if (n.t === 'par') n.branches.forEach(f); else if (/^(OTE|OTL)$/.test(n.kind) && n.tag) o[n.tag] = 1 }) })(r) }) })(); return Object.keys(o) }
  function pTrouble() {
    var res = LP.analyze(Ladder.model())
    var outs = outputs()
    panel.innerHTML = '<div class="lp-h">Troubleshoot <button class="lp-chip" id="lp-re">Check again</button></div>' +
      '<div class="lp-box"><b>Program check</b>' + (res.length ? '<ul class="lp-iss">' + res.map(function (r) { return '<li class="' + r.level + '">' + esc(r.msg) + '<br><span>Fix: ' + esc(r.fix) + '</span></li>' }).join('') + '</ul>' : '<p class="lp-ok">No problems found. Every contact is driven, no double coils, and every latch can be cleared.</p>') + '</div>' +
      '<div class="lp-box"><b>Why is an output off?</b><div class="lp-row"><select id="lp-out" class="lp-in">' + outs.map(function (o) { return '<option>' + esc(o) + '</option>' }).join('') + '</select><button class="lp-go" id="lp-why">Find out</button></div><div class="lp-out" id="lp-whyout" aria-live="polite">Press RUN, set the inputs, then ask. It walks the rung and shows the first contact that blocks power.</div></div>' +
      '<div class="lp-box"><b>What is going wrong?</b>' + LP.SYMPTOMS.map(function (s) { return '<details><summary>' + esc(s.q) + '</summary><ul>' + s.tips.map(function (t) { return '<li>' + esc(t) + '</li>' }).join('') + '</ul></details>' }).join('') + '</div>'
    panel.querySelector('#lp-re').onclick = pTrouble
    panel.querySelector('#lp-why').onclick = function () {
      var t = panel.querySelector('#lp-out').value, w = LP.why(Ladder.model(), Ladder.runtime(), t)
      var rt = document.querySelector('#ladder-root .lad-run .lt'), idle = !!rt && rt.textContent.trim() === 'RUN'
      panel.querySelector('#lp-whyout').innerHTML = '<div class="lp-ok">' + (idle ? 'The program is not running, so this reads the last state. Press RUN first. ' : '') + esc(w.msg) + '</div>'; if (w.node) { try { Ladder.select(w.node) } catch (e) {} }
    }
  }

  function pLessons() {
    panel.innerHTML = '<div class="lp-h">Ladder logic lessons</div><div id="lp-lessons"></div>'
    var go = function () { if (!window.LessonKit) return; LessonKit.mount(panel.querySelector('#lp-lessons'), { tool: 'ladder', free: FREE, onLoad: function (id) { loadPreset(id) } }) }
    if (window.LessonKit) go(); else { var s = document.createElement('script'); s.src = '/lessons.js?v=1'; s.onload = go; document.head.appendChild(s) }
  }

  window.LadderUI = { mount: build }
})()
