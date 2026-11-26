import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import {
  db,
  UPLOADS_DIR,
  DEFAULT_MODULOS,
  generateNextLegajo,
  hydrateAlumno,
} from './db.js';

const app = express();
const PORT = Number(process.env.PORT) || 3070;
const DIST_DIR = path.resolve(import.meta.dirname, '..', 'dist');

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const storage = multer.diskStorage({
  destination(req, _file, cb) {
    const alumnoId = String(Number(req.params.id));
    const targetDir = path.join(UPLOADS_DIR, alumnoId);
    fs.mkdirSync(targetDir, { recursive: true });
    cb(null, targetDir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de archivo no permitido. Use JPG, PNG, WEBP, PDF o Word.'));
    }
  },
});

function normalizeBooleanFlag(val) {
  return val === true || val === 1 || val === '1' || val === 'true' ? 1 : 0;
}

function buildMissingDocsSummary(body) {
  const missing = [];
  if (!normalizeBooleanFlag(body.doc_fotocopia_dni)) missing.push('Fotocopia D.N.I.');
  if (!normalizeBooleanFlag(body.doc_certificado_7mo) && !normalizeBooleanFlag(body.doc_pase_definitivo)) {
    missing.push('Certificado de 7mo o Pase Definitivo');
  }
  return missing;
}

function normalizeAlumnoPayload(body, existing = null) {
  const anio = Number(body.anio_lectivo) || existing?.anio_lectivo || new Date().getFullYear();
  const rawLegajo = typeof body.numero_legajo === 'string' ? body.numero_legajo.trim() : '';
  const numero_legajo = rawLegajo || existing?.numero_legajo || generateNextLegajo(anio);

  const doc_fotocopia_dni = normalizeBooleanFlag(body.doc_fotocopia_dni);
  const doc_certificado_7mo = normalizeBooleanFlag(body.doc_certificado_7mo);
  const doc_pase_provisorio = normalizeBooleanFlag(body.doc_pase_provisorio);
  const doc_pase_definitivo = normalizeBooleanFlag(body.doc_pase_definitivo);
  const doc_otro = normalizeBooleanFlag(body.doc_otro);

  const faltanteText = (body.documentacion_faltante ?? '').trim();
  let estado = body.estado_inscripcion || '';
  if (!['DEFINITIVA', 'CONDICIONAL', 'BAJA'].includes(estado)) {
    const autoMissing = buildMissingDocsSummary({
      doc_fotocopia_dni,
      doc_certificado_7mo,
      doc_pase_definitivo,
    });
    estado = faltanteText || autoMissing.length > 0 ? 'CONDICIONAL' : 'DEFINITIVA';
  }

  const modulos = Array.isArray(body.modulos_aprobados) && body.modulos_aprobados.length > 0
    ? body.modulos_aprobados
    : DEFAULT_MODULOS;
  const herramientas = Array.isArray(body.herramientas_tecnologicas)
    ? body.herramientas_tecnologicas
    : [];

  return {
    anio_lectivo: anio,
    fecha_inscripcion: (body.fecha_inscripcion || existing?.fecha_inscripcion || new Date().toISOString().slice(0, 10)).trim(),
    numero_legajo,
    tipo_inscripcion: ['INGRESANTE', 'REINSCRIPCION'].includes(body.tipo_inscripcion)
      ? body.tipo_inscripcion
      : 'INGRESANTE',
    curso: (body.curso ?? '').trim(),
    division: (body.division ?? '').trim().toUpperCase(),
    colegio_origen: (body.colegio_origen ?? '').trim(),
    pago_cooperadora: ['SI', 'NO', 'PENDIENTE'].includes(body.pago_cooperadora) ? body.pago_cooperadora : 'NO',
    pago_seguro: ['SI', 'NO', 'PENDIENTE'].includes(body.pago_seguro) ? body.pago_seguro : 'NO',
    apellidos_nombres: (body.apellidos_nombres ?? '').trim(),
    dni: (body.dni ?? '').replace(/\./g, '').trim(),
    cuil: (body.cuil ?? '').trim(),
    fecha_nacimiento: (body.fecha_nacimiento ?? '').trim(),
    edad: body.edad !== '' && body.edad !== null && body.edad !== undefined ? Number(body.edad) : null,
    lugar_nacimiento: (body.lugar_nacimiento ?? '').trim(),
    domicilio: (body.domicilio ?? '').trim(),
    telefono_movil: (body.telefono_movil ?? '').trim(),
    telefono_fijo: (body.telefono_fijo ?? '').trim(),
    correo_electronico: (body.correo_electronico ?? '').trim(),
    repitente: body.repitente === 'SI' ? 'SI' : 'NO',
    modulos_aprobados: JSON.stringify(modulos),
    herramientas_tecnologicas: JSON.stringify(herramientas),
    herramienta_otros: (body.herramienta_otros ?? '').trim(),
    acceso_internet: body.acceso_internet === 'SI' ? 'SI' : 'NO',
    ocupacion: (body.ocupacion ?? '').trim(),
    telefono_urgencia: (body.telefono_urgencia ?? '').trim(),
    telefono_familiar: (body.telefono_familiar ?? '').trim(),
    beneficiario_planes: (body.beneficiario_planes ?? '').trim(),
    ocupa_saeta: body.ocupa_saeta === 'SI' ? 'SI' : 'NO',
    doc_fotocopia_dni,
    doc_certificado_7mo,
    doc_pase_provisorio,
    doc_pase_definitivo,
    doc_otro,
    doc_otro_detalle: (body.doc_otro_detalle ?? '').trim(),
    documentacion_faltante: faltanteText,
    estado_inscripcion: estado,
    observaciones: (body.observaciones ?? '').trim(),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, institution: 'BSPA Nº 7169 - Barrio Libertad' });
});

