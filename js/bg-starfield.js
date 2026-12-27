(function () {
  var F = window.Finza;
  if (F.reduceMotion) return;

  F.registerPageInit(function () {
    // Vanta.js FOG deep-space nebula (hanya di desktop, dimuat on-demand)
    var vantaFx = null;
    function syncVantaTheme() {
      if (!vantaFx || !vantaFx.setOptions) return;
      var light = document.documentElement.classList.contains('light');
      vantaFx.setOptions(light ? {
        highlightColor: 0xffffff, midtoneColor: 0xd8dce8,
        lowlightColor: 0xc5cbd8, baseColor: 0xe9ecf4
      } : {
        highlightColor: 0x36363e, midtoneColor: 0x1a1a20,
        lowlightColor: 0x0a0a0d, baseColor: 0x040406
      });
    }
    if (!F.lite) {
      F.loadScript('https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js', function () {
        F.loadScript('https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.fog.min.js', function () {
          if (typeof VANTA === 'undefined' || !VANTA.FOG) return;
          try {
            var light = document.documentElement.classList.contains('light');
            vantaFx = VANTA.FOG({
              el: '#vanta-bg', mouseControls: true, touchControls: false, gyroControls: false,
              minHeight: 200, minWidth: 200,
              highlightColor: light ? 0xffffff : 0x36363e,
              midtoneColor: light ? 0xd8dce8 : 0x1a1a20,
              lowlightColor: light ? 0xc5cbd8 : 0x0a0a0d,
              baseColor: light ? 0xe9ecf4 : 0x040406,
              blurFactor: 0.65, speed: 0.9, zoom: 1.1
            });
          } catch (e) { }
        });
      });
      if ('MutationObserver' in window) {
        new MutationObserver(syncVantaTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
    }

    // Twinkling cosmic starfield overlay
    var starCanvas = document.getElementById('starfield');
    if (!starCanvas || !starCanvas.getContext) return;
    var sctx = starCanvas.getContext('2d');
    var stars = [], starCount = F.lite ? 45 : (window.innerWidth < 640 ? 90 : 150);
    var lastFrame = 0, lastW = 0, rafId = 0;

    var minFrameMs = F.lite ? 32 : 15;
    function resizeStars() {
      var dpr = F.lite ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      starCanvas.width = window.innerWidth * dpr;
      starCanvas.height = window.innerHeight * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (stars.length && window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      stars = [];
      for (var i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight,
          r: Math.random() * 1.4 + 0.35, a: Math.random() * 0.7 + 0.2,
          speed: Math.random() * 0.015 + 0.004, phase: Math.random() * Math.PI * 2,
          drift: Math.random() * 0.08 + 0.02, tint: i % 5 === 0 ? '212,212,216' : '255,255,255'
        });
      }
    }

    function drawStars(t) {
      if (document.hidden) { rafId = 0; return; }
      if (t - lastFrame < minFrameMs) { rafId = requestAnimationFrame(drawStars); return; }
      lastFrame = t;
      sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var isLight = document.documentElement.classList.contains('light');
      var scrollY = F.lite ? 0 : (window.pageYOffset || 0), viewH = window.innerHeight;
      var cMain = isLight ? '12,12,16' : '255,255,255';
      var cTint = isLight ? '55,55,66' : '212,212,216';
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        st.y -= st.drift;
        if (st.y < -4) st.y = viewH + 4;
        var py = (((st.y - scrollY * st.r * 0.07) % viewH) + viewH) % viewH;
        var alpha = st.a * (0.55 + 0.45 * Math.sin(t * st.speed + st.phase));
        var rgb = (i % 5 === 0) ? cTint : cMain;
        sctx.beginPath(); sctx.arc(st.x, py, st.r, 0, Math.PI * 2);
        sctx.fillStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
        sctx.fill();
      }
      rafId = requestAnimationFrame(drawStars);
    }

    resizeStars();
    window.addEventListener('resize', resizeStars);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !rafId) rafId = requestAnimationFrame(drawStars);
    });
    rafId = requestAnimationFrame(drawStars);
  });
})();
