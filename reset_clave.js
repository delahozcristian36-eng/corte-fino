// Muestra los usuarios y restablece la contraseña del administrador.
//   npm run reset-clave                  (deja la clave en Admin12345)
//   npm run reset-clave -- OtraClave123
const bcrypt = require("bcryptjs");
const { pool, consultar, ejecutar } = require("./db");

async function main() {
  const clave = process.argv[2] || "Admin12345";
  const usuarios = await consultar("SELECT id, correo, rol, activo FROM usuario ORDER BY id");
  console.log("Usuarios en la base de datos:");
  for (const u of usuarios) console.log(" ", u.id, u.correo, u.rol, u.activo ? "activo" : "INACTIVO");

  if (usuarios.some((u) => u.correo === "admin@cortefino.com")) {
    await ejecutar("UPDATE usuario SET clave_hash = ?, activo = TRUE WHERE correo = 'admin@cortefino.com'",
      [await bcrypt.hash(clave, 10)]);
    console.log(`\nListo. admin@cortefino.com ahora tiene la contraseña: ${clave}`);
  } else {
    console.log("\nEl admin NO existe. Ejecuta primero: npm run inicializar");
  }
}

main()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => pool.end());
