import { INSTITUTION, DECLARACION_JURADA_TEXT } from '../constants';

function formatFechaParts(dateStr) {
  if (!dateStr) return { d: '', m: '', y: '' };
  const parts = dateStr.split('-');
  if (parts.length !== 3) return { d: '', m: '', y: '' };
  return { d: parts[2], m: parts[1], y: parts[0] };
}

export default function PrintableFicha({ student }) {
  if (!student) return null;
  const fn = formatFechaParts(student.fecha_nacimiento);
  const herramientas = student.herramientas_tecnologicas || [];
  const modulos = student.modulos_aprobados || [];

  return (
    <div className="print-only text-black bg-white text-[10.5px] leading-snug max-w-[200mm] mx-auto">
      {/* Header matching the official paper form */}
      <div className="flex items-start gap-3 border-b-2 border-black pb-2 mb-2">
        <img src="/images/logo-bspa.png" alt="Logo BSPA 7169" className="w-16 h-auto shrink-0" />
        <div className="flex-1 text-center">
          <div className="font-bold text-[12px] tracking-wide">{INSTITUTION.nombre}</div>
          <div className="font-semibold text-[10px]">{INSTITUTION.direccionGeneral}</div>
          <div className="text-[9.5px]">{INSTITUTION.ministerio}</div>
          <div className="text-[9px]">{INSTITUTION.direccionFicha}</div>
          <div className="text-[9px]">
            E-MAIL {INSTITUTION.emailFicha} &nbsp;&nbsp;|&nbsp;&nbsp; PÁGINA WEB{' '}
            {INSTITUTION.web.toUpperCase()}
          </div>
        </div>
        <div className="border border-black px-2 py-1 text-center min-w-[95px]">
          <div className="text-[8.5px] font-semibold uppercase">Fecha Insc.</div>
          <div className="font-mono font-bold text-[10px] mt-0.5">{student.fecha_inscripcion || '____/____/____'}</div>
        </div>
      </div>

      <div className="text-center font-extrabold text-[14px] tracking-wider mb-2">
        FICHA DE INSCRIPCIÓN {student.anio_lectivo}
      </div>

      {/* Legajo & Course Header */}
      <table className="w-full border-collapse border border-black mb-2">
        <tbody>
          <tr>
            <td className="border border-black px-2 py-1 w-1/2">
              <strong>NÚMERO DE LEGAJO:</strong>{' '}
              <span className="font-mono font-bold text-[11px]">{student.numero_legajo}</span>
            </td>
            <td className="border border-black px-2 py-1 w-1/2">
              <strong>PAGO COOPERADORA:</strong> &nbsp; SI [{student.pago_cooperadora === 'SI' ? 'X' : ' '}] &nbsp; NO [
              {student.pago_cooperadora === 'NO' ? 'X' : ' '}]
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1">
              <strong>Colegio de Origen (nombre y N°):</strong> {student.colegio_origen || '—'}
            </td>
            <td className="border border-black px-2 py-1">
              <strong>PAGO SEGURO:</strong> &nbsp; SI [{student.pago_seguro === 'SI' ? 'X' : ' '}] &nbsp; NO [
              {student.pago_seguro === 'NO' ? 'X' : ' '}]
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              <strong>CURSO:</strong> {student.curso || '____'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{' '}
              <strong>DIVISIÓN:</strong> {student.division || '____'} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{' '}
              <strong>ESTADO:</strong> {student.estado_inscripcion}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Datos del Estudiante */}
      <div className="bg-gray-200 border border-black border-b-0 text-center font-bold py-0.5 tracking-wider">
        DATOS DEL ESTUDIANTE
      </div>
      <table className="w-full border-collapse border border-black mb-2">
        <tbody>
          <tr>
            <td className="border border-black px-2 py-1 w-1/2">
              <strong>REINSCRIPCIÓN:</strong> [{student.tipo_inscripcion === 'REINSCRIPCION' ? 'X' : ' '}]
            </td>
            <td className="border border-black px-2 py-1 w-1/2">
              <strong>INGRESANTE:</strong> [{student.tipo_inscripcion === 'INGRESANTE' ? 'X' : ' '}]
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              <strong>APELLIDOS Y NOMBRES SEGÚN D.N.I.:</strong>{' '}
              <span className="uppercase font-bold">{student.apellidos_nombres}</span>
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1">
              <strong>LUGAR DE NACIMIENTO (Según D.N.I.):</strong> {student.lugar_nacimiento || '—'}
            </td>
            <td className="border border-black px-2 py-1">
              <strong>FECHA DE NACIMIENTO:</strong> {fn.d || '__'} / {fn.m || '__'} / {fn.y || '____'}
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              <div className="flex justify-between gap-4">
                <span>
                  <strong>D.N.I.:</strong> {student.dni}
                </span>
                <span>
                  <strong>EDAD:</strong> {student.edad ?? '—'}
                </span>
                <span>
                  <strong>CUIL:</strong> {student.cuil || '—'}
                </span>
              </div>
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1">
              <strong>DOMICILIO:</strong> {student.domicilio || '—'}
            </td>
            <td className="border border-black px-2 py-1">
              <div>
                <strong>TEL. MÓVIL:</strong> {student.telefono_movil || '—'}
              </div>
              <div>
                <strong>TEL. FIJO:</strong> {student.telefono_fijo || '—'}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Módulos Aprobados */}
      <table className="w-full border-collapse border border-black mb-2">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-black px-2 py-1 text-left">
              MÓDULOS APROBADOS (indique el año y cuatrimestre que lo cursó)
            </th>
            <th className="border border-black px-2 py-1 w-14 text-center">AÑO</th>
            <th className="border border-black px-2 py-1 w-16 text-center">1ER CUAT.</th>
            <th className="border border-black px-2 py-1 w-16 text-center">2DO CUAT.</th>
            <th className="border border-black px-2 py-1 w-16 text-center">CURSO</th>
          </tr>
        </thead>
        <tbody>
          {modulos.map((m) => (
            <tr key={m.codigo}>
              <td className="border border-black px-2 py-0.5">
                [{m.aprobado ? 'X' : ' '}] {m.nombre}
              </td>
              <td className="border border-black px-1 py-0.5 text-center">{m.anio || ''}</td>
              <td className="border border-black px-1 py-0.5 text-center">{m.primer_cuat || ''}</td>
              <td className="border border-black px-1 py-0.5 text-center">{m.segundo_cuat || ''}</td>
              <td className="border border-black px-1 py-0.5 text-center">{m.curso || ''}</td>
            </tr>
          ))}
          <tr>
            <td className="border border-black px-2 py-1" colSpan={5}>
              <strong>REPITENTE:</strong> SI [{student.repitente === 'SI' ? 'X' : ' '}] &nbsp; NO [
              {student.repitente === 'NO' ? 'X' : ' '}] &nbsp;&nbsp;|&nbsp;&nbsp;{' '}
              <strong>CORREO ELECTRÓNICO:</strong> {student.correo_electronico || '—'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Tecnología, Internet, Ocupación, Contactos */}
      <table className="w-full border-collapse border border-black mb-2">
        <tbody>
          <tr>
            <td className="border border-black px-2 py-1 w-1/2 align-top">
              <div className="font-bold bg-gray-200 -mx-2 -mt-1 px-2 py-0.5 mb-1 border-b border-black">
                HERRAMIENTA TECNOLÓGICA MÁS USADA
              </div>
              <div>[{herramientas.includes('CORREO_ELECTRONICO') ? 'X' : ' '}] CORREO ELECTRÓNICO</div>
              <div>[{herramientas.includes('WASSAP') ? 'X' : ' '}] WASSAP (WhatsApp)</div>
              <div>[{herramientas.includes('FACEBOOK') ? 'X' : ' '}] FACEBOOK</div>
              <div>
                [{herramientas.includes('OTROS') ? 'X' : ' '}] OTROS{' '}
                {student.herramienta_otros ? `(${student.herramienta_otros})` : ''}
              </div>
            </td>
            <td className="border border-black px-2 py-1 w-1/2 align-top">
              <div className="font-bold bg-gray-200 -mx-2 -mt-1 px-2 py-0.5 mb-1 border-b border-black">
                ¿TIENE ACCESO DE INTERNET EN SU DOMICILIO?
              </div>
              <div className="mb-1">
                SI [{student.acceso_internet === 'SI' ? 'X' : ' '}] &nbsp;&nbsp;&nbsp; NO [
                {student.acceso_internet === 'NO' ? 'X' : ' '}]
              </div>
              <div className="font-bold bg-gray-200 -mx-2 px-2 py-0.5 mb-1 border-y border-black">
                OCUPACIÓN
              </div>
              <div>{student.ocupacion || '—'}</div>
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              <strong>TELÉFONO DE CONTACTO EN CASO DE URGENCIA:</strong>{' '}
              {student.telefono_urgencia || '—'}
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              <strong>TELÉFONO DE CONTACTO DE UN FAMILIAR O ALLEGADO:</strong>{' '}
              {student.telefono_familiar || '—'}
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1">
              <strong>BENEFICIARIO DE PLANES SOCIALES ¿Cuál?:</strong>{' '}
              {student.beneficiario_planes || 'NO'}
            </td>
            <td className="border border-black px-2 py-1">
              <strong>OCUPA SAETA:</strong> SI [{student.ocupa_saeta === 'SI' ? 'X' : ' '}] &nbsp; NO [
              {student.ocupa_saeta === 'NO' ? 'X' : ' '}]
            </td>
          </tr>
        </tbody>
      </table>

      {/* Documentación */}
      <div className="bg-gray-200 border border-black border-b-0 text-center font-bold py-0.5">
        DOCUMENTACIÓN QUE PRESENTA
      </div>
      <table className="w-full border-collapse border border-black mb-2">
        <tbody>
          <tr>
            <td className="border border-black px-2 py-1 w-1/2">
              [{student.doc_fotocopia_dni ? 'X' : ' '}] FOTOCOPIA D.N.I.
            </td>
            <td className="border border-black px-2 py-1 w-1/2">
              [{student.doc_pase_provisorio ? 'X' : ' '}] PASE PROVISORIO
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1">
              [{student.doc_certificado_7mo ? 'X' : ' '}] CERTIFICADO DE 7mo.
            </td>
            <td className="border border-black px-2 py-1">
              [{student.doc_pase_definitivo ? 'X' : ' '}] PASE DEFINITIVO
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1" colSpan={2}>
              [{student.doc_otro ? 'X' : ' '}] OTRO:{' '}
              {student.doc_otro_detalle || '—'}
            </td>
          </tr>
          <tr>
            <td className="border border-black px-2 py-1.5" colSpan={2}>
              <strong>DOCUMENTACIÓN FALTANTE:</strong> {student.documentacion_faltante || 'Ninguna'}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Declaración Jurada */}
      <div className="border border-black p-2 text-[9px] leading-snug">
        <div className="font-bold mb-0.5">Declaración Jurada</div>
        <p className="text-justify">{DECLARACION_JURADA_TEXT}</p>
        <div className="mt-6 flex justify-between items-end px-4">
          <div className="border-t border-black pt-1 w-56 text-center text-[9.5px]">
            Firma del Estudiante / Aclaración
          </div>
          <div className="border-t border-black pt-1 w-56 text-center text-[9.5px]">
            Firma Autoridad / Secretaría BSPA 7169
          </div>
        </div>
      </div>
    </div>
  );
}
