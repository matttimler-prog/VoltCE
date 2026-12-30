/* Shareable circuits: the whole model travels in the link (compressed, after the # so no server is involved). */
var Share = (function () {
  var initial = location.hash || '', used = false
  var KINDS = { lab: { page: 'page-lab', path: 'circuit-lab', get: function () { return Lab.model() }, set: function (m) { Lab.load(m) } },
    svc: { page: 'page-svc', path: 'service-panel-builder', get: function () { return Svc.model() }, set: function (m) { Svc.load(m) } },
    ladder: { page: 'page-ladder', path: 'ladder-logic', get: function () { return Ladder.model() }, set: function (m) { Ladder.load(m) } } }
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
  function unb64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u }
  async function pipe(u8, S) { var cs = new S('deflate-raw'), w = cs.writable.getWriter(); w.write(u8).catch(function () {}); w.close().catch(function () {}); return new Uint8Array(await new Response(cs.readable).arrayBuffer()) }
  async function encode(obj) {
    var raw = new TextEncoder().encode(JSON.stringify(obj))
    if (typeof CompressionStream !== 'undefined') { try { return 'z' + b64(await pipe(raw, CompressionStream)) } catch (e) {} }
    return 'r' + b64(raw)
  }
  async function decode(t) {
    var u8 = unb64(t.slice(1))
    if (t[0] === 'z') u8 = await pipe(u8, DecompressionStream)
    return JSON.parse(new TextDecoder().decode(u8))
  }
  async function link(kind) { var k = KINDS[kind]; return 'https://voltceu.com/' + k.path + '#s=' + await encode(k.get()) }
  function toast(msg) {
    var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = msg
    d.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:950;background:#111;color:#fff;border-radius:8px;padding:10px 16px;font-size:14px;max-width:90vw'
    document.body.appendChild(d); setTimeout(function () { d.remove() }, 3500)
  }
  async function copy(kind) {
    try {
      var u = await link(kind)
      try { await navigator.clipboard.writeText(u); toast('Link copied. Anyone with it opens your design.') }
      catch (e) { window.prompt('Copy this link', u) }
      try { trk('share_copy', kind) } catch (e) {}
    } catch (e) { toast('Could not make a link for this design.') }
  }
  /* A shared design never replaces the visitor's own: the own one is parked in <key>_mine and stays one click away. */
  var STORE = { lab: 'voltce_lab_v1', svc: 'voltce_svc_v1', ladder: 'voltce_ladder_v1' }
  var had = {}
  function get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function put(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} }
  Object.keys(STORE).forEach(function (k) { had[k] = get(STORE[k]) != null })   // before any lab saves its starter example
  function bar(kind, msg, label, act, label2, act2) {
    var pg = document.getElementById(KINDS[kind].page); if (!pg) return
    var old = pg.querySelector('.share-bar'); if (old) old.remove()
    var d = document.createElement('div'); d.className = 'share-bar'; d.setAttribute('role', 'status')
    var s = document.createElement('span'); s.textContent = msg; d.appendChild(s)
    ;[[label, act], [label2, act2]].forEach(function (x) { if (!x[0]) return; var b = document.createElement('button'); b.className = 'share-btn'; b.textContent = x[0]; b.onclick = function () { d.remove(); if (x[1]) x[1]() }; d.appendChild(b) })
    var at = pg.querySelector('.lab-disc'); if (at) at.after(d); else pg.prepend(d)
  }
  function openMine(kind) {
    var K0 = STORE[kind], raw = get(K0 + '_mine'); if (!raw) return
    try { var m = JSON.parse(raw); if (kind === 'ladder') Ladder.load(m.prog, m.name); else KINDS[kind].set(m); put(K0, raw); put(K0 + '_mine', null); toast('Your own design is open again.') } catch (e) { toast('Your saved design could not be opened.') }
  }
  window.addEventListener('storage', function (e) {
    Object.keys(STORE).forEach(function (kind) {
      if (e.key !== STORE[kind] || !e.newValue) return
      var pg = document.getElementById(KINDS[kind].page); if (!pg || !pg.classList.contains('active')) return
      bar(kind, 'This design was just changed in another tab. If you keep working here, this tab replaces it.', 'Load the other version', function () { try { var m = JSON.parse(get(STORE[kind])); if (kind === 'ladder') Ladder.load(m.prog, m.name); else KINDS[kind].set(m) } catch (x) {} }, 'Keep this one')
    })
  })
  // called after a lab mounts: open a shared design if the page was opened from a share link
  async function open(kind) {
    var k = KINDS[kind]; if (!k) return false
    var K0 = STORE[kind], offer = function (msg) { bar(kind, msg, 'Open my own work', function () { openMine(kind) }, 'Discard it', function () { put(K0 + '_mine', null) }) }
    if (used || !/^#s=/.test(initial)) {
      var parked = get(K0 + '_mine'); if (parked && parked === get(K0)) put(K0 + '_mine', null); else if (parked && !used) offer('Your own design from before you opened a shared one is still saved.')
      return false
    }
    if (location.pathname.replace(/^\//, '') !== k.path && document.getElementById(k.page) && !document.getElementById(k.page).classList.contains('active')) return false
    used = true
    try { var m = await decode(initial.slice(3)); 
      var own = had[kind] ? get(K0) : null, parkedNow = !!own && !get(K0 + '_mine'); if (parkedNow) put(K0 + '_mine', own)
      try { k.set(m) } catch (x) { if (parkedNow) put(K0 + '_mine', null); throw x }
      if (own) { put(K0, own); offer('This is a shared design. Your own work is saved.') } else toast('Opened a shared design.')
      try { trk('share_open', kind) } catch (e) {} return true }
    catch (e) { toast('That share link could not be read.'); return false }
  }
  function mountButtons() {
    Object.keys(KINDS).forEach(function (kind) {
      var pg = document.getElementById(KINDS[kind].page); if (!pg) return
      var row = pg.querySelector('.lab-disc'); if (!row || row.querySelector('.share-btn')) return
      var b = document.createElement('button'); b.className = 'share-btn'; b.textContent = 'Copy share link'; b.onclick = function () { copy(kind) }
      row.appendChild(b)
    })
  }
  var css = document.createElement('style'); css.textContent = '.lab-disc{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.share-btn{font:inherit;font-size:12px;cursor:pointer;border:1px solid var(--blue);background:#fff;color:var(--blue-dark);border-radius:6px;padding:4px 10px}.share-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff6d6;border:1px solid #e0b400;border-radius:12px;padding:8px 14px;margin:0 0 10px;font-size:14px;color:#4a3500}.share-btn:hover{background:var(--blue-light)}'
  document.head.appendChild(css)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButtons); else mountButtons()
  return { encode: encode, decode: decode, link: link, copy: copy, open: open }
})()
