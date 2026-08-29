import React from 'react';
import { X, FileText, Download, ShieldCheck, CheckCircle2, Clock, Calendar, Layers, Eye } from 'lucide-react';
import { KBDocument } from '../../services/dataStore';

interface KBDocumentReaderModalProps {
  isOpen: boolean;
  document: KBDocument | null;
  onClose: () => void;
}

export const KBDocumentReaderModal: React.FC<KBDocumentReaderModalProps> = ({
  isOpen,
  document,
  onClose,
}) => {
  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full overflow-hidden text-xs flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-center shrink-0 border-b border-[#1D395D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center font-black">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 text-[9.5px] font-extrabold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full inline-block mb-1">
                Visualizador de documento · Versión {document.currentVersion}
              </span>
              <h3 className="font-extrabold text-sm text-slate-100">{document.title}</h3>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Viewer Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50">
          {/* Metadata Subheader */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Categoría</span>
              <strong className="text-slate-800 font-bold">{document.category}</strong>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Tipo</span>
              <strong className="text-slate-800 font-bold">{document.type}</strong>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Alcance</span>
              <strong className="text-slate-800 font-bold">{document.scope}</strong>
            </div>
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Estado</span>
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                {document.status}
              </span>
            </div>
          </div>

          {/* Document Content Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" /> Contenido Institucional Oficial
              </h4>
              <span className="text-[10.5px] text-slate-500">Última actualización: {document.updatedAt}</span>
            </div>

            {/* If written text entry */}
            {document.entryType === 'texto' && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 font-sans leading-relaxed whitespace-pre-wrap text-xs">
                {document.content || document.description}
              </div>
            )}

            {/* If uploaded file */}
            {document.entryType === 'archivo' && (
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50/50 border border-indigo-200 rounded-xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                      {document.fileInfo?.type || 'PDF'}
                    </div>
                    <div>
                      <strong className="text-slate-900 font-bold block text-xs">{document.fileInfo?.name || `${document.title}.pdf`}</strong>
                      <span className="text-slate-500 text-[11px]">Tamaño: {document.fileInfo?.size || '2.4 MB'} · Formato: {document.fileInfo?.type || 'PDF'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => alert(`Simulación: Descargando ${document.fileInfo?.name || document.title}`)}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                  >
                    <Download className="w-4 h-4" /> Descargar
                  </button>
                </div>

                {/* Simulated Doc Reader Layout */}
                <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 text-slate-800 shadow-inner">
                  <div className="text-center border-b border-slate-200 pb-4 space-y-1">
                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block">ESAM - Sistema de Gestión de Calidad e Información Institucional</span>
                    <h2 className="text-base font-black text-[#0E1B3A]">{document.title}</h2>
                    <p className="text-xs text-slate-500">{document.description}</p>
                  </div>

                  <div className="space-y-3 text-xs leading-relaxed text-slate-700">
                    <p className="font-semibold text-slate-900">
                      1. OBJETO Y ALCANCE INSTITUCIONAL
                    </p>
                    <p>
                      El presente documento establece las directrices normativas e instrucciones operativas en la sede {document.scopeDetails || document.scope}. Es de cumplimiento obligatorio para el área de {document.responsibleArea} y usuarios autorizados.
                    </p>

                    <p className="font-semibold text-slate-900">
                      2. INTEGRACIÓN CON EL ASISTENTE SIAO
                    </p>
                    <p>
                      {document.availableForSIAO
                        ? 'Este documento está habilitado para consultas automáticas del Asistente SIAO. Sus cláusulas y procedimientos alimentan las respuestas operativas del sistema.'
                        : 'Este documento se encuentra deshabilitado para el Asistente SIAO. Únicamente puede ser consultado manualmente por personal administrativo autorizado.'}
                    </p>

                    <p className="font-semibold text-slate-900">
                      3. OBSERVACIONES DE CONTROL INTERNO
                    </p>
                    <p className="italic text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      "{document.internalObservation || 'Sin observaciones registradas.'}"
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-all"
          >
            Cerrar visualizador
          </button>
        </div>
      </div>
    </div>
  );
};
