/* Long-form layouts: reading progress, and the contents list follows the section on screen. */
(function () {
  'use strict';
  var bar = document.querySelector('.lf-progress span');
  var article = document.querySelector('.lf-prose');
  if (bar && article) {
    var tick = function () {
      var r = article.getBoundingClientRect(), h = r.height - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, -r.top / h)) : 1;
      bar.style.transform = 'scaleX(' + p + ')';
    };
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    tick();
  }
  var links = [].slice.call(document.querySelectorAll('.lf-toc a, .lf-jump a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { var id = a.getAttribute('href').slice(1); (map[id] = map[id] || []).push(a); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      (map[e.target.id] || []).forEach(function (a) {
        a.setAttribute('aria-current', 'true');
        var bar = a.closest('.lf-jump');
        if (bar) bar.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' });
      });
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();
