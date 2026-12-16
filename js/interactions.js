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
      if (show) {
        panel.hidden = false;
        void panel.offsetHeight;
        panel.classList.add('open');
      } else {
        panel.classList.remove('open');
        closeTimer = setTimeout(function () {
          if (!panel.classList.contains('open')) panel.hidden = true;
        }, 900);
      }
      btn.setAttribute('aria-expanded', show);
      btn.textContent = show ? 'Hide details' : 'Project details';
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

  // Foto: lingkaran di sekitar cursor berubah ke versi ilustrasi (khusus mouse/trackpad)
  var pWrap = document.getElementById('portrait-wrap');
  if (pWrap && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var movePeek = function (e) {
      var r = pWrap.getBoundingClientRect();
      var sx = pWrap.offsetWidth / r.width, sy = pWrap.offsetHeight / r.height;
      pWrap.style.setProperty('--mx', ((e.clientX - r.left) * sx) + 'px');
      pWrap.style.setProperty('--my', ((e.clientY - r.top) * sy) + 'px');
    };
    pWrap.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'touch') return;
      movePeek(e); pWrap.classList.add('peek');
    });
    pWrap.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'touch') movePeek(e);
    });
    pWrap.addEventListener('pointerleave', function () { pWrap.classList.remove('peek'); });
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
