import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'bspa.sqlite');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS alumnos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    anio_lectivo INTEGER NOT NULL DEFAULT 2026,
    fecha_inscripcion TEXT NOT NULL,
    numero_legajo TEXT NOT NULL UNIQUE,
    tipo_inscripcion TEXT NOT NULL DEFAULT 'INGRESANTE',
    curso TEXT DEFAULT '',
    division TEXT DEFAULT '',
    colegio_origen TEXT DEFAULT '',
    pago_cooperadora TEXT NOT NULL DEFAULT 'NO',
    pago_seguro TEXT NOT NULL DEFAULT 'NO',

    apellidos_nombres TEXT NOT NULL,
    dni TEXT NOT NULL,
    cuil TEXT DEFAULT '',
    fecha_nacimiento TEXT DEFAULT '',
    edad INTEGER,
    lugar_nacimiento TEXT DEFAULT '',
    domicilio TEXT DEFAULT '',
    telefono_movil TEXT DEFAULT '',
    telefono_fijo TEXT DEFAULT '',
    correo_electronico TEXT DEFAULT '',

    repitente TEXT NOT NULL DEFAULT 'NO',
    modulos_aprobados TEXT NOT NULL DEFAULT '[]',

    herramientas_tecnologicas TEXT NOT NULL DEFAULT '[]',
    herramienta_otros TEXT DEFAULT '',
    acceso_internet TEXT NOT NULL DEFAULT 'NO',
    ocupacion TEXT DEFAULT '',

    telefono_urgencia TEXT DEFAULT '',
    telefono_familiar TEXT DEFAULT '',
    beneficiario_planes TEXT DEFAULT '',
    ocupa_saeta TEXT NOT NULL DEFAULT 'NO',

    doc_fotocopia_dni INTEGER NOT NULL DEFAULT 0,
    doc_certificado_7mo INTEGER NOT NULL DEFAULT 0,
    doc_pase_provisorio INTEGER NOT NULL DEFAULT 0,
    doc_pase_definitivo INTEGER NOT NULL DEFAULT 0,
    doc_otro INTEGER NOT NULL DEFAULT 0,
    doc_otro_detalle TEXT DEFAULT '',
    documentacion_faltante TEXT DEFAULT '',
    estado_inscripcion TEXT NOT NULL DEFAULT 'CONDICIONAL',
    observaciones TEXT DEFAULT '',

    created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
  );

  CREATE INDEX IF NOT EXISTS idx_alumnos_dni ON alumnos(dni);
  CREATE INDEX IF NOT EXISTS idx_alumnos_nombre ON alumnos(apellidos_nombres);
  CREATE INDEX IF NOT EXISTS idx_alumnos_legajo ON alumnos(numero_legajo);
  CREATE INDEX IF NOT EXISTS idx_alumnos_anio_curso ON alumnos(anio_lectivo, curso, division);

  CREATE TABLE IF NOT EXISTS documentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    alumno_id INTEGER NOT NULL,
    tipo_documento TEXT NOT NULL,
    nombre_original TEXT NOT NULL,
    nombre_archivo TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    tamano_bytes INTEGER NOT NULL,
    notas TEXT DEFAULT '',
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (alumno_id) REFERENCES alumnos(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_documentos_alumno ON documentos(alumno_id);
`);

export const DEFAULT_MODULOS = [
  { codigo: 'M1', nombre: 'Primer Año — Módulo Ecología y Salud', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M2', nombre: 'Primer Año — Módulo Género y Diversidad Socio-Cultural', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M3', nombre: 'Segundo Año — Módulo Tecnología y Comunicación', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M4', nombre: 'Segundo Año — Módulo Emancipación y Organización Comunitaria', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M5', nombre: 'Tercer Año — Módulo Tierra y Vivienda', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M6', nombre: 'Tercer Año — Módulo Trabajo y Economía', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
];

export function generateNextLegajo(anio = new Date().getFullYear()) {
  const prefix = `${anio}-`;
  const rows = db
    .prepare('SELECT numero_legajo FROM alumnos WHERE numero_legajo LIKE ?')
    .all(`${prefix}%`);

  let maxNum = 0;
  for (const row of rows) {
    const suffix = row.numero_legajo.slice(prefix.length);
    const parsed = parseInt(suffix, 10);
    if (!Number.isNaN(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

export function hydrateAlumno(row) {
  if (!row) return null;
  let modulos = DEFAULT_MODULOS;
  let herramientas = [];
  try {
    const parsedModulos = JSON.parse(row.modulos_aprobados || '[]');
    if (Array.isArray(parsedModulos) && parsedModulos.length > 0) {
      modulos = parsedModulos;
    }
  } catch {
    modulos = DEFAULT_MODULOS;
  }
  try {
    const parsedHerr = JSON.parse(row.herramientas_tecnologicas || '[]');
    if (Array.isArray(parsedHerr)) {
      herramientas = parsedHerr;
    }
  } catch {
    herramientas = [];
  }

  return {
    ...row,
    doc_fotocopia_dni: Boolean(row.doc_fotocopia_dni),
    doc_certificado_7mo: Boolean(row.doc_certificado_7mo),
    doc_pase_provisorio: Boolean(row.doc_pase_provisorio),
    doc_pase_definitivo: Boolean(row.doc_pase_definitivo),
    doc_otro: Boolean(row.doc_otro),
    modulos_aprobados: modulos,
    herramientas_tecnologicas: herramientas,
  };
}
