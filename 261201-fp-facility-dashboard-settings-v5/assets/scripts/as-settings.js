/* Dashboard settings pop-up (v5): the chosen layout (option E of v4).
   Two sections on one page: KPIs as chips (three to a row), then Alerts. One Save for both.

   Data: Tiles_CommandPanel_DrillDown_Alert_Details.xlsx (updated 2026-12-09)
   - KPI = "Has CommandPanel" = Y. Tile 3 (Advance Modalities), tile 7 (Wound Surface Area Reduction Trend) and tile 8 (Stalled Wounds) are not KPIs.
   - Alerts = "HasAlerts" = Y: tiles 1 (two alerts), 2, 5 (two), 6, 8. Same 7 rows as the QA pop-up, in QA's order.
   - Alert Detail "Enabled By Default": only the two New wounds alerts start ON; their default number is N/A.
     Worsening wounds has a default number of 1. */
(function () {
  'use strict';
  var MAX_KPIS = 5;

  /* value = what the KPI tile shows; sample = the number an alert is compared with (placeholders);
     label = the alert row name (as on QA); val '' = no number yet */
  var TILES = [
    { id: 1, name: 'New wounds this week', value: '3', sub: '2 newly acquired PI', kpi: 'locked', alerts: [
        /* The sheet says these two start ON with no default number (N/A). Placeholder numbers (QA's 5 and 2) keep Save
           available when the pop-up opens; real defaults to confirm with Sai. */
        { key: 'a1', label: 'New wounds this week - All types combined', on: true,  dir: 'Above', val: 5, sample: 3 },
        { key: 'a2', label: 'New wounds this week - pressure injuries',  on: true,  dir: 'Above', val: 2, sample: 2 } ] },
    { id: 2, name: 'Active wounds', value: '14', kpi: true, alerts: [
        { key: 'a3', label: 'Active wounds - total', on: false, dir: 'Above', val: '', sample: 14 } ] },
    { id: 3, name: 'Advanced modalities', value: '18', kpi: false, alerts: [] },   /* sheet: Has CommandPanel = N, so not a KPI (2026-12-11) */
    { id: 4, name: 'PI on admission', value: '75%', sub: 'present on admission', kpi: true, alerts: [] },
    { id: 5, name: 'PI stage distribution', value: '12/6', sub: 'Long-stay / short-stay', kpi: true, alerts: [
        { key: 'a5', label: 'PI stage distribution - all pressure injuries',            on: false, dir: 'Above', val: '', sample: 18 },
        { key: 'a6', label: 'PI stage distribution - stage 3, 4 and unstageable/DTI', on: false, dir: 'Above', val: '', sample: 3 } ] },
    { id: 6, name: 'Worsening wounds', value: '5', kpi: true, alerts: [
        { key: 'a7', label: 'Worsening wounds', on: false, dir: 'Above', val: 1, sample: 5 } ] },
    { id: 8, name: 'Stalled wounds', value: '3', kpi: false, alerts: [
        { key: 'a8', label: 'Stalled wounds', on: false, dir: 'Above', val: '', sample: 3 } ] },
    { id: 9, name: 'Wound-related transfers / hospitalizations', value: '3', kpi: true, alerts: [] },
    { id: 10, name: 'Wound healing rate by type', value: '62%', sub: 'healed in 90 days', kpi: true, alerts: [] },
    { id: 11, name: 'Average days to healing', value: '38', sub: 'days (median)', kpi: true, alerts: [] }
  ];

  /* The order of the KPI chips, and of the KPI tiles on the dashboard (the dashboard follows the chips; assumed, to confirm).
     It is not the sheet's order: PI on admission and Transfers swap places, and so do PI stage distribution and Healing rate.
     The Alerts list keeps the QA order (TILES order). */
  var KPI_ORDER = [1, 2, 9, 10, 6, 4, 5, 11];
  function tileById(id) { return TILES.filter(function (t) { return t.id === id; })[0]; }

  /* The KPIs a first-time user sees, so the top of the dashboard is never empty (placeholders to confirm).
     Stalled wounds is no longer eligible, so Active wounds takes its place. */
  var DEFAULT_KPIS = [2, 5, 6];
  var state = { alerts: {}, kpis: new Set(DEFAULT_KPIS), email: false };
  TILES.forEach(function (t) { t.alerts.forEach(function (a) { state.alerts[a.key] = { on: a.on, dir: a.dir, val: String(a.val) }; }); });

  function snap() {
    var kpis = Array.from(state.kpis).sort(function (a, b) { return a - b; });
    return JSON.stringify({ alerts: state.alerts, email: state.email, kpis: kpis });
  }
  var saved = snap();
  var $ = function (s) { return document.querySelector(s); };
  var modal = $('#as-modal'), confirmModal = $('#as-confirm'), dialog = modal.querySelector('.as-modal__dialog');
  var body = $('#as-body'), footer = $('#as-footer');

  var chev = '<svg class="as-sel__icon" width="10" height="6" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
  var lockIcon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M5 7V5a3 3 0 016 0v2" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';
  var checkIcon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var errIcon = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.5v4.2M8 10.8v.6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var tilesIcon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.8" y="2.4" width="3.6" height="3.4" rx=".8" stroke="currentColor" stroke-width="1.4"/><rect x="6.2" y="2.4" width="3.6" height="3.4" rx=".8" stroke="currentColor" stroke-width="1.4"/><rect x="10.6" y="2.4" width="3.6" height="3.4" rx=".8" stroke="currentColor" stroke-width="1.4"/><rect x="1.8" y="7.8" width="12.4" height="5.8" rx="1" stroke="currentColor" stroke-width="1.4"/></svg>';
  var bellIcon = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.2a3.8 3.8 0 00-3.8 3.8v2.2c0 .6-.2 1.2-.6 1.7L2.6 11h10.8l-1-1.1a2.6 2.6 0 01-.6-1.7V6A3.8 3.8 0 008 2.2z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.4 13a1.7 1.7 0 003.2 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

  /* What the supporting lines used to say. Not shown on screen; read by screen readers. */
  var KPI_TEXT = 'KPIs are the key numbers you see first, in the order listed here. Pick the ones you check most to spot changes at a glance. Hiding a KPI doesn\'t turn off its alert.';
  var ALERT_TEXT = 'You get an alert when a number reaches its limit in the last 30 days, the dashboard\'s default period. Alerts work even if the measure isn\'t shown at the top.';

  /* ================= build ================= */

  /* KPI chip: a real checkbox inside a label, so keyboard and screen readers work like any checkbox.
     The locked chip (New wounds this week) shows a lock; "Always shown" is its tooltip and its screen reader label. */
  function fillChips(host) {
    KPI_ORDER.map(tileById).forEach(function (t) {
      var locked = t.kpi === 'locked';
      var chip = document.createElement('label'); chip.className = 'as-chip' + (locked ? ' as-chip--locked' : '');
      if (locked) chip.title = 'Always shown';
      chip.innerHTML =
        '<input type="checkbox" class="as-chip__input as-kpi-box"' + (locked ? ' checked disabled' : ' data-tile="' + t.id + '"') +
          ' aria-label="Show ' + t.name + ' as KPI' + (locked ? ' (always shown)' : '') + '">' +
        '<span class="as-chip__box"><span class="as-chip__icon">' + (locked ? lockIcon : checkIcon) + '</span><span>' + t.name + '</span></span>';
      if (!locked) {
        var box = chip.querySelector('.as-kpi-box');
        box.addEventListener('change', function () { if (box.checked) state.kpis.add(t.id); else state.kpis.delete(t.id); refresh(); });
      }
      host.appendChild(chip);
    });
  }

  /* An alert row: switch and name, then Above/Below and the number */
  function alertRow(a) {
    var s = state.alerts[a.key], name = a.label;
    var row = document.createElement('div');
    row.className = 'as-row'; row.setAttribute('data-key', a.key);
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

  function build() {
    body.innerHTML =
      '<section class="as-section" aria-labelledby="as-h-kpis">' +
        '<div class="as-intro"><h3 class="as-intro__title" id="as-h-kpis"><span class="as-intro__icon">' + tilesIcon + '</span>Choose the KPIs shown at the top of your dashboard</h3>' +
          '<p class="as-sr-only">' + KPI_TEXT + '</p></div>' +
        '<div class="as-cols--clean"><span class="as-count" id="as-kpi-count" aria-live="polite"></span><span class="as-limit-note" id="as-kpi-limit"></span></div>' +
        '<div class="as-chips" id="as-list-kpis" role="group" aria-label="KPIs shown at the top of the dashboard"></div></section>' +
      '<section class="as-section as-section--alerts" aria-labelledby="as-h-alerts">' +
        '<div class="as-intro"><h3 class="as-intro__title" id="as-h-alerts"><span class="as-intro__icon">' + bellIcon + '</span>Choose when the dashboard alerts you</h3>' +
          '<p class="as-sr-only">' + ALERT_TEXT + '</p></div>' +
        '<label class="as-check-label as-email"><input type="checkbox" class="as-checkbox" id="as-email"><span>Email me when an alert triggers</span></label>' +
        '<div class="as-cols" aria-hidden="true"><span>Alert me about</span><span>When the number is</span></div>' +
        '<div class="as-list" id="as-list-alerts"></div></section>';
    fillChips($('#as-list-kpis'));
    TILES.forEach(function (t) { t.alerts.forEach(function (a) { $('#as-list-alerts').appendChild(alertRow(a)); }); });
    $('#as-email').checked = state.email;
    /* The reason Save is unavailable shows next to Save, with a shortcut to the first alert that needs a number */
    footer.innerHTML =
      '<p class="as-hint" id="as-hint" role="status" hidden><span id="as-hint-text"></span> <button class="as-link" type="button" id="as-fix">Show me</button></p>' +
      '<div class="as-modal__actions"><button class="as-btn as-btn--outline" type="button" data-as-close>Cancel</button>' +
      '<button class="as-btn as-btn--primary" type="button" id="as-save" aria-describedby="as-hint" disabled>Save changes</button></div>';
    refresh();
  }

  /* ================= validation ================= */
  function alertEl(key) { return body.querySelector('[data-key="' + key + '"]'); }
  function validate(key) {
    var el = alertEl(key), s = state.alerts[key];
    var bad = s.on && !/^\d{1,3}$/.test(s.val.trim());
    el.classList.toggle('as-row--error', bad);
    el.querySelector('.as-num').setAttribute('aria-invalid', bad ? 'true' : 'false');
    return !bad;
  }
  function clearError(key) {
    var el = alertEl(key);
    el.classList.remove('as-row--error');
    el.querySelector('.as-num').setAttribute('aria-invalid', 'false');
  }
  function firstMissing() {
    var els = body.querySelectorAll('[data-key]');
    for (var i = 0; i < els.length; i++) {
      var s = state.alerts[els[i].getAttribute('data-key')];
      if (s.on && !/^\d{1,3}$/.test(s.val.trim())) return els[i].querySelector('.as-num');
    }
    return null;
  }

  /* ================= refresh ================= */
  function refresh() {
    Array.prototype.forEach.call(body.querySelectorAll('[data-key]'), function (el) {
      var key = el.getAttribute('data-key'), s = state.alerts[key];
      el.classList.toggle('as-row--off', !s.on);
      el.querySelector('.as-sel').disabled = !s.on;
      el.querySelector('.as-num').disabled = !s.on;
      if (el.classList.contains('as-row--error')) validate(key);
    });
    var n = state.kpis.size + 1;               /* +1: New wounds this week is always shown */
    var full = n >= MAX_KPIS;
    $('#as-kpi-count').textContent = n + ' of ' + MAX_KPIS + ' shown';
    $('#as-kpi-limit').textContent = full ? 'Turn one off to add another.' : '';
    Array.prototype.forEach.call(body.querySelectorAll('.as-kpi-box[data-tile]'), function (b) {
      var on = state.kpis.has(+b.getAttribute('data-tile'));
      b.checked = on;
      b.disabled = full && !on;
      b.closest('.as-chip').title = b.disabled ? 'You can show up to 5 KPIs. Turn one off to choose another.' : '';
    });
    /* An alert that is ON needs a number. Until every one has it, Save changes stays disabled and says why. */
    var missing = 0;
    Object.keys(state.alerts).forEach(function (k) {
      var s = state.alerts[k];
      if (s.on && !/^\d{1,3}$/.test(s.val.trim())) missing++;
    });
    $('#as-hint').hidden = !missing;
    $('#as-hint-text').textContent = missing + ' alert' + (missing === 1 ? ' needs' : 's need') + ' a number.';
    var save = $('#as-save');
    save.title = missing ? 'Enter a number for each alert that’s on.' : '';
    save.disabled = missing > 0;     /* as on QA, Save is available when the pop-up opens; only a missing number blocks it */
  }

  /* ================= the KPI tiles and cards on the dashboard ================= */
  function triggered(t) {
    for (var i = 0; i < t.alerts.length; i++) {
      var a = t.alerts[i], s = state.alerts[a.key], v = parseInt(s.val, 10);
      if (!s.on || isNaN(v)) continue;
      if ((s.dir === 'Above' && a.sample > v) || (s.dir === 'Below' && a.sample < v)) return s.dir + ' ' + v;
    }
    return null;
  }
  function renderTiles() {
    var shown = KPI_ORDER.map(tileById).filter(function (t) { return t.kpi === 'locked' || state.kpis.has(t.id); });
    $('#as-kpi-list').innerHTML = shown.map(function (t) {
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

  /* ================= open / close / save ================= */
  var opener = null;
  function isOpen() { return modal.classList.contains('as-modal--open'); }
  function dirty() { return snap() !== saved; }
  function open(onLoad) {
    opener = document.activeElement;
    body.scrollTop = 0;
    modal.classList.add('as-modal--open');
    document.body.style.overflow = 'hidden';
    if (onLoad) { dialog.focus(); return; }   /* open on page load: no focus ring on a control */
    var first = body.querySelector('.as-chip__input:not(:disabled)'); if (first) first.focus();
  }
  function close() {
    modal.classList.remove('as-modal--open'); confirmModal.classList.remove('as-modal--open');
    document.body.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }
  function requestClose() {
    if (dirty()) { confirmModal.classList.add('as-modal--open'); $('#as-keep').focus(); } else close();
  }
  function toast() { var t = $('#as-toast'); t.classList.add('as-toast--show'); setTimeout(function () { t.classList.remove('as-toast--show'); }, 2400); }

  modal.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-as-close]')) { requestClose(); return; }
    if (t.closest('#as-fix')) {
      var bad = firstMissing();
      if (bad) { Object.keys(state.alerts).forEach(validate); refresh(); bad.scrollIntoView({ block: 'center' }); bad.focus(); }
      return;
    }
    if (t.closest('#as-save')) {
      var ok = Object.keys(state.alerts).map(validate).every(Boolean);
      if (!ok) { refresh(); var b = firstMissing(); if (b) b.focus(); return; }
      saved = snap();
      renderTiles(); refresh(); close(); toast();
    }
  });
  modal.addEventListener('change', function (e) {
    if (e.target.id === 'as-email') { state.email = e.target.checked; refresh(); }
  });
  $('#as-open').addEventListener('click', function (e) { e.preventDefault(); open(false); });
  $('#as-keep').addEventListener('click', function () { confirmModal.classList.remove('as-modal--open'); modal.querySelector('.as-modal__close').focus(); });
  $('#as-discard').addEventListener('click', function () {
    var d = JSON.parse(saved);
    Object.keys(d.alerts).forEach(function (k) { Object.assign(state.alerts[k], d.alerts[k]); });
    state.kpis = new Set(d.kpis); state.email = d.email;
    build(); close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (confirmModal.classList.contains('as-modal--open')) confirmModal.classList.remove('as-modal--open');
    else if (isOpen()) requestClose();
  });

  /* Focus trap: Tab and Shift+Tab stay inside the open pop-up (or inside the discard question when it is open). */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var confirmOpen = confirmModal.classList.contains('as-modal--open');
    if (!confirmOpen && !isOpen()) return;
    var scope = confirmOpen ? confirmModal.querySelector('.as-modal__dialog') : dialog;
    var list = Array.prototype.slice.call(scope.querySelectorAll('button, input, select, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.disabled && el.getClientRects().length > 0; });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1], cur = document.activeElement;
    var inside = list.some(function (el) { return el === cur; });
    if (e.shiftKey && (cur === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (cur === last || !inside)) { e.preventDefault(); first.focus(); }
  });

  /* user menu */
  var user = $('#ad-user'), ubtn = $('#ad-user-btn');
  ubtn.addEventListener('click', function (e) { e.stopPropagation(); var o = user.classList.toggle('ad-user--open'); ubtn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', function () { user.classList.remove('ad-user--open'); ubtn.setAttribute('aria-expanded', 'false'); });

  build(); renderTiles();
  open(true);       /* the pop-up is open when the page loads, so reviewers don't have to find it in the menu */
}());
