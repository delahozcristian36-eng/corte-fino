// Crea las tablas, vistas, triggers y el procedimiento de Corte Fino en la base de datos configurada.
// Sirve para Railway (o cualquier MySQL en la nube) donde no puedes ejecutar corte_fino.sql a mano.
//
//   npm run crear-bd
//
// Usa las mismas variables de conexión que la app (DB_* o MYSQL* de Railway).
// Omite lo que una base de datos en la nube normalmente no permite: CREATE DATABASE, USE, roles y GRANT.
// Tampoco carga los servicios de ejemplo: los creas tú desde el panel de administración.
// Si las tablas ya existen, no hace nada.
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// Divide el archivo .sql en sentencias, respetando los bloques "DELIMITER $$ ... DELIMITER ;"
function separarSentencias(texto) {
  const sentencias = [];
  let delimitador = ";";
  let actual = [];
  for (const linea of texto.split(/\r?\n/)) {
    const limpia = linea.trim();
    if (/^DELIMITER\s+/i.test(limpia)) { delimitador = limpia.split(/\s+/)[1]; continue; }
    if (!limpia || limpia.startsWith("--")) continue;
    actual.push(linea);
    if (limpia.endsWith(delimitador)) {
      sentencias.push(actual.join("\n").trim().slice(0, -delimitador.length).trim());
      actual = [];
    }
  }
  return sentencias.filter(Boolean);
}

const OMITIR = /^(CREATE\s+DATABASE|USE\s|CREATE\s+ROLE|GRANT\s|SET\s+DEFAULT\s+ROLE|INSERT\s+INTO\s+servicio)/i;

async function main() {
  const con = await mysql.createConnection({
    host: process.env.DB_HOST || process.env.MYSQLHOST || "localhost",
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
    user: process.env.DB_USER || process.env.MYSQLUSER || "root",
    password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? "",
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || "corte_fino",
    charset: "utf8mb4",
  });
  try {
    const [existe] = await con.query(
      "SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuario'");
    if (existe.length) {
      console.log("La base de datos ya tiene las tablas. No se hizo ningún cambio.");
      return;
    }
    const texto = fs.readFileSync(path.join(__dirname, "corte_fino.sql"), "utf8");
    const sentencias = separarSentencias(texto).filter((s) => !OMITIR.test(s));
    for (const sentencia of sentencias) await con.query(sentencia);
    console.log(`Base de datos creada (${sentencias.length} sentencias).`);
    console.log("Siguiente paso: npm run inicializar -- TuClaveSegura");
  } finally {
    await con.end();
  }
}

main().catch((e) => {
  console.error("No pude crear la base de datos:", e.message);
  process.exit(1);
});