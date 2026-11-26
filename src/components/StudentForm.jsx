import { useEffect, useState } from 'react';
import {
  Save,
  ArrowLeft,
  Sparkles,
  Upload,
  Trash2,
  FileText,
  AlertCircle,
} from 'lucide-react';
import {
  CURSOS,
  DIVISIONES,
  DOCUMENT_TYPES,
  HERRAMIENTAS_TECNOLOGICAS,
  DECLARACION_JURADA_TEXT,
  calculateAgeFromBirthdate,
  createEmptyAlumnoForm,
  getDocumentTypeLabel,
} from '../constants';
import { api } from '../api';

export default function StudentForm({
  initialStudent,
  onSaved,
  onCancel,
}) {
  const isEditing = Boolean(initialStudent?.id);
  const [form, setForm] = useState(() =>
    initialStudent ? { ...createEmptyAlumnoForm(), ...initialStudent } : createEmptyAlumnoForm()
  );
  const [queuedFiles, setQueuedFiles] = useState([]);
  const [uploadDocType, setUploadDocType] = useState('DNI');
  const [uploadNote, setUploadNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing) return;
    let active = true;
    api
      .getNextLegajo(form.anio_lectivo)
      .then((res) => {
        if (active && !form.numero_legajo) {
          setForm((prev) => ({ ...prev, numero_legajo: res.numero_legajo }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isEditing]);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleBirthdateChange = (value) => {
    const computedAge = calculateAgeFromBirthdate(value);
    setForm((prev) => ({
      ...prev,
      fecha_nacimiento: value,
      edad: computedAge !== '' ? computedAge : prev.edad,
    }));
  };

  const handleGenerateLegajo = async () => {
    try {
      const res = await api.getNextLegajo(form.anio_lectivo);
      setField('numero_legajo', res.numero_legajo);
    } catch {
      // ignore
    }
  };

  const toggleHerramienta = (id) => {
    setForm((prev) => {
      const current = prev.herramientas_tecnologicas || [];
      const exists = current.includes(id);
      return {
        ...prev,
        herramientas_tecnologicas: exists
          ? current.filter((x) => x !== id)
          : [...current, id],
      };
    });
  };

  const updateModulo = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.modulos_aprobados];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, modulos_aprobados: next };
    });
  };

  const handleQueueFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setQueuedFiles((prev) => [
      ...prev,
      ...files.map((file) => ({
        id: `${Date.now()}-${Math.random()}`,
        file,
        tipo_documento: uploadDocType,
        notas: uploadNote,
      })),
    ]);

    // Auto-tick corresponding documentation checkbox on form
    const docFlagMap = {
      DNI: 'doc_fotocopia_dni',
      CERTIFICADO_7MO: 'doc_certificado_7mo',
      PASE_PROVISORIO: 'doc_pase_provisorio',
      PASE_DEFINITIVO: 'doc_pase_definitivo',
      OTRO: 'doc_otro',
    };
    const flagKey = docFlagMap[uploadDocType];
    if (flagKey) {
      setField(flagKey, true);
    }
    e.target.value = '';
  };

  const removeQueuedFile = (id) => {
    setQueuedFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const computeSuggestedMissing = () => {
    const missing = [];
    if (!form.doc_fotocopia_dni) missing.push('Fotocopia D.N.I.');
    if (!form.doc_certificado_7mo && !form.doc_pase_definitivo) {
      missing.push('Certificado de 7mo o Pase Definitivo');
    }
    setForm((prev) => ({
      ...prev,
      documentacion_faltante: missing.join(', '),
      estado_inscripcion: missing.length > 0 ? 'CONDICIONAL' : 'DEFINITIVA',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.apellidos_nombres.trim()) {
      setError('Debe ingresar Apellidos y Nombres según D.N.I.');
      return;
    }
    if (!form.dni.trim()) {
      setError('Debe ingresar el D.N.I. del estudiante.');
      return;
    }

    setSaving(true);
    try {
      const savedStudent = isEditing
        ? await api.updateAlumno(initialStudent.id, form)
        : await api.createAlumno(form);

      // Upload queued files grouped by type & note
      for (const item of queuedFiles) {
        await api.uploadDocumentos(
          savedStudent.id,
          [item.file],
          item.tipo_documento,
          item.notas
        );
      }

      const fresh = await api.getAlumno(savedStudent.id);
      onSaved(fresh);
    } catch (err) {
      setError(err.message || 'Ocurrió un error al guardar la ficha.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0a1e33]">
              {isEditing
                ? `Editar Ficha — Legajo ${form.numero_legajo}`
                : 'Nueva Ficha de Inscripción — BSPA Nº 7169'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Formulario digitalizado equivalente a la Ficha de Inscripción oficial.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#ffb703] hover:bg-[#cf9400] disabled:opacity-60 text-[#141515] font-bold text-sm shadow-xs transition-colors cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Guardar y Generar Legajo'}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Datos de Legajo, Curso y Pagos */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0a1e33] text-white px-5 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            1. Legajo, Curso y Pagos
          </h2>
          <span className="text-xs text-[#ffeab6]">Encabezado de Ficha</span>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ciclo Lectivo
            </label>
            <input
              type="number"
              value={form.anio_lectivo}
              onChange={(e) => setField('anio_lectivo', Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha de Inscripción
            </label>
            <input
              type="date"
              value={form.fecha_inscripcion}
              onChange={(e) => setField('fecha_inscripcion', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Número de Legajo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.numero_legajo}
                onChange={(e) => setField('numero_legajo', e.target.value)}
                placeholder="Ej. 2026-0001 (o automático)"
                className="flex-1 px-3 py-2 text-sm font-mono font-bold border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
              <button
                type="button"
                onClick={handleGenerateLegajo}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-[#0a1e33] text-xs font-bold cursor-pointer"
                title="Sugerir próximo número automático"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#cf9400]" />
                Generar N°
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tipo de Inscripción
            </label>
            <select
              value={form.tipo_inscripcion}
              onChange={(e) => setField('tipo_inscripcion', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="INGRESANTE">Ingresante</option>
              <option value="REINSCRIPCION">Reinscripción</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Curso</label>
            <select
              value={form.curso}
              onChange={(e) => setField('curso', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Seleccionar...</option>
              {CURSOS.map((c) => (
                <option key={c} value={c}>
                  {c} Año
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">División</label>
            <select
              value={form.division}
              onChange={(e) => setField('division', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Seleccionar...</option>
              {DIVISIONES.map((d) => (
                <option key={d} value={d}>
                  División {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Repitente
            </label>
            <select
              value={form.repitente}
              onChange={(e) => setField('repitente', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="NO">No</option>
              <option value="SI">Sí</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Colegio de Origen (indique nombre y número)
            </label>
            <input
              type="text"
              value={form.colegio_origen}
              onChange={(e) => setField('colegio_origen', e.target.value)}
              placeholder="Ej. Escuela Nº 4.774 Juan José Valle / BSPA Nº ..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pago Cooperadora
            </label>
            <select
              value={form.pago_cooperadora}
              onChange={(e) => setField('pago_cooperadora', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="SI">Sí</option>
              <option value="NO">No</option>
              <option value="PENDIENTE">Pendiente</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Pago Seguro
            </label>
            <select
              value={form.pago_seguro}
              onChange={(e) => setField('pago_seguro', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="SI">Sí</option>
              <option value="NO">No</option>
              <option value="PENDIENTE">Pendiente</option>
            </select>
          </div>
        </div>
      </section>

      {/* 2. Datos del Estudiante */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0a1e33] text-white px-5 py-3">
          <h2 className="text-sm font-bold uppercase tracking-wider">2. Datos del Estudiante</h2>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Apellidos y Nombres según D.N.I. <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={form.apellidos_nombres}
              onChange={(e) => setField('apellidos_nombres', e.target.value)}
              placeholder="Ej. PÉREZ, Juan Carlos"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              D.N.I. <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={form.dni}
              onChange={(e) => setField('dni', e.target.value)}
              placeholder="Ej. 38456123"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">CUIL</label>
            <input
              type="text"
              value={form.cuil}
              onChange={(e) => setField('cuil', e.target.value)}
              placeholder="Ej. 20-38456123-4"
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Fecha de Nacimiento
            </label>
            <input
              type="date"
              value={form.fecha_nacimiento}
              onChange={(e) => handleBirthdateChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Edad</label>
            <input
              type="number"
              value={form.edad ?? ''}
              onChange={(e) => setField('edad', e.target.value)}
              placeholder="Auto"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lugar de Nacimiento (Según D.N.I.)
            </label>
            <input
              type="text"
              value={form.lugar_nacimiento}
              onChange={(e) => setField('lugar_nacimiento', e.target.value)}
              placeholder="Ej. Salta Capital, Salta"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Domicilio</label>
            <input
              type="text"
              value={form.domicilio}
              onChange={(e) => setField('domicilio', e.target.value)}
              placeholder="Calle, N°, Manzana, Lote, Barrio"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teléfono Móvil
            </label>
            <input
              type="text"
              value={form.telefono_movil}
              onChange={(e) => setField('telefono_movil', e.target.value)}
              placeholder="Ej. 387-154123456"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teléfono Fijo
            </label>
            <input
              type="text"
              value={form.telefono_fijo}
              onChange={(e) => setField('telefono_fijo', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={form.correo_electronico}
              onChange={(e) => setField('correo_electronico', e.target.value)}
              placeholder="correo@ejemplo.com"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>
        </div>
      </section>

      {/* 3. Módulos Aprobados */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0a1e33] text-white px-5 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            3. Módulos Aprobados (indique el año y cuatrimestre que lo cursó)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600 uppercase">
                <th className="py-2.5 px-4">Módulo</th>
                <th className="py-2.5 px-3 text-center w-24">Aprobado</th>
                <th className="py-2.5 px-3 w-24">Año</th>
                <th className="py-2.5 px-3 w-28">1er Cuat.</th>
                <th className="py-2.5 px-3 w-28">2do Cuat.</th>
                <th className="py-2.5 px-3 w-28">Curso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {form.modulos_aprobados.map((m, idx) => (
                <tr key={m.codigo} className="hover:bg-slate-50/70">
                  <td className="py-2 px-4 font-medium text-slate-800">{m.nombre}</td>
                  <td className="py-2 px-3 text-center">
                    <input
                      type="checkbox"
                      checked={Boolean(m.aprobado)}
                      onChange={(e) => updateModulo(idx, 'aprobado', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#ffb703] focus:ring-[#ffb703]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={m.anio}
                      onChange={(e) => updateModulo(idx, 'anio', e.target.value)}
                      placeholder="2025"
                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:border-[#ffb703]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={m.primer_cuat}
                      onChange={(e) => updateModulo(idx, 'primer_cuat', e.target.value)}
                      placeholder="Nota / Ok"
                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:border-[#ffb703]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={m.segundo_cuat}
                      onChange={(e) => updateModulo(idx, 'segundo_cuat', e.target.value)}
                      placeholder="Nota / Ok"
                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:border-[#ffb703]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="text"
                      value={m.curso}
                      onChange={(e) => updateModulo(idx, 'curso', e.target.value)}
                      placeholder="Ej. 1º A"
                      className="w-full px-2 py-1 text-xs border border-slate-300 rounded focus:outline-none focus:border-[#ffb703]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Conectividad, Ocupación y Contactos de Urgencia */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0a1e33] text-white px-5 py-3">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            4. Conectividad, Situación Personal y Contactos
          </h2>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-[#0a1e33] uppercase">
              Herramienta Tecnológica Más Usada
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {HERRAMIENTAS_TECNOLOGICAS.map((h) => (
                <label
                  key={h.id}
                  className="flex items-center gap-2 p-2.5 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm"
                >
                  <input
                    type="checkbox"
                    checked={(form.herramientas_tecnologicas || []).includes(h.id)}
                    onChange={() => toggleHerramienta(h.id)}
                    className="rounded border-slate-300 text-[#ffb703] focus:ring-[#ffb703]"
                  />
                  <span>{h.label}</span>
                </label>
              ))}
            </div>
            {(form.herramientas_tecnologicas || []).includes('OTROS') && (
              <input
                type="text"
                value={form.herramienta_otros}
                onChange={(e) => setField('herramienta_otros', e.target.value)}
                placeholder="Especificar otra herramienta..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ¿Acceso de Internet en Domicilio?
              </label>
              <select
                value={form.acceso_internet}
                onChange={(e) => setField('acceso_internet', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
              >
                <option value="SI">Sí</option>
                <option value="NO">No</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ocupa SAETA</label>
              <select
                value={form.ocupa_saeta}
                onChange={(e) => setField('ocupa_saeta', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
              >
                <option value="SI">Sí</option>
                <option value="NO">No</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ocupación</label>
              <input
                type="text"
                value={form.ocupacion}
                onChange={(e) => setField('ocupacion', e.target.value)}
                placeholder="Ej. Empleado comercio, Construcción, Ama de casa..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Beneficiario de Planes Sociales ¿Cuál?
              </label>
              <input
                type="text"
                value={form.beneficiario_planes}
                onChange={(e) => setField('beneficiario_planes', e.target.value)}
                placeholder="Ej. AUH, Progresar, Ninguno..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teléfono de Contacto en Caso de Urgencia
            </label>
            <input
              type="text"
              value={form.telefono_urgencia}
              onChange={(e) => setField('telefono_urgencia', e.target.value)}
              placeholder="Nombre / Teléfono de urgencia"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teléfono de Contacto de un Familiar o Allegado
            </label>
            <input
              type="text"
              value={form.telefono_familiar}
              onChange={(e) => setField('telefono_familiar', e.target.value)}
              placeholder="Nombre / Teléfono de familiar"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>
        </div>
      </section>

      {/* 5. Documentación Presentada, Faltante y Carga Digital */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#0a1e33] text-white px-5 py-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            5. Documentación que Presenta y Archivo Digital (D.N.I., Pases, Certificados)
          </h2>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="flex items-center gap-2.5 p-3 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(form.doc_fotocopia_dni)}
                onChange={(e) => setField('doc_fotocopia_dni', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#ffb703]"
              />
              Fotocopia D.N.I.
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(form.doc_certificado_7mo)}
                onChange={(e) => setField('doc_certificado_7mo', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#ffb703]"
              />
              Certificado de 7mo.
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(form.doc_pase_provisorio)}
                onChange={(e) => setField('doc_pase_provisorio', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#ffb703]"
              />
              Pase Provisorio
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(form.doc_pase_definitivo)}
                onChange={(e) => setField('doc_pase_definitivo', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#ffb703]"
              />
              Pase Definitivo
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm font-medium">
              <input
                type="checkbox"
                checked={Boolean(form.doc_otro)}
                onChange={(e) => setField('doc_otro', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-[#ffb703]"
              />
              Otro
            </label>

            {form.doc_otro && (
              <input
                type="text"
                value={form.doc_otro_detalle}
                onChange={(e) => setField('doc_otro_detalle', e.target.value)}
                placeholder="Detalle de otro documento..."
                className="px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
            )}
          </div>

          {/* Upload Digital Files right in the form */}
          <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-slate-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#0a1e33]">
                  Adjuntar Archivos al Legajo (Fotos / Escaneos / PDF)
                </h3>
                <p className="text-xs text-slate-500">
                  Guarde el D.N.I., pases o certificados escaneados directamente en el legajo del alumno.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
              >
                {DOCUMENT_TYPES.map((dt) => (
                  <option key={dt.value} value={dt.value}>
                    {dt.label}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={uploadNote}
                onChange={(e) => setUploadNote(e.target.value)}
                placeholder="Nota opcional (ej. Frente y Dorso)"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
              />

              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#0a1e33] hover:bg-[#1d2746] text-white text-sm font-semibold cursor-pointer shrink-0">
                <Upload className="w-4 h-4 text-[#ffb703]" />
                Seleccionar Archivo(s)
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
                  onChange={handleQueueFiles}
                  className="hidden"
                />
              </label>
            </div>

            {queuedFiles.length > 0 && (
              <div className="space-y-1.5 pt-2">
                {queuedFiles.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-white px-3 py-2 rounded border border-slate-200 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-[#cf9400] shrink-0" />
                      <span className="font-bold text-[#0a1e33]">
                        [{getDocumentTypeLabel(item.tipo_documento)}]
                      </span>
                      <span className="truncate text-slate-700">{item.file.name}</span>
                      {item.notas && <span className="text-slate-400">({item.notas})</span>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeQueuedFile(item.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Documentación Faltante
                </label>
                <button
                  type="button"
                  onClick={computeSuggestedMissing}
                  className="text-[11px] font-bold text-[#cf9400] hover:underline cursor-pointer"
                >
                  Detectar faltantes según casillas
                </button>
              </div>
              <input
                type="text"
                value={form.documentacion_faltante}
                onChange={(e) => setField('documentacion_faltante', e.target.value)}
                placeholder="Ej. Falta Pase Definitivo, Partida de Nacimiento..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Estado de Inscripción
              </label>
              <select
                value={form.estado_inscripcion}
                onChange={(e) => setField('estado_inscripcion', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white font-semibold focus:outline-none focus:border-[#ffb703]"
              >
                <option value="CONDICIONAL">CONDICIONAL (Falta Doc.)</option>
                <option value="DEFINITIVA">DEFINITIVA (Completa)</option>
                <option value="BAJA">BAJA</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observaciones Generales (Secretaría / Preceptoría)
            </label>
            <textarea
              rows={2}
              value={form.observaciones}
              onChange={(e) => setField('observaciones', e.target.value)}
              placeholder="Anotaciones internas sobre el legajo o trayectoria del estudiante..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>
        </div>
      </section>

      {/* Declaración Jurada */}
      <section className="bg-amber-50/70 rounded-lg border border-amber-200 p-4 text-xs text-slate-700 space-y-1.5">
        <div className="font-bold text-[#0a1e33] uppercase">Declaración Jurada (Texto Oficial)</div>
        <p className="leading-relaxed">{DECLARACION_JURADA_TEXT}</p>
      </section>

      {/* Footer Submit */}
      <div className="flex items-center justify-end gap-3 pb-10">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-[#ffb703] hover:bg-[#cf9400] disabled:opacity-60 text-[#141515] font-bold text-sm shadow-xs cursor-pointer"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Guardar y Generar Legajo'}
        </button>
      </div>
    </form>
  );
}
