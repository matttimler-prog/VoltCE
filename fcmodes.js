/* VoltCE flashcard study modes: flip cards, multiple choice, or type the answer.
   Shared by the code flashcards, the state flashcards and the exam-prep flip cards.
   FCM.label() also keeps a card's topic label from giving the answer away before the card is flipped. */
(function () {
  'use strict'
  var KEY = 'vc_fcmode', MODES = [['flip', 'Flip cards'], ['mc', 'Multiple choice'], ['type', 'Type the answer']]
  var mode = 'flip', S = null
  try { var m = localStorage.getItem(KEY); if (m === 'mc' || m === 'type' || m === 'flip') mode = m } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/&/g, ' and ').replace(/[‘’“”"']/g, '')
      .replace(/[^a-z0-9.%]+/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/(\d)\.(?=\s|$)/g, '$1').replace(/\s+/g, ' ').trim()
  }
  var STOP = { the: 1, and: 1, for: 1, of: 1, to: 1, in: 1, an: 1, or: 1, on: 1, at: 1, by: 1, with: 1, from: 1, is: 1, are: 1, that: 1, this: 1, art: 1, article: 1 }
  function sig(s) { return norm(s).split(' ').filter(function (w) { return w.length >= 3 && !STOP[w] }) }
  function nums(s) { return (norm(s).match(/\d+(?:\.\d+)?/g) || []) }
  function stem(w) { return w.replace(/(ing|es|s)$/, '') }
  function shape(b) {
    b = String(b || '')
    if (/^article\s+\d+/i.test(b)) return 'art'
    if (/^[\d.,\/\s]+[a-z%°ΩΩ]{0,8}$/i.test(b.trim())) return 'num'
    return 'text'
  }
  /* Is the typed answer close enough? The learner can override a miss, so lean generous. */
  function grade(typed, c) {
    var a = String(c.b || ''), t = norm(typed); if (!t) return false
    if (shape(a) === 'art') { var n = (norm(a).match(/\d+/) || [])[0], tn = (t.match(/\d+/) || [])[0]; return !!n && n === tn }
    var na = norm(a); if (t === na) return true
    var an = nums(a), tn2 = nums(t), wa = sig(a), wt = sig(t)
    for (var i = 0; i < an.length; i++) if (tn2.indexOf(an[i]) < 0) return false
    if (an.length && wa.length <= 2) return true
    if (!wa.length) return false
    if (na.length >= 4 && (t.indexOf(na) >= 0 || (na.indexOf(t) >= 0 && t.length / na.length >= 0.7))) return true
    var hit = 0
    wa.forEach(function (w) { if (wt.some(function (x) { return x === w || stem(x) === stem(w) || (x.length >= 4 && w.indexOf(x) === 0) })) hit++ })
    return hit / wa.length >= (wa.length >= 5 ? 0.6 : 0.75)
  }
  /* Would the topic label reveal this card's answer? */
  function leaks(c) {
    var cat = norm(c.c || c.cat), b = norm(c.b); if (!cat || !b) return false
    if (cat.indexOf(b) >= 0) return true
    var m = /^article\s+(\d+)/i.exec(String(c.b || ''))
    return !!(m && new RegExp('(^|\\s)' + m[1] + '(\\s|$)').test(cat))
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t } return a }
  function buildOpts(c, pool) {
    if (c.opts && c.opts.length > 1) return { opts: c.opts.slice(), ci: c.ai }
    var sh = shape(c.b), want = norm(c.b), len = String(c.b || '').length, seen = {}, same = [], other = []
    seen[want] = 1
    ;(pool || []).forEach(function (x) {
      var k = norm(x && x.b); if (!k || seen[k] || shape(x.b) !== sh) return
      var r = String(x.b).length / Math.max(1, len); if (sh === 'text' && (r < 0.35 || r > 3)) return
      seen[k] = 1; (x.c === c.c ? same : other).push(x.b)
    })
    var d = shuffle(same).concat(shuffle(other)).slice(0, 3)
    if (d.length < 1) return null
    var all = shuffle(d.concat([c.b]))
    return { opts: all, ci: all.indexOf(c.b) }
  }
  function css() {
    if (document.getElementById('fcm-css')) return
    var s = document.createElement('style'); s.id = 'fcm-css'
    s.textContent = '.fcm-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.fcm-bar span{font-size:12.5px;color:var(--muted,#56636F);margin-right:2px}' +
      '.fcm-in{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 6px}.fcm-in input{flex:1;min-width:200px}.fcm-note{font-size:12px;color:var(--muted,#56636F);margin:4px 0 0}' +
      '.fcm-res{margin-top:10px}.fcm-ok{color:#14633a}.fcm-no{color:#9b1c13}'
    document.head.appendChild(s)
  }
  function rerender() { try { window[S.render]() } catch (e) {} }
  window.FCM = {
    mode: function () { return mode },
    set: function (m, fn) {
      if (m !== 'flip' && m !== 'mc' && m !== 'type') return
      mode = m; S = null; try { localStorage.setItem(KEY, m) } catch (e) {}
      try { trk('fc_mode', window._curPage || '?', { c: m }) } catch (e) {}
      try { window[fn]() } catch (e) {}
    },
    bar: function (fn) {
      css()
      return '<div class="fcm-bar" role="group" aria-label="Study mode"><span>Study mode:</span>' + MODES.map(function (x) {
        return '<button type="button" class="btn-sm cat-chip ' + (mode === x[0] ? 'active' : '') + '" aria-pressed="' + (mode === x[0]) + '" onclick="FCM.set(\'' + x[0] + '\',\'' + fn + '\')">' + x[1] + '</button>'
      }).join('') + '</div>'
    },
    /* Topic label for a card. Empty until the answer is shown when the label would give it away. */
    label: function (c, revealed) { var t = c.c || c.cat || ''; return (revealed || !leaks(c)) ? t : '' },
    /* Has this card been answered in multiple-choice or type mode? */
    done: function (id) { return !!(S && S.id === id && S.done) },
    /* Card area for multiple-choice and type modes (flip mode stays with each page's own markup).
       o: {id, render, mark, card:{f,b,h,r,c,opts?,ai?}, pool, front, extra} */
    area: function (o) {
      css()
      if (!S || S.id !== o.id) {
        var b = mode === 'mc' ? buildOpts(o.card, typeof o.pool === 'function' ? o.pool() : o.pool) : null
        S = { id: o.id, render: o.render, mark: o.mark, card: o.card, opts: b && b.opts, ci: b ? b.ci : -1, sel: -1, typed: '', done: false, ok: false }
      }
      S.render = o.render; S.mark = o.mark
      var c = S.card, h = '<div class="flash" style="cursor:default"><div class="side">Question</div><div class="big">' + o.front + '</div></div>'
      if (mode === 'mc' && !S.opts) { h += '<p class="fcm-note">Not enough similar answers to build choices for this card. Showing it as a typed answer.</p>' }
      if (mode === 'mc' && S.opts) {
        h += '<div class="fcm-res">' + S.opts.map(function (x, k) {
          var cls = S.done ? (k === S.ci ? 'right' : (k === S.sel ? 'wrong' : '')) : ''
          return '<button type="button" class="opt ' + cls + '" ' + (S.done ? 'disabled' : '') + ' onclick="FCM.pick(' + k + ')">' + String.fromCharCode(65 + k) + '. ' + esc(x) + '</button>'
        }).join('') + '</div>'
      } else {
        h += '<div class="fcm-in"><input class="form-input" id="fcm-text" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" placeholder="Type your answer" value="' + esc(S.typed) + '" ' + (S.done ? 'disabled' : '') + ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();FCM.check()}">' +
          (S.done ? '' : '<button type="button" class="btn-primary" style="width:auto;padding:9px 18px" onclick="FCM.check()">Check answer</button>') + '</div>' +
          (S.done ? '' : '<div class="fcm-note">Spelling does not need to be exact. Not sure? <button type="button" class="btn-sm" onclick="FCM.giveUp()">Show me the answer</button></div>')
      }
      if (S.done) {
        h += '<div class="expl fcm-res"><b class="' + (S.ok ? 'fcm-ok' : 'fcm-no') + '">' + (S.ok ? 'Correct.' : (S.gave ? 'Here is the answer.' : 'Not quite.')) + '</b> The answer is: <b>' + esc(c.b) + '</b>' +
          (c.h ? '<div style="margin-top:8px;font-size:13px;color:var(--muted)">' + esc(c.h) + '</div>' : '') +
          (c.r ? '<div style="margin-top:8px;font-size:12px;color:var(--muted)">Reference: ' + esc(c.r) + '</div>' : '') + '</div>' +
          '<div class="row-btns" style="margin-top:10px">' + (!S.ok && mode === 'type' && !S.gave ? '<button type="button" class="btn-sm" onclick="FCM.over()">I was right</button>' : '') +
          '<button type="button" class="btn-primary" style="width:auto;padding:9px 18px" onclick="FCM.next()">Next card</button></div>'
      }
      if (!S.done && (mode === 'type' || !S.opts)) setTimeout(function () { var e = document.getElementById('fcm-text'); if (e) e.focus() }, 30)
      return (o.extra || '') + h
    },
    pick: function (k) { if (!S || S.done) return; S.sel = k; S.done = true; S.ok = k === S.ci; try { window.AnsFX && AnsFX.play(S.ok) } catch (e) {} rerender() },
    check: function () {
      if (!S || S.done) return
      var e = document.getElementById('fcm-text'), v = e ? e.value : ''
      if (!v.trim()) { if (e) e.focus(); return }
      S.typed = v; S.done = true; S.ok = grade(v, S.card); try { window.AnsFX && AnsFX.play(S.ok) } catch (x) {} rerender()
    },
    giveUp: function () { if (!S || S.done) return; S.done = true; S.ok = false; S.gave = true; rerender() },
    over: function () { if (!S) return; S.ok = true; rerender() },
    next: function () { if (!S) return; var f = S.mark, ok = S.ok; S = null; try { window[f](ok) } catch (e) {} },
    reset: function () { S = null },
    grade: grade, leaks: leaks
  }
})()