app.get('/api/next-legajo', (req, res) => {
  const anio = Number(req.query.anio) || new Date().getFullYear();
  res.json({ numero_legajo: generateNextLegajo(anio), anio });
});

app.get('/api/stats', (req, res) => {
  const anio = req.query.anio ? Number(req.query.anio) : null;
  const where = anio ? 'WHERE anio_lectivo = ?' : '';
  const params = anio ? [anio] : [];

  const totals = db
    .prepare(`
      SELECT
        COUNT(*) AS total_alumnos,
        SUM(CASE WHEN tipo_inscripcion = 'INGRESANTE' THEN 1 ELSE 0 END) AS ingresantes,
        SUM(CASE WHEN tipo_inscripcion = 'REINSCRIPCION' THEN 1 ELSE 0 END) AS reinscriptos,
        SUM(CASE WHEN estado_inscripcion = 'DEFINITIVA' THEN 1 ELSE 0 END) AS definitivas,
        SUM(CASE WHEN estado_inscripcion = 'CONDICIONAL' THEN 1 ELSE 0 END) AS condicionales,
        SUM(CASE WHEN pago_cooperadora = 'SI' THEN 1 ELSE 0 END) AS cooperadora_paga,
        SUM(CASE WHEN pago_seguro = 'SI' THEN 1 ELSE 0 END) AS seguro_pago,
        SUM(CASE WHEN doc_fotocopia_dni = 0 OR TRIM(documentacion_faltante) != '' THEN 1 ELSE 0 END) AS con_doc_faltante
      FROM alumnos
      ${where}
    `)
    .get(...params);

  const porCurso = db
    .prepare(`
      SELECT COALESCE(NULLIF(curso, ''), 'Sin asignar') AS curso, COUNT(*) AS cantidad
      FROM alumnos
      ${where}
      GROUP BY curso
      ORDER BY curso ASC
    `)
    .all(...params);

  const docsCount = db.prepare('SELECT COUNT(*) AS total_documentos FROM documentos').get();

  const recientes = db
    .prepare(`
      SELECT a.*, (SELECT COUNT(*) FROM documentos d WHERE d.alumno_id = a.id) AS documentos_count
      FROM alumnos a
      ${where}
      ORDER BY a.id DESC
      LIMIT 6
    `)
    .all(...params)
    .map(hydrateAlumno);

  const alertasFaltantes = db
    .prepare(`
      SELECT id, numero_legajo, apellidos_nombres, dni, curso, division, documentacion_faltante, doc_fotocopia_dni, doc_certificado_7mo, doc_pase_provisorio, doc_pase_definitivo, estado_inscripcion
      FROM alumnos
      WHERE (estado_inscripcion = 'CONDICIONAL' OR doc_fotocopia_dni = 0 OR TRIM(documentacion_faltante) != '')
      ${anio ? 'AND anio_lectivo = ?' : ''}
      ORDER BY updated_at DESC
      LIMIT 8
    `)
    .all(...params)
    .map((r) => ({
      ...r,
      doc_fotocopia_dni: Boolean(r.doc_fotocopia_dni),
      doc_certificado_7mo: Boolean(r.doc_certificado_7mo),
      doc_pase_provisorio: Boolean(r.doc_pase_provisorio),
      doc_pase_definitivo: Boolean(r.doc_pase_definitivo),
    }));

  res.json({
    totals: {
      total_alumnos: totals.total_alumnos || 0,
      ingresantes: totals.ingresantes || 0,
      reinscriptos: totals.reinscriptos || 0,
      definitivas: totals.definitivas || 0,
      condicionales: totals.condicionales || 0,
      cooperadora_paga: totals.cooperadora_paga || 0,
      seguro_pago: totals.seguro_pago || 0,
      con_doc_faltante: totals.con_doc_faltante || 0,
      total_documentos: docsCount.total_documentos || 0,
    },
    por_curso: porCurso,
    recientes,
    alertas_faltantes: alertasFaltantes,
  });
});

