import React, { useState, useEffect } from 'react';
import { 
  X, Save, Sliders, Search, Filter, Plus, CheckCircle2, 
  AlertCircle, ChevronUp, ChevronDown, Trash2, Edit3, FileText, 
  CheckSquare, ShieldCheck, Info, Sparkles, FileUp, Clock, HelpCircle
} from 'lucide-react';
import { 
  getAdmissionRequirementCatalog, 
  getProgramRequirements, 
  assignRequirementsToProgram, 
  updateProgramRequirement, 
  removeRequirementFromProgram, 
  reorderProgramRequirement,
  createSpecialRequirement,
  AdmissionRequirementCatalogItem, 
  ProgramAdmissionRequirement 
} from '../../data/mockAdmissionRequirements';

interface SiaoProgramConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  program: {
    external_program_id: string;
    code: string;
    name: string;
    sede_name: string;
    modality?: string;
    level?: string;
    status?: string;
  } | null;
  onSuccess: (message: string) => void;
}

export const SiaoProgramConfigModal: React.FC<SiaoProgramConfigModalProps> = ({
  isOpen,
  onClose,
  program,
  onSuccess,
}) => {
  const [catalog, setCatalog] = useState<AdmissionRequirementCatalogItem[]>([]);
  const [programReqs, setProgramReqs] = useState<ProgramAdmissionRequirement[]>([]);

  // Catalog search & category filters
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>([]);

  // Individual Requirement Editing Modal State
  const [editingReq, setEditingReq] = useState<ProgramAdmissionRequirement | null>(null);

  // Special Requirement Modal State
  const [isSpecialReqModalOpen, setIsSpecialReqModalOpen] = useState(false);
  const [specialFormData, setSpecialFormData] = useState({
    nombre: '',
    descripción: '',
    categoría: 'Admisión' as 'Documentos personales' | 'Formación académica' | 'Información profesional' | 'Admisión' | 'Pagos',
    tipo: 'Especial',
    is_required: true,
    requires_file: true,
    requires_review: true,
    allowed_formats: ['PDF'],
    max_file_size: '5MB',
    applicant_instructions: '',
  });

  // Load catalog and assigned program requirements
  const reloadData = () => {
    if (!program) return;
    const catData = getAdmissionRequirementCatalog();
    setCatalog(catData);
    const pReqs = getProgramRequirements(program.external_program_id);
    setProgramReqs(pReqs);
  };

  useEffect(() => {
    if (program && isOpen) {
      reloadData();
      setSelectedCatalogIds([]);
      setCatalogSearch('');
      setSelectedCategory('Todas');
      setEditingReq(null);
      setIsSpecialReqModalOpen(false);
    }
  }, [program, isOpen]);

  if (!isOpen || !program) return null;

  // Filter Catalog
  const filteredCatalog = catalog.filter((item) => {
    if (selectedCategory !== 'Todas' && item.categoría !== selectedCategory) return false;
    if (catalogSearch.trim()) {
      const q = catalogSearch.toLowerCase();
      const matchName = item.nombre.toLowerCase().includes(q);
      const matchDesc = item.descripción.toLowerCase().includes(q);
      const matchCat = item.categoría.toLowerCase().includes(q);
      return matchName || matchDesc || matchCat;
    }
    return true;
  });

  // Check if catalog item is already in program
  const configuredCatalogIds = new Set(programReqs.map((r) => r.admission_requirement_id));

  const handleToggleCatalogSelection = (id: string) => {
    if (configuredCatalogIds.has(id)) return;
    setSelectedCatalogIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddSelectedToProgram = () => {
    if (selectedCatalogIds.length === 0) return;
    const updated = assignRequirementsToProgram(program.external_program_id, selectedCatalogIds);
    setProgramReqs(updated);
    setSelectedCatalogIds([]);
  };

  const handleRemoveRequirement = (reqId: string, reqName: string) => {
    if (confirm(`¿Retirar "${reqName}" de los requisitos de este programa?`)) {
      const updated = removeRequirementFromProgram(program.external_program_id, reqId);
      setProgramReqs(updated);
    }
  };

  const handleReorder = (reqId: string, direction: 'up' | 'down') => {
    const updated = reorderProgramRequirement(program.external_program_id, reqId, direction);
    setProgramReqs(updated);
  };

  const handleSaveEditRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    const updated = updateProgramRequirement(program.external_program_id, editingReq.id, editingReq);
    setProgramReqs(updated);
    setEditingReq(null);
  };

  const handleCreateSpecialRequirementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialFormData.nombre.trim()) return;

    createSpecialRequirement(program.external_program_id, specialFormData);
    reloadData();
    setIsSpecialReqModalOpen(false);
    setSpecialFormData({
      nombre: '',
      descripción: '',
      categoría: 'Admisión',
      tipo: 'Especial',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF'],
      max_file_size: '5MB',
      applicant_instructions: '',
    });
  };

  const handleSaveAllAndClose = () => {
    onSuccess(`Requisitos de admisión actualizados exitosamente para ${program.name}`);
    onClose();
  };

  // Metrics computation
  const totalConfigured = programReqs.length;
  const mandatoryCount = programReqs.filter((r) => r.is_required && r.is_active).length;
  const optionalCount = programReqs.filter((r) => !r.is_required && r.is_active).length;

  let configStatus = 'Configuración completa';
  let statusBadgeClass = 'bg-emerald-100 text-emerald-900 border-emerald-300';
  if (totalConfigured === 0) {
    configStatus = 'Sin configurar';
    statusBadgeClass = 'bg-rose-100 text-rose-900 border-rose-300';
  } else if (mandatoryCount === 0) {
    configStatus = 'Configuración incompleta';
    statusBadgeClass = 'bg-amber-100 text-amber-900 border-amber-300';
  }

  const currentDateFormatted = new Date().toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-3 md:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-5xl overflow-hidden text-xs my-auto flex flex-col max-h-[92vh]">
        
        {/* Modal Header - Program Official Details (Read Only) */}
        <div className="bg-[#0E1B3A] text-white p-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#2D4F7D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#1D395D] rounded-xl border border-[#F0DD00]">
              <CheckSquare className="w-6 h-6 text-[#F0DD00]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-[#F0DD00] border border-[#2D4F7D] rounded-full uppercase">
                  Código: {program.code}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-slate-300 rounded-full">
                  Información institucional — solo lectura
                </span>
              </div>
              <h3 className="font-extrabold text-base text-white mt-1">{program.name}</h3>
              <p className="text-[11px] text-[#D9E1EC] flex items-center gap-3 mt-0.5">
                <span>Sede: <strong className="text-white">{program.sede_name}</strong></span>
                {program.modality && <span>• Modalidad: <strong className="text-[#F0DD00]">{program.modality}</strong></span>}
                <span className="text-slate-400 font-mono text-[10px]">Última actualización: {currentDateFormatted}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Requirements Status Summary Banner */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl">
              <Sliders className="w-4 h-4 text-indigo-700" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                Requisitos de admisión configurados
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <strong className="text-sm font-black text-slate-900">{totalConfigured} requisitos activos</strong>
                <span className="text-slate-400">•</span>
                <span className="text-slate-700 font-semibold">{mandatoryCount} obligatorios</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500">{optionalCount} opcionales</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 font-bold rounded-full text-xs border ${statusBadgeClass}`}>
              {configStatus}
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Plazo general: <strong className="text-slate-800">Durante el proceso de admisión</strong>
            </span>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          
          {/* ========================================================================= */}
          {/* SECCIÓN 1: SELECCIONAR REQUISITOS DE ADMISIÓN (CATÁLOGO)                  */}
          {/* ========================================================================= */}
          <div className="bg-indigo-50/40 border border-indigo-100 p-4.5 rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Search className="w-4 h-4 text-indigo-600" />
                  Seleccionar requisitos de admisión (Catálogo General)
                </h4>
                <p className="text-[11px] text-slate-500">
                  Busque y seleccione los requisitos que deben cumplir los postulantes para ingresar a este programa.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsSpecialReqModalOpen(true)}
                className="px-3 py-1.5 bg-white border border-indigo-300 hover:bg-indigo-50 text-indigo-800 font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer text-xs"
              >
                <Plus className="w-4 h-4 text-indigo-600" />
                Crear requisito especial
              </button>
            </div>

            {/* Catalog Controls: Search and Category Filter */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Buscar requisito por nombre o categoría (ej. título, carnet, notas)..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full py-2 px-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-800"
                >
                  <option value="Todas">Todas las categorías</option>
                  <option value="Documentos personales">Documentos personales</option>
                  <option value="Formación académica">Formación académica</option>
                  <option value="Información profesional">Información profesional</option>
                  <option value="Admisión">Admisión</option>
                  <option value="Pagos">Pagos</option>
                </select>
              </div>
            </div>

            {/* Catalog Checklist Box */}
            <div className="max-h-52 overflow-y-auto bg-white border border-slate-200 rounded-xl p-2 divide-y divide-slate-100">
              {filteredCatalog.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-xs font-semibold">
                  No se encontraron requisitos en el catálogo con los filtros aplicados.
                </div>
              ) : (
                filteredCatalog.map((item) => {
                  const isAlreadyAdded = configuredCatalogIds.has(item.id);
                  const isChecked = selectedCatalogIds.includes(item.id);

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleToggleCatalogSelection(item.id)}
                      className={`p-2.5 rounded-lg flex items-start justify-between gap-3 transition-colors ${
                        isAlreadyAdded 
                          ? 'bg-slate-50 opacity-60 cursor-not-allowed' 
                          : isChecked 
                            ? 'bg-indigo-50 border border-indigo-200 cursor-pointer' 
                            : 'hover:bg-slate-50 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isAlreadyAdded || isChecked}
                          disabled={isAlreadyAdded}
                          onChange={() => {}}
                          className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs">{item.nombre}</span>
                            <span className="px-2 py-0.5 text-[9px] font-bold bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                              {item.categoría}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Tipo: {item.tipo}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{item.descripción}</p>
                        </div>
                      </div>

                      {isAlreadyAdded ? (
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] shrink-0">
                          ✓ Configurado
                        </span>
                      ) : (
                        isChecked && (
                          <span className="px-2 py-0.5 bg-indigo-600 text-white rounded font-bold text-[10px] shrink-0">
                            Seleccionado
                          </span>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Catalog Action Footer */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-600 font-semibold">
                {selectedCatalogIds.length} requisito(s) seleccionado(s) para agregar
              </span>
              <button
                type="button"
                disabled={selectedCatalogIds.length === 0}
                onClick={handleAddSelectedToProgram}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                Agregar seleccionados al programa ({selectedCatalogIds.length})
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECCIÓN 2: REQUISITOS CONFIGURADOS PARA ESTE PROGRAMA                     */}
          {/* ========================================================================= */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
                Requisitos configurados para este programa ({programReqs.length})
              </h4>
              <span className="text-[11px] text-slate-500 font-medium">
                Sube y reordena los requisitos según la secuencia sugerida para el postulante
              </span>
            </div>

            {programReqs.length === 0 ? (
              <div className="p-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2">
                <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                <p className="font-bold text-slate-800 text-xs">Este programa no tiene requisitos de admisión configurados.</p>
                <p className="text-slate-500 text-[11px]">
                  Seleccione uno o más requisitos desde el catálogo superior y presione "Agregar seleccionados".
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {programReqs.map((req, index) => (
                  <div
                    key={req.id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
                      req.is_active ? 'bg-white border-slate-200 hover:border-slate-300' : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    {/* Requisito Header & Details */}
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-7 h-7 rounded-xl bg-[#0E1B3A] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        #{req.display_order}
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="font-bold text-slate-900 text-sm">{req.nombre}</h5>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded-md text-[10px] border border-slate-200">
                            {req.categoría}
                          </span>
                          
                          {/* Mandatory vs Optional Badge */}
                          <span className={`px-2 py-0.5 font-bold rounded-md text-[10px] ${
                            req.is_required 
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            {req.is_required ? 'Obligatorio' : 'Opcional'}
                          </span>

                          {!req.is_active && (
                            <span className="px-2 py-0.5 bg-rose-100 text-rose-800 font-bold rounded-md text-[10px]">
                              Inactivo
                            </span>
                          )}
                        </div>

                        {/* Instructions */}
                        <p className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <strong className="text-slate-800">Instrucción al postulante:</strong> {req.applicant_instructions || 'Sin instrucción específica.'}
                        </p>

                        {/* Meta tags */}
                        <div className="flex items-center gap-4 text-[10px] text-slate-500 flex-wrap">
                          <span>
                            Archivos: <strong className="text-slate-800">{req.requires_file ? `Sí (${req.allowed_formats.join(', ')} máx ${req.max_file_size})` : 'No requiere digitalización'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Revisión Admisiones: <strong className="text-slate-800">{req.requires_review ? 'Sí (Exige validación)' : 'Auto-aprobado'}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Plazo: <strong className="text-indigo-700">{req.deadline}</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Controls */}
                    <div className="flex items-center gap-1.5 border-t md:border-t-0 pt-2 md:pt-0 w-full md:w-auto justify-end shrink-0 border-slate-100">
                      
                      {/* Order buttons */}
                      <button
                        type="button"
                        onClick={() => handleReorder(req.id, 'up')}
                        disabled={index === 0}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                        title="Mover arriba"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReorder(req.id, 'down')}
                        disabled={index === programReqs.length - 1}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 disabled:text-slate-300 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                        title="Mover abajo"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>

                      {/* Configure Button */}
                      <button
                        type="button"
                        onClick={() => setEditingReq({ ...req })}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer text-xs"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                        Configurar
                      </button>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveRequirement(req.id, req.nombre)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Retirar del programa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Modal Main Action Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSaveAllAndClose}
            className="px-5 py-2.5 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95 text-xs"
          >
            <Save className="w-4 h-4 text-[#F0DD00]" />
            Guardar configuración del programa
          </button>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* SUB-MODAL 1: CONFIGURAR REQUISITO INDIVIDUAL                              */}
      {/* ========================================================================= */}
      {editingReq && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden text-xs my-auto">
            <div className="bg-[#0E1B3A] text-white p-4 flex items-center justify-between">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#F0DD00]" />
                Configurar Requisito: {editingReq.nombre}
              </h4>
              <button
                type="button"
                onClick={() => setEditingReq(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditRequirement} className="p-5 space-y-4">
              
              {/* Mandatory or Optional */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Carácter del Requisito</label>
                  <select
                    value={editingReq.is_required ? 'true' : 'false'}
                    onChange={(e) => setEditingReq({ ...editingReq, is_required: e.target.value === 'true' })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="true">Obligatorio (Indispensable)</option>
                    <option value="false">Opcional (Complementario)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Estado</label>
                  <select
                    value={editingReq.is_active ? 'true' : 'false'}
                    onChange={(e) => setEditingReq({ ...editingReq, is_active: e.target.value === 'true' })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-semibold text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </select>
                </div>
              </div>

              {/* Requires File & Review */}
              <div className="grid grid-cols-2 gap-3">
                <label className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingReq.requires_file}
                    onChange={(e) => setEditingReq({ ...editingReq, requires_file: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Requiere archivo</span>
                    <span className="text-[10px] text-slate-500">El postulante debe adjuntar digital</span>
                  </div>
                </label>

                <label className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingReq.requires_review}
                    onChange={(e) => setEditingReq({ ...editingReq, requires_review: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="font-bold text-slate-900 block">Revisión Admisiones</span>
                    <span className="text-[10px] text-slate-500">Un asesor valida el documento</span>
                  </div>
                </label>
              </div>

              {/* File details if requires_file */}
              {editingReq.requires_file && (
                <div className="grid grid-cols-2 gap-3 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Formatos Permitidos</label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {['PDF', 'JPG', 'PNG', 'DOCX'].map((fmt) => {
                        const hasFmt = editingReq.allowed_formats.includes(fmt);
                        return (
                          <label key={fmt} className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={hasFmt}
                              onChange={(e) => {
                                const newFmts = e.target.checked
                                  ? [...editingReq.allowed_formats, fmt]
                                  : editingReq.allowed_formats.filter((f) => f !== fmt);
                                setEditingReq({ ...editingReq, allowed_formats: newFmts });
                              }}
                              className="rounded text-indigo-600"
                            />
                            {fmt}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-800 mb-1">Tamaño Máximo</label>
                    <select
                      value={editingReq.max_file_size}
                      onChange={(e) => setEditingReq({ ...editingReq, max_file_size: e.target.value })}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                    >
                      <option value="2MB">2 MB</option>
                      <option value="5MB">5 MB</option>
                      <option value="10MB">10 MB</option>
                      <option value="20MB">20 MB</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">Instrucciones para el Postulante</label>
                <textarea
                  rows={2}
                  value={editingReq.applicant_instructions}
                  onChange={(e) => setEditingReq({ ...editingReq, applicant_instructions: e.target.value })}
                  placeholder="Detalle los requisitos de formato, firma, o validez..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Deadline */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">Plazo de Presentación</label>
                <input
                  type="text"
                  value={editingReq.deadline}
                  onChange={(e) => setEditingReq({ ...editingReq, deadline: e.target.value })}
                  placeholder="Ej: Durante el proceso de admisión"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Buttons */}
              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingReq(null)}
                  className="px-3 py-1.5 border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#0E1B3A] text-white font-bold rounded-lg hover:bg-[#1D395D]"
                >
                  Guardar Cambios
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-MODAL 2: CREAR REQUISITO ESPECIAL                                     */}
      {/* ========================================================================= */}
      {isSpecialReqModalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden text-xs my-auto">
            <div className="bg-[#0E1B3A] text-white p-4 flex items-center justify-between">
              <h4 className="font-bold text-sm text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#F0DD00]" />
                Crear Requisito Especial para el Programa
              </h4>
              <button
                type="button"
                onClick={() => setIsSpecialReqModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSpecialRequirementSubmit} className="p-5 space-y-3.5">
              
              <div>
                <label className="block font-bold text-slate-800 mb-1">Nombre del Requisito *</label>
                <input
                  type="text"
                  required
                  value={specialFormData.nombre}
                  onChange={(e) => setSpecialFormData({ ...specialFormData, nombre: e.target.value })}
                  placeholder="Ej: Ensayo de investigación previo / Carta de auspicio"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Categoría</label>
                  <select
                    value={specialFormData.categoría}
                    onChange={(e) => setSpecialFormData({ 
                      ...specialFormData, 
                      categoría: e.target.value as any 
                    })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  >
                    <option value="Documentos personales">Documentos personales</option>
                    <option value="Formación académica">Formación académica</option>
                    <option value="Información profesional">Información profesional</option>
                    <option value="Admisión">Admisión</option>
                    <option value="Pagos">Pagos</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Carácter</label>
                  <select
                    value={specialFormData.is_required ? 'true' : 'false'}
                    onChange={(e) => setSpecialFormData({ ...specialFormData, is_required: e.target.value === 'true' })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold"
                  >
                    <option value="true">Obligatorio</option>
                    <option value="false">Opcional</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Descripción e Instrucción</label>
                <textarea
                  rows={2}
                  value={specialFormData.descripción}
                  onChange={(e) => setSpecialFormData({ ...specialFormData, descripción: e.target.value, applicant_instructions: e.target.value })}
                  placeholder="Explique al postulante las especificaciones de este requisito especial..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialFormData.requires_file}
                    onChange={(e) => setSpecialFormData({ ...specialFormData, requires_file: e.target.checked })}
                    className="rounded text-indigo-600"
                  />
                  <span className="font-bold text-slate-800">Requiere archivo PDF/imagen</span>
                </label>

                <label className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={specialFormData.requires_review}
                    onChange={(e) => setSpecialFormData({ ...specialFormData, requires_review: e.target.checked })}
                    className="rounded text-indigo-600"
                  />
                  <span className="font-bold text-slate-800">Requiere revisión Admisiones</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSpecialReqModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 text-slate-700 font-bold rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#0E1B3A] text-white font-bold rounded-lg hover:bg-[#1D395D]"
                >
                  Crear y Agregar
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
