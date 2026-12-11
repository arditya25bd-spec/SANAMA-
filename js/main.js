/* Sanama+ Coffee and Space - small helpers (the layout itself is pure HTML/CSS) */
(function () {
  'use strict';
  window.__rv = 1;   // tells the inline <head> script that this file loaded (it otherwise un-hides the page after 4s)

  // 1) tell assistive tech which nav item is the current page
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (file === '') file = 'index.html';
  var header = document.querySelector('header');
  if (header) {
    header.querySelectorAll('a.hit').forEach(function (a) {
      var target = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
      if (target === file || (file === '' && target === 'index.html')) a.setAttribute('aria-current', 'page');
    });
  }

  // 2) if the page is opened with #section, make sure we land on it once images/fonts settled
  //    (positions are fixed by the design grid, so this is just a safety net)
  function jumpToHash() {
    if (!location.hash || location.hash.length < 2) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) el.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('load', function () { if (location.hash) setTimeout(jumpToHash, 50); });

  // 3) button / link hover: the transparent <a class="hit"> sits on top of the design, so we light up every
  //    element that shares its data-g (background, label, icon ...). Colours + motion live in css/style.css (.hov)
  var active = { hover: null, focus: null };
  function paint() {
    var want = {};
    if (active.hover) want[active.hover] = 1;
    if (active.focus) want[active.focus] = 1;
    document.querySelectorAll('.hov').forEach(function (el) {
      if (!want[el.getAttribute('data-g')]) el.classList.remove('hov');
    });
    Object.keys(want).forEach(function (g) {
      document.querySelectorAll('[data-g="' + g + '"]').forEach(function (el) { el.classList.add('hov'); });
    });
  }
  function hitOf(target) { return target && target.closest ? target.closest('a.hit[data-g]') : null; }
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;                       // no sticky hover after a tap
    var a = hitOf(e.target), g = a ? a.getAttribute('data-g') : null;
    if (g !== active.hover) { active.hover = g; paint(); }
  });
  document.documentElement.addEventListener('mouseleave', function () { active.hover = null; paint(); });
  document.addEventListener('focusin', function (e) {
    var a = hitOf(e.target);
    if (a && a.matches(':focus-visible')) { active.focus = a.getAttribute('data-g'); paint(); }
  });
  document.addEventListener('focusout', function () { active.focus = null; paint(); });

  // 4) scroll reveal: each block (.rv) fades in and rises a little, once, when it scrolls into view.
  //    Blocks that appear together are staggered by ~90ms. Reduced-motion / old browsers: everything is just shown.
  var blocks = [].slice.call(document.querySelectorAll('.rv'));
  function showAll() { blocks.forEach(function (el) { el.classList.add('in'); }); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (blocks.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      var io = new IntersectionObserver(function (entries) {
        var vis = entries.filter(function (en) { return en.isIntersecting; });
        vis.sort(function (a, b) {
          var A = a.boundingClientRect, B = b.boundingClientRect;
          return (Math.round(A.top / 40) - Math.round(B.top / 40)) || (A.left - B.left);
        });
        vis.forEach(function (en, i) {
          en.target.style.setProperty('--d', Math.min(i, 5) * 90 + 'ms');
          en.target.classList.add('in');
          io.unobserve(en.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      blocks.forEach(function (el) { io.observe(el); });
      window.addEventListener('beforeprint', showAll);
      // blocks in the last few pixels of the page can never climb above the observer's bottom margin: show them at the end of the page
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4) {
            blocks.forEach(function (el) { if (!el.classList.contains('in')) { el.classList.add('in'); io.unobserve(el); } });
          }
        });
      }, { passive: true });
    }
  }
})();
