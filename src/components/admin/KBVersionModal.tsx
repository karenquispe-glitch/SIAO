import React, { useState } from 'react';
import { X, Upload, Layers, CheckCircle2, FileText, AlertCircle } from 'lucide-react';
import { KBDocument, dataStore } from '../../services/dataStore';

interface KBVersionModalProps {
  isOpen: boolean;
  document: KBDocument | null;
  onClose: () => void;
  onVersionUpdated: () => void;
}

export const KBVersionModal: React.FC<KBVersionModalProps> = ({
  isOpen,
  document,
  onClose,
  onVersionUpdated,
}) => {
  if (!isOpen || !document) return null;

  const nextVersion = document.currentVersion + 1;

  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'Activo' | 'En revisión'>('Activo');
  const [newContent, setNewContent] = useState(document.content || '');
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.name.split('.').pop()?.toUpperCase() || 'PDF',
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.name.split('.').pop()?.toUpperCase() || 'PDF',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      setErrorMsg('Debe especificar las observaciones o cambios realizados en la nueva versión.');
      return;
    }

    dataStore.addKBDocumentVersion(document.id, {
      notes,
      newFile: selectedFile || undefined,
      newContent: document.entryType === 'texto' ? newContent : undefined,
      status,
      uploadedBy: 'Administrador SIAO',
    });

    onVersionUpdated();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#1D395D]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100">Actualizar Versión del Documento</h3>
              <p className="text-[10.5px] text-slate-300">Genera la versión v{nextVersion} conservando el historial anterior</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              Documento: <strong>{document.title}</strong> (Versión actual: v{document.currentVersion}).<br />
              La nueva versión se registrará como <strong>Versión {nextVersion}</strong>.
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* If File entry: File Upload */}
          {document.entryType === 'archivo' && (
            <div className="space-y-1.5">
              <label className="font-extrabold text-slate-800 text-[11px]">Cargar Archivo de la Nueva Versión</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleFileDrop}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  dragActive ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                }`}
              >
                <input type="file" id="version-file-input" className="hidden" accept=".pdf,.docx,.txt,.xlsx" onChange={handleFileChange} />
                <label htmlFor="version-file-input" className="cursor-pointer block space-y-1">
                  <Upload className="w-6 h-6 text-indigo-600 mx-auto" />
                  <span className="text-xs font-bold text-slate-800 block">
                    {selectedFile ? selectedFile.name : 'Haz clic o arrastra el archivo aquí'}
                  </span>
                  <span className="text-[10px] text-slate-500 block">Formatos permitidos: PDF, DOCX, TXT, XLSX (Máx. 15MB)</span>
                  {selectedFile && (
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-extrabold">
                      {selectedFile.size} · {selectedFile.type}
                    </span>
                  )}
                </label>
              </div>
            </div>
          )}

          {/* If Text entry: Textarea */}
          {document.entryType === 'texto' && (
            <div className="space-y-1.5">
              <label className="font-extrabold text-slate-800 text-[11px]">Contenido Actualizado (Versión {nextVersion})</label>
              <textarea
                rows={5}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Escriba aquí el nuevo texto institucional..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-mono text-slate-800"
              />
            </div>
          )}

          {/* Version Notes */}
          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-800 text-[11px]">Motivo y Cambios de la Versión *</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => { setNotes(e.target.value); setErrorMsg(''); }}
              placeholder="Ej.: Actualización de ponderaciones de admisión y requisitos de convalidación para la gestión 2026."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs text-slate-800"
            />
          </div>

          {/* Status Selection for new version */}
          <div className="space-y-1.5">
            <label className="font-extrabold text-slate-800 text-[11px]">Estado Inicial de la Versión {nextVersion}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStatus('Activo')}
                className={`p-3 rounded-xl border font-bold text-left flex items-center justify-between transition-all ${
                  status === 'Activo'
                    ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 ring-2 ring-emerald-400'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div>
                  <strong className="block text-xs">Activo</strong>
                  <span className="text-[10px] text-slate-500 font-normal">Sustituye la versión previa como fuente oficial</span>
                </div>
                {status === 'Activo' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => setStatus('En revisión')}
                className={`p-3 rounded-xl border font-bold text-left flex items-center justify-between transition-all ${
                  status === 'En revisión'
                    ? 'border-amber-500 bg-amber-50/50 text-amber-900 ring-2 ring-amber-400'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <div>
                  <strong className="block text-xs">En revisión</strong>
                  <span className="text-[10px] text-slate-500 font-normal">Queda en evaluación interna antes de publicarse</span>
                </div>
                {status === 'En revisión' && <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />}
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white rounded-xl font-bold text-xs transition-all shadow-md flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4 text-[#F0DD00]" /> Registrar Versión v{nextVersion}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
