// Public share page for a Daily Five score: /s/<token>
// Serves Open Graph tags so the link previews well, then sends people to the home page to play.
const SUPABASE_URL = 'https://dbgyhqzvkywaildkntoa.supabase.co'
const ANON = 'sb_publishable_53JBBNhFeqg2Qmy2TkdWrw_t3fi0XOB'
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

module.exports = async (req, res) => {
  const raw = String((req.query && req.query.t) || '')
  const token = /^[a-f0-9]{64}$/.test(raw) ? raw : ''
  let info = { status: 'none' }
  if (token) {
    try {
      const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/share_get', {
        method: 'POST',
        headers: { apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_token: token })
      })
      if (r.ok) info = await r.json()
    } catch (e) { /* fall through to the neutral card */ }
  }
  const ok = info && info.status === 'ok'
  const correct = ok ? Math.max(0, Math.min(5, parseInt(info.correct, 10) || 0)) : null
  const secs = ok && info.elapsed_ms ? Math.round(info.elapsed_ms / 1000) : null
  const title = ok ? correct + '/5' + (secs ? ' in ' + secs + ' seconds' : '') + '. Can you beat me?' : 'Can you go 5 for 5?'
  const desc = ok ? 'Five electrician exam questions a day on VoltCE. Free, no sign-up to play.' : 'Five free electrician exam questions every day. Answers and explanations included. No sign-up to play.'
  const img = 'https://voltceu.com/share-og/' + (ok ? 'score-' + correct : 'score-invite') + '.png'
  const dest = token && ok ? '/?s=' + token : '/'
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + esc(title) + ' | VoltCE</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="' + esc(desc) + '">' +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="VoltCE"><meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '"><meta property="og:image" content="' + img + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta property="og:url" content="https://voltceu.com/s/' + (token || '') + '"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:image" content="' + img + '">' +
    '<meta http-equiv="refresh" content="0;url=' + dest + '"></head><body style="font-family:system-ui,sans-serif;background:#0b1626;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px">' +
    '<div><h1 style="font-size:32px;margin:0 0 10px">' + esc(title) + '</h1><p style="opacity:.8;margin:0 0 18px">' + esc(desc) + '</p><a href="' + dest + '" style="background:#f5b301;color:#111;padding:14px 22px;border-radius:10px;font-weight:700;text-decoration:none">Start today\'s five</a></div>' +
    '<script>location.replace(' + JSON.stringify(dest) + ')</script></body></html>'
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.status(200).send(html)
}
