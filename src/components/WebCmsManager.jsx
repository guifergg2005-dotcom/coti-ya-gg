import React, { useEffect, useState } from 'react';
import {
  ArrowLeft, Globe, Save, ExternalLink, CheckCircle2, AlertTriangle, Plus, Trash2,
  Upload, Sparkles, MessageCircle, Send, Copy, RotateCcw, Download, HelpCircle,
  Image as ImageIcon, Layers, Wrench, Bot, RefreshCw, ShieldAlert, Video
} from 'lucide-react';
import {
  DEFAULT_WEB_CMS,
  PUBLIC_FIRESTORE_RULES_SNIPPET,
  mergeWebCmsConfig
} from '../config/webCmsDefaults';
import {
  checkPublicWebCmsStatus,
  compressImageFileToDataUrl,
  loadWebCmsConfig,
  publishWebCmsConfig
} from '../services/webCmsService';

const TABS = [
  { id: 'hero', label: 'Portada y Contacto', icon: Globe },
  { id: 'products', label: 'Soluciones', icon: Layers },
  { id: 'projects', label: 'Proyectos', icon: ImageIcon },
  { id: 'faqs', label: 'Preguntas (FAQ)', icon: HelpCircle },
  { id: 'advisor_kb', label: 'Asesor IA y Fallas', icon: Wrench },
  { id: 'advisor_test', label: 'Probar Asesor IA', icon: Bot }
];

