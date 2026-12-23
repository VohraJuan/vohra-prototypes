/* Clinical Outcomes Dashboard — Quick Guide
   Tabs: one section visible at a time. The URL hash (#sign-in, #overview, #alerts)
   selects the tab, so a link can open the guide straight to a section. */

(function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs__tab'));
    var ids = tabs.map(function (tab) { return tab.getAttribute('aria-controls'); });

    function show(id, moveFocus) {
        if (ids.indexOf(id) === -1) id = ids[0];
        tabs.forEach(function (tab) {
            var selected = tab.getAttribute('aria-controls') === id;
            tab.setAttribute('aria-selected', selected);
            tab.tabIndex = selected ? 0 : -1;
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
            if (selected && moveFocus) tab.focus();
        });
        window.scrollTo(0, 0);
    }

    function fromHash() { show(location.hash.slice(1), false); }

    tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () {
            history.pushState(null, '', '#' + ids[i]);
            show(ids[i], false);
        });
        tab.addEventListener('keydown', function (e) {
            var next = null;
            if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
            if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
            if (e.key === 'Home') next = 0;
            if (e.key === 'End') next = tabs.length - 1;
            if (next === null) return;
            e.preventDefault();
            history.pushState(null, '', '#' + ids[next]);
            show(ids[next], true);
        });
    });

    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    fromHash();
    // A deep link (#alerts) makes the browser jump to the section; keep the header in view
    window.addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, 0); }, 0); });
})();

/* Sub-tabs inside a section (Sign in: one way to open the dashboard at a time) */
(function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.subtabs__tab'));

    function show(id, moveFocus) {
        tabs.forEach(function (tab) {
            var selected = tab.getAttribute('aria-controls') === id;
            tab.setAttribute('aria-selected', selected);
            tab.tabIndex = selected ? 0 : -1;
            document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
            if (selected && moveFocus) tab.focus();
        });
    }

    tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function () { show(tab.getAttribute('aria-controls'), false); });
        tab.addEventListener('keydown', function (e) {
            var next = null;
            if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
            if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
            if (next === null) return;
            e.preventDefault();
            show(tabs[next].getAttribute('aria-controls'), true);
        });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-subtab]'), function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            show(link.getAttribute('data-subtab'), true);
        });
    });
})();
