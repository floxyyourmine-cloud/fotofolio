(function () {
  var F = window.Finza || {};
  if (F.reduceMotion) return;

  var isTouch = ('ontouchstart' in window) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (!isTouch) return;

  var canvas = document.getElementById('touch-trail');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var stars = [];
  var ripples = [];
  var lastById = {};
  var rafId = 0;
  var w = 0, h = 0;
  var LIFE_MS = 850;
  var MAX_STARS = 56;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function kick() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function spawnStars(x, y, vx, vy, count, now) {
    for (var i = 0; i < count; i++) {
      if (stars.length >= MAX_STARS) stars.shift();
      var ang = Math.random() * Math.PI * 2;
      var spread = Math.random() * 10;
      var drift = 0.15 + Math.random() * 0.45;
      stars.push({
        x: x + Math.cos(ang) * spread,
        y: y + Math.sin(ang) * spread,
        vx: vx * 0.06 + Math.cos(ang) * drift,
        vy: vy * 0.06 + Math.sin(ang) * drift,
        r: 1.1 + Math.random() * 1.9,
        maxA: 0.32 + Math.random() * 0.28,
        sparkle: Math.random() < 0.24,
        phase: Math.random() * Math.PI * 2,
        t: now
      });
    }
    kick();
  }

  function drawFourPointStar(x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.9);
    ctx.quadraticCurveTo(x, y, x + r * 1.9, y);
    ctx.quadraticCurveTo(x, y, x, y + r * 1.9);
    ctx.quadraticCurveTo(x, y, x - r * 1.9, y);
    ctx.quadraticCurveTo(x, y, x, y - r * 1.9);
    ctx.fill();
  }

  function render(now) {
    ctx.clearRect(0, 0, w, h);
    var isLight = document.documentElement.classList.contains('light');
    var rgb = isLight ? '11,11,14' : '255,255,255';

    for (var i = stars.length - 1; i >= 0; i--) {
      var st = stars[i];
      var age = (now - st.t) / LIFE_MS;
      if (age >= 1) {
        stars.splice(i, 1);
        continue;
      }

      st.x += st.vx;
      st.y += st.vy;
      st.vx *= 0.96;
      st.vy *= 0.96;

      var fadeIn = Math.min(1, (now - st.t) / 60);
      var fadeOut = Math.pow(1 - age, 1.5);
      var twinkle = 0.72 + 0.28 * Math.sin(now * 0.014 + st.phase);
      var a = st.maxA * fadeIn * fadeOut * twinkle;

      ctx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
      if (st.sparkle) {
        drawFourPointStar(st.x, st.y, st.r * (0.65 + 0.35 * fadeOut));
      } else {
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r * (0.55 + 0.45 * fadeOut), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      var p = (now - rp.t) / 550;
      if (p >= 1) { ripples.splice(j, 1); continue; }
      var eOut = 1 - Math.pow(1 - p, 3);
      var ra = Math.min(1, p * 6) * Math.pow(1 - p, 1.5) * 0.34;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 6 + eOut * 26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + ra.toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (stars.length > 0 || ripples.length > 0) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
      ctx.clearRect(0, 0, w, h);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('touchstart', function (e) {
    var now = performance.now();
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      lastById[t.identifier] = { x: t.clientX, y: t.clientY };
      if (ripples.length >= 6) ripples.shift();
      ripples.push({ x: t.clientX, y: t.clientY, t: now });
    }
    kick();
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    var now = performance.now();
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      var prev = lastById[t.identifier];
      var dx = prev ? t.clientX - prev.x : 0;
      var dy = prev ? t.clientY - prev.y : 0;
      if (prev && dx * dx + dy * dy < 25) continue;
      lastById[t.identifier] = { x: t.clientX, y: t.clientY };
      spawnStars(t.clientX, t.clientY, dx, dy, 2, now);
    }
  }, { passive: true });

  function endTouch(e) {
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      delete lastById[list[i].identifier];
    }
  }
  window.addEventListener('touchend', endTouch, { passive: true });
  window.addEventListener('touchcancel', endTouch, { passive: true });
})();
