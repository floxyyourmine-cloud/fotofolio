(function () {
  var nav = document.getElementById('menu');
  var toggle = document.querySelector('.menu-btn');
  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll('a')) : [];
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lite = document.documentElement.classList.contains('lite');
  var loadedScripts = {};
  var pageInits = [];

  function loadScript(src, cb) {
    if (loadedScripts[src] === true) { if (cb) cb(); return; }
    if (Array.isArray(loadedScripts[src])) { if (cb) loadedScripts[src].push(cb); return; }
    loadedScripts[src] = cb ? [cb] : [];
    var s = document.createElement('script');
    s.src = src;
    s.onload = function () {
      var cbs = loadedScripts[src];
      loadedScripts[src] = true;
      if (Array.isArray(cbs)) cbs.forEach(function (fn) { fn(); });
    };
    s.onerror = function () { delete loadedScripts[src]; };
    document.head.appendChild(s);
  }

  window.Finza = {
    lite: lite,
    reduceMotion: reduceMotion,
    loadScript: loadScript,
    registerPageInit: function (fn) { pageInits.push(fn); },
    startPage: function () { pageInits.forEach(function (fn) { fn(); }); }
  };

  // Fallback gambar: pakai placeholder jika gagal dimuat
  var INLINE_PH = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200"><rect width="900" height="1200" fill="#12121a"/>' +
    '<circle cx="450" cy="470" r="150" fill="#2a2a3a"/><path d="M150 1200c0-260 130-400 300-400s300 140 300 400z" fill="#2a2a3a"/></svg>');
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    var useFallback = function () {
      if (img.dataset.fbTried === '2') return;
      if (img.dataset.fbTried === '1') {
        img.dataset.fbTried = '2'; img.src = INLINE_PH;
      } else {
        img.dataset.fbTried = '1'; img.src = img.getAttribute('data-fallback');
      }
      img.classList.add('is-fallback');
    };
    img.addEventListener('error', useFallback);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) useFallback();
  });

  // Mobile menu
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active nav indicator with smooth sliding pill
  var navPill = null, pillTimer = 0, currentActive = null;
  if (nav && links.length) {
    navPill = document.createElement('span');
    navPill.className = 'nav-pill';
    navPill.setAttribute('aria-hidden', 'true');
    nav.insertBefore(navPill, nav.firstChild);
  }

  function moveNavPill(el, instant) {
    if (!navPill || !el || window.innerWidth <= 860) return;
    if (instant) navPill.classList.add('is-instant');
    else if (currentActive && currentActive !== el) {
      navPill.classList.add('is-moving');
      clearTimeout(pillTimer);
      pillTimer = setTimeout(function () { navPill.classList.remove('is-moving'); }, 420);
    }
    currentActive = el;
    navPill.style.width = el.offsetWidth + 'px';
    navPill.style.height = el.offsetHeight + 'px';
    navPill.style.transform = 'translate3d(' + el.offsetLeft + 'px, ' + el.offsetTop + 'px, 0)';
    navPill.classList.add('is-ready');
    if (instant) {
      void navPill.offsetWidth;
      navPill.classList.remove('is-instant');
    }
  }

  function setActiveLink(targetHref) {
    if (currentActive && currentActive.getAttribute('href') === targetHref) return;
    var matched = null;
    links.forEach(function (a) {
      var on = a.getAttribute('href') === targetHref;
      a.classList.toggle('active', on);
      if (on) { a.setAttribute('aria-current', 'true'); matched = a; }
      else a.removeAttribute('aria-current');
    });
    if (matched) moveNavPill(matched, false);
  }
  window.Finza.setActiveNav = setActiveLink;

  if (nav && links.length) {
    var initial = nav.querySelector('a.active') || links[0];
    moveNavPill(initial, true);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { moveNavPill(nav.querySelector('a.active') || links[0], true); });
    }
    window.addEventListener('resize', function () {
      moveNavPill(nav.querySelector('a.active') || links[0], true);
    }, { passive: true });
    links.forEach(function (a) {
      a.addEventListener('click', function () { setActiveLink(a.getAttribute('href')); });
    });
  }

  if ('IntersectionObserver' in window && links.length) {
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        setActiveLink('#' + en.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) spy.observe(s); });
  }
})();
