/* Scroll reveals: fade, image wipe and the quote highlight sweep. */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if ((mq && mq.matches) || !('IntersectionObserver' in window)) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal],[data-wipe],.kk-sweep'));
  var show = function (el) { el.classList.add('is-in'); };
  // A wiped image starts fully clipped, and a fully clipped element never counts
  // as visible, so watch its parent instead and reveal the image from there.
  var targets = new Map();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      (targets.get(e.target) || []).forEach(show);
      targets.delete(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) {
    el.classList.add('is-armed');
    var watch = el.hasAttribute('data-wipe') && el.parentElement ? el.parentElement : el;
    if (!targets.has(watch)) { targets.set(watch, []); io.observe(watch); }
    targets.get(watch).push(el);
  });
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () { if (mq.matches) els.forEach(show); });
  }
})();
