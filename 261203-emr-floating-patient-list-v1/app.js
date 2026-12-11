/* 261203-EMR-FLOATING PATIENT LIST — v1
   Prototype behaviour only: open / close / expand the panel, switch the launcher option, sort and search the list. */
(function () {
  var panel = document.getElementById('patient-panel');
  var launchers = document.querySelectorAll('[data-open-panel]');

  function setOpen(open) {
    panel.hidden = !open;
    launchers.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  launchers.forEach(function (b) {
    b.addEventListener('click', function () { setOpen(panel.hidden); });
  });
  panel.querySelector('[data-close-panel]').addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

  var expandBtn = panel.querySelector('[data-expand]');
  expandBtn.addEventListener('click', function () {
    var on = panel.classList.toggle('expanded');
    expandBtn.querySelector('.mi').textContent = on ? 'fullscreen_exit' : 'fullscreen';
    expandBtn.setAttribute('aria-label', on ? 'Shrink panel' : 'Expand panel');
  });

  // Prototype control: which launcher option shows
  var demoBtns = document.querySelectorAll('.demo-btn');
  demoBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      document.body.setAttribute('data-launcher', b.getAttribute('data-launcher'));
      demoBtns.forEach(function (x) { x.classList.toggle('on', x === b); });
    });
  });
  var start = new URLSearchParams(location.search).get('launcher');
  if (start && document.querySelector('.demo-btn[data-launcher="' + start + '"]')) {
    document.querySelector('.demo-btn[data-launcher="' + start + '"]').click();
  }
  if (new URLSearchParams(location.search).get('panel') === 'open') setOpen(true);

  // Sort and search (demo only)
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
  document.getElementById('pl-search').addEventListener('input', function (e) {
    var q = e.target.value.trim().toLowerCase();
    Array.prototype.forEach.call(body.rows, function (r) {
      var t = (r.cells[0].textContent + ' ' + r.cells[1].textContent + ' ' + r.cells[2].textContent).toLowerCase();
      r.style.display = t.indexOf(q) === -1 ? 'none' : '';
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
  expandBtn.addEventListener('click', clamp);
  window.addEventListener('resize', clamp);
})();
