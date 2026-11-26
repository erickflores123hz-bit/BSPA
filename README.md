# Sistema de Gestión de Legajos e Inscripciones — B.S.P.A. Nº 7.169

Aplicación local de escritorio/web para digitalizar la **Ficha de Inscripción** del **Bachillerato Salteño para Adultos Nº 7.169 (Barrio Libertad, Salta)**, generar números de legajo, almacenar documentos digitalizados (D.N.I., certificados, pases) y realizar búsquedas rápidas.

## Funcionalidades principales
- **Ficha de Inscripción Digital Completa:** Todos los campos del formulario oficial (Legajo, Ingresante/Reinscripción, Curso/División, Colegio de Origen, Cooperadora/Seguro, Datos del Estudiante, Módulos Aprobados, Conectividad/Herramienta tecnológica, Ocupación, Contactos de urgencia, Planes sociales, SAETA, Documentación presentada/faltante y Declaración Jurada).
- **Generación Automática de Legajo:** Sugiere correlativamente el número por ciclo lectivo (ej. `2026-0001`), permitiendo también ingresar manualmente un número existente en reinscripciones.
- **Carpeta Digital de Documentos:** Permite adjuntar, previsualizar y descargar archivos (`JPG`, `PNG`, `WEBP`, `PDF`, `DOC/DOCX`) por alumno (Fotocopia D.N.I., Certificado de 7mo, Pase Provisorio, Pase Definitivo, Otros).
- **Búsqueda y Filtros Instantáneos:** Búsqueda por D.N.I., Apellido y Nombre, N° de Legajo, Colegio de origen, Curso, División, Estado (`DEFINITIVA` / `CONDICIONAL` / `BAJA`) y filtro de documentación faltante.
- **Impresión de Ficha Oficial y Exportación CSV:** Impresión directa con formato de ficha escolar y exportación a Excel/CSV.
- **Almacenamiento 100% Local:** Base de datos SQLite en `data/bspa.sqlite` y archivos adjuntos en `data/uploads/`.

## Cómo ejecutar en la computadora
1. Tener instalado **Node.js** (v22 o superior).
2. Hacer doble clic en `Iniciar_Sistema_BSPA.bat` (o ejecutar `npm run build` y luego `npm start`).
3. Se abrirá automáticamente en el navegador en `http://localhost:3070`.
