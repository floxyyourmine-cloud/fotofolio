(function () {
  var F = window.Finza || {};
  if (F.reduceMotion) return;

  var isTouch = ('ontouchstart' in window) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (!isTouch) return;

  var canvas = document.getElementById('touch-trail');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var points = [];
  var ripples = [];
  var lastById = {};
  var rafId = 0;
  var w = 0, h = 0;
  var MAX_POINTS = 64;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function addTouchPoint(id, x, y, isStart) {
    var prev = lastById[id];
    if (prev) {
      var dx = x - prev.x, dy = y - prev.y;
      if (!isStart && dx * dx + dy * dy < 9) return;
    }
    if (points.length >= MAX_POINTS) points.shift();
    points.push({
      x: x, y: y,
      px: prev ? prev.x : x,
      py: prev ? prev.y : y,
      life: 1
    });
    lastById[id] = { x: x, y: y };
    if (isStart) {
      if (ripples.length >= 8) ripples.shift();
      ripples.push({ x: x, y: y, r: 6, life: 1 });
    }
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function render() {
    ctx.clearRect(0, 0, w, h);
    var isLight = document.documentElement.classList.contains('light');
    var rgb = isLight ? '11,11,14' : '255,255,255';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var i = points.length - 1; i >= 0; i--) {
      var p = points[i];
      p.life -= 0.045;
      if (p.life <= 0) {
        points.splice(i, 1);
        continue;
      }
      // Aura lembut (tanpa shadowBlur agar ringan di GPU HP)
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (p.life * 0.16).toFixed(3) + ')';
      ctx.lineWidth = 18 * p.life;
      ctx.stroke();

      // Inti jejak sentuhan
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (p.life * 0.65).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.5, 6 * p.life);
      ctx.stroke();
    }

    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      rp.r += 1.6;
      rp.life -= 0.055;
      if (rp.life <= 0) {
        ripples.splice(j, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (rp.life * 0.42).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    if (points.length > 0 || ripples.length > 0) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
      ctx.clearRect(0, 0, w, h);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('touchstart', function (e) {
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      delete lastById[t.identifier];
      addTouchPoint(t.identifier, t.clientX, t.clientY, true);
    }
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      addTouchPoint(t.identifier, t.clientX, t.clientY, false);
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
