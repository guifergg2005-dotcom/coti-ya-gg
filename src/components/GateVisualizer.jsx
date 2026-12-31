import React, { useMemo, useState } from 'react';
import {
  Camera, Upload, Sparkles, Download, Share2, Code, RotateCcw, Check, AlertCircle, ArrowLeft, Image as ImageIcon, Trash2, MessageCircle, ChevronDown, ChevronUp, Copy, ExternalLink
} from 'lucide-react';
import { DEFAULT_GATE_PROMPT_CONFIG, GATE_PROMPT_STORAGE_KEY } from '../config/gatePromptTemplates';
import {
  MAX_GENERATED_IMAGES, parsePromptConfigJson, buildGateVariantPrompts, buildWhatsappSummary, compressImageFile, loadImageUrlAsDataUrl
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
  const [customColorRefImage, setCustomColorRefImage] = useState(null);

  // Parámetros de la Puerta Seccional
  const [gateTypeId, setGateTypeId] = useState(() => promptConfig.gateTypes[0]?.id || 'seccional_liso');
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

  const hasColorReference = Boolean(customColorRefImage || selectedColor?.swatchUrl);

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
        hasColorRef: hasColorReference
      });
    } catch {
      return [];
    }
  }, [promptConfig, gateTypeId, colorId, widthMeters, heightMeters, extraIds, customNote, modelRefImage, hasColorReference]);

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
    a.download = 'prompts_puertas_seccionales_seryver.json';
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
    setStatusMessage('Preparando muestra real del panel y generando 2 propuestas con Gemini… (15–35 segundos)');

    try {
      // Adjuntar automáticamente la foto real del panel seleccionado con sus vetas de madera
      let resolvedColorSwatch = customColorRefImage;
      if (!resolvedColorSwatch && selectedColor?.swatchUrl) {
        try {
          resolvedColorSwatch = await loadImageUrlAsDataUrl(selectedColor.swatchUrl, 768, 0.85);
        } catch {
          resolvedColorSwatch = null;
        }
      }

      const response = await fetch(getApiEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facadeImage,
          modelReferenceImage: modelRefImage,
          colorSwatchImage: resolvedColorSwatch,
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
      setStatusMessage(`¡Listo! Se generaron ${data.images.length} propuestas realistas con panel ${selectedColor?.label || ''} (límite máx. 2 fotos).`);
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
      gateLabel: selectedGate?.label || 'Puerta Seccional Automática',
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
    a.download = `SERYVER_Seccional_${idx + 1}_${safeClient}.png`;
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

  const handleCopyPromptForGeminiPro = async () => {
    const text = variantPrompts[0]?.prompt || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast?.('Prompt profesional copiado al portapapeles.', 'success');
    } catch {
      setShowJsonEditor(true);
      showToast?.('Abre el cuadro de prompt abajo para copiarlo manualmente.', 'info');
    }
  };

  const buildInternalWhatsAppPackText = () => {
    const extrasLabels = (promptConfig.extras || [])
      .filter(ex => extraIds.includes(ex.id))
      .map(ex => ex.label);
    const promptText = variantPrompts[0]?.prompt || '';
    const lines = [
      '*SERYVER · PACK PARA CREAR EN GEMINI PRO*',
      clientName ? `• *Cliente:* ${clientName.trim()}` : null,
      clientPhone ? `• *WhatsApp Cliente:* ${clientPhone.trim()}` : null,
      `• *Modelo:* ${selectedGate?.label || 'Puerta Seccional'}`,
      `• *Color Panel:* ${selectedColor?.label || 'Personalizado'}`,
      (widthMeters && heightMeters) ? `• *Medidas:* ${widthMeters} m ancho × ${heightMeters} m alto` : null,
      extrasLabels.length ? `• *Extras:* ${extrasLabels.join(', ')}` : null,
      customNote.trim() ? `• *Nota:* ${customNote.trim()}` : null,
      '',
      '*--- COPIA Y PEGA ESTE PROMPT EN GEMINI PRO ---*',
      promptText
    ].filter(x => x !== null);
    return lines.join('\n');
  };

  const handleSendAllToMyWhatsApp = async () => {
    const packText = buildInternalWhatsAppPackText();
    const safeClient = (clientName || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(packText).catch(() => {});
      }

      // Preparar todas las imágenes (fachada + muestra real de color + modelo extra si hay)
      const filesToSend = [];
      const downloads = [];

      if (facadeImage) {
        const name = `1_Fachada_${safeClient}.jpg`;
        filesToSend.push(await dataUrlToFile(facadeImage, name));
        downloads.push({ url: facadeImage, name });
      }

      const colorSrc = customColorRefImage || selectedColor?.swatchUrl;
      if (colorSrc) {
        const name = `2_Color_Panel_${selectedColor?.id || 'muestra'}.jpeg`;
        const colorDataUrl = colorSrc.startsWith('data:')
          ? colorSrc
          : await loadImageUrlAsDataUrl(colorSrc, 1024, 0.9);
        filesToSend.push(await dataUrlToFile(colorDataUrl, name));
        downloads.push({ url: colorDataUrl, name });
      }

      if (modelRefImage) {
        const name = `3_Modelo_Referencia_${safeClient}.jpg`;
        filesToSend.push(await dataUrlToFile(modelRefImage, name));
        downloads.push({ url: modelRefImage, name });
      }

      // En celular con soporte nativo de archivos: comparte las fotos + texto directo a WhatsApp
      if (filesToSend.length > 0 && navigator.share && navigator.canShare && navigator.canShare({ files: filesToSend })) {
        await navigator.share({
          title: `Pack IA SERYVER · ${clientName || 'Proyecto'}`,
          text: packText,
          files: filesToSend
        });
        showToast?.('Pack enviado. El texto y prompt también quedaron copiados por si deseas pegarlos.', 'success');
        return;
      }

      // En PC / navegador sin share de archivos: descarga las fotos y abre WhatsApp directo al 902874946
      downloads.forEach(({ url, name }) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
      });
      window.open(`https://wa.me/51902874946?text=${encodeURIComponent(packText)}`, '_blank', 'noopener,noreferrer');
      showToast?.('Se descargaron las fotos y se abrió el WhatsApp 902 874 946 con el prompt listo. Solo arrastra las fotos al chat.', 'success');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        window.open(`https://wa.me/51902874946?text=${encodeURIComponent(packText)}`, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const handleOpenMyWhatsAppDirect = () => {
    const packText = buildInternalWhatsAppPackText();
    window.open(`https://wa.me/51902874946?text=${encodeURIComponent(packText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadColorSwatch = () => {
    const url = customColorRefImage || selectedColor?.swatchUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `SERYVER_Panel_${(selectedColor?.id || 'color')}.jpeg`;
    a.click();
  };

  const handleManualResultUpload = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, MAX_GENERATED_IMAGES);
    event.target.value = '';
    if (!files.length) return;
    try {
      const loaded = await Promise.all(
        files.map(async (f, i) => ({
          id: `manual_${Date.now()}_${i}`,
          label: `Propuesta ${i + 1} · ${selectedColor?.label || 'Seccional'}`,
          dataUrl: await compressImageFile(f, 1600, 0.92),
          modelUsed: 'gemini-pro-manual'
        }))
      );
      setGeneratedImages(loaded);
      setErrorMessage('');
      setStatusMessage(`Se cargaron ${loaded.length} propuestas listas para comparar y enviar por WhatsApp.`);
      showToast?.('Propuestas cargadas. Ya puedes enviarlas por WhatsApp.', 'success');
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const handleShareFilesWhatsApp = async (imagesToShare) => {
    const text = buildClientMessage();
    try {
      if (navigator.share && navigator.canShare) {
        const safeClient = (clientName || 'Cliente').replace(/[^a-zA-Z0-9_-]/g, '_');
        const files = await Promise.all(
          imagesToShare.map((img, i) => dataUrlToFile(img.dataUrl, `SERYVER_Seccional_${i + 1}_${safeClient}.png`))
        );
        if (navigator.canShare({ files })) {
          await navigator.share({
            title: 'Propuesta Puerta Seccional · SERYVER G&G',
            text,
            files
          });
          return;
        }
      }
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
    <div className="min-h-dvh bg-[#F6F7F9] text-slate-900">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 animate-fade-in pb-10">
        {/* Cabecera limpia propia del módulo */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0 transition-transform duration-150 active:scale-95"
                title="Volver a la Plataforma"
              >
                <ArrowLeft size={19} />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 flex items-center gap-2">
                  <Sparkles size={19} className="text-amber-500 shrink-0" /> Visualizador IA · Puertas Seccionales
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Máx. 2 Fotos
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Preserva la fachada original al 100% y aplica la textura real del panel seleccionado con sus vetas de madera.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowJsonEditor(v => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 border transition-transform duration-150 active:scale-95 ${showJsonEditor ? 'bg-slate-950 text-white border-slate-950' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
          >
            <Code size={14} /> {showJsonEditor ? 'Ocultar Prompt JSON' : 'Editar Prompt .JSON'}
          </button>
        </div>

        {/* Editor de Prompt JSON Estandarizado */}
        {showJsonEditor && (
          <div className="bg-slate-950 text-slate-100 rounded-2xl p-4 sm:p-5 space-y-3 border border-slate-800 shadow-lg animate-slide-down">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm text-amber-400 flex items-center gap-2">
                  <Code size={16} /> Plantilla JSON Estandarizada · Puertas Seccionales
                </h3>
                <p className="text-xs text-slate-400">
                  Ajusta las reglas de preservación de fachada, estilos seccionales o descripciones de paneles. El límite de 2 fotos siempre está activo.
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
                <button type="button" onClick={handleApplyJson} className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1">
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
              className="w-full font-mono text-xs bg-slate-900 text-emerald-300 p-3 rounded-xl border border-slate-700 focus:border-amber-400 outline-none"
            />
            {variantPrompts[0] && (
              <details className="text-xs text-slate-300 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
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
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-950 text-white text-xs font-black flex items-center justify-center">1</span>
                Foto de la Fachada del Cliente
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="cursor-pointer bg-slate-950 hover:bg-slate-800 text-white py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.97]">
                  <Camera size={17} /> Tomar Foto
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleImagePick(setFacadeImage, 'Foto de fachada')} />
                </label>
                <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-transform duration-150 active:scale-[0.97]">
                  <Upload size={17} /> Subir Galería
                  <input type="file" accept="image/*" className="hidden" onChange={handleImagePick(setFacadeImage, 'Foto de fachada')} />
                </label>
              </div>

              {facadeImage ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img src={facadeImage} alt="Fachada del cliente" className="w-full max-h-60 object-cover" />
                  <button
                    type="button"
                    onClick={() => setFacadeImage(null)}
                    className="absolute top-2 right-2 bg-slate-950/80 hover:bg-red-600 text-white p-1.5 rounded-full"
                    title="Quitar foto"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-400">
                  <ImageIcon size={30} className="mx-auto mb-2 opacity-40" />
                  <p className="text-xs font-medium">Toma la foto de frente a la cochera para una perspectiva exacta.</p>
                </div>
              )}

              {/* Referencia opcional adicional */}
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowRefs(v => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-900"
                >
                  <span>+ Subir foto de modelo o color personalizado (Opcional)</span>
                  {showRefs ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
                {showRefs && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
                      <span className="block text-[11px] font-bold text-slate-700">Foto Modelo Extra</span>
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
                      <span className="block text-[11px] font-bold text-slate-700">Otro Color (Foto)</span>
                      <label className="block text-center py-2 px-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold cursor-pointer hover:bg-slate-100">
                        {customColorRefImage ? 'Cambiar muestra' : 'Subir muestra'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleImagePick(setCustomColorRefImage, 'Muestra personalizada')} />
                      </label>
                      {customColorRefImage && (
                        <div className="relative">
                          <img src={customColorRefImage} alt="Color personalizado" className="w-full h-20 object-cover rounded-lg" />
                          <button type="button" onClick={() => setCustomColorRefImage(null)} className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded"><Trash2 size={12} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Paso 2: Puerta Seccional + Selector Circular de Colores Reales */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-950 text-white text-xs font-black flex items-center justify-center">2</span>
                Diseño Seccional, Medidas y Color Real
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estilo de Puerta Seccional</label>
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

              {/* SELECTOR CIRCULAR DE COLORES REALES DE PANELES CON VETAS DE MADERA */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase">
                    Color Real del Panel ({selectedColor?.label})
                  </label>
                  <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                    Con vetas reales
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-4 gap-3">
                  {promptConfig.panelColors.map(c => {
                    const isSelected = colorId === c.id && !customColorRefImage;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => { setColorId(c.id); setCustomColorRefImage(null); }}
                        className="group flex flex-col items-center gap-1.5 focus:outline-none transition-transform duration-150 active:scale-95"
                      >
                        <div className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-0.5 transition-all duration-200 ${isSelected ? 'ring-[3px] ring-amber-500 ring-offset-2 scale-105 shadow-md' : 'ring-1 ring-slate-300 hover:ring-slate-500'}`}>
                          <div className="w-full h-full rounded-full overflow-hidden bg-slate-200" style={{ backgroundColor: c.hex || '#64748b' }}>
                            {c.swatchUrl && (
                              <img
                                src={c.swatchUrl}
                                alt={c.label}
                                loading="lazy"
                                className="w-full h-full object-cover object-center scale-[1.65]"
                              />
                            )}
                          </div>
                          {isSelected && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center ring-2 ring-white shadow">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className={`text-[11px] text-center leading-tight line-clamp-2 ${isSelected ? 'font-extrabold text-slate-950' : 'font-medium text-slate-600 group-hover:text-slate-900'}`}>
                          {c.label}
                        </span>
                      </button>
                    );
                  })}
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
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 active:scale-95 ${active ? 'bg-slate-950 text-white border-slate-950' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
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
                  placeholder="Ej: Reemplazar portón antiguo, conservar columnas y dintel intactos..."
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

              {/* MODO PRINCIPAL: Enviar Todo al WhatsApp 902 874 946 para crear en Gemini Pro */}
              <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-indigo-50 border-2 border-emerald-300/80 rounded-2xl p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                    <MessageCircle size={15} className="text-emerald-600" /> Enviar Pack a mi WhatsApp (902 874 946)
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">
                    Opción B · $0 extra
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  Envía la <b>foto de fachada + muestra real de color + medidas + prompt listo</b> directo a tu WhatsApp <b>902 874 946</b> para generarlo en tu celular con Gemini Pro.
                </p>

                <button
                  type="button"
                  onClick={handleSendAllToMyWhatsApp}
                  className="w-full py-3 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform"
                >
                  <Share2 size={17} /> Enviar Fotos + Prompt a 902 874 946
                </button>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={handleOpenMyWhatsAppDirect}
                    className="py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <MessageCircle size={13} /> Abrir Chat 902874946
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPromptForGeminiPro}
                    className="py-2 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <Copy size={13} /> Copiar Solo Prompt
                  </button>
                  <a
                    href="https://gemini.google.com/app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                  >
                    <ExternalLink size={13} /> Abrir Gemini Pro
                  </a>
                  <label className="cursor-pointer py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform">
                    <Upload size={13} /> Subir Fotos (1-2)
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleManualResultUpload} />
                  </label>
                </div>
              </div>

              {/* Generación automática por API (para cuando se active saldo en Google AI Studio o fal.ai) */}
              <button
                type="button"
                disabled={generating || !facadeImage}
                onClick={handleGenerate}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-bold py-2.5 px-4 rounded-full flex items-center justify-center gap-2 text-xs transition-transform duration-150 active:scale-[0.98]"
              >
                <Sparkles size={15} className={generating ? 'animate-spin text-amber-400' : 'text-amber-400'} />
                {generating ? 'Generando 2 Propuestas por API…' : 'Generar Automático por API (requiere saldo en AI Studio / fal.ai)'}
              </button>
            </div>
          </div>

          {/* COLUMNA DERECHA: RESULTADOS Y WHATSAPP */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-900/[0.07] shadow-[0_1px_2px_rgba(15,23,42,0.04)] min-h-[440px] flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">3</span>
                  Propuestas Generadas (Máx. 2 Fotos)
                </h3>
                {generatedImages.length > 0 && facadeImage && (
                  <button
                    type="button"
                    onClick={() => setComparingOriginal(v => !v)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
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
                  <p className="text-sm font-bold text-slate-700">Instalando puerta seccional {selectedColor?.label}…</p>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Enviando la foto de la fachada junto con la muestra real del panel para conservar la casa intacta y replicar las vetas exactas.
                  </p>
                </div>
              )}

              {!generating && generatedImages.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center py-14 text-center text-slate-400 space-y-2">
                  {selectedColor?.swatchUrl ? (
                    <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-amber-400/50 shadow mb-1">
                      <img src={selectedColor.swatchUrl} alt={selectedColor.label} className="w-full h-full object-cover scale-[1.65]" />
                    </div>
                  ) : (
                    <Sparkles size={40} className="opacity-25 text-amber-500" />
                  )}
                  <p className="font-bold text-slate-700 text-sm">Color seleccionado: {selectedColor?.label}</p>
                  <p className="text-xs max-w-md text-slate-500">
                    Sube o toma la foto de la fachada del cliente y presiona <b>«Generar 2 Propuestas Realistas»</b> para ver cómo quedaría la puerta seccional instalada.
                  </p>
                </div>
              )}

              {!generating && generatedImages.length > 0 && (
                <div className="space-y-4">
                  {comparingOriginal && facadeImage ? (
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <div className="px-3 py-2 bg-slate-900 text-white text-xs font-bold">Foto Original de la Fachada</div>
                      <img src={facadeImage} alt="Original" className="w-full max-h-[520px] object-contain bg-slate-950" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {generatedImages.map((img, idx) => (
                        <div key={img.id || idx} className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 flex flex-col shadow-sm">
                          <div className="px-3.5 py-2.5 bg-slate-950 text-white flex items-center justify-between text-xs font-bold">
                            <span className="truncate">{img.label || `Propuesta ${idx + 1}`}</span>
                            <span className="text-[10px] text-amber-400 shrink-0 ml-2">#{idx + 1} / 2</span>
                          </div>
                          <div className="bg-slate-950 flex-1 flex items-center justify-center">
                            <img src={img.dataUrl} alt={img.label} className="w-full max-h-80 object-contain" />
                          </div>
                          <div className="p-2.5 flex gap-2 bg-white border-t border-slate-200">
                            <button
                              type="button"
                              onClick={() => handleDownloadImage(img, idx)}
                              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                            >
                              <Download size={14} /> Descargar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleShareFilesWhatsApp([img])}
                              className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
                            >
                              <Share2 size={14} /> WhatsApp
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Barra de Exportación Masiva a WhatsApp */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-emerald-950">¿Listo para enviar al cliente?</p>
                      <p className="text-xs text-emerald-700">
                        En celular comparte ambas fotos directo a WhatsApp; en laptop las descarga y abre el chat con el resumen técnico.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleShareFilesWhatsApp(generatedImages)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform"
                      >
                        <Share2 size={15} /> Enviar las 2 Fotos a WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={handleOpenWhatsAppText}
                        className="bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-3.5 py-2.5 rounded-full text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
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
    </div>
  );
}
