/* SAMPLE component: the pattern every content module follows. Replace/extend, do not copy blindly. */
(function () {
  var COL = ['#111', '#7a4a21', '#d62d20', '#f08a1d', '#f2d21b', '#2a9d3f', '#2a62d6', '#8a4bd0', '#8b8f96', '#fafafa']
  var NAME = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'gray', 'white']
  var MULT = { '-2': '#c9c9c9', '-1': '#d4af37', 0: COL[0], 1: COL[1], 2: COL[2], 3: COL[3], 4: COL[4], 5: COL[5], 6: COL[6] }
  var TOL = { 1: ['#7a4a21', '±1%'], 2: ['#d62d20', '±2%'], 5: ['#d4af37', '±5%'], 10: ['#c9c9c9', '±10%'] }
  function R(v) { return (v.d1 * 10 + v.d2) * Math.pow(10, v.m) }
  PARTS.add({
    id: 'resistor', group: 'Passive components', name: 'Resistor (fixed, axial)',
    tag: 'Limits current and turns electrical energy into heat. Ohm\'s law in a package.',
    keywords: 'ohm color code power rating carbon film wirewound',
    svg: '<svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">' +
      '<g data-p="lead-l" data-ex="-70,0"><rect x="30" y="144" width="130" height="8" rx="3" fill="#c9ced6" stroke="#6b7280"/><text x="60" y="172" font-size="13" fill="#334155">Lead</text></g>' +
      '<g data-p="lead-r" data-ex="70,0"><rect x="480" y="144" width="130" height="8" rx="3" fill="#c9ced6" stroke="#6b7280"/></g>' +
      '<g data-p="cap-l" data-ex="-45,0"><rect x="150" y="118" width="26" height="60" rx="6" fill="#b8bfc9" stroke="#6b7280"/></g>' +
      '<g data-p="cap-r" data-ex="45,0"><rect x="464" y="118" width="26" height="60" rx="6" fill="#b8bfc9" stroke="#6b7280"/></g>' +
      '<g data-p="core"><rect x="176" y="124" width="288" height="48" rx="14" fill="#e6d3b3" stroke="#a8946f"/></g>' +
      '<g data-p="film" data-ex="0,-55"><path id="film" d="M190 130 L450 130 M190 138 L450 138 M190 146 L450 146 M190 154 L450 154 M190 162 L450 162" stroke="#3b3b3b" stroke-width="3" fill="none" opacity=".75"/></g>' +
      '<g data-p="coat" data-ex="0,60"><rect x="190" y="118" width="260" height="60" rx="16" fill="#7dd3c0" fill-opacity=".45" stroke="#2f8f7c"/><rect id="b1" x="225" y="118" width="16" height="60" fill="#7a4a21"/><rect id="b2" x="255" y="118" width="16" height="60" fill="#000"/><rect id="b3" x="285" y="118" width="16" height="60" fill="#d62d20"/><rect id="b4" x="385" y="118" width="16" height="60" fill="#d4af37"/></g>' +
      '<g data-p="heat"><ellipse id="glow" cx="320" cy="148" rx="150" ry="46" fill="#ff6a00" opacity="0"/></g>' +
      '<g id="flow"></g></svg>',
    parts: [
      { id: 'lead-l', name: 'Lead (wire terminal)', what: 'Tinned copper or copper-clad steel wire welded to the end cap.', does: 'Carries current in and out and conducts some heat to the circuit board or terminal strip.', look: 'Cut or bent leads change nothing electrically, but a cold-soldered lead causes intermittent resistance.' },
      { id: 'lead-r', name: 'Lead (second terminal)', what: 'The other wire terminal. A resistor has no polarity.', does: 'Same job; current can flow either way.', look: 'No polarity means you can install it in either direction.' },
      { id: 'cap-l', name: 'End cap', what: 'A metal cap pressed over each end of the ceramic core.', does: 'Makes a low-resistance connection between the lead and the resistive film.', look: 'Looks like a slightly wider band at each end.' },
      { id: 'cap-r', name: 'End cap', what: 'Second end cap.', does: 'Same function at the other end.' },
      { id: 'core', name: 'Ceramic core (substrate)', what: 'A solid ceramic rod, an insulator that tolerates high heat.', does: 'Holds the resistive film and conducts its heat out to the surface.', look: 'Hidden under the coating; visible on a stripped or burnt part.' },
      { id: 'film', name: 'Resistive film', what: 'A thin carbon or metal-film layer, often cut into a spiral.', does: 'The actual resistance. A longer, thinner path means more ohms. Current forcing its way through it makes heat: P = I²R.', look: 'A burnt part often shows a darkened or open spiral.', calc: 'R = ρ × length ÷ area' },
      { id: 'coat', name: 'Coating and color bands', what: 'A protective lacquer carrying painted bands.', does: 'Protects the film and encodes the value: two digits, a multiplier and a tolerance.', look: 'Read from the end with the bands closest together; the gap leads to the tolerance band.' },
      { id: 'heat', name: 'Heat', what: 'Not a part, but where the power goes.', does: 'All the power the resistor consumes becomes heat. If it exceeds the wattage rating, the film burns open.', look: 'Discolored or blistered body, or a burnt smell, means it was overloaded.' }
    ],
    controls: [
      { id: 'd1', label: 'Band 1 digit', type: 'select', val: 4, opts: COL.map(function (c, i) { return [i, i + ' ' + NAME[i]] }) },
      { id: 'd2', label: 'Band 2 digit', type: 'select', val: 7, opts: COL.map(function (c, i) { return [i, i + ' ' + NAME[i]] }) },
      { id: 'm', label: 'Multiplier', type: 'select', val: 2, opts: [[-2, '×0.01 silver'], [-1, '×0.1 gold'], [0, '×1 black'], [1, '×10 brown'], [2, '×100 red'], [3, '×1k orange'], [4, '×10k yellow'], [5, '×100k green'], [6, '×1M blue']] },
      { id: 'tol', label: 'Tolerance', type: 'select', val: 5, opts: [[1, '±1% brown'], [2, '±2% red'], [5, '±5% gold'], [10, '±10% silver']] },
      { id: 'V', label: 'Voltage across it', min: 0, max: 120, step: 1, val: 12, unit: 'V' },
      { id: 'W', label: 'Power rating', type: 'select', val: 0.25, opts: [[0.125, '1/8 W'], [0.25, '1/4 W'], [0.5, '1/2 W'], [1, '1 W'], [2, '2 W']] }
    ],
    calc: function (v) {
      var r = R(v), i = v.V / r, p = v.V * i, lo = r * (1 - v.tol / 100), hi = r * (1 + v.tol / 100), pct = p / v.W * 100
      return { rows: [['Resistance', r, 'Ω'], ['Allowed range', fmtR(lo) + ' to ' + fmtR(hi)], ['Current I = V ÷ R', i, 'A'], ['Power P = V × I', p, 'W'], ['Rating used', pct.toFixed(0) + '%', '', pct > 100 ? 'bad' : pct > 70 ? 'warn' : 'good']], notes: pct > 100 ? ['Over its rating: it will overheat and may burn open. Use a bigger wattage or a larger resistance.'] : pct > 70 ? ['Close to the rating. Good practice is to stay under about 50%.'] : [] }
    },
    draw: function (svg, v, res, t) {
      var r = R(v), p = v.V * v.V / r, pct = Math.min(1.4, p / v.W)
      svg.querySelector('#b1').setAttribute('fill', COL[v.d1]); svg.querySelector('#b2').setAttribute('fill', COL[v.d2]); svg.querySelector('#b3').setAttribute('fill', MULT[v.m]); svg.querySelector('#b4').setAttribute('fill', TOL[v.tol][0])
      svg.querySelector('#glow').setAttribute('opacity', Math.min(.75, pct * .55).toFixed(2))
      var f = svg.querySelector('#flow'), n = Math.max(2, Math.min(10, Math.round(v.V / r * 400))), h = ''
      for (var k = 0; k < n; k++) { var x = 40 + ((k / n * 560) + t * 70 * Math.min(3, 0.4 + v.V / r * 20)) % 560; h += '<circle cx="' + x.toFixed(1) + '" cy="148" r="4" fill="#2563eb" opacity=".85"/>' }
      f.innerHTML = h
    },
    formulas: [
      { name: 'Ohm\'s law', eq: 'V = I × R   I = V ÷ R   R = V ÷ I', vars: 'V volts, I amps, R ohms', why: 'Voltage is the push, resistance is the opposition, current is the result. Double the resistance at the same voltage and the current halves.', ex: '12 V across 470 Ω gives 12 ÷ 470 = 25.5 mA.' },
      { name: 'Power dissipated', eq: 'P = V × I = I² × R = V² ÷ R', vars: 'P watts', why: 'Every watt a resistor consumes becomes heat, so the wattage rating is a heat limit, not a signal limit.', ex: '12 V across 470 Ω is 0.306 W, too much for a 1/4 W part.' },
      { name: 'Series and parallel', eq: 'Series: R = R1 + R2 + …   Parallel: 1/R = 1/R1 + 1/R2 + …', why: 'Series adds. Parallel always lands below the smallest branch. Two equal resistors in parallel are half of one.', ex: 'Two 100 Ω in parallel = 50 Ω.' },
      { name: 'Resistance of a wire or film', eq: 'R = ρ × L ÷ A', vars: 'ρ resistivity (Ω·m), L length, A cross-section', why: 'Why a thin film is high resistance and why undersized conductors get hot and drop voltage.' },
      { name: 'Color code', eq: 'Value = (digit1 digit2) × 10^multiplier ±tolerance', why: '4-band: two digits, multiplier, tolerance. 5-band adds a third digit. Yellow-violet-red-gold = 47 × 100 = 4.7 kΩ ±5%.' }
    ],
    variations: [
      { name: 'Carbon film', text: 'Cheap and common, ±5%. Noisy, drifts with temperature. Fine for general circuits.' },
      { name: 'Metal film', text: 'Tighter tolerance (±1% or better) and lower noise. The precision choice for sensing and instruments.' },
      { name: 'Wirewound (power resistor)', text: 'Resistance wire wound on a ceramic form. Handles many watts, but it is also an inductor, so it is poor at high frequency. Used for braking resistors and dummy loads.', set: { V: 60 } },
      { name: 'Variable: potentiometer and rheostat', text: 'A wiper slides along a resistive track. Three terminals make a voltage divider (potentiometer); two terminals make a variable resistor (rheostat).' },
      { name: 'Thermistor, varistor (MOV), photoresistor', text: 'Resistance changes with temperature (NTC falls, PTC rises), with voltage (MOV clamps surges) or with light (LDR).' }
    ],
    field: [
      'Read the bands from the end where they are bunched; a gold or silver band is always last.',
      'Never trust the color code on a part that looks cooked. Measure it out of circuit; parallel paths fool a meter in circuit.',
      'A resistor that tests high or open is the normal failure. Overloaded ones rarely go low.',
      'Derate: keep dissipation at or under half the rating, especially in enclosed or hot places.',
      'Heating elements, braking resistors and grounding resistors are just very large resistors; the same P = I²R decides their size.'
    ],
    tour: [
      { title: 'What a resistor does', focus: ['core', 'film'], text: 'A resistor opposes current. It does not store energy or make any; it simply turns electrical energy into heat in a controlled way. That lets you set a current, divide a voltage, or burn off energy on purpose.' },
      { title: 'The resistive film', focus: ['film'], explode: 70, text: 'Inside is a thin layer of carbon or metal. The longer and narrower the path, the more resistance. Cutting the film into a spiral makes a long path in a small body.' },
      { title: 'Core and end caps', focus: ['core', 'cap-l', 'cap-r'], explode: 50, text: 'The ceramic core holds the film and survives the heat. The end caps connect the film to the leads so current can pass through the whole length.' },
      { title: 'Coating and color code', focus: ['coat'], explode: 30, text: 'The lacquer protects everything and carries the colored bands. Two digits, a multiplier, then tolerance. Try changing the bands in Explore and watch the value change.' },
      { title: 'Current and heat', focus: ['film', 'heat'], text: 'Raise the voltage and the current rises in direct proportion, but the heat rises with the square. Double the voltage and the power is four times. That is why wattage ratings matter.' }
    ],
    summary: ['A resistor opposes current: V = I × R.', 'All its power becomes heat: P = V × I = I² × R.', 'Series resistances add; parallel resistances combine to less than the smallest.', 'Color bands give two digits, a multiplier and a tolerance.', 'Size by wattage, and keep a safety margin.'],
    quiz: [
      { q: 'A 100 Ω resistor has 10 V across it. How much current flows?', opts: ['0.1 A', '1 A', '10 A', '0.01 A'], a: 0, why: 'I = V ÷ R = 10 ÷ 100 = 0.1 A.' },
      { q: 'Two 200 Ω resistors are in parallel. What is the total?', opts: ['400 Ω', '200 Ω', '100 Ω', '50 Ω'], a: 2, why: 'Equal resistors in parallel divide by the number of branches.' },
      { q: 'Voltage across a resistor doubles. Power becomes…', opts: ['Twice', 'Four times', 'Half', 'Unchanged'], a: 1, why: 'P = V² ÷ R, so power goes with the square of the voltage.' }
    ],
    assume: ['Ideal resistor: no inductance, no temperature coefficient.', 'Wattage ratings are at 70 °C ambient on typical parts; real derating curves vary by manufacturer.'],
    refs: [{ t: 'Resistor color code, standard EIA/IEC 60062 marking' }]
  })
  function fmtR(x) { return x >= 1e6 ? (x / 1e6).toFixed(2) + ' MΩ' : x >= 1e3 ? (x / 1e3).toFixed(2) + ' kΩ' : x.toFixed(1) + ' Ω' }
})()
