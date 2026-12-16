/* VoltCE My Skills: strengths and weak spots graph, free weak-spot drill, and the $2.99 personalized study plan. */
(function () {
  'use strict'
  var PLAN_LINK = 'https://buy.stripe.com/3cIdR888h4QpaTU6XY1440g'
  var BANKFILES = { code: ['CODE_BANK', 'code-bank.js'], calc: ['CALC_BANK', 'calc-bank.js'], theory: ['THEORY_BANK', 'theory-bank.js'], master: ['MASTER_BANK', 'master-bank.js'] }
  var FIELD = { code: 'ar', calc: 'c', theory: 'c', master: 'c' }
  var root, S = { tab: 'dash', data: null, drill: null, plan: null, msg: '', sector: null }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  var MIN = 5
  function pct(x) { return x.asked ? x.correct / x.asked : null }
  function status(x) {
    if (x.asked < MIN) return ['Not enough data', 'sk-nd']
    var p = pct(x); return p >= 0.8 ? ['Strong', 'sk-ok'] : p >= 0.6 ? ['Getting there', 'sk-mid'] : ['Needs work', 'sk-bad']
  }
  function weakest() {
    var rows = (S.data ? S.data.sectors : []).filter(function (x) { return x.asked >= MIN }).sort(function (a, b) { return pct(a) - pct(b) })
    if (rows.length) return rows[0].sector
    var none = (S.data ? S.data.sectors : []).slice().sort(function (a, b) { return a.asked - b.asked })
    return none.length ? none[0].sector : SK.SECTORS[0]
  }

  /* ---------- radar ---------- */
  function radar(sectors) {
    var W = 360, cx = 180, cy = 180, R = 118, n = sectors.length
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] }
    var rings = [0.25, 0.5, 0.75, 1].map(function (f) {
      return '<polygon class="sk-ring" points="' + sectors.map(function (_, i) { return pt(i, R * f).join(',') }).join(' ') + '"/>'
    }).join('')
    var spokes = sectors.map(function (_, i) { var p = pt(i, R); return '<line class="sk-spoke" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>' }).join('')
    var poly = sectors.map(function (x, i) { var p = x.asked >= MIN ? pct(x) : 0; return pt(i, Math.max(0.04, p) * R).join(',') }).join(' ')
    var dots = sectors.map(function (x, i) {
      var p = x.asked >= MIN ? pct(x) : null, q = pt(i, Math.max(0.04, p || 0) * R)
      return '<circle class="' + (p == null ? 'sk-dot nd' : 'sk-dot') + '" cx="' + q[0] + '" cy="' + q[1] + '" r="4.5"><title>' + esc(x.sector) + ': ' + (p == null ? 'not enough answers yet' : Math.round(p * 100) + '% of ' + x.asked) + '</title></circle>'
    }).join('')
    var labels = sectors.map(function (x, i) {
      var p = pt(i, R + 26), anchor = p[0] < cx - 6 ? 'end' : p[0] > cx + 6 ? 'start' : 'middle'
      var v = x.asked >= MIN ? Math.round(pct(x) * 100) + '%' : 'no data'
      return '<text class="sk-lab" x="' + p[0] + '" y="' + (p[1] - 2) + '" text-anchor="' + anchor + '">' + esc(SK.SHORT[x.sector]) + '</text><text class="sk-val" x="' + p[0] + '" y="' + (p[1] + 12) + '" text-anchor="' + anchor + '">' + v + '</text>'
    }).join('')
    return '<svg class="sk-radar" viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Accuracy by topic area: ' +
      sectors.map(function (x) { return SK.SHORT[x.sector] + ' ' + (x.asked >= MIN ? Math.round(pct(x) * 100) + ' percent' : 'no data') }).join(', ') + '">' +
      rings + spokes + '<polygon class="sk-area" points="' + poly + '"/>' + dots + labels + '</svg>'
  }

  /* ---------- dashboard ---------- */
  function dashHtml() {
    var d = S.data, tot = d.sectors.reduce(function (a, x) { return a + x.asked }, 0), cor = d.sectors.reduce(function (a, x) { return a + x.correct }, 0)
    if (!tot) return '<div class="sk-card"><h2>No answers yet</h2><p>Answer some practice questions and this page draws your strengths and weak spots. Every quiz, drill and timed test counts.</p><div class="sk-row"><button class="btn-primary" style="max-width:240px" onclick="PQ.open()">Take a practice quiz</button><button class="btn-outline" onclick="Skills.tab(\'train\')">Try a weak-spot drill</button></div></div>'
    var subs = d.subs.filter(function (x) { return x.asked >= 3 }).sort(function (a, b) { return pct(a) - pct(b) || b.asked - a.asked }).filter(function (x) { return pct(x) < 0.8 }).slice(0, 8)
    return '<div class="sk-grid"><div class="sk-card sk-radar-card">' + radar(d.sectors) +
      '<p class="sk-note">Each point is your accuracy in that area. Areas with fewer than ' + MIN + ' answers show "no data".' + (user() ? '' : ' Your totals are saved in this browser. Sign in to keep them across devices.') + '</p></div>' +
      '<div><div class="sk-card"><h2>' + Math.round(cor / tot * 100) + '% overall <small>' + tot + ' answered</small></h2>' +
      '<table class="sk-t"><thead><tr><th>Area</th><th>Answered</th><th>Accuracy</th><th></th></tr></thead><tbody>' +
      d.sectors.map(function (x) {
        var s = status(x)
        return '<tr><td>' + esc(x.sector) + '</td><td>' + x.asked + '</td><td>' + (x.asked ? Math.round(pct(x) * 100) + '%' : '–') + '</td><td><span class="sk-b ' + s[1] + '">' + s[0] + '</span></td></tr>'
      }).join('') + '</tbody></table>' +
      '<div class="sk-row"><button class="btn-primary" style="max-width:260px" onclick="Skills.drillSector(null)">Train my weak spots</button></div></div>' +
      (subs.length ? '<div class="sk-card"><h3>Topics to work on</h3><ul class="sk-subs">' + subs.map(function (x) {
        return '<li><span>' + esc(x.sub) + ' <small>' + esc(SK.SHORT[x.sector]) + '</small></span><b>' + Math.round(pct(x) * 100) + '% of ' + x.asked + '</b></li>'
      }).join('') + '</ul></div>' : '') + '</div></div>'
  }

  /* ---------- drill ---------- */
  function loadBank(k) {
    var b = BANKFILES[k]
    if (window[b[0]]) return Promise.resolve()
    return new Promise(function (res) { var s = document.createElement('script'); s.src = b[1]; s.onload = res; s.onerror = res; document.head.appendChild(s) })
  }
  function buildDrill(sector) {
    var weakSubs = {}; (S.data.subs || []).forEach(function (x) { if (x.sector === sector && x.asked >= 2 && pct(x) < 0.8) weakSubs[x.sub] = 1 })
    var pool = []
    Object.keys(BANKFILES).forEach(function (k) {
      var arr = window[BANKFILES[k][0]] || []
      arr.forEach(function (x) {
        if (k === 'code' && x.eds && window.ED && x.eds.indexOf(ED.cur) < 0) return
        var label = String(x[FIELD[k]] || '').slice(0, 60)
        if (SK.sectorOf(k, label) !== sector) return
        if (!x.q || !x.o || x.a == null) return
        pool.push({ bank: k, label: label, q: x.q, o: x.o, a: x.a, e: x.e, r: x.r, weak: !!weakSubs[label] })
      })
    })
    var w = shuf(pool.filter(function (x) { return x.weak })).slice(0, 6), ids = new Set(w)
    var rest = shuf(pool.filter(function (x) { return !ids.has(x) })).slice(0, 10 - w.length)
    return { sector: sector, qs: shuf(w.concat(rest)), i: 0, sel: -1, answered: false, score: 0 }
  }
  function startDrill(sector) {
    S.tab = 'train'; S.sector = sector; S.drill = null; S.loading = true; draw()
    Promise.all(Object.keys(BANKFILES).map(loadBank)).then(function () {
      S.loading = false
      var d = buildDrill(sector)
      if (d.qs.length < 3) { S.msg = 'Not enough questions in ' + sector + ' yet. Try another area.'; S.drill = null } else { S.msg = ''; S.drill = d }
      draw()
    })
  }
  function trainHtml() {
    var sel = S.sector || weakest()
    var h = '<div class="sk-card"><h2>Train your weak sections</h2><p>Pick an area. We build a 10-question drill that leans toward the topics you miss most, and it counts toward your skills graph.</p><div class="sk-chips">' +
      SK.SECTORS.map(function (s) {
        var x = S.data.sectors.filter(function (y) { return y.sector === s })[0], st = status(x)
        return '<button class="sk-chip' + (s === sel ? ' on' : '') + '" onclick="Skills.drillSector(this.dataset.s)" data-s="' + esc(s) + '"><b>' + esc(s) + '</b><span class="sk-b ' + st[1] + '">' + (x.asked >= MIN ? Math.round(pct(x) * 100) + '%' : 'no data') + '</span></button>'
      }).join('') + '</div>' +
      '<p class="sk-note">Want a written, step-by-step plan built from your results? See <a href="#" onclick="Skills.tab(\'plan\');return false">My plan</a>.</p></div>'
    if (S.loading) return h + '<div class="sk-card"><p>Building your drill...</p></div>'
    if (S.msg) h += '<div class="alert alert-error" role="alert">' + esc(S.msg) + '</div>'
    var d = S.drill; if (!d) return h
    if (d.i >= d.qs.length) {
      var p = Math.round(d.score / d.qs.length * 100)
      return h + '<div class="sk-card" style="text-align:center"><h2>' + d.score + ' of ' + d.qs.length + ' correct</h2><p>' + p + '% in ' + esc(d.sector) + '. ' + (p >= 80 ? 'Strong work.' : 'Keep drilling this one; it moves fast with a few short rounds.') + '</p>' +
        '<div class="sk-row" style="justify-content:center"><button class="btn-primary" style="max-width:220px" onclick="Skills.drillSector(\'' + esc(d.sector).replace(/'/g, "\\'") + '\')">Another drill</button><button class="btn-outline" onclick="Skills.tab(\'dash\')">See my graph</button><button class="btn-outline" onclick="Skills.tab(\'plan\')">Get my study plan</button></div></div>'
    }
    var q = d.qs[d.i]
    return h + '<div class="sk-card"><div class="sk-topic">' + esc(d.sector) + ' · question ' + (d.i + 1) + ' of ' + d.qs.length + (q.weak ? ' · a topic you have missed' : '') + '</div><div class="sk-q">' + esc(q.q) + '</div>' +
      q.o.map(function (o, k) { return '<button class="opt ' + (d.answered ? (k === q.a ? 'right' : (k === d.sel ? 'wrong' : '')) : '') + '" ' + (d.answered ? 'disabled' : '') + ' onclick="Skills.pick(' + k + ')">' + String.fromCharCode(65 + k) + '. ' + esc(o) + '</button>' }).join('') +
      (d.answered ? '<div class="expl"><b>' + (d.sel === q.a ? 'Correct.' : 'Not quite.') + '</b> ' + esc(q.e || '') + (q.r ? '<div style="margin-top:6px;font-size:12px;opacity:.8">Reference: ' + esc(q.r) + '</div>' : '') + '</div><div class="sk-row" style="margin-top:12px"><button class="btn-sm" onclick="Skills.nextQ()">' + (d.i + 1 >= d.qs.length ? 'See my score' : 'Next question') + ' →</button></div>' : '') + '</div>'
  }

  /* ---------- plan ---------- */
  function buyUrl() { var u = user(); return PLAN_LINK + (u ? '?client_reference_id=' + encodeURIComponent(u.id) + '&prefilled_email=' + encodeURIComponent(u.email || '') : '') }
  function loadPlanStatus() {
    var c = db(); if (!c || !user()) return Promise.resolve()
    return c.rpc('plan_status').then(function (r) { S.plan = r && r.data || { credits: 0 } }, function () { S.plan = { credits: 0 } })
  }
  function body(t) {
    var out = [], list = null, ord = null
    function close() { if (list) { out.push('<ul>' + list.join('') + '</ul>'); list = null } if (ord) { out.push('<ol>' + ord.join('') + '</ol>'); ord = null } }
    String(t || '').split('\n').forEach(function (ln) {
      var m
      if ((m = ln.match(/^- (.*)/))) { if (ord) close(); (list = list || []).push('<li>' + esc(m[1]) + '</li>') }
      else if ((m = ln.match(/^\d+\. (.*)/))) { if (list) close(); (ord = ord || []).push('<li>' + esc(m[1]) + '</li>') }
      else if (ln.trim()) { close(); out.push('<p>' + esc(ln) + '</p>') }
    })
    close(); return out.join('')
  }
  function planKey(p, i) { return 'vc_plan_' + String(p.built_at).slice(0, 19) + '_' + i }
  function planHtml(p) {
    var h = '<div class="sk-card"><h2>Your study plan</h2><p class="sk-note">Built ' + esc(new Date(p.built_at).toLocaleDateString()) + ' from ' + p.sectors.reduce(function (a, x) { return a + x.asked }, 0) + ' answered questions.</p>' +
      '<p><b>Focus areas, weakest first:</b> ' + (p.focus || []).map(esc).join(', ') + '.</p>' +
      '<table class="sk-t"><tbody>' + p.sectors.map(function (x) {
        var a = x.asked ? Math.round(x.correct / x.asked * 100) + '%' : 'no data'
        return '<tr><td>' + esc(x.sector) + '</td><td>' + x.asked + ' answered</td><td>' + a + '</td></tr>'
      }).join('') + '</tbody></table>'
    if (p.weak_subs && p.weak_subs.length) h += '<h3>Specific topics you missed</h3><ul class="sk-subs">' + p.weak_subs.map(function (x) { return '<li><span>' + esc(x.sub) + ' <small>' + esc(SK.SHORT[x.sector]) + '</small></span><b>' + Math.round(x.correct / x.asked * 100) + '% of ' + x.asked + '</b></li>' }).join('') + '</ul>'
    h += '</div>'
    var cur = null
    ;(p.steps || []).forEach(function (st, i) {
      if (st.sector !== cur) { cur = st.sector; h += '<h3 class="sk-sech">' + esc(cur) + '</h3>' }
      var done = false; try { done = localStorage.getItem(planKey(p, i)) === '1' } catch (e) {}
      h += '<details class="sk-card sk-step" ' + (i < 1 ? 'open' : '') + '><summary><label class="sk-chk" onclick="event.stopPropagation()"><input type="checkbox" ' + (done ? 'checked' : '') + ' onchange="Skills.check(' + i + ',this.checked)" aria-label="Mark done"></label>' + esc(st.title) + (st.sub ? ' <small>focus topic</small>' : '') + '</summary><div class="sk-body">' + body(st.body) + '</div></details>'
    })
    h += '<div class="sk-card"><h3>Next</h3><p>Work the steps in order, then run a drill in each focus area. Your graph updates as you answer, and you can build a fresh plan after a few more rounds.</p><div class="sk-row"><button class="btn-primary" style="max-width:240px" onclick="Skills.drillSector(null)">Start a drill</button><button class="btn-outline" onclick="window.print()">Print my plan</button></div></div>'
    return h
  }
  function planTab() {
    var u = user()
    if (!u) return '<div class="sk-card"><h2>Your personalized study plan · $2.99</h2><p>Sign in to build a step-by-step plan from your own results.</p><button class="btn-primary" style="max-width:260px" onclick="Skills.signin()">Sign in or create an account</button></div>'
    var p = S.plan || { credits: 0 }, tot = S.data.sectors.reduce(function (a, x) { return a + x.asked }, 0), h = ''
    var msgH = S.msg ? '<div class="alert ' + (S.err ? 'alert-error' : 'alert-success') + '" role="status">' + esc(S.msg) + '</div>' : ''
    if (p.credits > 0) {
      h += '<div class="sk-card"><h2>You have ' + p.credits + ' plan' + (p.credits > 1 ? 's' : '') + ' ready to build</h2><p>' + (tot < 30 ? 'You have answered ' + tot + ' questions so far. The plan gets sharper after about 30, so a few more quizzes first will help. You can still build it now.' : 'Your plan will use all ' + tot + ' answers you have given.') + '</p><button class="btn-primary" style="max-width:260px" ' + (S.busy ? 'disabled' : '') + ' onclick="Skills.build()">' + (S.busy ? 'Building...' : 'Build my plan') + '</button></div>'
    } else {
      h += '<div class="sk-card"><h2>Your personalized study plan · $2.99</h2><p>We read your results, pick your three weakest areas, find the specific topics you miss, and build a step-by-step plan with short lessons, worked examples and drills for exactly those spots.</p>' +
        '<ul class="sk-incl"><li>Your three weakest areas, ranked</li><li>The specific topics you keep missing</li><li>Step-by-step lessons for each, with worked examples</li><li>A drill to run after each step</li></ul>' +
        (tot < 30 ? '<p class="sk-note">Tip: answer about 30 questions first so the plan reflects you. You have answered ' + tot + '.</p>' : '') +
        '<a class="btn-primary" target="_blank" rel="noopener" style="max-width:260px;display:inline-block;text-align:center;text-decoration:none" href="' + buyUrl() + '">Get my plan · $2.99</a><p class="sk-note">One-time purchase through Stripe. After paying, return here and press Build my plan.</p></div>'
    }
    return msgH + (p.latest ? planHtml(p.latest) + h.replace('Your personalized study plan · $2.99', 'Want a fresh plan? · $2.99') : h)
  }

  function draw() {
    if (!root) return
    var d = S.data
    if (!d) { root.innerHTML = '<div class="sk-wrap"><p>Loading...</p></div>'; return }
    var tabs = [['dash', 'My skills'], ['train', 'Train weak spots'], ['plan', 'My plan']]
    root.innerHTML = '<div class="sk-wrap"><h1>My skills</h1><p class="sk-lead">See where you are strong, find where you lose points, and train the weak spots.</p>' +
      '<div class="sk-tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (S.tab === t[0]) + '" class="sk-tab' + (S.tab === t[0] ? ' on' : '') + '" onclick="Skills.tab(\'' + t[0] + '\')">' + t[1] + '</button>' }).join('') + '</div>' +
      (S.tab === 'dash' ? dashHtml() : S.tab === 'train' ? trainHtml() : planTab()) + '</div>'
  }
  function refresh() { return SK.summary().then(function (d) { S.data = d }).then(loadPlanStatus).then(draw) }

  window.Skills = {
    mount: function (el) {
      root = el; S.tab = window._skillsTab || 'dash'; window._skillsTab = null; S.drill = null; S.msg = ''; S.err = false
      var q = new URLSearchParams(location.search)
      if (q.get('plan') === 'paid') S.tab = 'plan'
      draw(); refresh().then(function () {
        if (q.get('plan') === 'paid' && user() && !(S.plan && S.plan.credits > 0)) {
          S.msg = 'Payment received. Getting your plan ready...'; draw()
          var n = 0, t = setInterval(function () { n++; loadPlanStatus().then(function () { if ((S.plan && S.plan.credits > 0) || n > 12) { clearInterval(t); S.msg = (S.plan && S.plan.credits > 0) ? 'Your plan is ready to build.' : 'Your payment is still processing. Refresh in a minute.'; draw() } }) }, 3000)
        }
      })
    },
    tab: function (t) { S.tab = t; S.msg = ''; if (t === 'train' && !S.sector && S.data) S.sector = weakest(); if (t === 'dash' || t === 'plan') refresh(); else draw() },
    drillSector: function (s) { if (!S.data) return; startDrill(s || weakest()) },
    pick: function (k) {
      var d = S.drill; if (!d || d.answered) return
      var q = d.qs[d.i]; d.sel = k; d.answered = true
      var ok = k === q.a; if (ok) d.score++
      try { trk('ans', 'skills', { t: q.bank, b: q.bank, c: q.label, ok: ok ? 1 : 0, s: 0 }) } catch (e) { try { SK.rec(d.sector, q.label, ok) } catch (e2) {} }
      try { window.AnsFX && AnsFX.play(ok) } catch (e) {}
      draw()
    },
    nextQ: function () {
      var d = S.drill; if (!d) return
      d.i++; d.answered = false; d.sel = -1
      if (d.i >= d.qs.length) { try { coachNudge(d.score / d.qs.length * 100) } catch (e) {} SK.summary().then(function (x) { S.data = x }) }
      draw()
    },
    build: function () {
      var c = db(); if (!c || S.busy) return
      S.busy = true; S.msg = ''; draw()
      SK.flush().then(function () { return VSess() }).then(function () { return c.rpc('plan_build') }).then(function (r) {
        S.busy = false
        if (r && r.error) { S.msg = r.error.message; S.err = true } else { S.msg = 'Your plan is ready below.'; S.err = false }
        return loadPlanStatus()
      }).then(draw, function () { S.busy = false; S.msg = 'Could not build the plan. Try again.'; S.err = true; draw() })
    },
    check: function (i, on) { try { var p = S.plan && S.plan.latest; if (p) localStorage.setItem(planKey(p, i), on ? '1' : '0') } catch (e) {} },
    signin: function () { try { sessionStorage.setItem('vc_return', '/my-skills') } catch (e) {} showPage('auth') }
  }
})()
