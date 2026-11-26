import { useState } from 'react';
import { Phone, Mail, MapPin, Search, UserPlus, FolderSearch, LayoutDashboard } from 'lucide-react';
import { INSTITUTION } from '../constants';

export default function Navbar({ activeTab, onNavigate, onQuickSearch }) {
  const [headerQuery, setHeaderQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onQuickSearch(headerQuery);
  };

  return (
    <header className="no-print sticky top-0 z-40 shadow-sm">
      {/* Top Bar - matching bspalibertad.edu.ar #g-top */}
      <div className="bg-[#141515] text-slate-200 text-xs py-2 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#ffb703]" />
              <span>Tel. {INSTITUTION.telefono}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#ffb703]" />
              <span>{INSTITUTION.emailWeb}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-[#ffb703]" />
              <span>Barrio Libertad, Salta Capital</span>
            </span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium tracking-wide uppercase">
            Dirección General de E.P.J.A. • Salta
          </div>
        </div>
      </div>

      {/* Main White Sticky Navbar - matching #jlnavbar-2718 */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 text-left group cursor-pointer"
          >
            <img
              src="/images/logo-bspa.png"
              alt="Escudo BSPA Nº 7169"
              className="h-13 w-auto object-contain drop-shadow-xs"
            />
            <div>
              <div className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0a1e33] group-hover:text-[#cf9400] transition-colors">
                BSPA 7169
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-slate-500 leading-tight">
                Sistema de Legajos e Inscripciones
              </div>
            </div>
          </button>

          {/* Quick Header Search */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:flex items-center relative w-80"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Buscar DNI, apellido o N° legajo..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#ffb703] focus:bg-white transition-colors"
            />
          </form>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'text-[#cf9400] bg-[#ffeab6]/40'
                  : 'text-[#141515] hover:text-[#ffb703] hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Inicio</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('students')}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'students' || activeTab === 'detail'
                  ? 'text-[#cf9400] bg-[#ffeab6]/40'
                  : 'text-[#141515] hover:text-[#ffb703] hover:bg-slate-50'
              }`}
            >
              <FolderSearch className="w-4 h-4" />
              <span className="hidden sm:inline">Legajos</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('new')}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-md text-sm font-bold bg-[#ffb703] hover:bg-[#cf9400] text-[#141515] shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Nueva Inscripción</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
