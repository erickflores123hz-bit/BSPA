import {
  Search,
  Download,
  UserPlus,
  Eye,
  Pencil,
  Paperclip,
  CheckCircle2,
  XCircle,
  FilterX,
} from 'lucide-react';
import { CURSOS, DIVISIONES } from '../constants';
import { api } from '../api';

export default function StudentList({
  students,
  loading,
  filters,
  onFiltersChange,
  onOpenStudent,
  onEditStudent,
  onNewStudent,
}) {
  const updateFilter = (key, value) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const resetFilters = () => {
    onFiltersChange({
      q: '',
      anio_lectivo: '',
      curso: '',
      division: '',
      tipo_inscripcion: '',
      estado_inscripcion: '',
      faltante: '',
    });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '' && v !== undefined);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0a1e33]">
            Padrón y Búsqueda de Legajos
          </h1>
          <p className="text-sm text-slate-600">
            Consulte datos personales, módulos aprobados, pagos y documentación digitalizada de cada estudiante.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={api.getExportCsvUrl(filters)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white border border-slate-300 hover:bg-slate-50 text-[#0a1e33] text-sm font-semibold transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            Exportar CSV
          </a>

          <button
            type="button"
            onClick={onNewStudent}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] text-sm font-bold shadow-xs transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Nueva Inscripción
          </button>
        </div>
      </div>

      {/* Search & Filters Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.q || ''}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Buscar por DNI, Apellido y Nombre, Legajo, Colegio..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#ffb703]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={filters.anio_lectivo || ''}
              onChange={(e) => updateFilter('anio_lectivo', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Todos los años</option>
              <option value="2026">Ciclo 2026</option>
              <option value="2025">Ciclo 2025</option>
              <option value="2024">Ciclo 2024</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={filters.curso || ''}
              onChange={(e) => updateFilter('curso', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Todos los cursos</option>
              {CURSOS.map((c) => (
                <option key={c} value={c}>
                  {c} Año
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <select
              value={filters.division || ''}
              onChange={(e) => updateFilter('division', e.target.value)}
              className="w-full px-2.5 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Div.</option>
              {DIVISIONES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={filters.estado_inscripcion || ''}
              onChange={(e) => updateFilter('estado_inscripcion', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#ffb703]"
            >
              <option value="">Todos los estados</option>
              <option value="DEFINITIVA">Definitiva</option>
              <option value="CONDICIONAL">Condicional</option>
              <option value="BAJA">Baja</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-700">
              <input
                type="checkbox"
                checked={filters.faltante === '1'}
                onChange={(e) => updateFilter('faltante', e.target.checked ? '1' : '')}
                className="rounded border-slate-300 text-[#ffb703] focus:ring-[#ffb703]"
              />
              Solo alumnos con documentación faltante / condicional
            </label>

            <div className="flex items-center gap-2">
              <span className="text-slate-500">Tipo:</span>
              <select
                value={filters.tipo_inscripcion || ''}
                onChange={(e) => updateFilter('tipo_inscripcion', e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded bg-white text-xs focus:outline-none focus:border-[#ffb703]"
              >
                <option value="">Todos</option>
                <option value="INGRESANTE">Ingresante</option>
                <option value="REINSCRIPCION">Reinscripción</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Mostrando <strong className="text-[#0a1e33]">{students.length}</strong> legajo(s)
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[#cf9400] hover:underline font-semibold cursor-pointer"
              >
                <FilterX className="w-3.5 h-3.5" />
                Limpiar filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Cargando legajos...</div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-slate-600 font-medium">
              No se encontraron legajos que coincidan con la búsqueda.
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-md border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Mostrar todos los legajos
              </button>
            ) : (
              <button
                type="button"
                onClick={onNewStudent}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] font-bold text-sm cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Cargar Primer Alumno
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0a1e33] text-white text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">N° Legajo</th>
                  <th className="py-3 px-4 font-semibold">Estudiante / D.N.I.</th>
                  <th className="py-3 px-4 font-semibold">Curso / Tipo</th>
                  <th className="py-3 px-4 font-semibold">Documentación & Archivos</th>
                  <th className="py-3 px-4 font-semibold">Coop. / Seg.</th>
                  <th className="py-3 px-4 font-semibold">Estado</th>
                  <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {students.map((al) => (
                  <tr
                    key={al.id}
                    onClick={() => onOpenStudent(al.id)}
                    className="hover:bg-[#ffeab6]/20 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-mono font-bold text-xs px-2.5 py-1 rounded bg-slate-100 text-[#0a1e33] inline-block">
                        {al.numero_legajo}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">Ciclo {al.anio_lectivo}</div>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-[#141515]">{al.apellidos_nombres}</div>
                      <div className="text-xs text-slate-600 mt-0.5">
                        DNI: <span className="font-mono font-semibold">{al.dni}</span>
                        {al.telefono_movil ? ` · Tel: ${al.telefono_movil}` : ''}
                      </div>
                      {al.documentacion_faltante && (
                        <div className="text-[11px] text-amber-700 font-medium mt-1">
                          Faltante: {al.documentacion_faltante}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-slate-800">
                        {al.curso || '—'} {al.division ? `Div. "${al.division}"` : ''}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {al.tipo_inscripcion === 'REINSCRIPCION' ? 'Reinscripción' : 'Ingresante'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium ${
                            al.doc_fotocopia_dni
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {al.doc_fotocopia_dni ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          DNI
                        </span>

                        {(al.doc_pase_provisorio || al.doc_pase_definitivo || al.doc_certificado_7mo) && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            {al.doc_pase_definitivo
                              ? 'Pase Def.'
                              : al.doc_pase_provisorio
                                ? 'Pase Prov.'
                                : 'Cert. 7mo'}
                          </span>
                        )}
                      </div>
                      <div className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1.5">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                        <span>{al.documentos_count || 0} archivo(s) guardado(s)</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top text-xs space-y-1">
                      <div>
                        Coop:{' '}
                        <strong
                          className={
                            al.pago_cooperadora === 'SI' ? 'text-emerald-700' : 'text-slate-600'
                          }
                        >
                          {al.pago_cooperadora}
                        </strong>
                      </div>
                      <div>
                        Seg:{' '}
                        <strong
                          className={al.pago_seguro === 'SI' ? 'text-emerald-700' : 'text-slate-600'}
                        >
                          {al.pago_seguro}
                        </strong>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-top">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-1 rounded-full ${
                          al.estado_inscripcion === 'DEFINITIVA'
                            ? 'bg-emerald-100 text-emerald-800'
                            : al.estado_inscripcion === 'BAJA'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {al.estado_inscripcion}
                      </span>
                    </td>

                    <td
                      className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenStudent(al.id)}
                          title="Ver Legajo y Documentos"
                          className="p-2 rounded-md border border-slate-200 hover:bg-slate-100 text-[#0a1e33] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditStudent(al.id)}
                          title="Editar Ficha"
                          className="p-2 rounded-md border border-slate-200 hover:bg-[#ffeab6]/50 text-[#cf9400] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
