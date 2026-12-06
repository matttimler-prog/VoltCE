// Validates every parts-*.js module: schema, svg well-formedness, part ids vs svg, calc/draw run, tour focus ids, quiz answers.
const fs = require('fs'), path = require('path'), vm = require('vm')
const root = path.join(__dirname, '..')
const ctx = { console, performance: { now: () => 0 }, window: {} }; ctx.self = ctx; ctx.window = ctx
vm.createContext(ctx)
vm.runInContext(fs.readFileSync(path.join(root, 'parts-core.js'), 'utf8'), ctx)
const only = process.argv[2]
const files = fs.readdirSync(root).filter(f => /^parts-.*\.js$/.test(f) && f !== 'parts-core.js' && (!only || f.includes(only)))
files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }))
const P = ctx.PARTS; let bad = 0, n = 0
const fail = (c, m) => { bad++; console.log('FAIL', c.id, m) }
P.list.forEach(c => {
  n++
  ;['id', 'group', 'name', 'tag', 'svg'].forEach(k => { if (!c[k]) fail(c, 'missing ' + k) })
  if (!/^<svg[^>]*viewBox="0 0 \d+ \d+"/.test(c.svg || '')) fail(c, 'svg needs viewBox')
  const open = ((c.svg || '').match(/<(g|svg|defs|marker|clipPath|linearGradient|radialGradient|pattern|mask)\b/g) || []).length, close = ((c.svg || '').match(/<\/(g|svg|defs|marker|clipPath|linearGradient|radialGradient|pattern|mask)>/g) || []).length
  if (open !== close) fail(c, 'unbalanced group/svg tags ' + open + '/' + close)
  if ((c.svg.match(/<script|onclick=|onload=/i))) fail(c, 'script/handler in svg')
  const ids = [...(c.svg || '').matchAll(/data-p="([^"]+)"/g)].map(m => m[1]), uniq = new Set(ids)
  if (uniq.size !== ids.length) fail(c, 'duplicate data-p')
  if (c.parts.length < 4) fail(c, 'needs at least 4 parts')
  c.parts.forEach(p => { if (!uniq.has(p.id)) fail(c, 'part ' + p.id + ' has no data-p group'); ['name', 'what', 'does'].forEach(k => { if (!p[k]) fail(c, 'part ' + p.id + ' missing ' + k) }) })
  ids.forEach(i => { if (!c.parts.some(p => p.id === i)) fail(c, 'data-p ' + i + ' not in parts') })
  if (c.controls.length && typeof c.calc !== 'function') fail(c, 'controls need calc')
  const v = P.defaults(c); let res
  try { res = c.calc ? c.calc(v) : { rows: [] } } catch (e) { fail(c, 'calc threw ' + e.message) }
  if (res && (!Array.isArray(res.rows) || !res.rows.length) && c.calc) fail(c, 'calc returned no rows')
  c.controls.forEach(k => { const lo = k.type === 'select' ? k.opts[0][0] : k.min, hi = k.type === 'select' ? k.opts[k.opts.length - 1][0] : k.max
    ;[lo, hi].forEach(x => { try { const vv = Object.assign({}, v, { [k.id]: x }); const r = c.calc(vv); JSON.stringify(r.rows).includes('NaN') && fail(c, 'NaN at ' + k.id + '=' + x) } catch (e) { fail(c, 'calc threw at ' + k.id + '=' + x + ': ' + e.message) } }) })
  if (c.tour.length < 5) fail(c, 'tour needs at least 5 steps')
  c.tour.forEach((t, i) => { if (!t.title || !t.text || t.text.length < 60) fail(c, 'tour step ' + i + ' thin'); (t.focus || []).forEach(f => { if (!uniq.has(f)) fail(c, 'tour focus ' + f + ' unknown') }) })
  if (c.formulas.length < 3) fail(c, 'needs at least 3 formulas')
  if (c.variations.length < 3) fail(c, 'needs at least 3 variations')
  if (c.field.length < 4) fail(c, 'needs at least 4 field tips')
  if (c.quiz.length < 3) fail(c, 'needs at least 3 quiz questions')
  c.quiz.forEach((q, i) => { if (!(q.a >= 0 && q.a < q.opts.length) || !q.why) fail(c, 'quiz ' + i + ' bad') })
  if (!c.refs.length) fail(c, 'needs refs (sources you used)')
  if (!c.assume.length) fail(c, 'needs assume notes')
  c.variations.forEach(vr => { if (vr.set) Object.keys(vr.set).forEach(k => { if (!c.controls.some(x => x.id === k)) fail(c, 'variation set key ' + k + ' not a control') }) })
})
console.log(bad ? bad + ' problems in ' + n + ' components' : 'ALL PASS (' + n + ' components)')
process.exit(bad ? 1 : 0)
