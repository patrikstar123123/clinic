(function () {
  'use strict';

  var root = document.documentElement;
  var T = window.TRANSLATIONS || {};
  var DEFAULT = 'ru';
  var KEY = 'alba-lang';

  var langWrap = document.getElementById('lang');
  var langBtn = document.getElementById('lang-btn');
  var langMenu = document.getElementById('lang-menu');
  var burger = document.getElementById('burger');
  var links = document.getElementById('links');

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }

  function applyLang(lang) {
    var d = T[lang];
    if (!d) return;
    root.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (d[k] !== undefined) el.textContent = d[k];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (d[k] !== undefined) el.setAttribute('aria-label', d[k]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-alt');
      if (d[k] !== undefined) el.setAttribute('alt', d[k]);
    });

    if (d.title_tag) document.title = d.title_tag;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && d.meta_desc) meta.setAttribute('content', d.meta_desc);

    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-current', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
  }

  function setMenu(open) {
    langMenu.hidden = !open;
    langBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function setBurger(open) {
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  langBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(langMenu.hidden); });
  langMenu.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    var lang = b.getAttribute('data-lang');
    applyLang(lang);
    save(lang);
    setMenu(false);
  });
  document.addEventListener('click', function (e) { if (!langWrap.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); setBurger(false); } });
  burger.addEventListener('click', function () { setBurger(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setBurger(false); });

  var start = saved();
  if (!T[start]) start = DEFAULT;
  applyLang(start);

  window.__ready = true;
  if (!root.classList.contains('js')) return;

  var SEL = '.head > *, .row, .price, .step, .about > div:last-child > *, .quote, .quote + p, .contact > div > *, .contact dl > div';
  var els = document.querySelectorAll(SEL);

  var counts = new Map();
  els.forEach(function (el) {
    var n = counts.get(el.parentNode) || 0;
    counts.set(el.parentNode, n + 1);
    el.style.setProperty('--d', Math.min(n, 5) * 90 + 'ms');
  });

  var wrap = document.querySelector('.photo-wrap');
  var img = wrap && wrap.querySelector('img');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });

    if (wrap) {
      var io2 = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { wrap.classList.add('in'); io2.disconnect(); }
      }, { threshold: 0.25 });
      io2.observe(wrap.parentNode);
    }
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
    if (wrap) wrap.classList.add('in');
  }

  var progress = document.getElementById('progress');
  var vh = window.innerHeight;
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || root.scrollTop;
    var max = root.scrollHeight - vh;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (img) {
      var r = wrap.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
        img.style.transform = 'translate3d(0,' + (p * -6).toFixed(2) + '%,0)';
      }
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; onScroll(); }, { passive: true });
  frame();
})();