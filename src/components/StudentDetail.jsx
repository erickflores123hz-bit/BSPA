import { useState } from 'react';
import {
  ArrowLeft,
  Pencil,
  Printer,
  Trash2,
  Upload,
  FileText,
  Download,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { DOCUMENT_TYPES, HERRAMIENTAS_TECNOLOGICAS, getDocumentTypeLabel } from '../constants';
import { api } from '../api';
import PrintableFicha from './PrintableFicha';

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StudentDetail({
  student,
  onBack,
  onEdit,
  onRefresh,
  onDeleted,
}) {
  const [uploadType, setUploadType] = useState('DNI');
  const [uploadNotes, setUploadNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState(false);

  if (!student) return null;

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError('');
    try {
      await api.uploadDocumentos(student.id, files, uploadType, uploadNotes);
      setUploadNotes('');
      await onRefresh(student.id);
    } catch (err) {
      setUploadError(err.message || 'No se pudo subir el documento.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      await api.deleteDocumento(docId);
      if (previewDoc?.id === docId) setPreviewDoc(null);
      await onRefresh(student.id);
    } catch (err) {
      setUploadError(err.message || 'No se pudo eliminar el documento.');
    }
  };

  const handleDeleteStudent = async () => {
    try {
      await api.deleteAlumno(student.id);
      onDeleted();
    } catch (err) {
      setUploadError(err.message || 'No se pudo eliminar el legajo.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const herramientas = student.herramientas_tecnologicas || [];
  const modulos = student.modulos_aprobados || [];
  const documentos = student.documentos || [];

  return (
    <>
      <div className="no-print max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono font-extrabold text-sm px-3 py-1 rounded bg-[#0a1e33] text-[#ffb703]">
                  LEGAJO {student.numero_legajo}
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0a1e33]">
                  {student.apellidos_nombres}
                </h1>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                    student.estado_inscripcion === 'DEFINITIVA'
                      ? 'bg-emerald-100 text-emerald-800'
                      : student.estado_inscripcion === 'BAJA'
                        ? 'bg-slate-200 text-slate-700'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {student.estado_inscripcion}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                D.N.I. {student.dni} · Ciclo {student.anio_lectivo} ·{' '}
                {student.curso || 'Sin curso'} {student.division ? `Div. "${student.division}"` : ''} ·{' '}
                {student.tipo_inscripcion === 'REINSCRIPCION' ? 'Reinscripción' : 'Ingresante'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[#0a1e33] text-sm font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir Ficha
            </button>

            <button
              type="button"
              onClick={() => onEdit(student.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] text-sm font-bold cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              Editar Legajo
            </button>

            {!confirmDeleteStudent ? (
              <button
                type="button"
                onClick={() => setConfirmDeleteStudent(true)}
                className="p-2 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                title="Eliminar legajo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-300 px-2.5 py-1 rounded-md text-xs">
                <span className="font-semibold text-rose-800">¿Eliminar?</span>
                <button
                  type="button"
                  onClick={handleDeleteStudent}
                  className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold cursor-pointer"
                >
                  Sí
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteStudent(false)}
                  className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
                >
                  No
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Conditional Alert Banner */}
        {(student.estado_inscripcion === 'CONDICIONAL' || student.documentacion_faltante) && (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#cf9400] shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-bold text-amber-900">
                Inscripción Condicional / Documentación Pendiente
              </div>
              <div className="text-amber-800 mt-0.5">
                {student.documentacion_faltante
                  ? `Faltante registrado: ${student.documentacion_faltante}`
                  : 'Verifique que el estudiante presente Fotocopia de D.N.I. y Certificado de 7mo / Pase Definitivo.'}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Digital Documents Repository */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-[#0a1e33] text-white px-5 py-3 flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Carpeta Digital de Documentos
                </h2>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#ffb703] text-[#141515]">
                  {documentos.length} archivo(s)
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Checkboxes Summary */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    ['Fotocopia D.N.I.', student.doc_fotocopia_dni],
                    ['Certificado 7mo', student.doc_certificado_7mo],
                    ['Pase Provisorio', student.doc_pase_provisorio],
                    ['Pase Definitivo', student.doc_pase_definitivo],
                  ].map(([label, ok]) => (
                    <div
                      key={label}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded border ${
                        ok
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                    >
                      {ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className="font-medium">{label}</span>
                    </div>
                  ))}
                </div>

                {/* Upload Form */}
                <div className="p-3.5 rounded-lg bg-slate-50 border border-dashed border-slate-300 space-y-2.5">
                  <div className="text-xs font-bold text-[#0a1e33]">
                    Subir nuevo documento (DNI, Pase, Certificado...)
                  </div>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
                  >
                    {DOCUMENT_TYPES.map((dt) => (
                      <option key={dt.value} value={dt.value}>
                        {dt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={uploadNotes}
                    onChange={(e) => setUploadNotes(e.target.value)}
                    placeholder="Nota (ej. DNI frente y dorso, Pase escuela N°...)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
                  />
                  <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] text-sm font-bold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4" />
                    {uploading ? 'Subiendo...' : 'Seleccionar y Guardar Archivo'}
                    <input
                      type="file"
                      multiple
                      disabled={uploading}
                      accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
                      onChange={handleUploadFiles}
                      className="hidden"
                    />
                  </label>
                  {uploadError && (
                    <div className="text-xs text-rose-700 font-medium">{uploadError}</div>
                  )}
                </div>

                {/* Files List */}
                {documentos.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-md overflow-hidden">
                    {documentos.map((doc) => {
                      const isImage = doc.mime_type.startsWith('image/');
                      const isPdf = doc.mime_type === 'application/pdf';
                      return (
                        <div
                          key={doc.id}
                          className="p-3 flex items-center justify-between gap-2 hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isImage ? (
                              <img
                                src={api.getDocumentoFileUrl(doc.id)}
                                alt={doc.nombre_original}
                                onClick={() => setPreviewDoc(doc)}
                                className="w-10 h-10 rounded object-cover border border-slate-200 shrink-0 cursor-pointer"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5 text-[#0a1e33]" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0a1e33]">
                                {getDocumentTypeLabel(doc.tipo_documento)}
                              </div>
                              <div className="text-xs text-slate-600 truncate">
                                {doc.nombre_original}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {formatBytes(doc.tamano_bytes)}
                                {doc.notas ? ` · ${doc.notas}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {(isImage || isPdf) && (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc(doc)}
                                title="Ver documento"
                                className="p-1.5 rounded hover:bg-slate-200 text-[#0a1e33] cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            )}
                            <a
                              href={api.getDocumentoFileUrl(doc.id, true)}
                              title="Descargar"
                              className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteDoc(doc.id)}
                              title="Eliminar archivo"
                              className="p-1.5 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-xs text-slate-500">
                    Aún no hay archivos digitalizados en este legajo.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Complete Student Ficha Information */}
          <div className="lg:col-span-7 space-y-6">
            {/* Datos Personales */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-[#0a1e33] text-white px-5 py-3">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Datos Personales y Escolares
                </h2>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Fecha de Inscripción</span>
                  <strong className="text-[#141515]">{student.fecha_inscripcion || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Colegio de Origen</span>
                  <strong className="text-[#141515]">{student.colegio_origen || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">CUIL</span>
                  <strong className="font-mono text-[#141515]">{student.cuil || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Fecha de Nacimiento / Edad</span>
                  <strong className="text-[#141515]">
                    {student.fecha_nacimiento || '—'}{' '}
                    {student.edad ? `(${student.edad} años)` : ''}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Lugar de Nacimiento</span>
                  <strong className="text-[#141515]">{student.lugar_nacimiento || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Domicilio</span>
                  <strong className="text-[#141515]">{student.domicilio || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Teléfonos (Móvil / Fijo)</span>
                  <strong className="text-[#141515]">
                    {student.telefono_movil || '—'}
                    {student.telefono_fijo ? ` / ${student.telefono_fijo}` : ''}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Correo Electrónico</span>
                  <strong className="text-[#141515]">{student.correo_electronico || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Pago Cooperadora / Seguro</span>
                  <strong className="text-[#141515]">
                    Coop: {student.pago_cooperadora} · Seguro: {student.pago_seguro}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Repitente</span>
                  <strong className="text-[#141515]">{student.repitente}</strong>
                </div>
              </div>
            </div>

            {/* Conectividad y Contactos */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-[#0a1e33] text-white px-5 py-3">
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Conectividad, Ocupación y Contactos
                </h2>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Herramienta más usada</span>
                  <strong className="text-[#141515]">
                    {herramientas.length > 0
                      ? herramientas
                          .map(
                            (id) =>
                              HERRAMIENTAS_TECNOLOGICAS.find((h) => h.id === id)?.label || id
                          )
                          .join(', ')
                      : '—'}
                    {student.herramienta_otros ? ` (${student.herramienta_otros})` : ''}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Internet en Domicilio / SAETA</span>
                  <strong className="text-[#141515]">
                    Internet: {student.acceso_internet} · SAETA: {student.ocupa_saeta}
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Ocupación</span>
                  <strong className="text-[#141515]">{student.ocupacion || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Planes Sociales</span>
                  <strong className="text-[#141515]">{student.beneficiario_planes || 'No'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Contacto de Urgencia</span>
                  <strong className="text-[#141515]">{student.telefono_urgencia || '—'}</strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Contacto Familiar / Allegado</span>
                  <strong className="text-[#141515]">{student.telefono_familiar || '—'}</strong>
                </div>
              </div>
            </div>

            {/* Módulos Aprobados */}
            <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
              <div className="bg-[#0a1e33] text-white px-5 py-3">
                <h2 className="text-sm font-bold uppercase tracking-wider">Módulos Aprobados</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                      <th className="py-2 px-4">Módulo</th>
                      <th className="py-2 px-2 text-center">Estado</th>
                      <th className="py-2 px-2 text-center">Año</th>
                      <th className="py-2 px-2 text-center">1° Cuat.</th>
                      <th className="py-2 px-2 text-center">2° Cuat.</th>
                      <th className="py-2 px-2 text-center">Curso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {modulos.map((m) => (
                      <tr key={m.codigo}>
                        <td className="py-2 px-4 font-medium text-slate-800">{m.nombre}</td>
                        <td className="py-2 px-2 text-center">
                          {m.aprobado ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                              Aprob.
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-2 px-2 text-center">{m.anio || '—'}</td>
                        <td className="py-2 px-2 text-center">{m.primer_cuat || '—'}</td>
                        <td className="py-2 px-2 text-center">{m.segundo_cuat || '—'}</td>
                        <td className="py-2 px-2 text-center">{m.curso || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {student.observaciones && (
              <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4 text-sm">
                <div className="text-xs font-bold uppercase text-slate-500 mb-1">Observaciones</div>
                <p className="text-slate-700 whitespace-pre-wrap">{student.observaciones}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Document Lightbox / Preview Modal */}
      {previewDoc && (
        <div className="no-print fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 bg-[#0a1e33] text-white flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">
                  {getDocumentTypeLabel(previewDoc.tipo_documento)}
                </div>
                <div className="text-xs text-slate-300">{previewDoc.nombre_original}</div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={api.getDocumentoFileUrl(previewDoc.id, true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#ffb703] text-[#141515] text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded hover:bg-white/10 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto p-4 flex items-center justify-center">
              {previewDoc.mime_type.startsWith('image/') ? (
                <img
                  src={api.getDocumentoFileUrl(previewDoc.id)}
                  alt={previewDoc.nombre_original}
                  className="max-w-full max-h-[75vh] object-contain rounded shadow"
                />
              ) : (
                <iframe
                  src={api.getDocumentoFileUrl(previewDoc.id)}
                  title={previewDoc.nombre_original}
                  className="w-full h-[75vh] bg-white rounded border border-slate-300"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Official Print View */}
      <PrintableFicha student={student} />
    </>
  );
}
