/* VoltCE Component Explorer: engine. Content modules call PARTS.add({...}) (see parts-README.md for the schema).
   Tabs: Explore (illustration, explode, zoom, click parts, live sliders), Learn (guided tour, read aloud), Formulas, Variations and field tips, Quiz. */
(function (root) {
  'use strict'
  var LIST = [], BYID = {}, GROUPS = []
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function $(r, s) { return r.querySelector(s) }
  function fmt(x, d) {
    if (typeof x === 'string') return x
    if (x == null || !isFinite(x)) return '-'
    var a = Math.abs(x)
    if (a === 0) return '0'
    if (a >= 1e9) return (x / 1e9).toPrecision(3) + ' G'
    if (a >= 1e6) return (x / 1e6).toPrecision(3) + ' M'
    if (a >= 1e4) return (x / 1e3).toPrecision(3) + ' k'
    if (a >= 100) return x.toFixed(d == null ? 1 : d)
    if (a >= 1) return x.toFixed(d == null ? 2 : d)
    if (a >= 1e-3) return (x * 1e3).toPrecision(3) + ' m'
    if (a >= 1e-6) return (x * 1e6).toPrecision(3) + ' µ'
    if (a >= 1e-9) return (x * 1e9).toPrecision(3) + ' n'
    return (x * 1e12).toPrecision(3) + ' p'
  }
  function withUnit(s, u) { return u ? s + (/ [GMkmµnp]$/.test(s) ? '' : ' ') + u : s }
  var PARTS = {
    list: LIST, byId: BYID, fmt: fmt,
    add: function (c) {
      if (!c || !c.id || BYID[c.id]) return
      c.parts = c.parts || []; c.controls = c.controls || []; c.formulas = c.formulas || []; c.variations = c.variations || []
      c.field = c.field || []; c.tour = c.tour || []; c.quiz = c.quiz || []; c.refs = c.refs || []; c.assume = c.assume || []
      LIST.push(c); BYID[c.id] = c
      if (GROUPS.indexOf(c.group) < 0) GROUPS.push(c.group)
    },
    groups: function () { return GROUPS.slice() },
    defaults: function (c) { var v = {}; c.controls.forEach(function (k) { v[k.id] = k.val }); return v },
    run: function (c, v) { try { return c.calc ? c.calc(v || PARTS.defaults(c)) : { rows: [] } } catch (e) { return { rows: [['Error', String(e.message || e)]] } } }
  }

  /* ---------- illustration viewer: explode, zoom, pan, select, highlight ---------- */
  function Viewer(host, svgStr, opts) {
    opts = opts || {}
    host.innerHTML = svgStr
    var svg = host.querySelector('svg'), self = this
    svg.setAttribute('role', 'img'); svg.removeAttribute('width'); svg.removeAttribute('height'); svg.style.width = '100%'; svg.style.height = 'auto'; svg.style.touchAction = 'none'
    var vb = svg.viewBox.baseVal, home = { x: vb.x, y: vb.y, w: vb.width, h: vb.height }, cur = { x: home.x, y: home.y, w: home.w, h: home.h }
    var exp = 0, selId = null, tid = null
    this.svg = svg; this.host = host
    function apply() { svg.setAttribute('viewBox', cur.x + ' ' + cur.y + ' ' + cur.w + ' ' + cur.h) }
    function ptGroups() { return [].slice.call(svg.querySelectorAll('[data-p]')) }
    this.explode = function (v) {
      exp = v
      ptGroups().forEach(function (g) {
        var d = g.getAttribute('data-ex'); if (!d) return
        var p = d.split(','); g.style.transform = 'translate(' + (+p[0] * v / 100) + 'px,' + (+p[1] * v / 100) + 'px)'
      })
    }
    this.animate = function (t) { /* transition handled by CSS */ }
    this.view = function (x, y, w, h, smooth) {
      if (smooth) { var s = { x: cur.x, y: cur.y, w: cur.w, h: cur.h }, t0 = performance.now(); cancelAnimationFrame(tid)
        ;(function step(t) { var k = Math.min(1, (t - t0) / 320); k = k * k * (3 - 2 * k); cur = { x: s.x + (x - s.x) * k, y: s.y + (y - s.y) * k, w: s.w + (w - s.w) * k, h: s.h + (h - s.h) * k }; apply(); if (k < 1) tid = requestAnimationFrame(step) })(t0)
      } else { cur = { x: x, y: y, w: w, h: h }; apply() }
    }
    this.reset = function () { self.view(home.x, home.y, home.w, home.h, true) }
    this.zoom = function (f, cx, cy) {
      var w = Math.max(home.w / 8, Math.min(home.w * 1.2, cur.w * f)), k = w / cur.w
      if (cx == null) { cx = cur.x + cur.w / 2; cy = cur.y + cur.h / 2 }
      self.view(cx - (cx - cur.x) * k, cy - (cy - cur.y) * k, w, cur.h * k, false)
    }
    this.bbox = function (ids) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false
      ids.forEach(function (id) {
        var g = svg.querySelector('[data-p="' + id + '"]'); if (!g) return
        var b; try { b = g.getBBox() } catch (e) { return }
        var d = g.getAttribute('data-ex'), ox = 0, oy = 0; if (d) { var p = d.split(','); ox = +p[0] * exp / 100; oy = +p[1] * exp / 100 }
        any = true; x0 = Math.min(x0, b.x + ox); y0 = Math.min(y0, b.y + oy); x1 = Math.max(x1, b.x + b.width + ox); y1 = Math.max(y1, b.y + b.height + oy)
      })
      return any ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null
    }
    this.focus = function (ids) {
      var b = ids && ids.length ? self.bbox(ids) : null
      if (!b) return self.reset()
      var pad = Math.max(b.w, b.h) * 0.35 + 24, w = b.w + pad * 2, h = b.h + pad * 2, ar = home.w / home.h
      if (w / h < ar) w = h * ar; else h = w / ar
      if (w > home.w) { w = home.w; h = home.h }
      self.view(b.x + b.w / 2 - w / 2, b.y + b.h / 2 - h / 2, w, h, true)
    }
    this.highlight = function (ids) {
      svg.classList.toggle('dimmed', !!(ids && ids.length))
      ptGroups().forEach(function (g) { g.classList.toggle('hl', !!ids && ids.indexOf(g.getAttribute('data-p')) >= 0) })
    }
    this.select = function (id) {
      selId = id; ptGroups().forEach(function (g) { g.classList.toggle('sel', g.getAttribute('data-p') === id) }); if (opts.onSelect) opts.onSelect(id)
    }
    // interaction
    ptGroups().forEach(function (g) {
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', g.getAttribute('data-p'))
      g.addEventListener('click', function (e) { if (moved) return; e.stopPropagation(); self.select(g.getAttribute('data-p') === selId ? null : g.getAttribute('data-p')) })
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); self.select(g.getAttribute('data-p')) } })
      g.addEventListener('mouseenter', function () { if (opts.onHover) opts.onHover(g.getAttribute('data-p')) })
      g.addEventListener('mouseleave', function () { if (opts.onHover) opts.onHover(null) })
    })
    var drag = null, moved = false
    svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, vx: cur.x, vy: cur.y }; moved = false })
    svg.addEventListener('pointermove', function (e) {
      if (!drag) return
      var r = svg.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; try { svg.setPointerCapture(e.pointerId) } catch (x) { } }
      if (moved) self.view(drag.vx - dx * cur.w / r.width, drag.vy - dy * cur.h / r.height, cur.w, cur.h, false)
    })
    function up() { drag = null; setTimeout(function () { moved = false }, 0) }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up)
    svg.addEventListener('click', function () { if (!moved && selId) self.select(null) })
    svg.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.shiftKey && !opts.wheel) return
      e.preventDefault(); var r = svg.getBoundingClientRect()
      self.zoom(e.deltaY < 0 ? 0.85 : 1.18, cur.x + (e.clientX - r.left) / r.width * cur.w, cur.y + (e.clientY - r.top) / r.height * cur.h)
    }, { passive: false })
    this.explode(0)
  }

  /* ---------- the lab ---------- */
  function Lab(rootEl) {
    var S = { id: null, tab: 'explore', v: {}, q: '', sel: null, exp: 0, anim: true, step: 0, cap: true, speak: false, view: null, lview: null, raf: 0, t0: 0, qa: {} }
    var el = rootEl
    el.classList.add('pl'); el.innerHTML = '<div class="pl-side"><input class="pl-q" type="search" placeholder="Search components" aria-label="Search components"><div class="pl-list" role="list"></div></div><div class="pl-main"></div>'
    var list = $(el, '.pl-list'), main = $(el, '.pl-main'), qIn = $(el, '.pl-q')

    function drawList() {
      var q = S.q.toLowerCase(), h = ''
      GROUPS.forEach(function (g) {
        var items = LIST.filter(function (c) { return c.group === g && (!q || (c.name + ' ' + (c.tag || '') + ' ' + (c.keywords || '')).toLowerCase().indexOf(q) >= 0) })
        if (!items.length) return
        h += '<div class="pl-g">' + esc(g) + '</div>' + items.map(function (c) { return '<button class="pl-i' + (c.id === S.id ? ' on' : '') + '" data-id="' + c.id + '">' + esc(c.name) + '</button>' }).join('')
      })
      list.innerHTML = h || '<div class="pl-none">No match. Try "motor", "capacitor" or "delta".</div>'
    }
    function thumb(c) { var v = c.svg; if (!/xmlns=/.test(v.slice(0, 400))) v = v.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); return '<img alt="" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v).replace(/'/g, '%27') + '">' }
    function home() {
      stop(); S.id = null; drawList()
      var h = '<div class="pl-home"><h2>Pick a component to take apart</h2><p>Every component has a labeled exploded illustration you can click, zoom and pull apart, live sliders that run the real formulas, a guided Learn walkthrough you can read or listen to, the variations you will meet on the job, field tips, and a short quiz. Free, no sign-up. Illustrations are original teaching drawings, not photos of a specific product.</p>'
      GROUPS.forEach(function (g) {
        h += '<h3>' + esc(g) + '</h3><div class="pl-cards">' + LIST.filter(function (c) { return c.group === g }).map(function (c) { return '<button class="pl-card" data-id="' + c.id + '"><i class="pl-th" aria-hidden="true">' + thumb(c) + '</i><b>' + esc(c.name) + '</b><span>' + esc(c.tag || '') + '</span></button>' }).join('') + '</div>'
      })
      main.innerHTML = h + '<p class="pl-fine">Teaching tool. Always check the current NEC, the equipment nameplate and the manufacturer instructions, and follow your inspector and your employer\'s safety rules.</p></div>'
    }
    function open(id, tab, noUrl) {
      var c = BYID[id]; if (!c) return home()
      stop(); S.id = id; S.tab = tab || 'explore'; S.v = PARTS.defaults(c); S.sel = null; S.exp = 0; S.step = 0; S.qa = {}
      if (!noUrl) try { var u = new URL(location.href); u.searchParams.set('c', id); history.replaceState(null, '', u) } catch (e) { }
      drawList(); render()
    }
    function render() {
      var c = BYID[S.id]; if (!c) return home()
      cancelAnimationFrame(S.raf); try { VTTS.stop() } catch (e) { }
      var tabs = [['explore', 'Explore'], ['learn', 'Learn'], ['formulas', 'Formulas'], ['vars', 'Variations and field tips'], ['quiz', 'Quiz']]
      main.innerHTML = '<div class="pl-head"><button class="pl-back" data-a="home">All components</button><h2>' + esc(c.name) + '</h2><p>' + esc(c.tag || '') + '</p></div><div class="pl-tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (S.tab === t[0]) + '" class="' + (S.tab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>' }).join('') + '</div><div class="pl-body"></div>' + footer(c)
      var b = $(main, '.pl-body')
      if (S.tab === 'explore') explore(c, b); else if (S.tab === 'learn') learn(c, b); else if (S.tab === 'formulas') formulas(c, b); else if (S.tab === 'vars') vars(c, b); else quiz(c, b)
    }
    function footer(c) {
      var h = ''
      if (c.assume.length) h += '<details class="pl-ft"><summary>Assumptions and simplifications</summary><ul>' + c.assume.map(function (a) { return '<li>' + esc(a) + '</li>' }).join('') + '</ul></details>'
      if (c.refs.length) h += '<details class="pl-ft"><summary>Sources and further reading</summary><ul>' + c.refs.map(function (r) { return '<li>' + (r.u ? '<a href="' + esc(r.u) + '" target="_blank" rel="noopener">' + esc(r.t) + '</a>' : esc(r.t)) + '</li>' }).join('') + '</ul></details>'
      return h + '<p class="pl-fine">Teaching illustration, not to scale. Check the current NEC, equipment nameplates and manufacturer instructions before working on real equipment.</p>'
    }

    /* ----- Explore ----- */
    function ctrlHTML(c) {
      return c.controls.map(function (k) {
        if (k.type === 'select') return '<label class="pl-c"><span>' + esc(k.label) + '</span><select data-k="' + k.id + '">' + k.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(S.v[k.id]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>' }).join('') + '</select></label>'
        return '<label class="pl-c"><span>' + esc(k.label) + ': <b data-o="' + k.id + '">' + esc(withUnit(fmt(S.v[k.id]), k.unit || '')) + '</b></span><input type="range" data-k="' + k.id + '" min="' + k.min + '" max="' + k.max + '" step="' + (k.step || 'any') + '" value="' + S.v[k.id] + '"></label>'
      }).join('')
    }
    function rowsHTML(res) {
      return (res.rows || []).map(function (r) { return '<tr' + (r[3] ? ' class="' + r[3] + '"' : '') + '><td>' + esc(r[0]) + '</td><td>' + esc(withUnit(typeof r[1] === 'number' ? fmt(r[1]) : String(r[1]), r[2] || '')) + '</td></tr>' }).join('') + ((res.notes || []).map(function (n) { return '<tr class="note"><td colspan="2">' + esc(n) + '</td></tr>' }).join(''))
    }
    function info(c, id) {
      var p = c.parts.filter(function (x) { return x.id === id })[0], box = $(main, '.pl-info'); if (!box) return
      if (!p) { box.innerHTML = '<p class="pl-hint">Click any part of the drawing to see what it is, what it does and how to spot it in the field. Drag to move, use the buttons or Ctrl and scroll to zoom, and use the Pull apart slider to explode it.</p><div class="pl-chips">' + c.parts.map(function (x) { return '<button data-pick="' + x.id + '">' + esc(x.name) + '</button>' }).join('') + '</div>'; return }
      box.innerHTML = '<h3>' + esc(p.name) + '</h3>' + (p.what ? '<p><b>What it is.</b> ' + esc(p.what) + '</p>' : '') + (p.does ? '<p><b>What it does.</b> ' + esc(p.does) + '</p>' : '') + (p.look ? '<p><b>In the field.</b> ' + esc(p.look) + '</p>' : '') + (p.calc ? '<p class="pl-eq"><b>Math.</b> ' + esc(p.calc) + '</p>' : '') + '<div class="pl-row"><button data-a="zoomsel">Zoom to this part</button><button data-a="clearsel">Back to the list</button></div>'
    }
    function explore(c, b) {
      b.innerHTML = '<div class="pl-ex"><div class="pl-fig"><div class="pl-svg"></div><div class="pl-tools"><button data-a="zi" aria-label="Zoom in">+</button><button data-a="zo" aria-label="Zoom out">−</button><button data-a="zr">Reset view</button>' + (c.draw ? '<button data-a="anim">' + (S.anim ? 'Pause animation' : 'Play animation') + '</button>' : '') + '</div>' +
        (c.parts.some(function (p) { return p.id && c.svg.indexOf('data-ex') >= 0 }) ? '<label class="pl-c pl-explode"><span>Pull apart</span><input type="range" data-a="exp" min="0" max="100" value="' + S.exp + '"></label>' : '') + '</div>' +
        '<div class="pl-side2"><div class="pl-info"></div>' + (c.controls.length ? '<div class="pl-ctrl"><h3>Try it live</h3>' + ctrlHTML(c) + '</div>' : '') + '<table class="pl-res"><tbody></tbody></table></div></div>'
      S.view = new Viewer($(b, '.pl-svg'), c.svg, { onSelect: function (id) { S.sel = id; info(c, id) } })
      S.view.explode(S.exp); info(c, null)
      frame(c, 0); if (c.draw && S.anim) loop(c)
    }
    function frame(c, t) {
      var res = PARTS.run(c, S.v), tb = $(main, '.pl-res tbody'); if (tb) tb.innerHTML = rowsHTML(res)
      c.controls.forEach(function (k) { var o = $(main, '[data-o="' + k.id + '"]'); if (o) o.textContent = withUnit(fmt(S.v[k.id]), k.unit || '') })
      if (c.draw && S.view) try { c.draw(S.view.svg, S.v, res, t) } catch (e) { }
    }
    function loop(c) {
      S.t0 = performance.now()
      ;(function step(now) { if (S.tab !== 'explore' || S.id !== c.id || !S.anim) return; try { c.draw(S.view.svg, S.v, PARTS.run(c, S.v), (now - S.t0) / 1000) } catch (e) { } S.raf = requestAnimationFrame(step) })(S.t0)
    }
    function stop() { cancelAnimationFrame(S.raf); try { VTTS.stop() } catch (e) { } S.speak = false }

    /* ----- Learn ----- */
    function learn(c, b) {
      if (!c.tour.length) { b.innerHTML = '<p>A guided walkthrough is not written for this one yet.</p>'; return }
      b.innerHTML = '<div class="pl-ln"><div class="pl-fig"><div class="pl-svg"></div></div><div class="pl-tour"><div class="pl-dots"></div><h3 class="pl-st"></h3><p class="pl-tx"></p><div class="pl-row"><button data-a="prev">Back</button><button data-a="next" class="pri">Next</button><button data-a="listen">Listen</button><label class="pl-cap"><input type="checkbox" data-a="cap" checked> Captions</label></div><div class="pl-row"><button data-a="printsum">Print the summary</button><button data-a="gotoexp">Open in Explore</button></div></div></div>' +
        (c.summary ? '<div class="pl-sum"><h3>Summary</h3><ul>' + c.summary.map(function (s) { return '<li>' + esc(s) + '</li>' }).join('') + '</ul></div>' : '')
      S.lview = new Viewer($(b, '.pl-svg'), c.svg, { wheel: false })
      step(c, 0)
    }
    function step(c, i) {
      S.step = Math.max(0, Math.min(c.tour.length - 1, i)); var t = c.tour[S.step]
      $(main, '.pl-st').textContent = (S.step + 1) + ' of ' + c.tour.length + ': ' + t.title
      var tx = $(main, '.pl-tx'); tx.textContent = t.text; tx.style.visibility = S.cap ? 'visible' : 'hidden'
      $(main, '.pl-dots').innerHTML = c.tour.map(function (_, k) { return '<button data-go="' + k + '" class="' + (k === S.step ? 'on' : '') + '" aria-label="Step ' + (k + 1) + '"></button>' }).join('')
      var nx = $(main, '[data-a="next"]'); if (nx) nx.textContent = S.step === c.tour.length - 1 ? 'Restart' : 'Next'
      if (c.draw) try { c.draw(S.lview.svg, S.v, PARTS.run(c, S.v), 0) } catch (e) { }
      S.lview.explode(t.explode == null ? 0 : t.explode); S.lview.highlight(t.focus || []); S.lview.focus(t.zoom === false ? [] : (t.focus || []))
      if (S.speak) speak(c)
    }
    function speak(c) {
      try {
        var t = c.tour[S.step]
        VTTS.speak(t.title + '. ' + t.text, { rate: 1,
          onend: function () { if (S.speak && S.tab === 'learn' && S.step < c.tour.length - 1) step(c, S.step + 1); else { S.speak = false; setListen() } },
          onfail: function () { S.speak = false; setListen() } })
      } catch (e) { S.speak = false }
    }
    function setListen() { var l = $(main, '[data-a="listen"]'); if (l) l.textContent = S.speak ? 'Stop listening' : 'Listen' }
    function printSummary(c) {
      var notes = []; c.tour.forEach(function (t, i) { notes.push((i + 1) + '. ' + t.title + ': ' + t.text) })
      var tables = [{ h: 'Parts', head: ['Part', 'What it does'], rows: c.parts.map(function (p) { return [p.name, p.does || p.what || ''] }), widths: [1, 3] }]
      if (c.formulas.length) tables.push({ h: 'Formulas', head: ['Name', 'Equation'], rows: c.formulas.map(function (f) { return [f.name, f.eq] }), widths: [1, 2] })
      if (c.field.length) tables.push({ h: 'Field tips', head: ['Tip'], rows: c.field.map(function (f) { return [f] }) })
      var opts = { name: 'voltce-' + c.id, title: c.name, sub: 'VoltCE Component Explorer', tables: tables, notes: (c.summary || []).map(function (s) { return '• ' + s }).concat(['', 'Walkthrough'], notes) }
      if (root.LabPDF) root.LabPDF.print(opts); else window.print()
    }

    /* ----- Formulas / variations / quiz ----- */
    function formulas(c, b) {
      b.innerHTML = c.formulas.length ? '<div class="pl-fm">' + c.formulas.map(function (f) {
        return '<div class="pl-f"><h3>' + esc(f.name) + '</h3><div class="pl-eqn">' + esc(f.eq) + '</div>' + (f.vars ? '<p class="pl-vars">' + esc(f.vars) + '</p>' : '') + (f.why ? '<p>' + esc(f.why) + '</p>' : '') + (f.ex ? '<p class="pl-ex2"><b>Example.</b> ' + esc(f.ex) + '</p>' : '') + '</div>'
      }).join('') + '</div>' : '<p>No formulas for this one.</p>'
    }
    function vars(c, b) {
      b.innerHTML = (c.variations.length ? '<h3>Variations you will meet</h3><div class="pl-var">' + c.variations.map(function (v, i) { return '<div class="pl-v"><h4>' + esc(v.name) + '</h4><p>' + esc(v.text) + '</p>' + (v.set ? '<button data-vset="' + i + '">Try it in Explore</button>' : '') + '</div>' }).join('') + '</div>' : '') +
        (c.field.length ? '<h3>Tips, tricks and how to identify it in the field</h3><ul class="pl-tips">' + c.field.map(function (f) { return '<li>' + esc(f) + '</li>' }).join('') + '</ul>' : '')
    }
    function quiz(c, b) {
      if (!c.quiz.length) { b.innerHTML = '<p>No quiz for this one yet.</p>'; return }
      var score = 0, done = 0; c.quiz.forEach(function (q, i) { if (S.qa[i] != null) { done++; if (S.qa[i] === q.a) score++ } })
      b.innerHTML = '<div class="pl-qz">' + c.quiz.map(function (q, i) {
        var a = S.qa[i]
        return '<div class="pl-q1"><p><b>' + (i + 1) + '. ' + esc(q.q) + '</b></p>' + q.opts.map(function (o, k) { return '<button data-qi="' + i + '" data-qk="' + k + '" class="' + (a != null ? (k === q.a ? 'ok' : (k === a ? 'no' : '')) : '') + '"' + (a != null ? ' disabled' : '') + '>' + esc(o) + '</button>' }).join('') + (a != null ? '<p class="pl-why">' + (a === q.a ? 'Correct. ' : 'Not quite. ') + esc(q.why || '') + '</p>' : '') + '</div>'
      }).join('') + '<p class="pl-score">' + (done === c.quiz.length ? 'Score: ' + score + ' of ' + c.quiz.length : done + ' of ' + c.quiz.length + ' answered') + '</p></div>'
    }

    /* ----- events ----- */
    el.addEventListener('click', function (e) {
      var t = e.target.closest('button, [data-id]'); if (!t || !el.contains(t)) return
      var c = BYID[S.id]
      if (t.dataset.id) return open(t.dataset.id)
      if (t.dataset.t) { S.tab = t.dataset.t; return render() }
      if (t.dataset.pick) return S.view && S.view.select(t.dataset.pick)
      if (t.dataset.go != null) { S.speak = false; return step(c, +t.dataset.go) }
      if (t.dataset.vset != null) { var v = c.variations[+t.dataset.vset]; Object.keys(v.set).forEach(function (k) { S.v[k] = v.set[k] }); S.tab = 'explore'; return render() }
      if (t.dataset.qi != null) { S.qa[+t.dataset.qi] = +t.dataset.qk; return quiz(c, $(main, '.pl-body')) }
      switch (t.dataset.a) {
        case 'home': return home()
        case 'zi': return S.view.zoom(0.7)
        case 'zo': return S.view.zoom(1.4)
        case 'zr': return S.view.reset()
        case 'zoomsel': return S.view.focus([S.sel])
        case 'clearsel': return S.view.select(null)
        case 'anim': S.anim = !S.anim; t.textContent = S.anim ? 'Pause animation' : 'Play animation'; if (S.anim) loop(c); return
        case 'prev': S.speak = false; setListen(); return step(c, S.step - 1)
        case 'next': S.speak = false; setListen(); return step(c, S.step === c.tour.length - 1 ? 0 : S.step + 1)
        case 'listen': S.speak = !S.speak; setListen(); if (S.speak) speak(c); else try { VTTS.stop() } catch (x) { } return
        case 'printsum': return printSummary(c)
        case 'gotoexp': S.tab = 'explore'; return render()
      }
    })
    el.addEventListener('input', function (e) {
      var t = e.target, c = BYID[S.id]; if (!c) return
      if (t.dataset.k) { var k = c.controls.filter(function (x) { return x.id === t.dataset.k })[0]; S.v[t.dataset.k] = k && k.type === 'select' ? (isNaN(+t.value) ? t.value : +t.value) : +t.value; frame(c, S.anim ? (performance.now() - S.t0) / 1000 : 0) }
      else if (t.dataset.a === 'exp') { S.exp = +t.value; S.view.explode(S.exp) }
      else if (t.dataset.a === 'cap') { S.cap = t.checked; $(main, '.pl-tx').style.visibility = S.cap ? 'visible' : 'hidden' }
    })
    qIn.addEventListener('input', function () { S.q = qIn.value; drawList() })
    this.open = open; this.home = home
    this.state = S
    drawList()
    var want = null; try { want = new URLSearchParams(location.search).get('c') } catch (e) { }
    if (want && BYID[want]) open(want, 'explore', true); else home()
  }

  PARTS.mount = function (rootEl) { if (!rootEl || rootEl._pl) return; rootEl._pl = new Lab(rootEl) }
  root.PARTS = PARTS
  if (typeof module !== 'undefined') module.exports = PARTS
})(typeof self !== 'undefined' ? self : this)
