/* VoltCE: multiple saved licenses on the My account tab.
   LIC_TYPES lists the license types offered for each state (taken from the state prep menus; check your state board for the exact name).
   States we do not have a list for show the three common types plus Other. */
(function () {
  'use strict'
  var LIC_TYPES = {
 "Alabama": [
  "Journeyman electrician",
  "Electrical contractor"
 ],
 "Alaska": [
  "Journeyman electrician",
  "Administrator",
  "Electrical contractor"
 ],
 "Arizona": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Arkansas": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "California": [
  "Electrical contractor (CSLB C-10)",
  "Certified electrician (DLSE)",
  "General journeyman electrician (DLSE)"
 ],
 "Colorado": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Connecticut": [
  "Journeyperson (E-2)",
  "Unlimited electrical contractor (E-1)"
 ],
 "Delaware": [
  "Journeyperson",
  "Master",
  "Limited license"
 ],
 "District of Columbia": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Florida": [
  "Electrical contractor (certified)",
  "Electrical contractor (registered)"
 ],
 "Georgia": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Hawaii": [
  "Journey worker electrician",
  "Supervising electrician",
  "Electrical contractor"
 ],
 "Idaho": [
  "Journeyman electrician",
  "Electrical contractor"
 ],
 "Illinois": [
  "Chicago supervising electrician",
  "Chicago electrical contractor",
  "Journeyman electrician (local)"
 ],
 "Indiana": [
  "Local license (city or county)"
 ],
 "Iowa": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Kansas": [
  "Local license (city or county)"
 ],
 "Kentucky": [
  "Electrician (journeyman level)",
  "Master electrician",
  "Electrical contractor"
 ],
 "Louisiana": [
  "Electrical contractor (state license)",
  "Journeyman electrician (local)",
  "Master electrician (local)"
 ],
 "Maine": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Maryland": [
  "Journeyperson electrician",
  "Master electrician"
 ],
 "Massachusetts": [
  "Journeyman electrician (Class B)",
  "Master electrician (Class A)"
 ],
 "Michigan": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Minnesota": [
  "Journeyworker electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Mississippi": [
  "Electrical contractor (State Board of Contractors)",
  "Residential electrical contractor"
 ],
 "Missouri": [
  "Statewide electrical contractor",
  "Journeyman electrician (local)",
  "Master electrician (local)"
 ],
 "Montana": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Nebraska": [
  "Journeyman electrician",
  "Master electrician (Class A)",
  "Electrical contractor"
 ],
 "Nevada": [
  "Electrical contractor (C-2)",
  "Journeyman electrician (local card)"
 ],
 "New Hampshire": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "New Jersey": [
  "Journeyman electrician (Class A)",
  "Electrical contractor"
 ],
 "New Mexico": [
  "Journeyman (EE-98J)",
  "Electrical contractor (EE-98)"
 ],
 "New York": [
  "Journeyman electrician (local licenses)",
  "Master electrician (local licenses)"
 ],
 "New York City": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "North Carolina": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "North Dakota": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Ohio": [
  "Electrical contractor (state license)",
  "Journeyman electrician (local)"
 ],
 "Oklahoma": [
  "Journeyman electrician",
  "Electrical contractor"
 ],
 "Oregon": [
  "General journeyman (J)",
  "General supervising electrician (S)",
  "Limited energy technician",
  "Electrical contractor"
 ],
 "Pennsylvania": [
  "Local license (city or county)"
 ],
 "Rhode Island": [
  "Journeyperson (Class B)",
  "Electrical contractor (Class A)"
 ],
 "South Carolina": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "South Dakota": [
  "Journeyman electrician",
  "Electrical contractor"
 ],
 "Tennessee": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Texas": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor"
 ],
 "Utah": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Vermont": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Virginia": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Washington": [
  "Journeyman electrician",
  "Master and administrator",
  "Electrical contractor",
  "Specialty electrician"
 ],
 "West Virginia": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "Wisconsin": [
  "Journeyman electrician",
  "Master electrician",
  "Electrical contractor",
  "Residential journeyman",
  "Beginning electrician (apprentice)"
 ],
 "Wyoming": [
  "Journeyman electrician",
  "Master electrician"
 ],
 "NASCLA (multi-state)": [
  "Journeyman electrician",
  "Residential electrical contractor",
  "Commercial general building"
 ]
}
  var OTHER = 'Other (type it in)'
  var L = [], editing = null
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function db() { return typeof supabaseClient !== 'undefined' ? supabaseClient : null }
  function user() { return typeof currentUser !== 'undefined' ? currentUser : null }
  function box() { return document.getElementById('lic-box') }
  function fmt(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) } catch (e) { return d } }

  function load() {
    var c = db(); if (!c || !user()) return Promise.resolve()
    return Promise.resolve(c.from('user_licenses').select('*').order('is_primary', { ascending: false }).order('created_at', { ascending: true })).then(function (r) { L = (r && r.data) || []; draw() }, function () { draw() })
  }
  function typeOptions(state, cur) {
    var t = (LIC_TYPES[state] || ['Journeyman electrician', 'Master electrician', 'Electrical contractor']).concat([OTHER])
    var known = t.indexOf(cur) >= 0
    return t.map(function (x) { return '<option' + ((known ? x === cur : x === OTHER && cur) ? ' selected' : '') + '>' + esc(x) + '</option>' }).join('')
  }
  function form(l) {
    l = l || {}; var st = l.state || 'Wisconsin', known = (LIC_TYPES[st] || []).indexOf(l.license_type) >= 0
    return '<div class="lic-form card-sm" style="margin-top:10px">' +
      '<div class="lic-grid"><div><label class="form-label" for="lic-state">State</label><select class="form-select" id="lic-state" onchange="Lic.stateChanged()">' +
      Object.keys(LIC_TYPES).map(function (s) { return '<option' + (s === st ? ' selected' : '') + '>' + esc(s) + '</option>' }).join('') + '</select></div>' +
      '<div><label class="form-label" for="lic-type">License type</label><select class="form-select" id="lic-type" onchange="Lic.typeChanged()">' + typeOptions(st, l.license_type) + '</select></div></div>' +
      '<div class="form-group" id="lic-other-wrap" style="' + ((l.license_type && !known) ? '' : 'display:none') + '"><label class="form-label" for="lic-other">Your license type</label><input class="form-input" id="lic-other" maxlength="80" value="' + esc(l.license_type && !known ? l.license_type : '') + '" placeholder="Example: Residential wireman"></div>' +
      '<div class="lic-grid"><div><label class="form-label" for="lic-num">License number</label><input class="form-input" id="lic-num" maxlength="40" value="' + esc(l.license_number || '') + '" placeholder="J-123456"></div>' +
      '<div><label class="form-label" for="lic-ren">Renewal date (optional)</label><input class="form-input" id="lic-ren" type="date" value="' + esc(l.renewal_date || '') + '"></div></div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin:6px 0 10px"><input type="checkbox" id="lic-prim" ' + ((l.is_primary || !L.length) ? 'checked' : '') + ((l.is_primary) ? ' disabled' : '') + '> Make this my main license (used on your certificates)</label>' +
      '<div id="lic-msg" role="status" style="font-size:13px;margin-bottom:8px"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn-primary" style="max-width:180px" onclick="Lic.save()">' + (l.id ? 'Save changes' : 'Add license') + '</button><button class="btn-outline" onclick="Lic.cancel()">Cancel</button></div></div>'
  }
  function draw() {
    var main0 = L.filter(function (x) { return x.is_primary })[0], st0 = document.getElementById('acc-state')
    if (st0) st0.textContent = main0 ? main0.state : '\u2014'
    try { if (main0 && currentProfile && currentProfile.license_type !== 'No license yet') document.getElementById('dash-sub').textContent = currentProfile.license_type + ' \u00b7 License ' + (currentProfile.license_number || '\u2014') + ' \u00b7 ' + main0.state } catch (e) {}
    var b = box(); if (!b) return
    var h = '<style>.lic-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.lic-grid{grid-template-columns:1fr}}.lic-row{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--border)}.lic-row:first-of-type{border-top:none}.lic-b{display:inline-block;font-size:11px;padding:2px 8px;border-radius:999px;background:var(--blue-light);color:var(--blue-dark);margin-left:6px}</style>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div class="section-title" style="margin:0">My licenses</div>' + (editing === null ? '<button class="btn-outline" onclick="Lic.add()">Add a license</button>' : '') + '</div>'
    if (!L.length && editing === null) h += '<p style="font-size:13px;color:var(--muted)">No licenses saved yet. Add each license you hold, in any state.</p>'
    h += L.map(function (l) {
      if (editing === l.id) return '<div class="lic-row" style="display:block">' + form(l) + '</div>'
      return '<div class="lic-row"><div><div style="font-weight:600">' + esc(l.state) + ': ' + esc(l.license_type) + (l.is_primary ? '<span class="lic-b">Main</span>' : '') + '</div>' +
        '<div style="font-size:13px;color:var(--muted)">' + (l.license_number ? 'License ' + esc(l.license_number) : 'No number saved') + (l.renewal_date ? ' · renews ' + esc(fmt(l.renewal_date)) : '') + '</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (l.is_primary ? '' : '<button class="btn-sm" onclick="Lic.primary(\'' + l.id + '\')">Make main</button>') +
        '<button class="btn-sm" onclick="Lic.edit(\'' + l.id + '\')">Edit</button><button class="btn-sm" onclick="Lic.remove(\'' + l.id + '\')">Remove</button></div></div>'
    }).join('')
    if (editing === 'new') h += form(null)
    b.innerHTML = h
  }
  function val(id) { var e = document.getElementById(id); return e ? e.value : '' }
  function msg(t, bad) { var m = document.getElementById('lic-msg'); if (m) { m.textContent = t; m.style.color = bad ? '#9b1c13' : '#14633a' } }
  function after(r) {
    if (r && r.error) { msg(r.error.message || 'Could not save.', true); return }
    editing = null; return load().then(function () { try { refreshProfile() } catch (e) {} })
  }
  function refreshProfile() {
    var c = db(), u = user(); if (!c || !u) return
    c.from('profiles').select('*').eq('id', u.id).single().then(function (r) {
      if (!r || !r.data) return; currentProfile = r.data
      var p = r.data, el = function (i) { return document.getElementById(i) }
      if (el('acc-license')) el('acc-license').textContent = p.license_type
      if (el('acc-licnum')) el('acc-licnum').textContent = p.license_number || '\u2014'
      var main = L.filter(function (x) { return x.is_primary })[0]
      if (el('dash-sub')) el('dash-sub').textContent = p.license_type === 'No license yet' ? 'No license yet' : p.license_type + ' \u00b7 License ' + (p.license_number || '\u2014') + (main ? ' \u00b7 ' + main.state : '')
      try { Goals.setRenewal(p.renewal_date) } catch (e) {}
    })
  }
  window.Lic = {
    types: LIC_TYPES,
    mount: function () { load() },
    add: function () { editing = 'new'; draw() },
    edit: function (id) { editing = id; draw() },
    cancel: function () { editing = null; draw() },
    stateChanged: function () { var t = document.getElementById('lic-type'); if (t) t.innerHTML = typeOptions(val('lic-state'), ''); Lic.typeChanged() },
    typeChanged: function () { var w = document.getElementById('lic-other-wrap'); if (w) w.style.display = val('lic-type') === OTHER ? '' : 'none' },
    save: function () {
      var c = db(); if (!c) return
      var type = val('lic-type') === OTHER ? val('lic-other').trim() : val('lic-type')
      if (!type) return msg('Type your license type.', true)
      var num = val('lic-num').trim()
      if (num && num.replace(/[^A-Za-z0-9]/g, '').length < 3) return msg('Check the license number.', true)
      var id = editing && editing !== 'new' ? editing : null
      var prim = document.getElementById('lic-prim'); 
      c.rpc('license_save', { p_id: id, p_state: val('lic-state'), p_type: type, p_number: num, p_renewal: val('lic-ren') || null, p_primary: !!(prim && prim.checked) }).then(after, function () { msg('Connection problem. Try again.', true) })
    },
    primary: function (id) { var c = db(); if (c) c.rpc('license_make_primary', { p_id: id }).then(after) },
    remove: function (id) { var c = db(); if (!c) return; if (!confirm('Remove this license from your account?')) return; c.rpc('license_delete', { p_id: id }).then(after) }
  }
})()
