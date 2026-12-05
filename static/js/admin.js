/* CORTE FINO - panel de administración.
   Mejora las ventanas de formulario (que se abren con #ancla):
   Escape las cierra, el foco entra y queda dentro de la ventana, y al cerrar vuelve al botón.
   También pide confirmación antes de eliminar o de dar el rol de administrador. */
(function () {
  'use strict';

  var abierto = null;     // ventana abierta ahora
  var origen = null;      // elemento que la abrió

  function ventanaActual() {
    var el = window.location.hash ? document.querySelector(window.location.hash) : null;
    return el && el.classList.contains('modal') ? el : null;
  }

  function pestanaDe(modal) {
    if (modal.id.indexOf('m-usuario') === 0) return '#usuarios';
    return modal.id.indexOf('m-barbero') === 0 ? '#barberos' : '#servicios';
  }

  function enfocables(modal) {
    return [].slice.call(modal.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea'))
      .filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }

  /* El navegador quita el foco al saltar a una ancla, así que se recuerda al hacer clic */
  document.addEventListener('click', function (e) {
    var enlace = e.target.closest('a[href^="#m-"]');
    if (enlace && !abierto) origen = enlace;
  });

  function alCambiarHash() {
    var modal = ventanaActual();
    if (modal && modal !== abierto) {
      abierto = modal;
      var campos = enfocables(modal).filter(function (el) { return el.tagName !== 'A'; });
      if (campos[0]) campos[0].focus();
    } else if (!modal && abierto) {
      abierto = null;
      if (origen && document.contains(origen)) origen.focus();
      origen = null;
    }
    marcarPestana();
  }

  function marcarPestana() {
    var h = window.location.hash;
    var activa = '#servicios';
    if (h === '#barberos' || h.indexOf('#m-barbero') === 0) activa = '#barberos';
    else if (h === '#usuarios') activa = '#usuarios';
    document.querySelectorAll('.menu a').forEach(function (a) {
      if (a.getAttribute('href') === activa) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!abierto) return;
    if (e.key === 'Escape') {
      window.location.hash = pestanaDe(abierto);
    } else if (e.key === 'Tab') {
      var lista = enfocables(abierto);
      if (!lista.length) return;
      var primero = lista[0], ultimo = lista[lista.length - 1];
      if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      else if (!abierto.contains(document.activeElement)) { e.preventDefault(); primero.focus(); }
    }
  });

  /* ---------- Confirmaciones ---------- */
  document.addEventListener('submit', function (e) {
    var form = e.target;
    var boton = e.submitter;

    if (boton && boton.value === 'eliminar') {
      var fila = form.closest('tr');
      var nombre = fila ? fila.querySelector('strong').textContent : 'este elemento';
      if (!window.confirm('¿Eliminar «' + nombre + '»? Esta acción no se puede deshacer.\n\nSi solo quieres que deje de aparecer, usa "Desactivar".')) {
        e.preventDefault();
      }
      return;
    }

    if (form.classList.contains('rol-form')) {
      var rol = form.querySelector('select[name="rol"]');
      var persona = form.closest('tr').querySelector('strong').textContent;
      if (rol && rol.value === 'admin' &&
          !window.confirm('¿Dar el rol de Administrador a ' + persona + '? Podrá cambiar servicios, barberos y roles.')) {
        e.preventDefault();
      }
    }
  });

  window.addEventListener('hashchange', alCambiarHash);
  alCambiarHash();
})();

/* Los avisos (éxito o error) se ocultan solos a los 6 segundos, o al hacer clic sobre ellos. */
(function () {
  'use strict';
  document.querySelectorAll('.admin-alertas p, .aviso').forEach(function (aviso) {
    aviso.style.cursor = 'pointer';
    aviso.title = 'Clic para cerrar';
    function ocultar() { aviso.style.display = 'none'; }
    aviso.addEventListener('click', ocultar);
    window.setTimeout(ocultar, 6000);
  });
})();

/* Botón "Copiar" del enlace de recuperación */
(function () {
  'use strict';
  document.querySelectorAll('[data-copiar]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var campo = document.querySelector(boton.getAttribute('data-copiar'));
      if (!campo) return;
      campo.select();
      var listo = function () { boton.textContent = '¡Copiado!'; };
      if (navigator.clipboard) navigator.clipboard.writeText(campo.value).then(listo, function () { document.execCommand('copy'); listo(); });
      else { document.execCommand('copy'); listo(); }
    });
  });
})();

/* Botón "Cerrar" del enlace de recuperación */
(function () {
  'use strict';
  document.querySelectorAll('[data-cerrar]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var caja = document.querySelector(boton.getAttribute('data-cerrar'));
      if (caja) caja.remove();
    });
  });
})();