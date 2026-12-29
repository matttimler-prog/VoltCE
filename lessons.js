/* VoltCE lesson kit: free basics (embedded) and $2.99 deep dives (content kept on the server, unlocked by purchase or Pro). */
(function () {
  'use strict'
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function db() { try { return supabaseClient } catch (e) { return null } }
  function user() { try { return currentUser } catch (e) { return null } }
  var cache = {}

  function loadCatalog(tool) {
    var c = db(); if (!c) return Promise.resolve([])
    return c.from('lesson_products').select('slug,title,blurb,price_cents,stripe_link_url,sort').eq('tool', tool).order('sort').then(function (r) { return r.data || [] }, function () { return [] })
  }
  function loadMine() {
    var c = db(), u = user(); if (!c || !u) return Promise.resolve([])
    return c.rpc('my_lessons').then(function (r) { return Array.isArray(r.data) ? r.data : [] }, function () { return [] })
  }
  function buyUrl(link) {
    var u = user(); if (!link) return ''
    var q = []; if (u) { q.push('client_reference_id=' + encodeURIComponent(u.id)); if (u.email) q.push('prefilled_email=' + encodeURIComponent(u.email)) }
    return link + (link.indexOf('?') < 0 ? '?' : '&') + q.join('&')
  }

  function mount(el, cfg) {
    el.innerHTML = '<p class="lk-muted">Loading lessons...</p>'
    Promise.all([loadCatalog(cfg.tool), loadMine()]).then(function (r) { list(el, cfg, r[0], r[1]) })
  }

  function list(el, cfg, cat, mine) {
    var u = user(), h = '<div class="lk"><h3>Free basics</h3><p class="lk-muted">A quick overview. No account needed.</p><div class="lk-grid">'
    cfg.free.forEach(function (l) { h += '<button class="lk-card" data-free="' + esc(l.id) + '"><b>' + esc(l.title) + '</b><span>' + esc(l.time || '5 min') + ' · ' + (l.quiz ? l.quiz.length : 0) + ' quiz questions</span></button>' })
    h += '</div>'
    if (cat.length) {
      h += '<h3>Deep dives <span class="lk-price">$2.99 each</span></h3><p class="lk-muted">Specific systems and use cases, with worked circuits and a quiz. Included with <a href="/pro" onclick="event.preventDefault();showPage(\'pro\')">VoltCE Pro</a>.' + (u ? ' <button class="lk-link" data-refresh="1">I just paid, refresh</button>' : '') + '</p><div class="lk-grid">'
      cat.forEach(function (l) {
        var own = mine.indexOf(l.slug) >= 0
        h += '<div class="lk-card lk-deep' + (own ? ' own' : '') + '"><b>' + esc(l.title) + '</b><span>' + esc(l.blurb || '') + '</span>' +
          (own ? '<button class="lk-btn" data-deep="' + esc(l.slug) + '">Open lesson</button>' : l.stripe_link_url ? '<button class="lk-btn lk-buy" data-buy="' + esc(l.slug) + '">Unlock for $' + (l.price_cents / 100).toFixed(2) + '</button>' : '<button class="lk-btn" disabled>Opening soon</button>') + '</div>'
      })
      h += '</div>'
    }
    el.innerHTML = h + '</div>'
    el.querySelectorAll('[data-free]').forEach(function (b) { b.onclick = function () { lesson(el, cfg, cfg.free.filter(function (x) { return x.id === b.dataset.free })[0], cat, mine) } })
    el.querySelectorAll('[data-deep]').forEach(function (b) { b.onclick = function () { openDeep(el, cfg, b.dataset.deep, cat, mine) } })
    el.querySelectorAll('[data-buy]').forEach(function (b) {
      b.onclick = function () {
        if (!user()) { try { sessionStorage.setItem('vc_return', location.pathname) } catch (e) {} try { showPage('auth') } catch (e) {} return }
        var l = cat.filter(function (x) { return x.slug === b.dataset.buy })[0]; window.open(buyUrl(l.stripe_link_url), '_blank', 'noopener')
      }
    })
    var rf = el.querySelector('[data-refresh]'); if (rf) rf.onclick = function () { mount(el, cfg) }
  }

  function openDeep(el, cfg, slug, cat, mine) {
    el.innerHTML = '<p class="lk-muted">Opening lesson...</p>'
    var c = db(); if (!c) return
    c.rpc('lesson_get', { p_slug: slug }).then(function (r) {
      if (r.error || !r.data) { el.innerHTML = '<div class="lk"><p class="lk-warn">This lesson is locked. If you just paid, wait a few seconds and refresh.</p><button class="lk-btn" data-back="1">Back</button></div>'; el.querySelector('[data-back]').onclick = function () { list(el, cfg, cat, mine) }; return }
      var meta = cat.filter(function (x) { return x.slug === slug })[0] || {}
      var d = r.data; d.id = slug; d.title = d.title || meta.title; lesson(el, cfg, d, cat, mine)
    })
  }

  function lesson(el, cfg, L, cat, mine) {
    var h = '<div class="lk"><button class="lk-link" data-back="1">‹ All lessons</button><h2>' + esc(L.title) + '</h2>'
    ;(L.sections || []).forEach(function (s) {
      h += '<section class="lk-sec"><h4>' + esc(s.h) + '</h4>' + (s.p || []).map(function (p) { return '<p>' + p + '</p>' }).join('')
      if (s.points) h += '<ul>' + s.points.map(function (p) { return '<li>' + p + '</li>' }).join('') + '</ul>'
      if (s.load && cfg.onLoad) h += '<button class="lk-btn lk-try" data-try="' + esc(s.load) + '">Try it in the editor</button>'
      h += '</section>'
    })
    if (L.quiz && L.quiz.length) {
      h += '<section class="lk-sec"><h4>Quiz</h4>'
      L.quiz.forEach(function (q, i) {
        h += '<div class="lk-q" data-q="' + i + '"><p><b>' + (i + 1) + '.</b> ' + esc(q.q) + '</p>' + q.o.map(function (o, j) { return '<button class="lk-opt" data-i="' + i + '" data-j="' + j + '">' + esc(o) + '</button>' }).join('') + '<div class="lk-exp"></div></div>'
      })
      h += '<p class="lk-score" aria-live="polite"></p></section>'
    }
    el.innerHTML = h + '</div>'
    el.querySelector('[data-back]').onclick = function () { mount(el, cfg) }
    el.querySelectorAll('[data-try]').forEach(function (b) { b.onclick = function () { cfg.onLoad(b.dataset.try); try { window.scrollTo({ top: 0, behavior: 'smooth' }) } catch (e) {} } })
    var done = {}, right = 0
    el.querySelectorAll('.lk-opt').forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i, j = +b.dataset.j; if (done[i] != null) return
        var q = L.quiz[i]; done[i] = j; if (j === q.a) right++
        el.querySelectorAll('.lk-opt[data-i="' + i + '"]').forEach(function (o) { var k = +o.dataset.j; o.disabled = true; if (k === q.a) o.classList.add('right'); else if (k === j) o.classList.add('wrong') })
        el.querySelector('.lk-q[data-q="' + i + '"] .lk-exp').innerHTML = '<b>' + (j === q.a ? 'Correct.' : 'Not quite.') + '</b> ' + (q.e || '')
        if (Object.keys(done).length === L.quiz.length) el.querySelector('.lk-score').textContent = 'Score: ' + right + ' of ' + L.quiz.length
      }
    })
  }
  window.LessonKit = { mount: mount }
})()
