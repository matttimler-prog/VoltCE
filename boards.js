/* VoltCE leaderboards: most questions answered, and best percentage, by day, week, month and year.
   Numbers come from board_get() on the server. Counts include practice quizzes (including exam prep), drills, timed tests, flashcards in multiple-choice or typed mode, and the Daily Challenge. */
(function () {
  'use strict'
  var root, S = { kind: 'volume', per: 'day', data: null, busy: false, err: '' }
  var PER = [['day', 'Today'], ['week', 'This week'], ['month', 'This month'], ['year', 'This year']]
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function pct(p) { return p == null ? '—' : (Math.round(p * 10) / 10) + '%' }

  function load() {
    var c = db(); if (!c) { S.err = 'Could not reach the server.'; draw(); return }
    S.busy = true; S.err = ''; draw()
    var go = user() && window.SK && SK.sync ? SK.sync().then(function () {}, function () {}) : Promise.resolve()
    go.then(function () { return user() && window.VSess ? VSess() : true }).then(function () {
      return c.rpc('board_get', { p_kind: S.kind, p_period: S.per, p_limit: 25 })
    }).then(function (r) {
      S.busy = false
      if (r && r.error) { S.err = 'Could not load the leaderboard. Try again in a moment.'; S.data = null }
      else S.data = r && r.data || null
      draw()
    }, function () { S.busy = false; S.err = 'Connection problem. Try again.'; draw() })
  }

  function joinCard() {
    var u = user(), d = S.data, me = d && d.me
    if (!u) {
      return '<div class="dc-card bd-join"><div><h2 style="margin:0 0 4px">Get on the boards</h2><p>Create a free account to appear on the daily, weekly, monthly and yearly leaderboards and to be eligible when prizes start. Your answers on this device count once you sign in.</p></div>' +
        '<button class="btn-primary" style="max-width:240px" onclick="Boards.join()">Create free account or sign in</button></div>'
    }
    if (!me) return ''
    return '<div class="dc-card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><h2 style="margin:0">Your numbers</h2><span class="dc-muted">' + esc(d.label) + '</span></div>' +
      '<div class="bd-me"><div><b>' + me.asked + '</b><span>answered</span></div><div><b>' + pct(me.pct) + '</b><span>correct</span></div><div><b>' + (me.rank ? '#' + me.rank : '—') + '</b><span>your rank here</span></div></div>' +
      (me.hidden ? '<p class="dc-muted" style="margin-top:10px">You are hidden from the leaderboards, so your rank is not shown to others. Turn this off below to appear.</p>' :
        (!me.rank && S.kind === 'percent' ? '<p class="dc-muted" style="margin-top:10px">You need at least ' + d.min + ' answers in this period to be ranked on the percentage board.</p>' :
        (!me.asked ? '<p class="dc-muted" style="margin-top:10px">No answers counted yet in this period. Take a quiz or play the Daily Challenge.</p>' : ''))) + '</div>'
  }

  function table() {
    var d = S.data
    if (S.busy && !d) return '<p class="dc-muted">Loading...</p>'
    if (!d) return '<p class="dc-muted">' + esc(S.err || 'No data yet.') + '</p>'
    var vol = S.kind === 'volume'
    var h = '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline;margin-bottom:6px"><h2 style="margin:0">' + esc(d.label) + '</h2><span class="dc-muted">' + (d.players || 0) + ' ' + ((d.players || 0) === 1 ? 'player' : 'players') + (vol ? '' : ' (minimum ' + d.min + ' answers)') + '</span></div>'
    if (!d.rows.length) return h + '<p style="margin:12px 0 0">' + (vol ? 'No answers counted in this period yet. Be the first on the board.' : 'No one has reached ' + d.min + ' answers in this period yet.') + '</p>'
    h += '<table class="bd-t"><thead><tr><th>#</th><th>Player</th><th class="n">' + (vol ? 'Answered' : 'Correct') + '</th><th class="n">' + (vol ? 'Correct' : 'Answered') + '</th></tr></thead><tbody>'
    d.rows.forEach(function (r) {
      var key = vol ? r.asked : pct(r.pct), sub = vol ? pct(r.pct) : r.asked
      h += '<tr' + (r.me ? ' class="me"' : '') + '><td class="rk">' + r.rank + '</td><td class="nm">' + esc(r.name) + (r.me ? ' (you)' : '') + '</td><td class="n bd-key">' + key + '</td><td class="n">' + sub + '</td></tr>'
    })
    return h + '</tbody></table>'
  }

  function draw() {
    if (!root) return
    var u = user(), me = S.data && S.data.me
    var h = '<div class="dc-wrap"><h1>Leaderboards</h1><p class="dc-lead">Who is answering the most questions, and who is getting the highest percentage right. Prizes are coming.</p>' + joinCard()
    h += '<div class="bd-kind" role="tablist"><button role="tab" aria-selected="' + (S.kind === 'volume') + '" class="' + (S.kind === 'volume' ? 'on' : '') + '" onclick="Boards.kind(\'volume\')">Most answered</button>' +
      '<button role="tab" aria-selected="' + (S.kind === 'percent') + '" class="' + (S.kind === 'percent' ? 'on' : '') + '" onclick="Boards.kind(\'percent\')">Best percentage</button></div>'
    h += '<div class="bd-chips" role="group" aria-label="Time period">' + PER.filter(function (p) { return !(S.kind === 'percent' && p[0] === 'year') }).map(function (p) {
      return '<button type="button" class="' + (S.per === p[0] ? 'on' : '') + '" aria-pressed="' + (S.per === p[0]) + '" onclick="Boards.per(\'' + p[0] + '\')">' + p[1] + '</button>' }).join('') + '</div>'
    h += '<div class="dc-card" aria-live="polite">' + table() + (S.err && S.data ? '<p class="dc-muted">' + esc(S.err) + '</p>' : '') + '</div>'
    if (u) h += '<div class="dc-card dc-small"><label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="bd-hide" ' + (me && me.hidden ? 'checked' : '') + ' onchange="Boards.hide(this.checked)" style="margin-top:3px"> <span><b>Hide me from the leaderboards.</b> <span class="dc-muted">Boards show your first name and last initial, or your Daily Challenge nickname. Tick this to leave them. Your numbers still save.</span></span></label><div id="bd-hide-msg" class="dc-muted" role="status"></div></div>'
    h += '<details class="dc-card dc-small"><summary>How the boards work</summary><div class="dc-rules"><p><b>What counts.</b> Questions you answer in practice quizzes (including exam prep), drills, timed tests, flashcards in multiple-choice or typed mode, and the Daily Challenge. Flashcards count in the multiple-choice and type-the-answer modes. Flip flashcards do not, because you grade yourself on them.</p>' +
      '<p><b>Periods.</b> Today, this week (Monday to Sunday), this month and this year. Daily Challenge answers are dated in Central time. Everything else is dated by your device\'s calendar.</p>' +
      '<p><b>Best percentage.</b> Needs at least 10 answers for today, 30 for the week and 100 for the month, so one lucky answer cannot take first place.</p>' +
      '<p><b>Past answers.</b> When you sign in, up to 65 days of totals saved on that device are added, so the boards are not empty on day one. Daily Challenge answers always count. Answers made before you create an account on a device that cleared its data cannot be recovered.</p>' +
      '<p><b>Prizes.</b> Prizes and official rules are coming. Practice totals are reported by your browser, so prizes may be based on Daily Challenge scores, which are checked on the server.</p></div></details></div>'
    root.innerHTML = h
  }

  /* ---------- compact version for the home page: both boards side by side, top 5 each ---------- */
  var H = { per: 'day', vol: null, pct: null, busy: false, err: false }, hroot = null, htimer = 0
  function hrows(d, vol) {
    if (!d) return '<p class="dc-muted">' + (H.busy ? 'Loading...' : 'Could not load.') + '</p>'
    if (!d.rows || !d.rows.length) return '<p class="hb-empty">' + (vol ? 'No answers yet in this period. Answer a few questions to take first place.' : 'No one has reached ' + d.min + ' answers yet. Be the first to qualify.') + '</p>'
    return '<ol class="hb-list">' + d.rows.map(function (r) {
      return '<li' + (r.me ? ' class="me"' : '') + '><b>' + r.rank + '</b><span>' + esc(r.name) + (r.me ? ' (you)' : '') + '</span><em>' + (vol ? r.asked : pct(r.pct)) + '</em></li>' }).join('') + '</ol>'
  }
  function hdraw() {
    if (!hroot) return
    var u = user(), per = H.per
    var h = '<div class="hb-in"><div class="hb-head"><div><h2>Leaderboards</h2><p>See who is answering the most questions and who is getting the most right. Prizes are coming.</p></div>' +
      '<div class="bd-chips" role="group" aria-label="Time period">' + [['day', 'Today'], ['week', 'This week'], ['month', 'This month']].map(function (x) {
        return '<button type="button" class="' + (per === x[0] ? 'on' : '') + '" aria-pressed="' + (per === x[0]) + '" onclick="Boards.homePer(\'' + x[0] + '\')">' + x[1] + '</button>' }).join('') + '</div></div>' +
      '<div class="hb-cols"><div class="hb-col"><h3>Most answered' + (H.vol ? '<small>' + esc(H.vol.label) + '</small>' : '') + '</h3>' + hrows(H.vol, true) + '</div>' +
      '<div class="hb-col"><h3>Best percentage' + (H.pct ? '<small>min ' + H.pct.min + ' answers</small>' : '') + '</h3>' + hrows(H.pct, false) + '</div></div>' +
      '<div class="hb-cta"><button class="btn-primary" style="width:auto;padding:10px 18px" onclick="showPage(\'boards\')">See the full leaderboards</button>' +
      '<button class="btn-outline" onclick="showPage(\'daily\')">Play today\'s Daily Challenge</button>' +
      (u ? '' : '<button class="btn-sm" onclick="Boards.join()">Create a free account to get on the boards</button>') + '</div></div>'
    hroot.innerHTML = h
  }
  function hload() {
    var c = db(); if (!c || !hroot) return
    H.busy = true
    var pre = user() && window.SK && SK.sync ? SK.sync().then(function () {}, function () {}) : Promise.resolve()
    function one(kind) { return Promise.resolve(c.rpc('board_get', { p_kind: kind, p_period: H.per, p_limit: 5 })).then(function (r) { return r && !r.error ? r.data : null }, function () { return null }) }
    pre.then(function () { return Promise.all([one('volume'), one('percent')]) }).then(function (r) { H.busy = false; H.vol = r[0]; H.pct = r[1]; hdraw() })
    clearInterval(htimer); htimer = setInterval(function () { if (document.visibilityState === 'visible' && hroot && hroot.offsetParent) hload(); else if (!document.body.contains(hroot)) clearInterval(htimer) }, 90000)
  }

  var evT = 0
  window.addEventListener('vc-synced', function () {
    clearTimeout(evT)
    evT = setTimeout(function () {
      try { if (hroot && hroot.offsetParent) hload() } catch (e) {}
      try { if (root && root.offsetParent && !S.busy) load() } catch (e) {}
    }, 600)
  })

  window.Boards = {
    home: function (el) { hroot = el; if (!H.vol && !H.pct) hdraw(); hload() },
    homePer: function (p) { H.per = p; H.vol = null; H.pct = null; hdraw(); hload() },
    mount: function (el) { root = el; S.data = null; draw(); load() },
    kind: function (k) { S.kind = k; if (k === 'percent' && S.per === 'year') S.per = 'month'; S.data = null; load() },
    per: function (p) { S.per = p; S.data = null; load() },
    join: function () { try { sessionStorage.setItem('vc_return', '/leaderboards') } catch (e) {} showPage('auth') },
    hide: function (v) {
      var c = db(); if (!c) return
      var m = document.getElementById('bd-hide-msg')
      VSess().then(function () { return c.rpc('board_set_hidden', { p_hidden: !!v }) }).then(function (r) {
        if (m) m.textContent = r && r.error ? 'Could not save that. Try again.' : (v ? 'You are hidden from the leaderboards.' : 'You are on the leaderboards.')
        if (!(r && r.error)) setTimeout(load, 400)
      })
    }
  }
})()
