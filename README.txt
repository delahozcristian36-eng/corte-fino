CORTE FINO — aplicación Node.js (Express) + MySQL

REQUISITOS
- Node.js 18 o superior (https://nodejs.org)
- MySQL 8.0.16 o superior (también sirve MariaDB 10.5+, por ejemplo la de XAMPP)

PUESTA EN MARCHA
1. Instala las dependencias (desde esta carpeta):
       npm install
2. Crea la base de datos y las tablas (te pedirá la contraseña de root):
       mysql --default-character-set=utf8mb4 -u root -p < corte_fino.sql
   Si usas MySQL Workbench: abre corte_fino.sql y ejecútalo completo (rayo).
3. Copia .env.example como .env y completa DB_PASSWORD y SECRET_KEY.
   Clave secreta:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   No subas .env a Git.
4. Crea el administrador y los barberos de ejemplo:
       npm run inicializar
   Imprime la contraseña generada. Para elegirla tú:  npm run inicializar -- MiClave123
5. Inicia la app:
       npm start
   y abre http://localhost:3000
   (Para desarrollo, que se reinicie sola al guardar:  npm run dev)

SI OLVIDAS LA CLAVE DEL ADMIN
   npm run reset-clave -- NuevaClave123

ESTRUCTURA
- app.js              rutas de Express (equivale al antiguo app.py)
- db.js               conexión a MySQL (equivale al antiguo db.py)
- inicializar_bd.js   crea servicios, admin y barberos
- reset_clave.js      restablece la clave del admin
- corte_fino.sql      tablas, vistas, triggers, procedimiento agendar_cita y roles
- templates/          plantillas HTML (Nunjucks, sintaxis casi idéntica a Jinja)
- static/             CSS, JS e imágenes

BASE DE DATOS (corte_fino.sql)
- Tablas: usuario, barbero, servicio, barbero_servicio, cita, movimiento_puntos,
  resena, token_recuperacion.
- Vistas: v_agenda_barbero y v_puntos_cliente.
- Procedimiento almacenado: agendar_cita (valida y guarda la cita; bloquea al barbero
  para que dos reservas simultáneas no se crucen).
- Trigger trg_cita_sin_cruce: red de seguridad contra citas cruzadas (MySQL no tiene EXCLUDE).
- Trigger trg_resena_solo_completada: solo se reseñan citas completadas.
- Roles de base de datos: rol_cliente, rol_barbero, rol_admin.
- Las fechas se guardan en hora de Colombia (DATETIME y zona -05:00 en cada conexión).

NOTAS
- Las contraseñas se guardan con bcrypt. Los usuarios creados con la versión Flask
  (hash de Werkzeug) NO sirven aquí: vuelve a crearlos con npm run inicializar.
- Para uso real: usa un usuario de MySQL propio (no root) con los roles del .sql,
  revisa los textos legales y publica con HTTPS (define NODE_ENV=production).
