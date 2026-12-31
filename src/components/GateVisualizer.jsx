import React, { useMemo, useState } from 'react';
import {
  Camera, Upload, Sparkles, Download, Share2, Code, RotateCcw, Check, AlertCircle, ArrowLeft, Image as ImageIcon, Trash2, MessageCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { DEFAULT_GATE_PROMPT_CONFIG, GATE_PROMPT_STORAGE_KEY } from '../config/gatePromptTemplates';
import {
  MAX_GENERATED_IMAGES, parsePromptConfigJson, buildGateVariantPrompts, buildWhatsappSummary, compressImageFile
} from '../utils/gatePromptBuilder';
import { whatsappUrl } from '../utils/business';

const getApiEndpoint = () => {
  if (typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol)) {
    return '/api/generate-gate-preview';
  }
  return 'https://coti-ya-gg.vercel.app/api/generate-gate-preview';
};

const loadStoredPromptConfig = () => {
  try {
    const raw = localStorage.getItem(GATE_PROMPT_STORAGE_KEY);
    if (!raw) return DEFAULT_GATE_PROMPT_CONFIG;
    return parsePromptConfigJson(raw);
  } catch {
    return DEFAULT_GATE_PROMPT_CONFIG;
  }
};

async function dataUrlToFile(dataUrl, filename) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: blob.type || 'image/png' });
}

