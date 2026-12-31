import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Camera, Upload, Plus, Trash2, CheckCircle, FileText, Printer, Save, MapPin, PenTool, ClipboardCheck, ShieldAlert, Wrench, Eye, FolderOpen, Download
} from 'lucide-react';
import {
  TECHNICAL_REPORTS_STORAGE_KEY, REPORT_TYPES, SERVICE_TYPES, QUICK_DEFECT_PRESETS, EVIDENCE_STAGES, createBlankTechnicalReport, generateReportNumber
} from '../config/technicalReportDefaults';
import { renderTechnicalReportDocument } from '../../shared/technicalReportDocument.mjs';
import { compressImageFile } from '../utils/gatePromptBuilder';

const formatStampDateTime = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss} (UTC-05)`;
};

function requestCurrentGps() {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve('');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        const acc = Math.round(pos.coords.accuracy || 0);
        const latDir = Number(lat) >= 0 ? 'N' : 'S';
        const lngDir = Number(lng) >= 0 ? 'E' : 'O';
        resolve(`${Math.abs(Number(lat))}° ${latDir}, ${Math.abs(Number(lng))}° ${lngDir} [±${acc} m]`);
      },
      () => resolve(''),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
    );
  });
}

function SignaturePad({ label, value, onChange }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  };

  const startDraw = (e) => {
    drawing.current = true;
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPoint(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const draw = (e) => {
    if (!drawing.current) return;
    if (e.cancelable) e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(canvasRef.current.toDataURL('image/png'));
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (canvas) canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    onChange(null);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 600, 0.9);
      onChange(dataUrl);
    } catch { /* ignore */ }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
          <PenTool size={14} className="text-[#066a9e]" /> {label}
        </span>
        <div className="flex items-center gap-1.5">
          <label className="cursor-pointer text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100">
            Subir PNG
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          </label>
          <button type="button" onClick={clearPad} className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-red-600 hover:bg-red-50">
            Limpiar
          </button>
        </div>
      </div>

      {value ? (
        <div className="bg-white border border-slate-200 rounded-xl p-2 flex items-center justify-center h-28">
          <img src={value} alt={label} className="max-h-24 object-contain" />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={420}
          height={130}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          className="w-full h-28 bg-white border-2 border-dashed border-slate-300 rounded-xl touch-none cursor-crosshair"
        />
      )}
      <p className="text-[10px] text-slate-400 text-center">Firma con el dedo o mouse en el recuadro (o déjalo vacío para firmar en papel).</p>
    </div>
  );
}

const loadSavedReports = () => {
  try {
    const raw = localStorage.getItem(TECHNICAL_REPORTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function TechnicalReportBuilder({ clients = [], history = [], pdfConfig = {}, onBack, showToast }) {
  const [savedReports, setSavedReports] = useState(loadSavedReports);
  const [report, setReport] = useState(() => createBlankTechnicalReport('instalacion'));
  const [step, setStep] = useState('datos'); // datos | vano | trabajos | evidencias | firmas | preview
  const [showHistory, setShowHistory] = useState(false);

  // Preview A4 auto-scale para celular
  const previewFrameRef = useRef(null);
  const previewWrapRef = useRef(null);
  const [previewHeight, setPreviewHeight] = useState(1400);
  const [containerWidth, setContainerWidth] = useState(0);
  const [fitMobile, setFitMobile] = useState(true);

  useEffect(() => {
    if (step !== 'preview') return;
    const el = previewWrapRef.current;
    if (!el || typeof window === 'undefined') return;
    const updateWidth = () => setContainerWidth(el.clientWidth || window.innerWidth || 0);
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [step]);

  const printable = useMemo(() => {
    try {
      return renderTechnicalReportDocument({ report, pdfConfig });
    } catch (err) {
      return { error: err.message };
    }
  }, [report, pdfConfig]);

  const persistReports = (nextList) => {
    setSavedReports(nextList);
    try {
      localStorage.setItem(TECHNICAL_REPORTS_STORAGE_KEY, JSON.stringify(nextList.slice(0, 25)));
    } catch {
      showToast?.('El informe tiene muchas fotos pesadas para caché local; expórtalo a PDF para conservarlo.', 'info');
    }
  };

  const handleSaveReport = () => {
    const updated = { ...report, updatedAt: new Date().toISOString() };
    setReport(updated);
    const next = [updated, ...savedReports.filter(r => r.id !== updated.id)];
    persistReports(next);
    showToast?.(`Informe ${updated.numero} guardado en este dispositivo.`, 'success');
  };

  const handleNewReport = (typeId = 'instalacion') => {
    setReport(createBlankTechnicalReport(typeId));
    setStep('datos');
    setShowHistory(false);
    showToast?.('Nuevo informe técnico listo.', 'info');
  };

  const handleChangeReportType = (typeId) => {
    const nextNum = generateReportNumber(typeId);
    setReport(prev => ({
      ...prev,
      reportTypeId: typeId,
      numero: nextNum,
      cliente: {
        ...prev.cliente,
        tipoServicio: typeId === 'instalacion' ? 'Desmontaje e Instalación' : typeId === 'mantenimiento_preventivo' ? 'Mantenimiento Preventivo' : 'Mantenimiento Correctivo'
      }
    }));
  };

  const handleImportFromQuote = (quoteId) => {
    const q = history.find(h => String(h.id) === String(quoteId));
    if (!q) return;
    setReport(prev => ({
      ...prev,
      cliente: {
        ...prev.cliente,
        nombre: q.cliente?.nombre || prev.cliente.nombre,
        dniRuc: q.cliente?.ruc || prev.cliente.dniRuc,
        contactoTelefono: [q.cliente?.contacto, q.cliente?.telefono].filter(Boolean).join(' — ') || prev.cliente.contactoTelefono,
        lugarInstalacion: q.cliente?.direccion || prev.cliente.lugarInstalacion,
        refCotizacion: q.numero || prev.cliente.refCotizacion
      }
    }));
    showToast?.(`Datos importados desde cotización ${q.numero}.`, 'success');
  };

  // --- Handlers Sección 2: Vano ---
  const updateVano = (id, field, value) => {
    setReport(prev => ({
      ...prev,
      verificacionVano: prev.verificacionVano.map(row => row.id === id ? { ...row, [field]: value } : row)
    }));
  };

  // --- Handlers Sección 3: Imperfecciones ---
  const addDefect = (preset = null) => {
    setReport(prev => {
      const nextIdx = prev.imperfecciones.length + 1;
      const item = {
        id: crypto.randomUUID(),
        codigo: `H-${String(nextIdx).padStart(2, '0')}`,
        zona: preset?.zona || '',
        imperfeccion: preset?.imperfeccion || '',
        nivel: preset?.nivel || 'Media',
        accion: preset?.accion || ''
      };
      return { ...prev, imperfecciones: [...prev.imperfecciones, item] };
    });
  };
  const updateDefect = (id, field, value) => {
    setReport(prev => ({
      ...prev,
      imperfecciones: prev.imperfecciones.map(row => row.id === id ? { ...row, [field]: value } : row)
    }));
  };
  const removeDefect = (id) => {
    setReport(prev => ({
      ...prev,
      imperfecciones: prev.imperfecciones.filter(r => r.id !== id).map((r, i) => ({ ...r, codigo: `H-${String(i + 1).padStart(2, '0')}` }))
    }));
  };

  // --- Handlers Sección 4: Trabajos ---
  const addWorkItem = () => {
    setReport(prev => ({
      ...prev,
      trabajos: [...prev.trabajos, { id: crypto.randomUUID(), componente: '', especificacion: '', serieLote: '', cantidad: '1 und.' }]
    }));
  };
  const updateWorkItem = (id, field, value) => {
    setReport(prev => ({
      ...prev,
      trabajos: prev.trabajos.map(row => row.id === id ? { ...row, [field]: value } : row)
    }));
  };
  const removeWorkItem = (id) => {
    setReport(prev => ({ ...prev, trabajos: prev.trabajos.filter(r => r.id !== id) }));
  };

  // --- Handlers Sección 5 & 6: Evidencias Fotográficas (con auto-GPS y sello de hora) ---
  const addEvidenceSlot = () => {
    setReport(prev => {
      const nextNum = prev.evidencias.length + 1;
      return {
        ...prev,
        evidencias: [
          ...prev.evidencias,
          {
            id: crypto.randomUUID(),
            codigo: `EV-${String(nextNum).padStart(2, '0')}`,
            etapa: 'Adicional',
            titulo: `Evidencia Adicional ${nextNum}`,
            fechaHora: '',
            gps: '',
            ubicacion: prev.cliente.lugarInstalacion || '',
            descripcion: '',
            foto: null
          }
        ]
      };
    });
  };
  const updateEvidence = (id, patch) => {
    setReport(prev => ({
      ...prev,
      evidencias: prev.evidencias.map(ev => ev.id === id ? { ...ev, ...patch } : ev)
    }));
  };
  const removeEvidence = (id) => {
    setReport(prev => ({
      ...prev,
      evidencias: prev.evidencias.filter(ev => ev.id !== id).map((ev, i) => ({ ...ev, codigo: `EV-${String(i + 1).padStart(2, '0')}` }))
    }));
  };
  const handleEvidencePhoto = (evId) => async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const [compressed, gps] = await Promise.all([
        compressImageFile(file, 1024, 0.82),
        requestCurrentGps()
      ]);
      const stamp = formatStampDateTime();
      updateEvidence(evId, {
        foto: compressed,
        fechaHora: stamp,
        gps: gps || undefined,
        ubicacion: report.cliente.lugarInstalacion || ''
      });
      showToast?.('Foto cargada con sello automático de fecha y hora.', 'success');
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  // --- Handlers Sección 7: Control de Calidad ---
  const updateQa = (id, field, value) => {
    setReport(prev => ({
      ...prev,
      controlCalidad: prev.controlCalidad.map(row => row.id === id ? { ...row, [field]: value } : row)
    }));
  };
  const markAllQaConforme = () => {
    setReport(prev => ({
      ...prev,
      controlCalidad: prev.controlCalidad.map(row => ({ ...row, resultado: 'CONFORME' }))
    }));
    showToast?.('Todos los puntos de control marcados como CONFORME.', 'success');
  };

  // --- Impresión / Exportación PDF y Markdown ---
  const handlePrintPdf = () => {
    const frameWin = previewFrameRef.current?.contentWindow;
    if (!frameWin) {
      showToast?.('Abre primero la vista previa PDF.', 'info');
      return;
    }
    frameWin.focus();
    frameWin.print();
  };

  const handleExportMarkdown = () => {
    const typeObj = REPORT_TYPES.find(t => t.id === report.reportTypeId) || REPORT_TYPES[0];
    const md = [
      `# ${typeObj.title}`,
      `**Informe N.°:** ${report.numero} | **Fecha:** ${report.fechaEmision}`,
      `**Empresa:** ${report.empresa.razonSocial} (RUC ${report.empresa.ruc})`,
      `**Cliente:** ${report.cliente.nombre} (${report.cliente.dniRuc})`,
      `**Lugar:** ${report.cliente.lugarInstalacion}`,
      '',
      '## 2. Verificación Dimensional',
      ...report.verificacionVano.map(v => `- **${v.parametro}:** ${v.medicion || '—'} [${v.estado}] — ${v.observacion}`),
      '',
      '## 3. Imperfecciones Preexistentes',
      ...(report.imperfecciones.length ? report.imperfecciones.map(h => `- **${h.codigo} (${h.zona}):** ${h.imperfeccion} [${h.nivel}] → ${h.accion}`) : ['- Ninguna registrada.']),
      '',
      '## 4. Equipos y Trabajos',
      ...report.trabajos.map((t, i) => `- **${String(i + 1).padStart(2, '0')} ${t.componente}:** ${t.especificacion} (Serie: ${t.serieLote || 'N/A'}, Cant: ${t.cantidad})`),
      '',
      '## 5 y 6. Evidencias Fotográficas',
      ...report.evidencias.filter(ev => ev.foto || ev.descripcion).map(ev => `- **${ev.codigo} (${ev.etapa}):** ${ev.titulo} — ${ev.fechaHora || 'Sin hora'} — ${ev.descripcion}`),
      '',
      '## 7. Control de Calidad',
      ...report.controlCalidad.map((q, i) => `- **${String(i + 1).padStart(2, '0')} ${q.item}:** ${q.resultado} — ${q.observacion}`),
      '',
      '## 8. Observaciones del Cliente',
      report.observacionesCliente || 'Sin observaciones adicionales.'
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Informe_${report.numero}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const paperPx = Math.round((210 * 96) / 25.4);
  const availablePx = containerWidth > 0 ? Math.max(250, containerWidth - 16) : paperPx;
  const isCompactScreen = containerWidth > 0 && availablePx < paperPx;
  const scale = fitMobile && isCompactScreen ? Math.max(0.32, Math.min(1, availablePx / paperPx)) : 1;

  const photosCount = report.evidencias.filter(ev => ev.foto).length;

  const STEPS = [
    { id: 'datos', label: '1. Datos', icon: FileText },
    { id: 'vano', label: '2. Vano', icon: ShieldAlert },
    { id: 'trabajos', label: '3. Trabajos', icon: Wrench },
    { id: 'evidencias', label: `4. Fotos (${photosCount})`, icon: Camera },
    { id: 'firmas', label: '5. Firmas', icon: PenTool },
    { id: 'preview', label: 'Ver PDF', icon: Eye }
  ];

  return (
    <div className="min-h-dvh bg-[#F6F7F9] text-slate-900">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 pb-12">
        {/* Cabecera limpia del módulo */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button onClick={onBack} className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0 active:scale-95 transition-transform" title="Volver al Hub">
                <ArrowLeft size={19} />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
                  <ClipboardCheck size={20} className="text-[#066a9e] shrink-0" /> Informes Técnicos PDF
                </h2>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#066a9e] border border-sky-200">
                  {report.numero}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Llena solo los campos clave en obra, toma fotos con sello de hora/GPS y exporta el informe oficial SERYVER.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setShowHistory(v => !v)} className="px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5">
              <FolderOpen size={14} /> Guardados ({savedReports.length})
            </button>
            <button type="button" onClick={handleSaveReport} className="px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform">
              <Save size={14} /> Guardar
            </button>
            <button type="button" onClick={() => setStep('preview')} className="px-4 py-2 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform">
              <Eye size={14} /> Previsualizar PDF
            </button>
          </div>
        </div>

        {/* Panel de Informes Guardados */}
        {showHistory && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3 animate-slide-down print:hidden">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800">Historial de Informes Técnicos</h3>
              <button type="button" onClick={() => handleNewReport('instalacion')} className="text-xs font-bold text-[#066a9e] hover:underline">
                + Crear Nuevo Informe
              </button>
            </div>
            {savedReports.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">Aún no has guardado informes en este dispositivo.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {savedReports.map(r => (
                  <div key={r.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                    <div className="min-w-0 cursor-pointer flex-1" onClick={() => { setReport(r); setShowHistory(false); setStep('datos'); }}>
                      <p className="font-bold text-xs text-slate-900 truncate">{r.numero} · {r.cliente?.nombre || 'Sin cliente'}</p>
                      <p className="text-[11px] text-slate-500 truncate">{r.cliente?.tipoServicio} · {r.fechaEmision}</p>
                    </div>
                    <button type="button" onClick={() => persistReports(savedReports.filter(x => x.id !== r.id))} className="p-1.5 text-slate-400 hover:text-red-600">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navegación por pasos (rápida en móvil) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 print:hidden">
          {STEPS.map(s => {
            const Icon = s.icon;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all active:scale-95 ${active ? 'bg-[#066a9e] text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
              >
                <Icon size={14} /> {s.label}
              </button>
            );
          })}
        </div>

        {/* ===== PASO 1: DATOS GENERALES ===== */}
        {step === 'datos' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Tipo de Informe y Autocompletado</h3>
                {history.length > 0 && (
                  <select
                    defaultValue=""
                    onChange={(e) => { if (e.target.value) handleImportFromQuote(e.target.value); e.target.value = ''; }}
                    className="text-xs border border-sky-200 bg-sky-50 text-sky-900 font-semibold rounded-xl px-3 py-2 outline-none"
                  >
                    <option value="">Importar cliente desde Cotización…</option>
                    {history.slice(0, 20).map(h => (
                      <option key={h.id} value={h.id}>{h.numero} — {h.cliente?.nombre}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {REPORT_TYPES.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleChangeReportType(t.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${report.reportTypeId === t.id ? 'border-[#066a9e] bg-sky-50 ring-2 ring-sky-200' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">{t.label}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">Código {t.prefix}-XXXX</p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">N.° de Informe</label>
                  <input value={report.numero} onChange={e => setReport({ ...report, numero: e.target.value })} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono font-bold" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Fecha de Emisión</label>
                  <input value={report.fechaEmision} onChange={e => setReport({ ...report, fechaEmision: e.target.value })} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Tipo de Servicio</label>
                  <select value={report.cliente.tipoServicio} onChange={e => setReport({ ...report, cliente: { ...report.cliente, tipoServicio: e.target.value } })} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm bg-white">
                    {SERVICE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Datos del Cliente y Lugar de Obra</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Cliente / Razón Social</label>
                  <input list="report-clients" value={report.cliente.nombre} onChange={e => setReport({ ...report, cliente: { ...report.cliente, nombre: e.target.value } })} placeholder="Ej: Familia Mendoza Ríos" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                  <datalist id="report-clients">{clients.map((c, i) => <option key={i} value={c.nombre} />)}</datalist>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">DNI / RUC</label>
                  <input value={report.cliente.dniRuc} onChange={e => setReport({ ...report, cliente: { ...report.cliente, dniRuc: e.target.value } })} placeholder="Ej: 42XXXXXX" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Contacto / Teléfono</label>
                  <input value={report.cliente.contactoTelefono} onChange={e => setReport({ ...report, cliente: { ...report.cliente, contactoTelefono: e.target.value } })} placeholder="Ej: Sr. Luis Mendoza — 999 888 777" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Ref. Cotización</label>
                  <input value={report.cliente.refCotizacion} onChange={e => setReport({ ...report, cliente: { ...report.cliente, refCotizacion: e.target.value } })} placeholder="Ej: COT-2026-0112" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Lugar de Instalación (Dirección)</label>
                  <input value={report.cliente.lugarInstalacion} onChange={e => setReport({ ...report, cliente: { ...report.cliente, lugarInstalacion: e.target.value } })} placeholder="Ej: Calle San Martín 456, Urb. Santa Rosa, Sullana, Piura" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Lugar de Referencia</label>
                  <input value={report.cliente.lugarReferencia} onChange={e => setReport({ ...report, cliente: { ...report.cliente, lugarReferencia: e.target.value } })} placeholder="Ej: Frente al parque principal" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Inicio de Obra</label>
                    <input value={report.cliente.inicioObra} onChange={e => setReport({ ...report, cliente: { ...report.cliente, inicioObra: e.target.value } })} className="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Término / Entrega</label>
                    <input value={report.cliente.terminoEntrega} onChange={e => setReport({ ...report, cliente: { ...report.cliente, terminoEntrega: e.target.value } })} className="w-full border border-slate-300 rounded-xl p-2.5 text-xs" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">Equipo Técnico SERYVER</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Responsable Técnico</label>
                  <input value={report.empresa.responsableTecnico} onChange={e => setReport({ ...report, empresa: { ...report.empresa, responsableTecnico: e.target.value } })} placeholder="Ej: Guido García" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Técnicos de Campo</label>
                  <input value={report.empresa.tecnicosCampo} onChange={e => setReport({ ...report, empresa: { ...report.empresa, tecnicosCampo: e.target.value } })} placeholder="Ej: Carlos Pérez, Juan López" className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button type="button" onClick={() => setStep('vano')} className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold">
                  Siguiente: Verificación del Vano →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== PASO 2: VANO E IMPERFECCIONES ===== */}
        {step === 'vano' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">2. Verificación Dimensional y Condiciones del Vano</h3>
              <div className="space-y-2.5">
                {report.verificacionVano.map(row => (
                  <div key={row.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
                    <div className="md:col-span-3 font-bold text-xs text-slate-800">{row.parametro}</div>
                    <div className="md:col-span-3">
                      <input
                        value={row.medicion}
                        onChange={e => updateVano(row.id, 'medicion', e.target.value)}
                        placeholder="Ej: 4.00 m"
                        className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white font-semibold"
                      />
                    </div>
                    <div className="md:col-span-2 flex gap-1">
                      {['CONFORME', 'OBSERVADO'].map(st => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => updateVano(row.id, 'estado', st)}
                          className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition-all ${row.estado === st ? (st === 'OBSERVADO' ? 'bg-amber-500 text-white border-amber-500' : 'bg-emerald-600 text-white border-emerald-600') : 'bg-white text-slate-500 border-slate-200'}`}
                        >
                          {st === 'CONFORME' ? 'OK' : 'OBS'}
                        </button>
                      ))}
                    </div>
                    <div className="md:col-span-4">
                      <input
                        value={row.observacion}
                        onChange={e => updateVano(row.id, 'observacion', e.target.value)}
                        placeholder="Observación técnica..."
                        className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">3. Imperfecciones Preexistentes y Deslinde</h3>
                  <p className="text-xs text-slate-500">Toca un botón rápido para agregar hallazgos frecuentes antes de iniciar la obra:</p>
                </div>
                <button type="button" onClick={() => addDefect()} className="px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center gap-1">
                  <Plus size={14} /> Hallazgo Manual
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {QUICK_DEFECT_PRESETS.map(p => (
                  <button
                    key={p.zona}
                    type="button"
                    onClick={() => addDefect(p)}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 active:scale-95 transition-transform"
                  >
                    + {p.zona}
                  </button>
                ))}
              </div>

              {report.imperfecciones.length === 0 ? (
                <p className="text-xs text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Sin imperfecciones registradas. Si el vano tiene fisuras, salitre, desnivel o portón oxidado, tócalo arriba para dejar constancia legal.
                </p>
              ) : (
                <div className="space-y-3">
                  {report.imperfecciones.map(h => (
                    <div key={h.id} className="p-3 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-amber-900">{h.codigo}</span>
                        <div className="flex items-center gap-2">
                          <select value={h.nivel} onChange={e => updateDefect(h.id, 'nivel', e.target.value)} className="text-xs border border-amber-300 rounded-lg px-2 py-1 bg-white font-bold">
                            <option value="Alta">Nivel: Alta</option>
                            <option value="Media">Nivel: Media</option>
                            <option value="Baja">Nivel: Baja</option>
                          </select>
                          <button type="button" onClick={() => removeDefect(h.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input value={h.zona} onChange={e => updateDefect(h.id, 'zona', e.target.value)} placeholder="Zona / Elemento" className="border border-slate-300 rounded-lg p-2 text-xs bg-white font-bold" />
                        <input value={h.imperfeccion} onChange={e => updateDefect(h.id, 'imperfeccion', e.target.value)} placeholder="Imperfección detectada..." className="border border-slate-300 rounded-lg p-2 text-xs bg-white" />
                        <input value={h.accion} onChange={e => updateDefect(h.id, 'accion', e.target.value)} placeholder="Acción / Deslinde..." className="border border-slate-300 rounded-lg p-2 text-xs bg-white" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep('datos')} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">← Datos</button>
                <button type="button" onClick={() => setStep('trabajos')} className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold">Siguiente: Trabajos y Calidad →</button>
              </div>
            </div>
          </div>
        )}

        {/* ===== PASO 3: TRABAJOS Y CONTROL DE CALIDAD ===== */}
        {step === 'trabajos' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">4. Equipos, Materiales y Trabajos Ejecutados</h3>
                <button type="button" onClick={addWorkItem} className="px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center gap-1">
                  <Plus size={14} /> Agregar Ítem
                </button>
              </div>
              <div className="space-y-2.5">
                {report.trabajos.map((t, idx) => (
                  <div key={t.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <div className="md:col-span-3 flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-400">{String(idx + 1).padStart(2, '0')}</span>
                      <input value={t.componente} onChange={e => updateWorkItem(t.id, 'componente', e.target.value)} placeholder="Componente" className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white font-bold" />
                    </div>
                    <div className="md:col-span-5">
                      <input value={t.especificacion} onChange={e => updateWorkItem(t.id, 'especificacion', e.target.value)} placeholder="Especificación técnica..." className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white" />
                    </div>
                    <div className="md:col-span-2">
                      <input value={t.serieLote} onChange={e => updateWorkItem(t.id, 'serieLote', e.target.value)} placeholder="Serie / Lote" className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white font-mono" />
                    </div>
                    <div className="md:col-span-2 flex items-center gap-1.5">
                      <input value={t.cantidad} onChange={e => updateWorkItem(t.id, 'cantidad', e.target.value)} placeholder="Cant." className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white text-center font-bold" />
                      <button type="button" onClick={() => removeWorkItem(t.id)} className="text-slate-400 hover:text-red-500 p-1">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">7. Control de Calidad y Pruebas Operativas</h3>
                <button type="button" onClick={markAllQaConforme} className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                  <CheckCircle size={14} /> Marcar Todo CONFORME
                </button>
              </div>
              <div className="space-y-2">
                {report.controlCalidad.map((q, idx) => (
                  <div key={q.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <div className="md:col-span-5 text-xs font-semibold text-slate-800">
                      <span className="font-mono text-slate-400 mr-2">{String(idx + 1).padStart(2, '0')}</span>
                      {q.item}
                    </div>
                    <div className="md:col-span-3 flex gap-1">
                      {['CONFORME', 'OBSERVADO', 'N/A'].map(res => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => updateQa(q.id, 'resultado', res)}
                          className={`flex-1 py-1.5 px-1.5 rounded-lg text-[10px] font-extrabold border ${q.resultado === res ? (res === 'CONFORME' ? 'bg-emerald-600 text-white border-emerald-600' : res === 'OBSERVADO' ? 'bg-amber-500 text-white border-amber-500' : 'bg-slate-600 text-white border-slate-600') : 'bg-white text-slate-500 border-slate-200'}`}
                        >
                          {res === 'CONFORME' ? 'OK' : res === 'OBSERVADO' ? 'OBS' : 'N/A'}
                        </button>
                      ))}
                    </div>
                    <div className="md:col-span-4">
                      <input value={q.observacion} onChange={e => updateQa(q.id, 'observacion', e.target.value)} className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep('vano')} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">← Vano</button>
                <button type="button" onClick={() => setStep('evidencias')} className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold">Siguiente: Evidencias Fotográficas →</button>
              </div>
            </div>
          </div>
        )}

        {/* ===== PASO 4: EVIDENCIAS FOTOGRÁFICAS (SECCIONES 5 Y 6) ===== */}
        {step === 'evidencias' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">5 y 6. Evidencias Fotográficas + Trazabilidad Automática</h3>
                  <p className="text-xs text-slate-500">Al tomar o subir cada foto se genera automáticamente su código, fecha/hora y sello GPS en la Sección 5 y 6.</p>
                </div>
                <button type="button" onClick={addEvidenceSlot} className="px-4 py-2 rounded-full bg-[#066a9e] hover:bg-sky-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform">
                  <Plus size={15} /> Agregar Más Evidencias
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {report.evidencias.map((ev) => (
                  <div key={ev.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex flex-col">
                    <div className="px-3.5 py-2.5 bg-slate-900 text-white flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-mono font-black text-amber-400 shrink-0">{ev.codigo}</span>
                        <select
                          value={ev.etapa}
                          onChange={e => updateEvidence(ev.id, { etapa: e.target.value })}
                          className="text-xs bg-slate-800 text-white border border-slate-700 rounded-lg px-2 py-0.5 font-semibold"
                        >
                          {EVIDENCE_STAGES.map(st => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </div>
                      {report.evidencias.length > 1 && (
                        <button type="button" onClick={() => removeEvidence(ev.id)} className="text-slate-400 hover:text-red-400 p-1" title="Eliminar evidencia">
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    <div className="p-3 space-y-2.5 flex-1">
                      <input
                        value={ev.titulo}
                        onChange={e => updateEvidence(ev.id, { titulo: e.target.value })}
                        placeholder="Título de la evidencia (Ej: Portón Antiguo Antes)"
                        className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold bg-white"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                          <Camera size={14} /> Tomar Foto
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleEvidencePhoto(ev.id)} />
                        </label>
                        <label className="cursor-pointer bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                          <Upload size={14} /> Galería
                          <input type="file" accept="image/*" className="hidden" onChange={handleEvidencePhoto(ev.id)} />
                        </label>
                      </div>

                      {ev.foto ? (
                        <div className="relative rounded-xl overflow-hidden border border-slate-300 bg-slate-900">
                          <img src={ev.foto} alt={ev.codigo} className="w-full h-48 object-cover" />
                          <div className="absolute inset-x-0 bottom-0 bg-slate-950/80 text-white font-mono text-[10px] px-2.5 py-1.5 leading-tight">
                            {ev.fechaHora && <div>FECHA/HORA: {ev.fechaHora}</div>}
                            {ev.gps && <div>COORD. GPS: {ev.gps}</div>}
                            {(ev.ubicacion || report.cliente.lugarInstalacion) && <div className="truncate">UBICACION : {ev.ubicacion || report.cliente.lugarInstalacion}</div>}
                          </div>
                          <button type="button" onClick={() => updateEvidence(ev.id, { foto: null })} className="absolute top-2 right-2 bg-black/75 hover:bg-red-600 text-white p-1.5 rounded-full">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ) : (
                        <div className="h-32 rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-xs">
                          <Camera size={24} className="mb-1 opacity-40" />
                          <span>Sin foto adjunta</span>
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={ev.descripcion}
                        onChange={e => updateEvidence(ev.id, { descripcion: e.target.value })}
                        placeholder="Descripción técnica debajo de la foto..."
                        className="w-full border border-slate-300 rounded-xl p-2 text-xs bg-white resize-none"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={ev.fechaHora}
                          onChange={e => updateEvidence(ev.id, { fechaHora: e.target.value })}
                          placeholder="Fecha/Hora (auto)"
                          className="border border-slate-200 rounded-lg p-1.5 text-[11px] font-mono bg-white"
                        />
                        <div className="relative">
                          <MapPin size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            value={ev.gps}
                            onChange={e => updateEvidence(ev.id, { gps: e.target.value })}
                            placeholder="GPS (auto)"
                            className="w-full border border-slate-200 rounded-lg py-1.5 pl-6 pr-2 text-[11px] font-mono bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep('trabajos')} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">← Trabajos</button>
                <button type="button" onClick={() => setStep('firmas')} className="px-5 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold">Siguiente: Firmas y Conformidad →</button>
              </div>
            </div>
          </div>
        )}

        {/* ===== PASO 5: OBSERVACIONES Y FIRMAS ===== */}
        {step === 'firmas' && (
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-5 animate-fade-in">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">8. Observaciones y Conformidad de Entrega</h3>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Observaciones del Cliente (Opcional)</label>
              <textarea
                rows={3}
                value={report.observacionesCliente}
                onChange={e => setReport({ ...report, observacionesCliente: e.target.value })}
                placeholder="Deja en blanco si no hay observaciones adicionales..."
                className="w-full border border-slate-300 rounded-xl p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Firmante por la Empresa</label>
                <input value={report.empresa.firmanteNombre} onChange={e => setReport({ ...report, empresa: { ...report.empresa, firmanteNombre: e.target.value } })} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-semibold" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Cargo</label>
                <input value={report.empresa.firmanteCargo} onChange={e => setReport({ ...report, empresa: { ...report.empresa, firmanteCargo: e.target.value } })} className="w-full border border-slate-300 rounded-xl p-2.5 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SignaturePad label="Firma Empresa Ejecutora / Técnico" value={report.firmaEmpresa} onChange={(sig) => setReport(prev => ({ ...prev, firmaEmpresa: sig }))} />
              <SignaturePad label="Firma del Cliente (Conforme)" value={report.firmaCliente} onChange={(sig) => setReport(prev => ({ ...prev, firmaCliente: sig }))} />
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-2">
              <button type="button" onClick={() => setStep('evidencias')} className="px-4 py-2 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">← Evidencias</button>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleExportMarkdown} className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5">
                  <Download size={14} /> Exportar .MD
                </button>
                <button type="button" onClick={() => { handleSaveReport(); setStep('preview'); }} className="px-5 py-2.5 rounded-full bg-[#066a9e] hover:bg-sky-800 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md">
                  <Eye size={15} /> Guardar y Ver Informe PDF →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ===== PASO 6: PREVISUALIZACIÓN Y EXPORTACIÓN PDF A4 ===== */}
        {step === 'preview' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2 flex-wrap">
                <button type="button" onClick={() => setStep('firmas')} className="px-3.5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold">
                  ← Seguir Editando
                </button>
                {isCompactScreen && (
                  <button type="button" onClick={() => setFitMobile(v => !v)} className="px-3 py-2 rounded-full border border-slate-300 text-slate-700 text-xs font-bold">
                    {fitMobile ? 'Zoom 100%' : 'Ajustar a pantalla'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button type="button" onClick={handleExportMarkdown} className="px-3.5 py-2 rounded-full border border-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1.5">
                  <Download size={14} /> Descargar .MD
                </button>
                <button type="button" onClick={handlePrintPdf} className="px-5 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 shadow-md">
                  <Printer size={15} /> Imprimir / Guardar PDF
                </button>
              </div>
            </div>

            {printable.error ? (
              <div role="alert" className="p-4 rounded-xl bg-red-50 text-red-800 text-sm">{printable.error}</div>
            ) : (
              <div ref={previewWrapRef} className="w-full overflow-x-auto bg-slate-300 p-2 sm:p-4 rounded-2xl">
                <div style={scale < 1 ? { width: Math.round(paperPx * scale), height: Math.round(previewHeight * scale), margin: '0 auto', overflow: 'hidden' } : undefined}>
                  <iframe
                    ref={previewFrameRef}
                    title="Vista previa del Informe Técnico"
                    sandbox="allow-same-origin allow-modals"
                    srcDoc={printable.html}
                    onLoad={event => setPreviewHeight(Math.max(1000, event.currentTarget.contentDocument?.documentElement.scrollHeight || 1400))}
                    style={{
                      width: '210mm',
                      height: previewHeight,
                      border: 0,
                      display: 'block',
                      margin: scale < 1 ? 0 : '0 auto',
                      background: 'white',
                      transform: scale < 1 ? `scale(${scale})` : undefined,
                      transformOrigin: scale < 1 ? 'top left' : undefined
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
