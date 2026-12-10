// Kora marketing site. Progressive enhancement only: every page is complete
// without this file.
(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- copy buttons: <button data-copy="text"> with a .lbl child ----
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var lbl = btn.querySelector('.lbl') || btn;
      var done = function () {
        var prev = lbl.textContent;
        lbl.textContent = 'copied ✓';
        setTimeout(function () { lbl.textContent = prev; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { lbl.textContent = 'press ⌘C'; });
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* nothing */ }
        document.body.removeChild(ta);
      }
    });
  });

  // ---- landing: agent switcher ----
  // Status mirrors the app: only Claude Code has an adapter today.
  var AGENTS = {
    claude: { name: 'Claude Code', accent: '#d97757', status: 'available', account: 'work · Max', model: 'sonnet', tab: 'claude · gateway' },
    codex: { name: 'Codex', accent: '#19c37d', status: 'planned', account: '—', model: 'gpt-5-codex', tab: 'codex' },
    gemini: { name: 'Gemini CLI', accent: '#4587f5', status: 'planned', account: '—', model: 'gemini-2.5-pro', tab: 'gemini' },
    cursor: { name: 'Cursor Agent', accent: '#9b8cff', status: 'planned', account: '—', model: '—', tab: 'cursor' },
    aider: { name: 'Aider', accent: '#e8a33d', status: 'planned', account: '—', model: '—', tab: 'aider' }
  };
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-agent]'));
  var demo = document.querySelector('[data-demo]');
  if (chips.length && demo) {
    var order = chips.map(function (c) { return c.getAttribute('data-agent'); });
    var idx = 0, touched = false, timer = null;
    var set = function (field, value) {
      demo.querySelectorAll('[data-f="' + field + '"]').forEach(function (el) { el.textContent = value; });
    };
    var select = function (id) {
      var a = AGENTS[id];
      if (!a) return;
      idx = order.indexOf(id);
      document.body.style.setProperty('--ac', a.accent);
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-agent') === id)); });
      set('name', a.name); set('account', a.account); set('model', a.model); set('tab', a.tab);
      var badge = demo.querySelector('[data-f="status"]');
      badge.textContent = a.status === 'available' ? 'connected' : 'not connected';
      badge.classList.toggle('ok', a.status === 'available');
      demo.querySelector('[data-live]').hidden = a.status !== 'available';
      demo.querySelector('[data-planned]').hidden = a.status === 'available';
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        touched = true;
        if (timer) clearInterval(timer);
        select(c.getAttribute('data-agent'));
      });
    });
    if (!reduced) {
      timer = setInterval(function () {
        if (touched || document.hidden) return;
        select(order[(idx + 1) % order.length]);
      }, 3200);
    }
  }

  // ---- changelog: type filter ----
  var filters = document.querySelectorAll('.filters button[data-filter]');
  if (filters.length) {
    var apply = function (f) {
      filters.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === f)); });
      document.querySelectorAll('.release').forEach(function (rel) {
        var shown = 0;
        rel.querySelectorAll('li[data-type]').forEach(function (li) {
          var ok = f === 'all' || li.getAttribute('data-type') === f;
          li.hidden = !ok;
          if (ok) shown++;
        });
        rel.hidden = shown === 0;
      });
    };
    filters.forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-filter')); });
    });
  }

  // ---- docs: highlight the section in view ----
  var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var mark = function (id) {
      tocLinks.forEach(function (a) { a.classList.toggle('on', a === byId[id]); });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
})();
