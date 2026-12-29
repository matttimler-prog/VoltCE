/* VoltCE "Can you go 5 for 5?" homepage challenge: guest play, server-scored results, share links, email capture.
   Questions and answers live in the database; every answer is checked on the server (five_start / five_answer / five_finish). */
(function () {
  'use strict'
  var KEY = 'vc_five', SITE = 'https://voltceu.com'
  var root, S = { flags: {}, day: null, resets: null, qs: [], attempt: null, ranked: false, idx: 0, answered: {}, fb: null, res: null, busy: false, msg: '', shared: null, started: 0, tick: null, replay: null, practice: false, review: false, ref: false }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} return null }
  function ev(n, r) { try { var c = db(); if (c) c.rpc('five_event', { p_name: n, p_ref: r || null }).then(function () {}, function () {}) } catch (e) {} }
  function rpc(n, a) {
    var c = db(); if (!c) return Promise.reject(new Error('Offline'))
    return (user() && window.VSess ? VSess() : Promise.resolve(true)).then(function () { return c.rpc(n, a || {}) }).then(function (r) { if (r.error) throw r.error; return r.data })
  }
  function dur(ms) { var s = Math.max(0, Math.round(ms / 1000)); if (s < 60) return s + ' second' + (s === 1 ? '' : 's'); var m = Math.floor(s / 60); return m + 'm ' + String(s % 60).padStart(2, '0') + 's' }
  function dayLabel(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) } catch (e) { return d } }
  function caption(c, ms) { return 'I got ' + c + '/5 in ' + dur(ms) + ' on today\u2019s VoltCE electrician exam challenge. Can you beat me?' }
  var LET = ['A', 'B', 'C', 'D']

  /* ---------------- drawing ---------------- */
  function put(html) { root.innerHTML = html; try { var f = root.querySelector('[data-focus]'); if (f) f.focus({ preventScroll: true }) } catch (e) {} }
  function live(t) { var l = document.getElementById('fv-live'); if (l) l.textContent = t }
  function note() { return S.msg ? '<p class="fv-msg" role="status">' + esc(S.msg) + '</p>' : '' }

  function refBanner() {
    var sh = S.shared; if (!sh) return ''
    if (sh.status !== 'ok') return '<div class="fv-ref"><b>That shared score is no longer available.</b> It may have expired or been turned off. Try today\u2019s five instead.</div>'
    return '<div class="fv-ref"><b>A friend scored ' + sh.correct + '/5 in ' + dur(sh.elapsed_ms) + '.</b> Think you can beat it?' + (sh.is_today ? '' : ' This was an earlier day\u2019s five, so your replay will be unranked.') + '</div>'
  }
  function lamps(m, now, done) { try { Glow.lamps(m, now, done) } catch (e) {} }
  function promise() { return 'Five real electrician exam questions. Free, no sign-up, answers and explanations included.' }

  function drawIntro() {
    lamps(null)
    var sh = S.shared, label = (sh && sh.status === 'ok') ? 'Beat this score' : 'Start today\u2019s five'
    put('<div class="fv-in">' + refBanner() +
      '<h1 class="fv-h">Can you go 5 for 5?</h1>' +
      '<p class="fv-sub">' + promise() + '</p>' +
      '<div class="fv-cta"><button class="fv-btn fv-primary" data-focus onclick="Five.start()">' + label + '</button>' +
      '<a class="fv-link" href="#study-tools" onclick="Five.browse(event)">Browse study tools</a></div>' +
      '<p class="fv-small">New five every day. Resets at midnight Central' + (S.resets ? ' (' + new Date(S.resets).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + ' your time)' : '') + '. Replays are practice and never change a ranked score.</p>' + note() + '</div>')
  }

  function timerText() { return S.started ? dur(Date.now() - S.started) : '' }
  function drawQ() {
    var q = S.qs[S.idx]; if (!q) return drawResultLoad()
    var fb = S.fb, opts = q.options || []
    if (fb) S.marks[S.idx] = !!fb.correct
    lamps(S.marks, S.idx)
    var h = '<div class="fv-in"><div class="fv-top"><span class="fv-step">Question ' + (S.idx + 1) + ' of 5</span><span class="fv-time" id="fv-time" aria-hidden="true">' + timerText() + '</span></div>' +
      '<div class="fv-bar" aria-hidden="true"><i style="width:' + ((S.idx + (fb ? 1 : 0)) * 20) + '%"></i></div>' +
      '<p class="fv-topic">' + esc(q.topic || '') + '</p><h2 class="fv-q" id="fv-q" tabindex="-1" data-focus>' + esc(q.q) + '</h2>' +
      '<div class="fv-opts" role="group" aria-labelledby="fv-q">'
    opts.forEach(function (o, i) {
      var cls = 'fv-opt'
      if (fb) { if (i === fb.answer) cls += ' ok'; else if (i === fb.pick) cls += ' bad'; else cls += ' dim' }
      h += '<button class="' + cls + '"' + (fb || S.busy ? ' disabled' : '') + ' onclick="Five.pick(' + i + ')"><b>' + LET[i] + '</b><span>' + esc(o) + '</span></button>'
    })
    h += '</div>'
    if (fb) {
      h += '<div class="fv-fb ' + (fb.correct ? 'ok' : 'bad') + '"><p class="fv-fbh">' + (fb.correct ? 'Correct.' : 'Not quite. The answer is ' + LET[fb.answer] + '.') + '</p>' +
        (fb.explanation ? '<p>' + esc(fb.explanation) + '</p>' : '') + (fb.ref ? '<p class="fv-ref2">Reference: ' + esc(fb.ref) + '</p>' : '') + '</div>' +
        '<button class="fv-btn fv-primary" data-focus2 onclick="Five.next()">' + (S.idx >= 4 ? 'See my score' : 'Next question') + '</button>'
    }
    h += note() + '</div>'
    put(h)
    if (fb) { var b = root.querySelector('[data-focus2]'); if (b) b.focus({ preventScroll: true }); live((fb.correct ? 'Correct. ' : 'Incorrect. The answer is ' + LET[fb.answer] + '. ') + (fb.explanation || '')) }
    else live('Question ' + (S.idx + 1) + ' of 5')
  }

  function drawResultLoad() { put('<div class="fv-in"><p class="fv-sub">Scoring...</p></div>'); finish() }

  function modeLabel(r) {
    if (r.ranked) return '<span class="fv-tag ok">Ranked attempt: counts toward the leaderboard</span>'
    if (user()) return '<span class="fv-tag">Practice: not ranked</span>'
    return '<span class="fv-tag">Guest play: create a free account to be on the leaderboard</span>'
  }
  function drawResult() {
    var r = S.res, done = r.correct, ms = r.elapsed_ms, signed = !!user()
    var h = '<div class="fv-in">' + modeLabel(r) +
      '<h1 class="fv-score" tabindex="-1" data-focus>' + done + '<small>/5</small></h1><p class="fv-sub fv-big">' + (done === 5 ? 'Perfect run, ' : 'Finished ') + 'in ' + dur(ms) + '</p>' +
      '<div class="fv-cta">'
    if (signed) h += '<button class="fv-btn fv-primary" onclick="Five.share()">Share score</button>'
    else h += '<button class="fv-btn fv-primary" onclick="Five.signup()">Create free account to share and rank</button>'
    h += '<button class="fv-btn" onclick="Five.toggleReview()" aria-expanded="' + S.review + '">Review answers</button>' +
      '<button class="fv-btn" onclick="Five.missed()">Practice missed topics</button></div>'
    if (!signed) h += '<p class="fv-small">An account takes an email, a password and a leaderboard name. No payment details, ever.</p>'
    if (S.review) h += reviewHtml(r)
    h += '<div class="fv-more"><button class="fv-link" onclick="Five.again()">Play again as practice</button><button class="fv-link" onclick="showPage(\'boards\')">See the leaderboards</button></div>'
    h += leadBox() + note() + '</div>'
    put(h)
    lamps((r.review || []).map(function (q) { return !!q.correct }), -1, S.lit !== S.attempt); S.lit = S.attempt
    live('You scored ' + done + ' out of 5 in ' + dur(ms) + '.')
  }
  function reviewHtml(r) {
    return '<ol class="fv-rev">' + (r.review || []).map(function (q) {
      return '<li><p class="fv-rq">' + esc(q.q) + '</p><p class="' + (q.correct ? 'g' : 'r') + '">' + (q.correct ? 'You answered ' : 'You answered ') + LET[q.chosen] + '. ' + esc(q.options[q.chosen]) + (q.correct ? '' : '</p><p class="g">Answer: ' + LET[q.answer] + '. ' + esc(q.options[q.answer])) + '</p>' +
        (q.explanation ? '<p class="fv-ex">' + esc(q.explanation) + '</p>' : '') + (q.ref ? '<p class="fv-ref2">' + esc(q.ref) + '</p>' : '') + '</li>'
    }).join('') + '</ol>'
  }
  function leadBox() {
    if (user() || ls('vc_lead')) return ''
    return '<form class="fv-lead" onsubmit="return Five.lead(event)"><label for="fv-em">Get tomorrow\u2019s five by email</label><div class="fv-row"><input id="fv-em" type="email" autocomplete="email" placeholder="you@email.com" required><button class="fv-btn" type="submit">Email me</button></div><p class="fv-small">One short email a day at most. Unsubscribe any time.</p></form>'
  }

  /* ---------------- flow ---------------- */
  function startTimer() { clearInterval(S.tick); S.tick = setInterval(function () { var t = document.getElementById('fv-time'); if (t) t.textContent = timerText(); else clearInterval(S.tick) }, 1000) }
  function begin(resume) {
    S.busy = true; S.msg = ''
    var saved = ls(KEY), args = { p_day: S.replay || null, p_resume: (resume && saved && saved.attempt) || null }
    return rpc('five_start', args).then(function (d) {
      S.attempt = d.attempt; S.ranked = d.ranked; S.qs = d.questions || []; S.day = d.day; S.answered = d.answered || {}
      S.idx = Object.keys(S.answered).length; S.marks = []; for (var mi = 0; mi < S.idx; mi++) S.marks[mi] = null; S.fb = null; S.started = new Date(d.started_at).getTime(); S.res = null; S.review = false
      ls(KEY, { day: d.day, attempt: d.attempt, done: false })
      S.busy = false; drawQ(); startTimer()
    }).catch(function (e) { S.busy = false; S.msg = 'Could not load the questions. ' + (e && e.message ? e.message : 'Check your connection and try again.'); drawIntro() })
  }
  function start() {
    if (S.busy) return
    S.practice = false
    if (S.shared && S.shared.status === 'ok') { S.ref = true; ev('referred_start'); if (!S.shared.is_today) S.replay = S.shared.day }
    ev('start'); begin(true)
  }
  function pick(i) {
    if (S.busy || S.fb) return
    var q = S.qs[S.idx]; S.busy = true; S.msg = ''; drawQ()
    rpc('five_answer', { p_attempt: S.attempt, p_qid: q.id, p_choice: i }).then(function (r) {
      S.busy = false; S.fb = { pick: i, correct: r.correct, answer: r.answer, explanation: r.explanation, ref: r.ref }; S.answered[q.id] = { c: i }; drawQ()
    }).catch(function (e) {
      S.busy = false
      if (/Already answered/.test(e && e.message || '')) { S.msg = 'That question was already answered. Loading your progress...'; drawQ(); return begin(true) }
      S.msg = 'Could not save that answer. Check your connection and tap it again.'; drawQ()
    })
  }
  function next() { S.fb = null; S.idx++; S.msg = ''; if (S.idx >= 5) { drawResultLoad() } else drawQ() }
  function finish() {
    clearInterval(S.tick)
    rpc('five_finish', { p_attempt: S.attempt }).then(function (r) {
      S.res = r; ls(KEY, { day: r.day, attempt: S.attempt, done: true }); ev('complete'); if (S.ref) ev('referred_complete'); drawResult()
    }).catch(function (e) { S.msg = 'Could not score that yet. ' + (e && e.message || ''); put('<div class="fv-in"><p class="fv-sub">' + esc(S.msg) + '</p><button class="fv-btn fv-primary" onclick="Five.next()">Try again</button></div>'); S.idx = 4 })
  }
  function loadDone(saved) {
    return rpc('five_result', { p_attempt: saved.attempt }).then(function (r) {
      S.attempt = saved.attempt
      if (user() && r.signed_in === false) return rpc('five_claim', { p_attempt: saved.attempt }).then(function () { return rpc('five_result', { p_attempt: saved.attempt }) }, function () { return r })
      return r
    }).then(function (r) { S.res = r; drawResult() }).catch(function () { ls(KEY, null); drawIntro() })
  }
  function again() { S.replay = null; S.practice = true; ls(KEY, null); begin(false) }
  function toggleReview() { S.review = !S.review; if (S.review) ev('review'); drawResult() }
  function missed() { try { showPage('skills') } catch (e) {} }
  function browse(e) { if (e) e.preventDefault(); var t = document.getElementById('panel'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }
  function signup() {
    ev('signup_prompt')
    try { sessionStorage.setItem('vc_return', '/') } catch (e) {}
    if (typeof quickSignup === 'function') quickSignup(); else showPage('auth')
  }
  function lead(e) {
    e.preventDefault(); var em = document.getElementById('fv-em'); if (!em) return false
    rpc('lead_add', { p_email: em.value, p_source: 'five_result' }).then(function () { ls('vc_lead', 1); ev('lead_add'); S.msg = 'Thanks. You are on the list for tomorrow\u2019s five.'; drawResult() }).catch(function (x) { S.msg = (x && x.message) || 'Could not save that email.'; drawResult() })
    return false
  }

  /* ---------------- share ---------------- */
  function card(c, ms, day) {
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var x = cv.getContext('2d')
    x.fillStyle = '#14202C'; x.fillRect(0, 0, 1080, 1350)
    x.fillStyle = '#FFC857'; for (var i = 0; i < 1080; i += 66) x.fillRect(i, 0, 40, 14)
    x.textAlign = 'center'; x.fillStyle = '#FFC857'; x.font = '700 72px "Big Shoulders Display","Arial Narrow",Arial,sans-serif'; x.fillText('VoltCE', 540, 150)
    x.fillStyle = '#9FB2C4'; x.font = '500 40px Arial,sans-serif'; x.fillText('Daily electrician exam challenge', 540, 215)
    x.fillStyle = '#FFFFFF'; x.font = '700 440px "Big Shoulders Display","Arial Narrow",Arial,sans-serif'; x.fillText(c + '/5', 540, 700)
    x.fillStyle = '#EEF1F4'; x.font = '600 64px Arial,sans-serif'; x.fillText('in ' + dur(ms), 540, 810)
    x.fillStyle = '#FFC857'; x.font = '700 92px "Big Shoulders Display","Arial Narrow",Arial,sans-serif'; x.fillText('Can you beat me?', 540, 1010)
    x.fillStyle = '#9FB2C4'; x.font = '500 38px Arial,sans-serif'; x.fillText(dayLabel(day), 540, 1130)
    x.fillStyle = '#FFFFFF'; x.font = '700 52px Arial,sans-serif'; x.fillText('voltceu.com', 540, 1250)
    return cv
  }
  var SH = { url: '', token: null }
  function shareUrl(t) { return SITE + '/s/' + t }
  function share() {
    var r = S.res; if (!r) return
    ev('share_open'); S.msg = ''
    rpc('share_create', { p_attempt: r.attempt }).then(function (d) {
      SH = { url: shareUrl(d.token), token: d.token, c: d.correct, ms: d.elapsed_ms, day: d.day, exp: d.expires_at }
      openSheet()
    }).catch(function (e) { S.msg = (e && e.message) || 'Could not create a link.'; drawResult() })
  }
  function openSheet() {
    closeSheet()
    var cap = caption(SH.c, SH.ms), d = document.createElement('div'); d.className = 'fv-modal'; d.id = 'fv-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Share your score')
    d.innerHTML = '<div class="fv-sheet"><button class="fv-x" aria-label="Close" onclick="Five.closeSheet()">\u00d7</button><h2>Share your score</h2>' +
      '<div class="fv-prev" id="fv-prev" role="img" aria-label="Score card: ' + SH.c + ' out of 5 in ' + esc(dur(SH.ms)) + '. Can you beat me? VoltCE, ' + esc(dayLabel(SH.day)) + ', voltceu.com"></div>' +
      '<div class="fv-grid">' +
      (navigator.share ? '<button class="fv-btn fv-primary" onclick="Five.send(\'native\')">Share\u2026</button>' : '') +
      '<button class="fv-btn" onclick="Five.send(\'facebook\')">Facebook</button><button class="fv-btn" onclick="Five.send(\'text\')">Text message</button>' +
      '<button class="fv-btn" onclick="Five.send(\'link\')">Copy link</button><button class="fv-btn" onclick="Five.send(\'caption\')">Copy caption</button><button class="fv-btn" onclick="Five.send(\'image\')">Save image</button></div>' +
      '<label class="fv-small" for="fv-cap">Caption (edit it if you like)</label><textarea id="fv-cap" rows="3">' + esc(cap) + '</textarea>' +
      '<input id="fv-url" class="fv-url" readonly value="' + esc(SH.url) + '" aria-label="Public link">' +
      '<p class="fv-small" id="fv-shmsg" role="status">Anyone with this link can see your score (not your name, email or answers). It expires on ' + esc(new Date(SH.exp).toLocaleDateString()) + '. Nothing is posted or sent until you choose to. Facebook and other apps may keep a cached preview after a link is turned off.</p>' +
      '<button class="fv-link" onclick="Five.revoke()">Turn this link off</button></div>'
    document.body.appendChild(d)
    var pv = document.getElementById('fv-prev'); try { var cv = card(SH.c, SH.ms, SH.day); cv.style.width = '100%'; cv.style.height = 'auto'; pv.appendChild(cv) } catch (e) {}
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet() })
    d.addEventListener('click', function (e) { if (e.target === d) closeSheet() })
    var f = d.querySelector('button.fv-primary,button.fv-btn'); if (f) f.focus()
  }
  function closeSheet() { var m = document.getElementById('fv-modal'); if (m) m.remove() }
  function msg(t) { var m = document.getElementById('fv-shmsg'); if (m) m.textContent = t }
  function capText() { var c = document.getElementById('fv-cap'); return (c && c.value) || caption(SH.c, SH.ms) }
  function copy(t, okmsg, name) {
    var done = function () { msg(okmsg); ev(name) }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { manual(t) })
    else manual(t)
  }
  function manual(t) { var u = document.getElementById('fv-url'); if (u) { u.value = t; u.select() } msg('Copying was blocked. The text is selected above; copy it by hand.') }
  function send(how) {
    var cap = capText()
    if (how === 'native') { ev('share_native'); navigator.share({ title: 'VoltCE daily challenge', text: cap, url: SH.url }).catch(function (e) { if (e && e.name !== 'AbortError') msg('Sharing is not available here. Use Copy link instead.') }) }
    else if (how === 'facebook') { ev('share_facebook'); var w = window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(SH.url), '_blank', 'noopener,width=640,height=520'); if (!w) msg('Your browser blocked the Facebook window. Use Copy link and paste it into a post.') }
    else if (how === 'text') { ev('share_text'); location.href = 'sms:?&body=' + encodeURIComponent(cap + ' ' + SH.url) }
    else if (how === 'link') copy(SH.url, 'Link copied.', 'share_copy_link')
    else if (how === 'caption') copy(cap + ' ' + SH.url, 'Caption copied.', 'share_copy_caption')
    else if (how === 'image') {
      ev('share_save_image')
      try { card(SH.c, SH.ms, SH.day).toBlob(function (b) { if (!b) return msg('Could not make the image.'); var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'voltce-' + SH.c + 'of5.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href) }, 4000); msg('Image saved.') }, 'image/png') } catch (e) { msg('Could not make the image.') }
    }
  }
  function revoke() {
    rpc('share_revoke', { p_token: SH.token }).then(function () { closeSheet(); S.msg = 'Link turned off. Anyone opening it now sees a neutral invitation.'; drawResult() }).catch(function () { msg('Could not turn it off. Try again.') })
  }

  /* ---------------- mount ---------------- */
  function mount(el) {
    root = el; if (!root || !db()) return
    var p = new URLSearchParams(location.search), tok = p.get('s')
    var live = document.createElement('div'); live.id = 'fv-live'; live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); root.parentNode.insertBefore(live, root)
    rpc('flags_get').then(function (f) { S.flags = f || {}; if (S.flags.hero_five === false) { el.closest('section').style.display = 'none'; return null } return rpc('five_today') }).then(function (t) {
      if (!t) return
      S.day = t.day; S.resets = t.resets_at; ev('hero_view')
      var chain = Promise.resolve()
      if (tok) chain = rpc('share_get', { p_token: tok.slice(0, 80) }).then(function (d) { S.shared = d; ev('shared_visit'); try { history.replaceState(null, '', location.pathname) } catch (e) {} }, function () {})
      return chain.then(function () {
        var saved = ls(KEY)
        if (!(S.shared && S.shared.status === 'ok') && saved && saved.day === t.day) return saved.done ? loadDone(saved) : begin(true)
        drawIntro()
      })
    }).catch(function () { drawIntro() })
    // when someone signs in after finishing as a guest, attach that attempt so it can be shared
    window.addEventListener('vc-authed', function () { var saved = ls(KEY); if (saved && saved.done && saved.attempt) loadDone(saved) })
  }

  window.Five = { mount: mount, start: start, pick: pick, next: next, again: again, toggleReview: toggleReview, missed: missed, browse: browse, signup: signup, lead: lead, share: share, send: send, revoke: revoke, closeSheet: closeSheet, ev: ev }
})()
