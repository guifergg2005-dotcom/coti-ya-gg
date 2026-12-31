import React from 'react';
import {
  FileText, Camera, ClipboardCheck, Globe, ArrowRight, Sparkles, CheckCircle, Clock, ShieldCheck, Layers
} from 'lucide-react';

export default function PlatformHub({ currentUser, onOpenCotiYa, onStartQuote, onOpenVisualizer }) {
  return (
    <div className="space-y-6 animate-fade-in pb-6">
      {/* Banner de Bienvenida */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 text-white rounded-2xl p-5 sm:p-8 shadow-lg border border-slate-700/60 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-cyan-500/20 border border-cyan-400/30 text-cyan-200 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase">
              <Layers size={14} /> Plataforma Integral · SERYVER G&amp;G S.A.C.
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Centro de Herramientas SERYVER
            </h2>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
              Bienvenido, <b className="text-white">{currentUser?.username || 'Equipo'}</b>. Aquí tienes separados tus sistemas de trabajo: cotizaciones, visualizador de portones con IA para visitas a clientes y los próximos módulos técnicos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={onStartQuote}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <FileText size={16} /> Nueva Cotización
            </button>
            <button
              onClick={onOpenVisualizer}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <Sparkles size={16} /> Visualizar Portón IA
            </button>
          </div>
        </div>
      </div>

      {/* Cuadrícula de Módulos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Módulo 1: Coti Ya */}
        <div
          onClick={onOpenCotiYa}
          className="group bg-white rounded-2xl p-5 sm:p-6 border-2 border-cyan-100 hover:border-cyan-500 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="p-3 rounded-xl bg-cyan-600 text-white shadow-md shadow-cyan-600/20">
                <FileText size={24} />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle size={12} /> Activo
              </span>
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-cyan-700 transition-colors">
                Coti Ya® · Sistema Comercial
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Cotizaciones en formato oficial SERYVER, control de inventario y combos, seguimiento de obras, caja, alertas de mantenimiento y reportes sincronizados en la nube.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-sm font-bold text-cyan-700">
            <span>Entrar a Coti Ya®</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Módulo 2: Visualizador IA de Portones */}
        <div
          onClick={onOpenVisualizer}
          className="group bg-white rounded-2xl p-5 sm:p-6 border-2 border-amber-200 hover:border-amber-500 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20">
                <Camera size={24} />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                <Sparkles size={12} /> Nuevo · Fase 1
              </span>
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-amber-700 transition-colors">
                Visualizador IA de Portones en Fachada
              </h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Toma o sube una foto de la fachada del cliente, elige medidas, tipo de portón y color de panel, ajusta el prompt JSON y genera hasta <b>2 propuestas realistas</b> listas para enviar por WhatsApp.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-sm font-bold text-amber-700">
            <span>Abrir Visualizador IA</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Módulo 3: Informes de Instalación y Mantenimiento */}
        <div className="bg-slate-50 rounded-2xl p-5 sm:p-6 border border-dashed border-slate-300 flex flex-col justify-between gap-4 opacity-90">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="p-3 rounded-xl bg-slate-700 text-white">
                <ClipboardCheck size={24} />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                <Clock size={12} /> Próxima Fase 2
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Informes de Instalación y Mantenimiento
              </h3>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                Formulario rápido de campo para técnicos: llena datos clave, sube fotos y firma en pantalla para generar un informe PDF formal con logo, RUC, eslogan y marca de agua.
              </p>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-slate-400">
            En preparación · Carpeta lista en D:\Seryver_Plataforma_Recursos\04_Informes_Instalacion_Mantenimiento
          </div>
        </div>

        {/* Módulo 4: Gestor Web, Tutoriales y Asesor IA */}
        <div className="bg-slate-50 rounded-2xl p-5 sm:p-6 border border-dashed border-slate-300 flex flex-col justify-between gap-4 opacity-90">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="p-3 rounded-xl bg-indigo-700 text-white">
                <Globe size={24} />
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Clock size={12} /> Próxima Fase 3 y 4
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Gestor Web, Tutoriales y Asesor IA
              </h3>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                Panel tipo WordPress para editar textos e imágenes de tu web SERYVER, gestionar tutoriales de fallas comunes con Asesor IA, derivación a WhatsApp y personajes animados.
              </p>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-slate-400">
            En preparación · Conectado a tu proyecto web SERYVER-PIURA-DEV
          </div>
        </div>
      </div>

      {/* Nota de seguridad y sincronización */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
        <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
        <span>
          Tus datos de <b>Coti Ya®</b> siguen sincronizados en tiempo real con Firebase en laptop, celular y Android. La clave de Google Gemini se ejecuta de forma segura en el servidor.
        </span>
      </div>
    </div>
  );
}
