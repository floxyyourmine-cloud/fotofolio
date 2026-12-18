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

  // Filter showcase (Web / Game / Kreasi / Prestasi)
  var chips = document.querySelectorAll('.chip[data-filter]');
  var works = document.querySelectorAll('#showcase .work');
  var emptyMsg = document.getElementById('showcase-empty');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter'), shown = 0;
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on);
      });
      works.forEach(function (w) {
        var ok = f === 'all' || w.getAttribute('data-cat') === f;
        w.hidden = !ok;
        if (ok) { shown++; w.style.opacity = '1'; }
      });
      if (emptyMsg) emptyMsg.hidden = shown > 0;
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
  });

  // Toggle mode putih/gelap dengan efek menyebar radial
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
      if (themeMeta) themeMeta.setAttribute('content', light ? '#f5f5f7' : '#050507');
    };

    var applyTheme = function () {
      var nextLight = !rootEl.classList.contains('light');
      rootEl.classList.toggle('light', nextLight);
      try { localStorage.setItem('finza-theme', nextLight ? 'light' : 'dark'); } catch (e) { }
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

  // Toggle daftar sertifikat & galeri kreasi
  document.querySelectorAll('[data-cert-toggle]').forEach(function (btn) {
    var drawer = document.getElementById(btn.getAttribute('data-cert-toggle'));
    if (!drawer) return;
    var closedLabel = btn.textContent;
    var openLabel = btn.getAttribute('data-open-label') || 'Tutup Sertifikat';
    var card = btn.closest('.work');
    btn.addEventListener('click', function () {
      var open = drawer.hidden;
      drawer.hidden = !open;
      if (card) card.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? openLabel : closedLabel;
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    });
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
})();
