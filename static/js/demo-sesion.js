/* CORTE FINO - SESIÓN DE DEMOSTRACIÓN (solo para ver el flujo; desaparece con Flask).
   En Flask: la sesión la guarda el servidor (cookie firmada), el login compara la contraseña
   con check_password_hash y cada ruta del barbero revisa @login_required + rol "barbero". */
(function () {
  'use strict';
  var D = window.CF_DEMO;
  if (!D) return;

  var CF = (window.CF = window.CF || {});

  /* Huella simple (NO es seguridad, solo evita guardar la clave en texto claro en el demo) */
  CF.huella = function (texto) {
    var s = 'cf-demo:' + texto, h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  };

  /* La sesión se comparte entre pestañas (como una cookie); el desbloqueo del perfil y los
     intentos fallidos son por pestaña. */
  function almacen(clave) {
    return clave === 'cf_sesion' ? window.localStorage : window.sessionStorage;
  }
  function leer(clave) {
    try { return JSON.parse(almacen(clave).getItem(clave)); } catch (e) { return null; }
  }
  function guardar(clave, valor) {
    try { almacen(clave).setItem(clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ }
  }
  function borrar(clave) {
    try { almacen(clave).removeItem(clave); } catch (e) { /* sin almacenamiento */ }
  }

  CF.sesion = function () { return leer('cf_sesion'); };
  CF.barberoActual = function () {
    var s = CF.sesion();
    return s && s.rol === 'barbero' ? D.barberos[s.id] || null : null;
  };
  CF.iniciar = function (barbero) { guardar('cf_sesion', { rol: 'barbero', id: barbero.id }); };
  CF.cerrar = function () { borrar('cf_sesion'); borrar('cf_perfil'); };
  CF.leer = leer;
  CF.guardar = guardar;
  CF.borrar = borrar;

  /* ---------- Inicio de sesión de un barbero (solo en login.html) ---------- */
  var campoClave = document.querySelector('form.auth-caja input[autocomplete="current-password"]');
  var campoCorreo = document.getElementById('correo');
  if (campoClave && campoCorreo) {
    var form = campoClave.form;
    var error = document.createElement('p');
    error.className = 'auth-error';
    error.setAttribute('role', 'alert');
    error.hidden = true;
    form.querySelector('.auth-opciones').insertAdjacentElement('beforebegin', error);

    form.addEventListener('submit', function (e) {
      var correo = campoCorreo.value.trim().toLowerCase();
      var barbero = Object.keys(D.barberos).map(function (k) { return D.barberos[k]; })
        .filter(function (b) { return b.correo === correo; })[0];
      if (!barbero) return;                       // otros usuarios: lo atenderá Flask
      e.preventDefault();
      if (CF.huella(campoClave.value) !== barbero.clave) {
        error.textContent = 'Correo o contraseña incorrectos.';
        error.hidden = false;
        campoClave.focus();
        return;
      }
      CF.iniciar(barbero);
      window.location.href = 'index.html';
    });
  }

  /* ---------- Encabezado con sesión iniciada ---------- */
  var barbero = CF.barberoActual();
  var acceso = document.querySelector('.encabezado .acceso');
  if (acceso && barbero) {
    var salir = [].slice.call(acceso.querySelectorAll('a.enlace-sesion')).filter(function (a) {
      return /cerrar sesi/i.test(a.textContent);
    })[0];

    if (!salir) {
      [].slice.call(acceso.querySelectorAll('a.enlace-sesion')).forEach(function (a) { a.remove(); });
      var hola = document.createElement('span');
      hola.className = 'sesion-hola';
      hola.textContent = 'Hola, ' + barbero.nombre.split(' ')[0];
      salir = document.createElement('a');
      salir.className = 'enlace-sesion';
      salir.href = 'login.html';
      salir.textContent = 'Cerrar sesión';
      acceso.insertBefore(salir, acceso.firstChild);
      acceso.insertBefore(hola, acceso.firstChild);
    }
  }
  /* Cualquier "Cerrar sesión" borra la sesión de demostración */
  [].slice.call(document.querySelectorAll('a.enlace-sesion')).forEach(function (a) {
    if (/cerrar sesi/i.test(a.textContent)) a.addEventListener('click', CF.cerrar);
  });

  /* ---------- barberos.html: el barbero ve "Entrar a mi perfil" en su propia tarjeta ---------- */
  if (barbero) {
    var tarjeta = document.querySelector('article.barbero[data-barbero-id="' + barbero.id + '"]');
    if (tarjeta) {
      tarjeta.classList.add('es-mia');
      var etiqueta = document.createElement('p');
      etiqueta.className = 'tu-tarjeta';
      etiqueta.textContent = 'Esta eres tú';
      tarjeta.insertBefore(etiqueta, tarjeta.firstChild);
      var entrar = document.createElement('a');
      entrar.className = 'boton-tarjeta perfil-entrar';
      entrar.href = 'perfil-barbero.html';
      entrar.textContent = 'Entrar a mi perfil';
      tarjeta.appendChild(entrar);
    }
  }
})();
