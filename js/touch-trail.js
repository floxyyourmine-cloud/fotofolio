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
  var w = 0, h = 0;
  var LIFE_MS = 380;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function kick() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function startStroke(id, x, y) {
    var now = performance.now();
    var st = { pts: [{ x: x, y: y, t: now }], alpha: 1 };
    strokes.push(st);
    if (strokes.length > 8) strokes.shift();
    activeById[id] = st;
    if (ripples.length < 6) ripples.push({ x: x, y: y, t: now });
    kick();
  }

  function moveStroke(id, x, y) {
    var st = activeById[id];
    if (!st) { startStroke(id, x, y); return; }
    st.pts.push({ x: x, y: y, t: performance.now() });
    if (st.pts.length > 26) st.pts.shift();
    kick();
  }

  function traceSmooth(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    if (pts.length === 2) {
      ctx.lineTo(pts[1].x, pts[1].y);
      return;
    }
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i].x + pts[i + 1].x) * 0.5;
      var my = (pts[i].y + pts[i + 1].y) * 0.5;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  function render(now) {
    ctx.clearRect(0, 0, w, h);
    var isLight = document.documentElement.classList.contains('light');
    var rgb = isLight ? '11,11,14' : '255,255,255';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (var s = strokes.length - 1; s >= 0; s--) {
      var pts = strokes[s].pts;
      while (pts.length && (now - pts[0].t) > LIFE_MS) {
        pts.shift();
      }
      if (pts.length < 2) {
        if (pts.length === 0) strokes.splice(s, 1);
        continue;
      }

      var newestAge = (now - pts[pts.length - 1].t) / LIFE_MS;
      var alpha = Math.max(0, 1 - newestAge);

      traceSmooth(pts);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.16).toFixed(3) + ')';
      ctx.lineWidth = 16;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.62).toFixed(3) + ')';
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      var p = (now - rp.t) / 420;
      if (p >= 1) { ripples.splice(j, 1); continue; }
      var eOut = 1 - Math.pow(1 - p, 3);
      var a = (1 - p) * 0.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 6 + eOut * 26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
      ctx.lineWidth = 1.6;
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
