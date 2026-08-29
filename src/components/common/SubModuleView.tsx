import React, { useState, useEffect } from 'react';
import { 
  Building2, GraduationCap, MapPin, Settings, SlidersHorizontal, BookOpen, 
  Target, Megaphone, Users, Clock, AlertTriangle, DollarSign, Plus, 
  Search, Filter, CheckCircle2, RefreshCw, Calendar, Eye, Edit3, Ban, 
  ExternalLink, Sparkles, UserPlus, Play, Pause, ChevronRight, X, Database, Sliders, ShieldCheck
} from 'lucide-react';
import { dataStore, TutorshipRecord, ProgramItem, CampusItem, ProspectItem, RuleTriggerItem, PaymentCommitmentItem, CampaignItem } from '../../services/dataStore';
import { TutoringModal } from '../tutoring/TutoringModal';
import { TutoringDetailModal } from '../tutoring/TutoringDetailModal';
import { ProspectModal } from '../modals/ProspectModal';
import { RuleModal } from '../modals/RuleModal';
import { PaymentCommitmentModal } from '../modals/PaymentCommitmentModal';
import { SiaoProgramConfigModal } from '../modals/SiaoProgramConfigModal';
import { getProgramRequirements } from '../../data/mockAdmissionRequirements';

interface SubModuleViewProps {
  roleCode: string;
  viewId: string;
  title: string;
  subtitle: string;
  activeSedeId?: string;
  activeSedeName?: string;
  onNavigate?: (view: string) => void;
  onSelectStudent360?: (studentCode: string) => void;
}

interface OfficialSede {
  external_sede_id: string;
  code: string;
  name: string;
  city: string;
  status: string;
  capacity: number;
  classrooms_count: number;
  source_system: string;
  last_synced_at: string;
  related_programs_count: number;
}

interface OfficialProgram {
  external_program_id: string;
  external_sede_id: string;
  code: string;
  name: string;
  modality: string;
  level: string;
  status: string;
  sede_name: string;
  source_system: string;
  last_synced_at: string;
  siao_local_config?: {
    documentary_requirements: string[];
    deadlines: string;
    responsible_manager: string;
    alert_threshold_days: number;
    automation_triggers_active: boolean;
    notes: string;
  };
}

const normalizeText = (value: unknown): string =>
  String(value ?? '').trim().toLowerCase();

