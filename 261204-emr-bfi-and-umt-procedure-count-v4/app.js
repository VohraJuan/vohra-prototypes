/* 261204-EMR-BFI AND UMT PROCEDURE COUNT — v4
   Prototype behaviour only. Rules from the implementation user stories (received 2026-12-22; Procedures subtab, Web EMR):
   - BFI: config BFIPatientLevelThreshold (default 3). 0 = one count "BFI". Above 0 = "Wound" (whole wound life, no limit, tile never
     disabled) and "Patient" (all wounds). The patient count is red when it reaches the threshold; then the wound count is red too.
   - UM Therapy: config UMTPatientLevelThreshold (default 37). 0 = one count "Team". Above 0 = "Wound" and "Patient".
     Wound limit 18: the tile is disabled at 18. Wound colour: 0-11 green, 12-17 yellow (flat fee), 18 red. Patient red overrides the
     wound colour (the wound count turns red, the tile stays enabled below 18).
   - UMTAllowedWeeks (default 26), per wound: if the first UM Therapy on the wound is more than 26 weeks before the date of service
     (today in this prototype), the tile is disabled and its hover says "UMT reached 26 weeks limit". 0 turns the rule off.
   - No reimbursement text in tooltips or pop-ups (Chen, 2026-12-22): red already means "not reimbursed" for other procedures.
   Last BFI on the Fluorescent Imaging tile (no user story yet): "Latest: mm/dd/yy" and the findings below; Vishal chose the position
   beside the counts and the blue tint (2026-12-22). The label is "Latest:" (Juan, 2026-12-22; Vishal wanted a word that says "most recent"); to confirm with Chen. */
