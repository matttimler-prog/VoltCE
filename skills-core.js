/* Make sure the browser holds a live login token before calling a signed-in-only function. */
window.VSess = function () {
  var c = typeof supabaseClient !== 'undefined' ? supabaseClient : null
  if (!c) return Promise.resolve(false)
  if (!c.auth || typeof c.auth.getSession !== 'function') return Promise.resolve(true)
  return c.auth.getSession().then(function (r) {
    var s = r && r.data && r.data.session
    if (s && s.expires_at * 1000 > Date.now() + 30000) return true
    if (typeof c.auth.refreshSession !== 'function') return false
    return c.auth.refreshSession().then(function (r2) { return !!(r2 && r2.data && r2.data.session) }, function () { return false })
  }, function () { return false })
};
/* VoltCE skills tracker, coaching popup and daily-challenge leaderboard rail.
   Loaded on every page. Skill totals are kept in this browser; when signed in they are also saved to the account (skill_record). */
(function () {
  'use strict'
  var KEY = 'vc_skills_v1'
  var SECTORS = ['Code and articles', 'Calculations', 'Grounding and bonding', 'Motors and transformers', 'Theory', 'Safety and special locations']
  var SHORT = { 'Code and articles': 'Code', 'Calculations': 'Calcs', 'Grounding and bonding': 'Grounding', 'Motors and transformers': 'Motors', 'Theory': 'Theory', 'Safety and special locations': 'Safety' }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function uid() { return typeof currentUser !== 'undefined' && currentUser ? currentUser.id : null }

  /* ---------- sector mapping ---------- */
  function sectorOf(tool, label) {
    var t = String(tool || ''), l = String(label || '')
    if (t === 'calc') return 'Calculations'
    if (t === 'theory') return 'Theory'
    var m = l.match(/^(?:art(?:icle|\.)?\s*)?(\d{2,3})(?:\b|\.)/i), n = m ? +m[1] : 0
    if (n === 250 || /ground|bond/i.test(l)) return 'Grounding and bonding'
    if ([430, 440, 445, 450].indexOf(n) >= 0 || /motor|transformer|generator/i.test(l)) return 'Motors and transformers'
    if (/calc|load|demand|voltage drop/i.test(l)) return 'Calculations'
    if ((n >= 500 && n <= 799) || /hazard|pool|health|emergency|standby|special|safety|solar/i.test(l)) return 'Safety and special locations'
    if (/ohm|theory|series|parallel|power factor|resistan|capacit|induct/i.test(l)) return 'Theory'
    return 'Code and articles'
  }

  /* ---------- local totals + account sync ---------- */
  var D = null
  function load() {
    if (D) return D
    try { D = JSON.parse(localStorage.getItem(KEY)) } catch (e) {}
    if (!D || typeof D !== 'object') D = {}
    D.s = D.s || {}; D.pend = D.pend || {}
    return D
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch (e) {} }
  var timer = 0
  function rec(sector, sub, ok) {
    if (SECTORS.indexOf(sector) < 0) return
    load(); sub = String(sub || '').slice(0, 60)
    var k = sector + '|' + sub
    var a = D.s[k] || (D.s[k] = [0, 0]); a[0]++; if (ok) a[1]++
    var p = D.pend[k] || (D.pend[k] = [0, 0]); p[0]++; if (ok) p[1]++
    save()
    if (uid() && !timer) timer = setTimeout(flush, 4000)
  }
  function hook(ev, page, m) {
    if (ev !== 'ans' || !m) return
    var label = String(m.c || m.t || '')
    rec(sectorOf(m.b || m.t, label), label, !!m.ok)
    if (!uid()) boardNudgeCount(); else syncSoon()
  }
  var syncT = 0
  function syncSoon() { clearTimeout(syncT); syncT = setTimeout(function () { syncDays() }, 2500) }

  /* ---------- leaderboard sync: send this device's per-day totals (last 65 days) so the boards can count them ---------- */
  var lastSync = ''
  function devId() {
    try { var d = localStorage.getItem('vc_dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('vc_dev', d) } return d } catch (e) { return 'nodev' + Math.random().toString(36).slice(2, 12) }
  }
  function localDays() {
    var out = [], days = {}
    try { days = (JSON.parse(localStorage.getItem('vc_stats_v1')) || {}).days || {} } catch (e) {}
    Object.keys(days).forEach(function (k) {
      var v = days[k], n = v.q != null ? v.q : v.n, r = v.q != null ? (v.qr || 0) : (v.r || 0)
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && n > 0) out.push({ d: k, n: n, r: Math.min(r, n) })
    })
    return out.sort(function (a, b) { return a.d < b.d ? 1 : -1 }).slice(0, 65)
  }
  function syncDays(force) {
    var c = db(); if (!c || !uid()) return Promise.resolve(false)
    var days = localDays(), sig = JSON.stringify(days)
    if (!days.length || (!force && sig === lastSync)) return Promise.resolve(false)
    return VSess().then(function (ok) {
      if (!ok) return false
      return c.rpc('answer_sync', { p_device: devId(), p_days: days }).then(function (r) { if (r && !r.error) { lastSync = sig; try { window.dispatchEvent(new Event('vc-synced')) } catch (e) {} return true } return false }, function () { return false })
    })
  }
  setTimeout(function () { if (uid()) syncDays() }, 6000)

  /* ---------- ask signed-out visitors to create an account so they can appear on the leaderboards ---------- */
  function boardNudgeCount() {
    try {
      var t = new Date().toISOString().slice(0, 10), b = JSON.parse(localStorage.getItem('vc_bn') || 'null') || {}
      if (b.d !== t) b = { d: t, n: 0, shown: b.d === t ? b.shown : 0 }
      b.n++; localStorage.setItem('vc_bn', JSON.stringify(b))
      if (b.n >= 10 && !b.shown) { b.shown = 1; localStorage.setItem('vc_bn', JSON.stringify(b)); setTimeout(function () { boardNudge(b.n) }, 1200) }
    } catch (e) {}
  }
  function boardNudge(n) {
    if (uid() || document.getElementById('vc-bnudge')) return
    var o = document.createElement('div'); o.id = 'vc-bnudge'; o.setAttribute('role', 'region'); o.setAttribute('aria-label', 'Leaderboards')
    o.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:2900;max-width:340px;background:var(--white,#fff);color:var(--text,#14202c);border:1px solid var(--border,#C9D0D7);border-top:4px solid var(--blue,#1B5FC0);border-radius:10px;padding:14px 16px;box-shadow:0 10px 36px rgba(0,0,0,.28);font-size:14px;line-height:1.45'
    o.innerHTML = '<b style="display:block;font-size:16px;margin-bottom:4px">You have answered ' + n + ' questions today</b>' +
      'Create a free account to put your numbers on the daily, weekly and monthly leaderboards and be in line for prizes.' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn-primary" id="vc-bn-go" style="width:auto;padding:8px 14px;font-size:13px">Create free account</button><button class="btn-outline" id="vc-bn-see" style="padding:8px 12px;font-size:13px">See the boards</button><button class="btn-sm" id="vc-bn-no">Not now</button></div>'
    document.body.appendChild(o)
    document.getElementById('vc-bn-no').onclick = function () { o.remove() }
    document.getElementById('vc-bn-see').onclick = function () { o.remove(); showPage('boards') }
    document.getElementById('vc-bn-go').onclick = function () { o.remove(); try { sessionStorage.setItem('vc_return', '/leaderboards') } catch (e) {} showPage('auth') }
  }
  function flush() {
    timer = 0
    var c = db(), u = uid(); if (!c || !u) return Promise.resolve()
    load()
    if (!D.seeded) { D.pend = JSON.parse(JSON.stringify(D.s)); D.seeded = 1; save() }
    var keys = Object.keys(D.pend).filter(function (k) { return D.pend[k][0] > 0 }).slice(0, 60)
    if (!keys.length) return Promise.resolve()
    var rows = keys.map(function (k) { var i = k.indexOf('|'); return { sector: k.slice(0, i), sub: k.slice(i + 1), asked: D.pend[k][0], correct: D.pend[k][1] } })
    return c.rpc('skill_record', { p_rows: rows }).then(function (r) {
      if (r && r.error) return
      keys.forEach(function (k) { delete D.pend[k] }); save()
      if (Object.keys(D.pend).length) timer = setTimeout(flush, 1500)
    }, function () {})
  }
  setInterval(function () { if (uid()) { flush(); syncDays() } }, 30000)
  function totals() {
    load()
    var by = {}, subs = []
    SECTORS.forEach(function (s) { by[s] = { sector: s, asked: 0, correct: 0 } })
    Object.keys(D.s).forEach(function (k) {
      var i = k.indexOf('|'), s = k.slice(0, i), sub = k.slice(i + 1), v = D.s[k]
      if (!by[s]) return
      by[s].asked += v[0]; by[s].correct += v[1]
      if (sub) subs.push({ sector: s, sub: sub, asked: v[0], correct: v[1] })
    })
    return { sectors: SECTORS.map(function (s) { return by[s] }), subs: subs }
  }
  /* server totals when signed in (falls back to this browser) */
  function summary() {
    var c = db()
    if (!c || !uid()) return Promise.resolve(totals())
    return flush().then(function () { return VSess() }).then(function () { return c.rpc('skill_summary') }).then(function (r) {
      if (!r || r.error || !r.data) return totals()
      var d = r.data, by = {}
      SECTORS.forEach(function (s) { by[s] = { sector: s, asked: 0, correct: 0 } })
      ;(d.sectors || []).forEach(function (x) { if (by[x.sector]) { by[x.sector].asked = x.asked; by[x.sector].correct = x.correct } })
      return { sectors: SECTORS.map(function (s) { return by[s] }), subs: d.subs || [] }
    }, function () { return totals() })
  }
  window.SK = { sync: syncDays, SECTORS: SECTORS, SHORT: SHORT, sectorOf: sectorOf, rec: rec, hook: hook, flush: flush, totals: totals, summary: summary }

  /* ---------- coaching popup ---------- */
  function coachNudge(pct) {
    try {
      if (pct >= 70 || document.getElementById('vc-coach')) return
      var last = +sessionStorage.getItem('vc_coach_t') || 0
      if (Date.now() - last < 20 * 60 * 1000) return
      sessionStorage.setItem('vc_coach_t', String(Date.now()))
    } catch (e) {}
    var o = document.createElement('div'); o.id = 'vc-coach'; o.className = 'vc-modal-bg'
    o.innerHTML = '<div class="vc-modal" role="dialog" aria-modal="true" aria-labelledby="vc-coach-t">' +
      '<h2 id="vc-coach-t">You scored ' + Math.round(pct) + '%</h2>' +
      '<p>Would you like personal coaching to help you improve your test scores? A master electrician can walk through the topics you missed, one on one.</p>' +
      '<div class="vc-modal-btns"><button class="btn-primary" id="vc-coach-go">Request a coaching session</button>' +
      '<button class="btn-outline" id="vc-coach-train">Train my weak spots</button>' +
      '<button class="btn-sm" id="vc-coach-no">Not now</button></div></div>'
    document.body.appendChild(o)
    function close() { o.remove(); document.removeEventListener('keydown', key) }
    function key(e) { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', key)
    o.addEventListener('click', function (e) { if (e.target === o) close() })
    document.getElementById('vc-coach-no').onclick = close
    document.getElementById('vc-coach-go').onclick = function () { close(); showPage('session') }
    document.getElementById('vc-coach-train').onclick = function () { close(); window._skillsTab = 'train'; showPage('skills') }
    setTimeout(function () { var b = document.getElementById('vc-coach-go'); if (b) b.focus() }, 50)
  }
  window.coachNudge = coachNudge

  /* ---------- leaderboard rail ---------- */
  var R = { data: null, open: false, wide: false }
  function css() {
    var s = document.createElement('style')
    s.textContent =
      '.vc-modal-bg{position:fixed;inset:0;background:rgba(20,32,44,.55);z-index:3000;display:grid;place-items:center;padding:16px}' +
      '.vc-modal{background:var(--white,#fff);color:var(--text,#14202c);border-radius:12px;max-width:440px;width:100%;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
      '.vc-modal h2{margin:0 0 8px;font-size:22px}.vc-modal p{margin:0 0 16px;line-height:1.5;color:var(--muted,#56636F)}' +
      '.vc-modal-btns{display:flex;flex-direction:column;gap:8px}.vc-modal-btns .btn-primary{max-width:none}' +
      '#vc-rail{position:fixed;left:14px;top:92px;width:206px;z-index:40;background:var(--white,#fff);border:1px solid var(--border,#C9D0D7);border-top:4px solid var(--blue,#1B5FC0);border-radius:10px;padding:12px 12px 10px;box-shadow:0 6px 24px -10px rgba(20,32,44,.35);font-size:13px;display:none}' +
      '#vc-rail h3{margin:0;font-size:15px;line-height:1.2}#vc-rail .rl-sub{color:var(--muted,#56636F);font-size:12px;margin:2px 0 8px}' +
      '#vc-rail ol{list-style:none;margin:0 0 10px;padding:0}#vc-rail li{display:flex;gap:8px;align-items:baseline;padding:5px 0;border-bottom:1px solid var(--gray,#eef1f4)}' +
      '#vc-rail li b{width:18px;color:var(--blue-dark,#12408A);flex:none}#vc-rail li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vc-rail li em{font-style:normal;font-weight:600}' +
      '#vc-rail li.me{background:var(--blue-light,#E4EDFB);margin:0 -6px;padding:5px 6px;border-radius:4px}' +
      '#vc-rail .btn-primary{width:100%;max-width:none;padding:8px;font-size:13px}#vc-rail .rl-more{display:block;margin-top:8px;background:none;border:none;color:var(--blue,#1B5FC0);font:inherit;font-size:12px;cursor:pointer;padding:0}' +
      '#vc-rail .rl-x{display:none;position:absolute;right:8px;top:8px;background:none;border:none;font-size:18px;cursor:pointer;color:var(--muted)}' +
      '#vc-pill{position:fixed;left:12px;bottom:14px;z-index:41;background:var(--blue,#1B5FC0);color:#fff;border:none;border-radius:999px;padding:9px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
      '#vc-pill{display:block}' +
      '@media (min-width:1360px){#vc-rail.wide-ok{display:block}#vc-pill.wide-ok{display:none}}' +
      '#vc-rail.open{display:block;top:auto;bottom:62px;left:12px;width:min(300px,92vw)}#vc-rail.open .rl-x{display:block}' +
      'body.vc-norail #vc-pill,body.vc-norail #vc-rail:not(.open){display:none!important}'
    document.head.appendChild(s)
  }
  var WIDE = { lab: 1, ladder: 1, svc: 1, n220: 1, parts: 1, plchw: 1, course: 1, shop: 1, auth: 0 }
  function mountRail() {
    if (document.getElementById('vc-rail')) return
    css()
    var r = document.createElement('aside'); r.id = 'vc-rail'; r.className = 'wide-ok'; r.setAttribute('aria-label', 'Daily challenge leaderboard')
    document.body.appendChild(r)
    var p = document.createElement('button'); p.id = 'vc-pill'; p.type = 'button'; p.textContent = 'Leaderboard'
    p.onclick = function () { R.open = !R.open; r.classList.toggle('open', R.open); if (R.open) refresh() }
    document.body.appendChild(p)
    paint(); refresh()
    setInterval(function () { if (document.visibilityState === 'visible') refresh() }, 90000)
  }
  function paint() {
    var r = document.getElementById('vc-rail'); if (!r) return
    var d = R.data, me = null
    try { me = currentProfile && currentProfile.contest_name } catch (e) {}
    var rows = d && d.rows ? d.rows.slice(0, 5) : []
    var label = 'Daily Challenge'
    var sub = d ? (d.prizes ? (d.label || 'This month') + ': monthly prize of free study materials' : (d.label || 'Test run') + ', no prizes yet') : 'Loading'
    r.innerHTML = '<button class="rl-x" aria-label="Close leaderboard" onclick="document.getElementById(\'vc-rail\').classList.remove(\'open\')">×</button>' +
      '<h3>' + esc(label) + '</h3><div class="rl-sub">' + esc(sub) + '</div>' +
      (rows.length ? '<ol>' + rows.map(function (x) { return '<li><b>' + x.rank + '</b><span>' + esc(x.name) + '</span><em>' + x.points + '</em></li>' }).join('') + '</ol>'
        : '<p style="margin:0 0 10px;color:var(--muted)">' + (d ? 'No scores yet. Be the first on the board.' : 'Loading the board...') + '</p>') +
      '<button class="btn-primary" onclick="showPage(\'daily\');document.getElementById(\'vc-rail\').classList.remove(\'open\')">Play today\'s 5</button>' +
      '<button class="rl-more" onclick="showPage(\'daily\');document.getElementById(\'vc-rail\').classList.remove(\'open\')">Full leaderboard' + (d && d.players ? ' (' + d.players + ' players)' : '') + '</button>'
  }
  function refresh() {
    var c = db(); if (!c) return setTimeout(refresh, 1500)
    return c.rpc('contest_leaderboard', { p_limit: 5 }).then(function (r) { if (r && r.data) { R.data = r.data; paint() } }, function () {})
  }
  function railPage(id) {
    document.body.classList.toggle('vc-norail', id === 'course')
    var r = document.getElementById('vc-rail'), p = document.getElementById('vc-pill'); if (!r) return
    var w = !WIDE[id]
    r.classList.toggle('wide-ok', w); if (p) p.classList.toggle('wide-ok', w)
    if (id === 'daily') { r.classList.remove('open'); R.open = false }
  }
  window.Rail = { refresh: refresh, page: railPage, mount: mountRail }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountRail); else mountRail()
})()
