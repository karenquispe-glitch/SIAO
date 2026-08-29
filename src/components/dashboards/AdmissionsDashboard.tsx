import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, Cell
} from 'recharts';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  Clock, 
  Filter, 
  RotateCcw, 
  Sparkles, 
  AlertTriangle, 
  FileText, 
  CheckCircle2, 
  BarChart3, 
  Layers, 
  ArrowUpRight, 
  ArrowDownRight, 
  Eye, 
  X, 
  GraduationCap, 
  Lock, 
  Search, 
  Share2, 
  ChevronRight, 
  Building2, 
  HelpCircle,
  MessageSquare,
  Globe,
  Radio,
  Tag
} from 'lucide-react';

export interface AdmissionFunnelStageData {
  order: number;
  stage: string;
  count: number;
  conversionRate: number; // conversion from previous stage
  overallRate: number;    // conversion from total prospects
  droppedCount: number;
  variation: string;      // vs previous period
  avgTimeDays: number;
  description: string;
}

export interface ChannelData {
  id: string;
  channel: string;
  prospects: number;
  enrolled: number;
  conversionRate: number;
  variation: string;
  iconName: string;
}

export interface ProgramData {
  id: string;
  program: string;
  prospects: number;
  applicants: number;
  admitted: number;
  enrolled: number;
  conversionRate: number;
  variation: string;
  modality: string;
}

