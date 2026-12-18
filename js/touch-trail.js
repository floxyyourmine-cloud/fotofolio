(function () {
  var F = window.Finza || {};
  if (F.reduceMotion) return;

  var isTouch = ('ontouchstart' in window) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (!isTouch) return;

  var canvas = document.getElementById('touch-trail');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');

  var strokes = [];
  var activeById = {};
  var ripples = [];
  var rafId = 0;
  var lastTime = 0;
  var w = 0, h = 0;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function startStroke(id, x, y) {
    var st = { pts: [{ x: x, y: y, life: 1 }] };
    strokes.push(st);
    if (strokes.length > 10) strokes.shift();
    activeById[id] = st;
    if (ripples.length < 8) ripples.push({ x: x, y: y, p: 0 });
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  }

  function moveStroke(id, x, y) {
    var st = activeById[id];
    if (!st) { startStroke(id, x, y); return; }
    var last = st.pts[st.pts.length - 1];
    var sx = last.x + (x - last.x) * 0.65;
    var sy = last.y + (y - last.y) * 0.65;
    var dx = sx - last.x, dy = sy - last.y;
    if (dx * dx + dy * dy < 4) return;
    st.pts.push({ x: sx, y: sy, life: 1 });
    if (st.pts.length > 36) st.pts.shift();
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    }
  }

  function render(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;

    ctx.clearRect(0, 0, w, h);
    var isLight = document.documentElement.classList.contains('light');
    var rgb = isLight ? '11,11,14' : '255,255,255';
    var decay = dt * 2.15;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var s = strokes.length - 1; s >= 0; s--) {
      var pts = strokes[s].pts;
      for (var i = pts.length - 1; i >= 0; i--) {
        pts[i].life -= decay;
        if (pts[i].life <= 0) pts.splice(i, 1);
      }
      if (pts.length < 2) {
        if (pts.length === 0) strokes.splice(s, 1);
        continue;
      }

      // Gambar kurva Bezier kuadratik berkesinambungan agar licin & tidak patah
      for (var k = 0; k < pts.length - 1; k++) {
        var p0 = pts[k];
        var p1 = pts[k + 1];
        var mx = (p0.x + p1.x) * 0.5;
        var my = (p0.y + p1.y) * 0.5;
        var px = k === 0 ? p0.x : (pts[k - 1].x + p0.x) * 0.5;
        var py = k === 0 ? p0.y : (pts[k - 1].y + p0.y) * 0.5;
        var t = (k + 1) / pts.length;
        var ease = p1.life * p1.life * (0.35 + 0.65 * t);

        // Aura lembut
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (ease * 0.14).toFixed(3) + ')';
        ctx.lineWidth = 22 * ease;
        ctx.stroke();

        // Inti garis halus
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(p0.x, p0.y, mx, my);
        ctx.strokeStyle = 'rgba(' + rgb + ',' + (ease * 0.58).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.2, 6.5 * ease);
        ctx.stroke();
      }
    }

    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      rp.p += dt * 2.4;
      if (rp.p >= 1) { ripples.splice(j, 1); continue; }
      var eOut = 1 - Math.pow(1 - rp.p, 3);
      var alpha = (1 - rp.p) * (1 - rp.p) * 0.36;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 6 + eOut * 28, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    if (strokes.length > 0 || ripples.length > 0) {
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
      startStroke(list[i].identifier, list[i].clientX, list[i].clientY);
    }
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      moveStroke(list[i].identifier, list[i].clientX, list[i].clientY);
    }
  }, { passive: true });

  function endTouch(e) {
    var list = e.changedTouches;
    for (var i = 0; i < list.length; i++) {
      delete activeById[list[i].identifier];
    }
  }
  window.addEventListener('touchend', endTouch, { passive: true });
  window.addEventListener('touchcancel', endTouch, { passive: true });
})();
