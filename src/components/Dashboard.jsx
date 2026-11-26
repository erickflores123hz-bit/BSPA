import { useState } from 'react';
import {
  Search,
  UserPlus,
  FolderSearch,
  AlertTriangle,
  FileCheck2,
  Files,
  Users,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { INSTITUTION } from '../constants';

export default function Dashboard({
  stats,
  loading,
  selectedAnio,
  onAnioChange,
  onNavigate,
  onQuickSearch,
  onOpenStudent,
}) {
  const [heroSearch, setHeroSearch] = useState('');

  const totals = stats?.totals || {
    total_alumnos: 0,
    ingresantes: 0,
    reinscriptos: 0,
    definitivas: 0,
    condicionales: 0,
    con_doc_faltante: 0,
    total_documentos: 0,
    cooperadora_paga: 0,
    seguro_pago: 0,
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuickSearch(heroSearch);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner matching bspalibertad.edu.ar #g-slideshow */}
      <section className="relative overflow-hidden bg-[#0a1e33] text-white">
        <img
          src="/images/bspa-colegio.png"
          alt="Edificio BSPA Nº 7169 Barrio Libertad"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a1e33]/95 via-[#0a1e33]/80 to-[#0a1e33]/55" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffb703]/20 border border-[#ffb703]/40 text-[#ffeab6] text-xs font-semibold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5 text-[#ffb703]" />
              B.S.P.A. Nº 7.169 — Barrio Libertad
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight leading-tight">
              Transformando tu presente, construyendo tu futuro
            </h1>

            <p className="text-slate-200 text-base sm:text-lg max-w-2xl">
              Gestión integral de fichas de inscripción, generación de legajos, control de documentación
              y archivo digital de D.N.I., certificados y pases.
            </p>

            {/* Quick Search Bar */}
            <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-2.5 max-w-2xl">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Buscar alumno por D.N.I., Apellido y Nombre o N° de Legajo..."
                  className="w-full pl-11 pr-4 py-3 rounded-md bg-white text-[#141515] placeholder-slate-400 text-sm sm:text-base shadow-md focus:outline-none focus:ring-2 focus:ring-[#ffb703]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] font-bold text-sm sm:text-base transition-colors cursor-pointer shrink-0"
              >
                Buscar Legajo
              </button>
            </form>

            {/* Primary Actions & Ciclo Lectivo Selector */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('new')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-[#0a1e33] hover:bg-[#ffeab6] font-bold text-sm transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#cf9400]" />
                Cargar Nueva Ficha de Inscripción
              </button>

              <button
                type="button"
                onClick={() => onNavigate('students')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <FolderSearch className="w-4 h-4 text-[#ffb703]" />
                Ver Padrón Completo
              </button>

              <div className="ml-auto flex items-center gap-2 bg-white/10 border border-white/20 rounded-md px-3 py-1.5 text-sm">
                <span className="text-slate-300 text-xs font-medium">Ciclo Lectivo:</span>
                <select
                  value={selectedAnio}
                  onChange={(e) => onAnioChange(e.target.value)}
                  className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                >
                  <option value="" className="text-[#141515]">Todos</option>
                  <option value="2026" className="text-[#141515]">2026</option>
                  <option value="2025" className="text-[#141515]">2025</option>
                  <option value="2024" className="text-[#141515]">2024</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Counters Strip - matching #g-hero counters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#0a1e33]/5 text-[#0a1e33] mb-2">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold text-[#0a1e33]">
              {loading ? '—' : totals.total_alumnos}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Legajos Registrados</div>
            <div className="text-xs text-slate-400 mt-0.5">
              {totals.ingresantes} ingresantes · {totals.reinscriptos} reinscriptos
            </div>
          </div>

          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 mb-2">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-700">
              {loading ? '—' : totals.definitivas}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Inscripciones Definitivas</div>
            <div className="text-xs text-slate-400 mt-0.5">Documentación completa</div>
          </div>

          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-50 text-[#cf9400] mb-2">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold text-[#cf9400]">
              {loading ? '—' : totals.condicionales}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Condicionales / Pendientes</div>
            <div className="text-xs text-slate-400 mt-0.5">
              {totals.con_doc_faltante} con doc. faltante
            </div>
          </div>

          <div className="p-5 sm:p-6 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#ffeab6]/60 text-[#0a1e33] mb-2">
              <Files className="w-5 h-5" />
            </div>
            <div className="text-3xl font-extrabold text-[#0a1e33]">
              {loading ? '—' : totals.total_documentos}
            </div>
            <div className="text-sm font-medium text-slate-600 mt-1">Documentos Guardados</div>
            <div className="text-xs text-slate-400 mt-0.5">DNI, pases y certificados</div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Enrollments & Pending Documentation */}
        <div className="lg:col-span-8 space-y-6">
          {/* Pending Docs Alerts */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 bg-amber-50/60">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-[#cf9400]" />
                <div>
                  <h2 className="text-base font-bold text-[#0a1e33]">
                    Control de Documentación Faltante (Inscripciones Condicionales)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Plazos s/ Declaración Jurada: 1er Cuatr. hasta 30/05 · 2do Cuatr. hasta 30/09
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('students', { faltante: '1' })}
                className="text-xs font-bold text-[#cf9400] hover:underline shrink-0 cursor-pointer"
              >
                Ver todos →
              </button>
            </div>

            {stats?.alertas_faltantes?.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {stats.alertas_faltantes.map((al) => (
                  <div
                    key={al.id}
                    onClick={() => onOpenStudent(al.id)}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-[#0a1e33]">
                          Leg. {al.numero_legajo}
                        </span>
                        <span className="font-semibold text-sm text-[#141515] truncate">
                          {al.apellidos_nombres}
                        </span>
                        <span className="text-xs text-slate-500">DNI {al.dni}</span>
                      </div>
                      <div className="text-xs text-amber-700 mt-1">
                        {al.documentacion_faltante
                          ? `Faltante: ${al.documentacion_faltante}`
                          : !al.doc_fotocopia_dni
                            ? 'Falta adjuntar/marcar Fotocopia de D.N.I.'
                            : 'Inscripción condicional pendiente de confirmación'}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-slate-500">
                No hay alumnos pendientes con documentación faltante.
              </div>
            )}
          </div>

          {/* Recent Students */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0a1e33]">Últimos Legajos Cargados</h2>
              <button
                type="button"
                onClick={() => onNavigate('students')}
                className="text-xs font-bold text-[#0a1e33] hover:text-[#cf9400] cursor-pointer"
              >
                Ir al padrón →
              </button>
            </div>

            {stats?.recientes?.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {stats.recientes.map((al) => (
                  <div
                    key={al.id}
                    onClick={() => onOpenStudent(al.id)}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0a1e33] text-white">
                          {al.numero_legajo}
                        </span>
                        <span className="font-semibold text-sm text-[#141515]">
                          {al.apellidos_nombres}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-3">
                        <span>DNI: {al.dni}</span>
                        <span>
                          Curso: {al.curso || '—'} {al.division || ''}
                        </span>
                        <span>{al.tipo_inscripcion === 'REINSCRIPCION' ? 'Reinscripción' : 'Ingresante'}</span>
                        <span>📎 {al.documentos_count || 0} archivo(s)</span>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        al.estado_inscripcion === 'DEFINITIVA'
                          ? 'bg-emerald-100 text-emerald-800'
                          : al.estado_inscripcion === 'BAJA'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {al.estado_inscripcion}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-slate-500">
                  Todavía no hay estudiantes cargados en el sistema.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('new')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] font-bold text-sm cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Registrar Primer Alumno
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Institutional Card + Distribution by Course */}
        <div className="lg:col-span-4 space-y-6">
          {/* Distribution by Course */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
            <h2 className="text-base font-bold text-[#0a1e33]">Distribución por Curso & Pagos</h2>
            {stats?.por_curso?.length > 0 ? (
              <div className="space-y-2.5">
                {stats.por_curso.map((item) => (
                  <div
                    key={item.curso}
                    className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-medium text-slate-700">
                      {item.curso === 'Sin asignar' ? 'Sin curso asignado' : `${item.curso} Año`}
                    </span>
                    <span className="font-bold text-[#0a1e33] bg-slate-100 px-2.5 py-0.5 rounded-full text-xs">
                      {item.cantidad} alum.
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Sin registros aún.</p>
            )}

            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 rounded-md p-2.5">
                <div className="text-lg font-extrabold text-[#0a1e33]">{totals.cooperadora_paga}</div>
                <div className="text-[11px] font-medium text-slate-500">Cooperadora Paga</div>
              </div>
              <div className="bg-slate-50 rounded-md p-2.5">
                <div className="text-lg font-extrabold text-[#0a1e33]">{totals.seguro_pago}</div>
                <div className="text-[11px] font-medium text-slate-500">Seguro Pago</div>
              </div>
            </div>
          </div>

          {/* Institutional Info Card matching bspalibertad.edu.ar */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo-bspa.png"
                alt="Escudo BSPA 7169"
                className="w-16 h-auto shrink-0"
              />
              <div>
                <h3 className="text-sm font-extrabold text-[#0a1e33]">
                  B.S.P.A. Nº 7.169 — Barrio Libertad
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bachillerato Salteño para Adultos · Fundado el 1 de agosto de 2007
                </p>
              </div>
            </div>

            <blockquote className="text-xs italic text-slate-600 border-y border-slate-100 py-3 text-center">
              <strong className="not-italic text-[#0a1e33]">Nuestro Lema:</strong> {INSTITUTION.lema}
            </blockquote>

            <div className="text-xs text-slate-600 space-y-1.5">
              <div>
                <strong className="text-[#0a1e33]">Directora:</strong> {INSTITUTION.directora}
              </div>
              <div>
                <strong className="text-[#0a1e33]">Supervisor General EPJA:</strong>{' '}
                {INSTITUTION.supervisor}
              </div>
              <div>
                <strong className="text-[#0a1e33]">Edificio:</strong> Escuela Nº 4.774 "Juan José Valle"
              </div>
              <div>
                <strong className="text-[#0a1e33]">Horario:</strong> 20:00 a 23:45 hs
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