(function () {
  var LIMIT = { umtWound: 18, umtYellow: 12, umtWeeks: 26 };
  var cfg = { bfi: 3, umt: 37 };   // config values; 0 = one count
  var SITES = ['Pressure 2 : Left Arm', 'Pressure 4 : Right Ankle', 'Neoplasm : Left Chest', 'Neoplasm : Chest'];
  // Counts per wound site (index = site). Patient total = sum.
  var SCEN = {
    bfi: { within: [1, 1, 0, 0], limit: [1, 1, 1, 0], over: [2, 1, 1, 0] },
    umt: {
      normal: [5, 12, 8, 9],       // 34: site 1 green, site 2 yellow
      yellow: [12, 10, 6, 2],      // 30
      wound: [18, 10, 6, 2],       // 36: site 1 red and disabled
      patient: [12, 17, 3, 5],     // 37: patient red, wound counts red even below 18
      weeks: [5, 12, 8, 9]         // counts as Normal; site 1 is past 26 weeks
    }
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
  var state = { site: 0, bfi: SCEN.bfi.within.slice(), umt: SCEN.umt.normal.slice(), weeks: [false, false, false, false], last: [null, null, null, null] };

  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function todayStr() {
    var n = new Date();
    return pad(n.getMonth() + 1) + '/' + pad(n.getDate()) + '/' + String(n.getFullYear()).slice(-2);
  }
  // "Latest: mm/dd/yy" with the findings below; nothing when there was no BFI (the space is kept so the tile does not change height)
  function lastVisitHtml() {
    var l = state.last[state.site];
    if (!l) return '<span class="lv"></span>';
    var finding = l.v[0] !== 'normal';
    var vals = l.v.map(function (x) { return LABEL[x]; }).join(' ');
    return '<span class="lv' + (finding ? ' finding' : '') + '"><span class="lv-label">Latest: ' + l.d + '</span><span class="lv-val">' + vals + '</span></span>';
  }

  function bfiModel() {
    var w = state.bfi[state.site], p = sum(state.bfi);
    var single = cfg.bfi === 0;
    var pRed = !single && p >= cfg.bfi;
    return { w: w, p: p, single: single, pRed: pRed, wRed: pRed, disabled: false };
  }
  function umtModel() {
    var w = state.umt[state.site], p = sum(state.umt);
    var single = cfg.umt === 0;
    var wl = w >= LIMIT.umtWound;
    var pRed = !single && p >= cfg.umt;
    var weeks = state.weeks[state.site];
    // wound colour: red at 18 or when the patient count is red (overrides), yellow 12-17, otherwise the normal green
    var wColor = (wl || pRed) ? 'red' : (w >= LIMIT.umtYellow ? 'yellow' : 'green');
    return { w: w, p: p, single: single, wl: wl, pRed: pRed, weeks: weeks, wColor: wColor, disabled: wl || weeks };
  }

  // ---------- Tooltip copy ----------
  // From the user stories: "Lifetime of the wound" and "Patient level procedure threshold is N" (N from the config).
  // No line about reimbursement (Chen, 2026-12-22).
  function bfiTip() {
    var h = '<p>Lifetime of the wound</p>';
    if (cfg.bfi > 0) h += '<p>Patient level procedure threshold is ' + cfg.bfi + '</p>';
    return h;
  }
  function umtTip() {
    var h = '<p>Lifetime of the wound</p>';
    if (cfg.umt > 0) h += '<p>Patient level procedure threshold is ' + cfg.umt + '</p>';
    return h;
  }
  var TIPS = { bfi: bfiTip, umt: umtTip, stat: function () { return '<p>Lifetime of the wound</p>'; } };

  // ---------- Tiles ----------
  function infoBtn(kind, warn) {
    return '<button type="button" class="info-btn' + (warn ? ' warn' : '') + '" data-tip="' + kind + '" aria-label="More information"><span class="mi">info</span></button>';
  }
  function cnt(label, n, color) {
    return '<span class="cnt' + (color === 'red' ? ' warn' : color === 'yellow' ? ' yel' : '') + '"><i>' + label + '</i><b>' + pad(n) + '</b></span>';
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

  function renderTiles() {
    hideTip();
    var b = bfiModel();
    bfiTile.querySelector('.tile-counts').innerHTML = lastVisitHtml() + (b.single
      ? '<span class="last">' + cnt('BFI', b.w, '') + infoBtn('bfi', false) + '</span>'
      : cnt('Wound', b.w, b.wRed ? 'red' : '') + '<span class="vr"></span>' +
        '<span class="last">' + cnt('Patient', b.p, b.pRed ? 'red' : '') + infoBtn('bfi', b.pRed) + '</span>');

    var u = umtModel();
    umtTile.querySelector('.tile-counts').innerHTML = u.single
      ? '<span class="last">' + cnt('Team', u.w, u.wColor) + infoBtn('umt', false) + '</span>'
      : cnt('Wound', u.w, u.wColor) + '<span class="vr"></span>' +
        '<span class="last">' + cnt('Patient', u.p, u.pRed ? 'red' : '') + infoBtn('umt', u.pRed) + '</span>';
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
  function showTipAt(el, html) {
    tip.innerHTML = html;
    tip.hidden = false;
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var top = r.top - h - 8;
    if (top < 8) top = r.bottom + 8;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    if (tipFor && tipFor !== el) tipFor.removeAttribute('aria-describedby');
    tipFor = el; el.setAttribute('aria-describedby', 'tip');
  }
  function showTip(btn) { showTipAt(btn, TIPS[btn.getAttribute('data-tip')]()); }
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
  // 26-week rule: hovering the disabled UM Therapy tile (outside the (i)) says why
  umtTile.addEventListener('mouseover', function (e) {
    if (e.target.closest('.info-btn')) return;
    if (umtModel().weeks && cfg.umt >= 0) showTipAt(umtTile, '<p>UMT reached ' + LIMIT.umtWeeks + ' weeks limit</p>');
  });
  umtTile.addEventListener('mouseout', function (e) {
    if (e.relatedTarget && umtTile.contains(e.relatedTarget)) return;
    if (!e.target.closest('.info-btn')) hideTip();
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
    if (group === 'bfiCfg' || group === 'umtCfg') {
      cfg[group === 'bfiCfg' ? 'bfi' : 'umt'] = +val;
      renderTiles();
      return;
    }
    if (group === 'last') {
      var l = SCEN.last[val];
      state.last = [0, 1, 2, 3].map(function () { return l && { v: l.v.slice(), d: l.d }; });
    } else {
      state[group] = SCEN[group][val].slice();
      if (group === 'umt') state.weeks = [val === 'weeks', false, false, false];
    }
    selectSite(0);
  }
  document.querySelectorAll('.demo-btn').forEach(function (b) {
    b.addEventListener('click', function () { setDemo(b.getAttribute('data-set'), b.getAttribute('data-val')); });
  });

  // Start state, optionally from the address (?bfi=over&umt=patient&bfiCfg=0&umtCfg=0&last=redcyan&site=1&open=umt)
  var q = new URLSearchParams(location.search);
  renderTiles();
  ['bfi', 'umt'].forEach(function (g) { var v = q.get(g); if (v && SCEN[g][v]) setDemo(g, v); });
  if (q.get('last') && q.get('last') in SCEN.last) setDemo('last', q.get('last'));
  ['bfiCfg', 'umtCfg'].forEach(function (g) { var v = q.get(g); if (v === '0' || v === '3' || v === '37') setDemo(g, v); });
  if (q.get('site')) selectSite(Math.min(3, Math.max(0, +q.get('site') - 1)));
  if (q.get('open') === 'bfi' || q.get('open') === 'umt') openModal(q.get('open'));
})();
