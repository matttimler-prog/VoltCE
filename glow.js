/* VoltCE site polish: string lights that show your 5-for-5 run, tool launcher, site finder, state filter, footer map, sparks.
   Everything honours the reduced-motion setting and the Effects switch. */
(function () {
  'use strict'
  var NS = 'http://www.w3.org/2000/svg'
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  var calm = function () { try { if (!FX.on) return true } catch (e) {} return matchMedia('(prefers-reduced-motion: reduce)').matches }
  function get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }

  /* ---------- string lights ---------- */
  var L = { svg: null, marks: null, now: -1, w: 0, seq: [] }
  function drawLights() {
    var host = document.getElementById('five-hero'); if (!host) return
    if (!L.svg) { L.svg = document.createElementNS(NS, 'svg'); L.svg.setAttribute('class', 'gl-lights'); L.svg.setAttribute('aria-hidden', 'true'); host.insertBefore(L.svg, host.firstChild) }
    var W = host.clientWidth; if (!W || W === L.w) return
    L.w = W
    var small = W < 600, sag = small ? 20 : 34, s = small ? .8 : 1.12, spans = 5, d = 'M0 4', pts = [], i
    // wire hooked at the ends of each span; a bulb hangs at the lowest point of every span
    for (i = 0; i < spans; i++) { var x0 = W * i / spans, x1 = W * (i + 1) / spans; d += ' Q' + (x0 + x1) / 2 + ' ' + (4 + sag * 2) + ' ' + x1 + ' 4'; pts.push([(x0 + x1) / 2, 4 + sag]) }
    var h = '<defs><radialGradient id="glh"><stop offset="0" stop-color="#FFD782" stop-opacity=".62"/><stop offset=".45" stop-color="#FFC857" stop-opacity=".17"/><stop offset="1" stop-color="#FFC857" stop-opacity="0"/></radialGradient></defs>' +
      '<path class="gl-wire" d="' + d + '"/><path class="gl-wire2" d="' + d + '"/><path class="gl-run" d="' + d + '"/>'
    pts.forEach(function (p, i) {
      h += '<g class="gl-bulb" data-b="' + i + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1] + ') scale(' + s + ')"><g class="gl-sway"><circle class="gl-halo" cy="34" r="72" fill="url(#glh)"/>' +
        '<rect class="gl-cap" x="-7" y="-3" width="14" height="17" rx="2.5"/><path class="gl-glass" d="M-7 14 C-7 21 -15 25 -15 36 A15 15 0 0 0 15 36 C15 25 7 21 7 14Z"/>' +
        '<path class="gl-fil" d="M-3 15 L-5 33 L-2 28 L0 34 L2 28 L5 33 L3 15"/></g></g>'
    })
    L.svg.innerHTML = h
    L.svg.querySelectorAll('.gl-bulb').forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); if (b.classList.contains('on')) strike(b) } })
    paintLights(true)
  }
  function strike(b) { if (calm()) return; b.classList.remove('strike'); void b.getBoundingClientRect(); b.classList.add('strike') }
  function paintLights(quiet) {
    if (!L.svg) return
    L.seq.forEach(clearTimeout); L.seq = []
    L.svg.querySelectorAll('.gl-bulb').forEach(function (b, i) {
      if (!L.marks) {                       // idle: the string powers up one bulb at a time
        b.classList.remove('bad', 'now')
        if (quiet && b.classList.contains('on')) return
        if (calm()) { b.classList.add('on'); return }
        b.classList.remove('on')
        L.seq.push(setTimeout(function () { b.classList.add('on'); strike(b) }, 500 + i * 260))
        return
      }
      var m = L.marks[i], was = b.classList.contains('on')
      b.classList.toggle('on', m === true); b.classList.toggle('bad', m === false); b.classList.toggle('now', i === L.now && m === undefined)
      if (m === true && !was && !quiet) strike(b)
    })
  }
  function lamps(marks, now, done) {
    L.marks = marks ? marks.slice() : null; L.now = now == null ? -1 : now
    drawLights(); paintLights()
    if (done && marks && marks.length === 5 && marks.every(function (m) { return m === true })) { sparks(); try { FX.strike() } catch (e) {} }
  }

  /* ---------- sparks: a short shower for a win ---------- */
  function sparks() {
    if (calm() || document.getElementById('gl-sparks')) return
    var c = document.createElement('canvas'); c.id = 'gl-sparks'; document.body.appendChild(c)
    var W = innerWidth, H = innerHeight, r = Math.min(devicePixelRatio || 1, 2); c.width = W * r; c.height = H * r
    var x = c.getContext('2d'); x.scale(r, r); var P = [], t0 = performance.now(), last = t0
    function add(n) { while (n--) { var a = -Math.PI / 2 + (Math.random() - .5) * 2.5, v = 260 + Math.random() * 640; P.push({ x: W / 2, y: H * .3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .7 + Math.random() * .9, a: 0, b: 0 }) } }
    ;(function f(now) {
      var dt = Math.min(.033, Math.max(0, (now - last) / 1000)), t = now - t0; last = now
      if (t < 650) add(7)
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'
      P = P.filter(function (p) {
        p.a += dt; if (p.a > p.l) return false
        p.vy += 1150 * dt; p.vx *= 1 - .6 * dt; p.x += p.vx * dt; p.y += p.vy * dt
        if (p.y > H - 3 && p.vy > 0 && p.b < 2) { p.vy *= -.36; p.b++ }
        var k = 1 - p.a / p.l; x.strokeStyle = 'rgba(255,' + Math.round(130 + 115 * k) + ',' + Math.round(170 * k * k) + ',' + k + ')'; x.lineWidth = 1 + 1.7 * k
        x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .024, p.y - p.vy * .024); x.stroke(); return true
      })
      if (P.length || t < 700) requestAnimationFrame(f); else c.remove()
    })(t0)
  }

  /* ---------- score meter: a panel meter whose needle swings to your score ---------- */
  function gauge(pct) {
    var p = Math.max(0, Math.min(100, pct)), a = -90 + p * 1.8, t = ''
    for (var i = 0; i <= 10; i++) { var r = (-180 + i * 18) * Math.PI / 180, r1 = i % 5 ? 78 : 73; t += '<path d="M' + (100 + r1 * Math.cos(r)).toFixed(1) + ' ' + (100 + r1 * Math.sin(r)).toFixed(1) + 'L' + (100 + 85 * Math.cos(r)).toFixed(1) + ' ' + (100 + 85 * Math.sin(r)).toFixed(1) + '"/>' }
    return '<svg class="gl-gauge" viewBox="0 0 200 122" role="img" aria-label="Score ' + p + ' percent"><path class="gg-arc" d="M8 100A92 92 0 0 1 192 100"/><path class="gg-ok" d="M174.4 45.9A92 92 0 0 1 192 100"/><g class="gg-t">' + t + '</g>' +
      '<g class="gg-n" style="--a:' + a + 'deg"><path d="M100 100V28"/></g><circle cx="100" cy="100" r="9"/><text x="8" y="118">0</text><text x="192" y="118" text-anchor="end">100</text></svg>'
  }

  /* ---------- keyboard and screen reader help, applied to every page ---------- */
  function access(root) {
    (root || document).querySelectorAll('div[onclick]:not([role]),span[onclick]:not([role]),a[onclick]:not([href]):not([role])').forEach(function (e) { if (e.classList.contains('page')) return; e.setAttribute('role', 'button'); e.tabIndex = 0 })
    ;(root || document).querySelectorAll('label:not([for])').forEach(function (l) { if (l.querySelector('input,select,textarea')) return; var f = l.nextElementSibling; if (f && !/^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)) f = f.querySelector && f.querySelector('input,select,textarea'); if (f && f.id) l.htmlFor = f.id })
  }
  document.addEventListener('keydown', function (e) {
    var t = e.target
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('role') === 'button' && t.tagName !== 'BUTTON' && t.hasAttribute('onclick') && !t.hasAttribute('onkeydown')) { e.preventDefault(); t.click() }
    if (e.key === 'Tab') {   // keep Tab inside an open dialog
      var m = document.querySelector('[aria-modal="true"]'); if (!m || m.closest('dialog')) return
      var f = [].filter.call(m.querySelectorAll('button,a[href],input,select,textarea'), function (n) { return !n.disabled && n.offsetParent }); if (!f.length) return
      var first = f[0], last = f[f.length - 1]
      if (!m.contains(t)) { e.preventDefault(); first.focus() } else if (e.shiftKey && t === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && t === last) { e.preventDefault(); first.focus() }
    }
  })

  /* ---------- launcher ---------- */
  var ART = {
    lab: '<path class="w" d="M40 88H240V30H186M40 88V30H92"/><path class="w sw" d="M92 30H132"/><path class="w" d="M132 30H164"/><path class="f" d="M40 88V30H164M186 30H240V88H40"/><circle class="lit" cx="175" cy="30" r="26" fill="#FFC857" fill-opacity=".28"/><circle class="w" cx="175" cy="30" r="11" style="fill:#101B26"/><circle class="lit" cx="175" cy="30" r="9" fill="#FFE3A0"/><path class="w" d="M34 82H46M30 88H50"/>',
    ladder: '<path class="w" d="M34 14V98M246 14V98M34 38H84M96 38H138M150 38H186M214 38H246M84 26V50M96 26V50M138 26V50M150 26V50"/><path class="w" d="M56 38V80H84M96 80H118V38M84 68V92M96 68V92"/><path class="f" d="M34 38H84M96 38H138M150 38H186M214 38H246"/><circle class="lit" cx="200" cy="38" r="26" fill="#FFC857" fill-opacity=".25"/><circle class="w" cx="200" cy="38" r="14"/><circle class="lit" cx="200" cy="38" r="8" fill="#FFC857"/>',
    calcs: '<path class="w" d="M76 92A64 64 0 0 1 204 92"/><path class="w" d="M84 60L92 65M112 34L117 42M140 24V34M168 34L163 42M196 60L188 65"/><path d="M182 43A64 64 0 0 1 204 92" fill="none" stroke="#FF7A70" stroke-width="4"/><path class="needle" d="M140 92V40" stroke="#FFC857" stroke-width="3.4" stroke-linecap="round"/><circle cx="140" cy="92" r="7" fill="#FFC857"/>',
    fc: '<g class="crd c1"><rect x="106" y="22" width="68" height="78" rx="8" fill="#22374A" stroke="#5F7488" stroke-width="2"/></g><g class="crd c3"><rect x="106" y="22" width="68" height="78" rx="8" fill="#2D4357" stroke="#5F7488" stroke-width="2"/></g><g class="crd"><rect x="106" y="18" width="68" height="78" rx="8" fill="#EEF1F4"/><path d="M144 32L126 62H139L134 84L155 52H142Z" fill="#E09A00"/></g>',
    daily: '<g><circle class="pip" cx="60" cy="56" r="13"/><circle class="pip" cx="100" cy="56" r="13"/><circle class="pip" cx="140" cy="56" r="13"/><circle class="pip" cx="180" cy="56" r="13"/><circle class="pip" cx="220" cy="56" r="13"/></g>',
    states: '<path class="w" d="M42 34L96 30L150 36L186 30L240 34L236 68L206 84L190 98L176 84L130 86L108 96L90 80L48 72Z" style="fill:#1C2D3D"/><g class="pin"><path d="M88 60C78 48 80 36 88 36S98 48 88 60Z" fill="#FFC857"/></g><g class="pin p2"><path d="M146 66C136 54 138 42 146 42S156 54 146 66Z" fill="#FFC857"/></g><g class="pin p3"><path d="M204 62C194 50 196 38 204 38S214 50 204 62Z" fill="#FFC857"/></g>'
  }
  var TILES = [
    ['lab', 'Circuit Lab', 'Wire it up, close the switch and see if it runs or trips.', function () { showPage('lab') }],
    ['ladder', 'Ladder Logic', 'Describe a circuit or build rungs, then run them.', function () { showPage('ladder') }],
    ['calcs', 'Calculators', 'Service size, generator and solar.', function () { showPage('calcs') }],
    ['states', 'Your state exam', 'Practice by state and license level.', function () { finder('state') }],
    ['fc', 'Flashcards', 'Flip, type the answer or pick from four.', function () { fcOpen() }],
    ['daily', 'Daily Challenge', 'Five questions a day, with a leaderboard.', function () { showPage('daily') }]
  ]
  var NAMES = { lab: 'Circuit Lab', ladder: 'Ladder Logic', calcs: 'Calculators', svc: 'Service & Panel Builder', n220: 'NEC 220 Load Lab', parts: 'Component Explorer', skills: 'My skills', daily: 'Daily Challenge', proc: 'Test-taking process', biz: 'Business Builder', bootcamp: 'Exam Bootcamp', course: 'your course' }
  function launcher() {
    var host = document.getElementById('gl-launch'); if (!host) return
    host.innerHTML = '<div class="gl-lin"><div class="gl-lh"><h2>What do you want to work on?</h2><span id="gl-resume"></span></div><div class="gl-grid">' +
      TILES.map(function (t, i) { return '<button type="button" class="gl-tile" data-t="' + i + '"><svg viewBox="0 0 280 112" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + ART[t[0]] + '</svg><span class="gl-tx"><b>' + t[1] + '</b><span>' + t[2] + '</span></span></button>' }).join('') + '</div></div>'
    var tiles = [].slice.call(host.querySelectorAll('.gl-tile'))
    tiles.forEach(function (b, i) {
      b.onclick = function () { try { trk('launch', 'home', { t: TILES[i][0] }) } catch (e) {} TILES[i][3]() }
      b.onmouseenter = b.onfocus = function () { b.classList.add('go') }
      b.onmouseleave = b.onblur = function () { b.classList.remove('go') }
    })
    // the first time the row scrolls into view, each tile runs once, left to right
    if ('IntersectionObserver' in window && !calm()) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; io.disconnect()
        tiles.forEach(function (b, i) { setTimeout(function () { b.classList.add('go'); setTimeout(function () { if (!b.matches(':hover,:focus')) b.classList.remove('go') }, 1700) }, 200 + i * 230) })
      }, { threshold: .35 }); io.observe(host.querySelector('.gl-grid'))
    }
    resume(); myState()
  }
  // once you have opened a state, its tile goes straight there
  function myState() {
    var b = document.querySelector('.gl-tile[data-t="3"]'), id = get('vc_state'), n = id === 'wi' ? 'Wisconsin' : (ST_CFG[id] || {}).name; if (!b || !n) return
    b.querySelector('b').textContent = n + ' exam'; b.querySelector('.gl-tx span').textContent = 'Your state. Use States at the top for another one.'
    b.onclick = function () { if (id === 'wi') WIT.open(); else navST(id, STT[id]._lvl || ST_CFG[id].lvl || 'J') }
  }
  function resume() {
    var el = document.getElementById('gl-resume'), k = get('vc_last'), s = k && k.split('|'); if (!el) return
    if (!s || !NAMES[s[0]]) { el.innerHTML = ''; return }
    var name = NAMES[s[0]]
    if (s[0] === 'course') { var c = COURSES.find(function (c) { return c.slug === s[1] }); if (!c) { el.innerHTML = ''; return } name = c.title }
    el.innerHTML = '<button type="button" class="gl-resume">Pick up where you left off: ' + esc(name) + '</button>'
    el.firstChild.onclick = function () { if (s[0] === 'course') openCourse(s[1]); else showPage(s[0]) }
  }
  var NOPILL = { home: 1, daily: 1, boards: 1, lab: 1, ladder: 1, svc: 1, n220: 1, parts: 1, plchw: 1, shop: 1, calcs: 1, auth: 1, checkout: 1 }
  function page(id) {
    document.body.classList.toggle('gl-nopill', !!NOPILL[id])
    if (NAMES[id] && !(id === 'course' && !window._courseSlug)) set('vc_last', id + (id === 'course' ? '|' + window._courseSlug : ''))
    if (id === 'wi' || ST_CFG[id]) set('vc_state', id)
    setTimeout(access, 60); setTimeout(access, 1500)
    if (id === 'home') { resume(); myState(); setTimeout(drawLights, 0) }
  }

  /* ---------- finder ---------- */
  var KW = {
    'Service, generator and solar calculators': 'calculator voltage drop wire size conductor ampacity backup pv photovoltaic load',
    'Service & Panel Builder': 'calculator one-line voltage drop fault current feeder transformer breaker wire size',
    'NEC 220 Load Calculation Lab': 'calculator dwelling house commercial demand article 220 range',
    'Circuit Lab': 'simulator wiring three-way 3way 4way switch motor relay schematic', 'Ladder Logic': 'plc simulator timer counter motor control seal-in',
    'Run ladder on a real PLC': 'openplc raspberry pi', 'Component Explorer': 'transformer motor resistor capacitor relay parts',
    'Printable flashcards': 'pdf print download', 'Printable flashcards and study guides': 'pdf print download book', 'Apparel': 'shirt hoodie hat merch clothes',
    '1-on-1 help': 'tutor coach session private', 'Pricing': 'cost price', 'Pro': 'subscription plan membership', 'Practice quizzes': 'test exam questions quiz',
    'Free exam prep': 'test exam questions', 'Study tools': 'code theory calculations index drill', 'Start a business': 'llc license contractor insurance', 'Suggest': 'feedback contact bug report problem',
    'Support us': 'donate donation', 'Daily Challenge': 'five 5 quiz game', 'Leaderboards': 'rank score', 'State resources': 'board license renewal hours', 'For teams and crews': 'employer company apprentices'
  }
  var mode = '', idx = null, dlg = null, hits = [], sel = 0, POP = ['Flashcards', 'Practice quizzes', 'Circuit Lab', 'Ladder Logic', 'Service, generator and solar calculators', 'Daily Challenge', 'CE courses']
  function build() {
    var out = [], seen = {}
    function add(t, g, go, kw) { var k = t.toLowerCase(); if (seen[k]) return; seen[k] = 1; out.push({ t: t, g: g, go: go, s: (t + ' ' + g + ' ' + (kw || '')).toLowerCase() }) }
    add('Flashcards', 'Study', function () { fcOpen() }, 'cards memorize')
    add('Code articles', 'Study', function () { codeOpen() }, 'nec article questions')
    add('Index drill', 'Study', function () { idxOpen() }, 'keyword index lookup')
    add('GFCI and AFCI questions', 'Study', function () { article('210').go() }, 'gfci afci ground fault arc fault receptacle bathroom kitchen 210.8 210.12')
    add('Refund policy', 'Help', function () { showPage('refunds') }, 'money back return cancel')
    add('Privacy policy', 'Help', function () { showPage('privacy') }, 'data delete account')
    add('Terms of use', 'Help', function () { showPage('terms') }, 'legal')
    add('Refund or order help', 'Help', function () { showPage('feedback') }, 'refund return cancel order receipt problem contact email privacy')
    add('Load calculation problems', 'Study', function () { calcOpen() }, 'calcs math')
    add('Electrical theory', 'Study', function () { theoryOpen() }, 'ohms law math')
    add('Sign in or create an account', 'Account', function () { showPage('auth') }, 'login log in register password')
    add('Dashboard', 'Account', function () { showPage(currentUser ? 'dashboard' : 'auth') }, 'account profile certificates goals renewal')
    add('NEC edition changes', 'Study', function () { chgOpen() }, '2017 2020 2023 2026 code update')
    ;[['Grounding and bonding cards', 'Grounding & bonding', 'ground bond'], ['NEC 2023 changes cards', 'NEC 2023 changes', 'code update'], ['Electrical safety and OSHA cards', 'Electrical safety & OSHA', 'ppe arc flash lockout']].forEach(function (x) { add(x[0], 'Study', function () { showPage('prep'); setCat(x[1]) }, x[2]) })
    document.querySelectorAll('.nav-links > .dd').forEach(function (dd) {
      var g = dd.querySelector('.dd-btn').firstChild.textContent.trim()
      dd.querySelectorAll('.dd-sub').forEach(function (s) {
        var st = s.querySelector('.dd-sub-btn').firstChild.textContent.trim()
        s.querySelectorAll('.dd-submenu .dd-item').forEach(function (b) { add(st + ': ' + b.textContent.trim(), 'State exam', function () { b.click() }, 'state license') })
      })
      dd.querySelectorAll('.dd-menu > .dd-item').forEach(function (b) { var t = b.textContent.trim(); add(t, g === 'Pro & more' ? 'More' : g, function () { b.click() }, KW[t]) })
    })
    COURSES.forEach(function (c) { add(c.title, 'Course', function () { openCourse(c.slug) }, 'ce ceu continuing education ' + c.hours + ' hours') })
    return out
  }
  function search(q) {
    var w = q.toLowerCase().replace(/(\d)-way/g, '$1way').split(/[^a-z0-9&]+/).filter(Boolean)
    if (!w.length && mode === 'state') return idx.filter(function (e) { return e.g === 'State exam' })
    if (!w.length) return POP.map(function (p) { return idx.find(function (e) { return e.t === p }) }).filter(Boolean)
    var r = rank(w); if (r.length || w.length < 2) return r
    // nothing has every word: fall back to the first word that finds something (a state with no such license, for example)
    for (var i = 0; i < w.length; i++) if (w[i].length > 2) { r = rank([w[i]]); if (r.length && r.length < 30) return r }
    return []
  }
  function rank(w) {
    return idx.map(function (e) {
      var t = e.t.toLowerCase(), n = 0
      for (var i = 0; i < w.length; i++) { var at = (' ' + e.s).search(new RegExp('[^a-z0-9]' + w[i])); if (at < 0) return null; n += t.indexOf(w[i]) === 0 ? 0 : (' ' + t).search(new RegExp('[^a-z0-9]' + w[i])) >= 0 ? 1 : 3 }
      return { e: e, n: n }
    }).filter(Boolean).sort(function (a, b) { return a.n - b.n }).slice(0, 40).map(function (r) { return r.e })
  }
  // typing an article number offers that article's questions
  function article(q) { var m = q.trim().match(/^(?:nec |art(?:icle)?\.? ?)?(\d{2,3})(?:\.\d+.*)?$/i); return m ? { t: 'Article ' + m[1] + ' questions', g: 'Study', go: function () { codeOpen(); var n = 0, t = setInterval(function () { var i = document.getElementById('code-search'), ready = i && document.querySelectorAll('#code-groups .rec').length; if (!ready) { if (n++ > 60) clearInterval(t); return }; if (i) { i.value = m[1]; i.dispatchEvent(new Event('input', { bubbles: true })) } if (i || n++ > 40) clearInterval(t) }, 150) } } : null }
  function paint() {
    var r = dlg.querySelector('.gl-res'), inp = dlg.querySelector('input')
    hits = search(inp.value); sel = 0; var art = article(inp.value); if (art) hits.unshift(art)
    r.innerHTML = hits.length ? hits.map(function (e, i) { return '<button type="button" role="option" id="gl-h' + i + '" class="gl-hit' + (i ? '' : ' sel') + '" aria-selected="' + !i + '" tabindex="-1" data-i="' + i + '"><b>' + esc(e.t) + '</b><span>' + esc(e.g) + '</span></button>' }).join('')
      : '<p class="gl-none">Nothing matches that. Try a tool, a state or a topic, such as “generator” or “Texas master”.</p>'
    inp.setAttribute('aria-activedescendant', hits.length ? 'gl-h0' : '')
  }
  function move(d) {
    if (!hits.length) return
    sel = (sel + d + hits.length) % hits.length
    dlg.querySelectorAll('.gl-hit').forEach(function (b, i) { b.classList.toggle('sel', i === sel); b.setAttribute('aria-selected', i === sel); if (i === sel) b.scrollIntoView({ block: 'nearest' }) })
    dlg.querySelector('input').setAttribute('aria-activedescendant', 'gl-h' + sel)
  }
  function go(i) { var e = hits[i]; if (!e) return; dlg.close(); try { trk('find', 'site', { t: e.t.slice(0, 40) }) } catch (x) {} e.go() }
  function finder(q) {
    idx = idx || build()
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'gl-dlg'; dlg.setAttribute('aria-label', 'Search VoltCE')
      dlg.innerHTML = '<div class="gl-box"><div class="gl-in"><input type="text" role="combobox" aria-expanded="true" aria-controls="gl-list" aria-label="Search tools, states and courses" placeholder="Search tools, states and courses" autocomplete="off" spellcheck="false"><button type="button">Close</button></div><div class="gl-res" id="gl-list" role="listbox" aria-label="Results"></div></div>'
      document.body.appendChild(dlg)
      var inp = dlg.querySelector('input'); inp.oninput = paint
      inp.onkeydown = function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); move(1) } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1) } else if (e.key === 'Enter') { e.preventDefault(); go(sel) } }
      dlg.querySelector('.gl-in button').onclick = function () { dlg.close() }
      dlg.onclick = function (e) { if (e.target === dlg) { dlg.close(); return } var b = e.target.closest('.gl-hit'); if (b) go(+b.dataset.i) }
    }
    if (dlg.open) return
    mode = q || ''
    var i = dlg.querySelector('input'); i.value = q === 'state' ? '' : (q || '')
    i.placeholder = q === 'state' ? 'Type your state, such as Ohio or Texas master' : 'Search tools, states and courses'
    paint()
    dlg.showModal(); i.focus()
  }

  /* ---------- states menu filter ---------- */
  function stateFilter() {
    var sub = document.querySelector('.dd-menu > .dd-sub'); if (!sub) return
    var menu = sub.parentElement, box = document.createElement('div'); box.className = 'gl-sf'
    box.innerHTML = '<input type="text" placeholder="Find your state" aria-label="Find your state" autocomplete="off"><p hidden>No state matches that.</p>'
    menu.insertBefore(box, menu.firstChild)
    menu.addEventListener('click', function (e) { if (e.target.closest('.dd-submenu .dd-item')) { inp.value = ''; subs.forEach(function (s) { s.style.display = '' }); box.lastChild.hidden = true } })
    var inp = box.firstChild, subs = [].slice.call(menu.querySelectorAll(':scope > .dd-sub'))
    inp.onfocus = function () { menu.parentElement.classList.add('open') }
    inp.oninput = function () {
      var q = inp.value.trim().toLowerCase(), left = []
      subs.forEach(function (s) { var hit = s.querySelector('.dd-sub-btn').textContent.trim().toLowerCase().indexOf(q) >= 0; s.style.display = hit ? '' : 'none'; if (hit) left.push(s); s.classList.remove('open') })
      if (q && left.length === 1) left[0].classList.add('open')
      box.lastChild.hidden = !!left.length
    }
    inp.onkeydown = function (e) { if (e.key === 'Enter') { var f = subs.filter(function (s) { return s.style.display !== 'none' })[0]; if (f && inp.value) f.querySelector('.dd-submenu .dd-item').click() } }
  }

  /* ---------- footer map ---------- */
  var MAP = [['Study', [['study', 'Study tools'], ['practice', 'Practice quizzes'], ['skills', 'My skills'], ['states', 'State resources'], ['proc', 'Test-taking process']]],
    ['Labs', [['lab', 'Circuit Lab'], ['ladder', 'Ladder Logic'], ['calcs', 'Calculators'], ['n220', 'NEC 220 Load Lab'], ['parts', 'Component Explorer']]],
    ['Store', [['courses', 'CE courses'], ['pdfs', 'Printable flashcards'], ['bootcamp', 'Exam Bootcamp'], ['pro', 'VoltCE Pro'], ['shop', 'Apparel']]],
    ['VoltCE', [['session', '1-on-1 help'], ['teams', 'Teams and crews'], ['whatsnew', 'What\u2019s new'], ['feedback', 'Suggest or report a problem'], ['support', 'Support us'], ['privacy', 'Privacy'], ['terms', 'Terms'], ['refunds', 'Refunds']]]]
  function footer() {
    var f = document.querySelector('.site-foot'); if (!f) return
    var n = document.createElement('nav'); n.className = 'gl-map'; n.setAttribute('aria-label', 'Site map')
    n.innerHTML = MAP.map(function (g) { return '<div><h3>' + g[0] + '</h3>' + g[1].map(function (l) { return '<a href="/' + (ROUTES[l[0]] || '') + '" data-p="' + l[0] + '">' + l[1] + '</a>' }).join('') + '</div>' }).join('')
    n.onclick = function (e) { var a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); showPage(a.dataset.p) }
    f.insertBefore(n, f.firstChild)
  }

  window.Glow = { gauge: gauge, lamps: lamps, sparks: sparks, page: page, find: finder }
  function init() {
    [drawLights, launcher, stateFilter, footer].forEach(function (fn) { try { fn() } catch (e) { console.error(e) } })
    paintLights()
    page(window._curPage || 'home')
    var t; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(drawLights, 150) })
    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable
      if (document.querySelector('[aria-modal="true"]')) return
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); finder() }
    })
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init()
})()
