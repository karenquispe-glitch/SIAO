import React, { useState } from 'react';
import { X, Upload, FileText, PenTool, CheckCircle2, Sparkles, Layers, ShieldCheck, AlertCircle } from 'lucide-react';
import { dataStore, KBDocument } from '../../services/dataStore';

interface KBDocumentAddModalProps {
  isOpen: boolean;
  initialMode?: 'archivo' | 'texto';
  onClose: () => void;
  onDocumentAdded: () => void;
}

export const KBDocumentAddModal: React.FC<KBDocumentAddModalProps> = ({
  isOpen,
  initialMode = 'archivo',
  onClose,
  onDocumentAdded,
}) => {
  const [entryType, setEntryType] = useState<'archivo' | 'texto'>(initialMode);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<KBDocument['category']>('General');
  const [type, setType] = useState<KBDocument['type']>('Reglamento');
  const [responsibleArea, setResponsibleArea] = useState<KBDocument['responsibleArea']>('Admisiones');
  const [scope, setScope] = useState<KBDocument['scope']>('General');
  const [scopeDetails, setScopeDetails] = useState('');
  const [status, setStatus] = useState<KBDocument['status']>('Activo');
  const [availableForSIAO, setAvailableForSIAO] = useState(true);
  const [internalObservation, setInternalObservation] = useState('');
  const [content, setContent] = useState('');

  // File upload state
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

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
      setErrorMsg('');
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
      setErrorMsg('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Debe ingresar el título del documento o entrada.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Debe ingresar una descripción breve.');
      return;
    }
    if (entryType === 'archivo' && !selectedFile) {
      // Simulate default file if not uploaded
      setSelectedFile({
        name: `${title.replace(/\s+/g, '_')}_v1.pdf`,
        size: '1.5 MB',
        type: 'PDF',
      });
    }
    if (entryType === 'texto' && !content.trim()) {
      setErrorMsg('Debe ingresar el contenido o texto de la entrada de conocimiento.');
      return;
    }

    const fileToUse = selectedFile || {
      name: `${title.replace(/\s+/g, '_')}_v1.pdf`,
      size: '1.5 MB',
      type: 'PDF',
    };

    dataStore.createKBDocument({
      title,
      description,
      category,
      type,
      responsibleArea,
      scope,
      scopeDetails: scopeDetails || (scope === 'ESAM Santa Cruz' ? 'Exclusivo para la sede Santa Cruz' : 'Aplicable según el contexto definido'),
      status,
      availableForSIAO,
      internalObservation,
      entryType,
      content: entryType === 'texto' ? content : undefined,
      fileInfo: entryType === 'archivo' ? fileToUse : undefined,
      initialVersionNotes: 'Registro inicial de documento en la Base de Conocimiento SIAO.',
    });

    onDocumentAdded();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden text-xs flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-center shrink-0 border-b border-[#1D395D]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center font-black">
              {entryType === 'archivo' ? <FileText className="w-5 h-5" /> : <PenTool className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100">
                {entryType === 'archivo' ? 'Agregar Documento Institucional' : 'Crear Entrada de Conocimiento Directa'}
              </h3>
              <p className="text-[10.5px] text-slate-300">
                Alimenta las fuentes oficiales consultables por el Asistente SIAO
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="bg-slate-100 p-2 flex gap-2 border-b border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => { setEntryType('archivo'); setErrorMsg(''); }}
            className={`flex-1 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
              entryType === 'archivo'
                ? 'bg-white text-indigo-900 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Upload className="w-4 h-4 text-indigo-600" /> Cargar Archivo (PDF, DOCX, etc.)
          </button>
          <button
            type="button"
            onClick={() => { setEntryType('texto'); setErrorMsg(''); }}
            className={`flex-1 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all ${
              entryType === 'texto'
                ? 'bg-white text-indigo-900 shadow-sm border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <PenTool className="w-4 h-4 text-emerald-600" /> Crear Entrada Escrita (Preguntas / Instructivos)
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" /> {errorMsg}
            </div>
          )}

          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Título del Documento / Entrada *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setErrorMsg(''); }}
                placeholder="Ej.: Reglamento de Admisiones 2026"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-medium text-slate-900"
              />
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Categoría *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as KBDocument['category'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-semibold text-slate-900 bg-white"
              >
                <option value="General">General</option>
                <option value="Admisiones">Admisiones</option>
                <option value="Académico">Académico</option>
                <option value="Contabilidad">Contabilidad</option>
                <option value="Administración">Administración</option>
                <option value="Marketing">Marketing</option>
                <option value="Tecnología">Tecnología</option>
                <option value="Atención al estudiante">Atención al estudiante</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="font-extrabold text-slate-800 text-[11px]">Descripción / Resumen *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => { setDescription(e.target.value); setErrorMsg(''); }}
              placeholder="Describa brevemente el objeto y propósito institucional del documento..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs text-slate-900"
            />
          </div>

          {/* Type, Responsible Area, Scope */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Tipo de Documento</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as KBDocument['type'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-semibold text-slate-900 bg-white"
              >
                <option value="Reglamento">Reglamento</option>
                <option value="Manual">Manual</option>
                <option value="Procedimiento">Procedimiento</option>
                <option value="Guía">Guía</option>
                <option value="Política">Política</option>
                <option value="Instructivo">Instructivo</option>
                <option value="Preguntas frecuentes">Preguntas frecuentes</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Área Responsable</label>
              <select
                value={responsibleArea}
                onChange={(e) => setResponsibleArea(e.target.value as KBDocument['responsibleArea'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-semibold text-slate-900 bg-white"
              >
                <option value="Admisiones">Admisiones</option>
                <option value="Coordinación Académica">Coordinación Académica</option>
                <option value="Contabilidad / Finanzas">Contabilidad / Finanzas</option>
                <option value="Administración">Administración</option>
                <option value="Atención al estudiante">Atención al estudiante</option>
                <option value="Sistemas">Sistemas</option>
                <option value="Dirección General">Dirección General</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Alcance</label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as KBDocument['scope'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-xs font-semibold text-slate-900 bg-white"
              >
                <option value="General">General (Todas las sedes)</option>
                <option value="ESAM Santa Cruz">ESAM Santa Cruz</option>
                <option value="Sede específica">Sede específica</option>
                <option value="Área específica">Área específica</option>
                <option value="Rol específico">Rol específico</option>
              </select>
            </div>
          </div>

          {/* Scope details */}
          <div className="space-y-1">
            <label className="font-extrabold text-slate-800 text-[11px]">Detalle del Alcance (Opcional)</label>
            <input
              type="text"
              value={scopeDetails}
              onChange={(e) => setScopeDetails(e.target.value)}
              placeholder="Ej.: Aplicable únicamente para coordinadores académicos y gestores de matriculación"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-xs text-slate-900"
            />
          </div>

          {/* Mode 1: File Upload */}
          {entryType === 'archivo' && (
            <div className="space-y-1.5">
              <label className="font-extrabold text-slate-800 text-[11px]">Archivo del Documento (PDF, DOCX, TXT, XLSX) *</label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleFileDrop}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  dragActive ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-300 hover:border-slate-400 bg-white'
                }`}
              >
                <input type="file" id="add-doc-file-input" className="hidden" accept=".pdf,.docx,.txt,.xlsx" onChange={handleFileChange} />
                <label htmlFor="add-doc-file-input" className="cursor-pointer block space-y-1">
                  <Upload className="w-6 h-6 text-indigo-600 mx-auto" />
                  <span className="text-xs font-bold text-slate-800 block">
                    {selectedFile ? selectedFile.name : 'Haz clic para seleccionar o arrastra el archivo'}
                  </span>
                  <span className="text-[10.5px] text-slate-500 block">Se simulará la carga del archivo para demostración</span>
                  {selectedFile && (
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-extrabold">
                      {selectedFile.size} · {selectedFile.type}
                    </span>
                  )}
                </label>
              </div>
            </div>
          )}

          {/* Mode 2: Written Content */}
          {entryType === 'texto' && (
            <div className="space-y-1.5">
              <label className="font-extrabold text-slate-800 text-[11px]">Contenido de la Entrada (Texto / Preguntas y Respuestas) *</label>
              <textarea
                rows={5}
                value={content}
                onChange={(e) => { setContent(e.target.value); setErrorMsg(''); }}
                placeholder="P: ¿Cuáles son las formas de pago de colegiatura?&#10;R: Transferencia bancaria, depósito o pago digital en la plataforma SIAO..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-xs font-mono text-slate-900 bg-white"
              />
            </div>
          )}

          {/* Initial Status & Available for SIAO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="space-y-1">
              <label className="font-extrabold text-slate-800 text-[11px]">Estado Inicial *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as KBDocument['status'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-xs font-bold text-slate-900 bg-white"
              >
                <option value="Activo">Activo (Puede consultarse)</option>
                <option value="En revisión">En revisión (En espera de visto bueno)</option>
                <option value="Inactivo">Inactivo (Conservado pero sin uso)</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white shadow-sm mt-auto">
              <div>
                <strong className="block text-xs font-extrabold text-slate-900">Disponible para Asistente SIAO</strong>
                <span className="text-[10px] text-slate-500">Permite que la IA consulte este documento</span>
              </div>
              <input
                type="checkbox"
                checked={availableForSIAO}
                onChange={(e) => setAvailableForSIAO(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Internal Observation */}
          <div className="space-y-1">
            <label className="font-extrabold text-slate-800 text-[11px]">Observación Interna / Control</label>
            <input
              type="text"
              value={internalObservation}
              onChange={(e) => setInternalObservation(e.target.value)}
              placeholder="Ej.: Aprobado por resolución de Consejo Universitario."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-xs text-slate-900"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white rounded-xl font-bold text-xs transition-all shadow-md flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" />
              {entryType === 'archivo' ? 'Guardar Documento' : 'Guardar Entrada'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
