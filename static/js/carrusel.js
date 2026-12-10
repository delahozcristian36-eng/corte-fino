/* Carrusel de la portada: flechas, puntos y avance automático (se pausa al pasar el mouse). */
(function () {
  'use strict';
  document.querySelectorAll('[data-carrusel]').forEach(function (carrusel) {
    var pista = carrusel.querySelector('.carrusel-pista');
    var slides = carrusel.querySelectorAll('.carrusel-slide');
    var puntos = carrusel.querySelector('.carrusel-puntos');
    if (!pista || slides.length < 2 || !puntos) return;

    var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var actual = 0;
    var pausado = false;

    slides.forEach(function (_, i) {
      var p = document.createElement('button');
      p.type = 'button';
      p.className = 'carrusel-punto';
      p.setAttribute('role', 'tab');
      p.setAttribute('aria-label', 'Ir a la imagen ' + (i + 1));
      p.addEventListener('click', function () { ir(i); });
      puntos.appendChild(p);
    });

    function marcar() {
      Array.prototype.forEach.call(puntos.children, function (p, i) {
        p.setAttribute('aria-selected', i === actual ? 'true' : 'false');
      });
    }
    function ir(i) {
      actual = (i + slides.length) % slides.length;
      pista.scrollTo({ left: actual * pista.clientWidth, behavior: reducido ? 'auto' : 'smooth' });
      marcar();
    }

    pista.addEventListener('scroll', function () {
      var i = Math.round(pista.scrollLeft / pista.clientWidth);
      if (i !== actual) { actual = i; marcar(); }
    }, { passive: true });

    carrusel.querySelector('.carrusel-ant').addEventListener('click', function () { ir(actual - 1); });
    carrusel.querySelector('.carrusel-sig').addEventListener('click', function () { ir(actual + 1); });

    carrusel.addEventListener('mouseenter', function () { pausado = true; });
    carrusel.addEventListener('mouseleave', function () { pausado = false; });
    carrusel.addEventListener('focusin', function () { pausado = true; });
    carrusel.addEventListener('focusout', function () { pausado = false; });

    if (!reducido) {
      setInterval(function () { if (!pausado && !document.hidden) ir(actual + 1); }, 5000);
    }
    marcar();
  });
})();