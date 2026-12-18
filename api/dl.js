// Gated PDF download: /api/dl?sku=<sku>  with  Authorization: Bearer <Supabase access token>
// or, for the link in the buyer's email: /api/dl?sku=<sku>&t=<private token from the purchase>
// The files in private-files/ are AES-256-GCM encrypted. The key is the VOLTCE_PDF_KEY env var (never in the repo).
// Access is decided by the database: pdf_can(sku) runs as the signed-in buyer and checks their paid purchases;
// pdf_can_token(sku, token) checks the unguessable token that was emailed with the purchase.
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const SUPABASE_URL = 'https://dbgyhqzvkywaildkntoa.supabase.co'
const ANON = 'sb_publishable_53JBBNhFeqg2Qmy2TkdWrw_t3fi0XOB'
const FILES = {
  major: 'VoltCE_Flashcards_1_Major_Articles.pdf',
  remaining: 'VoltCE_Flashcards_2_Remaining_Articles.pdf',
  formulas: 'VoltCE_Flashcards_3_Formulas_and_Theory.pdf',
  journeyman: 'VoltCE_Flashcards_4_Journeyman_100_Questions.pdf',
  master: 'VoltCE_Flashcards_5_Master_100_Questions.pdf',
  calcs: 'VoltCE_Flashcards_6_Calculations_100.pdf',
  quickfinder: 'VoltCE_Quick_Finder_v2.pdf'
}

function fail(res, code, msg) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(code).json({ error: msg })
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return fail(res, 405, 'Use GET.')
  const sku = String((req.query && req.query.sku) || '')
  if (!Object.prototype.hasOwnProperty.call(FILES, sku)) return fail(res, 404, 'Unknown file.')
  const tok = String((req.query && req.query.t) || '')
  const byToken = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tok)
  const m = /^Bearer\s+([A-Za-z0-9._-]{20,4096})$/.exec(String(req.headers.authorization || ''))
  if (!byToken && !m) return fail(res, 401, 'Sign in to download.')
  const b64 = process.env.VOLTCE_PDF_KEY || ''
  const key = Buffer.from(b64, 'base64')
  if (key.length !== 32) return fail(res, 503, 'Downloads are not configured yet.')

  let allowed = false
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + (byToken ? 'pdf_can_token' : 'pdf_can'), {
      method: 'POST',
      headers: { apikey: ANON, Authorization: 'Bearer ' + (byToken ? ANON : m[1]), 'Content-Type': 'application/json' },
      body: JSON.stringify(byToken ? { p_sku: sku, p_token: tok.toLowerCase() } : { p_sku: sku })
    })
    if (r.status === 401 || r.status === 403) return fail(res, 401, 'Your sign-in expired. Sign in again.')
    if (!r.ok) return fail(res, 502, 'Could not check your purchase. Try again.')
    allowed = (await r.json()) === true
  } catch (e) {
    return fail(res, 502, 'Could not check your purchase. Try again.')
  }
  if (!allowed) return fail(res, 403, byToken ? 'This download link is not valid, or the purchase was refunded.' : 'This download is not on your account. If you just paid, sign in with the email you paid with and try again in a minute.')

  let pdf
  try {
    const blob = fs.readFileSync(path.join(process.cwd(), 'private-files', sku + '.enc'))
    const iv = blob.subarray(0, 12), tag = blob.subarray(blob.length - 16), body = blob.subarray(12, blob.length - 16)
    const d = crypto.createDecipheriv('aes-256-gcm', key, iv)
    d.setAAD(Buffer.from(sku))
    d.setAuthTag(tag)
    pdf = Buffer.concat([d.update(body), d.final()])
  } catch (e) {
    return fail(res, 500, 'Could not prepare the file. Please email matttimler@gmail.com.')
  }
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename="' + FILES[sku] + '"')
  res.setHeader('Content-Length', String(pdf.length))
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  res.status(200).send(pdf)
}
