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

  /* ---- Application, option B: "Next application" radios (default: continue based on ulcer area) ---- */
  var optRadios = document.getElementById('opt-radios');
  if (optRadios) {
    var rUnique = document.getElementById('r-unique');
    var rQtyWrap = document.getElementById('r-qty');
    var rQty = document.getElementById('r-units');
    var rValid = function () { return /^[1-9][0-9]*$/.test(rQty.value); };
    var rSync = function () {
      rQtyWrap.hidden = !rUnique.checked;
      if (!rUnique.checked) { rQty.value = ''; rQty.classList.remove('invalid'); rQty.removeAttribute('aria-invalid'); }
      else rQty.focus();
    };
    document.querySelectorAll('input[name="next-app"]').forEach(function (r) { r.addEventListener('change', rSync); });
    rQty.addEventListener('input', function () {
      rQty.value = rQty.value.replace(/[^0-9]/g, '');
      if (rQty.classList.contains('invalid') && rValid()) { rQty.classList.remove('invalid'); rQty.removeAttribute('aria-invalid'); }
    });
    rQty.addEventListener('blur', function () {
      if (rUnique.checked && !rValid()) { rQty.classList.add('invalid'); rQty.setAttribute('aria-invalid', 'true'); }
    });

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