export interface AdmissionsDashboardProps {
  funnel?: any[];
  channels?: any[];
  programs?: any[];
  timeline?: any[];
  onSelectStageList?: (stageName: string, count: number) => void;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export const AdmissionsDashboard: React.FC<AdmissionsDashboardProps> = ({
  onNavigateView,
  onOpenAIAssistantWithQuery,
}) => {
  // ---------------------------------------------------------------------------
  // 1. FILTROS Y ESTADOS
  // ---------------------------------------------------------------------------
  const [selectedGestion, setSelectedGestion] = useState<string>('2026-I');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('Todas');
  const [selectedCanal, setSelectedCanal] = useState<string>('Todos');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');
  const [sortProgramBy, setSortProgramBy] = useState<'conversion' | 'conversion-desc' | 'prospects'>('conversion');

  // Estado para Modal de Desglose Analítico por Etapa
  const [selectedAnalyticalStage, setSelectedAnalyticalStage] = useState<AdmissionFunnelStageData | null>(null);

  // Estado para Modal de "Casos que Requieren Atención" (Consulta Gerencial)
  const [selectedAttentionCase, setSelectedAttentionCase] = useState<{ title: string; count: number; cases: any[] } | null>(null);

  const handleResetFilters = () => {
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedCanal('Todos');
    setSelectedPeriodo('Actual');
    setSortProgramBy('conversion');
  };

  const isFiltered = 
    selectedGestion !== '2026-I' || 
    selectedPrograma !== 'Todos' || 
    selectedModalidad !== 'Todas' || 
    selectedCanal !== 'Todos' || 
    selectedPeriodo !== 'Actual';

  // Multiplicador dinámico para recalcular métricas según filtros
  const filterFactor = useMemo(() => {
    let mult = 1.0;
    if (selectedGestion === '2025-II') mult *= 0.92;
    if (selectedGestion === '2025-I') mult *= 0.85;
    if (selectedGestion === '2024-II') mult *= 0.78;

    if (selectedModalidad === 'Presencial') mult *= 0.48;
    if (selectedModalidad === 'Semipresencial') mult *= 0.30;
    if (selectedModalidad === 'Virtual') mult *= 0.22;

    if (selectedCanal === 'Facebook') mult *= 0.35;
    if (selectedCanal === 'WhatsApp') mult *= 0.25;
    if (selectedCanal === 'Página web') mult *= 0.18;
    if (selectedCanal === 'Referidos') mult *= 0.12;
    if (selectedCanal === 'Campañas') mult *= 0.07;
    if (selectedCanal === 'Otros') mult *= 0.03;

    if (selectedPrograma !== 'Todos') {
      if (selectedPrograma.includes('MBA')) mult *= 0.32;
      else if (selectedPrograma.includes('Derecho Admin')) mult *= 0.24;
      else if (selectedPrograma.includes('Marketing')) mult *= 0.20;
      else if (selectedPrograma.includes('Derecho Const')) mult *= 0.14;
      else mult *= 0.10;
    }

    if (selectedPeriodo === 'Trimestre anterior') mult *= 0.94;
    if (selectedPeriodo === 'Año anterior') mult *= 0.81;

    return mult;
  }, [selectedGestion, selectedPrograma, selectedModalidad, selectedCanal, selectedPeriodo]);

  // ---------------------------------------------------------------------------
  // 2. RECÁLCULO DE MÉTRICAS DEL RESUMEN Y EMBUDO
  // ---------------------------------------------------------------------------
  const totalProspects = Math.round(2877 * filterFactor);
  const totalApplicants = Math.round(1784 * filterFactor);
  const totalAdmitted = Math.round(1266 * filterFactor);
  const totalEnrolled = Math.round(820 * filterFactor);

  const overallConversion = ((totalEnrolled / (totalProspects || 1)) * 100).toFixed(1);

  // Etapas del Embudo de Conversión
  const funnelStages: AdmissionFunnelStageData[] = useMemo(() => {
    const p = totalProspects;
    const a = totalApplicants;
    const adm = totalAdmitted;
    const e = totalEnrolled;

    return [
      {
        order: 1,
        stage: 'Prospectos',
        count: p,
        conversionRate: 100,
        overallRate: 100,
        droppedCount: 0,
        variation: '+9.3%',
        avgTimeDays: 0,
        description: 'Contactos registrados por canales digitales, referidos y pauta publicitaria',
      },
      {
        order: 2,
        stage: 'Postulantes',
        count: a,
        conversionRate: Number(((a / (p || 1)) * 100).toFixed(1)),
        overallRate: Number(((a / (p || 1)) * 100).toFixed(1)),
        droppedCount: Math.max(0, p - a),
        variation: '+8.2%',
        avgTimeDays: 2.1,
        description: 'Prospectos que presentaron su expediente y requisitos para evaluación',
      },
      {
        order: 3,
        stage: 'Admitidos',
        count: adm,
        conversionRate: Number(((adm / (a || 1)) * 100).toFixed(1)),
        overallRate: Number(((adm / (p || 1)) * 100).toFixed(1)),
        droppedCount: Math.max(0, a - adm),
        variation: '+11.4%',
        avgTimeDays: 1.2,
        description: 'Postulantes aprobados con dictamen favorable del comité de admisión',
      },
      {
        order: 4,
        stage: 'Matriculados',
        count: e,
        conversionRate: Number(((e / (adm || 1)) * 100).toFixed(1)),
        overallRate: Number(((e / (p || 1)) * 100).toFixed(1)),
        droppedCount: Math.max(0, adm - e),
        variation: '+14.5%',
        avgTimeDays: 0.9,
        description: 'Admitidos que completaron el pago de matrícula y asignación horaria',
      },
    ];
  }, [totalProspects, totalApplicants, totalAdmitted, totalEnrolled]);

  // ---------------------------------------------------------------------------
  // 3. EVOLUCIÓN POR PERIODO (GRAFICO)
  // ---------------------------------------------------------------------------
  const timelineData = useMemo(() => {
    const f = filterFactor;
    return [
      { fecha: 'Ene', prospectos: Math.round(320 * f), postulantes: Math.round(200 * f), admitidos: Math.round(140 * f), matriculados: Math.round(90 * f), prevProspectos: Math.round(280 * f) },
      { fecha: 'Feb', prospectos: Math.round(410 * f), postulantes: Math.round(260 * f), admitidos: Math.round(180 * f), matriculados: Math.round(120 * f), prevProspectos: Math.round(360 * f) },
      { fecha: 'Mar', prospectos: Math.round(580 * f), postulantes: Math.round(370 * f), admitidos: Math.round(260 * f), matriculados: Math.round(175 * f), prevProspectos: Math.round(510 * f) },
      { fecha: 'Abr', prospectos: Math.round(510 * f), postulantes: Math.round(310 * f), admitidos: Math.round(220 * f), matriculados: Math.round(145 * f), prevProspectos: Math.round(450 * f) },
      { fecha: 'May', prospectos: Math.round(620 * f), postulantes: Math.round(390 * f), admitidos: Math.round(280 * f), matriculados: Math.round(180 * f), prevProspectos: Math.round(540 * f) },
      { fecha: 'Jun', prospectos: Math.round(437 * f), postulantes: Math.round(254 * f), admitidos: Math.round(186 * f), matriculados: Math.round(110 * f), prevProspectos: Math.round(390 * f) },
    ];
  }, [filterFactor]);

  // ---------------------------------------------------------------------------
  // 4. CONVERSIÓN POR PROGRAMA
  // ---------------------------------------------------------------------------
  const programsData: ProgramData[] = useMemo(() => {
    const f = filterFactor;
    const list: ProgramData[] = [
      {
        id: 'mba',
        program: 'Maestría en Administración de Empresas (MBA)',
        prospects: Math.round(920 * f),
        applicants: Math.round(580 * f),
        admitted: Math.round(410 * f),
        enrolled: Math.round(285 * f),
        conversionRate: 31.0,
        variation: '+4.2%',
        modality: 'Presencial / Semipresencial',
      },
      {
        id: 'der-admin',
        program: 'Diplomado en Derecho Administrativo',
        prospects: Math.round(690 * f),
        applicants: Math.round(430 * f),
        admitted: Math.round(310 * f),
        enrolled: Math.round(205 * f),
        conversionRate: 29.7,
        variation: '+3.8%',
        modality: 'Virtual',
      },
      {
        id: 'mktg',
        program: 'Diplomado en Marketing Digital & Analytics',
        prospects: Math.round(575 * f),
        applicants: Math.round(360 * f),
        admitted: Math.round(250 * f),
        enrolled: Math.round(160 * f),
        conversionRate: 27.8,
        variation: '+5.1%',
        modality: 'Semipresencial',
      },
      {
        id: 'der-const',
        program: 'Maestría en Derecho Constitucional',
        prospects: Math.round(400 * f),
        applicants: Math.round(240 * f),
        admitted: Math.round(170 * f),
        enrolled: Math.round(105 * f),
        conversionRate: 26.3,
        variation: '+2.1%',
        modality: 'Presencial',
      },
      {
        id: 'gest-pub',
        program: 'Especialidad en Gestión Pública',
        prospects: Math.round(292 * f),
        applicants: Math.round(174 * f),
        admitted: Math.round(126 * f),
        enrolled: Math.round(65 * f),
        conversionRate: 22.3,
        variation: '-1.4%',
        modality: 'Virtual',
      },
    ];

    if (sortProgramBy === 'conversion') {
      return [...list].sort((a, b) => b.conversionRate - a.conversionRate);
    } else if (sortProgramBy === 'conversion-desc') {
      return [...list].sort((a, b) => a.conversionRate - b.conversionRate);
    } else {
      return [...list].sort((a, b) => b.prospects - a.prospects);
    }
  }, [filterFactor, sortProgramBy]);

  // ---------------------------------------------------------------------------
  // 5. RENDIMIENTO POR CANAL DE CAPTACIÓN
  // ---------------------------------------------------------------------------
  const channelsData: ChannelData[] = useMemo(() => {
    const f = filterFactor;
    return [
      {
        id: 'fb',
        channel: 'Facebook & Instagram Ads',
        prospects: Math.round(1010 * f),
        enrolled: Math.round(262 * f),
        conversionRate: 25.9,
        variation: '+6.1%',
        iconName: 'fb',
      },
      {
        id: 'wa',
        channel: 'WhatsApp Directo',
        prospects: Math.round(720 * f),
        enrolled: Math.round(245 * f),
        conversionRate: 34.0,
        variation: '+8.4%',
        iconName: 'wa',
      },
      {
        id: 'web',
        channel: 'Página Web Institucional',
        prospects: Math.round(518 * f),
        enrolled: Math.round(155 * f),
        conversionRate: 29.9,
        variation: '+3.2%',
        iconName: 'web',
      },
      {
        id: 'ref',
        channel: 'Referidos & Alumni',
        prospects: Math.round(345 * f),
        enrolled: Math.round(122 * f),
        conversionRate: 35.4,
        variation: '+12.0%',
        iconName: 'ref',
      },
      {
        id: 'camp',
        channel: 'Campañas B2B & Convenios',
        prospects: Math.round(201 * f),
        enrolled: Math.round(28 * f),
        conversionRate: 13.9,
        variation: '-2.1%',
        iconName: 'camp',
      },
      {
        id: 'oth',
        channel: 'Otros / Eventos Académicos',
        prospects: Math.round(83 * f),
        enrolled: Math.round(8 * f),
        conversionRate: 9.6,
        variation: '-0.5%',
        iconName: 'oth',
      },
    ];
  }, [filterFactor]);

  // ---------------------------------------------------------------------------
  // 6. CASOS QUE REQUIEREN ATENCIÓN (CANTIDADES)
  // ---------------------------------------------------------------------------
  const attentionCases = useMemo(() => {
    const f = filterFactor;
    return [
      {
        id: 'no-contact',
        title: 'Prospectos sin contacto (>3 días)',
        count: Math.round(142 * f),
        color: 'border-amber-200 bg-amber-50 text-amber-900',
        badgeColor: 'bg-amber-500 text-white',
        description: 'Leads ingresados que no registran primera atención o llamada',
        mockCasesList: [
          { nombre: 'Carlos Eduardo Mendoza', programa: 'MBA', fecha: 'Hace 4 días', canal: 'Facebook' },
          { nombre: 'Laura Patricia Salinas', programa: 'Derecho Admin', fecha: 'Hace 5 días', canal: 'WhatsApp' },
          { nombre: 'Jorge Luis Morales', programa: 'Marketing Digital', fecha: 'Hace 3 días', canal: 'Web' },
        ],
      },
      {
        id: 'req-pending',
        title: 'Postulantes con requisitos pendientes',
        count: Math.round(86 * f),
        color: 'border-blue-200 bg-blue-50 text-blue-900',
        badgeColor: 'bg-blue-600 text-white',
        description: 'Postulaciones detenidas por falta de título o cédula de identidad',
        mockCasesList: [
          { nombre: 'María Fernanda Ruiz', programa: 'Derecho Const', fecha: 'Falta Titulo', canal: 'Referidos' },
          { nombre: 'Roberto Carlos Paz', programa: 'MBA', fecha: 'Falta Cédula', canal: 'Facebook' },
        ],
      },
      {
        id: 'rev-pending',
        title: 'Postulaciones pendientes de revisión',
        count: Math.round(34 * f),
        color: 'border-purple-200 bg-purple-50 text-purple-900',
        badgeColor: 'bg-purple-600 text-white',
        description: 'Expedientes completos en cola de dictamen del Comité',
        mockCasesList: [
          { nombre: 'Ana Isabel Gutiérrez', programa: 'Gestión Pública', fecha: 'En revisión', canal: 'WhatsApp' },
        ],
      },
      {
        id: 'adm-no-enrolled',
        title: 'Admitidos todavía no matriculados',
        count: Math.max(0, totalAdmitted - totalEnrolled),
        color: 'border-rose-200 bg-rose-50 text-rose-900',
        badgeColor: 'bg-rose-600 text-white',
        description: 'Aprobados con carta de admisión expedida pero saldo pendiente',
        mockCasesList: [
          { nombre: 'Gustavo Adolfo Prado', programa: 'MBA', fecha: 'Admisión emitida hace 6d', canal: 'Facebook' },
          { nombre: 'Elena Beatriz Vargas', programa: 'Marketing Digital', fecha: 'Admisión emitida hace 8d', canal: 'Web' },
        ],
      },
    ];
  }, [filterFactor, totalAdmitted, totalEnrolled]);

  // Manejador de consultas directas al Asistente SIAO
  const handleAssistantPrompt = (query: string) => {
    if (onOpenAIAssistantWithQuery) {
      onOpenAIAssistantWithQuery(query);
    } else if (onNavigateView) {
      onNavigateView('assistant');
    }
  };

  return (
    <div className="space-y-6 select-none">

      {/* ========================================================================= */}
      {/* 1. CABECERA INSTITUCIONAL GERENCIAL                                       */}
      {/* ========================================================================= */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md tracking-wider uppercase">
              Captación y Admisiones
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              SIAO • Inteligencia Gerencial
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Seguimiento y Análisis de Admisiones
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Análisis del flujo de prospectos, conversión, rendimiento por canal y comportamiento de los programas.
          </p>
        </div>

        {/* Resumen Rápidos Gerenciales en Cabecera */}
        <div className="flex flex-wrap items-center gap-3 bg-[#1D395D] p-3 rounded-xl border border-[#2D4F7D]">
          <div>
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Total Prospectos</span>
            <span className="text-xl font-black text-white">{totalProspects.toLocaleString()}</span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-3">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Inscritos Finales</span>
            <span className="text-xl font-black text-[#16A34A]">{totalEnrolled.toLocaleString()} <span className="text-xs font-semibold text-[#D9E1EC]">({overallConversion}%)</span></span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-3">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Tasa Conversión</span>
            <span className="text-xl font-black text-[#F0DD00]">{overallConversion}%</span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-3">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Tiempo Promedio</span>
            <span className="text-xl font-black text-sky-300">4.2 días</span>
          </div>
        </div>
      </div>

      {/* Prompts Rápidos del Asistente SIAO */}
      <div className="bg-white p-3 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#1D395D] text-white rounded-lg">
            <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <span className="font-bold text-[#0E1B3A]">Consultar al Asistente SIAO:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Analiza el embudo', query: 'Analiza el embudo de admisiones de este periodo.' },
            { label: '¿Dónde perdemos prospectos?', query: '¿Dónde estamos perdiendo más prospectos en el proceso de admisión?' },
            { label: '¿Qué programa convierte mejor?', query: '¿Qué programa académico tiene mejor tasa de conversión?' },
            { label: '¿Qué canal da mejores resultados?', query: '¿Qué canal publicitario genera mejores resultados de matriculación?' },
            { label: 'Compara con periodo anterior', query: 'Compara los resultados del embudo con el periodo anterior.' },
            { label: 'Resume casos críticos', query: 'Resume los casos que requieren atención en admisiones.' },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleAssistantPrompt(item.query)}
              className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all shadow-sm active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. RESUMEN PRINCIPAL Y FILTROS MULTIDIMENSIONALES                        */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        {/* Barra de Título de Filtros */}
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Análisis Gerencial
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Impacta todos los gráficos y tablas
            </span>
          </div>

          {isFiltered && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1 bg-[#EEF2F7] px-2.5 py-1 rounded-lg border border-[#D9E1EC] transition-all active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#1D395D]" />
              Restablecer Filtros
            </button>
          )}
        </div>

        {/* Controles de Filtros */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          {/* Gestión */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Gestión Académica</label>
            <select
              value={selectedGestion}
              onChange={(e) => setSelectedGestion(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="2026-I">Gestión 2026-I (Actual)</option>
              <option value="2025-II">Gestión 2025-II</option>
              <option value="2025-I">Gestión 2025-I</option>
              <option value="2024-II">Gestión 2024-II</option>
            </select>
          </div>

          {/* Programa */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Programa Académico</label>
            <select
              value={selectedPrograma}
              onChange={(e) => setSelectedPrograma(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Programas</option>
              <option value="Maestría en Administración de Empresas (MBA)">MBA (Administración)</option>
              <option value="Diplomado en Derecho Admin.">Diplomado Derecho Admin.</option>
              <option value="Diplomado en Marketing Digital">Marketing Digital</option>
              <option value="Maestría en Derecho Const.">Derecho Constitucional</option>
              <option value="Especialidad en Gestión Pública">Gestión Pública</option>
            </select>
          </div>

          {/* Modalidad */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Modalidad</label>
            <select
              value={selectedModalidad}
              onChange={(e) => setSelectedModalidad(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las Modalidades</option>
              <option value="Presencial">Presencial</option>
              <option value="Semipresencial">Semipresencial</option>
              <option value="Virtual">Virtual</option>
            </select>
          </div>

          {/* Canal de Captación */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Canal de Captación</label>
            <select
              value={selectedCanal}
              onChange={(e) => setSelectedCanal(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Canales</option>
              <option value="Facebook">Facebook & Instagram Ads</option>
              <option value="WhatsApp">WhatsApp Directo</option>
              <option value="Página web">Página Web Institucional</option>
              <option value="Referidos">Referidos & Alumni</option>
              <option value="Campañas">Campañas B2B & Convenios</option>
              <option value="Otros">Otros / Eventos</option>
            </select>
          </div>

          {/* Periodo de Comparación */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo de Análisis</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Actual">Periodo Actual</option>
              <option value="Trimestre anterior">vs Trimestre Anterior</option>
              <option value="Año anterior">vs Año Anterior</option>
            </select>
          </div>
        </div>

        {/* Tarjetas del Resumen Principal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          
          {/* Card 1: Total Prospectos */}
          <div className="bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider">Total Prospectos</span>
              <div className="p-2 bg-[#EEF2F7] text-[#1D395D] rounded-lg">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-[#0E1B3A]">{totalProspects.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-700 ml-2 bg-emerald-100 px-1.5 py-0.5 rounded">
                +9.3% vs previo
              </span>
            </div>
            <p className="text-[11px] text-[#5D6B82]">Leads captados a través de todos los canales activos</p>
          </div>

          {/* Card 2: Matriculados Finales */}
          <div className="bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider">Matriculados Finales</span>
              <div className="p-2 bg-emerald-100 text-emerald-800 rounded-lg">
                <UserPlus className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-[#16A34A]">{totalEnrolled.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-700 ml-2 bg-emerald-100 px-1.5 py-0.5 rounded">
                +14.5% vs previo
              </span>
            </div>
            <p className="text-[11px] text-[#5D6B82]">Inscripciones efectivas con pago y carga registrada</p>
          </div>

          {/* Card 3: Tasa de Conversión */}
          <div className="bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider">Tasa de Conversión</span>
              <div className="p-2 bg-amber-100 text-amber-800 rounded-lg">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-[#0E1B3A]">{overallConversion}%</span>
              <span className="text-xs font-bold text-emerald-700 ml-2 bg-emerald-100 px-1.5 py-0.5 rounded">
                +2.1% eficiencia
              </span>
            </div>
            <p className="text-[11px] text-[#5D6B82]">Ratio de efectividad Prospecto → Matriculado</p>
          </div>

          {/* Card 4: Tiempo Promedio con Aclaración de Etapas */}
          <div className="bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] flex flex-col justify-between space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider">Tiempo Promedio hasta Matrícula</span>
              <div className="p-2 bg-sky-100 text-sky-800 rounded-lg">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div>
              <span className="text-2xl font-black text-[#0E1B3A]">4.2 días</span>
              <span className="text-xs font-bold text-emerald-700 ml-2 bg-emerald-100 px-1.5 py-0.5 rounded">
                -0.8d más agil
              </span>
            </div>
            {/* Medición por Etapas requerida por la solicitud */}
            <div className="text-[10px] text-[#5D6B82] border-t border-[#D9E1EC] pt-1.5 space-y-0.5 font-medium">
              <div className="flex justify-between">
                <span>Prospecto → Postulación:</span>
                <strong className="text-[#0E1B3A]">2.1 días</strong>
              </div>
              <div className="flex justify-between">
                <span>Postulación → Admisión:</span>
                <strong className="text-[#0E1B3A]">1.2 días</strong>
              </div>
              <div className="flex justify-between">
                <span>Admisión → Matrícula:</span>
                <strong className="text-[#0E1B3A]">0.9 días</strong>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. EMBUDO DE CONVERSIÓN DE ADMISIÓN CON ANÁLISIS POR ETAPA                */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F7] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#0E1B3A]">Embudo de Conversión de Admisión</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-white rounded-md">
                Flujo Analítico
              </span>
            </div>
            <p className="text-xs text-[#5D6B82] mt-0.5">
              Haga clic en cualquier etapa para desplegar el desglose analítico detallado por programa, canal, modalidad y antigüedad.
            </p>
          </div>
          <span className="text-xs text-[#5D6B82] font-semibold bg-[#F5F7FA] px-3 py-1 rounded-lg border border-[#D9E1EC]">
            Eficiencia Global: <strong className="text-[#16A34A]">{overallConversion}%</strong>
          </span>
        </div>

        {/* Visualización del Embudo */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {funnelStages.map((st) => {
            return (
              <div
                key={st.stage}
                onClick={() => setSelectedAnalyticalStage(st)}
                className="bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] hover:border-[#1D395D] rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative group shadow-sm hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-full bg-[#1D395D] text-white font-black text-xs flex items-center justify-center">
                    {st.order}
                  </span>
                  <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                    {st.variation} vs ant.
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-black text-[#0E1B3A] group-hover:text-[#1D395D]">
                    {st.stage}
                  </h4>
                  <div className="text-2xl font-black text-[#0E1B3A] my-1">
                    {st.count.toLocaleString()}
                  </div>
                  <p className="text-[11px] text-[#5D6B82] leading-tight">
                    {st.description}
                  </p>
                </div>

                {/* Métricas clave de la etapa */}
                <div className="bg-white p-2.5 rounded-xl border border-[#D9E1EC] space-y-1 text-xs">
                  <div className="flex justify-between text-[#5D6B82]">
                    <span>Conversión Etapa:</span>
                    <strong className="text-[#0E1B3A]">{st.conversionRate}%</strong>
                  </div>
                  {st.droppedCount > 0 && (
                    <div className="flex justify-between text-[#5D6B82]">
                      <span>Pérdida respecto a ant.:</span>
                      <strong className="text-[#DC2626]">-{st.droppedCount.toLocaleString()}</strong>
                    </div>
                  )}
                  {st.avgTimeDays > 0 && (
                    <div className="flex justify-between text-[#5D6B82]">
                      <span>Tiempo en etapa:</span>
                      <strong className="text-[#1D395D]">{st.avgTimeDays} días</strong>
                    </div>
                  )}
                </div>

                {/* Footer del Card */}
                <div className="flex items-center justify-between text-[11px] font-bold text-[#1D395D] pt-1 border-t border-[#D9E1EC]">
                  <span className="flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5" />
                    Ver Desglose Analítico
                  </span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. EVOLUCIÓN POR PERIODO Y COMPARACIÓN                                     */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico 4.1: Evolución por Periodo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#0E1B3A]">Evolución por Periodo</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-md">
                  +9.3% Crecimiento Neta
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Evolución mensual de Prospectos, Postulantes, Admitidos y Matriculados</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="fecha" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="prospectos" name="Prospectos" stroke="#1D395D" fill="#1D395D" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="postulantes" name="Postulantes" stroke="#2563EB" fill="#2563EB" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="admitidos" name="Admitidos" stroke="#0284C7" fill="#0284C7" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="matriculados" name="Matriculados" stroke="#16A34A" fill="#16A34A" fillOpacity={0.2} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 4.2: Comparación de Prospectos vs Periodo Anterior */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#0E1B3A]">Prospectos vs Periodo Anterior</h3>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-white rounded-md">
                  Contraste Directo
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Comparativa del volumen de prospectos captados en cada mes</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="fecha" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="prospectos" name="Periodo Actual" fill="#1D395D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="prevProspectos" name="Periodo Anterior" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. CONVERSIÓN POR PROGRAMA                                                */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F7] pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#0E1B3A]">Conversión por Programa</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-sky-100 text-sky-800 rounded-md">
                Rendimiento de Oferta Académica
              </span>
            </div>
            <p className="text-xs text-[#5D6B82] mt-0.5">
              Análisis comparativo de captación y matriculación por cada posgrado.
            </p>
          </div>

          {/* Opciones de Ordenamiento requeridas por la instrucción */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-[#5D6B82]">Ordenar por:</span>
            <select
              value={sortProgramBy}
              onChange={(e) => setSortProgramBy(e.target.value as any)}
              className="bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="conversion">Mayor conversión</option>
              <option value="conversion-desc">Menor conversión</option>
              <option value="prospects">Mayor cantidad de prospectos</option>
            </select>
          </div>
        </div>

        {/* Tabla de Conversión por Programa */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F7FA] text-[#5D6B82] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Programa Académico</th>
                <th className="p-3 text-center">Modalidad</th>
                <th className="p-3 text-right">Prospectos</th>
                <th className="p-3 text-right">Postulantes</th>
                <th className="p-3 text-right">Matriculados</th>
                <th className="p-3 text-right">Tasa Conversión</th>
                <th className="p-3 text-center">Variación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {programsData.map((prog) => (
                <tr key={prog.id} className="hover:bg-[#F5F7FA] transition-colors font-medium">
                  <td className="p-3 font-bold text-[#0E1B3A]">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#1D395D] shrink-0" />
                      <span>{prog.program}</span>
                    </div>
                  </td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#EEF2F7] text-[#1D395D] rounded-full border border-[#D9E1EC]">
                      {prog.modality}
                    </span>
                  </td>
                  <td className="p-3 text-right font-bold text-[#0E1B3A]">{prog.prospects.toLocaleString()}</td>
                  <td className="p-3 text-right font-bold text-[#0E1B3A]">{prog.applicants.toLocaleString()}</td>
                  <td className="p-3 text-right font-black text-[#16A34A]">{prog.enrolled.toLocaleString()}</td>
                  <td className="p-3 text-right font-extrabold text-[#1D395D]">
                    <span className="bg-sky-50 px-2 py-1 rounded-md border border-sky-200">
                      {prog.conversionRate}%
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-md ${
                      prog.variation.startsWith('+') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {prog.variation}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. CANALES DE CAPTACIÓN                                                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Lista de Rendimiento por Canal */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
          <div className="border-b border-[#EEF2F7] pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#0E1B3A]">Rendimiento por Canal de Captación</h3>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-md">
                Efectividad de Pauta & Origen
              </span>
            </div>
            <p className="text-xs text-[#5D6B82] mt-0.5">
              Identificación de canales que generan mejores tasas de conversión e inscritos finales.
            </p>
          </div>

          <div className="space-y-2.5">
            {channelsData.map((ch) => (
              <div
                key={ch.id}
                className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] hover:border-[#1D395D] transition-all flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-[#D9E1EC] text-[#1D395D] font-black">
                    {ch.id === 'fb' && <Globe className="w-4 h-4 text-blue-600" />}
                    {ch.id === 'wa' && <MessageSquare className="w-4 h-4 text-emerald-600" />}
                    {ch.id === 'web' && <Globe className="w-4 h-4 text-sky-600" />}
                    {ch.id === 'ref' && <Users className="w-4 h-4 text-purple-600" />}
                    {ch.id === 'camp' && <Radio className="w-4 h-4 text-amber-600" />}
                    {ch.id === 'oth' && <Tag className="w-4 h-4 text-slate-600" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#0E1B3A]">{ch.channel}</h4>
                    <p className="text-[10px] text-[#5D6B82]">
                      {ch.prospects.toLocaleString()} prospectos captados → <strong className="text-[#16A34A]">{ch.enrolled.toLocaleString()} matriculados</strong>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-black text-[#1D395D] block">
                    {ch.conversionRate}%
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    ch.variation.startsWith('+') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {ch.variation}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico Visual de Canales */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Prospectos vs Matriculados por Canal</h3>
            <p className="text-xs text-[#5D6B82]">Volumen total de entrada vs matriculaciones efectivas</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={channelsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="channel" type="category" stroke="#5D6B82" fontSize={10} width={130} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="prospects" name="Prospectos Captados" fill="#1D395D" radius={[0, 4, 4, 0]} />
                <Bar dataKey="enrolled" name="Matriculados Finales" fill="#16A34A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 7. CASOS QUE REQUIEREN ATENCIÓN                                           */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que Requieren Atención</h3>
              <p className="text-xs text-[#5D6B82]">Monitoreo gerencial de embotellamientos y cuellos de botella en el proceso</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Vista de Consulta
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {attentionCases.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border ${item.color} flex flex-col justify-between space-y-3 relative shadow-sm`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 text-xs font-black rounded-full ${item.badgeColor}`}>
                    {item.count} casos
                  </span>
                  <AlertTriangle className="w-4 h-4 opacity-60" />
                </div>
                <h4 className="text-xs font-black leading-tight">
                  {item.title}
                </h4>
                <p className="text-[10px] mt-1 opacity-80 leading-tight">
                  {item.description}
                </p>
              </div>

              {/* Botón Ver Casos (Consulta Gerencial con Autorización) */}
              <button
                onClick={() => setSelectedAttentionCase({ title: item.title, count: item.count, cases: item.mockCasesList })}
                className="w-full py-2 bg-white hover:bg-[#1D395D] hover:text-white text-[#0E1B3A] text-xs font-extrabold rounded-xl border border-[#D9E1EC] transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver Casos</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: DESGLOSE ANALÍTICO POR ETAPA (DEL EMBUDO)                       */}
      {/* ========================================================================= */}
      {selectedAnalyticalStage && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D9E1EC] max-w-3xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-[#1D395D] text-white rounded-xl font-black text-sm">
                  {selectedAnalyticalStage.order}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-[#0E1B3A]">
                      Desglose Analítico — Etapa: {selectedAnalyticalStage.stage}
                    </h3>
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#1D395D] text-white rounded-full">
                      {selectedAnalyticalStage.count.toLocaleString()} personas
                    </span>
                  </div>
                  <p className="text-xs text-[#5D6B82]">
                    Consulta gerencial de distribución multidimensional sin permiso de edición operativa
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedAnalyticalStage(null)}
                className="p-1.5 text-[#5D6B82] hover:text-[#0E1B3A] hover:bg-[#EEF2F7] rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Banner Informativo de Permisos Gerenciales */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Vista Gerencial de Solo Lectura:</strong> Este módulo permite analizar métricas y comportamientos. La gestión y actualización de estados individuales corresponde al equipo operativo de Admisiones.
                </span>
              </div>
            </div>

            {/* Grid de Desglose Multidimensional */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              
              {/* Desglose por Programa */}
              <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center justify-between">
                  <span>Desglose por Programa</span>
                  <GraduationCap className="w-4 h-4 text-[#1D395D]" />
                </h4>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between"><span>MBA Administración:</span> <strong>35% ({Math.round(selectedAnalyticalStage.count * 0.35)} p)</strong></div>
                  <div className="flex justify-between"><span>Derecho Administrativo:</span> <strong>25% ({Math.round(selectedAnalyticalStage.count * 0.25)} p)</strong></div>
                  <div className="flex justify-between"><span>Marketing Digital:</span> <strong>20% ({Math.round(selectedAnalyticalStage.count * 0.20)} p)</strong></div>
                  <div className="flex justify-between"><span>Derecho Constitucional:</span> <strong>12% ({Math.round(selectedAnalyticalStage.count * 0.12)} p)</strong></div>
                  <div className="flex justify-between"><span>Gestión Pública:</span> <strong>8% ({Math.round(selectedAnalyticalStage.count * 0.08)} p)</strong></div>
                </div>
              </div>

              {/* Desglose por Canal */}
              <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center justify-between">
                  <span>Desglose por Canal de Origen</span>
                  <Globe className="w-4 h-4 text-[#1D395D]" />
                </h4>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between"><span>Facebook & Instagram Ads:</span> <strong>38% ({Math.round(selectedAnalyticalStage.count * 0.38)} p)</strong></div>
                  <div className="flex justify-between"><span>WhatsApp Directo:</span> <strong>28% ({Math.round(selectedAnalyticalStage.count * 0.28)} p)</strong></div>
                  <div className="flex justify-between"><span>Página Web:</span> <strong>18% ({Math.round(selectedAnalyticalStage.count * 0.18)} p)</strong></div>
                  <div className="flex justify-between"><span>Referidos & Alumni:</span> <strong>11% ({Math.round(selectedAnalyticalStage.count * 0.11)} p)</strong></div>
                  <div className="flex justify-between"><span>Campañas / Otros:</span> <strong>5% ({Math.round(selectedAnalyticalStage.count * 0.05)} p)</strong></div>
                </div>
              </div>

              {/* Desglose por Modalidad */}
              <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center justify-between">
                  <span>Desglose por Modalidad</span>
                  <Layers className="w-4 h-4 text-[#1D395D]" />
                </h4>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between"><span>Presencial:</span> <strong>48% ({Math.round(selectedAnalyticalStage.count * 0.48)} p)</strong></div>
                  <div className="flex justify-between"><span>Semipresencial:</span> <strong>30% ({Math.round(selectedAnalyticalStage.count * 0.30)} p)</strong></div>
                  <div className="flex justify-between"><span>Virtual:</span> <strong>22% ({Math.round(selectedAnalyticalStage.count * 0.22)} p)</strong></div>
                </div>
              </div>

              {/* Desglose por Antigüedad en Etapa */}
              <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center justify-between">
                  <span>Antigüedad en Etapa</span>
                  <Clock className="w-4 h-4 text-[#1D395D]" />
                </h4>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between"><span>Menos de 3 días:</span> <strong className="text-emerald-700">62% (Reciente)</strong></div>
                  <div className="flex justify-between"><span>De 3 a 7 días:</span> <strong className="text-amber-700">26% (Normal)</strong></div>
                  <div className="flex justify-between"><span>Más de 7 días:</span> <strong className="text-rose-700">12% (Estancado)</strong></div>
                </div>
              </div>

            </div>

            {/* Footer Modal con Botón "Ver casos" para Autorizados */}
            <div className="pt-3 border-t border-[#EEF2F7] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-[#5D6B82] font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                Datos sincronizados con la última actualización de CRM
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedAnalyticalStage(null)}
                  className="px-4 py-2 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#0E1B3A] text-xs font-bold rounded-xl transition-all"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    alert(`Consulta gerencial enviada. Se abre la lista filtrada de la etapa "${selectedAnalyticalStage.stage}" en modo solo lectura.`);
                  }}
                  className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-md active:scale-95"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver Casos (Vista Gerencial)</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: VISTA DETALLADA DE "CASOS QUE REQUIEREN ATENCIÓN"                 */}
      {/* ========================================================================= */}
      {selectedAttentionCase && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#D9E1EC] max-w-xl w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500 text-white rounded-xl">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0E1B3A]">
                    {selectedAttentionCase.title}
                  </h3>
                  <span className="text-xs text-[#5D6B82]">
                    Total identificado: <strong className="text-amber-700">{selectedAttentionCase.count} casos</strong>
                  </span>
                </div>
              </div>

              <button
                onClick={() => setSelectedAttentionCase(null)}
                className="p-1.5 text-[#5D6B82] hover:text-[#0E1B3A] hover:bg-[#EEF2F7] rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#5D6B82]">
              Listado de muestra correspondiente a los casos detectados que requieren seguimiento preventivo:
            </p>

            <div className="space-y-2">
              {selectedAttentionCase.cases.map((c, idx) => (
                <div key={idx} className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-[#0E1B3A]">{c.nombre}</h5>
                    <p className="text-[10px] text-[#5D6B82]">{c.programa} • Canal: {c.canal}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold text-[10px] rounded border border-amber-200">
                    {c.fecha}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EEF2F7] flex items-center justify-between">
              <span className="text-[11px] text-[#5D6B82]">
                Modo Solo Lectura • Gerencia
              </span>
              <button
                onClick={() => setSelectedAttentionCase(null)}
                className="px-4 py-2 bg-[#1D395D] text-white text-xs font-bold rounded-xl hover:bg-[#2D4F7D] transition-colors"
              >
                Cerrar Consulta
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
