/* Dashboard settings pop-up (v3): two tabs, Alert threshold and KPI display, one Save for both.
   Alert threshold mirrors the QA pop-up (Screenshot 2026-12-08 113553): the same 7 rows, in the same order,
   with QA's labels word for word (copy fixes are suggestions in the project notes, not applied here).
   KPI eligibility comes from Tiles_CommandPanel_DrillDown_Alert_Details.xlsx (Tile Details), in Default Order.
   Tile 7 (Wound Surface Area Reduction Trend) has no KPI and no alert in the sheet, so it is not in the pop-up.
   Limit values follow the QA screenshot: a blank number means no limit set yet (placeholders). */
(function () {
  'use strict';
  var MAX_KPIS = 5;

  /* value = what the KPI tile shows; sample = the number an alert is compared with (placeholders);
     label = the row name on QA; val '' = blank on QA */
  var TILES = [
    { id: 1, name: 'New wounds this week', value: '3', sub: '2 newly acquired PI', kpi: 'locked', alerts: [
        { key: 'a1', label: 'New wounds this week - All types combined', on: true,  dir: 'Above', val: 5, sample: 3 },
        { key: 'a2', label: 'New wounds this week - pressure injuries',  on: true,  dir: 'Above', val: 2, sample: 2 } ] },
    { id: 2, name: 'Active wounds', value: '14', kpi: true, alerts: [
        { key: 'a3', label: 'Active wounds - total', on: true, dir: 'Above', val: 10, sample: 14 } ] },
    { id: 3, name: 'Advanced modalities', value: '18', kpi: true, alerts: [] },
    /* PI on admission: HasAlerts = Y in the sheet, but QA has no row for it, so none here (to confirm) */
    { id: 4, name: 'PI on admission', value: '75%', sub: 'present on admission', kpi: true, alerts: [] },
    { id: 5, name: 'PI stage distribution', value: '12/6', sub: 'Long-stay / short-stay', kpi: true, alerts: [
        { key: 'a5', label: 'PI stage distribution - all pressure injuries',            on: false, dir: 'Above', val: '', sample: 18 },
        { key: 'a6', label: 'PI stage distribution - stage 3, 4 and unstageable/DTI', on: false, dir: 'Above', val: '', sample: 3 } ] },
    { id: 6, name: 'Worsening wounds', value: '5', kpi: true, alerts: [
        { key: 'a7', label: 'Worsening wounds', on: false, dir: 'Above', val: 1, sample: 5 } ] },
    { id: 8, name: 'Stalled wounds', value: '3', kpi: true, alerts: [
        { key: 'a8', label: 'Stalled wounds', on: false, dir: 'Above', val: '', sample: 3 } ] },
    { id: 9, name: 'Wound-related transfers / hospitalizations', value: '3', kpi: true, alerts: [] }
  ];

  /* Defaults follow the dashboard screenshot: New wounds (always) + PI stage, Worsening, Stalled. */
  /* The KPIs a first-time user sees, so the top of the dashboard is never empty. "Reset to default" returns to these. */
  var DEFAULT_KPIS = [5, 6, 8];
  var state = { alerts: {}, kpis: new Set(DEFAULT_KPIS), email: false };
  TILES.forEach(function (t) { t.alerts.forEach(function (a) { state.alerts[a.key] = { on: a.on, dir: a.dir, val: String(a.val) }; }); });

  function snap(part) {
    var kpis = Array.from(state.kpis).sort(function (a, b) { return a - b; });
    if (part === 'alerts') return JSON.stringify({ alerts: state.alerts, email: state.email });
    if (part === 'kpis') return JSON.stringify({ kpis: kpis });
    return JSON.stringify({ alerts: state.alerts, email: state.email, kpis: kpis });
  }
  var saved = snap();
  var $ = function (s) { return document.querySelector(s); };
  var alertList = $('#as-list-alerts'), kpiList = $('#as-list-kpis');

  var chev = '<svg class="as-sel__icon" width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  var lockIcon = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';
  var errIcon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5v4.2M8 10.8v.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  /* ---------- Tab 1: Alert threshold ---------- */
  function alertRow(t, a) {
    var s = state.alerts[a.key];
    var name = a.label;
    var row = document.createElement('div');
    row.className = 'as-row as-alerts-row'; row.setAttribute('data-key', a.key);
    row.innerHTML =
      '<div class="as-row__name">' +
        '<label class="as-switch"><input type="checkbox" class="as-switch__input" aria-label="Alert for ' + name + '"><span class="as-switch__slider"></span></label>' +
        '<span class="as-row__label">' + name + '</span>' +
      '</div>' +
      '<div class="as-row__cond">' +
        '<div class="as-sel-wrap"><select class="as-sel" aria-label="Condition for ' + name + '"><option>Above</option><option>Below</option></select>' + chev + '</div>' +
        '<input class="as-num" type="text" inputmode="numeric" autocomplete="off" aria-label="Number for ' + name + '" aria-describedby="as-err-' + a.key + '">' +
      '</div>' +
      '<div class="as-row__err" id="as-err-' + a.key + '">' + errIcon + '<span>Enter a whole number from 0 to 999, like 3.</span></div>';
    var sw = row.querySelector('.as-switch__input'), sel = row.querySelector('.as-sel'), num = row.querySelector('.as-num');
    sw.checked = s.on; sel.value = s.dir; num.value = s.val;
    sw.addEventListener('change', function () {
      s.on = sw.checked; if (!s.on) clearError(a.key);
      refresh();
      if (s.on && !s.val.trim()) num.focus();      /* turned on with no number yet: go straight to it */
    });
    sel.addEventListener('change', function () { s.dir = sel.value; refresh(); });
    num.addEventListener('input', function () { s.val = num.value; refresh(); });
    num.addEventListener('blur', function () { validate(a.key); refresh(); });
    return row;
  }
  function buildAlerts() {
    /* One flat list, as on QA: every alert is its own row */
    TILES.forEach(function (t) {
      t.alerts.forEach(function (a) { alertList.appendChild(alertRow(t, a)); });
    });
  }

  /* ---------- Tab 2: KPI display ---------- */
  function buildKpis() {
    TILES.filter(function (t) { return t.kpi; }).forEach(function (t) {
      /* Same switch as the Alert threshold tab: switch, then the name. The locked row says "Always shown" in words. */
      var locked = t.kpi === 'locked';
      var row = document.createElement('div'); row.className = 'as-row as-kpi-row';
      row.innerHTML =
        '<div class="as-row__name">' +
          '<label class="as-switch' + (locked ? ' as-switch--locked' : '') + '"><input type="checkbox" class="as-switch__input as-kpi-box" id="as-k' + t.id + '"' +
            (locked ? ' checked disabled' : ' data-tile="' + t.id + '"') + ' aria-label="Show ' + t.name + ' as KPI' + (locked ? ' (always shown)' : '') + '"><span class="as-switch__slider"></span></label>' +
          '<span class="as-row__label">' + t.name + '</span>' +
        '</div>' +
        (locked ? '<span class="as-kpi-locknote">' + lockIcon + 'Always shown</span>' : '');
      var box = row.querySelector('.as-kpi-box');
      if (!locked) {
        box.addEventListener('change', function () { if (box.checked) state.kpis.add(t.id); else state.kpis.delete(t.id); refresh(); });
      }
      kpiList.appendChild(row);
    });
  }

  /* ---------- validation ---------- */
  function validate(key) {
    var row = alertList.querySelector('[data-key="' + key + '"]');
    var s = state.alerts[key];
    var bad = s.on && !/^\d{1,3}$/.test(s.val.trim());
    row.classList.toggle('as-row--error', bad);
    row.querySelector('.as-num').setAttribute('aria-invalid', bad ? 'true' : 'false');
    return !bad;
  }
  function clearError(key) {
    var row = alertList.querySelector('[data-key="' + key + '"]');
    row.classList.remove('as-row--error');
    row.querySelector('.as-num').setAttribute('aria-invalid', 'false');
  }

  /* ---------- refresh ---------- */
  function refresh() {
    Array.prototype.forEach.call(alertList.querySelectorAll('.as-row[data-key]'), function (row) {
      var s = state.alerts[row.getAttribute('data-key')];
      row.classList.toggle('as-row--off', !s.on);
      row.querySelector('.as-sel').disabled = !s.on;
      row.querySelector('.as-num').disabled = !s.on;
      if (row.classList.contains('as-row--error')) validate(row.getAttribute('data-key'));
    });
    var isDefault = state.kpis.size === DEFAULT_KPIS.length && DEFAULT_KPIS.every(function (id) { return state.kpis.has(id); });
    var reset = $('#as-kpi-reset');            /* always visible so it can be found; unavailable while the default is showing */
    reset.disabled = isDefault;
    reset.title = isDefault ? 'You are already showing the default KPIs.' : '';
    var n = state.kpis.size + 1;               /* +1: New wounds this week is always shown */
    var full = n >= MAX_KPIS;
    /* One line next to the "Show as KPI" heading: the count, plus what to do once the limit is reached
       (which also explains why the other switches are unavailable). */
    $('#as-kpi-count').textContent = n + ' of ' + MAX_KPIS + ' shown' + (full ? '. Turn one off to add another.' : '');
    Array.prototype.forEach.call(kpiList.querySelectorAll('.as-kpi-box[data-tile]'), function (b) {
      var on = state.kpis.has(+b.getAttribute('data-tile'));
      b.checked = on;
      b.disabled = full && !on;
      b.closest('.as-switch').title = b.disabled ? 'You can show up to 5 KPIs. Turn one off to choose another.' : '';
      b.closest('.as-kpi-row').classList.toggle('as-kpi-row--limit', b.disabled);
    });
    state.email = $('#as-email').checked;
    /* An alert that is ON needs a number. Until every one has it, Save changes stays disabled and says why. */
    var missing = 0, blank = 0;
    Object.keys(state.alerts).forEach(function (k) {
      var s = state.alerts[k];
      if (s.on && !/^\d{1,3}$/.test(s.val.trim())) { missing++; if (!s.val.trim()) blank++; }
    });
    /* The red label on the Alerts tab is the only visible message. The same text is kept for screen readers and as the Save tooltip. */
    var badge = $('#as-badge-alerts'), hint = $('#as-hint'), save = $('#as-save');
    badge.hidden = !missing;
    badge.textContent = missing + ' number' + (missing === 1 ? '' : 's') + ' needed';
    hint.textContent = missing ? 'Enter a number for each alert that’s on.' : '';
    save.title = hint.textContent;
    save.disabled = missing > 0;     /* as on QA, Save is available when the pop-up opens; only a missing number blocks it */
  }
  var savedSnap = { alerts: snap('alerts'), kpis: snap('kpis') };
  function snapPart(p) { return snap(p); }
  function savedPart(p) { return savedSnap[p]; }

  /* ---------- tab switching ---------- */
  var tabs = { alerts: { tab: $('#as-tab-alerts'), panel: $('#as-panel-alerts') }, kpis: { tab: $('#as-tab-kpis'), panel: $('#as-panel-kpis') } };
  function showTab(name, focus) {
    Object.keys(tabs).forEach(function (k) {
      var on = k === name;
      tabs[k].tab.classList.toggle('as-tab--active', on);
      tabs[k].tab.setAttribute('aria-selected', on);
      tabs[k].tab.tabIndex = on ? 0 : -1;
      tabs[k].panel.hidden = !on;
    });
    $('#as-email-wrap').hidden = name !== 'alerts';    /* the email option belongs to the alerts only */
    if (focus) tabs[name].tab.focus();
  }
  Object.keys(tabs).forEach(function (k) {
    tabs[k].tab.addEventListener('click', function () { showTab(k); });
    tabs[k].tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); showTab(k === 'alerts' ? 'kpis' : 'alerts', true); }
    });
  });

  /* ---------- the KPI tiles and cards on the dashboard ---------- */
  function triggered(t) {
    for (var i = 0; i < t.alerts.length; i++) {
      var a = t.alerts[i], s = state.alerts[a.key], v = parseInt(s.val, 10);
      if (!s.on || isNaN(v)) continue;
      if ((s.dir === 'Above' && a.sample > v) || (s.dir === 'Below' && a.sample < v)) return s.dir + ' ' + v;
    }
    return null;
  }
  function renderTiles() {
    var host = $('#as-kpi-list');
    var shown = TILES.filter(function (t) { return t.kpi === 'locked' || state.kpis.has(t.id); });
    host.innerHTML = shown.map(function (t) {
      var badge = triggered(t);
      return '<div class="ad-kpi' + (badge ? ' ad-kpi--alert' : '') + '">' +
        (badge ? '<span class="ad-badge">' + badge + '</span>' : '') +
        '<p class="ad-kpi__title">' + t.name + '</p>' +
        '<div class="ad-kpi__row"><span class="ad-kpi__value">' + t.value + '</span>' + (t.sub ? '<span class="ad-kpi__sub">' + t.sub + '</span>' : '') + '</div></div>';
    }).join('');
    TILES.forEach(function (t) {
      var card = document.querySelector('[data-card="' + t.id + '"]');
      if (!card) return;
      var badge = triggered(t), b = card.querySelector('.ad-badge');
      card.classList.toggle('ad-card--alert', !!badge);
      if (b) { b.hidden = !badge; b.textContent = badge || ''; }
    });
  }

  /* ---------- open / close / save ---------- */
  var modal = $('#as-modal'), confirmModal = $('#as-confirm');
  var opener = null;
  function dirty() { return snap() !== saved; }
  function open(onLoad) {
    opener = document.activeElement;
    showTab('alerts');
    modal.classList.add('as-modal--open');
    document.body.style.overflow = 'hidden';
    if (onLoad) { modal.querySelector('.as-modal__dialog').focus(); return; }   /* open on page load: no focus ring on a control */
    var first = alertList.querySelector('.as-switch__input'); if (first) first.focus();
  }
  function close() {
    modal.classList.remove('as-modal--open'); confirmModal.classList.remove('as-modal--open');
    document.body.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }
  function requestClose() {
    if (dirty()) { confirmModal.classList.add('as-modal--open'); $('#as-keep').focus(); } else close();
  }
  function load(s) {
    var d = JSON.parse(s);
    Object.keys(d.alerts).forEach(function (k) { Object.assign(state.alerts[k], d.alerts[k]); });
    state.kpis = new Set(d.kpis); state.email = d.email;
    Array.prototype.forEach.call(alertList.querySelectorAll('.as-row[data-key]'), function (row) {
      var st = state.alerts[row.getAttribute('data-key')];
      row.querySelector('.as-switch__input').checked = st.on;
      row.querySelector('.as-sel').value = st.dir; row.querySelector('.as-num').value = st.val;
      clearError(row.getAttribute('data-key'));
    });
    $('#as-email').checked = state.email;
    refresh();
  }
  function toast() { var t = $('#as-toast'); t.classList.add('as-toast--show'); setTimeout(function () { t.classList.remove('as-toast--show'); }, 2400); }

  $('#as-open').addEventListener('click', function (e) { e.preventDefault(); open(false); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-as-close]'), function (b) { b.addEventListener('click', requestClose); });
  $('#as-keep').addEventListener('click', function () { confirmModal.classList.remove('as-modal--open'); modal.querySelector('.as-modal__close').focus(); });
  $('#as-discard').addEventListener('click', function () { load(saved); close(); });
  $('#as-email').addEventListener('change', refresh);
  $('#as-kpi-reset').addEventListener('click', function () {
    state.kpis = new Set(DEFAULT_KPIS);          /* staged like every other change: it applies on Save */
    refresh();
    var first = kpiList.querySelector('.as-kpi-box[data-tile]'); if (first) first.focus();   /* the button hides itself, so keep focus in the list */
  });
  $('#as-save').addEventListener('click', function () {
    var ok = Object.keys(state.alerts).map(validate).every(Boolean);
    if (!ok) {                                   /* a bad number can sit on the other tab: go there and focus it */
      refresh(); showTab('alerts');
      var bad = alertList.querySelector('.as-row--error .as-num'); if (bad) bad.focus();
      return;
    }
    saved = snap(); savedSnap = { alerts: snap('alerts'), kpis: snap('kpis') };
    renderTiles(); refresh(); close(); toast();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (confirmModal.classList.contains('as-modal--open')) confirmModal.classList.remove('as-modal--open');
    else if (modal.classList.contains('as-modal--open')) requestClose();
  });

  /* user menu */
  var user = $('#ad-user'), ubtn = $('#ad-user-btn');
  ubtn.addEventListener('click', function (e) { e.stopPropagation(); var o = user.classList.toggle('ad-user--open'); ubtn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', function () { user.classList.remove('ad-user--open'); ubtn.setAttribute('aria-expanded', 'false'); });

  buildAlerts(); buildKpis(); refresh(); renderTiles();
  open(true);       /* v3: the pop-up is open when the page loads, so reviewers don't have to find it in the menu */
}());