export default function GateVisualizer({ onBack, showToast }) {
  const [promptConfig, setPromptConfig] = useState(loadStoredPromptConfig);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(loadStoredPromptConfig(), null, 2));
  const [showJsonEditor, setShowJsonEditor] = useState(false);
  const [showRefs, setShowRefs] = useState(false);
  const [jsonError, setJsonError] = useState('');

  // Fotos de entrada
  const [facadeImage, setFacadeImage] = useState(null);
  const [modelRefImage, setModelRefImage] = useState(null);
  const [colorRefImage, setColorRefImage] = useState(null);

  // Parámetros del portón
  const [gateTypeId, setGateTypeId] = useState(() => promptConfig.gateTypes[0]?.id || 'seccional');
  const [colorId, setColorId] = useState(() => promptConfig.panelColors[0]?.id || 'caoba_liso');
  const [widthMeters, setWidthMeters] = useState('3.10');
  const [heightMeters, setHeightMeters] = useState('2.20');
  const [extraIds, setExtraIds] = useState([]);
  const [customNote, setCustomNote] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Estado de generación IA
  const [generating, setGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [generatedImages, setGeneratedImages] = useState([]);
  const [comparingOriginal, setComparingOriginal] = useState(false);

  const selectedGate = useMemo(
    () => promptConfig.gateTypes.find(g => g.id === gateTypeId) || promptConfig.gateTypes[0],
    [promptConfig, gateTypeId]
  );
  const selectedColor = useMemo(
    () => promptConfig.panelColors.find(c => c.id === colorId) || promptConfig.panelColors[0],
    [promptConfig, colorId]
  );

  const variantPrompts = useMemo(() => {
    try {
      return buildGateVariantPrompts(promptConfig, {
        gateTypeId,
        colorId,
        widthMeters,
        heightMeters,
        extraIds,
        customNote,
        hasModelRef: Boolean(modelRefImage),
        hasColorRef: Boolean(colorRefImage)
      });
    } catch {
      return [];
    }
  }, [promptConfig, gateTypeId, colorId, widthMeters, heightMeters, extraIds, customNote, modelRefImage, colorRefImage]);

  const toggleExtra = (id) => {
    setExtraIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleImagePick = (setter, label) => async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setErrorMessage('');
      const compressed = await compressImageFile(file, 1280, 0.85);
      setter(compressed);
      showToast?.(`${label} cargada y optimizada para IA.`, 'success');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleApplyJson = () => {
    try {
      const parsed = parsePromptConfigJson(jsonText);
      setPromptConfig(parsed);
      setJsonText(JSON.stringify(parsed, null, 2));
      localStorage.setItem(GATE_PROMPT_STORAGE_KEY, JSON.stringify(parsed));
      setJsonError('');
      showToast?.('Plantilla JSON de prompts guardada correctamente.', 'success');
    } catch (err) {
      setJsonError(err.message);
    }
  };

  const handleResetJson = () => {
    setPromptConfig(DEFAULT_GATE_PROMPT_CONFIG);
    const formatted = JSON.stringify(DEFAULT_GATE_PROMPT_CONFIG, null, 2);
    setJsonText(formatted);
    localStorage.removeItem(GATE_PROMPT_STORAGE_KEY);
    setJsonError('');
    showToast?.('Plantilla JSON restaurada a valores oficiales SERYVER.', 'info');
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(promptConfig, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prompts_portones_seryver.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parsePromptConfigJson(text);
      setPromptConfig(parsed);
      setJsonText(JSON.stringify(parsed, null, 2));
      localStorage.setItem(GATE_PROMPT_STORAGE_KEY, JSON.stringify(parsed));
      setJsonError('');
      showToast?.('Archivo JSON importado y aplicado.', 'success');
    } catch (err) {
      setJsonError(err.message);
    }
  };

  const handleGenerate = async () => {
    if (!facadeImage) {
      setErrorMessage('Primero toma o sube una foto de la fachada del cliente.');
      return;
    }
    if (generating) return;

    setGenerating(true);
    setErrorMessage('');
    setStatusMessage('Generando 2 propuestas realistas preservando la fachada original… (puede tardar 15–35 segundos)');

    try {
      const response = await fetch(getApiEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facadeImage,
          modelReferenceImage: modelRefImage,
          colorSwatchImage: colorRefImage,
          preferredModel: promptConfig.preferredModel,
          fallbackModel: promptConfig.fallbackModel,
          variants: variantPrompts.slice(0, MAX_GENERATED_IMAGES)
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }

      if (!Array.isArray(data.images) || data.images.length === 0) {
        throw new Error('No se recibieron imágenes desde Gemini.');
      }

      setGeneratedImages(data.images.slice(0, MAX_GENERATED_IMAGES));
      setStatusMessage(`¡Listo! Se generaron ${data.images.length} propuestas realistas (límite máx. 2 fotos para cuidar tus tokens).`);
      showToast?.('Propuestas visuales generadas con éxito.', 'success');
    } catch (err) {
      setErrorMessage(err.message || 'No se pudo generar la visualización.');
      setStatusMessage('');
    } finally {
      setGenerating(false);
    }
  };

  const buildClientMessage = () => {
    const extrasLabels = (promptConfig.extras || [])
      .filter(ex => extraIds.includes(ex.id))
      .map(ex => ex.label);
    return buildWhatsappSummary({
      clientName,
      gateLabel: selectedGate?.label || 'Portón Automático',
      colorLabel: selectedColor?.label || 'Personalizado',
      widthMeters,
      heightMeters,
      extrasLabels
    });
  };

  const handleDownloadImage = (img, idx) => {
    const safeClient = (clientName || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
    const a = document.createElement('a');
    a.href = img.dataUrl;
    a.download = `SERYVER_Propuesta_${idx + 1}_${safeClient}.png`;
    a.click();
  };

  const handleOpenWhatsAppText = () => {
    const text = buildClientMessage();
    const digits = clientPhone.replace(/\D/g, '');
    if (digits.length >= 9) {
      const fullPhone = digits.length === 9 ? '51' + digits : digits;
      window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    } else {
      window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer');
    }
  };

  const handleShareFilesWhatsApp = async (imagesToShare) => {
    const text = buildClientMessage();
    try {
      if (navigator.share && navigator.canShare) {
        const safeClient = (clientName || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
        const files = await Promise.all(
          imagesToShare.map((img, i) => dataUrlToFile(img.dataUrl, `SERYVER_Propuesta_${i + 1}_${safeClient}.png`))
        );
        if (navigator.canShare({ files })) {
          await navigator.share({
            title: 'Propuesta Visual SERYVER G&G',
            text,
            files
          });
          return;
        }
      }
      // Fallback para PC / navegadores sin Web Share de archivos: descarga y abre WhatsApp
      imagesToShare.forEach((img, i) => handleDownloadImage(img, i));
      handleOpenWhatsAppText();
      showToast?.('Imágenes descargadas y WhatsApp abierto. Adjunta las fotos descargadas en el chat.', 'info');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        imagesToShare.forEach((img, i) => handleDownloadImage(img, i));
        handleOpenWhatsAppText();
      }
    }
  };

  return (
    <div className="space-y-5 animate-fade-in pb-8">
      {/* Cabecera */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button onClick={onBack} className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0" title="Volver al Hub">
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles size={20} className="text-amber-500 shrink-0" /> Visualizador IA de Portones
            </h2>
            <p className="text-xs text-slate-500">
              Preserva la fachada real · Máximo <b>2 fotos</b> por generación para ahorrar tokens
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowJsonEditor(v => !v)}
          className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors ${showJsonEditor ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
        >
          <Code size={15} /> {showJsonEditor ? 'Ocultar Prompt JSON' : 'Editar Prompt .JSON'}
        </button>
      </div>

      {/* Editor de Prompt JSON Estandarizado */}
      {showJsonEditor && (
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 sm:p-5 space-y-3 border border-slate-700 shadow-lg animate-slide-down">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                <Code size={16} /> Plantilla JSON Estandarizada (Anti-Alucinación de Fachada)
              </h3>
              <p className="text-xs text-slate-400">
                Puedes ajustar tipos de portones, colores, reglas de preservación o las 2 variantes. El límite de 2 fotos está protegido.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer border border-slate-700">
                Importar .JSON
                <input type="file" accept="application/json,.json" className="hidden" onChange={handleImportJson} />
              </label>
              <button type="button" onClick={handleDownloadJson} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700">
                Exportar .JSON
              </button>
              <button type="button" onClick={handleResetJson} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1 border border-slate-700">
                <RotateCcw size={13} /> Restaurar
              </button>
              <button type="button" onClick={handleApplyJson} className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1">
                <Check size={14} /> Guardar JSON
              </button>
            </div>
          </div>
          {jsonError && <p role="alert" className="text-xs bg-red-900/60 text-red-200 p-2.5 rounded-lg border border-red-700">{jsonError}</p>}
          <textarea
            value={jsonText}
            onChange={e => setJsonText(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full font-mono text-xs bg-slate-950 text-emerald-300 p-3 rounded-xl border border-slate-700 focus:border-amber-400 outline-none"
          />
          {variantPrompts[0] && (
            <details className="text-xs text-slate-300 bg-slate-800/70 p-3 rounded-xl">
              <summary className="cursor-pointer font-bold text-cyan-300">Ver prompt final ensamblado (Propuesta 1)</summary>
              <pre className="whitespace-pre-wrap mt-2 text-[11px] text-slate-200 font-mono leading-relaxed">{variantPrompts[0].prompt}</pre>
            </details>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* COLUMNA IZQUIERDA: FOTO Y CONFIGURACIÓN */}
        <div className="lg:col-span-5 space-y-5">
          {/* Paso 1: Foto de Fachada */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center">1</span>
              Foto de la Fachada del Cliente
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all">
                <Camera size={18} /> Tomar Foto
                <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImagePick(setFacadeImage, 'Foto de fachada')} />
              </label>
              <label className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-all">
                <Upload size={18} /> Subir Galería
                <input type="file" accept="image/*" className="hidden" onChange={handleImagePick(setFacadeImage, 'Foto de fachada')} />
              </label>
            </div>

            {facadeImage ? (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img src={facadeImage} alt="Fachada del cliente" className="w-full max-h-64 object-cover" />
                <button
                  type="button"
                  onClick={() => setFacadeImage(null)}
                  className="absolute top-2 right-2 bg-slate-900/80 hover:bg-red-600 text-white p-1.5 rounded-lg"
                  title="Quitar foto"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-400">
                <ImageIcon size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs font-medium">Toma la foto de frente al vano o cochera para lograr la mejor perspectiva.</p>
              </div>
            )}

            {/* Referencias opcionales de Modelo y Color */}
            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowRefs(v => !v)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-blue-700"
              >
                <span>+ Adjuntar foto de modelo o muestra de color (Opcional)</span>
                {showRefs ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {showRefs && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                    <span className="block text-[11px] font-bold text-slate-700">Foto Modelo Portón</span>
                    <label className="block text-center py-2 px-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer hover:bg-slate-100">
                      {modelRefImage ? 'Cambiar modelo' : 'Subir modelo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImagePick(setModelRefImage, 'Referencia de modelo')} />
                    </label>
                    {modelRefImage && (
                      <div className="relative">
                        <img src={modelRefImage} alt="Modelo referencia" className="w-full h-20 object-cover rounded-lg" />
                        <button type="button" onClick={() => setModelRefImage(null)} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded"><Trash2 size={12} /></button>
                      </div>
                    )}
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                    <span className="block text-[11px] font-bold text-slate-700">Muestra Color Panel</span>
                    <label className="block text-center py-2 px-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer hover:bg-slate-100">
                      {colorRefImage ? 'Cambiar muestra' : 'Subir color'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleImagePick(setColorRefImage, 'Muestra de color')} />
                    </label>
                    {colorRefImage && (
                      <div className="relative">
                        <img src={colorRefImage} alt="Color referencia" className="w-full h-20 object-cover rounded-lg" />
                        <button type="button" onClick={() => setColorRefImage(null)} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded"><Trash2 size={12} /></button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Paso 2: Configuración del Portón */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center">2</span>
              Medidas, Modelo y Color
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tipo de Portón / Puerta</label>
              <select
                value={gateTypeId}
                onChange={e => setGateTypeId(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-amber-300 outline-none"
              >
                {promptConfig.gateTypes.map(g => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Ancho (metros)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.5"
                  value={widthMeters}
                  onChange={e => setWidthMeters(e.target.value)}
                  placeholder="Ej: 3.10"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Alto (metros)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.5"
                  value={heightMeters}
                  onChange={e => setHeightMeters(e.target.value)}
                  placeholder="Ej: 2.20"
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Color / Acabado del Panel</label>
              <div className="grid grid-cols-2 gap-2">
                {promptConfig.panelColors.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorId(c.id)}
                    className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all ${colorId === c.id ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-200' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    <span className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-inner" style={{ backgroundColor: c.hex || '#64748b' }} />
                    <span className="text-xs font-semibold text-slate-800 leading-tight">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Detalles Opcionales</label>
              <div className="flex flex-wrap gap-2">
                {(promptConfig.extras || []).map(ex => {
                  const active = extraIds.includes(ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => toggleExtra(ex.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${active ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                    >
                      {active ? '✓ ' : '+ '}{ex.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Indicación adicional (opcional)</label>
              <textarea
                rows={2}
                value={customNote}
                onChange={e => setCustomNote(e.target.value)}
                placeholder="Ej: Reemplazar reja metálica actual, conservar columnas de ladrillo..."
                className="w-full border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 outline-none focus:ring-2 focus:ring-amber-300 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Nombre Cliente (WhatsApp)</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="Ej: Sr. Allen Saavedra"
                  className="w-full border border-slate-300 rounded-xl p-2 text-xs outline-none focus:ring-2 focus:ring-green-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Celular Cliente (Opcional)</label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={e => setClientPhone(e.target.value)}
                  placeholder="Ej: 999888777"
                  className="w-full border border-slate-300 rounded-xl p-2 text-xs outline-none focus:ring-2 focus:ring-green-200"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={generating || !facadeImage}
              onClick={handleGenerate}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:from-slate-300 disabled:to-slate-300 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm transition-all active:scale-95"
            >
              <Sparkles size={18} className={generating ? 'animate-spin' : ''} />
              {generating ? 'Generando 2 Propuestas con Gemini…' : 'Generar 2 Propuestas Realistas (IA)'}
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA: RESULTADOS Y WHATSAPP */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm min-h-[420px] flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">3</span>
                Propuestas Generadas (Máx. 2 Fotos)
              </h3>
              {generatedImages.length > 0 && facadeImage && (
                <button
                  type="button"
                  onClick={() => setComparingOriginal(v => !v)}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  {comparingOriginal ? 'Ver Propuestas IA' : 'Comparar con Original'}
                </button>
              )}
            </div>

            {errorMessage && (
              <div role="alert" className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {statusMessage && !errorMessage && (
              <div role="status" className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium">
                {statusMessage}
              </div>
            )}

            {generating && (
              <div className="flex-1 flex flex-col items-center justify-center py-14 text-center space-y-3">
                <div className="w-12 h-12 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
                <p className="text-sm font-bold text-slate-700">Aplicando portón sobre la fachada real…</p>
                <p className="text-xs text-slate-400 max-w-sm">
                  Bloqueando paredes, techo, ventanas y perspectiva para generar tus 2 propuestas con máxima fidelidad.
                </p>
              </div>
            )}

            {!generating && generatedImages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center py-14 text-center text-slate-400 space-y-2">
                <Sparkles size={40} className="opacity-25 text-amber-500" />
                <p className="font-bold text-slate-600 text-sm">Aquí aparecerán tus 2 imágenes referenciales</p>
                <p className="text-xs max-w-md">
                  Sube una foto de la fachada del cliente, selecciona el tipo de portón, medidas y color, y presiona <b>«Generar 2 Propuestas Realistas»</b>.
                </p>
              </div>
            )}

            {!generating && generatedImages.length > 0 && (
              <div className="space-y-4">
                {comparingOriginal && facadeImage ? (
                  <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <div className="px-3 py-2 bg-slate-800 text-white text-xs font-bold">Foto Original de la Fachada</div>
                    <img src={facadeImage} alt="Original" className="w-full max-h-[520px] object-contain bg-slate-900" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {generatedImages.map((img, idx) => (
                      <div key={img.id || idx} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex flex-col shadow-sm">
                        <div className="px-3 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-bold">
                          <span className="truncate">{img.label || `Propuesta ${idx + 1}`}</span>
                          <span className="text-[10px] text-amber-300 shrink-0 ml-2">#{idx + 1} / 2</span>
                        </div>
                        <div className="bg-slate-950 flex-1 flex items-center justify-center">
                          <img src={img.dataUrl} alt={img.label} className="w-full max-h-80 object-contain" />
                        </div>
                        <div className="p-2.5 flex gap-2 bg-white border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => handleDownloadImage(img, idx)}
                            className="flex-1 py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Download size={14} /> Descargar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareFilesWhatsApp([img])}
                            className="flex-1 py-2 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <Share2 size={14} /> WhatsApp
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Barra de Exportación Masiva a WhatsApp */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-emerald-900">¿Listo para enviar al cliente?</p>
                    <p className="text-xs text-emerald-700">
                      En celular comparte ambas fotos directo a WhatsApp; en laptop las descarga y abre el chat con el resumen técnico.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleShareFilesWhatsApp(generatedImages)}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md"
                    >
                      <Share2 size={16} /> Enviar las 2 Fotos a WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenWhatsAppText}
                      className="bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle size={15} /> Solo Mensaje
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
