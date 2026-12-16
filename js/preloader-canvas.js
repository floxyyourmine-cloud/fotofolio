(function () {
  var F = window.Finza;
  F.createPreloaderCanvas = function (cv) {
    var ctx = !F.lite && cv && cv.getContext ? cv.getContext('2d') : null;
    var running = true, prog = 0, spawning = true;
    var W = 0, H = 0, cx = 0, cy = 0, maxR = 1, stars = [], drops = [], ripples = [];
    var nextDrop = performance.now() + 300, TAU = Math.PI * 2;

    function size() {
      if (!ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2; maxR = Math.sqrt(cx * cx + cy * cy);
      var n = W < 700 ? 45 : 90;
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 1.1 + 0.3, p: Math.random() * TAU, sp: Math.random() * 0.002 + 0.0008
        });
      }
    }

    function addRipple(x, y, big, delay) {
      ripples.push({
        x: x, y: y, r: 0, big: !!big,
        max: big ? maxR * 1.05 : 70 + Math.random() * 100,
        sp: big ? 9 : 0.8 + Math.random() * 0.6,
        a: big ? 0.75 : 0.55, at: performance.now() + (delay || 0)
      });
    }

    function draw(now) {
      if (!running || !ctx) return;
      if (document.hidden) { requestAnimationFrame(draw); return; }
      ctx.clearRect(0, 0, W, H);
      var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
      glow.addColorStop(0, 'rgba(200,215,255,' + (0.06 + prog * 0.1).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        ctx.fillStyle = 'rgba(255,255,255,' + (0.12 + 0.35 * (0.5 + 0.5 * Math.sin(now * s.sp + s.p))).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
      }
      if (spawning && now > nextDrop) {
        nextDrop = now + (900 - 650 * prog) * (0.7 + Math.random() * 0.6);
        drops.push({ x: W * (0.1 + Math.random() * 0.8), y: -12, vy: 1, ty: H * (0.18 + Math.random() * 0.68) });
      }
      for (var d = drops.length - 1; d >= 0; d--) {
        var dr = drops[d];
        dr.vy += 0.4; dr.y += dr.vy;
        if (dr.y >= dr.ty) {
          addRipple(dr.x, dr.ty, false); addRipple(dr.x, dr.ty, false, 160);
          drops.splice(d, 1); continue;
        }
        ctx.save(); ctx.shadowColor = 'rgba(190,215,255,.9)'; ctx.shadowBlur = 10;
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(dr.x, dr.y, 2.4, 3.8, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      for (var k = ripples.length - 1; k >= 0; k--) {
        var rp = ripples[k];
        if (now < rp.at) continue;
        rp.r += rp.sp;
        var p = rp.r / rp.max;
        if (p >= 1) { ripples.splice(k, 1); continue; }
        var alpha = rp.a * (1 - p) * (1 - p);
        for (var m = 0; m < 3; m++) {
          var rr = rp.r - m * (rp.big ? 26 : 9);
          if (rr <= 0) continue;
          ctx.strokeStyle = 'rgba(200,215,255,' + (alpha * (1 - m * 0.3)).toFixed(3) + ')';
          ctx.lineWidth = (rp.big ? 2 : 1.4) - m * 0.3;
          ctx.beginPath(); ctx.arc(rp.x, rp.y, rr, 0, TAU); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }

    size();
    window.addEventListener('resize', size);
    if (ctx) requestAnimationFrame(draw);

    return {
      setProgress: function (v) { prog = v; },
      burst: function () {
        spawning = false;
        addRipple(cx, cy, true, 0); addRipple(cx, cy, true, 260); addRipple(cx, cy, true, 520);
      },
      stopSpawning: function () { spawning = false; },
      destroy: function () { running = false; window.removeEventListener('resize', size); }
    };
  };
})();
