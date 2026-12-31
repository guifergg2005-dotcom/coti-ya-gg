import { REPORT_TYPES } from '../src/config/technicalReportDefaults';

const escapeHtml = value =>
  String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const safeImage = value =>
  typeof value === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(value) ? value : '';

const LEFT_LOGO_SVG = `<svg class="brand-svg" viewBox="0 0 220 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g transform="translate(72, 2)">
    <path d="M8 8 H46 L58 18 H8 Z" fill="#e07a1b"/>
    <path d="M8 21 H42 L54 31 H20 L8 21 Z" fill="#e07a1b"/>
    <path d="M8 24 L20 33 V42 H8 Z" fill="#e07a1b"/>
  </g>
  <text x="110" y="57" text-anchor="middle" font-family="Calibri, Arial, sans-serif" font-size="22" font-weight="900" fill="#1e3a5f" letter-spacing="2.5">SERYVER</text>
  <text x="110" y="70" text-anchor="middle" font-family="Calibri, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#475569" letter-spacing="2.5">G &amp; G  S.A.C</text>
</svg>`;

const RIGHT_ICON_SVG = `<svg class="right-icon-svg" viewBox="0 0 70 50" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g opacity="0.55">
    <path d="M12 6 H50 L62 16 H12 Z" fill="#c7956d"/>
    <path d="M12 20 H46 L58 30 H24 L12 20 Z" fill="#c7956d"/>
    <path d="M12 24 L24 34 V44 H12 Z" fill="#c7956d"/>
  </g>
</svg>`;

const WATERMARK_SVG = `<svg class="watermark-svg" viewBox="0 0 500 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g>
    <path d="M170 20 H305 L345 55 H170 Z" fill="#d97706"/>
    <path d="M170 68 H290 L335 105 H215 L170 68 Z" fill="#d97706"/>
    <path d="M170 78 L215 112 V145 H170 Z" fill="#d97706"/>
    <text x="250" y="220" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="64" font-weight="900" fill="#64748b" letter-spacing="6">SERYVER</text>
    <text x="250" y="268" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="30" font-weight="700" fill="#94a3b8" letter-spacing="5">G &amp; G  S.A.C</text>
  </g>
</svg>`;

