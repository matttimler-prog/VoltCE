/* Privacy, terms and refund pages. The text lives in legal/*.md; this turns it into HTML. */
(function () {
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
  var inl = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/[\w.]+@voltceu\.com/g, '<a href="mailto:$&">$&</a>') }
  function html(md) {
    var out = [], L = md.split('\n'), i = 0
    while (i < L.length) {
      var l = L[i]
      if (/^# /.test(l)) out.push('<h1>' + inl(l.slice(2)) + '</h1>')
      else if (/^## /.test(l)) out.push('<h2>' + inl(l.slice(3)) + '</h2>')
      else if (/^- /.test(l)) { var li = ''; while (/^- /.test(L[i] || '')) li += '<li>' + inl(L[i++].slice(2)) + '</li>'; out.push('<ul>' + li + '</ul>'); continue }
      else if (/^\|/.test(l)) {
        var r = []; while (/^\|/.test(L[i] || '')) r.push(L[i++].split('|').slice(1, -1).map(function (c) { return inl(c.trim()) }))
        out.push('<table><thead><tr><th>' + r[0].join('</th><th>') + '</th></tr></thead><tbody>' + r.slice(2).map(function (c) { return '<tr><td>' + c.join('</td><td>') + '</td></tr>' }).join('') + '</tbody></table>'); continue
      } else if (l.trim()) out.push('<p>' + inl(l) + '</p>')
      i++
    }
    return out.join('')
  }
  window.Legal = { html: html, show: function (id, root) {
    if (root.dataset.on) return
    fetch('/legal/' + id + '.md').then(function (r) { if (!r.ok) throw 0; return r.text() }).then(function (t) { root.innerHTML = html(t); root.dataset.on = 1 })
      .catch(function () { root.innerHTML = '<p>Could not load this page. Reload to try again, or email <a href="mailto:help@voltceu.com">help@voltceu.com</a>.</p>' })
  } }
})()
