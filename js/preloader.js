(function () {
  var F = window.Finza;
  var preloader = document.getElementById('preloader');
  if (F.reduceMotion) {
    if (preloader) preloader.classList.add('done');
    return;
  }

  function runPreloader(root, done) {
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*+<>/';
    var layers = [].slice.call(root.querySelectorAll('.pl-title span'));
    var numEl = document.getElementById('preloader-count'), fillEl = document.getElementById('preloader-fill');
    var stEl = document.getElementById('pl-status'), kickEl = document.getElementById('pl-kicker');
    var bg = F.createPreloaderCanvas(document.getElementById('pl-canvas'));
    var finished = false;
    function rnd() { return CH.charAt(Math.floor(Math.random() * CH.length)); }
    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    function scramble(els, text, dur, cb) {
      els = [].concat(els);
      var t0 = performance.now(), last = 0;
      (function step(now) {
        var p = Math.min(Math.max((now - t0) / dur, 0), 1);
        var reveal = Math.floor(p * text.length);
        if (now - last > 45 || p >= 1) {
          last = now;
          var out = '';
          for (var i = 0; i < text.length; i++) {
            var c = text.charAt(i);
            out += (c === ' ' || i < reveal) ? c : rnd();
          }
          els.forEach(function (e) { e.textContent = out; });
        }
        if (p < 1) requestAnimationFrame(step); else if (cb) cb();
      })(t0);
    }

    function finish() {
      if (finished) return;
      finished = true;
      bg.stopSpawning();
      root.classList.add('leave');
      done();
      setTimeout(function () { root.classList.add('done'); bg.destroy(); }, 1000);
    }

    function complete() {
      root.classList.add('complete');
      bg.burst();
      scramble(layers, 'Complete', F.lite ? 300 : 800);
      scramble(stEl, 'Welcome to Portfolio Finza', F.lite ? 350 : 900);
      setTimeout(finish, F.lite ? 450 : 1500);
    }

    function count() {
      var DURATION = F.lite ? 1000 : 2800, start = null, lastV = 0;
      (function frame(ts) {
        if (start === null) start = ts;
        var t = Math.min((ts - start) / DURATION, 1);
        var v = Math.min(100, Math.max(1, Math.round(1 + ease(t) * 99)));
        bg.setProgress(v / 100);
        if (v !== lastV) {
          lastV = v;
          if (numEl) numEl.textContent = String(v).padStart(3, '0');
          if (fillEl) fillEl.style.transform = 'scaleX(' + (v / 100) + ')';
        }
        if (t < 1) requestAnimationFrame(frame); else complete();
      })(performance.now());
    }

    setTimeout(finish, 9000);
    root.classList.add('ready');
    scramble(kickEl, 'Portfolio Finza', F.lite ? 350 : 900);
    scramble(layers, 'Loading', F.lite ? 350 : 1000, function () {
      root.classList.add('go'); count();
    });
  }

  if (preloader) {
    document.body.classList.add('loading');
    if (F.lenis) F.lenis.stop();
    runPreloader(preloader, function () {
      document.body.classList.remove('loading');
      document.body.classList.add('page-in');
      F.startPage();
      if (F.armHeadings) F.armHeadings();
      if (F.lenis) F.lenis.start();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      setTimeout(function () {
        document.body.classList.remove('page-in');
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }, F.lite ? 450 : 1200);
      setTimeout(function () { if (F.heroReveal) F.heroReveal(); }, F.lite ? 80 : 350);
    });
  } else {
    F.startPage();
    if (F.armHeadings) F.armHeadings();
  }
})();
