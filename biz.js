/* VoltCE Business Builder: how to start and grow an electrical contracting business.
   Free startup steps live in this file. Paid deep dives are stored in the database and only sent to people who bought them.
   Written from Matthew Timler's own startup story. Lines marked "General info" were added by the VoltCE team and are not legal or tax advice. */
(function () {
  'use strict'
  var KEY = 'vc_biz_v1'
  var root, S = { tab: 'start', mods: null, owned: {}, bodies: {}, open: null, msg: '' }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {} } catch (e) { return {} } }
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
    { id: 'money', g: 1, t: 'Budget your startup costs and keep a cash cushion',
      b: '<p>Before you quit a paycheck, add up what it takes to open the doors and to keep them open for a few slow months.</p>' +
        GEN('Common startup costs for an electrical contractor: a work vehicle with a ladder rack and shelving, hand and power tools, a good meter and clamp meter, a starter stock of common material (wire, boxes, devices, breakers), license and permit fees, insurance, a phone, software, a simple website, signs or truck lettering, and work clothes.') +
        GEN('Keep enough cash on hand to cover a few months of overhead and your own bills. You buy material before you get paid, and some customers pay late. A cushion keeps one slow payer from putting you in a hole.') +
        TIP('You are not a bank. Size your deposits so you are never carrying a customer\'s material on your own account.'),
      c: ['List every startup cost with a real price next to it', 'Add up 3 months of overhead plus the take-home pay you need', 'Decide how you will cover the gap (savings, side work, a line of credit)'] },
    { id: 'books', g: 1, t: 'Keep your books and taxes in order',
      b: '<p>Set up your bookkeeping before the first payment comes in, not at tax time.</p>' +
        GEN('Run every dollar through the business bank account. Record each job\'s income and each expense, and save every receipt (a photo works). Bookkeeping software or a simple spreadsheet both work at the start.') +
        GEN('As a business owner you usually pay income tax during the year through quarterly estimated payments to the IRS, and often your state. Set aside a share of every payment for taxes. Your CPA can tell you how much and when.') +
        GEN('States handle sales tax on electrical work and materials differently. In some you pay tax when you buy the material, in others you charge it to the customer. Ask your CPA which rule applies where you work.') +
        TIP('Use software that tracks sales tax for you automatically, so it is never a guess.'),
      c: ['Pick bookkeeping software or a spreadsheet', 'Open a separate savings account for tax money', 'Ask your CPA about quarterly payments and sales tax'] },
    { id: 'supply', g: 1, t: 'Open accounts at your supply houses',
      b: '<p>Your supply house is one of your most important partners. A good account saves you money and hours.</p>' +
        GEN('Most electrical distributors offer contractor accounts with trade pricing, and many offer credit terms once you are approved. Expect to show your contractor license, your EIN and a few references. Open accounts at more than one supply house so you can compare pricing and stock.') +
        GEN('Pay your supply house on time every time. A good payment record raises your credit limit and gets you better pricing. Get to know the counter staff and your outside sales rep, since they can find hard-to-get parts and give you a heads up on price increases.') +
        TIP('Aim for net 30 on what you pay others, and net 15 on what customers pay you.'),
      c: ['Apply for an account at two or more supply houses', 'Ask what terms and pricing you qualify for', 'Set reminders so every supplier bill is paid on time'] },
    { id: 'permit', g: 1, t: 'Pull permits and pass inspections',
      b: GEN('Most electrical work beyond small repairs needs a permit from your city, county or state. As the licensed contractor, you are usually the one who pulls it. Check who issues electrical permits where you work, what they cost and how to schedule inspections.') +
        GEN('Plan for a rough-in inspection before walls are closed and a final inspection at the end. Never cover work before it is inspected. Build permit fees and inspection trips into your price, because a failed inspection costs you a return trip.') +
        '<p>VoltCE has free code study by NEC edition and by state, which helps you pass inspections the first time.</p>' +
        '<p><button class="bz-btn" data-go="states">Find your state\'s code edition</button></p>',
      c: ['Find out who issues electrical permits in each area you work', 'Add permit fees to your pricing', 'Keep a record of every permit and inspection by job'] },
    { id: 'contract', g: 1, t: 'Put every job in writing',
      b: '<p>A signed contract or proposal protects you when a customer disputes the price, the scope or the payment.</p>' +
        GEN('A good contract covers the scope of work, what is not included, the price, the deposit, payment terms, how change orders are handled, a rough schedule and your warranty. Many contractors give a one-year warranty on their labor, and materials carry the maker\'s warranty.') +
        GEN('Many states require a lien notice in your contract or shortly after you start work, or you can lose your right to file a lien if the customer does not pay. Wisconsin is one of them. Look up your state\'s lien law and put the required wording in your contract and invoices.') +
        TIP('Use a contract and invoice template drafted by a lawyer or built into your software, so the lien language, interest terms and other disclaimers are on every job.'),
      c: ['Get a contract template with your state\'s lien language', 'Write your change order rule into it', 'Decide what warranty you will give'] },
    { id: 'safety', g: 1, t: 'Make safety part of how you work',
      b: GEN('Once you have employees, federal OSHA rules (or your state\'s OSHA plan) apply to your company. That covers training, protective equipment, ladder safety and lockout/tagout. NFPA 70E is the standard for electrical safe work practices and arc flash protection.') +
        GEN('Many general contractors and commercial customers ask for your written safety program, OSHA 10 or 30 training cards and your safety record before they let you bid. Having these ready opens bigger work.'),
      c: ['Write a simple safety program', 'Get OSHA 10 or 30 training for yourself', 'Buy arc-rated protective equipment for the work you do'] },
    { id: 'cust', t: 'Land your first customers',
      b: '<p>Start with every free option first.</p>' +
        '<ul><li><b>Word of mouth is the best thing.</b> Start with your family and work out from there. Tell people you are doing this.</li><li><b>Church and your community.</b> Ask to post it up at church and talk to people there.</li><li><b>Be vocal.</b> Post about it on Facebook.</li><li><b>Craigslist and Home Depot</b> are where Matthew\'s first customers came from.</li></ul>' +
        '<p><b>You need a website.</b> It is probably the number one thing. You need credibility, and you have to build a website to have it.</p>' +
        '<p>Once the site is up, there is a way to read your numbers and tune any ad spend so you stop paying for clicks that do not pay back. That is the paid deep dive <b>Marketing by the numbers</b>.</p>',
      c: ['Tell family, friends and church you are open for work', 'Post on Facebook', 'Build a simple website with your services, area and phone number'] },
    { id: 'online', g: 1, t: 'Get found online and collect reviews',
      b: GEN('Set up a free Google Business Profile with your service area, hours, phone number and photos of your work. It is often how local customers find an electrician, and it shows your reviews.') +
        GEN('Ask every happy customer for a review right after the job, while they are glad the work is done. Reply to every review, good or bad, calmly and briefly.') +
        TIP('Use invoicing software that asks for a review automatically when the invoice is paid.'),
      c: ['Create your Google Business Profile', 'Add photos of your work', 'Ask your last 5 happy customers for a review'] },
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
    var e = +root.querySelector('#bz-exp').value || 0, h = Math.max(0, +root.querySelector('#bz-hrs').value || 0), m = Math.max(0, Math.min(+root.querySelector('#bz-mar').value || 0, 80)) / 100
    var be = h ? e / h : 0, r = m < 1 ? be / (1 - m) : be
    root.querySelector('#bz-rate').innerHTML = h ? 'Break-even: <b>$' + be.toFixed(2) + '/hr</b> &nbsp; With a ' + Math.round(m * 100) + '% margin: <b>$' + r.toFixed(2) + '/hr</b>' : 'Enter your billable hours.'
  }


  /* ---------- 1-on-1 business coaching, $200 an hour ---------- */
  var COACH_PAY = 'https://buy.stripe.com/9B6eVcfAJbeN2noaaa1440d'
  var COACH_VENMO = 'https://venmo.com/code?user_id=2737462744973312749'
  var COACH_PAYPAL = 'https://www.paypal.com/qrcodes/p2pqrc/D9MTEWAH2R7US'
  var COACH_POLICY = '<b>Moving your time:</b> give at least 24 hours of notice and Matthew will set a new time. If you cancel with less than 24 hours of notice or miss your session, there is no refund or new time. Instead, you get a coaching slide deck on your topic: bidding and estimating, cash flow and getting paid, hiring, commercial work, knowing your numbers, or getting found online.'
  var STAGES = ['Thinking about starting', 'Doing side work', 'Licensed and just starting', 'In business 1 to 3 years', 'Growing, with employees']
  function coachCard(where) {
    return '<div class="bz-card bz-coach"><div><h3>Want help with your own business?</h3><p>Book one-on-one business coaching with Matthew Timler, a master electrician who started and runs his own contracting business. <b>$200 an hour.</b></p></div>' +
      '<button class="bz-btn bz-primary" data-coach="' + where + '">See coaching</button></div>'
  }
  function coachView(b) {
    b.innerHTML = '<div class="bz-card"><h2>Business coaching with Matthew</h2>' +
      '<p>One-on-one time with a master electrician who has started and run his own electrical contracting business. Bring your real numbers and your real questions, and leave with a plan.</p>' +
      '<div class="bz-prices"><div class="bz-pr"><b>1 hour</b><span>$200</span></div><div class="bz-pr"><b>2 hours</b><span>$400</span></div></div>' +
      '<p><b>Good things to bring to a session:</b></p><ul>' +
      '<li>Your hourly rate, checked against your real overhead</li><li>A quote or proposal you want reviewed before you send it</li><li>Your startup order: CPA, LLC, licensing and insurance</li>' +
      '<li>Flat-rate pricing, deposits and payment terms</li><li>Change orders, collections and customers who will not pay</li><li>Getting your first customers and marketing on a budget</li><li>Hiring your first employee and growing past one truck</li></ul>' +
      '<p class="bz-muted">Sessions are by video call, phone or in person. Coaching shares business experience. It is not legal, tax or accounting advice.</p></div>' +
      '<div class="bz-card bz-coach"><div><h3>Book and pay now</h3><p>$200 an hour. Pay by card and pick 1 to 4 hours at checkout, or pay with Venmo or PayPal. After you pay, Matthew emails you to set a time.</p>' +
      '<div class="bz-paybtns"><button class="bz-btn bz-primary" id="bc-pay">Pay with card</button><a class="bz-btn" id="bc-venmo" href="' + COACH_VENMO + '" target="_blank" rel="noopener">Pay with Venmo</a><a class="bz-btn" id="bc-paypal" href="' + COACH_PAYPAL + '" target="_blank" rel="noopener">Pay with PayPal</a></div>' +
      '<p class="bz-muted bz-venmo-note">Venmo: send $200 for each hour to <b>@Matt-Timler</b> and put your name, email and the number of hours in the note. Matthew emails you to set a time.</p>' +
      '<div class="bz-paypal"><img src="/biz-paypal-qr.png" width="150" height="154" alt="PayPal QR code for Matthew Timler" loading="lazy"><p class="bz-muted">PayPal: scan this code with the PayPal app on your phone, or tap Pay with PayPal there. Send $200 for each hour to Matthew Timler and put your name, email and the number of hours in the note.</p></div>' +
      '<p class="bz-policy">' + COACH_POLICY + '</p></div></div>' +
      '<div class="bz-card"><h3>Or send a request first</h3><p class="bz-muted">Not ready to pay yet? Tell Matthew what you need and you will get an email with a time and a payment link. Your session is booked once payment is received. The 24-hour rule for moving a session applies.</p>' +
      '<div class="bz-row"><label>Length<select id="bc-len"><option value="60">1 hour, $200</option><option value="120">2 hours, $400</option></select></label><label>How do you want to meet?<select id="bc-format"><option value="video">Video call</option><option value="phone">Phone call</option><option value="in-person">In person</option></select></label></div>' +
      '<div class="bz-row"><label>Your name<input id="bc-name" maxlength="120" autocomplete="name"></label><label>Email<input id="bc-email" type="email" maxlength="200" autocomplete="email" placeholder="you@example.com"></label></div>' +
      '<div class="bz-row"><label>Phone (optional)<input id="bc-phone" type="tel" maxlength="40" autocomplete="tel"></label><label>Where is your business today?<select id="bc-stage">' + STAGES.map(function (x) { return '<option>' + esc(x) + '</option>' }).join('') + '</select></label></div>' +
      '<div class="bz-row"><label>What do you want to work on?<textarea id="bc-topic" rows="5" maxlength="2000" placeholder="Be as specific as you can: your rate, a quote, a customer problem, hiring"></textarea></label></div>' +
      '<div class="bz-row"><label>Days and times that work for you (optional)<input id="bc-times" maxlength="600" placeholder="Example: weekday evenings after 6 Central"></label></div>' +
      '<input id="bc-web" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<div id="bc-note" class="bz-msg" style="display:none"></div>' +
      '<button class="bz-btn bz-primary" id="bc-send">Send request</button>' +
      '<p class="bz-muted">Your details go only to Matthew and are used to schedule your session.</p></div>'
    var u = user(); if (u && u.email) b.querySelector('#bc-email').value = u.email
    b.querySelector('#bc-send').onclick = sendCoach
    b.querySelector('#bc-venmo').onclick = function () { try { trk('biz', 'coach_pay', { via: 'venmo' }) } catch (e) {} }
    b.querySelector('#bc-paypal').onclick = function () { try { trk('biz', 'coach_pay', { via: 'paypal' }) } catch (e) {} }
    b.querySelector('#bc-pay').onclick = function () {
      var u = user(), q = []
      if (u && u.id) q.push('client_reference_id=' + encodeURIComponent(u.id))
      if (u && u.email) q.push('prefilled_email=' + encodeURIComponent(u.email))
      try { trk('biz', 'coach_pay', { via: 'card' }) } catch (e) {}
      location.href = COACH_PAY + (q.length ? '?' + q.join('&') : '')
    }
  }
  function sendCoach() {
    var g = function (id) { return root.querySelector('#' + id) }, note = g('bc-note'), btn = g('bc-send')
    var show = function (ok, t) { note.className = 'bz-msg ' + (ok ? 'ok' : 'err'); note.textContent = t; note.style.display = 'block' }
    var name = g('bc-name').value.trim(), email = g('bc-email').value.trim(), topic = g('bc-topic').value.trim()
    if (!name) return show(0, 'Please enter your name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return show(0, 'Please enter a valid email so Matthew can reply.')
    if (topic.length < 5) return show(0, 'Tell Matthew what you want to work on.')
    if (typeof SUPABASE_URL === 'undefined' || typeof SUPABASE_ANON_KEY === 'undefined') return show(0, 'Could not send right now. Please try again in a minute.')
    var len = +g('bc-len').value
    var body = { kind: 'business', name: name, email: email, phone: g('bc-phone').value.trim(), length: len, format: g('bc-format').value, state: g('bc-stage').value, topic: topic, times: g('bc-times').value.trim(), website: g('bc-web').value, sid: (typeof TRK !== 'undefined' && TRK.sid) || null }
    btn.disabled = true; btn.textContent = 'Sending...'
    fetch(SUPABASE_URL + '/functions/v1/request-session', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { return { r: r, j: j } }) })
      .then(function (x) {
        if (!x.r.ok || !x.j.ok) { show(0, x.j.error || 'Could not send right now. Please try again in a minute.'); btn.disabled = false; btn.textContent = 'Send request'; return }
        show(1, 'Request sent. You will get an email at ' + email + ' with a time and a payment link. Your session is booked once payment is received.')
        ;['bc-name', 'bc-phone', 'bc-topic', 'bc-times'].forEach(function (i) { g(i).value = '' })
        btn.textContent = 'Sent'; try { trk('biz', 'coach_request', { len: len }) } catch (e) {}
      })
      .catch(function () { show(0, 'Could not send right now. Please try again in a minute.'); btn.disabled = false; btn.textContent = 'Send request' })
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
  var TABS = [['start', 'Start your business'], ['deep', 'Deep dives'], ['tools', 'Rate calculator'], ['coach', 'Coaching']]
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
    if (S.tab === 'coach') return coachView(b)
    if (S.tab === 'tools') { b.innerHTML = rateTool(); b.querySelectorAll('input').forEach(function (i) { i.oninput = calcRate }); calcRate(); return }
    deepView(b)
  }
  function startView(b) {
    b.innerHTML = STEPS.map(function (s, i) {
      var cl = (s.c || []).map(function (c, j) { var k = s.id + ':' + j; return '<label class="bz-chk"><input type="checkbox" data-k="' + k + '"' + (D.done[k] ? ' checked' : '') + '> ' + esc(c) + '</label>' }).join('')
      return '<details class="bz-step"' + (i === 0 && !D.done[s.id] ? ' open' : '') + '><summary><span class="bz-n' + (D.done[s.id] ? ' ok' : '') + '">' + (D.done[s.id] ? '&#10003;' : i + 1) + '</span>' + esc(s.t) + (s.g ? ' <span class="bz-gtag">General info</span>' : '') + '</summary><div class="bz-sb">' + s.b +
        '<div class="bz-cl"><div class="bz-cl-h">Your checklist</div>' + cl + '</div><button class="bz-btn" data-done="' + s.id + '">' + (D.done[s.id] ? 'Mark as not done' : 'Mark this step done') + '</button></div></details>'
    }).join('') + '<div class="bz-card bz-cta"><h3>Ready to go deeper?</h3><p>Pricing, flat-rate quotes, deposits, change orders, collections and marketing by the numbers.</p><button class="bz-btn bz-primary" data-tab2="deep">See the deep dives</button></div>' + coachCard('start')
    b.querySelectorAll('[data-k]').forEach(function (x) { x.onchange = function () { D.done[x.getAttribute('data-k')] = x.checked ? 1 : 0; save(D) } })
    b.querySelectorAll('[data-done]').forEach(function (x) { x.onclick = function () { var id = x.getAttribute('data-done'); D.done[id] = D.done[id] ? 0 : 1; save(D); try { trk('biz_step', id) } catch (e) {} shell(); view(); var d = root.querySelectorAll('.bz-step')[STEPS.findIndex(function (s) { return s.id === id }) + 1]; if (d && D.done[id]) d.open = true } })
    b.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { showPage(x.getAttribute('data-go')) } })
    b.querySelectorAll('[data-tab2]').forEach(function (x) { x.onclick = function () { S.tab = 'deep'; shell(); view() } })
    wireCoach(b)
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
          (g.status === 'soon' ? '<span class="bz-soon">Coming soon</span>' + (isAdmin() ? ' <button class="bz-btn" data-read="' + esc(g.slug) + '">Read draft</button>' : '') : (have ? '<button class="bz-btn bz-primary" data-read="' + esc(g.slug) + '">Read it</button>' : '<button class="bz-btn" data-read="' + esc(g.slug) + '">Preview</button>' + (g.stripe_url ? '<span class="bz-price">' + price(g) + '</span>' : ''))) + '</div></div>'
      }).join('') + '</div>' +
      coachCard('deep') +
      '<p class="bz-muted">One-time purchase, yours to keep. Sign in or create a free VoltCE account first so your purchase is saved to your account. No license is needed. Want a topic covered? <a href="#" data-fb>Tell us</a>.</p>'
    wire(b)
  }
  function readView(b, m) {
    var have = owns(m.slug)
    b.innerHTML = '<button class="bz-back" data-back>&larr; All deep dives</button><div class="bz-card bz-read"><h2>' + esc(m.title) + '</h2><div class="bz-content">' + (have ? '<p class="bz-muted">Loading...</p>' : '<p>' + esc(m.teaser || m.summary) + '</p>') + '</div>' +
      (have ? '' : '<div class="bz-lock"><p>The full deep dive is ' + price(m) + ', one time.</p>' + buyBtn(m) + '</div>') + '</div>' + coachCard('read')
    wire(b)
    if (have) fetchBody(m.slug).then(function (h) { var c = b.querySelector('.bz-content'); if (c) c.innerHTML = h || '<p>Could not load this deep dive. Reload the page and try again.</p>' })
  }
  function wire(b) {
    b.querySelectorAll('[data-read]').forEach(function (x) { x.onclick = function () { S.open = x.getAttribute('data-read'); view(); window.scrollTo(0, 0); try { trk('biz_open', S.open) } catch (e) {} } })
    b.querySelectorAll('[data-back]').forEach(function (x) { x.onclick = function () { S.open = null; view() } })
    b.querySelectorAll('[data-buy]').forEach(function (x) { x.onclick = function () { buy(x.getAttribute('data-buy')) } })
    b.querySelectorAll('[data-fb]').forEach(function (x) { x.onclick = function (e) { e.preventDefault(); showPage('feedback') } })
    wireCoach(b)
  }
  function wireCoach(b) {
    b.querySelectorAll('[data-coach]').forEach(function (x) { x.onclick = function () { try { trk('biz', 'coach_open', { from: x.getAttribute('data-coach') }) } catch (e) {} S.tab = 'coach'; S.open = null; S.msg = ''; shell(); view(); window.scrollTo(0, 0) } })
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
      root = el
      var p = new URLSearchParams(location.search)
      if (p.get('tab') === 'coach') S.tab = 'coach'
      shell(); view()
      Promise.all([fetchMods().catch(function () { S.mods = [] }), fetchOwned()]).then(function () { return p.get('unlocked') ? afterPay() : null }).then(function () { shell(); view() })
    },
    refresh: function () { if (!root) return; fetchOwned().then(function () { shell(); view() }) },
    STEPS: STEPS
  }
})()
