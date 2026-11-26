export const INSTITUTION = {
  nombre: 'BACHILLERATO SALTEÑO PARA ADULTOS BSPA Nº 7169',
  direccionGeneral: 'DIRECCIÓN GENERAL DE E.P.J.A.',
  ministerio: 'MINISTERIO DE EDUCACIÓN, CULTURA CIENCIA Y TECNOLOGÍA DE SALTA',
  direccion: 'Manzana 391 "B" / Esc. Nº 4.774 "Juan José Valle" (Mz. 20 Lote 1) - Barrio Libertad',
  direccionFicha: 'MANZANA 391 "B" BARRIO LIBERTAD TEL. 4331025 (20 a 23,45 hs)',
  telefono: '4331025 (20:00 a 23:45 hs)',
  emailWeb: 'bspalibertad@gmail.com',
  emailFicha: 'libertad7169@hotmail.com',
  web: 'www.bspalibertad.edu.ar',
  lema: '"Con Trabajo, Disciplina, Honestidad y, sobre todo, confiando en Dios, Sí se puede."',
  directora: 'Prof. Carola Moya',
  supervisor: 'Prof. Víctor Roberto De Francesco',
};

export const DEFAULT_MODULOS = [
  { codigo: 'M1', nombre: 'Primer Año — Módulo Ecología y Salud', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M2', nombre: 'Primer Año — Módulo Género y Diversidad Socio-Cultural', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M3', nombre: 'Segundo Año — Módulo Tecnología y Comunicación', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M4', nombre: 'Segundo Año — Módulo E. y Organización Comunitaria', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M5', nombre: 'Tercer Año — Módulo Tierra y Vivienda', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
  { codigo: 'M6', nombre: 'Tercer Año — Módulo Trabajo y Economía', aprobado: false, anio: '', primer_cuat: '', segundo_cuat: '', curso: '' },
];

export const HERRAMIENTAS_TECNOLOGICAS = [
  { id: 'CORREO_ELECTRONICO', label: 'Correo Electrónico' },
  { id: 'WASSAP', label: 'WhatsApp (Wassap)' },
  { id: 'FACEBOOK', label: 'Facebook' },
  { id: 'OTROS', label: 'Otros' },
];

export const DOCUMENT_TYPES = [
  { value: 'DNI', label: 'Fotocopia / Escaneo de D.N.I.' },
  { value: 'CERTIFICADO_7MO', label: 'Certificado de 7mo Grado' },
  { value: 'PASE_PROVISORIO', label: 'Pase Provisorio' },
  { value: 'PASE_DEFINITIVO', label: 'Pase Definitivo' },
  { value: 'OTRO', label: 'Otro Documento' },
];

export const CURSOS = ['1º', '2º', '3º'];
export const DIVISIONES = ['A', 'B', 'C', 'D', 'E', 'F'];

export const DECLARACION_JURADA_TEXT =
  'Declaro bajo juramento que los datos consignados precedentemente son veraces. Además manifiesto conocer y respetar las normas de convivencia del establecimiento. Por la presente, también quedo notificado que hasta la presentación de la totalidad de la documentación requerida; la inscripción es de carácter condicional y provisoria siendo el plazo límite para la presentación de la documentación: Primer Cuatrimestre hasta el 30 de mayo. Documentación para el Segundo Cuatrimestre hasta el 30 de septiembre. La inscripción definitiva se concretará con la asistencia a clases durante el presente período lectivo en cada cuatrimestre y con el cumplimiento de lo expuesto anteriormente.-';

export function getDocumentTypeLabel(type) {
  return DOCUMENT_TYPES.find((d) => d.value === type)?.label || type;
}

export function calculateAgeFromBirthdate(dateStr) {
  if (!dateStr) return '';
  const birth = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age < 120 ? String(age) : '';
}

export function createEmptyAlumnoForm(anio = new Date().getFullYear()) {
  return {
    anio_lectivo: anio,
    fecha_inscripcion: new Date().toISOString().slice(0, 10),
    numero_legajo: '',
    tipo_inscripcion: 'INGRESANTE',
    curso: '1º',
    division: 'A',
    colegio_origen: '',
    pago_cooperadora: 'NO',
    pago_seguro: 'NO',
    apellidos_nombres: '',
    dni: '',
    cuil: '',
    fecha_nacimiento: '',
    edad: '',
    lugar_nacimiento: '',
    domicilio: '',
    telefono_movil: '',
    telefono_fijo: '',
    correo_electronico: '',
    repitente: 'NO',
    modulos_aprobados: DEFAULT_MODULOS.map((m) => ({ ...m })),
    herramientas_tecnologicas: [],
    herramienta_otros: '',
    acceso_internet: 'NO',
    ocupacion: '',
    telefono_urgencia: '',
    telefono_familiar: '',
    beneficiario_planes: '',
    ocupa_saeta: 'NO',
    doc_fotocopia_dni: false,
    doc_certificado_7mo: false,
    doc_pase_provisorio: false,
    doc_pase_definitivo: false,
    doc_otro: false,
    doc_otro_detalle: '',
    documentacion_faltante: '',
    estado_inscripcion: 'CONDICIONAL',
    observaciones: '',
  };
}
