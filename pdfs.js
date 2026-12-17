/* VoltCE printable flashcards and study guides: catalog, buy buttons, and the signed-in "your downloads" list.
   What a person owns is decided by the database (pdf_my). The files themselves are served by /api/dl after the server re-checks it. */
(function () {
  'use strict'
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function rpc(n, a) { var c = db(); if (!c) return Promise.reject(new Error('Offline')); return (user() && window.VSess ? VSess() : Promise.resolve(true)).then(function () { return c.rpc(n, a || {}) }).then(function (r) { if (r.error) throw r.error; return r.data }) }
  function ev(n) { try { var c = db(); if (c) c.rpc('five_event', { p_name: n, p_ref: null }).then(function () {}, function () {}) } catch (e) {} }
  function money(c) { return '$' + (c / 100).toFixed(2) }
  function buy(u) { var x = user(); return x ? u + '?client_reference_id=' + encodeURIComponent(x.id) + '&prefilled_email=' + encodeURIComponent(x.email || '') : u }
  var DECKS = ['major', 'remaining', 'formulas', 'journeyman', 'master', 'calcs']
  var S = { items: [], owned: [], signed: false, err: '', busy: '' }
  var root = null

  function load() {
    return db().from('pdf_products').select('sku,title,blurb,detail,cards,pages,price_cents,stripe_url,is_bundle,sort').order('sort').then(function (r) {
      if (r.error) throw r.error; S.items = r.data || []
    }).then(function () {
      return rpc('pdf_my').then(function (m) { S.signed = !!(m && m.signed_in); S.owned = (m && m.skus) || [] }).catch(function () { S.signed = !!user(); S.owned = [] })
    })
  }
  function owns(sku) { return S.owned.indexOf(sku) >= 0 }
  function meta(p) { var b = []; if (p.cards) b.push(p.cards + ' cards'); if (p.pages) b.push(p.pages + ' pages'); b.push('PDF download'); return b.join(' \u00b7 ') }

  function card(p, featured) {
    var h = '<div class="card pd-card pf-card' + (featured ? ' pf-feat' : '') + '">'
    if (p.is_bundle) {
      var sum = 0; S.items.forEach(function (x) { if (!x.is_bundle && x.sku !== 'quickfinder') sum += x.price_cents })
      if (sum > p.price_cents) h += '<span class="pf-save">Save ' + money(sum - p.price_cents) + ' over buying the six separately</span>'
    }
    h += '<h3>' + esc(p.title) + '</h3><p class="pf-meta">' + esc(meta(p)) + '</p><p class="pf-blurb">' + esc(p.blurb) + '</p><p class="pf-detail">' + esc(p.detail) + '</p><div class="pf-foot">'
    if (owns(p.sku) && !p.is_bundle) h += '<span class="pf-owned">You own this</span><button class="btn-primary pf-get" onclick="PdfShop.get(\'' + p.sku + '\')">' + (S.busy === p.sku ? 'Preparing...' : 'Download PDF') + '</button>'
    else if (p.is_bundle && DECKS.every(owns)) h += '<span class="pf-owned">All six decks are on your account</span><a class="pf-get" href="#pf-mine" onclick="PdfShop.jump(event)">Go to your downloads</a>'
    else h += '<span class="pf-price">' + money(p.price_cents) + '</span><a class="btn-primary pf-buy" href="' + esc(buy(p.stripe_url)) + '" rel="noopener" onclick="PdfShop.click(\'' + p.sku + '\')">Buy and download</a>'
    return h + '</div></div>'
  }

  function mine() {
    var have = S.items.filter(function (p) { return !p.is_bundle && owns(p.sku) })
    if (!S.signed) return ''
    if (!have.length) return ''
    var h = '<div class="card pd-card" id="pf-mine"><h2>Your downloads</h2><p class="pd-note">Saved to your account, so you can sign in on any device and download again.</p><div class="pf-dl">'
    have.forEach(function (p) { h += '<button class="btn-primary pf-get" onclick="PdfShop.get(\'' + p.sku + '\')">' + (S.busy === p.sku ? 'Preparing...' : esc(p.title.replace(/ \(.*\)$/, ''))) + '</button>' })
    h += '</div>' + (S.err ? '<p class="pf-err" role="alert">' + esc(S.err) + '</p>' : '') + '</div>'
    return h
  }

  function draw() {
    if (!root) return
    var bundle = S.items.filter(function (p) { return p.is_bundle })[0]
    var decks = S.items.filter(function (p) { return !p.is_bundle })
    var h = '<div class="pd-wrap"><div class="pd-hero"><h1>Printable electrician flashcards</h1><p class="pd-lead">Study decks and a pocket code finder for the journeyman and master exams. Buy once, download the PDF, print it at home and study anywhere.</p></div>'
    if (window.__pdfPaid) {
      h += '<div class="card pd-card pf-banner"><h2>' + (S.signed ? (S.owned.length ? 'Payment received' : 'Payment received. Unlocking your downloads...') : 'Payment received') + '</h2>' +
        (S.signed ? (S.owned.length ? '<p>Your downloads are listed below. We also emailed the PDFs to the address you paid with. If it does not show up in a few minutes, check your spam folder.</p>' : '<p>We are emailing your PDFs to the address you paid with. It usually arrives within a minute, so check your spam folder if you do not see it. This page also updates by itself with your downloads.</p>') :
          '<p>We are emailing your PDFs to the address you paid with. It usually arrives within a minute, so check your spam folder if you do not see it.</p><p>You can also create a free account or sign in with <b>the same email you paid with</b> and your downloads appear here.</p><button class="btn-primary" onclick="PdfShop.need()">Sign in or create a free account</button>') + '</div>'
    }
    h += mine()
    if (bundle) h += card(bundle, true)
    h += '<div class="pf-grid">' + decks.map(function (p) { return card(p, false) }).join('') + '</div>'
    h += '<div class="card pd-card"><h2>How it works</h2><ol class="pf-steps"><li>Buy a deck with the secure Stripe checkout. Use the email on your VoltCE account.</li><li>Sign in to VoltCE. Your downloads appear on this page and stay there.</li><li>Print on letter paper, double-sided, flipping on the long edge, with "fit to page" turned off. Cut along the card borders and the fronts and backs line up.</li></ol>' +
      (S.signed ? '' : '<p class="pd-note">No account yet? You can buy first. Create a free account afterward with the same email and your downloads are waiting.</p>') + '</div>'
    h += '<p class="pd-terms">VoltCE flashcards and guides are independent study aids by Matthew Timler, a master electrician. They are not published or endorsed by NFPA. NFPA 70 and National Electrical Code are registered trademarks of NFPA. The question decks are original VoltCE questions, not official exam questions: check answers against the code edition your state has adopted. These are digital files for your own use. Questions about an order? Email <a href="mailto:matttimler@gmail.com?subject=VoltCE%20flashcard%20order">matttimler@gmail.com</a>.</p></div>'
    root.innerHTML = h
  }

  function page(el) {
    root = el; ev('pdfs_view')
    window.__pdfPaid = window.__pdfPaid || /[?&]paid=1/.test(location.search)
    el.innerHTML = '<div class="pd-wrap"><p>Loading...</p></div>'
    load().then(function () {
      draw()
      if (window.__pdfPaid && S.signed && !S.owned.length) poll()
    }).catch(function () { el.innerHTML = '<div class="pd-wrap"><div class="card pd-card"><h2>Could not load the flashcards</h2><p>Check your connection and reload the page.</p></div></div>' })
  }
  function poll() {
    var tries = 0, t = setInterval(function () {
      tries++
      rpc('pdf_my').then(function (m) { S.owned = (m && m.skus) || []; if (S.owned.length || tries > 14) { clearInterval(t); if (S.owned.length) { try { history.replaceState(null, '', location.pathname) } catch (e) {} } draw() } }).catch(function () {})
    }, 4000)
  }
  function get(sku) {
    if (S.busy) return
    S.busy = sku; S.err = ''; draw()
    var c = db()
    ;(window.VSess ? VSess() : Promise.resolve(true)).then(function () { return c.auth.getSession() }).then(function (r) {
      var tok = r && r.data && r.data.session && r.data.session.access_token
      if (!tok) throw new Error('Your sign-in expired. Sign in again.')
      return fetch('/api/dl?sku=' + encodeURIComponent(sku), { headers: { Authorization: 'Bearer ' + tok } })
    }).then(function (res) {
      if (!res.ok) return res.json().catch(function () { return {} }).then(function (j) { throw new Error(j.error || 'Download failed. Try again.') })
      var name = (/filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') || '') || [])[1] || ('VoltCE_' + sku + '.pdf')
      return res.blob().then(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove()
        setTimeout(function () { URL.revokeObjectURL(u) }, 20000); ev('pdf_download')
      })
    }).catch(function (e) { S.err = e && e.message ? e.message : 'Download failed. Try again.' }).then(function () { S.busy = ''; draw() })
  }
  function need() { try { sessionStorage.setItem('vc_return', '/study-pdfs') } catch (e) {} if (typeof quickSignup === 'function') quickSignup(); else showPage('auth') }
  function click(sku) { ev('pdf_buy_' + sku) }
  function jump(e) { if (e) e.preventDefault(); var m = document.getElementById('pf-mine'); if (m) m.scrollIntoView({ behavior: 'smooth' }) }

  /* admin: recent purchases */
  function admin(el) {
    if (!el) return
    el.innerHTML = '<p class="pd-note">Loading flashcard purchases...</p>'
    rpc('pdf_admin_list').then(function (rows) {
      var h = '<h3>Flashcard and guide purchases</h3>'
      if (!rows || !rows.length) { el.innerHTML = h + '<p class="pd-note">No purchases yet.</p>'; return }
      h += '<table class="pd-t"><tr><th>Date</th><th>Product</th><th>Email</th><th>Paid</th><th>Status</th><th>Linked</th></tr>'
      rows.forEach(function (r) { h += '<tr><td>' + esc(new Date(r.created_at).toLocaleString()) + '</td><td>' + esc(r.sku) + '</td><td>' + esc(r.email || '') + '</td><td>' + (r.amount_cents != null ? money(r.amount_cents) : '') + '</td><td>' + esc(r.status) + '</td><td>' + (r.linked ? 'account' : 'by email') + '</td></tr>' })
      el.innerHTML = h + '</table>'
    }).catch(function (e) { el.innerHTML = '<p class="pd-warn">Could not load: ' + esc(e && e.message || e) + '</p>' })
  }
  window.PdfShop = { page: page, get: get, need: need, click: click, jump: jump, admin: admin }
})()