function buildAlumnoFilters(query) {
  const conditions = [];
  const params = [];

  if (query.q && query.q.trim()) {
    const term = `%${query.q.trim()}%`;
    const cleanDniTerm = `%${query.q.replace(/\./g, '').trim()}%`;
    conditions.push(`(
      a.apellidos_nombres LIKE ?
      OR a.dni LIKE ?
      OR a.numero_legajo LIKE ?
      OR a.colegio_origen LIKE ?
      OR a.domicilio LIKE ?
      OR a.telefono_movil LIKE ?
      OR a.documentacion_faltante LIKE ?
    )`);
    params.push(term, cleanDniTerm, term, term, term, term, term);
  }
  if (query.anio_lectivo) {
    conditions.push('a.anio_lectivo = ?');
    params.push(Number(query.anio_lectivo));
  }
  if (query.curso) {
    conditions.push('a.curso = ?');
    params.push(query.curso);
  }
  if (query.division) {
    conditions.push('a.division = ?');
    params.push(query.division.toUpperCase());
  }
  if (query.tipo_inscripcion) {
    conditions.push('a.tipo_inscripcion = ?');
    params.push(query.tipo_inscripcion);
  }
  if (query.estado_inscripcion) {
    conditions.push('a.estado_inscripcion = ?');
    params.push(query.estado_inscripcion);
  }
  if (query.faltante === '1') {
    conditions.push("(a.doc_fotocopia_dni = 0 OR TRIM(a.documentacion_faltante) != '' OR a.estado_inscripcion = 'CONDICIONAL')");
  }
  if (query.cooperadora) {
    conditions.push('a.pago_cooperadora = ?');
    params.push(query.cooperadora);
  }
  if (query.seguro) {
    conditions.push('a.pago_seguro = ?');
    params.push(query.seguro);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

app.get('/api/alumnos', (req, res) => {
  const { whereClause, params } = buildAlumnoFilters(req.query);
  const rows = db
    .prepare(`
      SELECT a.*, (SELECT COUNT(*) FROM documentos d WHERE d.alumno_id = a.id) AS documentos_count
      FROM alumnos a
      ${whereClause}
      ORDER BY a.anio_lectivo DESC, a.id DESC
    `)
    .all(...params);

  res.json(rows.map(hydrateAlumno));
});

app.get('/api/export/csv', (req, res) => {
  const { whereClause, params } = buildAlumnoFilters(req.query);
  const rows = db
    .prepare(`SELECT a.* FROM alumnos a ${whereClause} ORDER BY a.numero_legajo ASC`)
    .all(...params);

  const headers = [
    'N° Legajo',
    'Año Lectivo',
    'Fecha Inscripción',
    'Tipo',
    'Curso',
    'División',
    'Apellidos y Nombres',
    'D.N.I.',
    'CUIL',
    'Fecha Nacimiento',
    'Edad',
    'Lugar Nacimiento',
    'Domicilio',
    'Teléfono Móvil',
    'Teléfono Fijo',
    'Correo Electrónico',
    'Colegio de Origen',
    'Repitente',
    'Pago Cooperadora',
    'Pago Seguro',
    'Acceso Internet',
    'Ocupación',
    'Tel. Urgencia',
    'Tel. Familiar',
    'Planes Sociales',
    'Ocupa SAETA',
    'Fotocopia DNI',
    'Certificado 7mo',
    'Pase Provisorio',
    'Pase Definitivo',
    'Otro Doc',
    'Documentación Faltante',
    'Estado Inscripción',
  ];

  const escapeCsv = (val) => {
    const s = String(val ?? '').replace(/\r?\n/g, ' ');
    if (s.includes(';') || s.includes('"')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [
    headers.map(escapeCsv).join(';'),
    ...rows.map((r) =>
      [
        r.numero_legajo,
        r.anio_lectivo,
        r.fecha_inscripcion,
        r.tipo_inscripcion,
        r.curso,
        r.division,
        r.apellidos_nombres,
        r.dni,
        r.cuil,
        r.fecha_nacimiento,
        r.edad,
        r.lugar_nacimiento,
        r.domicilio,
        r.telefono_movil,
        r.telefono_fijo,
        r.correo_electronico,
        r.colegio_origen,
        r.repitente,
        r.pago_cooperadora,
        r.pago_seguro,
        r.acceso_internet,
        r.ocupacion,
        r.telefono_urgencia,
        r.telefono_familiar,
        r.beneficiario_planes,
        r.ocupa_saeta,
        r.doc_fotocopia_dni ? 'SI' : 'NO',
        r.doc_certificado_7mo ? 'SI' : 'NO',
        r.doc_pase_provisorio ? 'SI' : 'NO',
        r.doc_pase_definitivo ? 'SI' : 'NO',
        r.doc_otro ? `SI (${r.doc_otro_detalle || ''})` : 'NO',
        r.documentacion_faltante,
        r.estado_inscripcion,
      ]
        .map(escapeCsv)
        .join(';')
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="legajos_bspa_7169.csv"');
  res.send(`\uFEFF${lines.join('\r\n')}`);
});

app.get('/api/alumnos/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM alumnos WHERE id = ?').get(id);
  if (!row) {
    return res.status(404).json({ error: 'Legajo no encontrado.' });
  }
  const documentos = db
    .prepare('SELECT * FROM documentos WHERE alumno_id = ? ORDER BY id DESC')
    .all(id);

  res.json({ ...hydrateAlumno(row), documentos });
});

app.post('/api/alumnos', (req, res) => {
  try {
    const data = normalizeAlumnoPayload(req.body);
    if (!data.apellidos_nombres) {
      return res.status(400).json({ error: 'El campo Apellidos y Nombres según D.N.I. es obligatorio.' });
    }
    if (!data.dni) {
      return res.status(400).json({ error: 'El D.N.I. del estudiante es obligatorio.' });
    }

    const existingLegajo = db
      .prepare('SELECT id FROM alumnos WHERE numero_legajo = ?')
      .get(data.numero_legajo);
    if (existingLegajo) {
      return res.status(409).json({
        error: `Ya existe un estudiante con el número de legajo ${data.numero_legajo}.`,
      });
    }

    const stmt = db.prepare(`
      INSERT INTO alumnos (
        anio_lectivo, fecha_inscripcion, numero_legajo, tipo_inscripcion, curso, division,
        colegio_origen, pago_cooperadora, pago_seguro, apellidos_nombres, dni, cuil,
        fecha_nacimiento, edad, lugar_nacimiento, domicilio, telefono_movil, telefono_fijo,
        correo_electronico, repitente, modulos_aprobados, herramientas_tecnologicas,
        herramienta_otros, acceso_internet, ocupacion, telefono_urgencia, telefono_familiar,
        beneficiario_planes, ocupa_saeta, doc_fotocopia_dni, doc_certificado_7mo,
        doc_pase_provisorio, doc_pase_definitivo, doc_otro, doc_otro_detalle,
        documentacion_faltante, estado_inscripcion, observaciones
      ) VALUES (
        @anio_lectivo, @fecha_inscripcion, @numero_legajo, @tipo_inscripcion, @curso, @division,
        @colegio_origen, @pago_cooperadora, @pago_seguro, @apellidos_nombres, @dni, @cuil,
        @fecha_nacimiento, @edad, @lugar_nacimiento, @domicilio, @telefono_movil, @telefono_fijo,
        @correo_electronico, @repitente, @modulos_aprobados, @herramientas_tecnologicas,
        @herramienta_otros, @acceso_internet, @ocupacion, @telefono_urgencia, @telefono_familiar,
        @beneficiario_planes, @ocupa_saeta, @doc_fotocopia_dni, @doc_certificado_7mo,
        @doc_pase_provisorio, @doc_pase_definitivo, @doc_otro, @doc_otro_detalle,
        @documentacion_faltante, @estado_inscripcion, @observaciones
      )
    `);

    const info = stmt.run(data);
    const created = db.prepare('SELECT * FROM alumnos WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ...hydrateAlumno(created), documentos: [] });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Error al registrar la inscripción.' });
  }
});

app.put('/api/alumnos/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM alumnos WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Legajo no encontrado.' });
    }

    const data = normalizeAlumnoPayload(req.body, existing);
    if (!data.apellidos_nombres || !data.dni) {
      return res.status(400).json({ error: 'Apellidos y Nombres y D.N.I. son obligatorios.' });
    }

    const dupLegajo = db
      .prepare('SELECT id FROM alumnos WHERE numero_legajo = ? AND id != ?')
      .get(data.numero_legajo, id);
    if (dupLegajo) {
      return res.status(409).json({
        error: `El número de legajo ${data.numero_legajo} ya pertenece a otro estudiante.`,
      });
    }

    db.prepare(`
      UPDATE alumnos SET
        anio_lectivo = @anio_lectivo,
        fecha_inscripcion = @fecha_inscripcion,
        numero_legajo = @numero_legajo,
        tipo_inscripcion = @tipo_inscripcion,
        curso = @curso,
        division = @division,
        colegio_origen = @colegio_origen,
        pago_cooperadora = @pago_cooperadora,
        pago_seguro = @pago_seguro,
        apellidos_nombres = @apellidos_nombres,
        dni = @dni,
        cuil = @cuil,
        fecha_nacimiento = @fecha_nacimiento,
        edad = @edad,
        lugar_nacimiento = @lugar_nacimiento,
        domicilio = @domicilio,
        telefono_movil = @telefono_movil,
        telefono_fijo = @telefono_fijo,
        correo_electronico = @correo_electronico,
        repitente = @repitente,
        modulos_aprobados = @modulos_aprobados,
        herramientas_tecnologicas = @herramientas_tecnologicas,
        herramienta_otros = @herramienta_otros,
        acceso_internet = @acceso_internet,
        ocupacion = @ocupacion,
        telefono_urgencia = @telefono_urgencia,
        telefono_familiar = @telefono_familiar,
        beneficiario_planes = @beneficiario_planes,
        ocupa_saeta = @ocupa_saeta,
        doc_fotocopia_dni = @doc_fotocopia_dni,
        doc_certificado_7mo = @doc_certificado_7mo,
        doc_pase_provisorio = @doc_pase_provisorio,
        doc_pase_definitivo = @doc_pase_definitivo,
        doc_otro = @doc_otro,
        doc_otro_detalle = @doc_otro_detalle,
        documentacion_faltante = @documentacion_faltante,
        estado_inscripcion = @estado_inscripcion,
        observaciones = @observaciones,
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `).run({ ...data, id });

    const updated = db.prepare('SELECT * FROM alumnos WHERE id = ?').get(id);
    const documentos = db
      .prepare('SELECT * FROM documentos WHERE alumno_id = ? ORDER BY id DESC')
      .all(id);
    res.json({ ...hydrateAlumno(updated), documentos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Error al actualizar el legajo.' });
  }
});

