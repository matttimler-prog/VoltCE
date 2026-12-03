/* VoltCE labs: shared PDF download and print. LabPDF.save(opts) makes a real .pdf file, LabPDF.print(opts) opens a print view.
   opts: { name:'file-name', title:'Heading', sub:'one line under it', svg:'<svg ...>' (optional diagram),
           tables:[{ h:'Section heading', head:['Col',...], rows:[[...],...], widths:[weights] }], notes:['paragraph', ...] } */
(function (root) {
  'use strict'
  var JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
  var loading = null
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }
  function slug(s) { return String(s || 'voltce').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'voltce' }
  function loadLib() {
    if (root.jspdf && root.jspdf.jsPDF) return Promise.resolve(root.jspdf.jsPDF)
    if (loading) return loading
    loading = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = JSPDF; s.onload = function () { root.jspdf && root.jspdf.jsPDF ? ok(root.jspdf.jsPDF) : bad(new Error('pdf library missing')) }
      s.onerror = function () { loading = null; bad(new Error('Could not load the PDF library. Check your connection.')) }; document.head.appendChild(s)
    })
    return loading
  }
  function svgSize(svg) {
    var tag = (/<svg[^>]*>/.exec(svg) || [''])[0], m = /viewBox="\s*[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(tag), w = /\swidth="([\d.]+)(px)?"/.exec(tag), h = /\sheight="([\d.]+)(px)?"/.exec(tag)
    return { w: +(m ? m[1] : w ? w[1] : 1000), h: +(m ? m[2] : h ? h[1] : 700) }
  }
  function rasterize(svg, scale) {
    return new Promise(function (ok, bad) {
      var sz = svgSize(svg), img = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
      img.width = sz.w; img.height = sz.h
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = Math.round(sz.w * scale); c.height = Math.round(sz.h * scale)
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height)
        URL.revokeObjectURL(url); ok({ canvas: c, w: sz.w, h: sz.h })
      }
      img.onerror = function () { URL.revokeObjectURL(url); bad(new Error('Could not draw the diagram.')) }; img.src = url
    })
  }
  function cap(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1) + '…' : s }

  function build(JsPDF, opts, ras) {
    var wide = ras && ras.w > ras.h * 1.25
    var doc = new JsPDF({ unit: 'pt', format: 'letter', orientation: wide ? 'landscape' : 'portrait' })
    var PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight(), M = 36, UW = PW - 2 * M, y = M, page = 1
    function footer() { doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120); doc.text('VoltCE · voltceu.com · teaching tool, check against the current code and your inspector', M, PH - 18); doc.text('Page ' + page, PW - M, PH - 18, { align: 'right' }) }
    function newPage() { footer(); doc.addPage(); page++; y = M }
    function need(h) { if (y + h > PH - 36) newPage() }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(18, 64, 138); doc.text(cap(opts.title || 'VoltCE', 70), M, y + 14); y += 22
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(90); doc.text(cap((opts.sub ? opts.sub + ' · ' : '') + today(), 130), M, y + 8); y += 18
    if (ras) {
      var avail0 = PH - 36 - y, k = Math.min(UW / ras.w, 1.2), fit = avail0 / ras.h; if (ras.h * k > avail0 && fit >= 0.55) k = fit
      var imgW = ras.w * k, imgX = M + (UW - imgW) / 2, totalPt = ras.h * k, rowsDone = 0
      while (rowsDone < ras.h * 1) {
        var avail = PH - 36 - y, takePt = Math.min(totalPt - rowsDone * k, avail)
        if (takePt < 40 && totalPt - rowsDone * k > 40) { newPage(); continue }
        var srcH = Math.min(ras.h - rowsDone, takePt / k), sc = ras.canvas.width / ras.w
        var part = document.createElement('canvas'); part.width = ras.canvas.width; part.height = Math.max(1, Math.round(srcH * sc))
        part.getContext('2d').drawImage(ras.canvas, 0, Math.round(rowsDone * sc), ras.canvas.width, part.height, 0, 0, part.width, part.height)
        doc.addImage(part.toDataURL('image/jpeg', 0.9), 'JPEG', imgX, y, imgW, part.height / sc * k)
        y += part.height / sc * k + 8; rowsDone += srcH
        if (rowsDone < ras.h - 0.5) newPage()
      }
    }
    ;(opts.tables || []).forEach(function (t) {
      if (!t.rows || !t.rows.length) return
      need(60); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(20, 32, 44); doc.text(t.h || '', M, y + 10); y += 18
      var n = (t.head || t.rows[0]).length, wts = t.widths && t.widths.length === n ? t.widths : (function () { var a = []; for (var i = 0; i < n; i++) { var m = (t.head ? String(t.head[i]).length : 4); t.rows.forEach(function (r) { m = Math.max(m, Math.min(40, String(r[i] == null ? '' : r[i]).length)) }); a.push(Math.max(4, m)) } return a })()
      var tot = wts.reduce(function (a, b) { return a + b }, 0), cw = wts.map(function (w) { return UW * w / tot }), xs = [], acc = M
      cw.forEach(function (w) { xs.push(acc); acc += w })
      function row(cells, head) {
        doc.setFont('helvetica', head ? 'bold' : 'normal'); doc.setFontSize(9)
        var lines = cells.map(function (c, i) { return doc.splitTextToSize(String(c == null ? '' : c), cw[i] - 8) }), h = Math.max.apply(null, lines.map(function (l) { return l.length })) * 11 + 6
        need(h); if (head) { doc.setFillColor(238, 243, 250); doc.rect(M, y, UW, h, 'F') }
        doc.setTextColor(head ? 60 : 20); lines.forEach(function (l, i) { doc.text(l, xs[i] + 4, y + 11) })
        doc.setDrawColor(210); doc.line(M, y + h, M + UW, y + h); y += h
      }
      if (t.head) row(t.head, true)
      t.rows.forEach(function (r) { row(r, false) })
      y += 14
    })
    ;(opts.notes || []).forEach(function (p) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(70)
      doc.splitTextToSize(String(p), UW).forEach(function (l) { need(12); doc.text(l, M, y + 9); y += 12 }); y += 4
    })
    footer()
    return doc
  }

  function save(opts) {
    var job = opts.svg ? rasterize(opts.svg, 2) : Promise.resolve(null)
    return Promise.all([loadLib(), job]).then(function (r) {
      var doc = build(r[0], opts, r[1]); doc.save((opts.name ? slug(opts.name) : slug(opts.title)) + '.pdf')
    }).catch(function (e) { try { alert(e && e.message || 'Could not make the PDF.') } catch (x) { } })
  }
  function bytes(opts) { /* for tests: resolves an ArrayBuffer */
    var job = opts.svg ? rasterize(opts.svg, 2) : Promise.resolve(null)
    return Promise.all([loadLib(), job]).then(function (r) { return build(r[0], opts, r[1]).output('arraybuffer') })
  }
  function printView(opts) {
    var w = window.open('', '_blank'); if (!w) { try { alert('Allow pop-ups to print.') } catch (e) { } return }
    var job = opts.svg ? rasterize(opts.svg, 2) : Promise.resolve(null)
    job.then(function (ras) {
      var h = '<!doctype html><meta charset="utf-8"><title>' + esc(opts.title) + '</title><style>@page{margin:14mm}body{font:12px system-ui,sans-serif;color:#14202c;margin:0}h1{font-size:20px;color:#12408a;margin:0 0 2px}.sub{color:#56636f;font-size:11px;margin-bottom:12px}img{max-width:100%;height:auto;display:block;margin:0 0 14px}h2{font-size:14px;margin:16px 0 6px;break-after:avoid}table{border-collapse:collapse;width:100%;margin-bottom:10px}th,td{border-bottom:1px solid #d5dbe1;text-align:left;padding:4px 6px;font-size:11px;vertical-align:top}th{background:#eef3fa}tr{break-inside:avoid}p{font-size:11px;color:#46535f}.ft{margin-top:16px;font-size:10px;color:#788490}</style>'
      h += '<h1>' + esc(opts.title) + '</h1><div class="sub">' + esc((opts.sub ? opts.sub + ' · ' : '') + today()) + '</div>'
      if (ras) h += '<img alt="' + esc(opts.title) + '" src="' + ras.canvas.toDataURL('image/png') + '">'
      ;(opts.tables || []).forEach(function (t) {
        if (!t.rows || !t.rows.length) return
        h += '<h2>' + esc(t.h || '') + '</h2><table>' + (t.head ? '<thead><tr>' + t.head.map(function (c) { return '<th>' + esc(c) + '</th>' }).join('') + '</tr></thead>' : '') + '<tbody>' + t.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>' }).join('') + '</tr>' }).join('') + '</tbody></table>'
      })
      ;(opts.notes || []).forEach(function (p) { h += '<p>' + esc(p) + '</p>' })
      h += '<div class="ft">VoltCE · voltceu.com · teaching tool, check against the current code and your inspector</div>'
      w.document.open(); w.document.write(h); w.document.close()
      var go = function () { try { w.focus(); w.print() } catch (e) { } }
      var im = w.document.querySelector('img'); if (im && !im.complete) im.onload = function () { setTimeout(go, 100) }; else setTimeout(go, 250)
    }).catch(function () { try { w.close() } catch (e) { } })
  }
  function csvRows(text) {
    var rows = [], cur = [], f = '', q = false, i, c
    for (i = 0; i < text.length; i++) {
      c = text[i]
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
      else if (c === '"') q = true
      else if (c === ',') { cur.push(f); f = '' }
      else if (c === '\n') { cur.push(f); rows.push(cur); cur = []; f = '' }
      else if (c !== '\r') f += c
    }
    if (f || cur.length) { cur.push(f); rows.push(cur) }
    return rows
  }
  root.LabPDF = { save: save, print: printView, bytes: bytes, csvRows: csvRows }
})(typeof self !== 'undefined' ? self : this)
