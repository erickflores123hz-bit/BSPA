import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import StudentForm from './components/StudentForm';
import StudentDetail from './components/StudentDetail';
import { api } from './api';
import { INSTITUTION } from './constants';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'students' | 'new' | 'edit' | 'detail'
  const [selectedAnio, setSelectedAnio] = useState('2026');
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [filters, setFilters] = useState({
    q: '',
    anio_lectivo: '',
    curso: '',
    division: '',
    tipo_inscripcion: '',
    estado_inscripcion: '',
    faltante: '',
  });

  const [activeStudent, setActiveStudent] = useState(null);

  const loadStats = useCallback(async (anio = selectedAnio) => {
    setLoadingStats(true);
    try {
      const data = await api.getStats(anio);
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  }, [selectedAnio]);

  const loadStudents = useCallback(async (currentFilters = filters) => {
    setLoadingStudents(true);
    try {
      const data = await api.listAlumnos(currentFilters);
      setStudents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStudents(false);
    }
  }, [filters]);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadStats(selectedAnio);
    }
  }, [activeTab, selectedAnio, loadStats]);

  useEffect(() => {
    if (activeTab === 'students') {
      const timer = setTimeout(() => {
        loadStudents(filters);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [activeTab, filters, loadStudents]);

  const handleNavigate = (tab, extraFilters = null) => {
    if (tab === 'students' && extraFilters) {
      setFilters((prev) => ({
        ...prev,
        ...extraFilters,
      }));
    }
    if (tab === 'new') {
      setActiveStudent(null);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSearch = (query) => {
    setFilters((prev) => ({ ...prev, q: query }));
    setActiveTab('students');
  };

  const handleOpenStudent = async (id) => {
    try {
      const data = await api.getAlumno(id);
      setActiveStudent(data);
      setActiveTab('detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditStudent = async (id) => {
    try {
      const data = await api.getAlumno(id);
      setActiveStudent(data);
      setActiveTab('edit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavedStudent = (saved) => {
    setActiveStudent(saved);
    setActiveTab('detail');
    loadStats(selectedAnio);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletedStudent = () => {
    setActiveStudent(null);
    setActiveTab('students');
    loadStats(selectedAnio);
    loadStudents(filters);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeTab={activeTab}
        onNavigate={(tab) => handleNavigate(tab)}
        onQuickSearch={handleQuickSearch}
      />

      <main className="flex-1">
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            loading={loadingStats}
            selectedAnio={selectedAnio}
            onAnioChange={setSelectedAnio}
            onNavigate={handleNavigate}
            onQuickSearch={handleQuickSearch}
            onOpenStudent={handleOpenStudent}
          />
        )}

        {activeTab === 'students' && (
          <StudentList
            students={students}
            loading={loadingStudents}
            filters={filters}
            onFiltersChange={setFilters}
            onOpenStudent={handleOpenStudent}
            onEditStudent={handleEditStudent}
            onNewStudent={() => handleNavigate('new')}
          />
        )}

        {(activeTab === 'new' || activeTab === 'edit') && (
          <StudentForm
            key={activeTab === 'edit' ? `edit-${activeStudent?.id}` : 'new'}
            initialStudent={activeTab === 'edit' ? activeStudent : null}
            onSaved={handleSavedStudent}
            onCancel={() =>
              setActiveTab(activeTab === 'edit' && activeStudent ? 'detail' : 'students')
            }
          />
        )}

        {activeTab === 'detail' && (
          <StudentDetail
            student={activeStudent}
            onBack={() => handleNavigate('students')}
            onEdit={handleEditStudent}
            onRefresh={handleOpenStudent}
            onDeleted={handleDeletedStudent}
          />
        )}
      </main>

      <footer className="no-print bg-[#141515] text-slate-400 text-xs py-5 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="text-white">B.S.P.A. Nº 7.169 — Barrio Libertad</strong> ·{' '}
            {INSTITUTION.direccionGeneral}
          </div>
          <div>
            {INSTITUTION.web} · {INSTITUTION.emailFicha} · Tel. {INSTITUTION.telefono}
          </div>
        </div>
      </footer>
    </div>
  );
}
