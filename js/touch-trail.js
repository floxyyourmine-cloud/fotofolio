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
  var drops = [];
  var rafId = 0;
  var w = 0, h = 0;
  var FADE_IN_MS = 60;
  var HOLD_FADE_MS = 900;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
  }

  function kick() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  function spawnDrop(x, y, vx, vy, now) {
    if (drops.length >= 24) drops.shift();
    var a = Math.random() * Math.PI * 2;
    var sp = 0.35 + Math.random() * 0.9;
    drops.push({
      x: x, y: y,
      vx: vx * 0.12 + Math.cos(a) * sp,
      vy: vy * 0.12 + Math.sin(a) * sp,
      r: 2 + Math.random() * 3,
      t: now
    });
  }

  function startStroke(id, x, y) {
    var now = performance.now();
    var st = {
      pts: [{ x: x, y: y }],
      born: now,
      lastMove: now,
      phase: Math.random() * Math.PI * 2
    };
    strokes.push(st);
    if (strokes.length > 8) strokes.shift();
    activeById[id] = st;
    spawnDrop(x, y, 0, 0, now);
    spawnDrop(x, y, 0, 0, now);
    kick();
  }

  function moveStroke(id, x, y) {
    var st = activeById[id];
    if (!st) { startStroke(id, x, y); return; }
    var now = performance.now();
    var last = st.pts[st.pts.length - 1];
    var dx = x - last.x, dy = y - last.y;
    st.pts.push({ x: x, y: y });
    if (st.pts.length > 34) st.pts.shift();
    st.lastMove = now;
    if (dx * dx + dy * dy > 36 && Math.random() < 0.45) {
      spawnDrop(x, y, dx, dy, now);
    }
    kick();
  }

  function traceOffsetCurve(pts, amp, freq, phase) {
    ctx.beginPath();
    if (pts.length === 2) {
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      return;
    }
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      var next = pts[Math.min(pts.length - 1, i + 1)];
      var prev = pts[Math.max(0, i - 1)];
      var tx = next.x - prev.x;
      var ty = next.y - prev.y;
      var len = Math.hypot(tx, ty) || 1;
      var nx = -ty / len;
      var ny = tx / len;
      var taper = Math.sin((i / (pts.length - 1)) * Math.PI);
      var off = amp * taper * Math.sin(i * freq + phase);
      var ox = p.x + nx * off;
      var oy = p.y + ny * off;
      if (i === 0) {
        ctx.moveTo(ox, oy);
      } else {
        var pp = pts[i - 1];
        var pOff = amp * Math.sin(((i - 1) / (pts.length - 1)) * Math.PI) * Math.sin((i - 1) * freq + phase);
        var pox = pp.x + nx * pOff;
        var poy = pp.y + ny * pOff;
        ctx.quadraticCurveTo(pox, poy, (pox + ox) * 0.5, (poy + oy) * 0.5);
      }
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
      var wave = st.phase + now * 0.008;

      if (st.pts.length === 1) {
        var pt = st.pts[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 5 * fadeOut, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',' + (alpha * 0.72).toFixed(3) + ')';
        ctx.fill();
        continue;
      }

      // Aura symbiote lembut
      traceOffsetCurve(st.pts, 0, 0, 0);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.16).toFixed(3) + ')';
      ctx.lineWidth = 17 * (0.35 + 0.65 * fadeOut);
      ctx.stroke();

      // Tentakel kiri & kanan yang melilit garis utama
      traceOffsetCurve(st.pts, 9 * fadeOut, 0.75, wave);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.52).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, 2.2 * fadeOut);
      ctx.stroke();

      traceOffsetCurve(st.pts, 8 * fadeOut, 0.9, wave + 2.4);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.44).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.9, 1.8 * fadeOut);
      ctx.stroke();

      // Inti symbiote utama (100% sinkron dengan jari)
      traceOffsetCurve(st.pts, 2.2 * fadeOut, 0.55, wave * 0.7);
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (alpha * 0.85).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.4, 5.5 * (0.3 + 0.7 * fadeOut));
      ctx.stroke();
    }

    // Tetesan organik symbiote
    for (var j = drops.length - 1; j >= 0; j--) {
      var d = drops[j];
      var p = (now - d.t) / 550;
      if (p >= 1) { drops.splice(j, 1); continue; }
      d.x += d.vx;
      d.y += d.vy;
      d.vx *= 0.95;
      d.vy *= 0.95;
      var a = (1 - p) * (1 - p) * 0.75;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(0.6, d.r * (1 - p * 0.7)), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
      ctx.fill();
    }

    if (strokes.length > 0 || drops.length > 0) {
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
