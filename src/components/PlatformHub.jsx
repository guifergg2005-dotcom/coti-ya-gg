import React from 'react';
import {
  FileText, Camera, ClipboardCheck, Globe, ArrowUpRight, Sparkles, LogOut, CheckCircle, RefreshCw, Cloud
} from 'lucide-react';

const PREVIEW_SWATCHES = [
  { name: 'Caoba Liso', src: './panel-colors/caoba-liso.jpeg' },
  { name: 'Cedro Dorado', src: './panel-colors/cedro-dorado.jpeg' },
  { name: 'Nogal Oscuro', src: './panel-colors/nogal-oscuro.jpeg' },
  { name: 'Roble Liso', src: './panel-colors/roble-liso.jpeg' },
  { name: 'Ébano Natural', src: './panel-colors/ebano-natural.jpeg' }
];

export default function PlatformHub({ currentUser, saveStatus, onOpenCotiYa, onStartQuote, onOpenVisualizer, onOpenReports, onLogout }) {
  return (
    <div
      className="min-h-dvh text-slate-900 relative overflow-x-hidden"
      style={{
        background: 'linear-gradient(135deg, #ffffff 0%, #eff5ff 36%, #eef0ff 68%, #f6ebff 100%)'
      }}
    >
      {/* Gradiente atmosférico con colores del imagotipo (azul #066a9e, turquesa #3bbaaf, violeta #7c3aed y magenta #d80f92) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 65% 50% at 12% 8%, rgba(59, 186, 175, 0.22), transparent 65%)',
            'radial-gradient(ellipse 60% 50% at 88% 12%, rgba(216, 15, 146, 0.14), transparent 62%)',
            'radial-gradient(ellipse 70% 55% at 52% 0%, rgba(6, 106, 158, 0.16), transparent 68%)',
            'radial-gradient(ellipse 65% 55% at 80% 92%, rgba(124, 58, 237, 0.16), transparent 65%)',
            'radial-gradient(ellipse 55% 45% at 18% 90%, rgba(59, 130, 246, 0.14), transparent 65%)'
          ].join(', ')
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col min-h-dvh">
        {/* Barra superior mínima de estado y cuenta (sin barra de Coti Ya) */}
        <header className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-bold bg-white/85 border border-indigo-900/[0.08] text-[#066a9e] shadow-[0_2px_10px_rgba(6,106,158,0.08)]">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#3bbaaf] via-[#066a9e] to-[#d80f92]" />
            Plataforma SERYVER G&amp;G
          </span>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 bg-white/85 border border-indigo-900/[0.08] rounded-full px-3.5 py-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)] text-xs text-slate-600">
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

            <div className="flex items-center gap-2 bg-white/85 border border-indigo-900/[0.08] rounded-full pl-3.5 pr-1.5 py-1 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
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

        {/* Encabezado Hero con Imagotipo Grande y Protagonista */}
        <section className="mb-8 sm:mb-10 flex flex-col sm:flex-row items-center sm:items-center gap-5 sm:gap-8 text-center sm:text-left">
          <div className="p-2 rounded-[2rem] bg-white/70 ring-1 ring-indigo-900/[0.08] shadow-[0_14px_40px_rgba(6,106,158,0.14)] shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-[calc(2rem-0.5rem)] bg-white flex items-center justify-center p-2.5 overflow-hidden">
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
              Tu plataforma de herramientas{' '}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(95deg, #066a9e 0%, #6d28d9 55%, #d80f92 100%)' }}
              >
                en un solo lugar.
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Selecciona el sistema con el que deseas trabajar hoy. Cada módulo opera de forma independiente y sincronizada con tu nube.
            </p>
          </div>
        </section>

        {/* Bento Grid Asimétrico con Arquitectura Double-Bezel */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 flex-1">
          {/* TARJETA PRINCIPAL 1: COTI YA® (7 columnas en desktop) */}
          <div className="md:col-span-7 p-1.5 rounded-[2rem] bg-gradient-to-br from-[#066a9e]/20 via-indigo-500/15 to-[#d80f92]/20 ring-1 ring-indigo-900/[0.1]">
            <div
              onClick={onOpenCotiYa}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenCotiYa(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] text-white p-6 sm:p-8 flex flex-col justify-between gap-8 overflow-hidden cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_16px_44px_rgba(15,23,42,0.16)]"
              style={{
                background: 'linear-gradient(135deg, #0b1630 0%, #122147 52%, #24194a 100%)'
              }}
            >
              {/* Glows sutiles en colores del imagotipo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-35"
                style={{ background: 'radial-gradient(circle, #3bbaaf 0%, transparent 70%)' }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full opacity-25"
                style={{ background: 'radial-gradient(circle, #d80f92 0%, transparent 70%)' }}
              />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center text-[#48c8b3]">
                    <FileText size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-[#3bbaaf]/20 text-[#9bf0e4] ring-1 ring-[#3bbaaf]/35">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#48c8b3]" />
                    Sistema Activo
                  </span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#7ddbd0] font-semibold mb-1.5">
                    Gestión Comercial y Operativa
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Coti Ya®
                  </h2>
                  <p className="mt-2 text-sm text-slate-200/90 leading-relaxed max-w-lg">
                    Cotizaciones en formato oficial SERYVER, control de inventario y combos, obras activas, caja, alertas de mantenimiento y reportes.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {['Cotizaciones PDF', 'Inventario', 'Control de Obras', 'Caja y Reportes'].map(tag => (
                    <span key={tag} className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.08] text-slate-200 ring-1 ring-white/12">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenCotiYa(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-white text-slate-950 pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                >
                  <span>Abrir Coti Ya®</span>
                  <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#066a9e] to-[#6d28d9] text-white flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onStartQuote(); }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 text-white ring-1 ring-white/20 px-4 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.97]"
                >
                  + Cotización Rápida
                </button>
              </div>
            </div>
          </div>

          {/* TARJETA PRINCIPAL 2: VISUALIZADOR IA DE PUERTAS SECCIONALES (5 columnas en desktop) */}
          <div className="md:col-span-5 p-1.5 rounded-[2rem] bg-gradient-to-br from-[#3bbaaf]/20 via-blue-400/15 to-[#d80f92]/20 ring-1 ring-indigo-900/[0.08]">
            <div
              onClick={onOpenVisualizer}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenVisualizer(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] bg-white/95 p-6 sm:p-7 flex flex-col justify-between gap-6 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_12px_36px_rgba(91,33,182,0.08)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-violet-100 ring-1 ring-violet-200/80 flex items-center justify-center text-[#6d28d9]">
                    <Camera size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold bg-gradient-to-r from-violet-50 to-pink-50 text-[#a21caf] ring-1 ring-fuchsia-200">
                    <Sparkles size={12} /> IA · Máx. 2 Fotos
                  </span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#066a9e] font-bold mb-1.5">
                    Puertas Seccionales
                  </p>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                    Visualizador IA en Fachada
                  </h2>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                    Sube la foto de la fachada del cliente, elige el color real del panel con sus vetas de madera y envía 2 propuestas realistas por WhatsApp.
                  </p>
                </div>

                {/* Vista previa circular de colores reales de paneles */}
                <div className="pt-1">
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-slate-400 font-semibold mb-2">
                    11 Colores Reales de Paneles
                  </span>
                  <div className="flex items-center -space-x-2">
                    {PREVIEW_SWATCHES.map((sw) => (
                      <div
                        key={sw.name}
                        title={sw.name}
                        className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-white shadow-sm bg-slate-200 shrink-0"
                      >
                        <img
                          src={sw.src}
                          alt={sw.name}
                          className="w-full h-full object-cover scale-150"
                        />
                      </div>
                    ))}
                    <div className="w-9 h-9 rounded-full bg-indigo-50 ring-2 ring-white flex items-center justify-center text-[11px] font-bold text-[#066a9e] shrink-0">
                      +6
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenVisualizer(); }}
                  className="inline-flex items-center gap-3 rounded-full text-white pl-5 pr-1.5 py-1.5 text-sm font-bold shadow-md transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                  style={{ background: 'linear-gradient(95deg, #066a9e 0%, #6d28d9 60%, #d80f92 100%)' }}
                >
                  <span>Abrir Visualizador</span>
                  <span className="w-8 h-8 rounded-full bg-white text-slate-950 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* TARJETA ACTIVA 3: INFORMES TÉCNICOS PDF (6 columnas) */}
          <div className="md:col-span-6 p-1.5 rounded-[1.75rem] bg-gradient-to-br from-[#066a9e]/18 via-sky-400/12 to-[#3bbaaf]/20 ring-1 ring-sky-900/[0.08]">
            <div
              onClick={onOpenReports}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenReports?.(); }}
              className="group h-full rounded-[calc(1.75rem-0.375rem)] bg-white/95 p-5 sm:p-6 flex flex-col justify-between gap-4 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_8px_28px_rgba(6,106,158,0.08)]"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 ring-1 ring-sky-200/80 text-[#066a9e] flex items-center justify-center shrink-0">
                  <ClipboardCheck size={21} strokeWidth={1.75} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-extrabold text-slate-900 text-base">Informes de Instalación y Mantenimiento</h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 shrink-0">
                      Activo · Fase 2
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                    Formulario rápido de campo para técnicos con fotos (sello de hora/GPS), checklist, firma digital táctil y PDF oficial SERYVER.
                  </p>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenReports?.(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-[#066a9e] hover:bg-sky-800 text-white pl-4 pr-1.5 py-1.5 text-xs font-bold shadow-sm transition-transform duration-150 active:scale-[0.97]"
                >
                  <span>Abrir Informes Técnicos</span>
                  <span className="w-7 h-7 rounded-full bg-white text-[#066a9e] flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={15} />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* TARJETA SECUNDARIA 4: GESTOR WEB Y ASESOR IA (6 columnas) */}
          <div className="md:col-span-6 p-1.5 rounded-[1.75rem] bg-white/55 ring-1 ring-indigo-900/[0.06]">
            <div className="h-full rounded-[calc(1.75rem-0.375rem)] bg-white/85 p-5 sm:p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-violet-50 text-[#6d28d9] flex items-center justify-center shrink-0">
                <Globe size={20} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800 text-base">Gestor Web, Tutoriales y Asesor IA</h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-50 text-[#6d28d9] shrink-0">
                    Fase 3 y 4
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Edita textos, imágenes y tutoriales de tu web SERYVER con asesoría inteligente, derivación a WhatsApp y personajes animados.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pie discreto */}
        <footer className="mt-8 pt-4 border-t border-indigo-900/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img src="./hub/isotipo.svg" alt="" className="h-6 w-6 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="font-medium">SERYVER G&amp;G S.A.C. · Plataforma Operativa</span>
          </div>
          <span className="font-mono text-slate-400">RUC 20614510421</span>
        </footer>
      </div>
    </div>
  );
}
