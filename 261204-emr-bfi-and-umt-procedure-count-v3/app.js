/* 261204-EMR-BFI AND UMT PROCEDURE COUNT — v3
   Prototype behaviour only. Rules (Juan, 2026-12-14; Chen's feedback 2026-12-15):
   - BFI: 3 per patient (all wounds). The tile stays enabled after 3; further BFI is not reimbursable.
   - UM Therapy: 18 per wound (all clinicians): the tile is disabled at 18. 50 per patient (all wounds, rolling 3-year
     look back): at 50 the tile stays enabled for wounds below 18; further UM Therapy is not reimbursable.
   - Each tile shows the selected wound's count and the patient total; the number that reached its limit turns red.
   - No message inside the pop-ups (Chen: it would have to be added to every procedure pop-up).
   v3 (2026-12-21): the Fluorescent Imaging tile shows the last BFI of the selected wound: "Last: mm/dd/yy" and the values
   below. Values: +Red, +Cyan (at most two; Blush will not happen, Chen and Brian 2026-12-21) or Normal (alone). Findings stand out (bold, dark);
   Normal and no BFI stay grey. A new BFI saved today replaces the last visit. Nothing is shown when there was none. */
(function () {
  var LIMIT = { bfiPatient: 3, umtWound: 18, umtPatient: 50 };
  var SITES = ['Pressure 2 : Left Arm', 'Pressure 4 : Right Ankle', 'Neoplasm : Left Chest', 'Neoplasm : Chest'];
  // Counts per wound site (index = site). Patient total = sum.
  var SCEN = {
    bfi: { within: [1, 1, 0, 0], over: [2, 1, 1, 0] },
    umt: { normal: [5, 10, 8, 9], wound: [18, 10, 6, 2], patient: [12, 17, 11, 10], both: [18, 17, 8, 7] }
  };
  // Last BFI per wound site: { v: ['red','cyan'] or ['normal'], d: 'mm/dd/yy' } or null. The demo applies one scenario to every site.
  SCEN.last = {
    none: null,
    normal: { v: ['normal'], d: '12/10/26' },
    red: { v: ['red'], d: '11/17/26' },
    redcyan: { v: ['red', 'cyan'], d: '12/03/26' }
  };
  var TODAY = ['red'];  // finding saved when the pop-up answer is No: the pop-up has no field for Red or Cyan yet
  var LABEL = { red: '+Red', cyan: '+Cyan', normal: 'Normal' };
  var state = { site: 0, bfi: SCEN.bfi.within.slice(), umt: SCEN.umt.normal.slice(), last: [null, null, null, null], pos: 'side' };

  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function todayStr() {
    var n = new Date();
    return pad(n.getMonth() + 1) + '/' + pad(n.getDate()) + '/' + String(n.getFullYear()).slice(-2);
  }
  // "Last: mm/dd/yy" with the values below; nothing when there was no BFI (the space is kept so the tile does not change height)
  // Two positions (control "Last visit position"): beside the counts (two lines) or under the title in the purple area (one line)
  function lastVisitHtml(inline) {
    var l = state.last[state.site];
    if (!l) return inline ? '' : '<span class="lv"></span>';
    var finding = l.v[0] !== 'normal';
    var vals = l.v.map(function (x) { return LABEL[x]; }).join(' ');
    // Juan's layout (2026-12-21): "Last: mm/dd/yy" on the first line, the values on the second; inline: all on one line
    return '<span class="lv' + (inline ? ' lv-inline' : '') + (finding ? ' finding' : '') + '"><span class="lv-label">Last: ' + l.d + '</span><span class="lv-val">' + vals + '</span></span>';
  }

  function bfiModel() {
    var w = state.bfi[state.site], p = sum(state.bfi);
    return { w: w, p: p, disabled: false, warn: p >= LIMIT.bfiPatient };
  }
  function umtModel() {
    var w = state.umt[state.site], p = sum(state.umt);
    var wl = w >= LIMIT.umtWound, pl = p >= LIMIT.umtPatient;
    return { w: w, p: p, wl: wl, pl: pl, disabled: wl, warn: pl && !wl };
  }

  // ---------- Tooltip copy ----------
  // v2 copy: Chen's two lines in every state (2026-12-15), with the 3-year look back added to the UM Therapy patient line
  // (Juan). When the number is red, one consequence line goes first; a disabled UM Therapy tile gives its reason first.
  function bfiTip() {
    var m = bfiModel();
    var h = '';
    if (m.warn) h += '<p class="tip-warn"><b>Not reimbursable.</b> You won’t be paid for another one.</p>';
    h += '<p>Lifetime of the wound</p>';
    h += '<p>Patient level procedure threshold is ' + LIMIT.bfiPatient + '</p>';
    return h;
  }
  function umtTip() {
    var m = umtModel();
    var h = '';
    if (m.wl) h += '<p class="tip-warn"><b>Unavailable.</b> This wound has reached the limit of ' + LIMIT.umtWound + ' UM Therapy procedures.</p>';
    else if (m.pl) h += '<p class="tip-warn"><b>Not reimbursable.</b> You won’t be paid for another one.</p>';
    h += '<p>Wound threshold is for lifetime of the wound</p>';
    h += '<p>Patient level procedure threshold is ' + LIMIT.umtPatient + ' for a rolling 3-year look back period</p>';
    return h;
  }
  var TIPS = { bfi: bfiTip, umt: umtTip, stat: function () { return '<p>Lifetime of the wound</p>'; } };

  // ---------- Tiles ----------
  function infoBtn(kind, warn) {
    return '<button type="button" class="info-btn' + (warn ? ' warn' : '') + '" data-tip="' + kind + '" aria-label="More information"><span class="mi">info</span></button>';
  }
  function tileByName(name) {
    var found = null;
    document.querySelectorAll('.tile').forEach(function (t) {
      if (t.querySelector('.tile-top').textContent.trim() === name) found = t;
    });
    return found;
  }
  var bfiTile = tileByName('Fluorescent Imaging');
  var umtTile = tileByName('UM Therapy');
  // Wrap the BFI title text so a line can sit under it (position "Under title")
  var bfiTop = bfiTile.querySelector('.tile-top');
  var bfiName = bfiTop.lastChild;
  var tt = document.createElement('span');
  tt.className = 'tt';
  tt.innerHTML = '<span class="tt-name">Fluorescent Imaging</span><span class="tt-slot"></span>';
  bfiTop.replaceChild(tt, bfiName);

  function renderTiles() {
    hideTip();
    var b = bfiModel();
    bfiTop.querySelector('.tt-slot').innerHTML = state.pos === 'top' ? lastVisitHtml(true) : '';
    bfiTile.querySelector('.tile-counts').innerHTML = (state.pos === 'top' ? '' : lastVisitHtml(false)) +
      '<span class="cnt"><i>Wound</i><b>' + pad(b.w) + '</b></span><span class="vr"></span>' +
      '<span class="last"><span class="cnt' + (b.warn ? ' warn' : '') + '"><i>Patient</i><b>' + pad(b.p) + '</b></span>' + infoBtn('bfi', b.warn) + '</span>';

    var u = umtModel();
    umtTile.querySelector('.tile-counts').innerHTML =
      '<span class="cnt"><i>Wound</i><b>' + pad(u.w) + '</b></span><span class="vr"></span>' +
      '<span class="last"><span class="cnt' + (u.warn ? ' warn' : '') + '"><i>Patient</i><b>' + pad(u.p) + '</b></span>' + infoBtn('umt', u.warn) + '</span>';
    umtTile.classList.toggle('disabled', u.disabled);
    umtTile.setAttribute('aria-disabled', u.disabled ? 'true' : 'false');
    umtTile.tabIndex = u.disabled ? -1 : 0;
  }

  // Tile count markup is replaced on every render, so make the two tiles interactive once
  [['bfi', bfiTile], ['umt', umtTile]].forEach(function (p) {
    var t = p[1];
    t.setAttribute('role', 'button');
    t.tabIndex = 0;
    t.addEventListener('click', function (e) {
      if (e.target.closest('.info-btn, .tile-btn')) return;
      openModal(p[0]);
    });
    t.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === t) { e.preventDefault(); openModal(p[0]); }
    });
  });

  // ---------- Tooltip (hover, keyboard focus, tap) ----------
  var tip = document.getElementById('tip');
  var tipFor = null;
  function showTip(btn) {
    tip.innerHTML = TIPS[btn.getAttribute('data-tip')]();
    tip.hidden = false;
    var r = btn.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var top = r.top - h - 8;
    if (top < 8) top = r.bottom + 8;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    if (tipFor && tipFor !== btn) tipFor.removeAttribute('aria-describedby');
    tipFor = btn; btn.setAttribute('aria-describedby', 'tip');
  }
  function hideTip() {
    tip.hidden = true;
    if (tipFor) { tipFor.removeAttribute('aria-describedby'); tipFor = null; }
  }
  document.addEventListener('mouseover', function (e) { var b = e.target.closest('.info-btn'); if (b) showTip(b); });
  document.addEventListener('mouseout', function (e) { if (e.target.closest('.info-btn')) hideTip(); });
  document.addEventListener('focusin', function (e) { var b = e.target.closest && e.target.closest('.info-btn'); if (b) showTip(b); });
  document.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('.info-btn')) hideTip(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.info-btn');
    if (b) { e.stopPropagation(); if (tipFor === b && !tip.hidden) { /* hover already opened it; keep it for touch */ } else showTip(b); }
    else hideTip();
  });

  // ---------- Pop-ups ----------
  var openProc = null, opener = null;
  function openModal(proc) {
    var m = proc === 'bfi' ? bfiModel() : umtModel();
    if (m.disabled) return;
    var bg = document.getElementById('modal-' + proc);
    opener = document.activeElement;
    // fresh form each time
    bg.querySelectorAll('input[type="radio"]').forEach(function (i) { i.checked = false; });
    bg.querySelectorAll('textarea, select, input[type="text"]').forEach(function (i) { i.value = ''; });
    bg.querySelectorAll('.count .n').forEach(function (n) { n.textContent = '0'; });
    bg.hidden = false;
    openProc = proc;
    bg.querySelector('.modal').focus();
  }
  function closeModal() {
    if (!openProc) return;
    document.getElementById('modal-' + openProc).hidden = true;
    openProc = null;
    if (opener && opener.focus) opener.focus();
  }
  document.querySelectorAll('.modal-bg').forEach(function (bg) {
    bg.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeModal();
      if (e.target.closest('[data-save]')) {
        if (openProc === 'bfi') {
          // Today's BFI replaces the last visit: "Normal Fluorescence? Yes" saves Normal; "No" (or unanswered) saves +Red
          var yes = document.querySelector('#modal-bfi input[name="bfi-normal"]').checked;
          state.last[state.site] = { v: yes ? ['normal'] : TODAY.slice(), d: todayStr() };
        }
        state[openProc][state.site] += 1; closeModal(); renderTiles();
      }
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (openProc) closeModal(); else hideTip(); }
  });
  document.querySelectorAll('textarea[data-count]').forEach(function (ta) {
    ta.addEventListener('input', function () { ta.parentNode.querySelector('.count .n').textContent = ta.value.length; });
  });

  // ---------- Wound sites ----------
  var siteItems = document.querySelectorAll('.site-list li');
  function selectSite(i) {
    state.site = i;
    siteItems.forEach(function (li, k) { li.classList.toggle('active', k === i); });
    document.getElementById('wound-title').textContent = 'Site ' + (i + 1) + ' - ' + SITES[i];
    renderTiles();
  }
  siteItems.forEach(function (li, k) { li.addEventListener('click', function () { selectSite(k); }); });

  // ---------- Prototype controls ----------
  function setDemo(group, val) {
    document.querySelectorAll('.demo-btn[data-set="' + group + '"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-val') === val); });
    if (group === 'pos') { state.pos = val; renderTiles(); return; }
    if (group === 'hl') { document.body.setAttribute('data-hl', val); return; }
    if (group === 'last') {
      var l = SCEN.last[val];
      state.last = [0, 1, 2, 3].map(function () { return l && { v: l.v.slice(), d: l.d }; });
    } else state[group] = SCEN[group][val].slice();
    selectSite(0);
  }
  document.querySelectorAll('.demo-btn').forEach(function (b) {
    b.addEventListener('click', function () { setDemo(b.getAttribute('data-set'), b.getAttribute('data-val')); });
  });

  // Start state, optionally from the address (?bfi=over&umt=patient&warn=popup&site=1&open=umt)
  var q = new URLSearchParams(location.search);
  renderTiles();
  ['bfi', 'umt'].forEach(function (g) { var v = q.get(g); if (v && SCEN[g][v]) setDemo(g, v); });
  if (q.get('last') && q.get('last') in SCEN.last) setDemo('last', q.get('last'));
  if (q.get('hl')) setDemo('hl', q.get('hl'));
  if (q.get('pos') === 'top') setDemo('pos', 'top');
  if (q.get('site')) selectSite(Math.min(3, Math.max(0, +q.get('site') - 1)));
  if (q.get('open') === 'bfi' || q.get('open') === 'umt') openModal(q.get('open'));
})();
