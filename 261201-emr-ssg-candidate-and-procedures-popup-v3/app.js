/* Prototype scripts: the unique-wound feature (both pages), the 120-day consent rule (Application). */
(function () {

  /* ---- Unique wound: checkbox + conditional "Total units needed" ---- */
  var uniq = document.getElementById('unique');
  var qtyWrap = document.getElementById('unique-qty');
  var qty = document.getElementById('units-requested');
  var reapply = document.getElementById('reapply');          // Application only
  var reapplyLabel = document.getElementById('reapply-label');
  var uniqLabel = document.getElementById('unique-label');   // Application only

  function validQty() { return /^[1-9][0-9]*$/.test(qty.value); }
  function syncUnique() {
    qtyWrap.hidden = !uniq.checked;
    if (!uniq.checked) { qty.value = ''; qty.classList.remove('invalid'); qty.removeAttribute('aria-invalid'); }
    if (reapply) {
      if (uniq.checked) { reapply.checked = false; }
      reapply.disabled = uniq.checked;
      reapplyLabel.classList.toggle('disabled', uniq.checked);
    }
    if (uniq.checked) qty.focus();
  }
  if (uniq) {
    uniq.addEventListener('change', syncUnique);
    if (reapply) reapply.addEventListener('change', function () {   // mutual: #9 checked disables Unique wound
      uniq.disabled = reapply.checked;
      uniqLabel.classList.toggle('disabled', reapply.checked);
    });
    qty.addEventListener('input', function () {
      qty.value = qty.value.replace(/[^0-9]/g, '');
      if (qty.classList.contains('invalid') && validQty()) { qty.classList.remove('invalid'); qty.removeAttribute('aria-invalid'); }
    });
    qty.addEventListener('blur', function () {          // validate when leaving the field, never while typing
      if (uniq.checked && !validQty()) { qty.classList.add('invalid'); qty.setAttribute('aria-invalid', 'true'); }
    });
    syncUnique();
  }

  /* ---- Candidate (v3): units from area + additional units = total ---- */
  var uArea = document.getElementById('u-area');
  if (uArea) {
    var uExtra = document.getElementById('u-extra'), uTotal = document.getElementById('u-total');
    var areaText = document.getElementById('area-text');
    var area = parseFloat(areaText.getAttribute('data-area') || '49');
    var calc = function () {
      var base = Math.ceil(area - 1e-9);                 // 1 cm² = 1 unit; decimals round up (to confirm with Vishal)
      var extra = parseInt(uExtra.value, 10) || 0;       // blank counts as 0
      uArea.textContent = base; uTotal.textContent = base + extra;
    };
    uExtra.addEventListener('keydown', function (e) { if (/^[eE+\-.,]$/.test(e.key)) e.preventDefault(); });   // whole numbers only, typed or stepped
    uExtra.addEventListener('input', function () {
      var n = parseInt(uExtra.value, 10);
      if (uExtra.value !== '' && (isNaN(n) || n < 0)) uExtra.value = '';
      else if (n > 999) uExtra.value = '999';
      calc();
    });
    document.querySelectorAll('[data-area]').forEach(function (b) {
      b.addEventListener('click', function () {
        area = parseFloat(b.getAttribute('data-area'));
        areaText.textContent = area.toFixed(2) + ' cm²';
        document.querySelectorAll('[data-area]').forEach(function (x) { x.classList.toggle('on', x === b); });
        calc();
      });
    });
    calc();
  }

  /* ---- Tooltip: tap/click toggles (tablets have no hover); Escape or click elsewhere closes ---- */
  document.querySelectorAll('.tip').forEach(function (t) {
    var b = t.querySelector('.tip-btn');
    b.addEventListener('click', function (e) { e.stopPropagation(); t.classList.toggle('open'); });
    document.addEventListener('click', function () { t.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') t.classList.remove('open'); });
  });

  /* ---- Application, option B:
 "Next application" radios (default: continue based on ulcer area) ---- */
  var optRadios = document.getElementById('opt-radios');
  if (optRadios) {
    var rBlock = document.getElementById('r-units-block');
    var rSync = function () { rBlock.hidden = document.getElementById('r-stop').checked; };   // no next application: no units to count
    document.querySelectorAll('input[name="next-app"]').forEach(function (r) { r.addEventListener('change', rSync); });
    rSync();
    /* panel switch: Radios (B, default) / Checkboxes (A) */
    var optChecks = document.getElementById('opt-checks'), addlNum = document.getElementById('addl-num');
    var setOpt = function (which) {
      var radios = which === 'radios';
      optRadios.hidden = !radios; optChecks.hidden = radios;
      addlNum.textContent = radios ? '9.' : '10.';
      document.querySelectorAll('[data-opt]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-opt') === which); });
    };
    document.querySelectorAll('[data-opt]').forEach(function (b) {
      b.addEventListener('click', function () { setOpt(b.getAttribute('data-opt')); });
    });
    setOpt('radios');
  }

  /* ---- Application: consent older than 120 days ---- */
  var date = document.getElementById('consent-date');
  if (date) {
    var msg = document.getElementById('consent-msg');
    var save = document.getElementById('save');
    var LIMIT = 120;
    function iso(d) { var m = ('0' + (d.getMonth() + 1)).slice(-2), dd = ('0' + d.getDate()).slice(-2); return d.getFullYear() + '-' + m + '-' + dd; }
    function daysAgo(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return iso(d); }
    function age() {
      if (!date.value) return null;
      var p = date.value.split('-'), c = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date(); t.setHours(0, 0, 0, 0);
      return Math.round((t - c) / 86400000);
    }
    function checkConsent() {
      var a = age(), stale = a !== null && a > LIMIT, empty = a === null;
      date.classList.toggle('invalid', stale || empty);
      date.setAttribute('aria-invalid', (stale || empty) ? 'true' : 'false');
      msg.hidden = !stale;
      save.disabled = stale || empty;
    }
    function setAge(n) { date.value = daysAgo(n); checkConsent(); }
    date.addEventListener('input', checkConsent);
    date.addEventListener('change', checkConsent);
    document.querySelectorAll('[data-age]').forEach(function (b) {
      b.addEventListener('click', function () { setAge(+b.getAttribute('data-age')); });
    });
    setAge(59);   // opens pre-filled from the previous SSG Application, still valid
  }

  var resetBtn = document.getElementById('reset');
  if (resetBtn) resetBtn.addEventListener('click', function () { location.reload(); });
})();
