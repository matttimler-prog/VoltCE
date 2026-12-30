/* VoltCE calculators: service size, generator sizing, solar. Estimates for planning; verify against the Code book and equipment data. */
(function () {
  'use strict'
  var STD = [15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000, 1200, 1600, 2000]
  var CU = [['14', 20], ['12', 25], ['10', 35], ['8', 50], ['6', 65], ['4', 85], ['3', 100], ['2', 115], ['1', 130], ['1/0', 150], ['2/0', 175], ['3/0', 200], ['4/0', 230], ['250 kcmil', 255], ['300 kcmil', 285], ['350 kcmil', 310], ['400 kcmil', 335], ['500 kcmil', 380], ['600 kcmil', 420], ['700 kcmil', 460], ['750 kcmil', 475], ['800 kcmil', 490], ['900 kcmil', 520], ['1000 kcmil', 545]]
  var AL = [['12', 20], ['10', 30], ['8', 40], ['6', 50], ['4', 65], ['3', 75], ['2', 90], ['1', 100], ['1/0', 120], ['2/0', 135], ['3/0', 155], ['4/0', 180], ['250 kcmil', 205], ['300 kcmil', 230], ['350 kcmil', 250], ['400 kcmil', 270], ['500 kcmil', 310], ['600 kcmil', 340], ['700 kcmil', 375], ['750 kcmil', 385], ['800 kcmil', 395], ['900 kcmil', 425], ['1000 kcmil', 445]]
  var $ = function (r, id) { return r.querySelector('#' + id) }
  function num(r, id) { var v = parseFloat($(r, id).value); return isFinite(v) ? v : 0 }
  function up(a) { for (var i = 0; i < STD.length; i++) if (STD[i] >= a - 1e-9) return STD[i]; return null }
  // 240.4(D): 14, 12 and 10 AWG are limited by the breaker, not just the ampacity table
  var SMALL = { cu: { '14': 15, '12': 20, '10': 30 }, al: { '12': 15, '10': 25 } }
  function wire(a, tbl) { var lim = SMALL[tbl === AL ? 'al' : 'cu']; for (var i = 0; i < tbl.length; i++) if (Math.min(tbl[i][1], lim[tbl[i][0]] || 1e9) >= a - 1e-9) return tbl[i]; return null }
  function res(v, l) { return '<div class="cx-res"><b>' + v + '</b><span>' + l + '</span></div>' }
  function fld(id, label, val, extra) { return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" type="number" step="any" value="' + val + '" ' + (extra || '') + '></div>' }
  function sel(id, label, opts, v) { return '<div><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] == v ? ' selected' : '') + '>' + o[1] + '</option>' }).join('') + '</select></div>' }
  function wireUp(r, fn) { r.querySelectorAll('input,select').forEach(function (e) { e.addEventListener('input', fn); e.addEventListener('change', fn) }); fn() }

  // ---------- service ----------
  function service(r) {
    r.innerHTML = '<div class="cx-card"><h3>Service size</h3><div class="cx-sub">Turn a calculated load into a service rating and a conductor size.</div><div class="cx-grid">' +
      fld('s-load', 'Calculated load', 28000, 'min="0"') + sel('s-unit', 'Load unit', [['VA', 'VA'], ['kVA', 'kVA'], ['A', 'Amps']], 'VA') +
      sel('s-sys', 'System', [['240-1', '120/240 V single-phase'], ['208-3', '120/208 V three-phase'], ['240-3', '240 V three-phase'], ['480-3', '277/480 V three-phase']], '240-1') +
      sel('s-mat', 'Conductor', [['cu', 'Copper'], ['al', 'Aluminum']], 'cu') +
      sel('s-dw', 'Single-family dwelling (120/240 V)?', [['0', 'No'], ['1', 'Yes, use the 83 percent rule']], '0') + '</div><div class="cx-out" id="s-out"></div>' +
      '<div class="cx-note">Conductors use the 75 C column of Table 310.16 (check terminal ratings). The 83 percent rule is NEC 310.12 for dwelling services and feeders rated 100 to 400 A. Enter the load from your NEC 220 calculation. Always confirm with the Code book and the AHJ.</div></div>'
    wireUp(r, function () {
      var sys = $(r, 's-sys').value.split('-'), V = +sys[0], ph = +sys[1], u = $(r, 's-unit').value, L = num(r, 's-load')
      var amps0 = null, amps = u === 'A' ? L : (u === 'kVA' ? L * 1000 : L) / (ph === 3 ? 1.732 * V : V)
      if (!(L > 0)) { $(r, 's-out').innerHTML = '<div class="cx-res"><b>Enter a load</b><span>Type a calculated load greater than zero.</span></div>'; return }
      var dwell = $(r, 's-dw').value === '1' && V === 240 && ph === 1
      if (dwell && amps < 100) amps0 = amps; else amps0 = null
      var size = up(dwell ? Math.max(100, amps) : amps), dw = $(r, 's-dw').value === '1' && V === 240 && ph === 1 && size >= 100 && size <= 400
      var need = size ? (dw ? size * 0.83 : size) : 0, w = size ? wire(need, $(r, 's-mat').value === 'cu' ? CU : AL) : null
      $(r, 's-out').innerHTML = res(amps.toFixed(1) + ' A', 'Calculated demand current') + res(size ? size + ' A' : 'Over 2000 A', amps0 ? 'One-family dwelling minimum, NEC 230.79(C)' : 'Minimum standard service rating') +
        res(w ? w[0] + (w[0].indexOf('k') < 0 ? ' AWG' : '') : 'n/a', 'Conductor (' + need.toFixed(0) + ' A needed' + (dw ? ', 83% rule' : '') + ')') + res(w ? w[1] + ' A' : 'n/a', 'Table 310.16 ampacity, 75 C')
    })
  }

  // ---------- generator ----------
  var PRE = [['Central A/C 3 ton', 240, 1, 17, 5], ['Well pump 1 hp', 240, 1, 8, 5], ['Furnace blower', 120, 1, 7, 3], ['Refrigerator', 120, 1, 6, 4], ['Sump pump 1/2 hp', 120, 1, 9.8, 5], ['Lights and outlets (general)', 120, 1, 20, 1]]
  function genRow(i, p) { p = p || ['', 240, 1, 0, 1]; return '<div class="cx-row" data-i="' + i + '"><div><label>Load</label><input class="g-n" type="text" value="' + p[0] + '"></div><div><label>Volts</label><input class="g-v" type="number" value="' + p[1] + '"></div><div><label>Phases</label><select class="g-p"><option value="1"' + (p[2] == 1 ? ' selected' : '') + '>1</option><option value="3"' + (p[2] == 3 ? ' selected' : '') + '>3</option></select></div><div><label>Running amps</label><input class="g-a" type="number" step="any" value="' + p[3] + '"></div><div><label>Start x</label><input class="g-m" type="number" step="any" value="' + p[4] + '"></div></div>' }
  function generator(r) {
    r.innerHTML = '<div class="cx-card"><h3>Generator sizing</h3><div class="cx-sub">Add what must run at the same time. Motors need a starting multiplier (about 5 to 7 for most, 1 for lights and heaters).</div><div class="cx-chips" id="g-pre"></div><div id="g-rows"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="cx-btn ghost" id="g-add" type="button">Add a load</button><button class="cx-btn ghost" id="g-clr" type="button">Clear</button></div>' +
      '<div class="cx-grid" style="margin-top:14px">' + fld('g-pf', 'Generator power factor', 0.8, 'step="0.05"') + fld('g-mar', 'Spare margin (percent)', 25) + fld('g-cap', 'Start capability (x rating)', 1.5, 'step="0.1"') + '</div><div class="cx-out" id="g-out"></div>' +
      '<div class="cx-note">Planning estimate only. Start capability is how many times its rating the generator can briefly supply at an acceptable voltage dip: it varies a lot, so use the manufacturer sizing data before buying. For optional standby systems see NEC 702.4(B) for how the load may be determined.</div></div>'
    var rows = $(r, 'g-rows'), n = 0
    $(r, 'g-pre').innerHTML = PRE.map(function (p, i) { return '<button class="cx-btn ghost" type="button" data-p="' + i + '">+ ' + p[0] + '</button>' }).join('')
    function add(p) { rows.insertAdjacentHTML('beforeend', genRow(n++, p)); bind() }
    function bind() { rows.querySelectorAll('input,select').forEach(function (e) { e.oninput = calc; e.onchange = calc }); calc() }
    function calc() {
      var run = 0, big = 0, other = 0, items = rows.querySelectorAll('.cx-row')
      var data = []; items.forEach(function (rw) { var v = +rw.querySelector('.g-v').value, ph = +rw.querySelector('.g-p').value, a = Math.max(0, +rw.querySelector('.g-a').value || 0), m = Math.max(1, +rw.querySelector('.g-m').value || 1); var kva = v * a * (ph === 3 ? 1.732 : 1) / 1000; data.push([kva, kva * m]); run += kva })
      var worst = -1, extra = 0; data.forEach(function (d) { if (d[1] - d[0] > extra) { extra = d[1] - d[0]; worst = d } })
      var pf = Math.max(.5, num(r, 'g-pf')), mar = 1 + num(r, 'g-mar') / 100, cap = Math.max(1, num(r, 'g-cap'))
      var a = run * mar, startKva = run + extra, b = startKva / cap, kva = Math.max(a, b), kw = kva * pf
      $(r, 'g-out').innerHTML = res(run.toFixed(1) + ' kVA', 'Running load total') + res(startKva.toFixed(1) + ' kVA', 'Peak while the biggest start surge hits') + res(kva.toFixed(1) + ' kVA', 'Minimum generator size (' + (a >= b ? 'running load plus margin governs' : 'motor start governs') + ')') + res(kw.toFixed(1) + ' kW', 'Same at ' + pf + ' power factor')
    }
    $(r, 'g-pre').onclick = function (e) { var i = e.target.getAttribute('data-p'); if (i != null) add(PRE[+i]) }
    $(r, 'g-add').onclick = function () { add() }; $(r, 'g-clr').onclick = function () { rows.innerHTML = ''; calc() }
    ;['g-pf', 'g-mar', 'g-cap'].forEach(function (id) { $(r, id).oninput = calc })
    add(PRE[0]); add(PRE[2]); add(PRE[5])
  }

  // ---------- solar ----------
  function solar(r) {
    r.innerHTML = '<div class="cx-card"><h3>Solar system size</h3><div class="cx-sub">How big an array covers your usage, and what the electrical numbers look like.</div><div class="cx-grid">' +
      fld('p-kwh', 'Monthly use (kWh)', 900) + fld('p-sun', 'Peak sun hours per day', 4.5, 'step="0.1"') + fld('p-der', 'System losses factor', 0.8, 'step="0.01"') + fld('p-w', 'Panel watts', 410) + '</div>' +
      '<h3 style="margin-top:20px">String and circuit check</h3><div class="cx-grid">' + fld('p-voc', 'Panel Voc (V)', 37.4, 'step="0.1"') + fld('p-isc', 'Panel Isc (A)', 13.9, 'step="0.1"') + fld('p-tc', 'Voc temp coefficient (%/C)', -0.27, 'step="0.01"') + fld('p-tmin', 'Lowest expected temp (C)', -25) + fld('p-vmax', 'Inverter max DC volts', 600) + fld('p-vmin', 'Inverter MPPT min volts', 80) + '</div>' +
      '<h3 style="margin-top:20px">Inverter and panel backfeed</h3><div class="cx-grid">' + fld('p-acw', 'Inverter AC output (W)', 7600) + sel('p-acv', 'AC voltage', [['240', '240 V single-phase'], ['208', '208 V single-phase']], '240') + fld('p-bus', 'Panel busbar rating (A)', 200) + fld('p-main', 'Main breaker (A)', 200) + '</div><div class="cx-out" id="p-out"></div>' +
      '<div class="cx-note">Planning estimate. DC rules: NEC 690.7 (maximum voltage), 690.8 (circuit sizing, 125 percent factors). Panel backfeed: NEC 705.12(B)(3), the 120 percent busbar rule. Use the module and inverter datasheets, and check the edition adopted where you work.</div></div>'
    wireUp(r, function () {
      var kwh = num(r, 'p-kwh'), sun = num(r, 'p-sun'), der = num(r, 'p-der'), w = num(r, 'p-w')
      if (!(kwh > 0 && sun > 0 && der > 0 && w > 0 && num(r, 'p-voc') > 0 && num(r, 'p-acv') > 0)) { $(r, 'p-out').innerHTML = '<div class="cx-res"><b>Check the inputs</b><span>Monthly use, sun hours, losses factor, panel watts and Voc must all be greater than zero.</span></div>'; return }
      var kw = kwh / 30 / (sun * der), n = Math.ceil(kw * 1000 / w), arr = n * w / 1000, yr = arr * sun * der * 365
      var voc = num(r, 'p-voc'), isc = num(r, 'p-isc'), tc = -Math.abs(num(r, 'p-tc')) / 100, tmin = num(r, 'p-tmin'), vmax = num(r, 'p-vmax'), vmin = num(r, 'p-vmin')
      var vcold = voc * (1 + tc * (tmin - 25)), maxS = vcold > 0 ? Math.floor(vmax / vcold) : 0, minS = voc > 0 ? Math.ceil(vmin / (voc * .8)) : 0
      var ac = num(r, 'p-acw') / num(r, 'p-acv'), ocpd = up(ac * 1.25), bus = num(r, 'p-bus'), main = num(r, 'p-main'), maxBF = bus * 1.2 - main
      var ok = ocpd != null && ocpd <= maxBF + 1e-9
      $(r, 'p-out').innerHTML = res(kw.toFixed(2) + ' kW DC', 'Array needed to cover usage') + res(n + ' panels', n + ' x ' + w + ' W = ' + arr.toFixed(2) + ' kW') + res(Math.round(yr).toLocaleString() + ' kWh', 'Estimated yearly production') +
        res(vcold.toFixed(1) + ' V', 'Cold-temperature Voc per panel') + res(maxS + ' panels', 'Longest string at ' + vmax + ' V') + res((isc * 1.25).toFixed(1) + ' A', 'Isc x 1.25 (690.8(A))') + res((isc * 1.5625).toFixed(1) + ' A', 'Minimum conductor and OCPD current, Isc x 1.56 (690.8(B))') +
        res(ac.toFixed(1) + ' A', 'Inverter AC output current') + res(ocpd ? ocpd + ' A' : 'n/a', 'Inverter breaker (125 percent, next standard)') + res(maxBF.toFixed(0) + ' A', 'Largest backfed breaker the 120% rule allows') + res(ok ? 'Passes' : '<span class="cx-warn">Fails</span>', 'Busbar rule check: reduce the inverter, derate the main, or look at a supply-side connection')
    })
  }

  var TABS = [['service', 'Service size', service], ['generator', 'Generator sizing', generator], ['solar', 'Solar', solar]]
  window.Calcs = { mount: function (root, tab) {
    root.innerHTML = '<div class="cx"><div class="cx-tabs">' + TABS.map(function (t) { return '<button class="cx-tab" type="button" data-t="' + t[0] + '">' + t[1] + '</button>' }).join('') + '</div><div id="cx-body"></div></div>'
    function open(t) { root.querySelectorAll('.cx-tab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === t) }); var f = TABS.filter(function (x) { return x[0] === t })[0]; f[2](root.querySelector('#cx-body')); window._calcTab = t }
    root.querySelector('.cx-tabs').onclick = function (e) { var t = e.target.getAttribute('data-t'); if (t) open(t) }
    open(tab || window._calcTab || 'service')
  } }
})()
