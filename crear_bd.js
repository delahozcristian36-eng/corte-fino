// Crea las tablas, vistas, triggers y el procedimiento de Corte Fino en la base de datos configurada.
// La app lo ejecuta sola al iniciar (solo si la base está vacía), así en Railway no hay que hacer nada a mano.
// También se puede ejecutar manualmente:   npm run crear-bd
//
// Omite lo que una base de datos en la nube normalmente no permite: CREATE DATABASE, USE, roles y GRANT.
// Tampoco carga los servicios de ejemplo: los creas tú desde el panel de administración.
const fs = require("fs");
const path = require("path");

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

// Hace que la tabla de reglas se pueda crear aunque ya exista (la app también la prepara al iniciar)
function hacerRepetible(sentencia) {
  return sentencia
    .replace(/^CREATE\s+TABLE\s+configuracion/i, "CREATE TABLE IF NOT EXISTS configuracion")
    .replace(/^INSERT\s+INTO\s+configuracion/i, "INSERT IGNORE INTO configuracion");
}

/** Crea todo si la base de datos está vacía. Devuelve true si creó algo. */
async function crearTablasSiFaltan(pool) {
  const con = await pool.getConnection();
  try {
    const [existe] = await con.query(
      "SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuario'");
    if (existe.length) return false;
    const texto = fs.readFileSync(path.join(__dirname, "corte_fino.sql"), "utf8");
    const sentencias = separarSentencias(texto).filter((s) => !OMITIR.test(s)).map(hacerRepetible);
    for (const sentencia of sentencias) await con.query(sentencia);
    console.log(`Base de datos creada (${sentencias.length} sentencias).`);
    return true;
  } finally {
    con.release();
  }
}

module.exports = { crearTablasSiFaltan };

if (require.main === module) {
  const { pool } = require("./db");
  crearTablasSiFaltan(pool)
    .then((creo) => {
      console.log(creo ? "Siguiente paso: npm run inicializar -- TuClaveSegura"
                       : "La base de datos ya tiene las tablas. No se hizo ningún cambio.");
      return pool.end();
    })
    .catch((e) => { console.error("No pude crear la base de datos:", e.message); process.exit(1); });
}