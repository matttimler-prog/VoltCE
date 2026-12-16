/* VoltCE read-aloud engine: one reliable path for every Listen / Read aloud button.
   Fixes the usual browser traps: voices that load late, cancel() followed straight away by speak() being dropped,
   utterances garbage-collected before they finish, long text cut off after ~15 seconds, and silent failures. */
(function () {
  'use strict'
  var ss = null
  try { ss = window.speechSynthesis } catch (e) {}
  var ok = !!(ss && 'SpeechSynthesisUtterance' in window)
  var voice = null, live = [], token = 0, keep = 0, toastEl = null, toastT = 0
  function pickVoice() {
    try {
      var v = ss.getVoices() || []; if (!v.length) return false
      var en = v.filter(function (x) { return /^en([-_]|$)/i.test(x.lang) })
      var us = en.filter(function (x) { return /^en[-_]US/i.test(x.lang) })
      function best(list) {
        return list.find(function (x) { return x.localService && /natural|aria|jenny|samantha|siri|premium|enhanced|zira|david|mark/i.test(x.name) }) ||
          list.find(function (x) { return x.localService }) || list.find(function (x) { return /google|natural/i.test(x.name) }) || list[0]
      }
      voice = best(us) || best(en) || v[0] || null
      return !!voice
    } catch (e) { return false }
  }
  if (ok) { pickVoice(); try { ss.addEventListener('voiceschanged', pickVoice) } catch (e) {} }

  function toast(msg) {
    try {
      if (!toastEl) {
        toastEl = document.createElement('div'); toastEl.setAttribute('role', 'status')
        toastEl.style.cssText = 'position:fixed;left:50%;bottom:76px;transform:translateX(-50%);max-width:min(92vw,460px);background:#14202c;color:#fff;padding:10px 14px;border-radius:8px;font-size:13px;line-height:1.45;z-index:4000;box-shadow:0 6px 20px rgba(0,0,0,.35)'
        document.body.appendChild(toastEl)
      }
      toastEl.textContent = msg; toastEl.style.display = 'block'
      clearTimeout(toastT); toastT = setTimeout(function () { toastEl.style.display = 'none' }, 7000)
    } catch (e) {}
  }
  function chunks(t) {
    var parts = String(t).split(/(?<=[.?!;:])\s+/), out = [], cur = ''
    parts.forEach(function (p) {
      while (p.length > 200) { var cut = p.lastIndexOf(' ', 190); if (cut < 40) cut = 190; if (cur) { out.push(cur); cur = '' } out.push(p.slice(0, cut)); p = p.slice(cut).trim() }
      if ((cur + ' ' + p).length > 170 && cur) { out.push(cur); cur = p } else cur = (cur + ' ' + p).trim()
    })
    if (cur) out.push(cur); return out.filter(Boolean)
  }
  function stop() {
    token++; clearInterval(keep); live = []
    if (ok) try { ss.cancel() } catch (e) {}
  }
  var failMsg = 'Read aloud is not working in this browser. Open VoltCE in Chrome, Edge or Safari, make sure the device volume is up, and check that the device has a text-to-speech voice installed.'
  /* speak(text, {rate, onend, onfail}) */
  function speak(text, o) {
    o = o || {}
    function fail(why) { stop(); toast(failMsg); try { o.onfail && o.onfail(why) } catch (e) {} }
    if (!ok) return fail('unsupported')
    stop(); var my = token
    var list = chunks(text); if (!list.length) { try { o.onend && o.onend() } catch (e) {} return }
    var started = false, done = 0
    function go() {
      if (my !== token) return
      try { ss.resume() } catch (e) {}
      list.forEach(function (c, i) {
        var u = new SpeechSynthesisUtterance(c)
        u.rate = o.rate || 1; u.pitch = 1; u.volume = 1
        if (voice) { u.voice = voice; u.lang = voice.lang } else u.lang = 'en-US'
        u.onstart = function () { started = true }
        u.onend = function () { if (my !== token) return; done++; if (done >= list.length) { clearInterval(keep); try { o.onend && o.onend() } catch (e) {} } }
        u.onerror = function (ev) { if (my !== token) return; var er = ev && ev.error; if (er === 'canceled' || er === 'interrupted') return; fail(er || 'error') }
        live.push(u)
        try { ss.speak(u) } catch (e) { fail('throw') }
      })
      /* Chrome stops long speech silently; a gentle pause/resume keeps it going */
      clearInterval(keep); keep = setInterval(function () { try { if (ss.speaking && !ss.paused) { ss.pause(); ss.resume() } } catch (e) {} }, 12000)
      /* if nothing starts within a few seconds, tell the person instead of staying silent */
      setTimeout(function () { if (my === token && !started && !ss.speaking) fail('silent') }, 3500)
    }
    /* voices can arrive late; cancel() needs a moment before speak() on Chrome/Android */
    if (!voice) pickVoice()
    if (voice || !ss.getVoices || ss.getVoices().length) setTimeout(go, 90)
    else { var tries = 0, w = setInterval(function () { tries++; if (pickVoice() || tries > 12) { clearInterval(w); setTimeout(go, 60) } }, 150) }
  }
  window.VTTS = { ok: ok, speak: speak, stop: stop, toast: toast, voice: function () { return voice } }
})()
