import React from 'react';
import {
  FileText, Camera, ClipboardCheck, Globe, ArrowUpRight, Sparkles, LogOut, CheckCircle, RefreshCw, Cloud, ShieldCheck, MapPin, PenTool
} from 'lucide-react';

const PREVIEW_SWATCHES = [
  { name: 'Caoba Liso', src: './panel-colors/caoba-liso.jpeg' },
  { name: 'Cedro Dorado', src: './panel-colors/cedro-dorado.jpeg' },
  { name: 'Nogal Oscuro', src: './panel-colors/nogal-oscuro.jpeg' },
  { name: 'Roble Liso', src: './panel-colors/roble-liso.jpeg' },
  { name: 'Ébano Natural', src: './panel-colors/ebano-natural.jpeg' }
];

export default function PlatformHub({ currentUser, saveStatus, onOpenCotiYa, onStartQuote, onOpenVisualizer, onOpenReports, onOpenWebCms, onLogout }) {
  return (
    <div
      className="min-h-dvh text-slate-900 relative overflow-x-hidden"
      style={{
        background: 'linear-gradient(145deg, #ffffff 0%, #eef5ff 35%, #ede9fe 70%, #fae8ff 100%)'
      }}
    >
      {/* Malla atmosférica con los colores reales del imagotipo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 60% 45% at 10% 10%, rgba(59, 186, 175, 0.24), transparent 65%)',
            'radial-gradient(ellipse 55% 45% at 92% 8%, rgba(216, 15, 146, 0.16), transparent 60%)',
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(6, 106, 158, 0.16), transparent 68%)',
            'radial-gradient(ellipse 60% 50% at 85% 92%, rgba(109, 40, 217, 0.16), transparent 65%)'
          ].join(', ')
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col min-h-dvh">
        {/* Barra flotante mínima */}
        <header className="flex items-center justify-between gap-3 mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-bold bg-white/85 border border-indigo-950/[0.08] text-[#066a9e] shadow-[0_2px_12px_rgba(6,106,158,0.08)]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#3bbaaf] via-[#066a9e] to-[#d80f92]" />
            Ecosistema SERYVER G&amp;G
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 bg-white/85 border border-indigo-950/[0.08] rounded-full px-3.5 py-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] text-xs text-slate-600">
              <Cloud size={13} className="text-[#066a9e]" />
              {saveStatus === 'saved' ? (
                <span className="flex items-center gap-1 font-semibold text-slate-700">
                  <CheckCircle size={12} className="text-emerald-500" /> Sincronizado
                </span>
              ) : saveStatus === 'saving' ? (
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <RefreshCw size={12} className="animate-spin" /> Guardando…
                </span>
              ) : (
                <span className="font-semibold text-slate-600">{currentUser?.username || 'SERYVER'}</span>
              )}
            </div>

            <div className="flex items-center gap-2 bg-white/85 border border-indigo-950/[0.08] rounded-full pl-3.5 pr-1.5 py-1 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
              <span className="text-xs font-bold text-slate-700 max-w-[110px] truncate">
                {currentUser?.username || 'Admin'}
              </span>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  title="Cerrar Sesión"
                  className="w-7 h-7 rounded-full bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 flex items-center justify-center transition-transform duration-150 ease-out active:scale-95"
                >
                  <LogOut size={14} />
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Hero Editorial con Imagotipo Grande */}
        <section className="mb-8 sm:mb-10 flex flex-col sm:flex-row items-center gap-5 sm:gap-8 text-center sm:text-left">
          <div className="p-2 rounded-[2.1rem] bg-white/75 ring-1 ring-indigo-950/[0.08] shadow-[0_18px_44px_rgba(6,106,158,0.14)] shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-[calc(2.1rem-0.5rem)] bg-white flex items-center justify-center p-2.5 overflow-hidden">
              <img
                src="./hub/imagotipo.svg"
                alt="SERYVER G&G S.A.C."
                className="w-full h-full object-contain select-none scale-110"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          </div>

          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight text-slate-950 leading-[1.08]">
              Tu centro operativo{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(95deg, #066a9e 0%, #6d28d9 52%, #d80f92 100%)' }}
              >
                SERYVER G&amp;G.
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Cada herramienta trabaja en su propio entorno limpio, rápido en celular y sincronizado con la nube. Elige tu módulo para empezar.
            </p>
          </div>
        </section>

        {/* GRID PRINCIPAL DE 3 MÓDULOS ACTIVOS (CADA UNO CON IDENTIDAD VISUAL PROPIA) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 flex-1">
          {/* MÓDULO 1: COTI YA® — Estilo Ejecutivo Azul Nocturno (6 cols) */}
          <div className="lg:col-span-6 p-1.5 rounded-[2rem] bg-gradient-to-br from-[#066a9e]/25 via-indigo-500/15 to-[#3bbaaf]/25 ring-1 ring-indigo-950/[0.1]">
            <div
              onClick={onOpenCotiYa}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenCotiYa(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] text-white p-6 sm:p-7 flex flex-col justify-between gap-7 overflow-hidden cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_18px_44px_rgba(15,23,42,0.18)]"
              style={{ background: 'linear-gradient(135deg, #09152b 0%, #10254a 55%, #1f1b4d 100%)' }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #3bbaaf 0%, transparent 70%)' }} />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center text-[#48c8b3]">
                    <FileText size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-[#3bbaaf]/20 text-[#9bf0e4] ring-1 ring-[#3bbaaf]/35">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#48c8b3]" /> Comercial
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">Coti Ya®</h2>
                  <p className="mt-2 text-sm text-slate-200/90 leading-relaxed">
                    Cotizaciones PDF oficiales con tus logos reales, subtotales editables, inventario, obras, caja y reportes en vivo.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {['Cotizaciones', 'Inventario', 'Obras', 'Caja'].map(tag => (
                    <span key={tag} className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.08] text-slate-200 ring-1 ring-white/10">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenCotiYa(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-white text-slate-950 pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-sm transition-transform duration-150 active:scale-[0.97]"
                >
                  <span>Abrir Coti Ya®</span>
                  <span className="w-8 h-8 rounded-full bg-[#066a9e] text-white flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onStartQuote(); }}
                  className="inline-flex items-center rounded-full bg-white/10 hover:bg-white/15 text-white ring-1 ring-white/20 px-4 py-2.5 text-xs font-semibold active:scale-[0.97] transition-transform"
                >
                  + Cotización Rápida
                </button>
              </div>
            </div>
          </div>

          {/* MÓDULO 2: INFORMES TÉCNICOS PDF — Estilo Ingeniería Turquesa/Esmeralda (6 cols) */}
          <div className="lg:col-span-6 p-1.5 rounded-[2rem] bg-gradient-to-br from-[#3bbaaf]/30 via-teal-400/15 to-[#066a9e]/25 ring-1 ring-teal-900/[0.12]">
            <div
              onClick={onOpenReports}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenReports?.(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] text-white p-6 sm:p-7 flex flex-col justify-between gap-7 overflow-hidden cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_18px_44px_rgba(6,106,158,0.18)]"
              style={{ background: 'linear-gradient(135deg, #064e5b 0%, #066a9e 58%, #0f3c68 100%)' }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #48c8b3 0%, transparent 70%)' }} />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 ring-1 ring-white/20 flex items-center justify-center text-white">
                    <ClipboardCheck size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-white/15 text-teal-100 ring-1 ring-white/25">
                    <ShieldCheck size={12} /> Nuevo · Fase 2
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
                    Informes Técnicos PDF
                  </h2>
                  <p className="mt-2 text-sm text-sky-100/90 leading-relaxed">
                    Formulario rápido de instalación y mantenimiento para técnicos en obra: fotos con sello GPS/hora, deslinde de imperfecciones y firma digital.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/12 text-white ring-1 ring-white/15">
                    <MapPin size={11} /> Fotos + GPS
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/12 text-white ring-1 ring-white/15">
                    <PenTool size={11} /> Firma Táctil
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/12 text-white ring-1 ring-white/15">
                    PDF Oficial A4
                  </span>
                </div>
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenReports?.(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-white text-slate-950 pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-sm transition-transform duration-150 active:scale-[0.97]"
                >
                  <span>Crear Informe Técnico</span>
                  <span className="w-8 h-8 rounded-full bg-[#3bbaaf] text-slate-950 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* MÓDULO 3: VISUALIZADOR IA DE PUERTAS SECCIONALES — Estilo Luminoso Violeta/Magenta (7 cols) */}
          <div className="lg:col-span-7 p-1.5 rounded-[2rem] bg-gradient-to-br from-violet-400/25 via-white/70 to-[#d80f92]/25 ring-1 ring-violet-900/[0.1]">
            <div
              onClick={onOpenVisualizer}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenVisualizer(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] bg-white/95 p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_14px_36px_rgba(109,40,217,0.09)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 ring-1 ring-violet-200 flex items-center justify-center text-[#6d28d9]">
                      <Camera size={21} strokeWidth={1.75} />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold bg-fuchsia-50 text-[#d80f92] ring-1 ring-fuchsia-200">
                      <Sparkles size={12} /> Puertas Seccionales · IA
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                      Visualizador IA en Fachada
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500 leading-relaxed max-w-lg">
                      Sube la fachada del cliente, elige uno de los <b>11 colores reales con vetas de madera</b> y envía el pack completo (fotos + prompt) directo a tu WhatsApp 902 874 946.
                    </p>
                  </div>
                </div>

                {/* Swatches circulares */}
                <div className="flex items-center -space-x-2 shrink-0 sm:pt-2">
                  {PREVIEW_SWATCHES.map((sw) => (
                    <div key={sw.name} title={sw.name} className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white shadow bg-slate-200 shrink-0">
                      <img src={sw.src} alt={sw.name} className="w-full h-full object-cover scale-150" />
                    </div>
                  ))}
                  <div className="w-10 h-10 rounded-full bg-violet-100 ring-2 ring-white flex items-center justify-center text-[11px] font-extrabold text-[#6d28d9] shrink-0">
                    +6
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenVisualizer(); }}
                  className="inline-flex items-center gap-3 rounded-full text-white pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-md transition-transform duration-150 active:scale-[0.97]"
                  style={{ background: 'linear-gradient(95deg, #066a9e 0%, #6d28d9 58%, #d80f92 100%)' }}
                >
                  <span>Abrir Visualizador IA</span>
                  <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* MÓDULO 4: GESTOR WEB & ASESOR IA — Estilo Editorial Magenta/Índigo (5 cols) */}
          <div className="lg:col-span-5 p-1.5 rounded-[2rem] bg-gradient-to-br from-[#d80f92]/25 via-indigo-400/20 to-[#066a9e]/25 ring-1 ring-fuchsia-900/[0.12]">
            <div
              onClick={onOpenWebCms}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenWebCms?.(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] text-white p-6 flex flex-col justify-between gap-5 overflow-hidden cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_18px_40px_rgba(109,40,217,0.18)]"
              style={{ background: 'linear-gradient(145deg, #2e1065 0%, #5b21b6 52%, #a21caf 100%)' }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-35" style={{ background: 'radial-gradient(circle, #f472b6 0%, transparent 70%)' }} />

              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 ring-1 ring-white/20 text-white flex items-center justify-center">
                    <Globe size={20} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 text-fuchsia-100 ring-1 ring-white/25">
                    <Sparkles size={11} /> Nuevo · Fase 3
                  </span>
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-xl tracking-tight">
                    Gestor Web &amp; Asesor IA
                  </h3>
                  <p className="text-xs sm:text-sm text-fuchsia-100/90 mt-1.5 leading-relaxed">
                    Panel estilo WordPress para editar tu web <b>SERYVER-PIURA</b> en vivo y entrenar el <b>Asesor Técnico IA</b> con derivación a WhatsApp.
                  </p>
                </div>
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenWebCms?.(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-white text-slate-950 pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-sm transition-transform duration-150 active:scale-[0.97]"
                >
                  <span>Abrir Gestor Web</span>
                  <span className="w-8 h-8 rounded-full bg-[#6d28d9] text-white flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Pie discreto */}
        <footer className="mt-8 pt-4 border-t border-indigo-950/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img src="./hub/isotipo.svg" alt="" className="h-6 w-6 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="font-semibold">SERYVER G&amp;G S.A.C. · Plataforma Operativa</span>
          </div>
          <span className="font-mono text-slate-400">RUC 20614510421</span>
        </footer>
      </div>
    </div>
  );
}
