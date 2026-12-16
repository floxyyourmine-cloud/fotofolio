(function () {
  var F = window.Finza;
  if (F.reduceMotion) return;

  var RN_SRC = 'https://cdn.jsdelivr.net/npm/rough-notation@0.5.1/lib/rough-notation.iife.js';
  var LOTTIE_SRC = 'https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie.min.js';

  F.registerPageInit(function () {
    // Rough Notation & highlight stabilo (muat RoughNotation hanya jika diperlukan)
    if ('IntersectionObserver' in window) {
      var rnMap = new WeakMap();
      var rnObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var el = entry.target, type = el.getAttribute('data-rn') || 'highlight';
          if (type === 'highlight') { el.classList.toggle('is-on', entry.isIntersecting); return; }

          function applyAnnotation() {
            if (typeof RoughNotation === 'undefined') return;
            var ann = rnMap.get(el);
            if (!ann) {
              ann = RoughNotation.annotate(el, {
                type: type, color: el.getAttribute('data-color') || '#ffffff',
                strokeWidth: type === 'box' ? 1.8 : 2.4, padding: type === 'box' ? [4, 9] : [2, 4],
                iterations: 2, animationDuration: 1000, multiline: true
              });
              rnMap.set(el, ann);
            }
            if (entry.isIntersecting) ann.show(); else ann.hide();
          }

          if (typeof RoughNotation !== 'undefined') applyAnnotation();
          else if (entry.isIntersecting) F.loadScript(RN_SRC, applyAnnotation);
        });
      }, { threshold: 0.4 });
      document.querySelectorAll('.rn-target').forEach(function (el) { rnObs.observe(el); });
    }

    // Lottie animation: muat on-demand saat mendekati viewport & pause saat di luar layar
    var lottieEl = document.getElementById('lottie-feature');
    if (lottieEl && F.lottieFeatureData && 'IntersectionObserver' in window) {
      var anim = null, loading = false;
      var lObs = new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !anim && !loading) {
          loading = true;
          F.loadScript(LOTTIE_SRC, function () {
            if (typeof lottie === 'undefined') return;
            anim = lottie.loadAnimation({
              container: lottieEl, renderer: 'svg', loop: true,
              autoplay: true, animationData: F.lottieFeatureData
            });
            anim.setSpeed(0.45);
          });
        } else if (anim) {
          if (visible) anim.play(); else anim.pause();
        }
      }, { rootMargin: '200px 0px' });
      lObs.observe(lottieEl);
    }
  });
})();
