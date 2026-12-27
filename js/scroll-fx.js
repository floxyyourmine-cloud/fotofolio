(function () {
  var F = window.Finza;
  if (F.reduceMotion) return;

  var GSAP_SRC = 'https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js';
  var ST_SRC = 'https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/ScrollTrigger.min.js';
  var LENIS_SRC = 'https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js';
  var preloader = document.getElementById('preloader');
  var lenis = null, pendingHeadings = [], armed = false, pageStarted = false;

  function splitWords(el) {
    var text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    var words = text.split(/\s+/);
    el.textContent = '';
    words.forEach(function (word, idx) {
      var wrap = document.createElement('span'); wrap.className = 'word-wrap'; wrap.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span'); inner.className = 'word'; inner.style.setProperty('--wi', idx); inner.textContent = word;
      wrap.appendChild(inner); el.appendChild(wrap);
      if (idx < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
  document.querySelectorAll('h1, h2, h3').forEach(function (h) {
    if (h.tagName === 'H3' && h.closest('.work, #showcase, .blocks-stage')) return;
    splitWords(h);
    if (h.tagName !== 'H1') pendingHeadings.push(h);
  });

  function cssArm() {
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var words = en.target.querySelectorAll('.word');
          words.forEach(function (w) { w.classList.toggle('is-in', en.isIntersecting); });
        });
      }, { threshold: 0.02 });
      pendingHeadings.forEach(function (h) {
        var trg = h.closest('.h-panel') ? (document.getElementById('h-scroll-wrap') || h) : (h.closest('.section') || h);
        if (trg !== h) {
          // Observe section wrapper agar judul sticky tidak out di tengah
          h.querySelectorAll('.word').forEach(function (w) { w.classList.add('is-in'); });
        } else {
          obs.observe(h);
        }
      });
    } else {
      pendingHeadings.forEach(function (h) { h.querySelectorAll('.word').forEach(function (w) { w.classList.add('is-in'); }); });
    }
    pendingHeadings = [];
  }
  F.heroReveal = function () {
    if (!F.lite && typeof gsap !== 'undefined') {
      var w = document.querySelectorAll('h1 .word');
      if (w.length) gsap.fromTo(w, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06 });
    } else {
      document.querySelectorAll('h1 .word').forEach(function (w) { w.classList.add('is-in'); });
    }
  };
  F.armHeadings = function () { armed = true; if (F.lite) cssArm(); else if (typeof ScrollTrigger !== 'undefined') gsapArm(); };

  function gsapArm() {
    pendingHeadings.forEach(function (h) {
      var w = h.querySelectorAll('.word');
      if (!w.length) return;
      var trg = h.closest('.h-panel') ? (document.getElementById('h-scroll-wrap') || h) : (h.closest('.section') || h);
      gsap.fromTo(w, { yPercent: 110, opacity: 0 }, {
        yPercent: 0, opacity: 1, duration: 0.65, ease: 'power3.out', stagger: 0.055,
        scrollTrigger: { trigger: trg, start: 'top 88%', end: 'bottom 12%', toggleActions: 'play reverse play reverse' }
      });
    });
    pendingHeadings = [];
  }

  function initParallax() {
    if (F.lite || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    var k = window.innerWidth < 640 ? 0.5 : 1;
    function par(sel, from, to, trgSel, start, end, scrub) {
      var el = document.querySelector(sel), trg = document.querySelector(trgSel);
      if (el && trg) gsap.fromTo(el, { '--py': from }, { '--py': to, ease: 'none', scrollTrigger: { trigger: trg, start: start, end: end, scrub: scrub } });
    }
    par('.portrait-card', '0px', (-80 * k) + 'px', '#home', 'top top', 'bottom top', 0.6);
    par('.hero-text', '0px', (36 * k) + 'px', '#home', 'top top', 'bottom top', 0.6);
    par('.work-feature .shot img', '-7%', '7%', '.work-feature', 'top bottom', 'bottom top', true);
  }

  F.registerPageInit(function () { pageStarted = true; initParallax(); });
  if (!preloader) F.heroReveal();
  if (F.lite) return;
  F.loadScript(LENIS_SRC, function () {
    if (typeof Lenis === 'undefined') return;
    lenis = F.lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    if (preloader && document.body.classList.contains('loading')) lenis.stop();
    (function raf(t) { if (typeof gsap === 'undefined') { lenis.raf(t); requestAnimationFrame(raf); } })(performance.now());
  });
  F.loadScript(GSAP_SRC, function () {
    F.loadScript(ST_SRC, function () {
      if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
      if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
      if (armed) gsapArm();
      if (pageStarted) initParallax();
    });
  });
})();
