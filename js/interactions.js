(function () {
  var F = window.Finza;

  // Toggle detail panel dengan efek liquid fill
  document.querySelectorAll('[data-toggle]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('data-toggle'));
    if (!panel) return;
    var closeTimer = null, words = 0;
    panel.querySelectorAll('.details-pad p').forEach(function (p) {
      var parts = p.textContent.trim().split(/\s+/);
      p.textContent = '';
      parts.forEach(function (w, i) {
        var s = document.createElement('span');
        s.className = 'bw'; s.style.setProperty('--i', words++); s.textContent = w;
        p.appendChild(s);
        if (i < parts.length - 1) p.appendChild(document.createTextNode(' '));
      });
    });
    panel.querySelectorAll('.details-pad dl > *').forEach(function (el, i) {
      el.style.setProperty('--i', Math.min(words, 22) + i * 2);
    });
    function refresh() { if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh(); }
    btn.addEventListener('click', function () {
      var show = !panel.classList.contains('open');
      clearTimeout(closeTimer);
      if (show) { panel.hidden = false; void panel.offsetHeight; panel.classList.add('open'); }
      else {
        panel.classList.remove('open');
        closeTimer = setTimeout(function () { if (!panel.classList.contains('open')) panel.hidden = true; }, 900);
      }
      btn.setAttribute('aria-expanded', show); btn.textContent = show ? 'Hide details' : 'Project details';
      setTimeout(refresh, 900);
    });
  });

  // Filter showcase (Semua / Web & Game / Kreasi / Certificates)
  var chips = document.querySelectorAll('.chip[data-filter]');
  var works = document.querySelectorAll('#showcase .work');
  var emptyMsg = document.getElementById('showcase-empty');
  var showcaseEl = document.getElementById('showcase');

  function applyFilter(f) {
    if (f === 'prestasi') {
      var edu = document.getElementById('education');
      var certBtn = document.querySelector('[data-cert-toggle="cert-drawer"]');
      var certDrawer = document.getElementById('cert-drawer');
      if (edu) edu.scrollIntoView({ behavior: F.reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (certBtn && certDrawer && certDrawer.hidden) certBtn.click();
      return;
    }
    var shown = 0;
    chips.forEach(function (c) {
      var on = c.getAttribute('data-filter') === f;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on);
    });
    works.forEach(function (w) {
      var cat = w.getAttribute('data-cat');
      var ok = f === 'all' || cat === f || (f === 'web' && cat === 'game');
      w.hidden = !ok;
      if (ok) { shown++; w.style.opacity = '1'; }
    });
    if (emptyMsg) emptyMsg.hidden = shown > 0;
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      applyFilter(chip.getAttribute('data-filter'));
    });
  });

  document.querySelectorAll('[data-filter-jump]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter-jump');
      var targetEl = null;
      if (f === 'web') targetEl = document.querySelector('#showcase .work[data-cat="game"]');
      else if (f === 'kreasi') targetEl = document.querySelector('#showcase .work[data-cat="kreasi"]');
      else if (f === 'prestasi') targetEl = document.getElementById('education');

      if (f === 'kreasi') {
        var kBtn = document.querySelector('[data-cert-toggle="kreasi-drawer"]');
        var kDrawer = document.getElementById('kreasi-drawer');
        if (kBtn && kDrawer && kDrawer.hidden) kBtn.click();
      } else if (f === 'prestasi') {
        var cBtn = document.querySelector('[data-cert-toggle="cert-drawer"]');
        var cDrawer = document.getElementById('cert-drawer');
        if (cBtn && cDrawer && cDrawer.hidden) cBtn.click();
      }

      if (hWrap && hTrack && targetEl) {
        syncHScrollSize();
        var wrapTop = hWrap.getBoundingClientRect().top + window.pageYOffset;
        var targetX = Math.min(hMaxX, Math.max(0, targetEl.offsetLeft - 40));
        var destY = wrapTop + targetX;
        if (window.Finza && window.Finza.lenis && window.Finza.lenis.scrollTo) {
          window.Finza.lenis.scrollTo(destY, { duration: 1.0 });
        } else {
          window.scrollTo({ top: destY, behavior: F.reduceMotion ? 'auto' : 'smooth' });
        }
      }
    });
  });

  // Toggle mode putih/gelap dengan efek menyebar radial + balik polaritas portal scroll
  var themeInverted = document.documentElement.classList.contains('light');
  var portalInBottom = false;
  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    var rootEl = document.documentElement;
    var labelEl = themeBtn.querySelector('.theme-label');
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    var syncThemeBtn = function () {
      var light = rootEl.classList.contains('light');
      themeBtn.setAttribute('aria-pressed', light);
      themeBtn.setAttribute('aria-label', light ? 'Ganti ke mode gelap' : 'Ganti ke mode putih');
      if (labelEl) labelEl.textContent = light ? 'Mode Gelap' : 'Mode Putih';
      if (themeMeta) themeMeta.setAttribute('content', light ? '#e9ecf4' : '#050507');
    };

    var applyTheme = function () {
      themeInverted = !themeInverted;
      var nextLight = !rootEl.classList.contains('light');
      rootEl.classList.toggle('light', nextLight);
      try { localStorage.setItem('finza-theme', themeInverted ? 'light' : 'dark'); } catch (e) { }
      syncThemeBtn();
    };

    syncThemeBtn();
    themeBtn.addEventListener('click', function () {
      var rect = themeBtn.getBoundingClientRect();
      var x = rect.left + rect.width / 2;
      var y = rect.top + rect.height / 2;
      var endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      if (!document.startViewTransition || F.reduceMotion) {
        applyTheme();
        return;
      }

      var transition = document.startViewTransition(applyTheme);
      transition.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 680, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    });
  }

  // Toggle daftar sertifikat & galeri kreasi (modal overlay agar tidak terpotong track horizontal)
  var openDrawers = [];
  function setDrawerState(drawer, btn, open) {
    if (!drawer) return;
    drawer.hidden = !open;
    if (btn) {
      var closedLabel = btn.getAttribute('data-closed-label') || btn.textContent;
      var openLabel = btn.getAttribute('data-open-label') || 'Tutup Sertifikat';
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? openLabel : closedLabel;
    }
    if (open) {
      if (openDrawers.indexOf(drawer) < 0) openDrawers.push(drawer);
    } else {
      openDrawers = openDrawers.filter(function (d) { return d !== drawer; });
    }
  }

  document.querySelectorAll('[data-cert-toggle]').forEach(function (btn) {
    var id = btn.getAttribute('data-cert-toggle');
    var drawer = document.getElementById(id);
    if (!drawer) return;
    btn.setAttribute('data-closed-label', btn.textContent);
    // Pindahkan ke document.body agar position: fixed bebas dari transform .h-track
    document.body.appendChild(drawer);

    btn.addEventListener('click', function () {
      setDrawerState(drawer, btn, drawer.hidden);
    });

    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) setDrawerState(drawer, btn, false);
    });

    var closeBtn = drawer.querySelector('[data-cert-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setDrawerState(drawer, btn, false);
      });
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openDrawers.length) {
      var last = openDrawers[openDrawers.length - 1];
      var btn = document.querySelector('[data-cert-toggle="' + last.id + '"]');
      setDrawerState(last, btn, false);
    }
  });

  // Klik preview folder ikut membuka galeri/sertifikat
  document.querySelectorAll('[data-folder-for]').forEach(function (folder) {
    var targetId = folder.getAttribute('data-folder-for');
    var toggleBtn = document.querySelector('[data-cert-toggle="' + targetId + '"]');
    if (toggleBtn) folder.addEventListener('click', function () { toggleBtn.click(); });
  });

  // Foto: efek symbiote di sekitar cursor berubah ke versi ilustrasi (khusus mouse/trackpad)
  var pWrap = document.getElementById('portrait-wrap');
  var sMain = document.getElementById('symbiote-blob');
  var sT1 = document.getElementById('symbiote-t1');
  var sT2 = document.getElementById('symbiote-t2');
  var sT3 = document.getElementById('symbiote-t3');
  if (pWrap && sMain && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var tx = 0, ty = 0, tr = 0;
    var cx = 0, cy = 0, cr = 0;
    var t1x = 0, t1y = 0, t2x = 0, t2y = 0, t3x = 0, t3y = 0;
    var sRaf = 0;

    var tickSymbiote = function () {
      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      cr += (tr - cr) * 0.16;
      t1x += (cx - t1x) * 0.13; t1y += (cy - t1y) * 0.13;
      t2x += (t1x - t2x) * 0.11; t2y += (t1y - t2y) * 0.11;
      t3x += (t2x - t3x) * 0.09; t3y += (t2y - t3y) * 0.09;

      sMain.setAttribute('cx', cx.toFixed(1));
      sMain.setAttribute('cy', cy.toFixed(1));
      sMain.setAttribute('r', Math.max(0, cr).toFixed(1));
      if (sT1) { sT1.setAttribute('cx', t1x.toFixed(1)); sT1.setAttribute('cy', t1y.toFixed(1)); sT1.setAttribute('r', Math.max(0, cr * 0.52).toFixed(1)); }
      if (sT2) { sT2.setAttribute('cx', t2x.toFixed(1)); sT2.setAttribute('cy', t2y.toFixed(1)); sT2.setAttribute('r', Math.max(0, cr * 0.36).toFixed(1)); }
      if (sT3) { sT3.setAttribute('cx', t3x.toFixed(1)); sT3.setAttribute('cy', t3y.toFixed(1)); sT3.setAttribute('r', Math.max(0, cr * 0.24).toFixed(1)); }

      if (Math.abs(tr - cr) > 0.25 || Math.abs(tx - t3x) > 0.4 || Math.abs(ty - t3y) > 0.4) {
        sRaf = requestAnimationFrame(tickSymbiote);
      } else {
        sRaf = 0;
      }
    };

    var movePeek = function (e) {
      var r = pWrap.getBoundingClientRect();
      var sx = pWrap.offsetWidth / r.width, sy = pWrap.offsetHeight / r.height;
      tx = (e.clientX - r.left) * sx;
      ty = (e.clientY - r.top) * sy;
      if (!sRaf) sRaf = requestAnimationFrame(tickSymbiote);
    };
    pWrap.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'touch') {
        movePeek(e);
        if (cr < 1) { cx = t1x = t2x = t3x = tx; cy = t1y = t2y = t3y = ty; }
        tr = 112;
        pWrap.classList.add('peek');
        if (!sRaf) sRaf = requestAnimationFrame(tickSymbiote);
      }
    });
    pWrap.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') movePeek(e); });
    pWrap.addEventListener('pointerleave', function () {
      tr = 0;
      pWrap.classList.remove('peek');
      if (!sRaf) sRaf = requestAnimationFrame(tickSymbiote);
    });
  }

  // Skill bars: isi bar saat terlihat di layar
  var skillBars = document.querySelector('.skill-bars');
  if (skillBars && !F.reduceMotion && 'IntersectionObserver' in window) {
    skillBars.classList.add('armed');
    var barObs = new IntersectionObserver(function (entries) {
      skillBars.classList.toggle('in', entries[0].isIntersecting);
    }, { threshold: 0.3 });
    barObs.observe(skillBars);
  }

  // Horizontal scroll track untuk Projects -> Education & Experience
  var hWrap = document.getElementById('h-scroll-wrap');
  var hTrack = document.getElementById('h-track');
  var hMaxX = 0, hCurX = 0, hTargetX = 0, hRaf = 0;

  function syncHScrollSize() {
    if (!hWrap || !hTrack) return;
    hMaxX = Math.max(0, hTrack.scrollWidth - window.innerWidth);
    hWrap.style.height = (window.innerHeight + hMaxX) + 'px';
  }

  function renderHScroll() {
    hRaf = 0;
    if (!hWrap || !hTrack) return;
    var rect = hWrap.getBoundingClientRect();
    var p = hMaxX > 0 ? Math.min(1, Math.max(0, -rect.top / hMaxX)) : 0;
    hTargetX = p * hMaxX;
    hCurX += (hTargetX - hCurX) * 0.14;
    if (Math.abs(hTargetX - hCurX) < 0.4) hCurX = hTargetX;
    hTrack.style.transform = 'translate3d(' + (-hCurX).toFixed(1) + 'px, 0, 0)';
    if (Math.abs(hTargetX - hCurX) > 0.4) {
      hRaf = requestAnimationFrame(renderHScroll);
    }
  }

  function updateHScroll() {
    if (!hRaf) hRaf = requestAnimationFrame(renderHScroll);
  }

  if (hWrap && hTrack) {
    syncHScrollSize();
    window.addEventListener('resize', function () { syncHScrollSize(); updateHScroll(); }, { passive: true });
    window.addEventListener('load', syncHScrollSize, { passive: true });
    window.addEventListener('scroll', updateHScroll, { passive: true });
  }

  // Smooth scroll saat klik link navigasi antar section (termasuk panel di dalam track horizontal)
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      var scrollTopY = null;
      if (hWrap && hTrack && (id === '#projects' || id === '#education')) {
        syncHScrollSize();
        var wrapTop = hWrap.getBoundingClientRect().top + window.pageYOffset;
        if (id === '#projects') {
          scrollTopY = wrapTop;
        } else {
          var eduEl = document.getElementById('education');
          var eduX = eduEl ? Math.min(hMaxX, eduEl.offsetLeft - 24) : hMaxX;
          scrollTopY = wrapTop + Math.max(0, eduX);
        }
      }
      if (window.Finza && window.Finza.lenis && window.Finza.lenis.scrollTo) {
        window.Finza.lenis.scrollTo(scrollTopY !== null ? scrollTopY : target, { offset: scrollTopY !== null ? 0 : -74, duration: 1.0 });
      } else if (scrollTopY !== null) {
        window.scrollTo({ top: scrollTopY, behavior: F.reduceMotion ? 'auto' : 'smooth' });
      } else {
        target.scrollIntoView({ behavior: F.reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // Transisi zoom-through PORTOFOLIO hanya saat scroll -> mengarah ke sisi putih & ubah tema jadi putih
  var portalSec = document.getElementById('portfolio-portal');
  var portalWord = document.getElementById('portal-word');
  var portalO = document.getElementById('portal-o');
  var portalWhite = document.getElementById('portal-white');
  if (portalSec && portalWord && !F.reduceMotion) {
    var portalRaf = 0;
    var rootNode = document.documentElement;
    var themeToggleBtn = document.getElementById('theme-toggle');
    var themeLbl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-label') : null;
    var themeMetaTag = document.querySelector('meta[name="theme-color"]');
    var portalLightActive = false;

    var setPortalTheme = function (isWhite) {
      if (rootNode.classList.contains('light') === isWhite) return;
      rootNode.classList.toggle('light', isWhite);
      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-pressed', isWhite);
        themeToggleBtn.setAttribute('aria-label', isWhite ? 'Ganti ke mode gelap' : 'Ganti ke mode putih');
      }
      if (themeLbl) themeLbl.textContent = isWhite ? 'Mode Gelap' : 'Mode Putih';
      if (themeMetaTag) themeMetaTag.setAttribute('content', isWhite ? '#e9ecf4' : '#050507');
    };

    var syncOrigin = function () {
      if (!portalO) return;
      var wRect = portalWord.getBoundingClientRect();
      var oRect = portalO.getBoundingClientRect();
      if (wRect.width > 0) {
        // Arahkan zoom ke sisi kanan huruf O (tepat di garis putih huruf O)
        var ox = ((oRect.left + oRect.width * 0.82 - wRect.left) / wRect.width) * 100;
        var oxPx = oRect.left + oRect.width * 0.82;
        portalWord.style.setProperty('--pox', ox.toFixed(2) + '%');
        if (portalWhite) portalWhite.style.setProperty('--pox', oxPx.toFixed(1) + 'px');
      }
    };

    var smoothP = 0;
    var targetP = 0;

    var renderPortal = function () {
      portalRaf = 0;
      var rect = portalSec.getBoundingClientRect();
      var span = Math.max(1, portalSec.offsetHeight - window.innerHeight);
      targetP = Math.min(1, Math.max(0, -rect.top / span));
      smoothP += (targetP - smoothP) * 0.12;
      if (Math.abs(targetP - smoothP) < 0.001) smoothP = targetP;

      var p = smoothP;
      var scale = 1 + Math.pow(p, 2.25) * 24;
      var opacity = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.22);

      // Lingkaran putih/hitam mengembang halus dari sisi huruf O
      var wp = Math.max(0, (p - 0.32) / 0.48);
      var maxDiam = Math.hypot(window.innerWidth, window.innerHeight) / 12;
      var whiteScale = Math.pow(Math.min(1, wp), 1.85) * maxDiam;
      var whiteOpacity = p < 0.32 ? 0 : (p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : Math.min(1, wp * 2.2));

      portalWord.style.setProperty('--pz', scale.toFixed(3));
      portalWord.style.setProperty('--po', opacity.toFixed(3));
      if (portalWhite) {
        portalWhite.style.setProperty('--pw', whiteScale.toFixed(2));
        portalWhite.style.setProperty('--pwo', whiteOpacity.toFixed(3));
      }

      if (p >= 0.74) {
        portalInBottom = true;
        setPortalTheme(!themeInverted);
      } else if (p < 0.42 && rect.top > -span * 0.42) {
        portalInBottom = false;
        setPortalTheme(themeInverted);
      }

      if (Math.abs(targetP - smoothP) > 0.001) {
        portalRaf = requestAnimationFrame(renderPortal);
      }
    };

    var updatePortal = function () {
      if (!portalRaf) portalRaf = requestAnimationFrame(renderPortal);
    };

    syncOrigin();
    window.addEventListener('resize', syncOrigin, { passive: true });
    window.addEventListener('scroll', updatePortal, { passive: true });
    renderPortal();
  }

  // Form pesan di bagian Contact
  var contactForm = document.getElementById('contact-form');
  var formNote = document.getElementById('form-note');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(contactForm);
      var name = String(fd.get('name') || '').trim();
      var email = String(fd.get('email') || '').trim();
      var msg = String(fd.get('message') || '').trim();
      var subject = encodeURIComponent('Pesan Portofolio dari ' + name);
      var body = encodeURIComponent('Nama: ' + name + '\nEmail: ' + email + '\n\n' + msg);
      window.location.href = 'mailto:floxyyourmine@gmail.com?subject=' + subject + '&body=' + body;
      if (formNote) formNote.textContent = 'Membuka aplikasi email untuk mengirim pesan Anda.';
      contactForm.reset();
    });
  }
})();
