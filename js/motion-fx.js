(function () {
  var F = window.Finza;
  if (F.reduceMotion) return;

  var MOTION_SRC = 'https://cdn.jsdelivr.net/npm/motion@11.15.0/dist/motion.js';

  function initCssReveals() {
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-in', en.isIntersecting); });
    }, { threshold: 0.02 });

    document.querySelectorAll('.quote-card, #contact .contact-form').forEach(function (el) {
      el.classList.add('fx-reveal'); obs.observe(el);
    });
    ['.contacts', '.skills-grid'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (list) {
        list.querySelectorAll('li, .skill-card').forEach(function (item, idx) {
          item.classList.add('fx-reveal');
          item.style.setProperty('--fi', idx);
          obs.observe(item);
        });
      });
    });
  }

  function initMotion() {
    if (typeof Motion === 'undefined') { initCssReveals(); return; }
    var animate = Motion.animate, inView = Motion.inView, stagger = Motion.stagger;
    var canHover = !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Contact & Quote muncul dari bawah (animasi in & out saat masuk/keluar layar)
    document.querySelectorAll('.quote-card, #contact .contact-form').forEach(function (card) {
      card.style.opacity = '0';
      inView(card, function () {
        animate(card, { opacity: [0, 1], y: [28, 0] }, { duration: 0.6, easing: [0.22, 1, 0.36, 1] });
        return function () { animate(card, { opacity: 0, y: 28 }, { duration: 0.3, easing: 'ease-in' }); };
      }, { amount: 0.02 });
    });

    ['.contacts', '.skills-grid'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (list) {
        var items = list.querySelectorAll('li, .skill-card');
        if (!items.length) return;
        items.forEach(function (item) { item.style.opacity = '0'; });
        inView(list, function () {
          animate(items, { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, delay: stagger(0.06), easing: [0.22, 1, 0.36, 1] });
          return function () { animate(items, { opacity: 0, y: 18 }, { duration: 0.25, easing: 'ease-in' }); };
        }, { amount: 0.02 });
      });
    });

    if (!canHover) return;
    document.querySelectorAll('.skill-card').forEach(function (c) {
      c.addEventListener('mouseenter', function () { animate(c, { y: -3 }, { duration: 0.2, easing: 'ease-out' }); });
      c.addEventListener('mouseleave', function () { animate(c, { y: 0 }, { duration: 0.2, easing: 'ease-out' }); });
    });
    document.querySelectorAll('.project, .work').forEach(function (c) {
      var img = c.querySelector('.shot img');
      c.addEventListener('mouseenter', function () {
        animate(c, { y: -4 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
        if (img) animate(img, { scale: 1.03 }, { duration: 0.4, easing: [0.22, 1, 0.36, 1] });
      });
      c.addEventListener('mouseleave', function () {
        animate(c, { y: 0 }, { duration: 0.25, easing: [0.22, 1, 0.36, 1] });
        if (img) animate(img, { scale: 1 }, { duration: 0.4, easing: [0.22, 1, 0.36, 1] });
      });
    });
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('mouseenter', function () { animate(b, { scale: 1.02, y: -1 }, { duration: 0.18, easing: 'ease-out' }); });
      b.addEventListener('mouseleave', function () { animate(b, { scale: 1, y: 0 }, { duration: 0.18, easing: 'ease-out' }); });
    });
    document.querySelectorAll('.log li, .contacts li').forEach(function (item) {
      item.addEventListener('mouseenter', function () { animate(item, { x: 4 }, { duration: 0.2, easing: 'ease-out' }); });
      item.addEventListener('mouseleave', function () { animate(item, { x: 0 }, { duration: 0.2, easing: 'ease-out' }); });
    });
  }

  F.registerPageInit(function () {
    if (F.lite) { initCssReveals(); return; }
    if (typeof Motion !== 'undefined') initMotion();
    else F.loadScript(MOTION_SRC, initMotion);
  });
})();
