/* VoltCE Code Beats: short sung memory aids for electrical code topics.
   Audio never starts by itself; each track plays only when the visitor presses play, and only one plays at a time.
   Music and vocals are AI generated. The lyrics shown are the written lyrics; the sung version may differ slightly. */
(function () {
  'use strict'
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  var TRACKS = [
    { n: 2, t: 'Count That Box', style: 'Dark hip-hop', f: 'count-that-box.mp3',
      lyr: ['Count that box, volume not wires.', 'Read the table, check the allowance.', 'Count that box, count that box.', 'Clamps, yokes, grounds, they all count.', 'Three fourteen sixteen, count that box.'],
      note: 'Box fill, NEC 314.16: use the volume and the item allowances, not a simple wire count.' },
    { n: 3, t: 'Forty Percent', style: 'Blues rock', f: 'forty-percent.mp3',
      lyr: ['One wire in the pipe, fifty-three.', 'Two wires, thirty-one.', 'Three or more, it\'s forty,', 'Now the math is done.', 'Fifty-three, thirty-one, forty,', 'Count the jacket, not just the copper.', 'It\'s a limit, not a target,', 'Read the notes before you pull.'],
      note: 'Conduit fill, NEC Chapter 9, Table 1: 53% for one conductor, 31% for two, 40% for more than two. Table notes and exceptions apply. Illustration only, not a sizing calculation.' },
    { n: 4, t: 'Clear the Fault', style: 'Hard rock', f: 'clear-the-fault.mp3',
      lyr: ['Back to the source. Back to the source.', 'Bond it back to the source.', 'Earth won\'t clear the fault.', 'Back to the source.'],
      note: 'Grounding and bonding, NEC 250.4(A)(5): the fault current path must run back to the source. The earth is not the fault path.' },
    { n: 9, t: 'Six and Twelve', style: 'Country pop', f: 'six-and-twelve.mp3',
      lyr: ['No point on the wall more than six feet away.', 'Twelve feet between, at most.', 'Six and twelve, six and twelve.', 'Measure the floor line, count the breaks.', 'Six and twelve, read before you make.'],
      note: 'Receptacle spacing, NEC 210.52(A): along the floor line of wall space, no point more than 6 ft from an outlet, so outlets are no more than 12 ft apart. Countertops and other areas have their own rules.' },
    { n: 10, t: 'Motor Math', style: 'Blues rock', f: 'motor-math.mp3',
      lyr: ['One motor, continuous duty.', 'One twenty-five percent of table full-load.', 'Motor math, table for the wire.', 'Nameplate for the overload.', 'One twenty-five percent, check the exceptions.'],
      note: 'Motor branch circuits, NEC 430.6(A)(1) and 430.22: conductors are generally sized at 125% of the table full-load current for a single continuous-duty motor. Overload protection uses the nameplate current. Exceptions apply.' },
    { n: 12, t: 'Protect That Wire', style: 'Rock', f: 'protect-that-wire.mp3',
      lyr: ['Overload and fault are not the same.', 'Match the breaker to the wire.', 'Protect that wire, protect that wire.', 'Read two forty, check the rating.', 'Protect that wire.'],
      note: 'Overcurrent protection, NEC Article 240: conductor ampacity, device rating, application and exceptions all matter.' },
    { n: 13, t: 'Parallel Power', style: 'Dark hip-hop', f: 'parallel-power.mp3',
      lyr: ['Parallel power. Match the pair.', 'Same length, same size, same metal.', 'Same insulation. Match the pair.', 'One-oh and larger. Parallel power.'],
      note: 'Parallel conductors, NEC 310.10 (the subsection letter varies by edition): generally 1/0 AWG and larger, with the same length, material, size, insulation and terminations. Exceptions apply.' },
    { n: 14, t: 'Three and Five', style: 'Acoustic pop', f: 'three-and-five.mp3',
      lyr: ['Three percent on the branch.', 'Five percent for feeder and branch together.', 'Three and five, three and five.', 'A recommendation, not a rule.', 'Three and five, check the equipment.'],
      note: 'Voltage drop: 3% on a branch circuit and 5% for feeder plus branch circuit are recommendations in informational notes, not enforceable limits. Check your adopted edition and the equipment instructions.' },
    { n: 15, t: 'Find It in the Book', style: 'Pop-rock anthem', f: 'find-it-in-the-book.mp3',
      lyr: ['Check the edition, check the scope.', 'Read the definitions, the exceptions, the table notes.', 'Find it in the book, find it in the book.', 'Don\'t guess the rule.', 'Find it in the book.'],
      note: 'Confirm the adopted edition and any local amendments, then read the scope, definitions, exceptions and table notes before relying on any rule.' }
  ]
  var SOON = ['Ohm\'s law (V, I, R)', 'GFCI', 'Working clearance', 'Continuous loads (125%)', 'Ampacity', 'Apparent power (kVA)']
  function bars() { var s = ''; for (var i = 0; i < 24; i++) s += '<i></i>'; return '<div class="bt-bars" aria-hidden="true">' + s + '</div>' }
  function card(t) {
    return '<article class="bt-card"><div class="bt-num" aria-hidden="true">' + (t.n < 10 ? '0' : '') + t.n + '</div><div class="bt-main"><h2>' + esc(t.t) + '</h2><p class="bt-style">' + esc(t.style) + '</p>' + bars() +
      '<audio controls preload="none" src="/beats/' + t.f + '" aria-label="Play ' + esc(t.t) + '"></audio>' +
      '<details class="bt-lyr"><summary>Lyrics</summary><p>' + t.lyr.map(esc).join('<br>') + '</p></details><p class="bt-note">' + esc(t.note) + '</p></div></article>'
  }
  window.Beats = {
    mount: function (root) {
      if (!root) return
      root.innerHTML = '<div class="bt-wrap"><div class="bt-intro"><p>Short, catchy memory aids for the numbers and rules electricians get asked about. Press play on any track. Nothing plays automatically.</p>' +
        '<p class="bt-muted">These are memory aids for studying, not installation instructions, design or sizing calculations, or a substitute for the Code. Always confirm requirements, exceptions and local amendments in the edition adopted where you work. The music and vocals are AI generated, and the sung words may differ slightly from the written lyrics.</p></div>' +
        TRACKS.map(card).join('') +
        '<div class="bt-soon"><h3>More on the way</h3><p class="bt-muted" style="margin:0">' + SOON.map(esc).join(' &middot; ') + '</p></div></div>'
      var cards = root.querySelectorAll('.bt-card')
      cards.forEach(function (c) {
        var a = c.querySelector('audio')
        a.addEventListener('play', function () {
          root.querySelectorAll('audio').forEach(function (o) { if (o !== a) o.pause() })
          c.classList.add('playing')
        })
        a.addEventListener('pause', function () { c.classList.remove('playing') })
        a.addEventListener('ended', function () { c.classList.remove('playing') })
      })
    }
  }
})()