export const SubModuleView: React.FC<SubModuleViewProps> = ({
  roleCode,
  viewId,
  title,
  subtitle,
  activeSedeId = 'SED-SCZ',
  activeSedeName = 'Santa Cruz Central',
  onNavigate,
  onSelectStudent360,
}) => {
  // Local state subscribed to dataStore
  const [tutorings, setTutorings] = useState<TutorshipRecord[]>([]);
  const [prospects, setProspects] = useState<ProspectItem[]>([]);
  const [rules, setRules] = useState<RuleTriggerItem[]>([]);
  const [commitments, setCommitments] = useState<PaymentCommitmentItem[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);

  // Dual DB external official state
  const [officialSedes, setOfficialSedes] = useState<OfficialSede[]>([]);
  const [officialPrograms, setOfficialPrograms] = useState<OfficialProgram[]>([]);
  const [isLoadingExternalData, setIsLoadingExternalData] = useState(false);
  const [externalDbNotice, setExternalDbNotice] = useState('');

  // Search & Filters for Tutoring
  const [tutoringSearch, setTutoringSearch] = useState('');
  const [filterCampus, setFilterCampus] = useState('Todas');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterPriority, setFilterPriority] = useState('Todas');
  const [filterAttention, setFilterAttention] = useState('Todas');

  // Modals state
  const [isTutoringModalOpen, setIsTutoringModalOpen] = useState(false);
  const [tutorshipToEdit, setTutorshipToEdit] = useState<TutorshipRecord | null>(null);

  const [isTutoringDetailOpen, setIsTutoringDetailOpen] = useState(false);
  const [selectedTutorship, setSelectedTutorship] = useState<TutorshipRecord | null>(null);

  const [isProspectModalOpen, setIsProspectModalOpen] = useState(false);
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [isCommitmentModalOpen, setIsCommitmentModalOpen] = useState(false);

  // Siao Program Local Config Modal
  const [isSiaoConfigModalOpen, setIsSiaoConfigModalOpen] = useState(false);
  const [selectedProgramForConfig, setSelectedProgramForConfig] = useState<OfficialProgram | null>(null);

  // Success Notification Banner
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Fetch official external sedes & programs
  const fetchExternalOfficialData = async () => {
    setIsLoadingExternalData(true);
    try {
      if (viewId === 'admin-sedes') {
        const res = await fetch('/api/v1/sedes');
        if (res.ok) {
          const data = await res.json();
          setOfficialSedes(data.sedes || []);
          setExternalDbNotice(data.isReadOnlyNotice || '');
        }
      } else if (viewId === 'admin-programs') {
        const res = await fetch(`/api/v1/programs?active_sede_id=${activeSedeId}`);
        if (res.ok) {
          const data = await res.json();
          setOfficialPrograms(data.programs || []);
          setExternalDbNotice(data.isReadOnlyNotice || '');
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingExternalData(false);
    }
  };

  // Subscribe to dataStore on mount & refetch on viewId/activeSedeId change
  useEffect(() => {
    const syncData = () => {
      setTutorings(dataStore.getTutorings());
      setProspects(dataStore.getProspects());
      setRules(dataStore.getRules());
      setCommitments(dataStore.getCommitments());
      setCampaigns(dataStore.getCampaigns());
    };

    syncData();
    fetchExternalOfficialData();

    const unsubscribe = dataStore.subscribe(syncData);
    return () => unsubscribe();
  }, [viewId, activeSedeId]);

  // Filtered Tutorships
  const filteredTutorings = tutorings.filter((t) => {
    if (filterCampus !== 'Todas' && t.campus !== filterCampus) return false;
    if (filterStatus !== 'Todos' && t.status !== filterStatus) return false;
    if (filterPriority !== 'Todas' && t.priority !== filterPriority) return false;
    if (filterAttention !== 'Todas' && t.attention_type !== filterAttention) return false;

    if (tutoringSearch.trim()) {
      const query = normalizeText(tutoringSearch);
      const matchName = normalizeText(t?.participant_name).includes(query);
      const matchCode = normalizeText(t?.participant_code).includes(query) || normalizeText(t?.id).includes(query);
      const matchTutor = normalizeText(t?.tutor_name).includes(query);
      const matchModule = normalizeText(t?.module_name).includes(query);
      return matchName || matchCode || matchTutor || matchModule;
    }
    return true;
  });

  const getStatusBadge = (status: TutorshipRecord['status']) => {
    switch (status) {
      case 'Programada':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Confirmada':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'En proceso':
        return 'bg-indigo-100 text-indigo-900 border-indigo-300';
      case 'Completada':
        return 'bg-emerald-100 text-emerald-900 border-emerald-300';
      case 'Reprogramada':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'No asistió':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'Cancelada':
        return 'bg-slate-200 text-slate-800 border-slate-300';
      case 'Requiere seguimiento':
        return 'bg-orange-100 text-orange-900 border-orange-300';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const renderContent = () => {
    switch (viewId) {
      // 1. TUTORÍAS ACADÉMICAS (Coordinación Académica)
      case 'tutoring':
        return (
          <div className="space-y-5 text-xs">
            
            {/* Header Controls */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  Programa Institucional de Tutorías Académicas & Apoyo Pedagógico
                </h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  Planificación, atención, reprogramación y seguimiento de sesiones de apoyo estudiantil
                </p>
              </div>

              <button
                onClick={() => { setTutorshipToEdit(null); setIsTutoringModalOpen(true); }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition-all flex items-center gap-1.5 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                + Programar Tutoría
              </button>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-3 bg-white border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-500 block uppercase">Total Registradas</span>
                <strong className="text-lg font-black text-slate-900">{tutorings.length}</strong>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <span className="text-[10px] font-bold text-amber-800 block uppercase">Programadas</span>
                <strong className="text-lg font-black text-amber-950">
                  {tutorings.filter(t => t.status === 'Programada' || t.status === 'Confirmada').length}
                </strong>
              </div>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-800 block uppercase">Completadas</span>
                <strong className="text-lg font-black text-emerald-950">
                  {tutorings.filter(t => t.status === 'Completada').length}
                </strong>
              </div>
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl">
                <span className="text-[10px] font-bold text-orange-800 block uppercase">En Seguimiento</span>
                <strong className="text-lg font-black text-orange-950">
                  {tutorings.filter(t => t.status === 'Requiere seguimiento' || t.status === 'Reprogramada').length}
                </strong>
              </div>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                <span className="text-[10px] font-bold text-rose-800 block uppercase">No Asistió / Cancelada</span>
                <strong className="text-lg font-black text-rose-950">
                  {tutorings.filter(t => t.status === 'No asistió' || t.status === 'Cancelada').length}
                </strong>
              </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                
                {/* Search */}
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={tutoringSearch}
                    onChange={(e) => setTutoringSearch(e.target.value)}
                    placeholder="Buscar participante, tutor, código TUT o módulo..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Sede */}
                <div>
                  <select
                    value={filterCampus}
                    onChange={(e) => setFilterCampus(e.target.value)}
                    className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="Todas">Todas las Sedes</option>
                    <option value="La Paz Central">La Paz Central</option>
                    <option value="La Paz Sucursal">La Paz Sucursal</option>
                    <option value="El Alto">El Alto</option>
                    <option value="Santa Cruz Central">Santa Cruz Central</option>
                  </select>
                </div>

                {/* Estado */}
                <div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="Todos">Todos los Estados</option>
                    <option value="Programada">Programada</option>
                    <option value="Confirmada">Confirmada</option>
                    <option value="Completada">Completada</option>
                    <option value="Reprogramada">Reprogramada</option>
                    <option value="Requiere seguimiento">Requiere seguimiento</option>
                    <option value="No asistió">No asistió</option>
                    <option value="Cancelada">Cancelada</option>
                  </select>
                </div>

                {/* Prioridad */}
                <div>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="p-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="Todas">Todas las Prioridades</option>
                    <option value="Urgente">Urgente</option>
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>

                {/* Reset filters button */}
                {(filterCampus !== 'Todas' || filterStatus !== 'Todos' || filterPriority !== 'Todas' || tutoringSearch) && (
                  <button
                    onClick={() => {
                      setFilterCampus('Todas');
                      setFilterStatus('Todos');
                      setFilterPriority('Todas');
                      setTutoringSearch('');
                    }}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                  >
                    Limpiar Filtros
                  </button>
                )}

              </div>
            </div>

            {/* List of Tutorships Cards */}
            <div className="space-y-3">
              {filteredTutorings.length === 0 ? (
                <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center text-slate-500 space-y-2">
                  <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="font-bold text-sm text-slate-700">No se encontraron tutorías con los criterios seleccionados.</p>
                  <p className="text-xs text-slate-500">Pruebe ajustando los filtros o presione "+ Programar Tutoría" para crear una nueva.</p>
                </div>
              ) : (
                filteredTutorings.map((tut) => (
                  <div
                    key={tut.id}
                    className="p-4 bg-white hover:bg-indigo-50/30 border border-slate-200 rounded-2xl transition-all shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md">
                          {tut.id}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          {tut.campus} • {tut.attention_type}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(tut.status)}`}>
                          {tut.status}
                        </span>
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${tut.priority === 'Urgente' || tut.priority === 'Alta' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'}`}>
                          Prioridad: {tut.priority}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Participante</span>
                        <strong className="text-sm font-bold text-slate-900 block">{tut.participant_name}</strong>
                        <span className="text-[11px] text-slate-500">{tut.program_name}</span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Tutor y Módulo</span>
                        <span className="font-bold text-slate-800 block">{tut.tutor_name}</span>
                        <span className="text-[11px] text-slate-500">{tut.module_name}</span>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-slate-400 block uppercase">Fecha & Modalidad</span>
                        <span className="font-bold text-slate-900 block">
                          📅 {tut.date} ({tut.start_time} - {tut.end_time})
                        </span>
                        <span className="text-[11px] text-indigo-600 font-semibold">
                          {tut.modality === 'Virtual' ? `🌐 Virtual (${tut.meet_link})` : `🏢 Presencial (${tut.classroom})`}
                        </span>
                      </div>
                    </div>

                    {/* Actions Toolbar */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400">
                        Registrado en SIAO por: <strong>{tut.registered_by}</strong>
                      </span>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          onClick={() => { setSelectedTutorship(tut); setIsTutoringDetailOpen(true); }}
                          className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver Detalle
                        </button>

                        <button
                          onClick={() => { setTutorshipToEdit(tut); setIsTutoringModalOpen(true); }}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Editar
                        </button>

                        {onSelectStudent360 && (
                          <button
                            onClick={() => onSelectStudent360(tut.participant_code || 'EST-2026-001')}
                            className="px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg transition-colors flex items-center gap-1"
                          >
                            <ExternalLink className="w-3.5 h-3.5" /> Expediente 360°
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        );

      // 2. PROGRAMAS ACADÉMICOS (CONSULTA DE BASE EXTERNA + CONFIGURACIÓN LOCAL SIAO)
      case 'admin-programs':
        return (
          <div className="space-y-4 text-xs">
            
            {/* Header Banner - ReadOnly Constraint Notice */}
            <div className="bg-[#0E1B3A] text-white p-4 rounded-xl border border-[#2D4F7D] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1D395D] rounded-xl border border-[#F0DD00]">
                  <BookOpen className="w-5 h-5 text-[#F0DD00]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-white">Programas Académicos Oficiales ({officialPrograms.length})</h3>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#16A34A]/20 text-[#16A34A] border border-[#16A34A]/30 rounded-full flex items-center gap-1">
                      <Database className="w-3 h-3 text-[#16A34A]" />
                      Base Externa (Solo Consulta)
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D9E1EC] mt-0.5">
                    Sede Activa: <strong className="text-[#F0DD00]">{activeSedeName}</strong> ({activeSedeId}) • Proviene del ERP Institucional oficial
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-[#1D395D] px-3 py-1.5 rounded-xl border border-[#2D4F7D]">
                <ShieldCheck className="w-4 h-4 text-[#F0DD00]" />
                <span>Sin botones de creación/edición oficial (Restricción Arquitectura)</span>
              </div>
            </div>

            {/* Programs Grid */}
            {isLoadingExternalData ? (
              <div className="p-8 bg-white rounded-2xl text-center text-slate-500 font-bold border border-slate-200">
                Cargando programas oficiales desde la Base Externa Institucional...
              </div>
            ) : officialPrograms.length === 0 ? (
              <div className="p-8 bg-white rounded-2xl text-center text-slate-500 font-bold border border-slate-200 space-y-2">
                <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
                <p>No se encontraron programas oficiales registrados para la sede activa {activeSedeName}.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {officialPrograms.map((p) => {
                  const pReqs = getProgramRequirements(p.external_program_id);
                  const totalCount = pReqs.length;
                  const mandatoryCount = pReqs.filter(r => r.is_required && r.is_active).length;
                  const optionalCount = pReqs.filter(r => !r.is_required && r.is_active).length;

                  let statusLabel = 'Configuración completa';
                  let statusBadgeStyle = 'bg-emerald-100 text-emerald-900 border-emerald-300';
                  if (totalCount === 0) {
                    statusLabel = 'Sin configurar';
                    statusBadgeStyle = 'bg-rose-100 text-rose-900 border-rose-300';
                  } else if (mandatoryCount === 0) {
                    statusLabel = 'Configuración incompleta';
                    statusBadgeStyle = 'bg-amber-100 text-amber-900 border-amber-300';
                  }

                  return (
                    <div key={p.external_program_id} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-sm flex flex-col justify-between">
                      <div className="space-y-3">
                        {/* Official Program Basic Info (Read Only) */}
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="font-mono text-[10px] font-bold text-slate-400 block uppercase">
                              Código: {p.code} • {p.level}
                            </span>
                            <h4 className="font-bold text-slate-900 text-sm">{p.name}</h4>
                          </div>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] shrink-0 border border-emerald-200">
                            {p.status}
                          </span>
                        </div>

                        {/* Official Modal & Sede Info Box */}
                        <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-[11px] border border-slate-100">
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-medium">Modalidad:</span>
                            <strong className="text-slate-800">{p.modality}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-medium">Sede:</span>
                            <strong className="text-slate-800">{p.sede_name}</strong>
                          </div>
                          <div className="pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Información institucional — solo lectura</span>
                            <span className="font-mono">Última actualización: 31/07/2026 12:00</span>
                          </div>
                        </div>

                        {/* Requisitos de Admisión Section Box */}
                        <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-1.5 text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-indigo-950 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                              Requisitos de admisión
                            </span>
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md border ${statusBadgeStyle}`}>
                              {statusLabel}
                            </span>
                          </div>
                          
                          <p className="text-slate-800 font-bold text-xs pt-0.5">
                            {totalCount} {totalCount === 1 ? 'requisito configurado' : 'requisitos configurados'}
                          </p>
                          <p className="text-slate-600 text-[10px] font-medium">
                            {mandatoryCount} obligatorios · {optionalCount} opcional
                          </p>
                          <p className="text-[#1D395D] text-[10px] font-semibold pt-0.5 border-t border-indigo-100">
                            Plazo de presentación: durante el proceso de admisión
                          </p>
                        </div>
                      </div>

                      {/* Configure Button */}
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400 font-mono">SIAO Admisiones</span>
                        
                        <button
                          onClick={() => {
                            setSelectedProgramForConfig(p);
                            setIsSiaoConfigModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold rounded-xl shadow transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer text-xs"
                          title="Configurar los requisitos de admisión seleccionables para este programa"
                        >
                          <Sliders className="w-3.5 h-3.5 text-[#F0DD00]" />
                          Configurar requisitos
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        );

      // 3. SEDES INSTITUCIONALES (CONSULTA DE BASE EXTERNA)
      case 'admin-sedes':
        return (
          <div className="space-y-4 text-xs">
            
            {/* Header Banner - ReadOnly Constraint Notice */}
            <div className="bg-[#0E1B3A] text-white p-4 rounded-xl border border-[#2D4F7D] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#1D395D] rounded-xl border border-[#F0DD00]">
                  <Building2 className="w-5 h-5 text-[#F0DD00]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-white">Sedes e Infraestructura Institucional ({officialSedes.length})</h3>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#16A34A]/20 text-[#16A34A] border border-[#16A34A]/30 rounded-full flex items-center gap-1">
                      <Database className="w-3 h-3 text-[#16A34A]" />
                      Base Externa (Solo Consulta)
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D9E1EC] mt-0.5">
                    Proviene del ERP Institucional oficial. SIAO no puede crear, editar ni eliminar sedes.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-[#1D395D] px-3 py-1.5 rounded-xl border border-[#2D4F7D]">
                <ShieldCheck className="w-4 h-4 text-[#F0DD00]" />
                <span>Restricción de Seguridad: Creación/Edición deshabilitada</span>
              </div>
            </div>

            {/* Sedes Grid */}
            {isLoadingExternalData ? (
              <div className="p-8 bg-white rounded-2xl text-center text-slate-500 font-bold border border-slate-200">
                Cargando sedes oficiales desde la Base Externa Institucional...
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {officialSedes.map((s) => (
                  <div key={s.external_sede_id} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-50 rounded-xl border border-indigo-100">
                          <MapPin className="w-5 h-5 text-indigo-600 shrink-0" />
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-slate-400 font-bold block uppercase">
                            Código Oficial: {s.code}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm">{s.name}</h4>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                        {s.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl font-mono text-[11px]">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Ciudad:</span>
                        <strong className="text-slate-800">{s.city}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Capacidad Alumnos:</span>
                        <strong className="text-slate-800">{s.capacity} vacantes</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Aulas Oficiales:</span>
                        <strong className="text-slate-800">{s.classrooms_count} aulas</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Programas Ofrecidos:</span>
                        <strong className="text-indigo-600">{s.related_programs_count} programas</strong>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Fuente: <strong className="font-mono text-indigo-600">{s.source_system}</strong></span>
                      <span className="font-mono text-[10px]">Sync: {s.last_synced_at}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        );

      // 4. ADMINISTRACIÓN: REGLAS
      case 'admin-config':
      case 'admin-rules':
        return (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Reglas Automáticas de Flujo de Trabajo (SIAO Triggers)</h4>
                <p className="text-slate-500 text-xs">Automatizaciones registradas en la Base Propia de SIAO para mora y alertas de riesgo</p>
              </div>
              <button
                onClick={() => setIsRuleModalOpen(true)}
                className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 shadow"
              >
                + Crear Regla Trigger
              </button>
            </div>

            <div className="space-y-3">
              {rules.map((r) => (
                <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900 block">{r.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">Módulo: {r.module} | Acción: {r.actionSummary || r.action}</span>
                  </div>
                  <button
                    onClick={() => {
                      dataStore.toggleRuleStatus(r.id);
                      showToast(`Estado de la regla "${r.name}" actualizado.`);
                    }}
                    className={`px-3 py-1 text-[10px] font-bold rounded-md transition-colors ${r.status === 'Activo' ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}
                  >
                    {r.status} (Cambiar)
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      // 5. MARKETING & ADMISIONES: PROSPECTOS
      case 'prospects':
        return (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h4 className="font-bold text-slate-900">Embudo de Prospectos / Leads ({prospects.length})</h4>
              <button
                onClick={() => setIsProspectModalOpen(true)}
                className="px-3 py-1.5 bg-amber-600 text-white font-bold rounded-lg hover:bg-amber-500 shadow flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> + Registrar Prospecto SIAO
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Prospecto</th>
                    <th className="p-2.5">Programa Interés</th>
                    <th className="p-2.5">Canal</th>
                    <th className="p-2.5">Asesor Asignado</th>
                    <th className="p-2.5">Estado Lead</th>
                    <th className="p-2.5">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {prospects.map((pr) => (
                    <tr key={pr.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900 font-sans">{pr.name}</td>
                      <td className="p-2.5 font-sans">{pr.program}</td>
                      <td className="p-2.5 font-sans font-semibold text-indigo-600">{pr.channel}</td>
                      <td className="p-2.5 font-sans">{pr.agent}</td>
                      <td className="p-2.5 font-sans">
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-900 rounded font-bold text-[10px]">
                          {pr.status}
                        </span>
                      </td>
                      <td className="p-2.5 font-sans">
                        <button
                          onClick={() => {
                            dataStore.updateProspectStatus(pr.id, 'Calificado');
                            showToast(`Lead ${pr.name} actualizado a Calificado.`);
                          }}
                          className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded font-bold text-[10px]"
                        >
                          Calificar Lead
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      // 6. FINANCIERO & CONTABILIDAD: COMPROMISOS
      case 'financial-status':
      case 'installments':
      case 'financial-tracking':
      case 'payment-commitments':
        return (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900">Registro de Compromisos de Pago & Cartera Vencida</h4>
                <span className="font-mono text-[10px] text-slate-500">Almacenado en Base Propia de SIAO</span>
              </div>
              <button
                onClick={() => setIsCommitmentModalOpen(true)}
                className="px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 shadow"
              >
                + Compromiso de Pago SIAO
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-2.5">Estudiante</th>
                    <th className="p-2.5">Programa</th>
                    <th className="p-2.5">Cuota</th>
                    <th className="p-2.5">Monto Adeudado</th>
                    <th className="p-2.5">Fecha Compromiso</th>
                    <th className="p-2.5">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {commitments.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-900 font-sans">{f.student_name}</td>
                      <td className="p-2.5 font-sans">{f.program}</td>
                      <td className="p-2.5">{f.installment}</td>
                      <td className="p-2.5 text-rose-600 font-bold">{f.debt_amount}</td>
                      <td className="p-2.5">{f.commitment_date}</td>
                      <td className="p-2.5 font-sans">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${f.status === 'Vigente' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return (
          <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-3 text-xs">
            <h4 className="font-bold text-slate-900">Módulo Institucional SIAO: {title}</h4>
            <p className="text-slate-600">
              Esta sección está configurada con controladores y rutas de la arquitectura de doble base de datos.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-600 text-white font-bold rounded-xl text-xs shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <span>✓ {toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full inline-block mb-1.5 uppercase">
            Módulo SIAO: {roleCode} • Sede: {activeSedeName}
          </span>
          <h2 className="text-xl font-black text-slate-100">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
      </div>

      {/* Main Submodule Body */}
      {renderContent()}

      {/* Modals */}
      <TutoringModal
        isOpen={isTutoringModalOpen}
        onClose={() => { setIsTutoringModalOpen(false); setTutorshipToEdit(null); }}
        tutorshipToEdit={tutorshipToEdit}
        onSuccess={(msg) => showToast(msg)}
      />

      <TutoringDetailModal
        isOpen={isTutoringDetailOpen}
        tutorship={selectedTutorship}
        onClose={() => { setIsTutoringDetailOpen(false); setSelectedTutorship(null); }}
        onEdit={(tut) => {
          setIsTutoringDetailOpen(false);
          setTutorshipToEdit(tut);
          setIsTutoringModalOpen(true);
        }}
        onOpenStudent360={(code) => {
          if (onSelectStudent360) onSelectStudent360(code);
        }}
        onSuccess={(msg) => showToast(msg)}
      />

      <ProspectModal
        isOpen={isProspectModalOpen}
        onClose={() => setIsProspectModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <RuleModal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <PaymentCommitmentModal
        isOpen={isCommitmentModalOpen}
        onClose={() => setIsCommitmentModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <SiaoProgramConfigModal
        isOpen={isSiaoConfigModalOpen}
        onClose={() => {
          setIsSiaoConfigModalOpen(false);
          setSelectedProgramForConfig(null);
        }}
        program={selectedProgramForConfig}
        onSuccess={(msg) => {
          showToast(msg);
          fetchExternalOfficialData();
        }}
      />

    </div>
  );
};
