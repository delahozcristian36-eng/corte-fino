/* CORTE FINO - reserva de citas.
   - Preselecciona servicio y barbero desde el enlace (#servicio-3, #barbero-2 o ?servicio=3&barbero=2).
   - Solo deja combinar barberos con los servicios que realmente ofrecen.
   - Fecha: no permite días pasados ni domingos. Si es hoy, desactiva las horas que ya pasaron.
   Las reglas definitivas (disponibilidad, choques de horario) las debe validar el servidor. */
(function () {
  'use strict';

  var form = document.querySelector('form.steps');
  if (!form) return;

  var servicios = [].slice.call(form.querySelectorAll('input[name="servicio"]'));
  var barberos = [].slice.call(form.querySelectorAll('input[name="barbero"]'));
  var fecha = form.querySelector('input[name="fecha"]');
  var horas = [].slice.call(form.querySelectorAll('input[name="hora"]'));
  var aviso = document.getElementById('aviso-compatibilidad');

  var nombre = function (input) {
    return input.closest('label').querySelector('strong').textContent;
  };
  var ofrece = function (barbero) {
    return (barbero.closest('label').getAttribute('data-servicios') || '').split(',');
  };
  var elegido = function (lista) {
    return lista.filter(function (i) { return i.checked; })[0] || null;
  };

  /* ---------- Servicio <-> barbero ---------- */
  function actualizarCompatibilidad() {
    var s = elegido(servicios);
    var b = elegido(barberos);
    var lista = b ? ofrece(b) : [];

    barberos.forEach(function (input) {
      input.disabled = !!s && ofrece(input).indexOf(s.value) === -1;
    });
    servicios.forEach(function (input) {
      input.disabled = !!b && lista.indexOf(input.value) === -1;
    });

    if (!aviso) return;
    if (s && !b) aviso.textContent = 'Solo se pueden elegir los barberos que ofrecen «' + nombre(s) + '».';
    else if (b && !s) aviso.textContent = 'Solo se pueden elegir los servicios que ofrece ' + nombre(b) + '.';
    else aviso.textContent = '';
  }

  /* ---------- Fecha y hora ---------- */
  function dosDigitos(n) { return (n < 10 ? '0' : '') + n; }
  function hoyTexto() {
    var d = new Date();
    return d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate());
  }

  function actualizarFecha() {
    if (!fecha) return;
    var valor = fecha.value;
    var mensaje = '';
    if (valor) {
      var partes = valor.split('-');
      var dia = new Date(+partes[0], +partes[1] - 1, +partes[2]);
      if (valor < hoyTexto()) mensaje = 'Elige una fecha desde hoy en adelante.';
      else if (dia.getDay() === 0) mensaje = 'Los domingos permanecemos cerrados. Elige de lunes a sábado.';
    }
    fecha.setCustomValidity(mensaje);

    var ahora = new Date();
    var minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
    horas.forEach(function (input) {
      var h = input.value.split(':');
      var pasada = valor === hoyTexto() && (+h[0] * 60 + +h[1]) <= minutosAhora;
      input.disabled = pasada;
      if (pasada && input.checked) input.checked = false;
    });
  }

  /* ---------- Preselección desde el enlace ---------- */
  function preseleccionar() {
    var params = new URLSearchParams(window.location.search);
    var hash = window.location.hash.match(/^#(servicio|barbero)-(\d+)$/);
    var pedidos = {
      servicio: params.get('servicio') || (hash && hash[1] === 'servicio' ? hash[2] : null),
      barbero: params.get('barbero') || (hash && hash[1] === 'barbero' ? hash[2] : null)
    };
    [['servicio', servicios], ['barbero', barberos]].forEach(function (par) {
      var valor = pedidos[par[0]];
      if (!valor) return;
      par[1].forEach(function (input) {
        if (input.value === valor && !input.disabled) input.checked = true;
      });
    });
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === 'servicio' || e.target.name === 'barbero') actualizarCompatibilidad();
    if (e.target === fecha) actualizarFecha();
  });
  form.addEventListener('reset', function () {
    window.setTimeout(function () { actualizarCompatibilidad(); actualizarFecha(); }, 0);
  });

  if (fecha) fecha.min = hoyTexto();
  preseleccionar();
  actualizarCompatibilidad();
  actualizarFecha();
})();
