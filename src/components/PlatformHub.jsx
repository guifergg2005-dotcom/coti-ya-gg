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

export default function PlatformHub({ currentUser, saveStatus, onOpenCotiYa, onStartQuote, onOpenVisualizer, onLogout }) {
  return (
    <div className="min-h-dvh bg-[#F6F7F9] text-slate-900 relative overflow-x-hidden">
      {/* Sutil brillo ambiental superior */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] opacity-60"
        style={{
          background: 'radial-gradient(ellipse 70% 55% at 50% -10%, rgba(217, 155, 38, 0.14), rgba(14, 116, 144, 0.06) 50%, transparent 80%)'
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col min-h-dvh">
        {/* Cabecera minimalista flotante (sin barra de Coti Ya) */}
        <header className="flex items-center justify-between gap-4 mb-8 sm:mb-12">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="./hub/imagotipo.svg"
              alt="SERYVER G&G"
              className="h-9 sm:h-11 w-auto object-contain select-none"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 bg-white/90 border border-slate-900/[0.07] rounded-full px-3.5 py-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-xs text-slate-600">
              <Cloud size={13} className="text-emerald-600" />
              {saveStatus === 'saved' ? (
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <CheckCircle size={12} className="text-emerald-500" /> Sincronizado
                </span>
              ) : saveStatus === 'saving' ? (
                <span className="flex items-center gap-1 font-medium text-amber-600">
                  <RefreshCw size={12} className="animate-spin" /> Guardando…
                </span>
              ) : (
                <span className="font-medium text-slate-600">{currentUser?.username || 'SERYVER'}</span>
              )}
            </div>

            <div className="flex items-center gap-2 bg-white/90 border border-slate-900/[0.07] rounded-full pl-3 pr-1.5 py-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <span className="text-xs font-semibold text-slate-700 max-w-[110px] truncate">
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

        {/* Encabezado Editorial Limpio */}
        <section className="mb-8 sm:mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-semibold bg-white border border-slate-900/[0.08] text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Workspace · SERYVER G&amp;G S.A.C.
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-950 leading-[1.1]">
            Tu plataforma de herramientas en un solo lugar.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
            Selecciona el sistema con el que deseas trabajar hoy. Cada módulo opera de forma independiente y sincronizada con tu nube.
          </p>
        </section>

        {/* Bento Grid Asimétrico con Arquitectura Double-Bezel */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 flex-1">
          {/* TARJETA PRINCIPAL 1: COTI YA® (7 columnas en desktop) */}
          <div className="md:col-span-7 p-1.5 rounded-[2rem] bg-slate-900/[0.05] ring-1 ring-slate-900/[0.07]">
            <div
              onClick={onOpenCotiYa}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenCotiYa(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] bg-slate-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-8 overflow-hidden cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_12px_40px_rgba(15,23,42,0.12)]"
            >
              {/* Glow sutil interno */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25"
                style={{ background: 'radial-gradient(circle, #06b6d4 0%, transparent 70%)' }}
              />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center text-cyan-300">
                    <FileText size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Sistema Activo
                  </span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-cyan-300/80 font-semibold mb-1.5">
                    Gestión Comercial y Operativa
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Coti Ya®
                  </h2>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-lg">
                    Cotizaciones en formato oficial SERYVER, control de inventario y combos, obras activas, caja, alertas de mantenimiento y reportes.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {['Cotizaciones PDF', 'Inventario', 'Control de Obras', 'Caja y Reportes'].map(tag => (
                    <span key={tag} className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/[0.06] text-slate-300 ring-1 ring-white/10">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenCotiYa(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-white text-slate-950 pl-5 pr-1.5 py-1.5 text-sm font-bold transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                >
                  <span>Abrir Coti Ya®</span>
                  <span className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onStartQuote(); }}
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 text-white ring-1 ring-white/15 px-4 py-2.5 text-xs font-semibold transition-transform duration-150 active:scale-[0.97]"
                >
                  + Cotización Rápida
                </button>
              </div>
            </div>
          </div>

          {/* TARJETA PRINCIPAL 2: VISUALIZADOR IA DE PUERTAS SECCIONALES (5 columnas en desktop) */}
          <div className="md:col-span-5 p-1.5 rounded-[2rem] bg-amber-900/[0.05] ring-1 ring-amber-900/[0.09]">
            <div
              onClick={onOpenVisualizer}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenVisualizer(); }}
              className="group relative h-full rounded-[calc(2rem-0.375rem)] bg-white p-6 sm:p-7 flex flex-col justify-between gap-6 cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_rgba(15,23,42,0.05)]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 ring-1 ring-amber-200/80 flex items-center justify-center text-amber-600">
                    <Camera size={22} strokeWidth={1.75} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold bg-amber-50 text-amber-800 ring-1 ring-amber-200">
                    <Sparkles size={12} /> IA · Máx. 2 Fotos
                  </span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-amber-600 font-semibold mb-1.5">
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
                    <div className="w-9 h-9 rounded-full bg-slate-100 ring-2 ring-white flex items-center justify-center text-[11px] font-bold text-slate-600 shrink-0">
                      +6
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOpenVisualizer(); }}
                  className="inline-flex items-center gap-3 rounded-full bg-slate-950 hover:bg-slate-800 text-white pl-5 pr-1.5 py-1.5 text-sm font-bold transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                >
                  <span>Abrir Visualizador</span>
                  <span className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* TARJETA SECUNDARIA 3: INFORMES TÉCNICOS (6 columnas) */}
          <div className="md:col-span-6 p-1.5 rounded-[1.75rem] bg-slate-900/[0.025] ring-1 ring-slate-900/[0.05]">
            <div className="h-full rounded-[calc(1.75rem-0.375rem)] bg-white/75 p-5 sm:p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <ClipboardCheck size={20} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800 text-base">Informes de Instalación y Mantenimiento</h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                    Fase 2
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  Formulario rápido para técnicos con fotos y firma digital que genera un informe PDF oficial con logo, RUC y marca de agua.
                </p>
              </div>
            </div>
          </div>

          {/* TARJETA SECUNDARIA 4: GESTOR WEB Y ASESOR IA (6 columnas) */}
          <div className="md:col-span-6 p-1.5 rounded-[1.75rem] bg-slate-900/[0.025] ring-1 ring-slate-900/[0.05]">
            <div className="h-full rounded-[calc(1.75rem-0.375rem)] bg-white/75 p-5 sm:p-6 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Globe size={20} strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800 text-base">Gestor Web, Tutoriales y Asesor IA</h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 shrink-0">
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
        <footer className="mt-8 pt-4 border-t border-slate-900/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <img src="./hub/isotipo.svg" alt="" className="h-5 w-5 object-contain opacity-75" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span>SERYVER G&amp;G S.A.C. · Plataforma Operativa</span>
          </div>
          <span>RUC 20614510421</span>
        </footer>
      </div>
    </div>
  );
}
