import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  PenTool,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Archive,
  Eye,
  ShieldCheck,
  Sparkles,
  Layers,
  Building2,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { dataStore, KBDocument } from '../../services/dataStore';
import { KBDocumentDetailModal } from './KBDocumentDetailModal';
import { KBDocumentAddModal } from './KBDocumentAddModal';

interface AdminKnowledgeBaseViewProps {
  activeSedeName?: string;
}

export const AdminKnowledgeBaseView: React.FC<AdminKnowledgeBaseViewProps> = ({
  activeSedeName = 'ESAM Santa Cruz',
}) => {
  const [documents, setDocuments] = useState<KBDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<KBDocument | null>(null);

  // Modals
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<'archivo' | 'texto'>('archivo');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todos');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [scopeFilter, setScopeFilter] = useState<string>('Todos');
  const [areaFilter, setAreaFilter] = useState<string>('Todas');

  const loadDocuments = () => {
    setDocuments(dataStore.getKBDocuments());
  };

  useEffect(() => {
    loadDocuments();
    const unsubscribe = dataStore.subscribe(() => {
      loadDocuments();
    });
    return () => unsubscribe();
  }, []);

  // Summary counts
  const totalCount = documents.length;
  const activeCount = documents.filter((d) => d.status === 'Activo').length;
  const reviewCount = documents.filter((d) => d.status === 'En revisión').length;
  const inactiveCount = documents.filter((d) => d.status === 'Inactivo' || d.status === 'Archivado').length;

  // Filter logic
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (doc.fileInfo?.name && doc.fileInfo.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = categoryFilter === 'Todos' || doc.category === categoryFilter;
    const matchesStatus = statusFilter === 'Todos' || doc.status === statusFilter;
    const matchesScope = scopeFilter === 'Todos' || doc.scope === scopeFilter;
    const matchesArea = areaFilter === 'Todas' || doc.responsibleArea === areaFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesScope && matchesArea;
  });

  const getStatusBadge = (status: KBDocument['status']) => {
    switch (status) {
      case 'Activo':
        return (
          <span className="px-2.5 py-1 text-[10.5px] font-extrabold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3 h-3" /> Activo
          </span>
        );
      case 'En revisión':
        return (
          <span className="px-2.5 py-1 text-[10.5px] font-extrabold rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3" /> En revisión
          </span>
        );
      case 'Inactivo':
        return (
          <span className="px-2.5 py-1 text-[10.5px] font-extrabold rounded-full bg-slate-200 text-slate-700 border border-slate-300 flex items-center gap-1 shrink-0">
            <AlertCircle className="w-3 h-3" /> Inactivo
          </span>
        );
      case 'Archivado':
        return (
          <span className="px-2.5 py-1 text-[10.5px] font-extrabold rounded-full bg-purple-100 text-purple-800 border border-purple-300 flex items-center gap-1 shrink-0">
            <Archive className="w-3 h-3" /> Archivado
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12 select-none">
      {/* Module Title Header */}
      <div className="bg-[#0E1B3A] p-6 rounded-2xl text-white border border-[#1D395D] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full flex items-center gap-1">
              <Building2 className="w-3 h-3" /> {activeSedeName}
            </span>
            <span className="text-slate-400 text-xs font-bold">Módulo de Administración Oficial</span>
          </div>
          <h1 className="text-xl font-black tracking-tight text-slate-100 flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-[#F0DD00]" /> Base de Conocimiento
          </h1>
          <p className="text-xs text-slate-300">
            Gestiona los documentos y fuentes institucionales utilizadas por el Asistente SIAO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              setAddMode('texto');
              setIsAddOpen(true);
            }}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-slate-100 font-bold text-xs rounded-xl border border-white/20 flex items-center gap-2 transition-all shadow-sm"
          >
            <PenTool className="w-4 h-4 text-emerald-400" /> Crear entrada de conocimiento
          </button>

          <button
            onClick={() => {
              setAddMode('archivo');
              setIsAddOpen(true);
            }}
            className="px-4 py-2.5 bg-[#F0DD00] hover:bg-[#d8c700] text-[#0E1B3A] font-black text-xs rounded-xl flex items-center gap-2 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" /> Agregar documento
          </button>
        </div>
      </div>

      {/* Summary Header KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[11px] font-extrabold uppercase block">Total Documentos</span>
            <span className="text-2xl font-black text-slate-900">{totalCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[11px] font-extrabold uppercase block">Activos</span>
            <span className="text-2xl font-black text-emerald-600">{activeCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[11px] font-extrabold uppercase block">En revisión</span>
            <span className="text-2xl font-black text-amber-600">{reviewCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 text-[11px] font-extrabold uppercase block">Inactivos / Históricos</span>
            <span className="text-2xl font-black text-slate-600">{inactiveCount}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center">
            <Archive className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Context Scope Info Banner */}
      <div className="bg-indigo-50/70 p-4 rounded-2xl border border-indigo-100 flex items-start gap-3 text-xs text-indigo-950">
        <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-extrabold block text-indigo-900 text-xs">Criterio de Inferencia del Asistente SIAO:</strong>
          <span>
            El Asistente SIAO únicamente utiliza fuentes con estado <strong>Activo</strong>, autorizadas para el alcance compatible con la sede activa (<strong>{activeSedeName}</strong>), rol del usuario y módulo de consulta.
          </span>
        </div>
      </div>

      {/* Search and Filters Section */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por título, palabra clave o archivo..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          {/* Category Filter */}
          <div className="w-full md:w-48">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Todos">Todas las Categorías</option>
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

          {/* Status Filter */}
          <div className="w-full md:w-40">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Todos">Todos los Estados</option>
              <option value="Activo">Activo</option>
              <option value="En revisión">En revisión</option>
              <option value="Inactivo">Inactivo</option>
              <option value="Archivado">Archivado</option>
            </select>
          </div>

          {/* Scope Filter */}
          <div className="w-full md:w-44">
            <select
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Todos">Todos los Alcances</option>
              <option value="General">General</option>
              <option value="ESAM Santa Cruz">ESAM Santa Cruz</option>
              <option value="Sede específica">Sede específica</option>
              <option value="Área específica">Área específica</option>
              <option value="Rol específico">Rol específico</option>
            </select>
          </div>

          {/* Area Filter */}
          <div className="w-full md:w-48">
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Todas">Todas las Áreas</option>
              <option value="Admisiones">Admisiones</option>
              <option value="Coordinación Académica">Coordinación Académica</option>
              <option value="Contabilidad / Finanzas">Contabilidad / Finanzas</option>
              <option value="Administración">Administración</option>
              <option value="Atención al estudiante">Atención al estudiante</option>
              <option value="Sistemas">Sistemas</option>
              <option value="Dirección General">Dirección General</option>
            </select>
          </div>
        </div>

        {/* Active Filters Counter / Reset */}
        {(searchTerm || categoryFilter !== 'Todos' || statusFilter !== 'Todos' || scopeFilter !== 'Todos' || areaFilter !== 'Todas') && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>
              Mostrando <strong>{filteredDocuments.length}</strong> de <strong>{documents.length}</strong> fuentes institucionales
            </span>
            <button
              onClick={() => {
                setSearchTerm('');
                setCategoryFilter('Todos');
                setStatusFilter('Todos');
                setScopeFilter('Todos');
                setAreaFilter('Todas');
              }}
              className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 text-[11px]"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Document List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDocuments.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-extrabold text-slate-800 text-sm">No se encontraron documentos</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              No hay registros que coincidan con los filtros o término de búsqueda aplicado. Pruebe a ajustar los criterios o registrar una nueva fuente.
            </p>
          </div>
        ) : (
          filteredDocuments.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              {/* Card Top Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full">
                      {doc.category}
                    </span>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-slate-100 text-slate-700 rounded-full">
                      {doc.type}
                    </span>
                    <span className="px-2.5 py-0.5 text-[10px] font-black bg-slate-900 text-white rounded-full">
                      v{doc.currentVersion}
                    </span>
                  </div>
                  {getStatusBadge(doc.status)}
                </div>

                <h3 className="font-black text-slate-900 text-sm group-hover:text-indigo-600 transition-colors leading-snug">
                  {doc.title}
                </h3>
                <p className="text-slate-600 text-xs line-clamp-2 leading-relaxed">
                  {doc.description}
                </p>
              </div>

              {/* Card Metadata Details */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-[11px]">
                <div className="grid grid-cols-2 gap-2 text-slate-700">
                  <div>
                    <span className="text-slate-400 text-[10px] font-bold block uppercase">Alcance</span>
                    <strong className="font-bold text-slate-900">{doc.scope}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] font-bold block uppercase">Área</span>
                    <strong className="font-bold text-slate-900">{doc.responsibleArea}</strong>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-slate-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    Asistente SIAO:
                    <strong className={doc.availableForSIAO ? 'text-emerald-700 font-bold' : 'text-slate-500 font-bold'}>
                      {doc.availableForSIAO ? 'Sí' : 'No'}
                    </strong>
                  </span>
                  <span className="text-[10.5px]">Actualizado: {doc.updatedAt}</span>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-2 flex justify-between items-center border-t border-slate-100">
                <span className="text-[10.5px] text-slate-400 font-medium">
                  {doc.entryType === 'archivo' ? (
                    <span className="flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      {doc.fileInfo?.type || 'Archivo PDF/DOCX'}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-600">
                      <PenTool className="w-3.5 h-3.5" />
                      Entrada escrita
                    </span>
                  )}
                </span>

                <button
                  onClick={() => {
                    setSelectedDoc(doc);
                    setIsDetailOpen(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" /> Ver detalle
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <KBDocumentDetailModal
        isOpen={isDetailOpen}
        document={selectedDoc}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedDoc(null);
        }}
        onDocumentChanged={() => {
          loadDocuments();
          if (selectedDoc) {
            const updated = dataStore.getKBDocuments().find((d) => d.id === selectedDoc.id);
            if (updated) setSelectedDoc(updated);
          }
        }}
      />

      {/* Add Document Modal */}
      <KBDocumentAddModal
        isOpen={isAddOpen}
        initialMode={addMode}
        onClose={() => setIsAddOpen(false)}
        onDocumentAdded={loadDocuments}
      />
    </div>
  );
};
