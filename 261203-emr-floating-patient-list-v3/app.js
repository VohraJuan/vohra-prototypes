/* 261203-EMR-FLOATING PATIENT LIST — v3
   Prototype behaviour only: open / close the panel, the flyout (option D), switch the launcher option, sort the list. */
(function () {
  var panel = document.getElementById('patient-panel');
  var launchers = document.querySelectorAll('[data-open-panel]');

  function setOpen(open) {
    panel.hidden = !open;
    launchers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  // Option D: one edge tab opens a flyout with Vëda and Patient List
  var flyout = document.getElementById('tab-flyout');
  var flyTab = document.querySelector('[data-flyout]');
  var vedaSvg = document.querySelector('.edge-tab.veda svg');
  if (vedaSvg) {
    flyout.querySelector('.fly-veda').appendChild(vedaSvg.cloneNode(true));
    document.querySelector('.tab-veda-icon').appendChild(vedaSvg.cloneNode(true));
  }
  function setFlyout(open) {
    flyout.setAttribute('data-open', open ? 'true' : 'false');
    flyTab.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  flyTab.addEventListener('click', function (e) { e.stopPropagation(); setFlyout(flyout.getAttribute('data-open') !== 'true'); });
  flyout.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { setFlyout(false); });

  launchers.forEach(function (b) {
    b.addEventListener('click', function () { setOpen(panel.hidden); setFlyout(false); });
  });
  panel.querySelector('[data-close-panel]').addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setFlyout(false); if (!panel.hidden) setOpen(false); }
  });

  // Prototype controls: which launcher option shows, and label or icon-only style (A and B)
  var demoBtns = document.querySelectorAll('.demo-btn');
  demoBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      document.body.setAttribute('data-launcher', b.getAttribute('data-launcher'));
      document.body.setAttribute('data-style', b.getAttribute('data-style'));
      demoBtns.forEach(function (x) { x.classList.toggle('on', x === b); });
      setFlyout(false);
    });
  });
  var q = new URLSearchParams(location.search);  // ?launcher=a&style=icon
  var start = document.querySelector('.demo-btn[data-launcher="' + q.get('launcher') + '"][data-style="' + (q.get('style') || 'label') + '"]');
  if (start) start.click();
  if (new URLSearchParams(location.search).get('panel') === 'open') setOpen(true);

  // Sort (demo only)
  var table = document.getElementById('pl-table');
  var body = table.tBodies[0];
  var dir = {};
  table.querySelectorAll('[data-sort]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = +btn.getAttribute('data-sort');
      dir[i] = dir[i] === 'asc' ? 'desc' : 'asc';
      var rows = Array.prototype.slice.call(body.rows);
      rows.sort(function (a, b) {
        var x = a.cells[i].textContent.trim(), y = b.cells[i].textContent.trim();
        var n = !isNaN(x) && !isNaN(y) && x !== '' && y !== '';
        var r = n ? x - y : x.localeCompare(y);
        return dir[i] === 'asc' ? r : -r;
      });
      rows.forEach(function (r) { body.appendChild(r); });
      table.querySelectorAll('th button').forEach(function (x) { x.classList.toggle('sorted', x === btn); });
    });
  });

  // Drag the panel by its title bar so it can be moved off an important area (stays inside the page)
  var app = document.querySelector('.app');
  var bar = panel.querySelector('.panel-bar');
  var drag = null;
  function clamp() {
    if (!panel.style.left || panel.hidden) return;
    var x = Math.min(Math.max(0, panel.offsetLeft), app.clientWidth - panel.offsetWidth);
    var y = Math.min(Math.max(0, panel.offsetTop), app.clientHeight - panel.offsetHeight);
    panel.style.left = x + 'px'; panel.style.top = y + 'px';
  }
  bar.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    drag = { x: e.clientX, y: e.clientY, left: panel.offsetLeft, top: panel.offsetTop };
    panel.style.left = drag.left + 'px'; panel.style.top = drag.top + 'px'; panel.style.right = 'auto';
    panel.classList.add('dragging');
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', function (e) {
    if (!drag) return;
    panel.style.left = drag.left + e.clientX - drag.x + 'px';
    panel.style.top = drag.top + e.clientY - drag.y + 'px';
    clamp();
  });
  function endDrag() { drag = null; panel.classList.remove('dragging'); }
  bar.addEventListener('pointerup', endDrag);
  bar.addEventListener('pointercancel', endDrag);
  window.addEventListener('resize', clamp);
})();
