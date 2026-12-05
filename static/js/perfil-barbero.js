/* CORTE FINO - perfil del barbero (perfil-barbero.html).
   1) Pide la contraseña de la cuenta del barbero antes de mostrar nada.
   2) Muestra SUS citas con los datos del cliente.
   3) Permite cancelar una cita con un motivo y avisar al cliente por WhatsApp.

   DEMO: los datos salen de js/demo-datos.js y las cancelaciones se guardan en el navegador.
   Con Flask: la contraseña se compara en el servidor (check_password_hash), el servidor guarda
   "perfil desbloqueado hasta <hora>" en la sesión, las citas se piden con el barbero que está
   en la sesión (nunca con un id que venga en la URL) y la cancelación es un POST que cambia
   el estado de la cita en la base de datos y comprueba que la cita sea de ese barbero. */
(function () {
  'use strict';

  var D = window.CF_DEMO, CF = window.CF;
  if (!D || !CF) return;

  var MINUTOS_DESBLOQUEO = 10;   // el perfil se vuelve a bloquear pasado este tiempo
  var MAX_INTENTOS = 5;          // intentos fallidos antes de bloquear un minuto
  var BLOQUEO_MS = 60 * 1000;

  var $ = function (id) { return document.getElementById(id); };
  var barbero = CF.barberoActual();
  var estadoVista = { aviso: null };   // aviso que se muestra tras cancelar una cita

  /* ---------- Utilidades ---------- */
  function el(tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined) n.textContent = texto;
    return n;
  }
  function pesos(n) { return '$' + n.toLocaleString('es-CO'); }
  function dosDigitos(n) { return (n < 10 ? '0' : '') + n; }

  function hora12(h, m) {
    if (h === 12 && m === 0) return '12:00 m.';
    var s = h >= 12 ? 'p. m.' : 'a. m.';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + dosDigitos(m) + ' ' + s;
  }

  /* Fecha de una cita: hoy + días, corriendo los domingos al lunes (la barbería cierra) */
  function fechaDe(cita) {
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + cita.dia);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d;
  }
  function inicioDe(cita) {
    var d = fechaDe(cita), p = cita.hora.split(':');
    d.setHours(+p[0], +p[1], 0, 0);
    return d;
  }
  function claveDia(d) { return d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate()); }
  function mayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function textoDia(d) {
    return mayuscula(d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }));
  }
  function etiquetaDia(d) {
    var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    var dif = Math.round((d - hoy) / 86400000);
    var texto = textoDia(d);
    return dif === 0 ? 'Hoy · ' + texto : dif === 1 ? 'Mañana · ' + texto : texto;
  }
  function rangoHora(cita) {
    var ini = inicioDe(cita), min = D.servicios[cita.servicio].min;
    var fin = new Date(ini.getTime() + min * 60000);
    return hora12(ini.getHours(), ini.getMinutes()) + ' – ' + hora12(fin.getHours(), fin.getMinutes());
  }
  function duracion(min) { return min === 60 ? '1 h' : min + ' min'; }
  function soloDigitos(t) { return t.replace(/\D/g, ''); }

  /* ---------- Cancelaciones guardadas (demo: en el navegador) ---------- */
  function cancelaciones() {
    try { return JSON.parse(window.localStorage.getItem('cf_cancelaciones') || '{}'); } catch (e) { return {}; }
  }
  function guardarCancelacion(id, datos) {
    var todas = cancelaciones();
    todas[id] = datos;
    try { window.localStorage.setItem('cf_cancelaciones', JSON.stringify(todas)); } catch (e) { /* sin almacenamiento */ }
  }
  function citasDelBarbero() {
    var canc = cancelaciones();
    return D.citas.filter(function (c) { return c.barbero === barbero.id; }).map(function (c) {
      var copia = {};
      for (var k in c) copia[k] = c[k];
      if (canc[c.id]) { copia.estado = 'cancelada'; copia.por = 'barbero'; copia.motivo = canc[c.id].motivo; copia.detalle = canc[c.id].detalle; }
      return copia;
    });
  }

  /* ---------- Qué pantalla se muestra ---------- */
  var secciones = { sin: $('sin-sesion'), puerta: $('puerta'), perfil: $('perfil') };
  function mostrar(cual) {
    Object.keys(secciones).forEach(function (k) { secciones[k].hidden = k !== cual; });
  }

  function desbloqueado() {
    var u = CF.leer('cf_perfil');
    return !!(u && u.id === barbero.id && u.hasta > Date.now());
  }

  if (!barbero) { mostrar('sin'); return; }
  if (desbloqueado()) { abrirPerfil(); } else { abrirPuerta(); }

  /* ---------- Puerta: contraseña ---------- */
  function abrirPuerta() {
    mostrar('puerta');
    $('puerta-nombre').textContent = barbero.nombre;
    var form = $('form-puerta'), campo = $('clave'), error = $('puerta-error');

    function estadoBloqueo() {
      var b = CF.leer('cf_intentos') || { n: 0, hasta: 0 };
      return b;
    }
    function pintarBloqueo() {
      var b = estadoBloqueo();
      var restante = Math.ceil((b.hasta - Date.now()) / 1000);
      var bloqueado = b.hasta > Date.now();
      campo.disabled = bloqueado;
      form.querySelector('button[type="submit"]').disabled = bloqueado;
      if (bloqueado) {
        error.textContent = 'Demasiados intentos. Espera ' + restante + ' s para volver a intentarlo.';
        error.hidden = false;
        window.setTimeout(pintarBloqueo, 1000);
      } else if (b.hasta && error.textContent.indexOf('Demasiados') === 0) {
        error.hidden = true;
        CF.guardar('cf_intentos', { n: 0, hasta: 0 });
        campo.focus();
      }
    }
    pintarBloqueo();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = estadoBloqueo();
      if (b.hasta > Date.now()) return;

      if (CF.huella(campo.value) === barbero.clave) {
        CF.guardar('cf_intentos', { n: 0, hasta: 0 });
        CF.guardar('cf_perfil', { id: barbero.id, hasta: Date.now() + MINUTOS_DESBLOQUEO * 60000 });
        campo.value = '';
        abrirPerfil();
        return;
      }
      b.n += 1;
      if (b.n >= MAX_INTENTOS) { b.hasta = Date.now() + BLOQUEO_MS; b.n = 0; }
      CF.guardar('cf_intentos', b);
      campo.value = '';
      error.textContent = 'Contraseña incorrecta.';
      error.hidden = false;
      campo.focus();
      pintarBloqueo();
    });
    if (!campo.disabled) campo.focus();
  }

  /* ---------- Perfil ---------- */
  function abrirPerfil() {
    mostrar('perfil');
    $('btn-bloquear').onclick = function () {
      CF.borrar('cf_perfil');
      window.location.reload();
    };
    pintarFicha();
    pintarCitas();
    $('perfil-titulo').focus();
  }

  function pintarFicha() {
    $('ficha-nombre').textContent = barbero.nombre;
    $('perfil-titulo').textContent = 'Mi perfil';
    $('ficha-especialidad').textContent = barbero.especialidad;
    $('ficha-iniciales').textContent = barbero.nombre.split(' ').map(function (p) { return p.charAt(0); }).join('').slice(0, 2);
    $('ficha-correo').textContent = barbero.correo;
    $('ficha-telefono').textContent = barbero.telefono;
    var tags = $('ficha-servicios');
    tags.textContent = '';
    barbero.servicios.forEach(function (id) { tags.appendChild(el('li', null, D.servicios[id].nombre)); });
  }

  function pintarCitas() {
    var todas = citasDelBarbero();
    var proximas = todas.filter(function (c) { return c.estado === 'confirmada'; })
      .sort(function (a, b) { return inicioDe(a) - inicioDe(b); });
    var historial = todas.filter(function (c) { return c.estado !== 'confirmada'; })
      .sort(function (a, b) { return inicioDe(b) - inicioDe(a); });

    $('res-proximas').textContent = proximas.length;
    $('res-completadas').textContent = todas.filter(function (c) { return c.estado === 'completada'; }).length;
    $('res-canceladas').textContent = todas.filter(function (c) { return c.estado === 'cancelada'; }).length;

    /* aviso tras cancelar */
    var zona = $('aviso-cancelacion');
    zona.textContent = '';
    zona.hidden = !estadoVista.aviso;
    if (estadoVista.aviso) {
      var a = estadoVista.aviso;
      zona.appendChild(el('p', null, 'Cita de ' + a.cliente + ' cancelada. Avísale por WhatsApp para que pueda reagendar:'));
      var enlace = el('a', 'accion', 'Avisar a ' + a.cliente.split(' ')[0] + ' por WhatsApp');
      enlace.href = a.url; enlace.target = '_blank'; enlace.rel = 'noopener';
      zona.appendChild(enlace);
    }

    /* próximas, agrupadas por día */
    var cont = $('lista-proximas');
    cont.textContent = '';
    if (!proximas.length) {
      cont.appendChild(el('p', 'vacio-citas', 'No tienes citas próximas agendadas.'));
    }
    var diaActual = '';
    var ul = null;
    proximas.forEach(function (c) {
      var k = claveDia(fechaDe(c));
      if (k !== diaActual) {
        diaActual = k;
        cont.appendChild(el('h3', 'dia-titulo', etiquetaDia(fechaDe(c))));
        ul = el('ul', 'lista-citas');
        cont.appendChild(ul);
      }
      ul.appendChild(tarjetaCita(c));
    });

    /* historial */
    var h = $('lista-historial');
    h.textContent = '';
    if (!historial.length) h.appendChild(el('p', 'vacio-citas', 'Aún no hay citas en el historial.'));
    var ulh = el('ul', 'lista-citas');
    historial.forEach(function (c) { ulh.appendChild(tarjetaCita(c)); });
    h.appendChild(ulh);
  }

  function tarjetaCita(c) {
    var serv = D.servicios[c.servicio];
    var li = el('li');
    var art = el('article', 'cita cita-' + (c.estado === 'confirmada' ? 'confirmada' : c.estado));
    if (c.estado === 'confirmada') art.className += ' cita-con-hora';

    var cab = el('div', 'cita-cabecera');
    cab.appendChild(el('h4', 'cita-cliente', c.cliente));
    var estado = c.estado === 'confirmada' ? 'Confirmada' : c.estado === 'completada' ? 'Completada' : 'Cancelada';
    cab.appendChild(el('span', 'estado estado-' + c.estado, estado));
    art.appendChild(cab);

    var cuando = c.estado === 'confirmada' ? rangoHora(c) :
      mayuscula(fechaDe(c).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })) + ' · ' + rangoHora(c);
    art.appendChild(el('p', 'cita-hora', cuando));
    art.appendChild(el('p', 'cita-detalle', serv.nombre + ' · ' + duracion(serv.min) + ' · ' + pesos(serv.precio)));

    var wa = el('p', 'cita-detalle');
    wa.appendChild(document.createTextNode('WhatsApp '));
    var tel = el('a', 'enlace-tel', c.telefono);
    tel.href = 'https://wa.me/57' + soloDigitos(c.telefono);
    tel.target = '_blank'; tel.rel = 'noopener';
    wa.appendChild(tel);
    art.appendChild(wa);

    if (c.estado === 'cancelada') {
      var quien = c.por === 'barbero' ? 'Cancelada por ti' + (c.motivo ? ' · ' + c.motivo : '') : 'Cancelada por el cliente';
      art.appendChild(el('p', 'cita-detalle', quien));
      if (c.por === 'barbero' && c.detalle) art.appendChild(el('p', 'cita-detalle', '“' + c.detalle + '”'));
    }

    if (c.estado === 'confirmada') {
      if (inicioDe(c) < new Date()) {
        art.appendChild(el('p', 'cita-detalle', 'Esta cita ya pasó: márcala como completada en "Mi agenda".'));
      } else {
        art.appendChild(formularioCancelar(c));
      }
    }
    li.appendChild(art);
    return li;
  }

  function formularioCancelar(c) {
    var det = el('details', 'cancelar');
    det.appendChild(el('summary', 'accion', 'Cancelar cita'));

    var form = el('form', 'cancelar-form');
    form.action = '#'; form.method = 'post';

    var id = el('input'); id.type = 'hidden'; id.name = 'cita_id'; id.value = c.id;
    form.appendChild(id);

    var l1 = el('label', null, 'Motivo de la cancelación');
    var sel = el('select'); sel.name = 'motivo'; sel.required = true;
    sel.id = 'motivo-' + c.id; l1.setAttribute('for', sel.id);
    [['', 'Elige un motivo'], ['Problema de salud', 'Problema de salud'], ['Imprevisto personal', 'Imprevisto personal'],
     ['Problema con el local o las herramientas', 'Problema con el local o las herramientas'], ['Otro', 'Otro']]
      .forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; sel.appendChild(op); });
    form.appendChild(l1); form.appendChild(sel);

    var l2 = el('label', null, 'Mensaje para el cliente (opcional)');
    var txt = el('textarea'); txt.name = 'detalle'; txt.rows = 2; txt.maxLength = 200;
    txt.id = 'detalle-' + c.id; l2.setAttribute('for', txt.id);
    form.appendChild(l2); form.appendChild(txt);

    var b = el('button', 'accion accion-peligro', 'Confirmar cancelación');
    b.type = 'submit';
    form.appendChild(b);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fecha = textoDia(fechaDe(c));
      if (!window.confirm('¿Cancelar la cita de ' + c.cliente + ' (' + fecha + ', ' + rangoHora(c).split(' – ')[0] + ')?\nEl cliente debe ser avisado por WhatsApp.')) return;
      guardarCancelacion(c.id, { motivo: sel.value, detalle: txt.value.trim(), cuando: Date.now() });

      var serv = D.servicios[c.servicio];
      var mensaje = 'Hola ' + c.cliente.split(' ')[0] + ', soy ' + barbero.nombre.split(' ')[0] + ' de Corte Fino. ' +
        'Lamento avisarte que debo cancelar tu cita de ' + serv.nombre + ' (' + fecha + ', ' + rangoHora(c).split(' – ')[0] + '). ' +
        (txt.value.trim() ? txt.value.trim() + ' ' : '') + '¿Te ayudo a reagendar?';
      estadoVista.aviso = { cliente: c.cliente, url: 'https://wa.me/57' + soloDigitos(c.telefono) + '?text=' + encodeURIComponent(mensaje) };
      pintarCitas();
      $('aviso-cancelacion').scrollIntoView({ block: 'center' });
    });

    det.appendChild(form);
    return det;
  }
})();
