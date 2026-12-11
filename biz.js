/* VoltCE Business Builder: how to start and grow an electrical contracting business.
   Free startup steps live in this file. Paid deep dives are stored in the database and only sent to people who bought them.
   Written from Matthew Timler's own startup story. Lines marked "General info" were added by the VoltCE team and are not legal or tax advice. */
(function () {
  'use strict'
  var KEY = 'vc_biz_v1'
  var root, S = { tab: 'start', mods: null, owned: {}, bodies: {}, open: null, msg: '' }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) { return {} } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch (e) {} }
  var D = load(); D.done = D.done || {}

  var GEN = function (t) { return '<p class="bz-gen"><b>General info:</b> ' + t + '</p>' }
  var TIP = function (t) { return '<div class="bz-tip"><b>From Matthew:</b> ' + t + '</div>' }

  /* ---------- the free startup path, in Matthew's order ---------- */
  var STEPS = [
    { id: 'self', t: 'Know yourself before you open the doors',
      b: '<p>It all starts with confidence. You need enough of it to go out, market yourself and win work. The way to build it is to do some side work first.</p>' +
        '<p>Side work teaches you the parts nobody shows you in the field: how to talk to customers, how to feel comfortable billing them, and what your own flow and process look like. You will find your strong points and your weak points fast.</p>' +
        '<p>Once you know your weak spots, cover them. Buy software for them or build spreadsheets that keep you on track.</p>' +
        TIP('First and foremost, you need to know yourself. Understand how you operate, where you are weak, and what you need to buy or build to stay on track.') +
        GEN('Doing electrical work for pay usually requires the right license and permits where you work, even on small side jobs, and you should carry insurance from the very first job (see the insurance step). Check your state and local rules before you take paid work.'),
      c: ['Do a few small jobs and write down what felt easy and what felt hard', 'List your weak spots (quoting, billing, scheduling, paperwork)', 'Pick a tool or spreadsheet for each weak spot'] },
    { id: 'cpa', t: 'Talk to a CPA before you file anything',
      b: '<p>Do this before you form your business. The CPA conversation tells you how to organize. If you file first, you may organize the wrong way and pay for it in taxes.</p>' +
        '<p>Find a CPA by word of mouth: someone people trust, who is not overly expensive, and who will actually sit down with you. You want the conversation that covers what is black and white, what the gray areas are, how you can operate, the best ways to earn income, how each one is taxed, and the best way to structure things.</p>' +
        TIP('I got a CPA right away, before I even had an LLC. I was already making money and I had to know how the tax code worked.'),
      c: ['Ask other contractors and family who they use', 'Book a sit-down and bring your questions on structure and taxes', 'Ask how the CPA wants you to organize before you file'] },
    { id: 'ein', t: 'Get your EIN',
      b: '<p>Next comes your EIN, the federal tax ID number for your business. You need it before you organize your business with the state, and you will use it for banking, payroll and taxes.</p>' +
        GEN('An EIN is issued free by the IRS. Apply on the IRS website (irs.gov) and be wary of sites that charge a fee for it.'),
      c: ['Apply for your EIN', 'Save the confirmation letter somewhere safe'] },
    { id: 'org', t: 'Pick your state and file your articles of organization',
      b: '<p>With your EIN in hand, pick the state you will organize in. That choice drives part of your tax picture, which is why the CPA comes first.</p>' +
        '<p>You will file articles of organization with the state. In Wisconsin you need that filing to get your electrical contractor license.</p>' +
        TIP('I always pick an LLC. I want the business completely detached from me.') +
        GEN('Most contractors organize in the state where they work. Keep a separate business bank account from day one so business and personal money never mix, which also helps keep the liability separation an LLC gives you.'),
      c: ['Confirm with your CPA which state and structure to use', 'File your articles of organization', 'Open a business bank account'] },
    { id: 'struct', t: 'LLC first, S corp once the money flows',
      b: '<p>Matthew starts with an LLC so the business is separate from him. After it starts generating income, he switches it over to an S corp to save on self-employment tax, and past a certain point the S corp lets you pay yourself in ways that cut a decent amount of tax.</p>' +
        '<p>When to switch and how to pay yourself is where people make expensive mistakes. The full walkthrough is in the paid deep dive <b>Switching to an S corp and paying yourself</b>.</p>' +
        GEN('An S corp is a tax election, not a different kind of company. Your CPA decides when it pays off for you.'),
      c: ['Start as the structure your CPA recommends', 'Put a reminder to review the S corp question with your CPA once income is steady'] },
    { id: 'lic', t: 'Get your contractor license',
      b: '<p>Licensing varies a lot by state. In Wisconsin, you need a master electrician license, or at least one master electrician employed by you, to get your electrical contractor license. Matthew only had to take the master electrical exam for his.</p>' +
        '<p>Other states make you take their own contractor exam, and some add a <b>business law exam</b> and a <b>tax exam</b>. Matthew is licensed in 17 states, so he has been through a lot of these.</p>' +
        '<p>VoltCE already has every state\'s licensing links and free exam prep, including business law and contractor questions where a state tests them.</p>' +
        '<p><button class="bz-btn" data-go="states">Find your state\'s requirements and exam prep</button></p>',
      c: ['Look up your state\'s contractor license requirements', 'Practice for any business law or tax exam your state requires', 'Apply for your contractor license'] },
    { id: 'ins', t: 'Carry insurance from day one',
      b: '<p>Have insurance from the very beginning, even on side work. Matthew used an online business insurance platform and shopped for the cheapest policy that still had every coverage he knew he would need. Search for online business insurance and compare quotes.</p>' +
        '<ul><li><b>General liability</b> to start.</li><li><b>An umbrella policy</b>, because most contracts require one.</li><li><b>An insurance agent you know by name</b> once you hire employees, so someone keeps your policies current as the business changes.</li></ul>' +
        '<p>There is real money to save in how you insure your truck and in what your agent watches for you. That is the paid deep dive <b>Insurance the smart way</b>.</p>' +
        GEN('Most states require workers\' compensation once you have employees. The rules differ by state, so confirm yours.'),
      c: ['Get general liability quotes online', 'Add an umbrella policy', 'Find an agent before you hire'] },
    { id: 'bond', t: 'Bonding: do not buy it just for the badge',
      b: '<p>Bonding generally is not required. A lot of people buy it just to say they are bonded. Whether you truly need it depends on your state. If you are insured, that covers you for the most part. A bond protects the consumer, and when you are starting out it is an added expense nobody really cares about.</p>' +
        TIP('I never advertised that I was bonded unless a general contractor required it on a large project.') +
        GEN('Some states require a license bond, and public or large commercial jobs often require bid, payment and performance bonds. Check your state and your contract.'),
      c: ['Check whether your state requires a license bond', 'Only buy job bonds when a contract calls for them'] },
    { id: 'cust', t: 'Land your first customers',
      b: '<p>Start with every free option first.</p>' +
        '<ul><li><b>Word of mouth is the best thing.</b> Start with your family and work out from there. Tell people you are doing this.</li><li><b>Church and your community.</b> Ask to post it up at church and talk to people there.</li><li><b>Be vocal.</b> Post about it on Facebook.</li><li><b>Craigslist and Home Depot</b> are where Matthew\'s first customers came from.</li></ul>' +
        '<p><b>You need a website.</b> It is probably the number one thing. You need credibility, and you have to build a website to have it.</p>' +
        '<p>Once the site is up, there is a way to read your numbers and tune any ad spend so you stop paying for clicks that do not pay back. That is the paid deep dive <b>Marketing by the numbers</b>.</p>',
      c: ['Tell family, friends and church you are open for work', 'Post on Facebook', 'Build a simple website with your services, area and phone number'] },
    { id: 'phone', t: 'Answer every call the same way',
      b: '<p>Use one consistent script for answering the phone and for texting, every time, and always with a smile no matter what kind of day you are having.</p>' +
        TIP('"Thanks for calling (company name), this is Matthew Timler, how can I help you today?"') +
        '<p>Respond within one to two hours and never miss a call. If you cannot, pay for an answering service or a receptionist. The fastest responder gets the most jobs, and once a customer is booked they stop shopping.</p>' +
        '<p>Turning that call into a booked, paid visit is the paid deep dive <b>From phone call to booked job</b>.</p>',
      c: ['Write your greeting and use it every time', 'Set up voicemail and a text reply for when you are on a job', 'Decide who covers your phone when you cannot'] },
    { id: 'paid', t: 'Getting paid: the basics',
      b: '<ul><li><b>Small service calls:</b> collect payment as soon as the job is done. State your rates up front and say that payment is expected at completion.</li>' +
        '<li><b>Take every form of payment:</b> cash, check, card, Venmo, PayPal, Cash App. Give the customer no excuse.</li>' +
        '<li><b>Projects with a signed contract:</b> about 50 percent up front is a good rule of thumb for a smaller contractor. You are not a bank.</li>' +
        '<li><b>Invoice fast.</b> A cheap phone invoicing app (a few dollars a month), Excel or a Google Doc all work. Make invoicing as quick and automatic as you can.</li></ul>' +
        '<p>How to set your rate, price flat-rate, size deposits, handle change orders and collect from people who do not pay are the paid deep dives below.</p>',
      c: ['Pick an invoicing app or template', 'Set up card and app payments', 'Write your deposit rule into your contract'] }
  ]

  /* ---------- free tool: break-even rate ---------- */
  function rateTool() {
    return '<div class="bz-card"><h3>Quick break-even rate</h3><p class="bz-muted">Add up what it costs to run the business each month (truck, insurance, gas, maintenance, phone, software, the part of your home you use, and the take-home pay you need to live on). Then enter the hours you can actually bill.</p>' +
      '<div class="bz-row"><label>Monthly costs, including your pay ($)<input type="number" id="bz-exp" min="0" step="100" value="10000"></label><label>Billable hours per month<input type="number" id="bz-hrs" min="1" step="1" value="120"></label><label>Profit margin (%)<input type="number" id="bz-mar" min="0" max="80" step="1" value="30"></label></div>' +
      '<div class="bz-out" id="bz-rate"></div><p class="bz-muted">This is the simple version. How to count every cost, how many of your hours are really billable, and margin versus markup are in the paid deep dive <b>Set your hourly rate</b>.</p></div>'
  }
  function calcRate() {
    var e = +root.querySelector('#bz-exp').value || 0, h = +root.querySelector('#bz-hrs').value || 0, m = Math.min(+root.querySelector('#bz-mar').value || 0, 80) / 100
    var be = h ? e / h : 0, r = m < 1 ? be / (1 - m) : be
    root.querySelector('#bz-rate').innerHTML = h ? 'Break-even: <b>$' + be.toFixed(2) + '/hr</b> &nbsp; With a ' + Math.round(m * 100) + '% margin: <b>$' + r.toFixed(2) + '/hr</b>' : 'Enter your billable hours.'
  }

  /* ---------- data ---------- */
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function isAdmin() { var u = user(); return !!(u && u.email && typeof ADMIN_EMAIL !== 'undefined' && u.email.toLowerCase() === ADMIN_EMAIL) }
  function fetchMods() {
    return db().from('biz_modules').select('slug,title,kind,sort,summary,teaser,price_cents,stripe_url,status').order('sort').then(function (r) {
      if (r.error) throw r.error
      S.mods = r.data || []
    })
  }
  function fetchOwned() {
    S.owned = {}
    var u = user(); if (!u) return Promise.resolve()
    return db().from('biz_purchases').select('slug').eq('user_id', u.id).then(function (r) {
      (r.data || []).forEach(function (p) { S.owned[p.slug] = 1 })
    })
  }
  function owns(slug) { return isAdmin() || S.owned.all || S.owned[slug] }
  function fetchBody(slug) {
    if (S.bodies[slug]) return Promise.resolve(S.bodies[slug])
    return db().from('biz_module_bodies').select('body_html').eq('slug', slug).maybeSingle().then(function (r) {
      if (r.error || !r.data) return null
      S.bodies[slug] = r.data.body_html; return r.data.body_html
    })
  }

  /* ---------- views ---------- */
  var TABS = [['start', 'Start your business'], ['deep', 'Deep dives'], ['tools', 'Rate calculator']]
  function shell() {
    var done = STEPS.filter(function (s) { return D.done[s.id] }).length
    root.innerHTML = '<div class="bz-wrap"><div class="bz-hero">' +
      '<div class="bz-prog"><div class="bz-bar"><i style="width:' + Math.round(done / STEPS.length * 100) + '%"></i></div><span>' + done + ' of ' + STEPS.length + ' startup steps done</span></div></div>' +
      (S.msg ? '<div class="bz-note">' + S.msg + '</div>' : '') +
      '<div class="bz-tabs" role="tablist">' + TABS.map(function (t) { return '<button role="tab" class="bz-tab' + (S.tab === t[0] ? ' on' : '') + '" aria-selected="' + (S.tab === t[0]) + '" data-tab="' + t[0] + '">' + t[1] + '</button>' }).join('') + '</div><div class="bz-body"></div>' +
      '<p class="bz-fine">Written from Matthew Timler\'s own experience starting and running an electrical contracting business. Notes marked General info were added for completeness. This is education, not legal, tax or insurance advice. Rules differ by state, so confirm with your CPA, your insurance agent, a lawyer or your state.</p></div>'
    root.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { S.tab = b.getAttribute('data-tab'); S.open = null; S.msg = ''; shell(); view() } })
  }
  function view() {
    var b = root.querySelector('.bz-body')
    if (S.tab === 'start') return startView(b)
    if (S.tab === 'tools') { b.innerHTML = rateTool(); b.querySelectorAll('input').forEach(function (i) { i.oninput = calcRate }); calcRate(); return }
    deepView(b)
  }
  function startView(b) {
    b.innerHTML = STEPS.map(function (s, i) {
      var cl = (s.c || []).map(function (c, j) { var k = s.id + ':' + j; return '<label class="bz-chk"><input type="checkbox" data-k="' + k + '"' + (D.done[k] ? ' checked' : '') + '> ' + esc(c) + '</label>' }).join('')
      return '<details class="bz-step"' + (i === 0 && !D.done[s.id] ? ' open' : '') + '><summary><span class="bz-n' + (D.done[s.id] ? ' ok' : '') + '">' + (D.done[s.id] ? '&#10003;' : i + 1) + '</span>' + esc(s.t) + '</summary><div class="bz-sb">' + s.b +
        '<div class="bz-cl"><div class="bz-cl-h">Your checklist</div>' + cl + '</div><button class="bz-btn" data-done="' + s.id + '">' + (D.done[s.id] ? 'Mark as not done' : 'Mark this step done') + '</button></div></details>'
    }).join('') + '<div class="bz-card bz-cta"><h3>Ready to go deeper?</h3><p>Pricing, flat-rate quotes, deposits, change orders, collections and marketing by the numbers.</p><button class="bz-btn bz-primary" data-tab2="deep">See the deep dives</button></div>'
    b.querySelectorAll('[data-k]').forEach(function (x) { x.onchange = function () { D.done[x.getAttribute('data-k')] = x.checked ? 1 : 0; save(D) } })
    b.querySelectorAll('[data-done]').forEach(function (x) { x.onclick = function () { var id = x.getAttribute('data-done'); D.done[id] = D.done[id] ? 0 : 1; save(D); try { trk('biz_step', id) } catch (e) {} shell(); view(); var d = root.querySelectorAll('.bz-step')[STEPS.findIndex(function (s) { return s.id === id }) + 1]; if (d && D.done[id]) d.open = true } })
    b.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { showPage(x.getAttribute('data-go')) } })
    b.querySelectorAll('[data-tab2]').forEach(function (x) { x.onclick = function () { S.tab = 'deep'; shell(); view() } })
  }
  function price(m) { return '$' + (m.price_cents / 100).toFixed(m.price_cents % 100 ? 2 : 0) }
  function buyBtn(m) {
    if (owns(m.slug)) return ''
    if (m.status !== 'live' || !m.stripe_url) return '<span class="bz-soon">' + (m.status === 'soon' ? 'Coming soon' : 'On sale soon') + '</span>'
    return '<button class="bz-btn bz-primary" data-buy="' + esc(m.slug) + '">Unlock for ' + price(m) + '</button>'
  }
  function deepView(b) {
    if (!S.mods) { b.innerHTML = '<p class="bz-muted">Loading the deep dives...</p>'; return }
    var bundle = S.mods.find(function (m) { return m.kind === 'bundle' })
    var guides = S.mods.filter(function (m) { return m.kind === 'guide' })
    if (S.open) {
      var m = guides.find(function (g) { return g.slug === S.open })
      if (m) return readView(b, m)
    }
    var all = isAdmin() || S.owned.all
    b.innerHTML = (bundle && !all ? '<div class="bz-card bz-bundle"><div><h3>' + esc(bundle.title) + '</h3><p>' + esc(bundle.summary) + '</p></div><div class="bz-buy"><div class="bz-price">' + price(bundle) + '</div>' + buyBtn(bundle) + '</div></div>' : '') +
      (all ? '<div class="bz-note">You have every deep dive unlocked.</div>' : '') +
      '<div class="bz-grid">' + guides.map(function (g) {
        var have = owns(g.slug)
        return '<div class="bz-card bz-mod' + (g.status === 'soon' ? ' bz-dim' : '') + '"><h3>' + esc(g.title) + '</h3><p>' + esc(g.summary) + '</p><div class="bz-buy">' +
          (g.status === 'soon' ? '<span class="bz-soon">Coming soon</span>' : (have ? '<button class="bz-btn bz-primary" data-read="' + esc(g.slug) + '">Read it</button>' : '<button class="bz-btn" data-read="' + esc(g.slug) + '">Preview</button>' + (g.stripe_url ? '<span class="bz-price">' + price(g) + '</span>' : ''))) + '</div></div>'
      }).join('') + '</div>' +
      '<p class="bz-muted">One-time purchase, yours to keep. Sign in or create a free VoltCE account first so your purchase is saved to your account. Want a topic covered? <a href="#" data-fb>Tell us</a>.</p>'
    wire(b)
  }
  function readView(b, m) {
    var have = owns(m.slug)
    b.innerHTML = '<button class="bz-back" data-back>&larr; All deep dives</button><div class="bz-card bz-read"><h2>' + esc(m.title) + '</h2><div class="bz-content">' + (have ? '<p class="bz-muted">Loading...</p>' : '<p>' + esc(m.teaser || m.summary) + '</p>') + '</div>' +
      (have ? '' : '<div class="bz-lock"><p>The full deep dive is ' + price(m) + ', one time.</p>' + buyBtn(m) + '</div>') + '</div>'
    wire(b)
    if (have) fetchBody(m.slug).then(function (h) { var c = b.querySelector('.bz-content'); if (c) c.innerHTML = h || '<p>Could not load this deep dive. Reload the page and try again.</p>' })
  }
  function wire(b) {
    b.querySelectorAll('[data-read]').forEach(function (x) { x.onclick = function () { S.open = x.getAttribute('data-read'); view(); window.scrollTo(0, 0); try { trk('biz_open', S.open) } catch (e) {} } })
    b.querySelectorAll('[data-back]').forEach(function (x) { x.onclick = function () { S.open = null; view() } })
    b.querySelectorAll('[data-buy]').forEach(function (x) { x.onclick = function () { buy(x.getAttribute('data-buy')) } })
    b.querySelectorAll('[data-fb]').forEach(function (x) { x.onclick = function (e) { e.preventDefault(); showPage('feedback') } })
  }
  function buy(slug) {
    var m = (S.mods || []).find(function (x) { return x.slug === slug })
    if (!m || !m.stripe_url || !/^https:\/\/buy\.stripe\.com\//.test(m.stripe_url)) return
    var u = user()
    if (!u) { try { sessionStorage.setItem('vc_return', '/business-builder') } catch (e) {} showPage('auth'); return }
    try { trk('biz_buy', slug) } catch (e) {}
    location.href = m.stripe_url + '?client_reference_id=' + encodeURIComponent(u.id) + (u.email ? '&prefilled_email=' + encodeURIComponent(u.email) : '')
  }

  /* after Stripe sends the buyer back: wait for the purchase to be recorded */
  function afterPay() {
    var p = new URLSearchParams(location.search), slug = p.get('unlocked')
    if (!slug) return Promise.resolve()
    try { history.replaceState(null, '', location.pathname) } catch (e) {}
    S.tab = 'deep'; S.open = slug === 'all' ? null : slug
    S.msg = 'Thanks for your purchase. Unlocking it now...'
    var tries = 0
    return new Promise(function (res) {
      (function poll() {
        fetchOwned().then(function () {
          if (S.owned[slug] || S.owned.all || ++tries > 10) { S.msg = (S.owned[slug] || S.owned.all) ? 'Unlocked. It is saved to your account.' : 'Your payment went through. If it does not unlock in a minute, reload the page, or send a note through the Suggest page so we can unlock it for you.'; res() }
          else setTimeout(poll, 2000)
        })
      })()
    })
  }

  window.BIZ = {
    mount: function (el) {
      root = el; shell(); view()
      var p = new URLSearchParams(location.search)
      Promise.all([fetchMods().catch(function () { S.mods = [] }), fetchOwned()]).then(function () { return p.get('unlocked') ? afterPay() : null }).then(function () { shell(); view() })
    },
    refresh: function () { if (!root) return; fetchOwned().then(function () { shell(); view() }) },
    STEPS: STEPS
  }
})()