export function renderTechnicalReportDocument({ report, pdfConfig = {} }) {
  if (!report || typeof report !== 'object') {
    throw new Error('El informe técnico no tiene un formato válido.');
  }
  const e = escapeHtml;
  const typeObj = REPORT_TYPES.find(t => t.id === report.reportTypeId) || REPORT_TYPES[0];
  const docTitle = report.tituloPersonalizado || typeObj.title;
  const emp = report.empresa || {};
  const cli = report.cliente || {};

  const logo = safeImage(pdfConfig.logoRight) || safeImage(pdfConfig.logo);
  const watermark = safeImage(pdfConfig.watermark);
  const firmaEmpresa = safeImage(report.firmaEmpresa) || safeImage(pdfConfig.signature);
  const firmaCliente = safeImage(report.firmaCliente);
  const markSize = Math.min(100, Math.max(10, Number(pdfConfig.watermarkSize) || 58));
  const markOpacity = Math.min(1, Math.max(0, Number(pdfConfig.watermarkOpacity ?? 0.11)));
  const hideWatermark = Boolean(pdfConfig.hideWatermark);

  const validEvidences = (report.evidencias || []).filter(ev => ev.foto || ev.descripcion || ev.titulo);
  const photographedEvidences = (report.evidencias || []).filter(ev => ev.foto);
  const evidenceCards = photographedEvidences.length > 0 ? photographedEvidences : validEvidences;

  // eslint-disable-next-line no-control-regex
  const fileTitle = ('Informe_' + (report.numero || 'S-N') + '_' + (cli.nombre || 'Cliente')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 150);

  const vanoRows = (report.verificacionVano || []).map(row =>
    `<tr>
      <td class="bold-cell">${e(row.parametro)}</td>
      <td>${e(row.medicion || '—')}</td>
      <td class="center-cell"><span class="badge ${row.estado === 'OBSERVADO' ? 'badge-obs' : row.estado === 'N/A' ? 'badge-na' : 'badge-ok'}">${e(row.estado || 'CONFORME')}</span></td>
      <td>${e(row.observacion || '—')}</td>
    </tr>`
  ).join('');

  const defectRows = (report.imperfecciones || []).length === 0
    ? '<tr><td colspan="5" class="empty-cell">No se registraron imperfecciones preexistentes en el vano o área de trabajo.</td></tr>'
    : (report.imperfecciones || []).map((row, idx) =>
      `<tr>
        <td class="center-cell bold-cell">${e(row.codigo || ('H-' + String(idx + 1).padStart(2, '0')))}</td>
        <td class="bold-cell">${e(row.zona)}</td>
        <td>${e(row.imperfeccion)}</td>
        <td class="center-cell bold-cell">${e(row.nivel || 'Media')}</td>
        <td>${e(row.accion)}</td>
      </tr>`
    ).join('');

  const workRows = (report.trabajos || []).map((row, idx) =>
    `<tr>
      <td class="center-cell bold-cell">${String(idx + 1).padStart(2, '0')}</td>
      <td class="bold-cell">${e(row.componente)}</td>
      <td>${e(row.especificacion)}</td>
      <td class="center-cell">${e(row.serieLote || 'N/A')}</td>
      <td class="center-cell bold-cell">${e(row.cantidad || '1')}</td>
    </tr>`
  ).join('');

  const traceRows = evidenceCards.map((ev, idx) =>
    `<tr>
      <td class="center-cell bold-cell">${e(ev.codigo || ('EV-' + String(idx + 1).padStart(2, '0')))}</td>
      <td class="bold-cell">${e(ev.etapa || 'Evidencia')}</td>
      <td>${e(ev.fechaHora || report.fechaEmision || '—')}</td>
      <td>${e(ev.titulo || ev.descripcion || 'Registro fotográfico')}${ev.gps ? ' · GPS: ' + e(ev.gps) : ''}</td>
    </tr>`
  ).join('');

  // Agrupar evidencias fotográficas en pares (2 columnas por fila) exactamente como Página 3
  const evidencePairs = [];
  for (let i = 0; i < evidenceCards.length; i += 2) {
    evidencePairs.push(evidenceCards.slice(i, i + 2));
  }

  const evidenceGridHtml = evidencePairs.map(pair => {
    const cells = pair.map((ev, idx) => {
      const photo = safeImage(ev.foto);
      const code = e(ev.codigo || ('EV-' + String(idx + 1).padStart(2, '0')));
      const title = e(ev.titulo || ev.etapa || 'Evidencia');
      const stampLines = [
        ev.fechaHora ? `FECHA/HORA: ${e(ev.fechaHora)}` : '',
        ev.gps ? `COORD. GPS: ${e(ev.gps)}` : '',
        (ev.ubicacion || cli.lugarInstalacion) ? `UBICACION : ${e(ev.ubicacion || cli.lugarInstalacion)}` : ''
      ].filter(Boolean);

      return `<td class="ev-cell">
        <div class="ev-head">${code} — ${title}</div>
        <div class="ev-photo-box">
          ${photo ? `<img src="${photo}" alt="${code}">` : '<div class="ev-placeholder">Sin fotografía adjunta</div>'}
          ${photo && stampLines.length ? `<div class="ev-stamp">${stampLines.map(l => `<div>${l}</div>`).join('')}</div>` : ''}
        </div>
        <div class="ev-caption">${e(ev.descripcion || 'Registro técnico de evidencia.')}</div>
      </td>`;
    });
    if (cells.length === 1) cells.push('<td class="ev-cell ev-empty"></td>');
    return `<table class="ev-pair-table"><tbody><tr>${cells.join('')}</tr></tbody></table>`;
  }).join('');

  const qaRows = (report.controlCalidad || []).map((row, idx) =>
    `<tr>
      <td class="center-cell bold-cell">${String(idx + 1).padStart(2, '0')}</td>
      <td>${e(row.item)}</td>
      <td class="center-cell"><span class="badge ${row.resultado === 'OBSERVADO' ? 'badge-obs' : row.resultado === 'N/A' ? 'badge-na' : 'badge-ok'}">${e(row.resultado || 'CONFORME')}</span></td>
      <td>${e(row.observacion || '—')}</td>
    </tr>`
  ).join('');

  const css = `
@page {
  size: 210mm 297mm;
  margin: 14mm 15mm 16mm;
  @top-left { content: "SERYVER G&G S.A.C.  |  Informe Técnico"; font: 8pt Calibri, Arial, sans-serif; color: #334155; }
  @top-right { content: "${String(report.numero || '').replace(/[^a-zA-Z0-9 -]/g, '')}  |  ${String(report.revision || 'Rev. 01').replace(/[^a-zA-Z0-9 .]/g, '')}"; font: 8pt Calibri, Arial, sans-serif; color: #64748b; }
  @bottom-left { content: "Seryver G&G S.A.C. — Registro Técnico y Evidencia Fotográfica"; font: 8pt Calibri, Arial, sans-serif; color: #64748b; }
  @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt Calibri, Arial, sans-serif; color: #334155; }
}
@page :first {
  @top-left { content: none; }
  @top-right { content: none; }
}
* { box-sizing: border-box; }
html { background: #cbd5e1; }
body {
  margin: 0 auto;
  padding: 14mm 15mm 16mm;
  width: 210mm;
  min-height: 297mm;
  background: #ffffff;
  color: #111827;
  font: 9.2pt/1.38 Calibri, Arial, Helvetica, sans-serif;
  position: relative;
}
main { position: relative; z-index: 1; }
.watermark, .watermark-svg {
  position: fixed;
  top: 28%;
  left: ${(100 - markSize) / 2}%;
  width: ${markSize}%;
  max-height: 55%;
  object-fit: contain;
  opacity: ${markOpacity};
  z-index: 0;
  pointer-events: none;
}
.doc-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  border-bottom: 1.5pt solid #1e3a5f;
  padding-bottom: 2.5mm;
  margin-bottom: 4mm;
  break-inside: avoid;
}
.header-left .brand-img { max-width: 58mm; max-height: 22mm; object-fit: contain; display: block; margin-bottom: 1mm; }
.header-left .brand-svg { width: 54mm; height: 19mm; display: block; }
.slogan { font-size: 9pt; font-weight: 700; color: #1e293b; margin: 1mm 0 0; }
.header-right { text-align: right; display: flex; flex-direction: column; align-items: flex-end; }
.right-icon-svg { width: 17mm; height: 13mm; margin-bottom: 1.5mm; }
.meta-num { font-size: 9.5pt; font-weight: 800; color: #111827; }
.meta-date { font-size: 9pt; color: #334155; margin-top: 0.5mm; }
h1.report-title {
  text-align: center;
  font-size: 11.5pt;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.3pt;
  color: #111827;
  margin: 2mm 0 4.5mm;
}
h2.section-heading {
  font-size: 10pt;
  font-weight: 800;
  text-transform: uppercase;
  color: #111827;
  margin: 5mm 0 2mm;
  break-after: avoid;
}
table.info-table, table.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 3.5mm;
  font-size: 8.8pt;
}
table.info-table th, table.info-table td {
  border: 0.7pt solid #cbd5e1;
  padding: 1.4mm 2mm;
  vertical-align: top;
}
table.info-table th.subhead {
  background: #f1f5f9;
  text-align: left;
  font-weight: 800;
  font-size: 8.6pt;
  text-transform: uppercase;
  color: #0f172a;
}
table.info-table td.lbl {
  background: #f8fafc;
  font-weight: 700;
  width: 22%;
  color: #1e293b;
}
table.data-table thead { display: table-header-group; }
table.data-table tr { break-inside: avoid; }
table.data-table th {
  background: #f1f5f9;
  border-top: 1pt solid #64748b;
  border-bottom: 1pt solid #64748b;
  padding: 1.5mm 2mm;
  text-align: left;
  font-weight: 800;
  color: #0f172a;
}
table.data-table td {
  border-bottom: 0.6pt solid #cbd5e1;
  padding: 1.5mm 2mm;
  vertical-align: top;
  overflow-wrap: anywhere;
}
table.data-table tbody tr:last-child td { border-bottom: 1pt solid #64748b; }
.bold-cell { font-weight: 700; color: #0f172a; }
.center-cell { text-align: center; }
.empty-cell { text-align: center; color: #64748b; font-style: italic; padding: 3mm !important; }
.badge { display: inline-block; font-size: 7.8pt; font-weight: 800; text-transform: uppercase; }
.badge-ok { color: #0f172a; }
.badge-obs { color: #b45309; }
.badge-na { color: #64748b; }

.ev-pair-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 3mm 0;
  margin: 0 -3mm 4mm;
  width: calc(100% + 6mm);
  break-inside: avoid;
}
.ev-cell {
  width: 50%;
  border: 0.8pt solid #94a3b8;
  vertical-align: top;
  background: #ffffff;
  padding: 0;
}
.ev-empty { border: 0; background: transparent; }
.ev-head {
  background: #f1f5f9;
  border-bottom: 0.7pt solid #94a3b8;
  padding: 1.5mm 2.2mm;
  font-weight: 800;
  font-size: 8.8pt;
  color: #0f172a;
}
.ev-photo-box {
  position: relative;
  height: 58mm;
  background: #e2e8f0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ev-photo-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.ev-placeholder {
  color: #64748b;
  font-size: 8.5pt;
  font-style: italic;
}
.ev-stamp {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.82);
  color: #f8fafc;
  font-family: Consolas, "Courier New", monospace;
  font-size: 6.6pt;
  line-height: 1.3;
  padding: 1.4mm 2mm;
}
.ev-caption {
  padding: 1.8mm 2.2mm;
  font-size: 8.5pt;
  color: #1e293b;
  border-top: 0.6pt solid #cbd5e1;
  min-height: 11mm;
}

.obs-box {
  border: 0.8pt solid #94a3b8;
  margin-bottom: 4mm;
  break-inside: avoid;
}
.obs-box-head {
  background: #f1f5f9;
  border-bottom: 0.7pt solid #94a3b8;
  padding: 1.4mm 2.2mm;
  font-weight: 800;
  font-size: 8.6pt;
  text-transform: uppercase;
}
.obs-box-body {
  padding: 2.5mm;
  min-height: 14mm;
  font-size: 8.8pt;
  white-space: pre-wrap;
}
.legal-note {
  font-size: 9pt;
  color: #111827;
  margin: 3mm 0 8mm;
  line-height: 1.45;
  break-inside: avoid;
}
.signatures-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14mm;
  margin-top: 6mm;
  break-inside: avoid;
}
.sig-col {
  text-align: center;
  font-size: 8.8pt;
}
.sig-img-wrap {
  height: 18mm;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-bottom: 1mm;
}
.sig-img-wrap img {
  max-height: 17mm;
  max-width: 55mm;
  object-fit: contain;
}
.sig-line {
  border-top: 0.9pt solid #111827;
  padding-top: 1.5mm;
  font-weight: 800;
  text-transform: uppercase;
  font-size: 8.6pt;
}
.sig-meta {
  margin-top: 1mm;
  color: #1e293b;
  line-height: 1.45;
}
.sig-left-align {
  text-align: left;
  padding-left: 4mm;
}
.doc-footer-preview {
  margin-top: 10mm;
  padding-top: 2mm;
  border-top: 0.6pt solid #cbd5e1;
  display: flex;
  justify-content: space-between;
  font-size: 8pt;
  color: #64748b;
}
@media print {
  html, body { width: auto; min-height: 0; background: #ffffff; margin: 0; padding: 0; }
  .doc-footer-preview { display: none; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${e(fileTitle)}</title><style>${css}</style></head><body>
${hideWatermark ? '' : (watermark ? `<img class="watermark" alt="" src="${watermark}">` : WATERMARK_SVG)}
<main>
  <header class="doc-header">
    <div class="header-left">
      ${logo ? `<img class="brand-img" alt="Logo SERYVER" src="${logo}">` : LEFT_LOGO_SVG}
      <p class="slogan">${e(emp.eslogan || 'Portones Automáticos y estructuras metálicas')}</p>
    </div>
    <div class="header-right">
      ${RIGHT_ICON_SVG}
      <div class="meta-num">Informe N.°: ${e(report.numero || 'SG-IT-2026-0001')}</div>
      <div class="meta-date">Fecha de Emisión: ${e(report.fechaEmision || '')}</div>
    </div>
  </header>

  <h1 class="report-title">${e(docTitle)}</h1>

  <h2 class="section-heading">1. DATOS DE LA EMPRESA, CLIENTE Y LUGAR DE INSTALACIÓN</h2>
  <table class="info-table">
    <tbody>
      <tr><th colspan="4" class="subhead">EMPRESA EJECUTORA</th></tr>
      <tr>
        <td class="lbl">Razón Social</td><td>${e(emp.razonSocial || 'Seryver G&G S.A.C.')}</td>
        <td class="lbl">RUC</td><td>${e(emp.ruc || '20614510421')}</td>
      </tr>
      <tr>
        <td class="lbl">Responsable Técnico</td><td>${e(emp.responsableTecnico || '—')}</td>
        <td class="lbl">Teléfonos</td><td>${e(emp.telefonos || '928 848 576 / 902 874 946')}</td>
      </tr>
      <tr>
        <td class="lbl">Correo / Web</td><td>${e(emp.correoWeb || '—')}</td>
        <td class="lbl">Técnicos de Campo</td><td>${e(emp.tecnicosCampo || '—')}</td>
      </tr>
    </tbody>
  </table>

  <table class="info-table">
    <tbody>
      <tr><th colspan="4" class="subhead">CLIENTE, OBRA Y EJECUCIÓN</th></tr>
      <tr>
        <td class="lbl">Cliente / Razón Social</td><td>${e(cli.nombre || '—')}</td>
        <td class="lbl">DNI / RUC</td><td>${e(cli.dniRuc || '—')}</td>
      </tr>
      <tr>
        <td class="lbl">Contacto / Teléfono</td><td>${e(cli.contactoTelefono || '—')}</td>
        <td class="lbl">Ref. Cotización</td><td>${e(cli.refCotizacion || '—')}</td>
      </tr>
      <tr>
        <td class="lbl">Inicio de Obra</td><td>${e(cli.inicioObra || '—')}</td>
        <td class="lbl">Término y Entrega</td><td>${e(cli.terminoEntrega || '—')}</td>
      </tr>
      <tr>
        <td class="lbl">Lugar de Instalación</td><td colspan="3">${e(cli.lugarInstalacion || '—')}</td>
      </tr>
      <tr>
        <td class="lbl">Lugar de Referencia</td><td>${e(cli.lugarReferencia || '—')}</td>
        <td class="lbl">Tipo de Servicio</td><td>${e(cli.tipoServicio || 'Instalación')}</td>
      </tr>
    </tbody>
  </table>

  <h2 class="section-heading">2. VERIFICACIÓN DIMENSIONAL Y CONDICIONES DEL VANO</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:26%">Parámetro</th>
        <th style="width:24%">Medición</th>
        <th style="width:15%;text-align:center">Estado</th>
        <th style="width:35%">Observación Técnica</th>
      </tr>
    </thead>
    <tbody>${vanoRows}</tbody>
  </table>

  <h2 class="section-heading">3. IMPERFECCIONES PREEXISTENTES Y DESLINDE DE RESPONSABILIDAD</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:9%;text-align:center">Cód.</th>
        <th style="width:17%">Zona / Elemento</th>
        <th style="width:36%">Imperfección Detectada Antes de Iniciar</th>
        <th style="width:10%;text-align:center">Nivel</th>
        <th style="width:28%">Acción / Deslinde</th>
      </tr>
    </thead>
    <tbody>${defectRows}</tbody>
  </table>

  <h2 class="section-heading">4. EQUIPOS, MATERIALES Y TRABAJOS EJECUTADOS</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:8%;text-align:center">Ítem</th>
        <th style="width:20%">Componente</th>
        <th style="width:44%">Especificación Técnica</th>
        <th style="width:16%;text-align:center">N.° Serie / Lote</th>
        <th style="width:12%;text-align:center">Cant.</th>
      </tr>
    </thead>
    <tbody>${workRows}</tbody>
  </table>

  <h2 class="section-heading">5. REGISTRO DE TRAZABILIDAD FOTOGRÁFICA (HORA, FECHA Y GPS)</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:11%;text-align:center">Cód.</th>
        <th style="width:16%">Etapa</th>
        <th style="width:26%">Fecha y Hora (UTC-05)</th>
        <th style="width:47%">Referencia</th>
      </tr>
    </thead>
    <tbody>${traceRows || '<tr><td colspan="4" class="empty-cell">Sin evidencias fotográficas registradas.</td></tr>'}</tbody>
  </table>

  <h2 class="section-heading">6. EVIDENCIAS FOTOGRÁFICAS (ANTES, IMPERFECCIONES Y DESPUÉS)</h2>
  ${evidenceGridHtml || '<p class="empty-cell">No se adjuntaron fotografías.</p>'}

  <h2 class="section-heading">7. CONTROL DE CALIDAD Y PRUEBAS OPERATIVAS</h2>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width:8%;text-align:center">N.°</th>
        <th style="width:44%">Ítem Verificado</th>
        <th style="width:16%;text-align:center">Resultado</th>
        <th style="width:32%">Observación</th>
      </tr>
    </thead>
    <tbody>${qaRows}</tbody>
  </table>

  <h2 class="section-heading">8. OBSERVACIONES Y CONFORMIDAD DE ENTREGA</h2>
  <div class="obs-box">
    <div class="obs-box-head">OBSERVACIONES DEL CLIENTE (OPCIONAL)</div>
    <div class="obs-box-body">${e(report.observacionesCliente || '')}</div>
  </div>

  <p class="legal-note">${e(report.clausulaConformidad || 'Mediante la firma al pie, el cliente recibe conforme el portón seccional operativo y toma conocimiento de las imperfecciones previas registradas en la Sección 3 y evidenciadas en la Sección 6.')}</p>

  <section class="signatures-grid">
    <div class="sig-col">
      <div class="sig-img-wrap">
        ${firmaEmpresa ? `<img src="${firmaEmpresa}" alt="Firma Empresa">` : ''}
      </div>
      <div class="sig-line">POR LA EMPRESA EJECUTORA</div>
      <div class="sig-meta">
        <div>${e(emp.firmanteNombre || 'Santos Ysabel Godos Peña')}</div>
        <div>${e(emp.firmanteCargo || 'Gerente General — Seryver G&G S.A.C.')}</div>
        <div>Tel.: ${e(emp.firmanteTel || '902 874 946')} &nbsp;|&nbsp; Fecha: ${e(report.fechaFirma || '___/___/2026')}</div>
      </div>
    </div>
    <div class="sig-col">
      <div class="sig-img-wrap">
        ${firmaCliente ? `<img src="${firmaCliente}" alt="Firma Cliente">` : ''}
      </div>
      <div class="sig-line">POR EL CLIENTE (CONFORME)</div>
      <div class="sig-meta sig-left-align">
        <div>Nombre: ${e(cli.nombre || '____________________________')}</div>
        <div>DNI / RUC: ${e(cli.dniRuc || '_________________________')}</div>
        <div>Fecha y Hora: ${e(cli.terminoEntrega || '___/___/2026 __:__ h')}</div>
      </div>
    </div>
  </section>

  <footer class="doc-footer-preview">
    <span>Seryver G&amp;G S.A.C. — Registro Técnico y Evidencia Fotográfica · RUC ${e(emp.ruc || '20614510421')}</span>
    <span>${e(report.numero || '')} · ${e(report.revision || 'Rev. 01')}</span>
  </footer>
</main>
</body></html>`;

  return { html, title: fileTitle, paper: { width: 210, height: 297, native: 'A4' } };
}
