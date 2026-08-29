import React, { useState } from 'react';
import { X, FileText, Eye, Layers, ShieldCheck, CheckCircle2, AlertCircle, Clock, Calendar, ToggleLeft, ToggleRight, Archive, Sparkles } from 'lucide-react';
import { KBDocument, dataStore } from '../../services/dataStore';
import { KBDocumentReaderModal } from './KBDocumentReaderModal';
import { KBVersionModal } from './KBVersionModal';

interface KBDocumentDetailModalProps {
  isOpen: boolean;
  document: KBDocument | null;
  onClose: () => void;
  onDocumentChanged: () => void;
}

export const KBDocumentDetailModal: React.FC<KBDocumentDetailModalProps> = ({
  isOpen,
  document,
  onClose,
  onDocumentChanged,
}) => {
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isVersionModalOpen, setIsVersionModalOpen] = useState(false);

  if (!isOpen || !document) return null;

  const handleToggleSIAO = () => {
    dataStore.toggleKBDocumentSIAO(document.id);
    onDocumentChanged();
  };

  const handleSetStatus = (newStatus: 'Activo' | 'Inactivo' | 'Archivado' | 'En revisión') => {
    dataStore.setKBDocumentStatus(document.id, newStatus);
    onDocumentChanged();
  };

  const getStatusBadge = () => {
    switch (document.status) {
      case 'Activo':
        return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Activo</span>;
      case 'En revisión':
        return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> En revisión</span>;
      case 'Inactivo':
        return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-slate-200 text-slate-700 border border-slate-300 flex items-center gap-1.5"><AlertCircle className="w-3.5 h-3.5" /> Inactivo</span>;
      case 'Archivado':
        return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-purple-100 text-purple-800 border border-purple-300 flex items-center gap-1.5"><Archive className="w-3.5 h-3.5" /> Archivado</span>;
      default:
        return null;
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full overflow-hidden text-xs flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-center shrink-0 border-b border-[#1D395D]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center font-black">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="px-2 py-0.5 text-[9.5px] font-extrabold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full">
                    {document.category}
                  </span>
                  <span className="px-2 py-0.5 text-[9.5px] font-bold bg-white/10 text-slate-200 rounded-full">
                    v{document.currentVersion}
                  </span>
                </div>
                <h3 className="font-extrabold text-sm text-slate-100">{document.title}</h3>
              </div>
            </div>

            <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto space-y-5 flex-1 bg-slate-50">
            {/* Status & Quick Action Summary */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {getStatusBadge()}
                <div className="border-l border-slate-200 pl-3">
                  <span className="text-slate-400 text-[10px] uppercase font-black block">Disponible para Asistente SIAO</span>
                  <strong className={`text-xs font-bold ${document.availableForSIAO ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {document.availableForSIAO ? 'Sí — Consultable por IA' : 'No — Restringido de IA'}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsReaderOpen(true)}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <Eye className="w-4 h-4" /> Ver documento
                </button>
                <button
                  onClick={() => setIsVersionModalOpen(true)}
                  className="px-3.5 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <Layers className="w-4 h-4 text-[#F0DD00]" /> Actualizar versión
                </button>
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
              <h4 className="font-extrabold text-slate-800 text-xs">Descripción e Identificación</h4>
              <p className="text-slate-600 leading-relaxed text-xs">{document.description}</p>
            </div>

            {/* Complete Metadata Grid */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Categoría</span>
                <strong className="text-slate-800 font-bold">{document.category}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Tipo de Documento</span>
                <strong className="text-slate-800 font-bold">{document.type}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Área Responsable</span>
                <strong className="text-slate-800 font-bold">{document.responsibleArea}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Alcance del Conocimiento</span>
                <strong className="text-slate-800 font-bold">{document.scope}</strong>
                <span className="text-slate-500 text-[10px] block">{document.scopeDetails}</span>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Fecha de Registro</span>
                <strong className="text-slate-800 font-bold">{document.createdAt}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-extrabold block">Última Actualización</span>
                <strong className="text-slate-800 font-bold">{document.updatedAt}</strong>
              </div>
            </div>

            {/* Observations Box */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-black block">Observación Interna / Control</span>
              <p className="text-slate-700 italic text-xs">
                {document.internalObservation || 'Sin observaciones adicionales.'}
              </p>
            </div>

            {/* Version History List */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" /> Historial de Versiones ({document.versions.length})
                </h4>
                <span className="text-[10px] text-slate-500">Conservado permanentemente en SIAO</span>
              </div>

              <div className="space-y-2">
                {document.versions.map((ver) => (
                  <div
                    key={ver.version}
                    className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                      ver.version === document.currentVersion
                        ? 'border-indigo-200 bg-indigo-50/40'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900">Versión {ver.version}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${
                          ver.status === 'Activo' ? 'bg-emerald-100 text-emerald-800' :
                          ver.status === 'En revisión' ? 'bg-amber-100 text-amber-800' :
                          ver.status === 'Archivado' ? 'bg-purple-100 text-purple-800' :
                          'bg-slate-200 text-slate-700'
                        }`}>
                          {ver.status}
                        </span>
                        {ver.version === document.currentVersion && (
                          <span className="px-2 py-0.5 bg-indigo-600 text-white font-extrabold text-[9px] rounded-full">
                            Versión Actual
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 font-medium">{ver.notes}</p>
                      <div className="text-[10.5px] text-slate-500 flex items-center gap-2">
                        <span>Registrado por: {ver.uploadedBy}</span>
                        <span>·</span>
                        <span>{ver.uploadedAt}</span>
                      </div>
                    </div>

                    {ver.fileName && (
                      <span className="text-[10.5px] font-bold text-indigo-700 bg-white px-2.5 py-1 border border-slate-200 rounded-lg shrink-0">
                        {ver.fileName}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Management Controls Box */}
            <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-3">
              <h4 className="font-extrabold text-xs text-[#F0DD00] flex items-center justify-between">
                <span>Acciones de Estado y Disponibilidad IA</span>
                <span className="text-[10px] text-slate-400 font-normal">SIAO Management Rules</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {/* Toggle Availability */}
                <button
                  onClick={handleToggleSIAO}
                  className={`p-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    document.availableForSIAO
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#F0DD00]" />
                  {document.availableForSIAO ? 'Desactivar para Asistente' : 'Habilitar para Asistente'}
                </button>

                {/* Activar / Desactivar */}
                {document.status === 'Activo' ? (
                  <button
                    onClick={() => handleSetStatus('Inactivo')}
                    className="p-2.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Inhabilitar Documento
                  </button>
                ) : (
                  <button
                    onClick={() => handleSetStatus('Activo')}
                    className="p-2.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Activar Documento
                  </button>
                )}

                {/* Archivar */}
                <button
                  onClick={() => handleSetStatus('Archivado')}
                  disabled={document.status === 'Archivado'}
                  className={`p-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    document.status === 'Archivado'
                      ? 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      : 'bg-purple-500/20 text-purple-300 border-purple-500/40 hover:bg-purple-500/30'
                  }`}
                >
                  <Archive className="w-4 h-4" />
                  {document.status === 'Archivado' ? 'Ya está Archivado' : 'Archivar Documento'}
                </button>
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
            <span className="text-[11px] text-slate-500 italic">
              Los documentos en SIAO no se eliminan definitivamente para preservar la trazabilidad institucional.
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>

      {/* Reader Modal */}
      <KBDocumentReaderModal
        isOpen={isReaderOpen}
        document={document}
        onClose={() => setIsReaderOpen(false)}
      />

      {/* Version Modal */}
      <KBVersionModal
        isOpen={isVersionModalOpen}
        document={document}
        onClose={() => setIsVersionModalOpen(false)}
        onVersionUpdated={onDocumentChanged}
      />
    </>
  );
};