export default function WebCmsManager({ currentUser, onBack, showToast }) {
  const accountId = currentUser?.accountId || 'SERYVER-admin';
  const [activeTab, setActiveTab] = useState('hero');
  const [config, setConfig] = useState(() => mergeWebCmsConfig(DEFAULT_WEB_CMS));
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [publicStatus, setPublicStatus] = useState({ checked: false, readable: false, status: 0 });
  const [showRulesModal, setShowRulesModal] = useState(false);

  // Estado del simulador de Asesor IA
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [{ config: loaded }, status] = await Promise.all([
        loadWebCmsConfig(accountId),
        checkPublicWebCmsStatus()
      ]);
      if (!alive) return;
      setConfig(loaded);
      setPublicStatus({ checked: true, ...status });
      setChatMessages([{
        role: 'assistant',
        text: loaded.advisor.greeting,
        whatsappUrl: `https://wa.me/${loaded.site.soportePhone}?text=${encodeURIComponent('Hola SERYVER, necesito soporte técnico para mi portón automático.')}`
      }]);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [accountId]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const result = await publishWebCmsConfig(accountId, config);
      setConfig(result.config);
      setPublicStatus({ checked: true, readable: result.publicReadable, status: result.publicStatus });

      if (result.publishedPublic && result.publicReadable) {
        showToast?.('Cambios publicados en vivo en seryver-piura.vercel.app', 'success');
      } else if (result.savedPrivate) {
        showToast?.('Guardado en tu nube. Activa la regla pública de Firestore (1 clic) para reflejarlo en tu web.', 'info');
        setShowRulesModal(true);
      } else {
        showToast?.(result.error || 'No se pudo publicar en Firestore.', 'error');
      }
    } catch (err) {
      showToast?.(err?.message || 'Error al publicar.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleRecheckPublic = async () => {
    const status = await checkPublicWebCmsStatus();
    setPublicStatus({ checked: true, ...status });
    if (status.readable) {
      showToast?.('Conexión pública verificada: tu web ya lee los cambios en vivo.', 'success');
      setShowRulesModal(false);
    } else {
      showToast?.('Aún devuelve permisos bloqueados. Publica las reglas en Firebase Console.', 'info');
    }
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_FIRESTORE_RULES_SNIPPET);
      showToast?.('Reglas de Firestore copiadas al portapapeles.', 'success');
    } catch {
      showToast?.('No se pudo copiar automáticamente. Cópialo manualmente del recuadro.', 'info');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'seryver-web-cms.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast?.('Archivo seryver-web-cms.json descargado.', 'success');
  };

  const handleResetDefaults = () => {
    if (!window.confirm('¿Restaurar los textos, fotos y guías por defecto del sitio SERYVER?')) return;
    setConfig(mergeWebCmsConfig(DEFAULT_WEB_CMS));
    showToast?.('Valores restaurados. Pulsa "Publicar en la Web" para aplicarlos.', 'info');
  };

  const handleImageUpload = async (file, onDone) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1100, 0.78);
      onDone(dataUrl);
      showToast?.('Imagen optimizada y cargada.', 'success');
    } catch (err) {
      showToast?.(err?.message || 'Error al procesar imagen.', 'error');
    }
  };

  const sendAdvisorTest = async (textToSend) => {
    const clean = String(textToSend ?? chatInput).trim();
    if (!clean || chatLoading) return;
    const nextHistory = [...chatMessages, { role: 'user', text: clean }];
    setChatMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);
    try {
      const endpoint = window.location.origin.includes('localhost') || window.location.origin.includes('vercel.app')
        ? '/api/advisor'
        : (config.advisor.apiEndpoint || 'https://coti-ya-gg.vercel.app/api/advisor');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-8),
          knowledgeBase: config.advisor.knowledgeBase,
          siteInfo: config.site
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error consultando al Asesor IA');
      setChatMessages((prev) => [...prev, {
        role: 'assistant',
        text: data.reply,
        whatsappUrl: data.whatsappUrl,
        matchedGuide: data.matchedGuide,
        provider: data.provider
      }]);
    } catch (err) {
      setChatMessages((prev) => [...prev, {
        role: 'assistant',
        text: `No se pudo contactar la API en este entorno (${err?.message}). En producción (${config.advisor.apiEndpoint}) responde con Gemini 2.5 Flash.`,
        whatsappUrl: `https://wa.me/${config.site.soportePhone}?text=${encodeURIComponent(`Hola SERYVER, necesito ayuda: ${clean}`)}`
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const updateSite = (field, value) => setConfig((prev) => ({ ...prev, site: { ...prev.site, [field]: value } }));
  const updateHero = (field, value) => setConfig((prev) => ({ ...prev, hero: { ...prev.hero, [field]: value } }));

  const updateProduct = (idx, patch) => setConfig((prev) => ({
    ...prev,
    products: prev.products.map((p, i) => (i === idx ? { ...p, ...patch } : p))
  }));

  const updateProject = (idx, patch) => setConfig((prev) => ({
    ...prev,
    projects: prev.projects.map((p, i) => (i === idx ? { ...p, ...patch } : p))
  }));

  const updateFaq = (idx, patch) => setConfig((prev) => ({
    ...prev,
    faqs: prev.faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f))
  }));

  const updateGuide = (idx, patch) => setConfig((prev) => ({
    ...prev,
    advisor: {
      ...prev.advisor,
      knowledgeBase: prev.advisor.knowledgeBase.map((g, i) => (i === idx ? { ...g, ...patch } : g))
    }
  }));

  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-50 via-indigo-50/40 to-fuchsia-50/30 text-slate-900">
      {/* Barra superior del Gestor Web */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-transform active:scale-95"
            >
              <ArrowLeft size={15} /> Hub
            </button>
            <img src="./hub/isotipo.svg" alt="" className="w-8 h-8 object-contain shrink-0 hidden sm:block" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 truncate">
                Gestor Web &amp; Asesor IA
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                Edita tu sitio web SERYVER-PIURA y entrena el soporte inteligente
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {publicStatus.checked && (
              publicStatus.readable ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 size={13} /> Web conectada en vivo
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowRulesModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300"
                >
                  <AlertTriangle size={13} /> Activar lectura pública (1 paso)
                </button>
              )
            )}

            <a
              href={config.site.liveUrl || 'https://seryver-piura.vercel.app/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              <ExternalLink size={14} /> Ver Web
            </a>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing || loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-bold shadow-md transition-transform active:scale-95 disabled:opacity-60"
              style={{ background: 'linear-gradient(95deg, #066a9e 0%, #6d28d9 60%, #d80f92 100%)' }}
            >
              {publishing ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
              {publishing ? 'Publicando…' : 'Publicar en la Web'}
            </button>
          </div>
        </div>

        {/* Pestañas */}
        <div className="max-w-6xl mx-auto px-3 sm:px-6 pb-2.5 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-6">
        {loading ? (
          <div className="bg-white rounded-3xl p-10 text-center text-slate-500 border border-slate-200">
            Cargando configuración de tu sitio web…
          </div>
        ) : (
          <>
            {/* TAB 1: PORTADA Y CONTACTO */}
            {activeTab === 'hero' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <section className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <Globe size={18} className="text-[#066a9e]" /> Textos Principales de la Portada (Hero)
                  </h2>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Cintillo de cobertura</label>
                      <input
                        value={config.hero.badge}
                        onChange={(e) => updateHero('badge', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Título (primera parte)</label>
                        <input
                          value={config.hero.titleStart}
                          onChange={(e) => updateHero('titleStart', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Título destacado (azul)</label>
                        <input
                          value={config.hero.titleHighlight}
                          onChange={(e) => updateHero('titleHighlight', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Subtítulo descriptivo</label>
                      <textarea
                        rows={3}
                        value={config.hero.subtitle}
                        onChange={(e) => updateHero('subtitle', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Botón Principal</label>
                        <input
                          value={config.hero.ctaPrimaryLabel}
                          onChange={(e) => updateHero('ctaPrimaryLabel', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Botón Secundario</label>
                        <input
                          value={config.hero.ctaSecondaryLabel}
                          onChange={(e) => updateHero('ctaSecondaryLabel', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Estadísticas de confianza */}
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-600 mb-2">Indicadores de Confianza (3 bloques)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {config.hero.stats.map((st, i) => (
                        <div key={i} className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5">
                          <input
                            value={st.value}
                            onChange={(e) => {
                              const next = config.hero.stats.map((s, idx) => (idx === i ? { ...s, value: e.target.value } : s));
                              updateHero('stats', next);
                            }}
                            placeholder="Ej: 12 Meses"
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-bold bg-white"
                          />
                          <input
                            value={st.label}
                            onChange={(e) => {
                              const next = config.hero.stats.map((s, idx) => (idx === i ? { ...s, label: e.target.value } : s));
                              updateHero('stats', next);
                            }}
                            placeholder="Ej: Garantía Total"
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                <section className="lg:col-span-5 space-y-6">
                  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
                    <h2 className="text-base font-extrabold text-slate-900">Teléfonos y Enlaces</h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">WhatsApp Ventas (51...)</label>
                        <input
                          value={config.site.ventasPhone}
                          onChange={(e) => updateSite('ventasPhone', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Texto visible Ventas</label>
                        <input
                          value={config.site.ventasDisplay}
                          onChange={(e) => updateSite('ventasDisplay', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">WhatsApp Soporte (51...)</label>
                        <input
                          value={config.site.soportePhone}
                          onChange={(e) => updateSite('soportePhone', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Texto visible Soporte</label>
                        <input
                          value={config.site.soporteDisplay}
                          onChange={(e) => updateSite('soporteDisplay', e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Enlace PDF Catálogo de Proyectos</label>
                      <input
                        value={config.site.portfolioPdfUrl}
                        onChange={(e) => updateSite('portfolioPdfUrl', e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3">
                    <h2 className="text-base font-extrabold text-slate-900">Foto de Portada</h2>
                    <div className="flex gap-2">
                      <input
                        value={config.hero.coverImage}
                        onChange={(e) => updateHero('coverImage', e.target.value)}
                        placeholder="URL o archivo (ej. portada seryver.png)"
                        className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer">
                        <Upload size={14} /> Subir
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateHero('coverImage', url))}
                        />
                      </label>
                    </div>
                    {config.hero.coverImage?.startsWith('data:') && (
                      <img src={config.hero.coverImage} alt="Portada" className="w-full h-36 object-cover rounded-2xl border border-slate-200" />
                    )}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: SOLUCIONES / CATÁLOGO */}
            {activeTab === 'products' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Catálogo de Soluciones ({config.products.length})</h2>
                    <p className="text-xs text-slate-500">Tarjetas que se muestran en la sección #productos de tu página web.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({
                      ...prev,
                      products: [...prev.products, {
                        id: `prod-${Date.now()}`,
                        title: 'Nueva Solución',
                        badge: 'Destacado',
                        description: 'Describe brevemente el beneficio principal para el cliente.',
                        image: 'CATACAOS-PIURA (5).jpg',
                        specs: ['Característica 1', 'Característica 2'],
                        whatsappText: 'Hola SERYVER, quiero información sobre esta solución.',
                        phoneType: 'ventas'
                      }]
                    }))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    <Plus size={14} /> Agregar Solución
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {config.products.map((prod, idx) => (
                    <div key={prod.id || idx} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                          Tarjeta #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, products: prev.products.filter((_, i) => i !== idx) }))}
                          className="text-slate-400 hover:text-red-600 p-1"
                          title="Eliminar tarjeta"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          value={prod.title}
                          onChange={(e) => updateProduct(idx, { title: e.target.value })}
                          placeholder="Título"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                        />
                        <input
                          value={prod.badge}
                          onChange={(e) => updateProduct(idx, { badge: e.target.value })}
                          placeholder="Etiqueta (ej. Más Vendida)"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={prod.description}
                        onChange={(e) => updateProduct(idx, { description: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Viñetas (una por línea)</label>
                        <textarea
                          rows={3}
                          value={(prod.specs || []).join('\n')}
                          onChange={(e) => updateProduct(idx, { specs: e.target.value.split('\n').filter(Boolean) })}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <input
                          value={prod.image}
                          onChange={(e) => updateProduct(idx, { image: e.target.value })}
                          placeholder="Imagen (archivo o URL)"
                          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">
                          <Upload size={13} /> Foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateProduct(idx, { image: url }))}
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <input
                          value={prod.whatsappText}
                          onChange={(e) => updateProduct(idx, { whatsappText: e.target.value })}
                          placeholder="Mensaje WhatsApp"
                          className="col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <select
                          value={prod.phoneType || 'ventas'}
                          onChange={(e) => updateProduct(idx, { phoneType: e.target.value })}
                          className="rounded-xl border border-slate-300 px-2 py-2 text-xs font-bold bg-white"
                        >
                          <option value="ventas">Tel. Ventas</option>
                          <option value="soporte">Tel. Soporte</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PROYECTOS */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Galería de Proyectos ({config.projects.length})</h2>
                    <p className="text-xs text-slate-500">Obras instaladas que se muestran en la galería pública.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({
                      ...prev,
                      projects: [...prev.projects, {
                        id: `proj-${Date.now()}`,
                        title: 'Proyecto Instalado',
                        location: 'Piura',
                        image: 'CATACAOS-PIURA (1).jpg'
                      }]
                    }))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    <Plus size={14} /> Agregar Proyecto
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {config.projects.map((proj, idx) => (
                    <div key={proj.id || idx} className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-500">Proyecto #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, projects: prev.projects.filter((_, i) => i !== idx) }))}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <input
                        value={proj.title}
                        onChange={(e) => updateProject(idx, { title: e.target.value })}
                        placeholder="Título del proyecto"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                      />
                      <input
                        value={proj.location}
                        onChange={(e) => updateProject(idx, { location: e.target.value })}
                        placeholder="Ubicación (ej. Catacaos, Piura)"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                      <div className="flex gap-2">
                        <input
                          value={proj.image}
                          onChange={(e) => updateProject(idx, { image: e.target.value })}
                          placeholder="Foto (URL o archivo)"
                          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                        <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">
                          <Upload size={13} /> Subir
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateProject(idx, { image: url }))}
                          />
                        </label>
                      </div>
                      {proj.image?.startsWith('data:') && (
                        <img src={proj.image} alt={proj.title} className="w-full h-32 object-cover rounded-2xl border border-slate-200" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: FAQ */}
            {activeTab === 'faqs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">Preguntas Frecuentes ({config.faqs.length})</h2>
                    <p className="text-xs text-slate-500">Se actualizan automáticamente en la sección de preguntas frecuentes de la web.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({
                      ...prev,
                      faqs: [...prev.faqs, { id: `faq-${Date.now()}`, question: 'Nueva pregunta frecuente', answer: 'Escribe aquí la respuesta clara para el cliente.' }]
                    }))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    <Plus size={14} /> Nueva Pregunta
                  </button>
                </div>

                <div className="space-y-3">
                  {config.faqs.map((faq, idx) => (
                    <div key={faq.id || idx} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          value={faq.question}
                          onChange={(e) => updateFaq(idx, { question: e.target.value })}
                          className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({ ...prev, faqs: prev.faqs.filter((_, i) => i !== idx) }))}
                          className="text-slate-400 hover:text-red-600 p-2"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: ASESOR IA Y BASE DE FALLAS COMUNES */}
            {activeTab === 'advisor_kb' && (
              <div className="space-y-5">
                <section className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                        <Sparkles size={17} className="text-[#6d28d9]" /> Configuración del Asesor IA en tu Web
                      </h2>
                      <p className="text-xs text-slate-500">
                        Funciona con Gemini 2.5 Flash (gratis) + respaldo inteligente. Cuando creemos los videos con HyperFrames y Rayos X en Fase 4, solo pegas el enlace en cada falla.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-bold bg-slate-100 px-3 py-2 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.advisor.enabled !== false}
                        onChange={(e) => setConfig((prev) => ({ ...prev, advisor: { ...prev.advisor, enabled: e.target.checked } }))}
                      />
                      Widget Activo en Web
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Nombre del Asesor</label>
                      <input
                        value={config.advisor.assistantName}
                        onChange={(e) => setConfig((prev) => ({ ...prev, advisor: { ...prev.advisor, assistantName: e.target.value } }))}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Botones Rápidos (uno por línea)</label>
                      <textarea
                        rows={3}
                        value={(config.advisor.quickPrompts || []).join('\n')}
                        onChange={(e) => setConfig((prev) => ({
                          ...prev,
                          advisor: { ...prev.advisor, quickPrompts: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) }
                        }))}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Saludo inicial</label>
                    <textarea
                      rows={2}
                      value={config.advisor.greeting}
                      onChange={(e) => setConfig((prev) => ({ ...prev, advisor: { ...prev.advisor, greeting: e.target.value } }))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </section>

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Base de Conocimiento: Fallas Comunes ({config.advisor.knowledgeBase.length})
                    </h3>
                    <p className="text-xs text-slate-500">El Asesor IA lee estas guías para preguntar, orientar y derivar a WhatsApp.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfig((prev) => ({
                      ...prev,
                      advisor: {
                        ...prev.advisor,
                        knowledgeBase: [...prev.advisor.knowledgeBase, {
                          id: `err-${Date.now()}`,
                          title: 'Nueva falla común',
                          gateType: 'Puerta Seccional',
                          symptoms: 'palabras clave separadas por coma',
                          clarifyingQuestions: ['¿Pregunta de diagnóstico 1?'],
                          steps: ['Paso 1 de verificación segura'],
                          safetyWarning: 'No manipular resortes ni electricidad.',
                          escalateToWhatsapp: true,
                          videoUrl: ''
                        }]
                      }
                    }))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    <Plus size={14} /> Agregar Falla
                  </button>
                </div>

                <div className="space-y-4">
                  {config.advisor.knowledgeBase.map((guide, idx) => (
                    <div key={guide.id || idx} className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
                          Guía #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfig((prev) => ({
                            ...prev,
                            advisor: {
                              ...prev.advisor,
                              knowledgeBase: prev.advisor.knowledgeBase.filter((_, i) => i !== idx)
                            }
                          }))}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          value={guide.title}
                          onChange={(e) => updateGuide(idx, { title: e.target.value })}
                          placeholder="Nombre de la falla"
                          className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                        />
                        <input
                          value={guide.gateType}
                          onChange={(e) => updateGuide(idx, { gateType: e.target.value })}
                          placeholder="Tipo de portón"
                          className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Palabras clave / síntomas</label>
                        <input
                          value={guide.symptoms}
                          onChange={(e) => updateGuide(idx, { symptoms: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Preguntas que hace la IA (una por línea)</label>
                          <textarea
                            rows={3}
                            value={(guide.clarifyingQuestions || []).join('\n')}
                            onChange={(e) => updateGuide(idx, { clarifyingQuestions: e.target.value.split('\n').filter(Boolean) })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Pasos seguros de solución (uno por línea)</label>
                          <textarea
                            rows={3}
                            value={(guide.steps || []).join('\n')}
                            onChange={(e) => updateGuide(idx, { steps: e.target.value.split('\n').filter(Boolean) })}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="flex items-center gap-1 text-[11px] font-bold text-amber-700 mb-1">
                            <ShieldAlert size={12} /> Advertencia de seguridad
                          </label>
                          <input
                            value={guide.safetyWarning || ''}
                            onChange={(e) => updateGuide(idx, { safetyWarning: e.target.value })}
                            className="w-full rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="flex items-center gap-1 text-[11px] font-bold text-indigo-700 mb-1">
                            <Video size={12} /> Video Tutorial IA (Fase 4 HyperFrames — opcional)
                          </label>
                          <input
                            value={guide.videoUrl || ''}
                            onChange={(e) => updateGuide(idx, { videoUrl: e.target.value })}
                            placeholder="https://... (se llenará en Fase 4)"
                            className="w-full rounded-xl border border-indigo-200 bg-indigo-50/30 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: PROBAR ASESOR IA EN VIVO */}
            {activeTab === 'advisor_test' && (
              <section className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
                <div className="px-5 py-4 text-white flex items-center justify-between" style={{ background: 'linear-gradient(95deg, #09152b 0%, #066a9e 60%, #6d28d9 100%)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                      <Bot size={20} />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold">{config.advisor.assistantName}</h2>
                      <p className="text-[11px] text-sky-100">Simulador en vivo con tu base de conocimiento actual</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setChatMessages([{
                      role: 'assistant',
                      text: config.advisor.greeting,
                      whatsappUrl: `https://wa.me/${config.site.soportePhone}`
                    }])}
                    className="text-xs font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg"
                  >
                    Reiniciar
                  </button>
                </div>

                <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
                  {(config.advisor.quickPrompts || []).map((q, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendAdvisorTest(q)}
                      className="text-[11px] font-semibold bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 px-3 py-1.5 rounded-full transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto bg-white">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${
                          msg.role === 'user'
                            ? 'bg-slate-900 text-white rounded-br-sm'
                            : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      {msg.role === 'assistant' && msg.whatsappUrl && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <a
                            href={msg.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-full"
                          >
                            <MessageCircle size={13} /> Derivar a WhatsApp ({config.site.soporteDisplay})
                          </a>
                          {msg.provider && (
                            <span className="text-[10px] font-mono text-slate-400">motor: {msg.provider}</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="text-xs text-slate-400 italic">Analizando síntoma con Gemini 2.5 Flash…</div>
                  )}
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); sendAdvisorTest(); }}
                  className="p-3 border-t border-slate-200 bg-slate-50 flex gap-2"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe una falla como si fueras un cliente..."
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold disabled:opacity-50"
                  >
                    <Send size={15} /> Enviar
                  </button>
                </form>
              </section>
            )}

            {/* Barra de utilidades */}
            <footer className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div>
                {config.updatedAt
                  ? `Última publicación: ${new Date(config.updatedAt).toLocaleString('es-PE')}`
                  : 'Aún no publicado desde el CMS (mostrando configuración base de tu web).'}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold"
                >
                  <Download size={13} /> Exportar JSON
                </button>
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-red-50 text-slate-600 hover:text-red-700 font-semibold"
                >
                  <RotateCcw size={13} /> Restaurar Base
                </button>
              </div>
            </footer>
          </>
        )}
      </main>

      {/* Modal de 1 paso para activar lectura pública en Firebase Console */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Activa la lectura en vivo (1 sola vez)</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Tus datos privados de Coti Ya® siguen 100% protegidos. Solo habilitamos lectura pública para la carpeta <code>publicSite</code> que lee tu página web.
                </p>
              </div>
            </div>

            <pre className="bg-slate-900 text-emerald-300 text-[11px] p-4 rounded-2xl overflow-x-auto font-mono leading-relaxed">
              {PUBLIC_FIRESTORE_RULES_SNIPPET}
            </pre>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyRules}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                <Copy size={14} /> Copiar Reglas
              </button>
              <a
                href="https://console.firebase.google.com/project/coty-ya-app/firestore/rules"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                <ExternalLink size={14} /> Abrir Firebase Rules
              </a>
              <button
                type="button"
                onClick={handleRecheckPublic}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold"
              >
                <RefreshCw size={14} /> Ya lo pegué, verificar
              </button>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="ml-auto px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
