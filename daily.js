/* VoltCE Daily Challenge: 5 free questions a day, a monthly leaderboard, optional extra-question packs.
   Questions and answers live in the database and are checked on the server (contest_next / contest_answer). */
(function () {
  'use strict'
  var PACKS = { 5: 'https://buy.stripe.com/dRm14mdsB3Mlfaa3LM1440h', 20: 'https://buy.stripe.com/cNiaEW74d6Yxfaa6XY1440i' }
  var root, S = { st: null, lb: null, q: null, res: null, msg: '', busy: false, done: false }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function fmtDate(s) { try { return new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) } catch (e) { return '' } }
  function fmtTime(s) { try { return new Date(s).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) } catch (e) { return '' } }
  function buyUrl(n) {
    var u = user(), url = PACKS[n]; if (!u) return url
    return url + '?client_reference_id=' + encodeURIComponent(u.id) + '&prefilled_email=' + encodeURIComponent(u.email || '')
  }

  function loadAll() {
    var c = db(); if (!c) return Promise.resolve()
    return (user() ? VSess() : Promise.resolve(true)).then(function () { return Promise.all([c.rpc('contest_status'), c.rpc('contest_leaderboard', { p_limit: 25 })]) }).then(function (r) {
      S.st = r[0] && r[0].data || null; S.lb = r[1] && r[1].data || null
    }, function () { S.msg = 'Could not reach the server. Check your connection and try again.' })
  }
  function mount(el) {
    root = el; S.q = null; S.res = null; S.msg = ''; S.done = false
    root.innerHTML = '<div class="dc-wrap"><p class="dc-muted">Loading...</p></div>'
    var paid = new URLSearchParams(location.search).get('paid')
    loadAll().then(function () {
      draw()
      if (paid && user()) pollCredits()
    })
  }
  var polls = 0
  function pollCredits() {
    var start = S.st && S.st.credits || 0; S.msg = 'Payment received. Adding your questions...'; draw()
    var t = setInterval(function () {
      polls++
      loadAll().then(function () {
        if ((S.st && S.st.credits || 0) > start || polls > 12) { clearInterval(t); polls = 0; S.msg = (S.st && S.st.credits > start) ? 'Your extra questions are ready.' : 'Your payment is processing. Your questions will appear here within a few minutes; refresh to check.'; draw() }
      })
    }, 3000)
  }

  function statusStrip() {
    var st = S.st; if (!st) return ''
    if (!st.signed_in) return ''
    return '<div class="dc-strip">' +
      '<div><b>' + st.free_left + '</b><span>free left today</span></div>' +
      '<div><b>' + st.credits + '</b><span>extra questions</span></div>' +
      '<div><b>' + st.points + '</b><span>points</span></div>' +
      '<div><b>' + (st.rank ? '#' + st.rank : '–') + '</b><span>your rank</span></div></div>' +
      '<p class="dc-muted" style="margin:6px 0 0">Free questions reset at midnight Central' + (st.resets_at ? ' (' + fmtTime(st.resets_at) + ' your time)' : '') + '.</p>'
  }
  function board() {
    var lb = S.lb, rows = lb && lb.rows || []
    var h = '<div class="dc-card"><h2>' + esc(lb && lb.label || 'Leaderboard') + '</h2>' +
      '<p class="dc-muted">' + (lb && lb.prizes ? 'The leader wins free VoltCE study materials, shipped to you.' : 'Test run. No prizes yet; the prize month is January 2027.') + (lb && lb.ends_at ? ' Ends ' + fmtDate(lb.ends_at) + '.' : '') + '</p>'
    if (!rows.length) h += '<p>No scores yet. Answer today\'s questions to take the first spot.</p>'
    else h += '<ol class="dc-lb">' + rows.map(function (x) { return '<li' + (S.st && S.st.rank === x.rank && S.st.points === x.points ? ' class="me"' : '') + '><b>' + x.rank + '</b><span>' + esc(x.name) + '</span><em>' + x.points + '</em></li>' }).join('') + '</ol>'
    if (lb && lb.players) h += '<p class="dc-muted">' + lb.players + ' player' + (lb.players === 1 ? '' : 's') + ' so far. One point per correct answer.</p>'
    return h + '</div>'
  }
  function nameBox() {
    var u = user(); if (!u) return ''
    var cur = ''; try { cur = currentProfile.contest_name || '' } catch (e) {}
    return '<details class="dc-card dc-small"><summary>Leaderboard name</summary><p class="dc-muted">Shown on the board. By default it is your first name and last initial.</p>' +
      '<div class="dc-row"><input id="dc-name" class="form-input" maxlength="24" placeholder="Your name on the board" value="' + esc(cur) + '"><button class="btn-sm" onclick="Daily.setName()">Save</button></div><div id="dc-name-msg" class="dc-muted"></div></details>'
  }
  function packs() {
    return '<div class="dc-card"><h2>Need more questions?</h2><p class="dc-muted">Optional. Extra questions never expire and each correct one is a point, same as the free five. Your 5 free questions come back every day.</p>' +
      '<div class="dc-packs"><a class="btn-primary" target="_blank" rel="noopener" href="' + buyUrl(5) + '" onclick="Daily.buyNote()">5 more questions · $4.99</a>' +
      '<a class="btn-primary" target="_blank" rel="noopener" href="' + buyUrl(20) + '" onclick="Daily.buyNote()">20 more questions · $9.99</a></div>' +
      '<p class="dc-muted">Secure checkout by Stripe. Questions are added to your account within a minute or two of payment.</p></div>'
  }
  function rules() {
    return '<details class="dc-card dc-small"><summary>Rules and prizes</summary><div class="dc-rules">' +
      '<p><b>Free to enter.</b> No purchase is necessary. Every signed-in player gets 5 free questions a day. Extra questions are optional and do not change how points are counted.</p>' +
      '<p><b>Scoring.</b> One point per correct answer. Ties are broken by accuracy, then by who reached the score first. Each question can be answered once per player.</p>' +
      '<p><b>Dates.</b> A test run is open now through December 31, 2026 with no prizes. The prize challenge runs January 1 through January 30, 2027.</p>' +
      '<p><b>Prize.</b> The top player for the prize month wins a set of VoltCE printed flashcards or the VoltCE handbook, shipped free of charge. We will contact the winner by email for a shipping address.</p>' +
      '<p><b>Eligibility.</b> You need a free VoltCE account. Prizes ship to US addresses, and winners must be 18 or older. Void where prohibited. VoltCE may remove scores from accounts that cheat or share answers.</p>' +
      '<p class="dc-muted">Questions are written for practice and are not official exam questions.</p></div></details>'
  }

  function draw() {
    if (!root) return
    var st = S.st, u = user(), h = '<div class="dc-wrap"><h1>Daily Challenge</h1><p class="dc-lead">5 free electrician questions every day. Score points, climb the monthly leaderboard, and win free VoltCE study materials.</p>'
    if (S.msg) h += '<div class="alert alert-success" role="status">' + esc(S.msg) + (/sign-in expired/.test(S.msg) ? ' <button class="btn-primary" style="max-width:200px;margin-top:8px" onclick="Daily.signin()">Sign in again</button>' : '') + '</div>'
    h += '<div class="dc-cols"><div>'
    if (!u) {
      h += '<div class="dc-card"><h2>Sign in to play</h2><p>You need a free account so we can keep your score and contact the monthly winner.</p><button class="btn-primary" style="max-width:260px" onclick="Daily.signin()">Sign in or create an account</button></div>'
    } else {
      h += '<div class="dc-card">' + statusStrip() + '<div id="dc-play" style="margin-top:14px">' + play() + '</div></div>'
    }
    h += rules() + '</div><div>' + board() + nameBox() + (u ? packs() : '') + '</div></div></div>'
    root.innerHTML = h
  }
  function play() {
    var st = S.st
    if (!st) return '<p>Could not load the challenge. Refresh the page.</p>'
    if (!st.period) return '<p>There is no active challenge right now. Check back soon.</p>'
    if (S.q) {
      var q = S.q
      return '<div class="dc-topic">' + esc(q.topic) + '</div><div class="dc-q">' + esc(q.q) + '</div>' +
        q.options.map(function (o, k) {
          var cls = ''
          if (S.res) cls = k === S.res.answer ? ' right' : (k === S.sel ? ' wrong' : '')
          return '<button class="opt' + cls + '" ' + (S.res || S.busy ? 'disabled' : '') + ' onclick="Daily.pick(' + k + ')">' + String.fromCharCode(65 + k) + '. ' + esc(o) + '</button>'
        }).join('') +
        (S.res ? '<div class="expl"><b>' + (S.res.correct ? 'Correct. +1 point.' : 'Not quite.') + '</b> ' + esc(S.res.explanation || '') + (S.res.ref ? '<div style="margin-top:6px;font-size:12px;opacity:.8">Reference: ' + esc(S.res.ref) + '</div>' : '') +
          '</div><div class="dc-row" style="margin-top:12px"><button class="btn-primary" style="max-width:240px" onclick="Daily.next()">' + (S.st.free_left + S.st.credits > 0 ? 'Next question' : 'Done for today') + '</button></div>' : '')
    }
    if (st.free_left + st.credits <= 0) return '<p><b>You have answered today\'s 5 free questions.</b> Come back after midnight Central for 5 more, or add extra questions below.</p>'
    return '<button class="btn-primary" style="max-width:280px" onclick="Daily.next()"' + (S.busy ? ' disabled' : '') + '>' + (st.has_pending ? 'Continue your question' : st.answered ? 'Next question' : 'Start today\'s questions') + '</button>' +
      (!st.prizes ? '<p class="dc-muted" style="margin-top:8px">This is the test run (no prizes). The prize month starts January 1.</p>' : '')
  }

  window.Daily = {
    mount: mount,
    signin: function () { try { sessionStorage.setItem('vc_return', '/daily-challenge') } catch (e) {} showPage('auth') },
    buyNote: function () { S.msg = 'After you pay, come back to this page. Your questions are added within a minute or two.'; setTimeout(draw, 300) },
    next: function () {
      var c = db(); if (!c || S.busy) return
      S.busy = true; S.res = null; S.sel = -1; draw()
      VSess().then(function (ok) { if (!ok) return { error: { message: 'AUTH' } }; return c.rpc('contest_next') }).then(function (r) {
        S.busy = false
        var d = r && r.data
        if (r && r.error && /AUTH|permission denied|JWT/i.test(r.error.message)) { S.msg = 'Your sign-in expired. Please sign in again to keep playing.'; S.q = null }
        else if (r && r.error) { S.msg = 'Could not load a question: ' + r.error.message; S.q = null }
        else if (d && d.question) { S.q = d.question; S.st = d.status || S.st }
        else if (d && d.limit) { S.q = null; S.done = true; S.msg = '' }
        else if (d && d.exhausted) { S.q = null; S.msg = 'You have answered every question we have. New ones are added regularly.' }
        draw()
        if (d && d.limit) loadAll().then(draw)
      }, function () { S.busy = false; S.msg = 'Connection problem. Try again.'; draw() })
    },
    pick: function (k) {
      var c = db(); if (!c || !S.q || S.res || S.busy) return
      S.busy = true; S.sel = k; draw()
      VSess().then(function (ok) { if (!ok) return { error: { message: 'Your sign-in expired. Please sign in again.' } }; return c.rpc('contest_answer', { p_question: S.q.id, p_choice: k }) }).then(function (r) {
        S.busy = false
        var d = r && r.data
        if (!d || (r && r.error)) { S.msg = r && r.error ? r.error.message : 'Could not record that answer.'; S.sel = -1 }
        else { S.res = d; if (d.status) S.st = d.status }
        draw()
        loadAll().then(function () { draw(); try { Rail.refresh() } catch (e) {} })
      }, function () { S.busy = false; S.msg = 'Connection problem. Try again.'; draw() })
    },
    setName: function () {
      var c = db(), v = (document.getElementById('dc-name') || {}).value || '', m = document.getElementById('dc-name-msg')
      if (!c) return
      VSess().then(function () { return c.rpc('contest_set_name', { p_name: v }) }).then(function (r) {
        if (r && r.error) { if (m) m.textContent = r.error.message; return }
        try { currentProfile.contest_name = v.trim() || null } catch (e) {}
        if (m) m.textContent = 'Saved.'
        loadAll().then(function () { try { Rail.refresh() } catch (e) {} })
      })
    }
  }
})()
