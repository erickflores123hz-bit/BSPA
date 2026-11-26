async function request(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    throw new Error((data && data.error) || `Error HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  getStats(anio) {
    const qs = anio ? `?anio=${encodeURIComponent(anio)}` : '';
    return request(`/api/stats${qs}`);
  },
  getNextLegajo(anio) {
    return request(`/api/next-legajo?anio=${encodeURIComponent(anio)}`);
  },
  listAlumnos(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.set(key, String(val));
      }
    });
    const qs = params.toString();
    return request(`/api/alumnos${qs ? `?${qs}` : ''}`);
  },
  getAlumno(id) {
    return request(`/api/alumnos/${id}`);
  },
  createAlumno(payload) {
    return request('/api/alumnos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
  updateAlumno(id, payload) {
    return request(`/api/alumnos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
  deleteAlumno(id) {
    return request(`/api/alumnos/${id}`, { method: 'DELETE' });
  },
  uploadDocumentos(alumnoId, files, tipoDocumento, notas = '') {
    const formData = new FormData();
    formData.append('tipo_documento', tipoDocumento);
    formData.append('notas', notas);
    for (const file of files) {
      formData.append('archivos', file);
    }
    return request(`/api/alumnos/${alumnoId}/documentos`, {
      method: 'POST',
      body: formData,
    });
  },
  deleteDocumento(docId) {
    return request(`/api/documentos/${docId}`, { method: 'DELETE' });
  },
  getDocumentoFileUrl(docId, download = false) {
    return `/api/documentos/${docId}/file${download ? '?download=1' : ''}`;
  },
  getExportCsvUrl(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.set(key, String(val));
      }
    });
    const qs = params.toString();
    return `/api/export/csv${qs ? `?${qs}` : ''}`;
  },
};
