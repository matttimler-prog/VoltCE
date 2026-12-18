/* VoltCE paid pages: Pro, Exam Bootcamp, team plans, sponsor inquiries, plus the admin switches.
   Access is checked on the server (my_access / pro_overview / bootcamp_get / org_overview); this file only draws it. */
(function () {
  'use strict'
  var L = {
    pro: 'https://buy.stripe.com/cNi9ASgENgz74vw0zA1440k',
    boot: 'https://buy.stripe.com/cNibJ04W52IhbXYgyy1440j',
    t1: 'https://buy.stripe.com/6oUbJ03S14Qp8LM4PQ1440l',
    t2: 'https://buy.stripe.com/00w00ibkt5Ut0fg5TU1440m',
    t3: 'https://buy.stripe.com/7sY28q74d1Ed2no5TU1440n',
    portal: 'https://billing.stripe.com/p/login/5kQ8wO9clbeN9PQ82214400'
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function rpc(n, a) { var c = db(); if (!c) return Promise.reject(new Error('Offline')); return (user() && window.VSess ? VSess() : Promise.resolve(true)).then(function () { return c.rpc(n, a || {}) }).then(function (r) { if (r.error) throw r.error; return r.data }) }
  function ev(n) { try { var c = db(); if (c) c.rpc('five_event', { p_name: n, p_ref: null }).then(function () {}, function () {}) } catch (e) {} }
  function buy(u) { var x = user(); return x ? u + '?client_reference_id=' + encodeURIComponent(x.id) + '&prefilled_email=' + encodeURIComponent(x.email || '') : u }
  function fdate(s) { try { return new Date(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) } catch (e) { return '' } }
  function pct(c, a) { return a ? Math.round(100 * c / a) + '%' : '\u2013' }
  function signin(back, label) {
    return '<button class="btn-primary" onclick="Paid.need(\'' + back + '\')">' + (label || 'Create a free account to continue') + '</button><p class="pd-note">Access is tied to your account so you can sign in on any device. An account needs an email, a password and a leaderboard name.</p>'
  }
  function need(back) { try { sessionStorage.setItem('vc_return', back) } catch (e) {} if (typeof quickSignup === 'function') quickSignup(); else showPage('auth') }
  function flagsOf() { return rpc('flags_get').catch(function () { return {} }) }
  function paused(what) { return '<div class="card pd-card"><h2>' + what + ' is paused for now</h2><p>Your free study tools, leaderboards and any access you already bought are not affected. Please check back soon.</p></div>' }
  var access = null, accessAt = 0
  function getAccess(force) { if (!force && access && Date.now() - accessAt < 4000) return Promise.resolve(access); return rpc('my_access').then(function (a) { access = a; accessAt = Date.now(); return a }).catch(function () { return { signed_in: false, pro: false, bootcamp: false, orgs: [] } }) }
  function afterPay(el, key, redraw) {
    var tries = 0; el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><h2>Payment received</h2><p>Unlocking your access. This usually takes under a minute.</p></div></div>'
    var t = setInterval(function () { tries++; getAccess(true).then(function (a) { var ok = key === 'org' ? a.orgs.length : a[key]; if (ok || tries > 14) { clearInterval(t); if (ok) window.__paid = false; if (!ok) { el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><h2>Still processing</h2><p>Your payment is going through. Refresh this page in a minute. If access does not appear, email matttimler@gmail.com with the email you paid with.</p></div></div>' } else redraw() } }) }, 3000)
  }
  function paid() { return !!window.__paid || /[?&]paid=1/.test(location.search) }

  /* ---------------- Pro ---------------- */
  var SECT_HINT = { 'Code and articles': 'Run the code-article drill and the index drill.', 'Calculations': 'Work calculation sets and the load calculator.', 'Grounding and bonding': 'Drill Article 250 and bonding rules.', 'Motors and transformers': 'Work Article 430 and 450 problems.', 'Theory': 'Work the theory sets and Ohm\u2019s law problems.', 'Safety and special locations': 'Drill Chapter 5 and 7 special locations and safety.' }
  function pro(el) {
    el.innerHTML = '<div class="pd-wrap"><p>Loading...</p></div>'; ev('pro_view')
    Promise.all([flagsOf(), getAccess(true)]).then(function (r) {
      var fl = r[0], a = r[1]
      if (a.pro) { if (paid()) { try { history.replaceState(null, '', location.pathname) } catch (e) {} } return proDash(el, a) }
      if (paid() && user()) return afterPay(el, 'pro', function () { pro(el) })
      if (fl.pro === false) { el.innerHTML = '<div class="pd-wrap">' + paused('Pro membership') + '</div>'; return }
      el.innerHTML = '<div class="pd-wrap"><div class="pd-hero"><h1>VoltCE Pro</h1><p class="pd-price"><b>$6.99</b> a month</p><p class="pd-lead">A study plan built from your own answers, so you spend your time on what you actually miss.</p></div>' +
        '<div class="card pd-card"><ul class="pd-list"><li><b>Weekly plan from your results.</b> Seven days of work aimed at your lowest areas, with the numbers that put them there.</li><li><b>Accuracy trends by week</b> so you can see whether it is working.</li><li><b>Missed-question review queue.</b> Every Daily Five question you missed, with the answer and reference, until you have seen it again.</li><li><b>Exam countdown</b> with your date.</li></ul>' +
        '<p><b>Everything free today stays free:</b> flashcards, drills, the daily five, timed practice, leaderboards, answers and explanations.</p>' +
        '<p class="pd-terms">Renews every month at $6.99 until you cancel. Cancel any time from billing settings; you keep Pro until the end of the month you paid for. Payments by Stripe. Not a guarantee of passing any exam. Don\u2019t have data yet? Play today\u2019s five first, then come back: the free diagnostic is built in.</p>' +
        (user() ? '<a class="btn-primary pd-buy" target="_blank" rel="noopener" href="' + buy(L.pro) + '">Start Pro for $6.99 a month</a>' : signin('/pro', 'Create a free account to start Pro')) + '</div></div>'
    })
  }
  function proDash(el, a) {
    var o, sm
    Promise.all([rpc('pro_overview'), window.SK ? SK.summary().catch(function () { return null }) : Promise.resolve(null)]).then(function (r) {
      o = r[0]; sm = r[1]
      var h = '<div class="pd-wrap"><div class="pd-hero"><h1>Your Pro plan</h1></div>'
      // countdown
      var left = o.exam_date ? Math.ceil((new Date(o.exam_date + 'T12:00:00') - new Date()) / 864e5) : null
      h += '<div class="card pd-card"><h2>Exam countdown</h2>' + (left != null ? '<p class="pd-big">' + (left >= 0 ? left + ' day' + (left === 1 ? '' : 's') + ' to go' : 'Your exam date has passed') + '</p>' : '<p>Set your exam date to start the countdown.</p>') +
        '<div class="pd-row"><label for="pd-exam" class="sr-only">Exam date</label><input type="date" id="pd-exam" class="form-input" value="' + esc(o.exam_date || '') + '"><button class="btn-sm" onclick="Paid.setExam()">Save date</button></div></div>'
      // plan
      var secs = sm && sm.sectors ? sm.sectors.filter(function (s) { return s.asked >= 5 }).sort(function (x, y) { return x.correct / x.asked - y.correct / y.asked }) : []
      h += '<div class="card pd-card"><h2>This week\u2019s plan</h2>'
      if (secs.length < 2) h += '<p>We need a bit more data to build this from your own results. Play today\u2019s five and answer at least five questions in two different areas, then this plan fills in.</p><button class="btn-sm" onclick="showPage(\'home\')">Play today\u2019s five</button>'
      else {
        var w1 = secs[0], w2 = secs[1], best = secs[secs.length - 1]
        var line = function (s) { return s.sector + ': ' + pct(s.correct, s.asked) + ' over ' + s.asked + ' answers' }
        h += '<p class="pd-why">Why this plan: your lowest area is <b>' + esc(line(w1)) + '</b>, then <b>' + esc(line(w2)) + '</b>. Your strongest is ' + esc(line(best)) + '.</p><ol class="pd-plan">' +
          '<li><b>Mon.</b> Drill ' + esc(w1.sector) + '. ' + esc(SECT_HINT[w1.sector] || '') + '</li><li><b>Tue.</b> Today\u2019s five, then review any miss in the queue below.</li><li><b>Wed.</b> Drill ' + esc(w2.sector) + '. ' + esc(SECT_HINT[w2.sector] || '') + '</li><li><b>Thu.</b> Train my weak spots (mixed drill).</li><li><b>Fri.</b> Timed practice quiz, then retry your misses.</li><li><b>Sat.</b> Drill ' + esc(w1.sector) + ' again and compare to Monday.</li><li><b>Sun.</b> Light day: flashcards in multiple-choice mode on ' + esc(w2.sector) + '.</li></ol>' +
          '<div class="pd-row"><button class="btn-sm" onclick="window._skillsTab=\'train\';showPage(\'skills\')">Open my weak-spot drill</button><button class="btn-sm" onclick="PQ.open()">Timed practice</button></div>'
      }
      h += '</div>'
      // trend
      h += '<div class="card pd-card"><h2>Accuracy by week</h2>'
      if (!o.weeks.length) h += '<p>No synced answers yet. Sign in on the device you study on and your weeks appear here.</p>'
      else h += '<div class="pd-bars" role="img" aria-label="Weekly accuracy">' + o.weeks.map(function (w) { var p = w.asked ? Math.round(100 * w.correct / w.asked) : 0; return '<div class="pd-bar"><i style="height:' + p + '%"></i><b>' + p + '%</b><span>' + esc(fdate(w.week).replace(/, \d{4}/, '')) + '</span><small>' + w.asked + ' answered</small></div>' }).join('') + '</div>'
      h += '</div>'
      // review queue
      h += '<div class="card pd-card"><h2>Missed-question review queue</h2>'
      if (!o.missed.length) h += '<p>' + (o.fives ? 'Nothing missed in your recent daily fives. Nice.' : 'Play a daily five and anything you miss shows up here.') + '</p>'
      else h += '<ol class="pd-rev">' + o.missed.map(function (m) { return '<li><p class="pd-rq">' + esc(m.q) + '</p><p class="pd-r">You answered: ' + esc(m.options[m.chosen]) + '</p><p class="pd-g">Answer: ' + esc(m.options[m.answer]) + '</p>' + (m.explanation ? '<p>' + esc(m.explanation) + '</p>' : '') + (m.ref ? '<p class="pd-note">' + esc(m.ref) + '</p>' : '') + '</li>' }).join('') + '</ol>'
      h += '</div>'
      // billing
      h += '<div class="card pd-card"><h2>Billing</h2><p>' + (a.pro_cancels ? 'Cancels at the end of the current period' + (a.pro_period_end ? ' (' + esc(fdate(a.pro_period_end)) + ')' : '') + '. You keep Pro until then.' : (a.pro_period_end ? 'Current period runs to ' + esc(fdate(a.pro_period_end)) + '. Renews monthly at $6.99 until canceled.' : 'Active.')) + '</p>' + (a.pro_status === 'past_due' ? '<p class="pd-warn">Your last payment did not go through. Update your card in billing settings to keep Pro.</p>' : '') +
        '<a class="btn-sm" target="_blank" rel="noopener" href="' + L.portal + '">Manage or cancel billing</a><p class="pd-note">Billing settings open on Stripe. Sign in with the email you paid with. Your free progress is never removed if you cancel.</p></div></div>'
      el.innerHTML = h
    }).catch(function (e) { el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><p>Could not load Pro right now. ' + esc(e && e.message || '') + '</p></div></div>' })
  }
  function setExam() { var v = document.getElementById('pd-exam').value || null; rpc('exam_date_set', { p_date: v }).then(function () { pro(document.getElementById('pro-root')) }) }

  /* ---------------- Bootcamp ---------------- */
  var BC = { st: null, sel: 1 }
  function go(key) {
    try {
      var m = { five: function () { showPage('home') }, skills: function () { showPage('skills') }, train: function () { window._skillsTab = 'train'; showPage('skills') }, fc: fcOpen, idx: idxOpen, code: codeOpen, calc: calcOpen, theory: theoryOpen, pq: function () { PQ.open() }, proc: function () { showPage('proc') }, n220: function () { showPage('n220') }, parts: function () { showPage('parts') } }
      if (m[key]) m[key]()
    } catch (e) {}
  }
  function bootcamp(el) {
    el.innerHTML = '<div class="pd-wrap"><p>Loading...</p></div>'; ev('bootcamp_view')
    Promise.all([flagsOf(), getAccess(true)]).then(function (r) {
      var fl = r[0], a = r[1]
      if (a.bootcamp) { if (paid()) { try { history.replaceState(null, '', location.pathname) } catch (e) {} } return bootDash(el) }
      if (paid() && user()) return afterPay(el, 'bootcamp', function () { bootcamp(el) })
      if (fl.bootcamp === false) { el.innerHTML = '<div class="pd-wrap">' + paused('The Exam Bootcamp') + '</div>'; return }
      var B = window.BOOTCAMP
      el.innerHTML = '<div class="pd-wrap"><div class="pd-hero"><h1>30-Day Exam Bootcamp</h1><p class="pd-price"><b>$29.99</b> once</p><p class="pd-lead">A day-by-day study path that uses the free tools already on VoltCE, in a sensible order, with a checklist for every day.</p></div>' +
        '<div class="card pd-card"><h2>The 30 days</h2><ul class="pd-list">' + B.phases.map(function (p) { return '<li><b>Days ' + p.from + (p.to > p.from ? ' to ' + p.to : '') + ': ' + esc(p.n) + '.</b> ' + esc(B.days[p.from - 1].t) + (p.to > p.from ? ' through ' + esc(B.days[p.to - 1].t) : '') + '.</li>' }).join('') + '</ul>' +
        '<p>You get daily checklists, progress that saves to your account, a resume-where-you-left-off button, optional reminders, a completion report, and you can replay the whole path after day 30.</p>' +
        '<p class="pd-terms">One payment of $29.99. No subscription, no recurring charge. This is a study plan, not a promise that you will pass or get licensed. Payment by Stripe.</p>' +
        (user() ? '<a class="btn-primary pd-buy" target="_blank" rel="noopener" href="' + buy(L.boot) + '">Get the Bootcamp for $29.99</a>' : signin('/bootcamp', 'Create a free account to buy the Bootcamp')) + '</div></div>'
    })
  }
  function bootDash(el) {
    rpc('bootcamp_get').then(function (s) { BC.st = s; BC.done = {}; s.done.forEach(function (d) { BC.done[d[0] + ':' + d[1]] = 1 }); drawBoot(el) }).catch(function (e) { el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><p>Could not load your Bootcamp. ' + esc(e && e.message || '') + '</p></div></div>' })
  }
  function dayDone(i) { var n = window.BOOTCAMP.days[i - 1].tasks.length; for (var t = 0; t < n; t++) if (!BC.done[i + ':' + t]) return false; return true }
  function drawBoot(el) {
    var B = window.BOOTCAMP, days = B.days, doneDays = 0; for (var i = 1; i <= 30; i++) if (dayDone(i)) doneDays++
    var cur = 1; for (i = 1; i <= 30; i++) { if (!dayDone(i)) { cur = i; break } if (i === 30) cur = 30 }
    if (!BC.sel || BC.picked !== true) BC.sel = cur
    var d = days[BC.sel - 1], h = '<div class="pd-wrap"><div class="pd-hero"><h1>Your 30-day Bootcamp</h1><p class="pd-lead">' + doneDays + ' of 30 days complete.</p><div class="pd-prog" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="' + doneDays + '"><i style="width:' + Math.round(doneDays / 30 * 100) + '%"></i></div></div>'
    if (doneDays === 30) h += '<div class="card pd-card pd-win"><h2>Completion report</h2><p>You finished all 30 days. Started ' + esc(fdate(BC.st.started_at)) + '. ' + Object.keys(BC.done).length + ' tasks completed across the five phases: ' + B.phases.map(function (p) { return esc(p.n) }).join(', ') + '.</p><p class="pd-note">Finishing the path is not a guarantee about any exam. Check My skills for your current numbers.</p><div class="pd-row"><button class="btn-sm" onclick="showPage(\'skills\')">See my skills</button><button class="btn-sm" onclick="Paid.restart()">Replay the 30 days</button></div></div>'
    h += '<div class="card pd-card"><div class="pd-row"><button class="btn-sm" onclick="Paid.pick(' + cur + ')">Resume at day ' + cur + '</button></div><div class="pd-days" role="group" aria-label="Days">'
    for (i = 1; i <= 30; i++) h += '<button class="pd-day' + (dayDone(i) ? ' done' : '') + (i === BC.sel ? ' sel' : '') + (i === cur ? ' cur' : '') + '" onclick="Paid.pick(' + i + ')" aria-label="Day ' + i + (dayDone(i) ? ', complete' : '') + '" aria-pressed="' + (i === BC.sel) + '">' + i + '</button>'
    h += '</div><p class="pd-note">' + B.phases.map(function (p) { return 'Days ' + p.from + (p.to > p.from ? '-' + p.to : '') + ': ' + esc(p.n) }).join(' \u00b7 ') + '</p></div>'
    h += '<div class="card pd-card"><h2>Day ' + BC.sel + ': ' + esc(d.t) + '</h2><p class="pd-note">' + esc(d.p) + '</p><ul class="pd-tasks">'
    d.tasks.forEach(function (t, k) { var on = !!BC.done[BC.sel + ':' + k]; h += '<li><label><input type="checkbox"' + (on ? ' checked' : '') + ' onchange="Paid.tick(' + BC.sel + ',' + k + ',this.checked)"> <span>' + esc(t[0]) + '</span></label>' + (t[1] ? '<button class="btn-sm" onclick="Paid.go(\'' + t[1] + '\')">Open</button>' : '') + '</li>' })
    h += '</ul></div><div class="card pd-card"><label class="pd-opt"><input type="checkbox"' + (BC.st.reminders ? ' checked' : '') + ' onchange="Paid.reminders(this.checked)"> Email me a daily reminder</label><p class="pd-note">Reminder emails are not turned on yet. If you opt in, you will be first on the list when they start, and you can switch it off here any time.</p></div></div>'
    el.innerHTML = h
  }
  function pick(i) { BC.sel = i; BC.picked = true; drawBoot(document.getElementById('bootcamp-root')) }
  function tick(day, task, on) { if (on) BC.done[day + ':' + task] = 1; else delete BC.done[day + ':' + task]; drawBoot(document.getElementById('bootcamp-root')); rpc('bootcamp_set', { p_day: day, p_task: task, p_done: on }).catch(function () { alert('Could not save that. Check your connection.') }) }
  function reminders(on) { BC.st.reminders = on; rpc('bootcamp_reminders', { p_on: on }) }
  function restart() { if (!confirm('Start the 30 days over? Your finished run stays on record.')) return; rpc('bootcamp_restart').then(function () { BC.picked = false; bootDash(document.getElementById('bootcamp-root')) }) }

  /* ---------------- Teams ---------------- */
  var TM = { org: null, ov: null }
  var TIERS = [{ k: 't1', seats: 10, price: 99 }, { k: 't2', seats: 30, price: 199 }, { k: 't3', seats: 60, price: 299 }]
  function teams(el) {
    el.innerHTML = '<div class="pd-wrap"><p>Loading...</p></div>'; ev('teams_view')
    var code = null; try { code = sessionStorage.getItem('vc_join') } catch (e) {}
    var q = new URLSearchParams(location.search).get('join'); if (q) { code = q; try { sessionStorage.setItem('vc_join', q) } catch (e) {} }
    Promise.all([flagsOf(), getAccess(true)]).then(function (r) {
      var fl = r[0], a = r[1]
      if (code) return joinCard(el, code)
      if ((a.orgs || []).length) { if (paid()) { try { history.replaceState(null, '', location.pathname) } catch (e) {} } if (!TM.org || !a.orgs.some(function (o) { return o.id === TM.org })) TM.org = a.orgs[0].id; return teamDash(el, a) }
      if (paid() && user()) return afterPay(el, 'org', function () { teams(el) })
      if (fl.teams === false) { el.innerHTML = '<div class="pd-wrap">' + paused('Team plans') + '</div>'; return }
      var h = '<div class="pd-wrap"><div class="pd-hero"><h1>VoltCE for contractors and crews</h1><p class="pd-lead">Give your apprentices and journeymen a place to study, assign work with a due date, and see who is getting it done.</p></div><div class="pd-tiers">'
      TIERS.forEach(function (t) { h += '<div class="card pd-card pd-tier"><h2>Up to ' + t.seats + ' people</h2><p class="pd-price"><b>$' + t.price + '</b> a month</p><p class="pd-note">' + t.seats + ' active seats. Pilot pricing and limits may change; your plan will not change without notice.</p>' + (user() ? '<a class="btn-primary" target="_blank" rel="noopener" href="' + buy(L[t.k]) + '">Start this plan</a>' : signin('/teams', 'Create a free account to start')) + '</div>' })
      h += '</div><div class="card pd-card"><h2>What you get</h2><ul class="pd-list"><li>An owner, supervisors and learners, each with only the access they need</li><li>Assign a topic or a quiz target with a due date</li><li>See completion, accuracy and activity for your own people, and export it as a CSV</li><li>Team standings that only your group can see</li></ul>' +
        '<h2>What is shared and what is not</h2><p>Supervisors see a learner\u2019s email, how many questions they answered and their accuracy while they are in the group, and whether they finished daily fives. They do not see a learner\u2019s other practice detail, tutoring notes or share links. Anyone can leave a group at any time and keep their free study access.</p>' +
        '<p>Seat limits are enforced: invitations stop at your limit and your bill never changes silently. Need more than 60 seats? <a href="mailto:matttimler@gmail.com?subject=VoltCE%20team%20plan%20over%2060%20seats">Email us</a>.</p><p class="pd-terms">Billed monthly by Stripe until canceled. Cancel from billing settings; the group stays active to the end of the paid month.</p></div></div>'
      el.innerHTML = h
    })
  }
  function joinCard(el, code) {
    rpc('org_invite_info', { p_code: code }).then(function (i) {
      if (!i.valid) { try { sessionStorage.removeItem('vc_join') } catch (e) {} el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><h2>This invite is no longer valid</h2><p>It may have been used, turned off or expired. Ask your group owner for a new one. Your free study tools work as normal.</p></div></div>'; return }
      el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><h2>Join ' + esc(i.org) + '</h2><p>You are invited as a <b>' + esc(i.role) + '</b>.</p><p><b>What the group\u2019s owner and supervisors will see:</b> your email, how many questions you answer and your accuracy while you are in the group, and whether you finish daily fives.</p><p><b>What they will not see:</b> which topics you practice, your coaching notes, your share links or your payment details. You can leave at any time and your free study access stays.</p>' +
        (user() ? '<button class="btn-primary" onclick="Paid.join(\'' + esc(code) + '\')">Join this group</button>' : signin('/teams', 'Create a free account to join')) + '</div></div>'
    })
  }
  function join(code) { rpc('org_join', { p_code: code }).then(function () { try { sessionStorage.removeItem('vc_join') } catch (e) {} teams(document.getElementById('teams-root')) }).catch(function (e) { alert(e.message || 'Could not join') }) }
  function teamDash(el, a) {
    rpc('org_overview', { p_org: TM.org }).then(function (ov) {
      TM.ov = ov; var o = ov.org, mgr = ov.role !== 'learner', own = ov.role === 'owner'
      var h = '<div class="pd-wrap"><div class="pd-hero"><h1>' + esc(o.name) + '</h1><p class="pd-lead">You are the ' + esc(ov.role) + '. ' + o.used + ' of ' + o.seats + ' seats in use' + (o.period_end ? '. ' + (o.cancels ? 'Ends ' : 'Renews ') + esc(fdate(o.period_end)) : '') + '.</p><div class="pd-prog"><i style="width:' + Math.round(o.used / o.seats * 100) + '%"></i></div>'
      if (a.orgs.length > 1) h += '<label class="pd-note" for="tm-sel">Group:</label> <select id="tm-sel" class="form-select" style="width:auto" onchange="Paid.org(this.value)">' + a.orgs.map(function (x) { return '<option value="' + x.id + '"' + (x.id === TM.org ? ' selected' : '') + '>' + esc(x.name) + '</option>' }).join('') + '</select>'
      h += '</div>'
      if (own) h += '<div class="card pd-card"><h2>Group name</h2><div class="pd-row"><input id="tm-name" class="form-input" maxlength="80" value="' + esc(o.name) + '"><button class="btn-sm" onclick="Paid.rename()">Save</button><a class="btn-sm" target="_blank" rel="noopener" href="' + L.portal + '">Manage billing</a></div></div>'
      // standings
      var learners = ov.members.slice().sort(function (x, y) { return y.correct - x.correct })
      h += '<div class="card pd-card"><h2>' + (mgr ? 'People and standings' : 'Your numbers') + '</h2><div class="table-wrap"><table class="pd-t"><thead><tr><th>#</th><th>Person</th><th>Role</th><th class="n">Answered</th><th class="n">Accuracy</th><th class="n">Daily fives</th><th>Last active</th>' + (mgr ? '<th></th>' : '') + '</tr></thead><tbody>' +
        learners.map(function (m, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(m.email || 'Member') + '</td><td>' + esc(m.role) + '</td><td class="n">' + m.asked + '</td><td class="n">' + pct(m.correct, m.asked) + '</td><td class="n">' + m.fives + '</td><td>' + (m.last_day ? esc(fdate(m.last_day + 'T12:00:00')) : '\u2013') + '</td>' + (mgr ? '<td>' + (m.role === 'owner' ? '' : '<button class="btn-sm" onclick="Paid.remove(\'' + m.user_id + '\')">Remove</button>') + '</td>' : '') + '</tr>' }).join('') + '</tbody></table></div>' +
        '<div class="pd-row">' + (mgr ? '<button class="btn-sm" onclick="Paid.csv()">Export CSV</button>' : '<button class="btn-sm" onclick="Paid.leave()">Leave this group</button>') + '</div><p class="pd-note">Counts start from the day each person joined.</p></div>'
      // assignments
      h += '<div class="card pd-card"><h2>Assignments</h2>'
      if (!ov.assignments.length) h += '<p>No assignments yet.' + (mgr ? ' Add one below.' : '') + '</p>'
      ov.assignments.forEach(function (x) {
        h += '<div class="pd-asg"><div class="pd-row"><b>' + esc(x.title) + '</b>' + (x.topic ? '<span class="pd-chip">' + esc(x.topic) + '</span>' : '') + '<span class="pd-note">Goal: ' + x.target + ' questions' + (x.due ? ' by ' + esc(fdate(x.due + 'T12:00:00')) : '') + '</span>' + (mgr ? '<button class="btn-sm" onclick="Paid.delAsg(\'' + x.id + '\')">Delete</button>' : '') + '</div><ul class="pd-prog-list">' +
          x.progress.map(function (p) { var done = p.asked >= x.target; return '<li class="' + (done ? 'ok' : '') + '">' + esc(p.email || 'Member') + ': ' + p.asked + '/' + x.target + ' answered, ' + pct(p.correct, p.asked) + ' correct' + (done ? ' \u2713' : '') + '</li>' }).join('') + '</ul></div>'
      })
      if (mgr) h += '<h3>New assignment</h3><div class="pd-form"><input id="as-t" class="form-input" maxlength="100" placeholder="Title, for example Weekly grounding quiz"><select id="as-s" class="form-select"><option value="">Any topic</option>' + ((window.SK && SK.SECTORS) || []).map(function (s) { return '<option>' + esc(s) + '</option>' }).join('') + '</select><input id="as-n" type="number" min="1" max="500" value="25" class="form-input" aria-label="Questions to answer"><input id="as-d" type="date" class="form-input" aria-label="Due date"><button class="btn-primary" onclick="Paid.addAsg()">Assign</button></div><p class="pd-note">Progress counts questions each learner answers on VoltCE between the assignment date and the due date. Topic is a suggestion for what to study.</p>'
      h += '</div>'
      if (mgr) {
        h += '<div class="card pd-card"><h2>Invite people</h2><div class="pd-row"><select id="iv-r" class="form-select" style="width:auto"><option value="learner">Learner</option>' + (own ? '<option value="supervisor">Supervisor</option>' : '') + '</select><input id="iv-e" class="form-input" type="email" placeholder="Their email (optional, for your records)"><button class="btn-primary" onclick="Paid.invite()">Create invite link</button></div><div id="iv-out"></div>'
        if (ov.invites.length) h += '<h3>Open invites</h3><ul class="pd-prog-list">' + ov.invites.map(function (i) { return '<li>' + esc(i.role) + (i.email ? ' for ' + esc(i.email) : '') + ' <button class="btn-sm" onclick="Paid.copyInv(\'' + i.code + '\')">Copy link</button> <button class="btn-sm" onclick="Paid.revInv(\'' + i.code + '\')">Turn off</button></li>' }).join('') + '</ul>'
        h += '<p class="pd-note">Each invite holds a seat until it is used, turned off or expires in 14 days.</p></div>'
      }
      h += '</div>'
      el.innerHTML = h
    }).catch(function (e) { el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><p>Could not load the group. ' + esc(e && e.message || '') + '</p></div></div>' })
  }
  function again() { teams(document.getElementById('teams-root')) }
  function oops(e) { alert((e && e.message) || 'Something went wrong') }
  function invUrl(c) { return 'https://voltceu.com/teams?join=' + c }
  function invite() {
    rpc('org_invite', { p_org: TM.org, p_role: document.getElementById('iv-r').value, p_email: document.getElementById('iv-e').value || null }).then(function (r) {
      var out = document.getElementById('iv-out'); out.innerHTML = '<p>Send this link to your person: <input class="form-input" readonly onclick="this.select()" value="' + invUrl(r.code) + '"></p>'
    }).catch(oops)
  }
  function copyInv(c) { try { navigator.clipboard.writeText(invUrl(c)).then(function () { alert('Link copied') }, function () { prompt('Copy this link:', invUrl(c)) }) } catch (e) { prompt('Copy this link:', invUrl(c)) } }
  function csv() {
    var ov = TM.ov, rows = [['Email', 'Role', 'Joined', 'Answered', 'Correct', 'Accuracy', 'Daily fives', 'Last active']]
    ov.members.forEach(function (m) { rows.push([m.email, m.role, (m.joined_at || '').slice(0, 10), m.asked, m.correct, m.asked ? Math.round(100 * m.correct / m.asked) + '%' : '', m.fives, m.last_day || '']) })
    rows.push([]); rows.push(['Assignment', 'Person', 'Goal', 'Due', 'Answered', 'Correct'])
    ov.assignments.forEach(function (a) { a.progress.forEach(function (p) { rows.push([a.title, p.email, a.target, a.due || '', p.asked, p.correct]) }) })
    var text = rows.map(function (r) { return r.map(function (c) { var s = String(c == null ? '' : c); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"' }).join(',') }).join('\r\n')
    var b = new Blob([text], { type: 'text/csv' }), l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'voltce-team.csv'; document.body.appendChild(l); l.click(); l.remove()
  }

  /* ---------------- Sponsor ---------------- */
  function sponsor(el) {
    ev('sponsor_view')
    flagsOf().then(function (fl) {
      if (fl.sponsor === false) { el.innerHTML = '<div class="pd-wrap">' + paused('Sponsor inquiries') + '</div>'; return }
      el.innerHTML = '<div class="pd-wrap"><div class="pd-hero"><h1>Sponsor the daily challenge</h1><p class="pd-lead">Put your supply house or shop in front of electricians who are studying every day, clearly labeled as a sponsor.</p></div><div class="card pd-card"><p class="pd-price"><b>$500</b> a month (trial pricing)</p><ul class="pd-list"><li>One clearly labeled sponsored placement beside the daily challenge for the agreed month</li><li>We approve the wording and image with you before anything goes live</li><li>A simple report of aggregate views and clicks. No names, no emails, no learner data.</li></ul><p><b>What sponsors do not get:</b> any say over questions, answers, rankings or leaderboards, or any information about individual learners. Free study stays free and ad-free for everyone else.</p>' +
        '<h2>Send an inquiry</h2><form class="pd-form" onsubmit="return Paid.sendSponsor(event)"><input id="sp-n" class="form-input" placeholder="Your name" required><input id="sp-c" class="form-input" placeholder="Company" required><input id="sp-e" class="form-input" type="email" placeholder="Email" required><textarea id="sp-m" class="form-input" rows="4" maxlength="1500" placeholder="What would you like to promote?"></textarea><button class="btn-primary" type="submit">Send inquiry</button></form><div id="sp-out" role="status"></div><p class="pd-note">After we approve your creative, we email you a secure Stripe checkout link. Nothing is charged until then.</p></div></div>'
    })
  }
  function sendSponsor(e) {
    e.preventDefault()
    rpc('sponsor_inquire', { p_name: document.getElementById('sp-n').value, p_company: document.getElementById('sp-c').value, p_email: document.getElementById('sp-e').value, p_message: document.getElementById('sp-m').value }).then(function () { document.getElementById('sp-out').innerHTML = '<p class="pd-ok">Thanks. We got your inquiry and will reply by email.</p>' }).catch(function (x) { document.getElementById('sp-out').innerHTML = '<p class="pd-warn">' + esc(x && x.message || 'Could not send.') + '</p>' })
    return false
  }

  /* ---------------- Admin: stage switches, email list, sponsor inquiries ---------------- */
  function admin(el) {
    el.innerHTML = 'Loading...'
    Promise.all([db().from('site_flags').select('*'), db().from('email_leads').select('*').order('created_at', { ascending: false }).limit(2000), db().from('sponsor_inquiries').select('*').order('created_at', { ascending: false }).limit(100), rpc('flags_get')]).then(function (r) {
      var fl = rpc, flags = r[3], leads = r[1].data || [], sp = r[2].data || []
      var names = { hero_five: 'Stage 1: 5-for-5 homepage and guest play', share_links: 'Stage 1: share links', pro: 'Stage 2: Pro membership', bootcamp: 'Stage 2: Exam Bootcamp', teams: 'Stage 3: team plans', sponsor: 'Stage 4: sponsor inquiries' }
      var h = '<h3>Stage switches</h3><p class="pd-note">Turning a stage off hides it for new visitors. People who already bought keep access.</p><ul class="pd-prog-list">' + Object.keys(names).map(function (k) { var on = flags[k] !== false; return '<li><b>' + names[k] + '</b>: ' + (on ? 'ON' : 'OFF') + ' <button class="btn-sm" onclick="Paid.flag(\'' + k + '\',' + (!on) + ')">' + (on ? 'Turn off' : 'Turn on') + '</button></li>' }).join('') + '</ul>'
      h += '<h3>Email list (' + leads.length + ')</h3><p class="pd-note">People who asked for tomorrow\u2019s five. Account emails stay in Students.</p><button class="btn-sm" onclick="Paid.leadsCsv()">Download CSV</button>'
      Paid._leads = leads
      h += '<div class="table-wrap"><table><thead><tr><th>When</th><th>Email</th><th>Source</th></tr></thead><tbody>' + leads.slice(0, 50).map(function (l) { return '<tr><td>' + esc(fdate(l.created_at)) + '</td><td>' + esc(l.email) + '</td><td>' + esc(l.source || '') + '</td></tr>' }).join('') + '</tbody></table></div>'
      h += '<h3>Sponsor inquiries (' + sp.length + ')</h3>' + (sp.length ? '<div class="table-wrap"><table><thead><tr><th>When</th><th>Who</th><th>Message</th></tr></thead><tbody>' + sp.map(function (s) { return '<tr><td>' + esc(fdate(s.created_at)) + '</td><td>' + esc(s.name) + ', ' + esc(s.company) + '<br><a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></td><td>' + esc(s.message || '') + '</td></tr>' }).join('') + '</tbody></table></div>' : '<p>None yet.</p>')
      el.innerHTML = h
    }).catch(function (e) { el.textContent = 'Could not load: ' + (e && e.message) })
  }
  function flag(k, on) { rpc('flag_set', { p_key: k, p_enabled: on }).then(function () { admin(document.getElementById('biz-admin-body')) }).catch(oops) }
  function leadsCsv() { var t = 'email,source,date\r\n' + (Paid._leads || []).map(function (l) { return [l.email, l.source || '', (l.created_at || '').slice(0, 10)].map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"' }).join(',') }).join('\r\n'); var b = new Blob([t], { type: 'text/csv' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'voltce-email-list.csv'; document.body.appendChild(a); a.click(); a.remove() }

  window.Paid = {
    pro: pro, bootcamp: bootcamp, teams: teams, sponsor: sponsor, admin: admin, need: need, setExam: setExam, go: go, pick: pick, tick: tick, reminders: reminders, restart: restart,
    join: join, org: function (id) { TM.org = id; again() }, rename: function () { rpc('org_rename', { p_org: TM.org, p_name: document.getElementById('tm-name').value }).then(again).catch(oops) },
    remove: function (u) { if (confirm('Remove this person from the group? They keep their free study access.')) rpc('org_remove', { p_org: TM.org, p_user: u }).then(again).catch(oops) },
    leave: function () { if (confirm('Leave this group? You keep your free study access.')) rpc('org_remove', { p_org: TM.org, p_user: user().id }).then(function () { TM.org = null; again() }).catch(oops) },
    addAsg: function () { rpc('org_assign_create', { p_org: TM.org, p_title: document.getElementById('as-t').value, p_topic: document.getElementById('as-s').value || null, p_target: +document.getElementById('as-n').value || 10, p_due: document.getElementById('as-d').value || null }).then(again).catch(oops) },
    delAsg: function (id) { if (confirm('Delete this assignment?')) rpc('org_assign_delete', { p_org: TM.org, p_id: id }).then(again).catch(oops) },
    invite: invite, copyInv: copyInv, revInv: function (c) { rpc('org_revoke_invite', { p_org: TM.org, p_code: c }).then(again).catch(oops) }, csv: csv,
    sendSponsor: sendSponsor, flag: flag, leadsCsv: leadsCsv
  }
})()
