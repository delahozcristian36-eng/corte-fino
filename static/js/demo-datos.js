/* CORTE FINO - DATOS DE DEMOSTRACIÓN (solo para ver el diseño funcionando).
   Cuando conecten Flask, TODO este archivo desaparece: los barberos, las citas y las
   contraseñas vienen de la base de datos. Las contraseñas NUNCA deben ir en JavaScript:
   aquí solo hay una huella simple para que el demo no las muestre en texto claro,
   pero eso NO es seguridad (cualquiera puede leer este archivo).

   Contraseñas de prueba (las mismas con las que "se registró" cada barbero):
     carlos@cortefino.com  ->  Carlos2026
     andres@cortefino.com  ->  Andres2026
     juan@cortefino.com    ->  Juan2026
     luis@cortefino.com    ->  Luis2026 */
window.CF_DEMO = {
  servicios: {
    1: { nombre: 'Corte clásico',      precio: 25000, min: 45 },
    2: { nombre: 'Corte degradado',    precio: 30000, min: 40 },
    3: { nombre: 'Arreglo de barba',   precio: 18000, min: 30 },
    4: { nombre: 'Corte + barba',      precio: 40000, min: 60 },
    5: { nombre: 'Afeitado a navaja',  precio: 22000, min: 30 },
    6: { nombre: 'Corte infantil',     precio: 20000, min: 30 },
    7: { nombre: 'Perfilado de cejas', precio: 8000,  min: 15 }
  },

  barberos: {
    1: { id: 1, nombre: 'Carlos Ramírez', especialidad: 'Degradados y fade',        correo: 'carlos@cortefino.com', telefono: '300 111 2233', servicios: [1, 2, 3, 4], clave: '143ow32ulrj' },
    2: { id: 2, nombre: 'Andrés Mejía',   especialidad: 'Barba y afeitado clásico', correo: 'andres@cortefino.com', telefono: '301 222 3344', servicios: [1, 3, 4, 5], clave: '26q5r8p10v2' },
    3: { id: 3, nombre: 'Juan Pérez',     especialidad: 'Corte clásico e infantil', correo: 'juan@cortefino.com',   telefono: '302 333 4455', servicios: [1, 6, 7],    clave: '1wqpb9fknro' },
    4: { id: 4, nombre: 'Luis Gómez',     especialidad: 'Estilos urbanos',          correo: 'luis@cortefino.com',   telefono: '303 444 5566', servicios: [1, 2, 4, 7], clave: '2b68j9qq29b' }
  },

  /* dia = días desde hoy (negativo: ya pasó). Los domingos se corren al lunes. */
  citas: [
    { id: 101, barbero: 1, dia: -2, hora: '10:00', servicio: 2, cliente: 'Mateo Ruiz',          telefono: '310 200 1101', estado: 'completada' },
    { id: 102, barbero: 1, dia: -1, hora: '15:00', servicio: 4, cliente: 'Sergio Padilla',      telefono: '311 200 1102', estado: 'completada' },
    { id: 103, barbero: 1, dia: 0,  hora: '16:00', servicio: 1, cliente: 'Camilo Duarte',       telefono: '312 200 1103', estado: 'confirmada' },
    { id: 104, barbero: 1, dia: 1,  hora: '09:00', servicio: 2, cliente: 'Esteban Londoño',     telefono: '313 200 1104', estado: 'confirmada' },
    { id: 105, barbero: 1, dia: 1,  hora: '11:00', servicio: 4, cliente: 'Nicolás Barrera',     telefono: '314 200 1105', estado: 'confirmada' },
    { id: 106, barbero: 1, dia: 2,  hora: '14:00', servicio: 3, cliente: 'Hugo Salazar',        telefono: '315 200 1106', estado: 'cancelada', por: 'cliente' },
    { id: 107, barbero: 1, dia: 3,  hora: '17:00', servicio: 2, cliente: 'Felipe Vargas',       telefono: '315 123 6789', estado: 'confirmada' },

    { id: 201, barbero: 2, dia: -2, hora: '09:00', servicio: 5, cliente: 'Ricardo Peña',        telefono: '310 200 2201', estado: 'completada' },
    { id: 202, barbero: 2, dia: -1, hora: '11:00', servicio: 4, cliente: 'Julián Mora',         telefono: '300 222 3344', estado: 'completada' },
    { id: 203, barbero: 2, dia: 0,  hora: '17:00', servicio: 3, cliente: 'Sebastián Ríos',      telefono: '300 333 4455', estado: 'confirmada' },
    { id: 204, barbero: 2, dia: 1,  hora: '10:00', servicio: 1, cliente: 'Daniel Torres',       telefono: '300 444 5566', estado: 'confirmada' },
    { id: 205, barbero: 2, dia: 1,  hora: '17:00', servicio: 4, cliente: 'Miguel Ángel Vega',   telefono: '300 555 6677', estado: 'confirmada' },
    { id: 206, barbero: 2, dia: 2,  hora: '18:00', servicio: 5, cliente: 'Santiago Herrera',    telefono: '311 666 2345', estado: 'confirmada' },
    { id: 207, barbero: 2, dia: 4,  hora: '12:00', servicio: 3, cliente: 'Luis Herrera',        telefono: '300 666 7788', estado: 'cancelada', por: 'cliente' },

    { id: 301, barbero: 3, dia: -1, hora: '10:00', servicio: 6, cliente: 'Tomás Gil (niño)',    telefono: '310 200 3301', estado: 'completada' },
    { id: 302, barbero: 3, dia: 0,  hora: '16:00', servicio: 6, cliente: 'Emilio Cárdenas (niño)', telefono: '311 200 3302', estado: 'confirmada' },
    { id: 303, barbero: 3, dia: 1,  hora: '09:00', servicio: 1, cliente: 'Andrés Felipe Gómez', telefono: '300 666 7799', estado: 'confirmada' },
    { id: 304, barbero: 3, dia: 1,  hora: '15:00', servicio: 7, cliente: 'Valentina Rojas',     telefono: '310 555 1234', estado: 'confirmada' },
    { id: 305, barbero: 3, dia: 3,  hora: '10:00', servicio: 6, cliente: 'Samuel Ortega (niño)', telefono: '312 200 3305', estado: 'confirmada' },

    { id: 401, barbero: 4, dia: -3, hora: '16:00', servicio: 2, cliente: 'Kevin Arias',         telefono: '310 200 4401', estado: 'completada' },
    { id: 402, barbero: 4, dia: -1, hora: '12:00', servicio: 1, cliente: 'David Caicedo',       telefono: '311 200 4402', estado: 'completada' },
    { id: 403, barbero: 4, dia: 0,  hora: '17:00', servicio: 4, cliente: 'Mariana Ortiz',       telefono: '314 999 5678', estado: 'confirmada' },
    { id: 404, barbero: 4, dia: 1,  hora: '13:00', servicio: 2, cliente: 'Daniel Castro',       telefono: '313 888 4567', estado: 'confirmada' },
    { id: 405, barbero: 4, dia: 2,  hora: '10:00', servicio: 7, cliente: 'Camila Torres',       telefono: '312 777 3456', estado: 'confirmada' },
    { id: 406, barbero: 4, dia: 3,  hora: '16:00', servicio: 1, cliente: 'Iván Mendoza',        telefono: '315 200 4406', estado: 'cancelada', por: 'cliente' }
  ]
};