app.delete('/api/alumnos/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM alumnos WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Legajo no encontrado.' });
  }

  const studentUploadDir = path.join(UPLOADS_DIR, String(id));
  if (fs.existsSync(studentUploadDir)) {
    fs.rmSync(studentUploadDir, { recursive: true, force: true });
  }

  db.prepare('DELETE FROM alumnos WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.post('/api/alumnos/:id/documentos', (req, res) => {
  const id = Number(req.params.id);
  const student = db.prepare('SELECT id FROM alumnos WHERE id = ?').get(id);
  if (!student) {
    return res.status(404).json({ error: 'Legajo no encontrado.' });
  }

  upload.array('archivos', 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Error al subir archivo.' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No se recibió ningún archivo.' });
    }

    const tipoDoc = ['DNI', 'CERTIFICADO_7MO', 'PASE_PROVISORIO', 'PASE_DEFINITIVO', 'OTRO'].includes(
      req.body.tipo_documento
    )
      ? req.body.tipo_documento
      : 'OTRO';
    const notas = (req.body.notas ?? '').trim();

    const insertStmt = db.prepare(`
      INSERT INTO documentos (alumno_id, tipo_documento, nombre_original, nombre_archivo, mime_type, tamano_bytes, notas)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const inserted = [];
    for (const file of req.files) {
      const origName = Buffer.from(file.originalname, 'latin1').toString('utf8');
      const info = insertStmt.run(
        id,
        tipoDoc,
        origName,
        file.filename,
        file.mimetype,
        file.size,
        notas
      );
      inserted.push(db.prepare('SELECT * FROM documentos WHERE id = ?').get(info.lastInsertRowid));
    }

    const flagColumnMap = {
      DNI: 'doc_fotocopia_dni',
      CERTIFICADO_7MO: 'doc_certificado_7mo',
      PASE_PROVISORIO: 'doc_pase_provisorio',
      PASE_DEFINITIVO: 'doc_pase_definitivo',
      OTRO: 'doc_otro',
    };
    const flagCol = flagColumnMap[tipoDoc];
    if (flagCol) {
      db.prepare(`UPDATE alumnos SET ${flagCol} = 1, updated_at = datetime('now','localtime') WHERE id = ?`).run(id);
    }

    res.status(201).json({ documentos: inserted });
  });
});

app.get('/api/documentos/:docId/file', (req, res) => {
  const docId = Number(req.params.docId);
  const doc = db.prepare('SELECT * FROM documentos WHERE id = ?').get(docId);
  if (!doc) {
    return res.status(404).json({ error: 'Documento no encontrado.' });
  }

  const filePath = path.resolve(UPLOADS_DIR, String(doc.alumno_id), doc.nombre_archivo);
  if (!filePath.startsWith(UPLOADS_DIR) || !fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Archivo físico no encontrado.' });
  }

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  res.setHeader('Content-Type', doc.mime_type);
  res.setHeader(
    'Content-Disposition',
    `${disposition}; filename*=UTF-8''${encodeURIComponent(doc.nombre_original)}`
  );
  fs.createReadStream(filePath).pipe(res);
});

app.delete('/api/documentos/:docId', (req, res) => {
  const docId = Number(req.params.docId);
  const doc = db.prepare('SELECT * FROM documentos WHERE id = ?').get(docId);
  if (!doc) {
    return res.status(404).json({ error: 'Documento no encontrado.' });
  }

  const filePath = path.resolve(UPLOADS_DIR, String(doc.alumno_id), doc.nombre_archivo);
  if (filePath.startsWith(UPLOADS_DIR) && fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  db.prepare('DELETE FROM documentos WHERE id = ?').run(docId);
  res.json({ ok: true });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`BSPA Nº 7169 - Sistema de Legajos escuchando en http://localhost:${PORT}`);
});
