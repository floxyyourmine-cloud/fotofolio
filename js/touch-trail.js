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
  var FADE_IN_MS = 60;
  var HOLD_FADE_MS = 850;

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
    var st = { pts: [{ x: x, y: y }], born: now, lastMove: now };
    strokes.push(st);
    if (strokes.length > 8) strokes.shift();
    activeById[id] = st;
    if (ripples.length < 6) ripples.push({ x: x, y: y, t: now });
    kick();
  }

  function moveStroke(id, x, y) {
    var st = activeById[id];
    if (!st) { startStroke(id, x, y); return; }
    var now = performance.now();
    // Gunakan koordinat jari langsung agar 100% sinkron tanpa delay
    st.pts.push({ x: x, y: y });
    if (st.pts.length > 36) st.pts.shift();
    st.lastMove = now;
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
      var st = strokes[s];
      var idleAge = (now - st.lastMove) / HOLD_FADE_MS;
      if (idleAge >= 1) {
        strokes.splice(s, 1);
        continue;
      }

      var fadeIn = Math.min(1, (now - st.born) / FADE_IN_MS);
      var fadeOut = Math.pow(1 - idleAge, 1.5);
      var alpha = fadeIn * fadeOut;

      if (st.pts.length === 1) {
        var pt = st.pts[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4 * fadeOut, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * 0.5).toFixed(3) + ')';
        ctx.fill();
        continue;
      }

      traceSmooth(st.pts);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.14).toFixed(3) + ')';
      ctx.lineWidth = 16 * (0.4 + 0.6 * fadeOut);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.55).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.2, 5.5 * (0.35 + 0.65 * fadeOut));
      ctx.stroke();
    }

    for (var j = ripples.length - 1; j >= 0; j--) {
      var rp = ripples[j];
      var p = (now - rp.t) / 600;
      if (p >= 1) { ripples.splice(j, 1); continue; }
      var eOut = 1 - Math.pow(1 - p, 3);
      var a = Math.min(1, p * 6) * Math.pow(1 - p, 1.5) * 0.34;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, 6 + eOut * 26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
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
