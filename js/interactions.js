(function () {
  var F = window.Finza;

  // Toggle detail panel dengan efek liquid fill (modal overlay agar tidak terpotong viewport)
  var openDetailsModal = null;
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

    var modal = document.createElement('div');
    modal.className = 'details-modal';
    modal.hidden = true;
    modal.setAttribute('data-lenis-prevent', '');
    var box = document.createElement('div');
    box.className = 'details-modal-box';
    var head = document.createElement('div');
    head.className = 'cert-modal-head';
    var titleEl = document.createElement('strong');
    var cardTitle = btn.closest('.work') ? btn.closest('.work').querySelector('h3') : null;
    titleEl.textContent = cardTitle ? cardTitle.textContent.trim() : 'Project Details';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cert-close';
    closeBtn.setAttribute('aria-label', 'Tutup detail proyek');
    closeBtn.textContent = '✕ Tutup';
    head.appendChild(titleEl);
    head.appendChild(closeBtn);
    box.appendChild(head);
    box.appendChild(panel);
    modal.appendChild(box);
    document.body.appendChild(modal);

    function setDetailsOpen(show) {
      clearTimeout(closeTimer);
      if (show) {
        modal.hidden = false;
        panel.hidden = false;
        void panel.offsetHeight;
        panel.classList.add('open');
        openDetailsModal = function () { setDetailsOpen(false); };
        if (F.lenis) F.lenis.stop();
      } else {
        panel.classList.remove('open');
        openDetailsModal = null;
        if (F.lenis && !openDrawers.length) F.lenis.start();
        closeTimer = setTimeout(function () {
          if (!panel.classList.contains('open')) {
            panel.hidden = true;
            modal.hidden = true;
          }
        }, 500);
      }
      btn.setAttribute('aria-expanded', show);
      btn.textContent = show ? 'Hide details' : 'Project details';
    }

    btn.addEventListener('click', function () {
      setDetailsOpen(!panel.classList.contains('open'));
    });
    closeBtn.addEventListener('click', function () { setDetailsOpen(false); });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) setDetailsOpen(false);
    });
  });

  // Sistem sorot berurutan (3-3 di desktop, 1-1 di HP) yang digerakkan oleh scroll + tombol kontrol
  var bViewport = document.getElementById('blocks-viewport');
  var showcaseRoot = document.getElementById('showcase');
  var bPrev = document.getElementById('blocks-prev');
  var bNext = document.getElementById('blocks-next');
  var bDotsWrap = document.getElementById('blocks-dots');
  var bDots = [];
  var bIndex = 0, bOutTimer = 0, bPages = [], bPerPage = 0, lastScrollPage = 0;
  var isMobileLayout = function () { return window.innerWidth <= 860; };

  function syncBlockControls() {
    bDots.forEach(function (dot, idx) {
      var on = idx === bIndex;
      dot.classList.toggle('on', on);
      dot.setAttribute('aria-selected', on);
    });
    if (bPrev) bPrev.disabled = bIndex <= 0;
    if (bNext) bNext.disabled = bIndex >= bPages.length - 1;
  }

  function rebuildDots() {
    if (!bDotsWrap) return;
    bDotsWrap.innerHTML = '';
    bDots = [];
    for (var d = 0; d < bPages.length; d++) {
      (function (idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'blocks-dot' + (idx === bIndex ? ' on' : '');
        dot.setAttribute('data-slide', String(idx));
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.setAttribute('aria-selected', idx === bIndex ? 'true' : 'false');
        dot.addEventListener('click', function () { goBlockSlide(idx); });
        bDotsWrap.appendChild(dot);
        bDots.push(dot);
      })(d);
    }
  }

  if (bViewport && showcaseRoot) {
    var allCards = Array.prototype.slice.call(showcaseRoot.children);

    function mountGroup(pageIdx, cls) {
      var g = document.createElement('div');
      g.className = 'blocks-group ' + cls;
      bPages[pageIdx].forEach(function (card) {
        card.style.opacity = '1';
        g.appendChild(card);
      });
      return g;
    }

    function syncBlocksMode() {
      var perPage = isMobileLayout() ? 1 : 3;
      if (perPage === bPerPage && bViewport.children.length) return;
      bPerPage = perPage;
      if (bOutTimer) { clearTimeout(bOutTimer); bOutTimer = 0; }
      bPages.forEach(function (page) {
        page.forEach(function (card) { showcaseRoot.appendChild(card); });
      });
      bPages = [];
      for (var i = 0; i < allCards.length; i += perPage) {
        bPages.push(allCards.slice(i, i + perPage));
      }
      bViewport.innerHTML = '';
      bIndex = 0;
      lastScrollPage = 0;
      bViewport.appendChild(mountGroup(0, 'in'));
      rebuildDots();
      syncBlockControls();
    }

    function goBlockSlide(nextIdx) {
      if (nextIdx === bIndex || !bPages[nextIdx]) return;
      if (bOutTimer) { clearTimeout(bOutTimer); bOutTimer = 0; }
      bViewport.querySelectorAll('.blocks-group.out').forEach(function (el) { el.remove(); });

      var oldGroup = bViewport.querySelector('.blocks-group');
      var ghost = null;
      if (oldGroup) {
        ghost = oldGroup.cloneNode(true);
        ghost.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
        ghost.classList.remove('in');
        ghost.classList.add('out');
        bPages[bIndex].forEach(function (card) { showcaseRoot.appendChild(card); });
        oldGroup.remove();
        bViewport.appendChild(ghost);
      }
      var incoming = mountGroup(nextIdx, 'in');
      bViewport.appendChild(incoming);
      bIndex = nextIdx;
      syncBlockControls();
      bOutTimer = setTimeout(function () {
        if (ghost && ghost.parentNode) ghost.remove();
        bOutTimer = 0;
      }, 280);
    }

    syncBlocksMode();
    if (bPrev) bPrev.addEventListener('click', function () { goBlockSlide(bIndex - 1); });
    if (bNext) bNext.addEventListener('click', function () { goBlockSlide(bIndex + 1); });
  }

  // Klik 3 folder di Projects langsung lompat ke grup/bagian terkait
  document.querySelectorAll('[data-filter-jump]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter-jump');
      if (f === 'web') {
        if (hWrap) {
          var wrapTop = hWrap.getBoundingClientRect().top + window.pageYOffset + hPortalSpan;
          if (F.lenis && F.lenis.scrollTo) F.lenis.scrollTo(wrapTop, { duration: 0.7 });
          else window.scrollTo({ top: wrapTop, behavior: F.reduceMotion ? 'auto' : 'smooth' });
        }
        if (typeof goBlockSlide === 'function') goBlockSlide(0);
      } else if (f === 'kreasi') {
        var kBtn = document.querySelector('[data-cert-toggle="kreasi-drawer"]');
        var kDrawer = document.getElementById('kreasi-drawer');
        if (kBtn && kDrawer && kDrawer.hidden) kBtn.click();
      } else if (f === 'prestasi') {
        var cBtn = document.querySelector('[data-cert-toggle="cert-drawer"]');
        var cDrawer = document.getElementById('cert-drawer');
        if (cBtn && cDrawer && cDrawer.hidden) cBtn.click();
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
      var nextLight = !rootEl.classList.contains('light');
      themeInverted = portalInBottom ? !nextLight : nextLight;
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
          { duration: 780, easing: 'cubic-bezier(.16, 1, .3, 1)', pseudoElement: '::view-transition-new(root)' }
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
      if (F.lenis) F.lenis.stop();
    } else {
      openDrawers = openDrawers.filter(function (d) { return d !== drawer; });
      if (F.lenis && !openDrawers.length && !openDetailsModal) F.lenis.start();
    }
  }

  document.querySelectorAll('[data-cert-toggle]').forEach(function (btn) {
    var id = btn.getAttribute('data-cert-toggle');
    var drawer = document.getElementById(id);
    if (!drawer) return;
    btn.setAttribute('data-closed-label', btn.textContent);
    drawer.setAttribute('data-lenis-prevent', '');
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
    if (e.key === 'Escape') {
      if (openDetailsModal) { openDetailsModal(); return; }
      if (openDrawers.length) {
        var last = openDrawers[openDrawers.length - 1];
        var btn = document.querySelector('[data-cert-toggle="' + last.id + '"]');
        setDrawerState(last, btn, false);
      }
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
  var sSvg = pWrap ? pWrap.querySelector('.symbiote-defs') : null;
  var sMain = document.getElementById('symbiote-blob');
  var sT1 = document.getElementById('symbiote-t1');
  var sT2 = document.getElementById('symbiote-t2');
  var sT3 = document.getElementById('symbiote-t3');
  if (sSvg && sSvg.pauseAnimations) sSvg.pauseAnimations();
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
        if (tr === 0 && sSvg && sSvg.pauseAnimations) sSvg.pauseAnimations();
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
        if (sSvg && sSvg.unpauseAnimations) sSvg.unpauseAnimations();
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

  // Horizontal scroll track, Portal zoom-through, & Scroll progress dalam 1 loop rAF terpadu
  var hWrap = document.getElementById('h-scroll-wrap');
  var hTrack = document.getElementById('h-track');
  var portalSec = document.getElementById('portfolio-portal');
  var portalWord = document.getElementById('portal-word');
  var portalO = document.getElementById('portal-o');
  var scrollBar = document.getElementById('scroll-progress');
  var hPortalSpan = 0, hPauseSpan = 0, hMaxX = 0, hTotalScroll = 0;
  var portalSpan = 1, maxDocScroll = 1, lastTx = null, lastPortalP = -1;
  var scrollRaf = 0;

  var rootNode = document.documentElement;
  var themeToggleBtn = document.getElementById('theme-toggle');
  var themeLbl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-label') : null;
  var themeMetaTag = document.querySelector('meta[name="theme-color"]');

  function setPortalTheme(isWhite) {
    if (rootNode.classList.contains('light') === isWhite) return;
    rootNode.classList.toggle('light', isWhite);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', isWhite);
      themeToggleBtn.setAttribute('aria-label', isWhite ? 'Ganti ke mode gelap' : 'Ganti ke mode putih');
    }
    if (themeLbl) themeLbl.textContent = isWhite ? 'Mode Gelap' : 'Mode Putih';
    if (themeMetaTag) themeMetaTag.setAttribute('content', isWhite ? '#e9ecf4' : '#050507');
  }

  function syncOrigin() {
    if (!portalO || !portalWord) return;
    var wW = portalWord.offsetWidth;
    if (wW > 0) {
      var ox = ((portalO.offsetLeft + portalO.offsetWidth * 0.84) / wW) * 100;
      portalWord.style.setProperty('--pox', ox.toFixed(2) + '%');
    }
  }

  function syncScrollMetrics() {
    maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (portalSec) portalSpan = Math.max(1, portalSec.offsetHeight - window.innerHeight);
    if (!hWrap || !hTrack) return;
    if (typeof syncBlocksMode === 'function') syncBlocksMode();
    hPortalSpan = Math.round(window.innerHeight * 0.52);
    hPauseSpan = bPages.length > 1 ? (isMobileLayout() ? 720 : 560) : 0;
    hMaxX = Math.max(0, hTrack.scrollWidth - window.innerWidth);
    hTotalScroll = hPortalSpan + hPauseSpan + hMaxX;
    hWrap.style.height = (window.innerHeight + hTotalScroll) + 'px';
    maxDocScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function renderScrollFrame() {
    scrollRaf = 0;
    // 1. Batch semua pembacaan layout terlebih dahulu (mencegah layout thrashing)
    var y = window.pageYOffset || 0;
    var hTop = (hWrap && hTrack) ? hWrap.getBoundingClientRect().top : 0;
    var pTop = (portalSec && portalWord && !F.reduceMotion) ? portalSec.getBoundingClientRect().top : 0;

    // 2. Tulis progress bar
    if (scrollBar) {
      var ratio = Math.min(1, Math.max(0, y / maxDocScroll));
      scrollBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    // 3. Tulis horizontal scroll track
    if (hWrap && hTrack) {
      var scrolled = Math.min(hTotalScroll, Math.max(0, -hTop));
      var tx;
      if (scrolled < hPortalSpan) {
        var enterStart = hPortalSpan * 0.55;
        if (scrolled <= enterStart) {
          tx = window.innerWidth;
        } else {
          var ep = Math.min(1, (scrolled - enterStart) / Math.max(1, hPortalSpan - enterStart));
          var eased = 1 - Math.pow(1 - ep, 3);
          tx = window.innerWidth * (1 - eased);
        }
        if (typeof goBlockSlide === 'function' && bPages.length > 1 && lastScrollPage !== 0) {
          lastScrollPage = 0;
          goBlockSlide(0);
        }
      } else if (scrolled < hPortalSpan + hPauseSpan) {
        tx = 0;
        if (typeof goBlockSlide === 'function' && bPages.length > 1) {
          var stageP = (scrolled - hPortalSpan) / hPauseSpan;
          var targetPage = Math.min(bPages.length - 1, Math.floor(stageP * bPages.length));
          if (targetPage !== lastScrollPage) {
            lastScrollPage = targetPage;
            goBlockSlide(targetPage);
          }
        }
      } else {
        tx = -(scrolled - hPortalSpan - hPauseSpan);
        if (typeof goBlockSlide === 'function' && bPages.length > 1 && lastScrollPage !== bPages.length - 1) {
          lastScrollPage = bPages.length - 1;
          goBlockSlide(bPages.length - 1);
        }
      }
      var txRounded = tx.toFixed(1);
      if (txRounded !== lastTx) {
        lastTx = txRounded;
        hTrack.style.transform = 'translate3d(' + txRounded + 'px, 0, 0)';
      }
      if (hTop <= 0 && hTop > -hTotalScroll && F.setActiveNav) {
        if (scrolled >= hPortalSpan + hPauseSpan + hMaxX * 0.45) F.setActiveNav('#education');
        else if (scrolled >= hPortalSpan * 0.65) F.setActiveNav('#projects');
      }
    }

    // 4. Tulis transisi portal PORTOFOLIO (lewati jika sudah stabil di 0 atau 1)
    if (portalSec && portalWord && !F.reduceMotion) {
      var p = Math.min(1, Math.max(0, -pTop / portalSpan));
      if (p !== lastPortalP) {
        lastPortalP = p;
        var scale = 1 + Math.pow(p, 2.2) * 160;
        var opacity = p < 0.83 ? 1 : Math.max(0, 1 - (p - 0.83) / 0.15);
        portalWord.style.setProperty('--pz', scale.toFixed(3));
        portalWord.style.setProperty('--po', opacity.toFixed(3));

        if (p >= 0.80) {
          portalInBottom = true;
          setPortalTheme(!themeInverted);
        } else if (p < 0.42 && pTop > -portalSpan * 0.42) {
          portalInBottom = false;
          setPortalTheme(themeInverted);
        }
      }
    }
  }

  function scheduleScrollFrame() {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(renderScrollFrame);
  }

  syncOrigin();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncOrigin);
  }
  syncScrollMetrics();
  renderScrollFrame();
  window.addEventListener('resize', function () {
    syncOrigin(); syncScrollMetrics(); renderScrollFrame();
  }, { passive: true });
  window.addEventListener('load', function () {
    syncOrigin(); syncScrollMetrics(); renderScrollFrame();
  }, { passive: true });
  window.addEventListener('scroll', scheduleScrollFrame, { passive: true });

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
        syncScrollMetrics();
        var wrapTop = hWrap.getBoundingClientRect().top + window.pageYOffset;
        if (id === '#projects') {
          scrollTopY = wrapTop + hPortalSpan;
        } else {
          var eduEl = document.getElementById('education');
          var eduX = eduEl ? Math.min(hMaxX, eduEl.offsetLeft - 24) : hMaxX;
          scrollTopY = wrapTop + hPortalSpan + hPauseSpan + Math.max(0, eduX);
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
