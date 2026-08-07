/* CALIBRE — minimal interaction layer. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Mobile menu ---- */
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
        burger.focus();
      }
    });
  }

  /* ---- Reveal on scroll ---- */
  var rv = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window) || reduce) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }

  /* ---- Score gauge + dimension bars ---- */
  function band(v) { return v < 50 ? 'bad' : v < 75 ? 'mid' : 'good'; }
  var COL = { bad: '#B4342A', mid: '#C79A2B', good: '#1F6F5C' };

  function runGauge(card) {
    if (card.dataset.done) return;
    card.dataset.done = '1';

    var circle = card.querySelector('.gauge-fg');
    var num = card.querySelector('.gauge-num');
    var target = parseInt(card.dataset.score, 10) || 0;

    if (circle) {
      var r = circle.r.baseVal.value;
      var C = 2 * Math.PI * r;
      circle.style.strokeDasharray = C;
      circle.style.strokeDashoffset = C;
      circle.style.stroke = COL[band(target)];
      // force reflow so the transition runs
      void circle.getBoundingClientRect();
      circle.style.strokeDashoffset = reduce ? C * (1 - target / 100) : C * (1 - target / 100);
    }
    if (num) {
      num.style.color = COL[band(target)];
      if (reduce) { num.textContent = target; }
      else {
        var t0 = null, DUR = 1000;
        (function tick(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / DUR, 1);
          num.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      }
    }
    card.querySelectorAll('.dim').forEach(function (d, i) {
      var v = parseInt(d.dataset.v, 10) || 0;
      var fill = d.querySelector('.dim-fill');
      var val = d.querySelector('.dim-v');
      var b = band(v);
      if (fill) {
        fill.classList.add('s-' + b);
        setTimeout(function () { fill.style.width = v + '%'; }, reduce ? 0 : 120 + i * 70);
      }
      if (val) { val.classList.add('c-' + b); val.textContent = v; }
    });
  }

  var gauges = document.querySelectorAll('.gauge-card');
  if (gauges.length) {
    if (!('IntersectionObserver' in window)) {
      gauges.forEach(runGauge);
    } else {
      var gio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { runGauge(en.target); gio.unobserve(en.target); } });
      }, { threshold: 0.35 });
      gauges.forEach(function (g) { gio.observe(g); });
    }
  }

  /* ---- Year ---- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
