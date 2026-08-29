import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Database, 
  Filter, 
  RotateCcw, 
  Sparkles, 
  Info, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Eye, 
  X, 
  FileText, 
  Search, 
  ChevronRight, 
  Calendar, 
  Lock, 
  ArrowDownRight, 
  AlertCircle,
  FileCheck,
  FileClock,
  FileX,
  Layers,
  ArrowUpDown,
  BookOpen,
  UserCheck
} from 'lucide-react';

export interface DocumentalDashboardProps {
  onSelectStudent?: (st: any) => void;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export interface DocumentCaseItem {
  id: string;
  code: string;
  fullName: string;
  program: string;
  modality: 'Presencial' | 'Semi-presencial' | 'Virtual';
  gestion: string;
  overallStatus: 'Completo' | 'Pendiente' | 'Observado' | 'Vencido' | 'En revisión';
  totalRequired: number;
  completed: number;
  pending: number;
  observed: number;
  expired: number;
  progressPct: number;
  lastUpdateDate: string;
  dropoutRiskLevel: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  daysWithoutCorrection: number;
  requirements: Array<{
    id: string;
    name: string;
    status: 'Aprobado' | 'Pendiente' | 'En revisión' | 'Observado' | 'Corregido' | 'Rechazado' | 'Vencido' | 'No aplica';
    submissionDate: string;
    observationNotes?: string;
  }>;
}

export const DocumentalDashboard: React.FC<DocumentalDashboardProps> = ({
  onSelectStudent,
  onNavigateView,
  onOpenAIAssistantWithQuery,
}) => {
  // ---------------------------------------------------------------------------
  // 1. ESTADOS DE FILTROS GERENCIALES
  // ---------------------------------------------------------------------------
  const [selectedGestion, setSelectedGestion] = useState<string>('2026-I');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('Todas');
  const [selectedEstadoDoc, setSelectedEstadoDoc] = useState<string>('Todos');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Ordenamiento en la tabla de Requisitos por Programa
  const [sortProgramBy, setSortProgramBy] = useState<'incumplimiento' | 'cumplimiento' | 'nombre'>('incumplimiento');

  // Modales de Consulta
  const [selectedCaseDetail, setSelectedCaseDetail] = useState<DocumentCaseItem | null>(null);
  const [selectedDocumentPreview, setSelectedDocumentPreview] = useState<{
    docName: string;
    studentName: string;
    status: string;
    date: string;
    notes?: string;
  } | null>(null);

  const [selectedCategoryModal, setSelectedCategoryModal] = useState<{
    id: string;
    title: string;
    count: number;
    description: string;
    cases: DocumentCaseItem[];
  } | null>(null);

  const handleResetFilters = () => {
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedEstadoDoc('Todos');
    setSelectedPeriodo('Actual');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedGestion !== '2026-I' || 
    selectedPrograma !== 'Todos' || 
    selectedModalidad !== 'Todas' || 
    selectedEstadoDoc !== 'Todos' || 
    selectedPeriodo !== 'Actual' || 
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 2. BASE DE DATOS MOCK COHERENTE DE CASOS DOCUMENTALES
  // ---------------------------------------------------------------------------
  const mockDocumentCases: DocumentCaseItem[] = useMemo(() => [
    {
      id: 'doc-case-001',
      code: 'POST-2026-012',
      fullName: 'Mamani Quispe, Ronald Gonzalo',
      program: 'Maestría en Administración (MBA Exec.)',
      modality: 'Presencial',
      gestion: '2026-I',
      overallStatus: 'Vencido',
      totalRequired: 5,
      completed: 3,
      pending: 1,
      observed: 0,
      expired: 1,
      progressPct: 60,
      lastUpdateDate: '12/07/2026 10:30',
      dropoutRiskLevel: 'Alto',
      daysWithoutCorrection: 28,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '10/06/2026' },
        { id: 'r2', name: 'Diploma Académico Legalizado (Licenciatura)', status: 'Aprobado', submissionDate: '10/06/2026' },
        { id: 'r3', name: 'Título en Provisión Nacional (Legalizado)', status: 'Vencido', submissionDate: 'Plazo de gracia expirado (30/06/2026)' },
        { id: 'r4', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '12/06/2026' },
        { id: 'r5', name: 'Fotografías 4x4 Fondo Gris', status: 'Pendiente', submissionDate: 'Sin entregar' },
      ],
    },
    {
      id: 'doc-case-002',
      code: 'POST-2026-045',
      fullName: 'Gutiérrez Balderrama, Carolina',
      program: 'Diplomado en Derecho Administrativo',
      modality: 'Virtual',
      gestion: '2026-I',
      overallStatus: 'Observado',
      totalRequired: 4,
      completed: 2,
      pending: 1,
      observed: 1,
      expired: 0,
      progressPct: 50,
      lastUpdateDate: '02/08/2026 16:15',
      dropoutRiskLevel: 'Crítico',
      daysWithoutCorrection: 12,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '15/06/2026' },
        { id: 'r2', name: 'Fotocopia de Título de Licenciatura', status: 'Observado', submissionDate: '20/06/2026', observationNotes: 'Copia ilegible. Falta sello de legalización posterior.' },
        { id: 'r3', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '15/06/2026' },
        { id: 'r4', name: 'Carta de Compromiso Firmada', status: 'Pendiente', submissionDate: 'Sin entregar' },
      ],
    },
    {
      id: 'doc-case-003',
      code: 'POST-2026-088',
      fullName: 'Vargas Zeballos, Fernando José',
      program: 'Diplomado en Marketing Digital',
      modality: 'Semi-presencial',
      gestion: '2026-I',
      overallStatus: 'Pendiente',
      totalRequired: 4,
      completed: 1,
      pending: 3,
      observed: 0,
      expired: 0,
      progressPct: 25,
      lastUpdateDate: '25/07/2026 11:00',
      dropoutRiskLevel: 'Alto',
      daysWithoutCorrection: 18,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '01/07/2026' },
        { id: 'r2', name: 'Fotocopia de Título de Licenciatura', status: 'Pendiente', submissionDate: 'Sin entregar' },
        { id: 'r3', name: 'Certificado de Nacimiento Original', status: 'Pendiente', submissionDate: 'Sin entregar' },
        { id: 'r4', name: 'Curriculum Vitae No Documentado', status: 'Pendiente', submissionDate: 'Sin entregar' },
      ],
    },
    {
      id: 'doc-case-004',
      code: 'POST-2026-102',
      fullName: 'Torres Morales, Ana Sofía',
      program: 'Maestría en Derecho Constitucional',
      modality: 'Presencial',
      gestion: '2026-I',
      overallStatus: 'Observado',
      totalRequired: 5,
      completed: 3,
      pending: 1,
      observed: 1,
      expired: 0,
      progressPct: 60,
      lastUpdateDate: '01/08/2026 09:20',
      dropoutRiskLevel: 'Crítico',
      daysWithoutCorrection: 15,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '05/06/2026' },
        { id: 'r2', name: 'Diploma Académico Legalizado', status: 'Aprobado', submissionDate: '05/06/2026' },
        { id: 'r3', name: 'Título en Provisión Nacional', status: 'Observado', submissionDate: '10/06/2026', observationNotes: 'Observación en trámite de verificación ante Ministerio de Educación.' },
        { id: 'r4', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '05/06/2026' },
        { id: 'r5', name: 'Formulario de Admisión Firmado', status: 'Pendiente', submissionDate: 'Sin entregar' },
      ],
    },
    {
      id: 'doc-case-005',
      code: 'POST-2026-140',
      fullName: 'Paredes Mendoza, Javier',
      program: 'Especialización en Gestión Pública',
      modality: 'Virtual',
      gestion: '2026-I',
      overallStatus: 'Completo',
      totalRequired: 4,
      completed: 4,
      pending: 0,
      observed: 0,
      expired: 0,
      progressPct: 100,
      lastUpdateDate: '05/08/2026 14:10',
      dropoutRiskLevel: 'Bajo',
      daysWithoutCorrection: 0,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '01/07/2026' },
        { id: 'r2', name: 'Fotocopia Legalizada de Título', status: 'Aprobado', submissionDate: '02/07/2026' },
        { id: 'r3', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '01/07/2026' },
        { id: 'r4', name: 'Fotografías 4x4 Fondo Gris', status: 'Aprobado', submissionDate: '05/07/2026' },
      ],
    },
    {
      id: 'doc-case-006',
      code: 'POST-2026-175',
      fullName: 'Flores Condori, María Elena',
      program: 'Maestría en Administración (MBA Exec.)',
      modality: 'Presencial',
      gestion: '2026-I',
      overallStatus: 'Completo',
      totalRequired: 5,
      completed: 5,
      pending: 0,
      observed: 0,
      expired: 0,
      progressPct: 100,
      lastUpdateDate: '08/08/2026 16:45',
      dropoutRiskLevel: 'Bajo',
      daysWithoutCorrection: 0,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '12/05/2026' },
        { id: 'r2', name: 'Diploma Académico Legalizado', status: 'Aprobado', submissionDate: '12/05/2026' },
        { id: 'r3', name: 'Título en Provisión Nacional', status: 'Aprobado', submissionDate: '15/05/2026' },
        { id: 'r4', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '12/05/2026' },
        { id: 'r5', name: 'Fotografías 4x4 Fondo Gris', status: 'Aprobado', submissionDate: '20/05/2026' },
      ],
    },
    {
      id: 'doc-case-007',
      code: 'POST-2026-210',
      fullName: 'Arias Escalante, Patricia Lucía',
      program: 'Diplomado en Derecho Administrativo',
      modality: 'Semi-presencial',
      gestion: '2026-I',
      overallStatus: 'Vencido',
      totalRequired: 4,
      completed: 2,
      pending: 1,
      observed: 0,
      expired: 1,
      progressPct: 50,
      lastUpdateDate: '10/07/2026 08:30',
      dropoutRiskLevel: 'Crítico',
      daysWithoutCorrection: 31,
      requirements: [
        { id: 'r1', name: 'Fotocopia de Carnet de Identidad (CI)', status: 'Aprobado', submissionDate: '01/06/2026' },
        { id: 'r2', name: 'Fotocopia Legalizada de Título', status: 'Vencido', submissionDate: 'Plazo prorrogado hasta 30/06/2026 - Expirado' },
        { id: 'r3', name: 'Certificado de Nacimiento Original', status: 'Aprobado', submissionDate: '01/06/2026' },
        { id: 'r4', name: 'Fotografías 4x4 Fondo Gris', status: 'Pendiente', submissionDate: 'Sin entregar' },
      ],
    },
  ], []);

  // ---------------------------------------------------------------------------
  // 3. FILTRADO DINÁMICO DE CASOS
  // ---------------------------------------------------------------------------
  const filteredCases = useMemo(() => {
    return mockDocumentCases.filter(c => {
      if (selectedGestion !== 'Todas' && c.gestion !== selectedGestion) {
        return false;
      }
      if (selectedPrograma !== 'Todos' && !c.program.includes(selectedPrograma)) {
        return false;
      }
      if (selectedModalidad !== 'Todas' && c.modality !== selectedModalidad) {
        return false;
      }
      if (selectedEstadoDoc !== 'Todos') {
        if (selectedEstadoDoc === 'Completo' && c.overallStatus !== 'Completo') return false;
        if (selectedEstadoDoc === 'Pendiente' && c.pending === 0) return false;
        if (selectedEstadoDoc === 'Observado' && c.observed === 0) return false;
        if (selectedEstadoDoc === 'Vencido' && c.expired === 0) return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchesName = c.fullName.toLowerCase().includes(q);
        const matchesCode = c.code.toLowerCase().includes(q);
        const matchesProg = c.program.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesProg) return false;
      }
      return true;
    });
  }, [mockDocumentCases, selectedGestion, selectedPrograma, selectedModalidad, selectedEstadoDoc, searchTerm]);

  // ---------------------------------------------------------------------------
  // 4. INDICADORES PRINCIPALES (KPIS EXIGIDOS EN SECCIÓN 4)
  // ---------------------------------------------------------------------------
  const kpiMetrics = useMemo(() => {
    const totalExpedientesTotal = 1420;
    const completosCount = 1142; // 80.4%
    const conPendientesCount = 184; // 13.0%
    const observadosCount = 95; // 6.7%
    const vencidosCount = 18; // Plazo vencido
    const tiempoPromedioRevisionDays = 1.8; // días
    const pctCumplimientoGlobal = ((completosCount / totalExpedientesTotal) * 100).toFixed(1); // 80.4%

    return {
      completosCount,
      conPendientesCount,
      observadosCount,
      vencidosCount,
      tiempoPromedioRevisionDays,
      pctCumplimientoGlobal,
      totalExpedientesTotal,
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 5. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 10)
  // ---------------------------------------------------------------------------
  const attentionCategories = useMemo(() => {
    const vencidosCases = mockDocumentCases.filter(c => c.expired > 0 || c.overallStatus === 'Vencido');
    const multiPendientesCases = mockDocumentCases.filter(c => c.pending >= 2);
    const observadosSinCorreccionCases = mockDocumentCases.filter(c => c.observed > 0 && c.daysWithoutCorrection >= 7);
    const dualRiskCases = mockDocumentCases.filter(c => 
      (c.pending > 0 || c.observed > 0 || c.expired > 0) && 
      (c.dropoutRiskLevel === 'Alto' || c.dropoutRiskLevel === 'Crítico')
    );

    return [
      {
        id: 'vencidos',
        title: 'Expedientes con documentos vencidos',
        count: 18,
        description: 'Postulantes/estudiantes cuyo plazo de regularización condicional ha caducado.',
        badgeColor: 'bg-rose-600 text-white',
        cases: vencidosCases,
      },
      {
        id: 'multi-pendientes',
        title: 'Postulantes con varios requisitos pendientes',
        count: 42,
        description: 'Inscritos con 2 o más requisitos documentales sin entregar en el sistema.',
        badgeColor: 'bg-amber-600 text-white',
        cases: multiPendientesCases,
      },
      {
        id: 'observados-sin-correccion',
        title: 'Documentos observados sin corrección (>7 días)',
        count: 29,
        description: 'Observaciones emitidas por Ventanilla que no han recibido reenvío del estudiante.',
        badgeColor: 'bg-[#1D395D] text-white',
        cases: observadosSinCorreccionCases,
      },
      {
        id: 'dual-risk-documental',
        title: 'Documentación pendiente + Riesgo alto deserción',
        count: 14,
        description: 'Intersección crítica: retraso en expediente coincidente con bajo avance académico/asistencia.',
        badgeColor: 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]',
        cases: dualRiskCases,
      },
    ];
  }, [mockDocumentCases]);

  // ---------------------------------------------------------------------------
  // 6. DATOS DE GRÁFICOS GERENCIALES (SECCIÓN 6, 7, 8, 9)
  // ---------------------------------------------------------------------------
  
  // 6.1 Estado General de Documentos Registrados (Sección 6)
  const documentStatesOverviewData = useMemo(() => [
    { status: 'Aprobado', count: 4250, fill: '#16A34A', porcentaje: '68.2%' },
    { status: 'Pendiente', count: 520, fill: '#DC2626', porcentaje: '8.3%' },
    { status: 'En revisión', count: 310, fill: '#2563EB', porcentaje: '5.0%' },
    { status: 'Observado', count: 295, fill: '#F59E0B', porcentaje: '4.7%' },
    { status: 'Corregido', count: 140, fill: '#0E1B3A', porcentaje: '2.2%' },
    { status: 'Rechazado', count: 95, fill: '#991B1B', porcentaje: '1.5%' },
    { status: 'Vencido', count: 62, fill: '#7C2D12', porcentaje: '1.0%' },
    { status: 'No aplica', count: 558, fill: '#5D6B82', porcentaje: '8.9%' },
  ], []);

  // 6.2 Cumplimiento Documental por Programa (% Expedientes completos) (Sección 8)
  const programCompliancePctData = useMemo(() => [
    { program: 'MBA Exec.', cumplimientoPct: 96, incompletosPct: 4 },
    { program: 'Dip. Finanzas Corp.', cumplimientoPct: 91, incompletosPct: 9 },
    { program: 'Maestría Educación', cumplimientoPct: 87, incompletosPct: 13 },
    { program: 'Dip. Marketing Digital', cumplimientoPct: 84, incompletosPct: 16 },
    { program: 'Esp. Gestión Pública', cumplimientoPct: 78, incompletosPct: 22 },
    { program: 'Dip. Derecho Admin.', cumplimientoPct: 72, incompletosPct: 28 },
  ], []);

  // 6.3 Requisitos Pendientes, Observados y Vencidos por Programa (Sección 7)
  const programRequirementsBreakdown = useMemo(() => {
    const list = [
      { program: 'Dip. Derecho Admin.', pendientes: 42, observados: 18, vencidos: 8, totalCasos: 180, cumplimientoPct: 72.2 },
      { program: 'Esp. Gestión Pública', pendientes: 35, observados: 15, vencidos: 5, totalCasos: 150, cumplimientoPct: 78.0 },
      { program: 'Dip. Marketing Digital', pendientes: 28, observados: 12, vencidos: 3, totalCasos: 160, cumplimientoPct: 84.4 },
      { program: 'Maestría en Educación', pendientes: 21, observados: 8, vencidos: 2, totalCasos: 140, cumplimientoPct: 87.1 },
      { program: 'Dip. Finanzas Corp.', pendientes: 15, observados: 5, vencidos: 1, totalCasos: 130, cumplimientoPct: 91.5 },
      { program: 'MBA Exec.', pendientes: 12, observados: 4, vencidos: 1, totalCasos: 210, cumplimientoPct: 96.2 },
    ];

    if (sortProgramBy === 'incumplimiento') {
      return [...list].sort((a, b) => (a.pendientes + a.observados + a.vencidos) < (b.pendientes + b.observados + b.vencidos) ? 1 : -1);
    } else if (sortProgramBy === 'cumplimiento') {
      return [...list].sort((a, b) => a.cumplimientoPct < b.cumplimientoPct ? 1 : -1);
    } else {
      return [...list].sort((a, b) => a.program.localeCompare(b.program));
    }
  }, [sortProgramBy]);

  // 6.4 Evolución de Documentación Pendiente (Sección 9)
  const pendingEvolutionData = useMemo(() => [
    { mes: 'Ene', periodoActual: 240, periodoAnterior: 280 },
    { mes: 'Feb', periodoActual: 210, periodoAnterior: 260 },
    { mes: 'Mar', periodoActual: 195, periodoAnterior: 245 },
    { mes: 'Abr', periodoActual: 180, periodoAnterior: 230 },
    { mes: 'May', periodoActual: 165, periodoAnterior: 210 },
    { mes: 'Jun', periodoActual: 150, periodoAnterior: 195 },
    { mes: 'Jul', periodoActual: 184, periodoAnterior: 220 },
  ], []);

  // ---------------------------------------------------------------------------
  // 7. MANEJADORES DE ACCIONES Y CONSULTAS
  // ---------------------------------------------------------------------------
  const handleOpenAssistantPrompt = (query: string) => {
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
              Módulo: Documentación
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              SIAO • Inteligencia Gerencial
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Seguimiento Documental
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Análisis del cumplimiento documental de postulantes y estudiantes por programa, gestión y estado.
          </p>
        </div>

        {/* Indicador de Solo Consulta */}
        <div className="bg-[#1D395D] px-3.5 py-2 rounded-xl border border-[#2D4F7D] flex items-center gap-2.5 text-xs shrink-0">
          <Lock className="w-4 h-4 text-[#F0DD00] shrink-0" />
          <div>
            <span className="text-white font-bold block text-[11px]">Modo Solo Consulta Gerencial</span>
            <span className="text-[10px] text-[#D9E1EC]">Sin permisos de edición documental</span>
          </div>
        </div>
      </div>

      {/* Fuente de Información Consolidada */}
      <div className="bg-white border border-[#D9E1EC] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#1D395D] text-white rounded-xl shrink-0">
            <Database className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <div>
            <div className="font-bold text-[#0E1B3A] text-xs">
              Fuente: Sistema de registro y archivos de admisión
            </div>
            <div className="text-[11px] text-[#5D6B82] mt-0.5">
              Información consolidada de solo consulta para la toma de decisiones gerenciales.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC] text-[11px] font-semibold text-[#1D395D]">
          <Calendar className="w-3.5 h-3.5 text-[#5D6B82]" />
          <span>Última actualización: <strong>10/08/2026 14:00 hrs</strong></span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. INDICADORES PRINCIPALES (6 KPIS SOLICITADOS EN SECCIÓN 4)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* KPI 1: Expedientes Completos */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Expedientes Completos</span>
          <div className="text-xl font-black text-[#16A34A]">
            {kpiMetrics.completosCount.toLocaleString()}
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            {kpiMetrics.pctCumplimientoGlobal}% del total
          </span>
        </div>

        {/* KPI 2: Expedientes con Documentación Pendiente */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Expedientes Pendientes</span>
          <div className="text-xl font-black text-[#0E1B3A]">
            {kpiMetrics.conPendientesCount}
          </div>
          <span className="text-[10px] font-semibold text-amber-700 block">
            Con requisitos faltantes
          </span>
        </div>

        {/* KPI 3: Documentos Observados */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Documentos Observados</span>
          <div className="text-xl font-black text-amber-600">
            {kpiMetrics.observadosCount}
          </div>
          <span className="text-[10px] font-semibold text-amber-800 block">
            Requieren corrección
          </span>
        </div>

        {/* KPI 4: Documentos Vencidos */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Documentos Vencidos</span>
          <div className="text-xl font-black text-[#DC2626]">
            {kpiMetrics.vencidosCount}
          </div>
          <span className="text-[10px] font-semibold text-rose-800 block">
            Plazo condicional caducado
          </span>
        </div>

        {/* KPI 5: Tiempo Promedio de Revisión */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Tiempo Prom. Revisión</span>
          <div className="text-xl font-black text-[#1D395D]">
            {kpiMetrics.tiempoPromedioRevisionDays} días
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            En Ventanillas de Admisión
          </span>
        </div>

        {/* KPI 6: % Cumplimiento Documental */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">% Cumplimiento Doc.</span>
          <div className="text-xl font-black text-[#16A34A] flex items-center gap-1">
            {kpiMetrics.pctCumplimientoGlobal}%
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            Promedio institucional
          </span>
        </div>

      </div>

      {/* Prompts Rápidos del Asistente SIAO (Sección 13) */}
      <div className="bg-white p-3 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#1D395D] text-white rounded-lg">
            <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <span className="font-bold text-[#0E1B3A]">Consultar al Asistente SIAO:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Resume el estado documental', query: 'Resume el estado documental general de la institución.' },
            { label: '¿Qué programas tienen más pendientes?', query: '¿Qué programas académicos concentran mayor cantidad de requisitos pendientes?' },
            { label: '¿Cuántos documentos están vencidos?', query: '¿Cuántos documentos y expedientes se encuentran en estado de plazo vencido?' },
            { label: 'Detecta casos críticos', query: 'Detecta los casos documentales más críticos que requieren intervención.' },
            { label: 'Compara con periodo anterior', query: 'Compara los indicadores documentales actuales con el periodo anterior.' },
            { label: '¿Casos con riesgo de deserción?', query: '¿Qué postulantes o estudiantes con documentación pendiente también presentan riesgo alto de deserción?' },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleOpenAssistantPrompt(item.query)}
              className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all shadow-sm active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. FILTROS DE ANÁLISIS DOCUMENTAL (SECCIÓN 5)                            */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Análisis Gerencial
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Filtra indicadores, gráficos y lista de expedientes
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
              <option value="Todas">Todas las Gestiones</option>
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
              <option value="MBA Exec.">MBA Executive</option>
              <option value="Derecho Admin.">Dip. Derecho Admin.</option>
              <option value="Marketing Digital">Dip. Marketing Digital</option>
              <option value="Derecho Const.">Maestría Derecho Const.</option>
              <option value="Gestión Pública">Esp. Gestión Pública</option>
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
              <option value="Semi-presencial">Semi-presencial</option>
              <option value="Virtual">Virtual</option>
            </select>
          </div>

          {/* Estado Documental */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Estado Documental</label>
            <select
              value={selectedEstadoDoc}
              onChange={(e) => setSelectedEstadoDoc(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Estados</option>
              <option value="Completo">Completo (100%)</option>
              <option value="Pendiente">Con Requisitos Pendientes</option>
              <option value="Observado">Con Requisitos Observados</option>
              <option value="Vencido">Con Plazo Vencido</option>
            </select>
          </div>

          {/* Periodo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo de Análisis</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Actual">Periodo Actual</option>
              <option value="vs Trimestre anterior">vs Trimestre anterior</option>
              <option value="vs Año anterior">vs Año anterior</option>
            </select>
          </div>

        </div>

        <div className="bg-[#F5F7FA] p-2.5 rounded-xl border border-[#D9E1EC] text-[11px] text-[#5D6B82] flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <Info className="w-3.5 h-3.5 text-[#1D395D] shrink-0" />
            Estados oficiales del flujo documental: <strong>Aprobado, Pendiente, En revisión, Observado, Corregido, Rechazado, Vencido, No aplica</strong>.
          </span>
          <span className="font-bold text-[#1D395D]">
            Modo Solo Consulta Gerencial
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 10)                              */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que Requieren Atención</h3>
              <p className="text-xs text-[#5D6B82]">Alertas prioritarias de atraso documental y riesgo de regularización</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Consulta de Intervención Gerencial
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {attentionCategories.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedCategoryModal(item)}
              className="p-3.5 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] hover:border-[#1D395D] rounded-2xl transition-all cursor-pointer flex flex-col justify-between space-y-3 group shadow-sm hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2 py-0.5 text-[10px] font-black rounded-full ${item.badgeColor}`}>
                    {item.count} casos
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#5D6B82] group-hover:translate-x-1 transition-transform" />
                </div>
                <h4 className="text-xs font-black text-[#0E1B3A] group-hover:text-[#1D395D] leading-snug">
                  {item.title}
                </h4>
                <p className="text-[10px] text-[#5D6B82] mt-1 line-clamp-2 leading-tight">
                  {item.description}
                </p>
              </div>

              <div className="text-[10px] font-bold text-[#1D395D] pt-2 border-t border-[#D9E1EC] flex items-center justify-between">
                <span>Ver casos (Solo Consulta)</span>
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. GRÁFICOS GERENCIALES (SECCIÓN 6, 8, 9)                                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico 1: Estado General de Documentos Registrados (Sección 6) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Estado General de Documentos Registrados</h3>
            <p className="text-xs text-[#5D6B82]">Distribución según los 8 estados comprensibles del catálogo institucional</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={documentStatesOverviewData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="status" stroke="#5D6B82" fontSize={10} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(val: any, name: string, item: any) => [`${val} docs (${item.payload.porcentaje})`, 'Cantidad']} />
                <Bar dataKey="count" name="Documentos">
                  {documentStatesOverviewData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Cumplimiento Documental por Programa (Sección 8 - Nuevo) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Cumplimiento Documental por Programa</h3>
              <p className="text-xs text-[#5D6B82]">Porcentaje de expedientes completos (100% requisitos entregados) por posgrado</p>
            </div>
            <span className="text-[10px] font-bold text-[#16A34A] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Promedio: 80.4%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={programCompliancePctData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" domain={[0, 100]} stroke="#5D6B82" fontSize={11} unit="%" />
                <YAxis dataKey="program" type="category" stroke="#5D6B82" fontSize={10} width={130} />
                <Tooltip formatter={(val: any) => [`${val}%`, 'Cumplimiento']} />
                <Bar dataKey="cumplimientoPct" name="% Completo" fill="#16A34A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Gráfico 3 & 4: Requisitos por Programa y Evolución de Documentación Pendiente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Requisitos Pendientes y Observados por Programa (Sección 7) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Requisitos Pendientes y Observados por Programa</h3>
              <p className="text-xs text-[#5D6B82]">Resumen detallado de faltantes por oferta académica</p>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5D6B82]">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#1D395D]" />
              <span>Ordenar por:</span>
              <select
                value={sortProgramBy}
                onChange={(e) => setSortProgramBy(e.target.value as any)}
                className="bg-[#F5F7FA] border border-[#D9E1EC] rounded-lg px-2 py-1 font-bold text-[#0E1B3A] focus:outline-none"
              >
                <option value="incumplimiento">Mayor Incumplimiento</option>
                <option value="cumplimiento">Mayor Cumplimiento</option>
                <option value="nombre">Nombre de Programa</option>
              </select>
            </div>
          </div>

          <div className="border border-[#D9E1EC] rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#EEF2F7] font-extrabold text-[#0E1B3A] text-[10px] uppercase border-b border-[#D9E1EC]">
                <tr>
                  <th className="p-2.5">Programa</th>
                  <th className="p-2.5 text-center text-rose-700">Pendientes</th>
                  <th className="p-2.5 text-center text-amber-700">Observados</th>
                  <th className="p-2.5 text-center text-red-800">Vencidos</th>
                  <th className="p-2.5 text-right text-emerald-800">% Cumplimiento</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F7]">
                {programRequirementsBreakdown.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F5F7FA] transition-colors font-medium">
                    <td className="p-2.5 font-bold text-[#0E1B3A]">{row.program}</td>
                    <td className="p-2.5 text-center font-bold text-rose-700">{row.pendientes}</td>
                    <td className="p-2.5 text-center font-bold text-amber-700">{row.observados}</td>
                    <td className="p-2.5 text-center font-bold text-red-800">{row.vencidos}</td>
                    <td className="p-2.5 text-right font-black text-emerald-700">{row.cumplimientoPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Evolución de Documentación Pendiente (Sección 9 - Nuevo) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Evolución de Documentación Pendiente</h3>
              <p className="text-xs text-[#5D6B82]">Cantidad de casos con requisitos faltantes por mes vs periodo anterior</p>
            </div>
            <span className="text-[10px] font-bold text-[#16A34A] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Reducción progresiva
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pendingEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(value: any, name: string) => [`${value} casos`, name === 'periodoActual' ? 'Periodo Actual' : 'Periodo Anterior']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="periodoActual" name="Periodo Actual (2026)" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="periodoAnterior" name="Periodo Anterior (2025)" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 6. LISTADO DE CONSULTA DE EXPEDIENTES (SOLO CONSULTA)                     */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Listado de Consulta de Expedientes por Postulante / Estudiante</h3>
            <p className="text-xs text-[#5D6B82]">Registros oficiales de admisibilidad documental (Modo Solo Lectura Gerencial)</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D6B82]" />
              <input
                type="text"
                placeholder="Buscar por postulante, código o programa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs font-semibold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] w-64"
              />
            </div>
            <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC]">
              {filteredCases.length} expedientes
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Postulante / Estudiante</th>
                <th className="p-3">Programa</th>
                <th className="p-3 text-center">Estado General</th>
                <th className="p-3 text-center">Avance Documental</th>
                <th className="p-3 text-center">Requisitos Faltantes</th>
                <th className="p-3 text-center">Última Actualización</th>
                <th className="p-3 text-center">Riesgo Deserción</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
              {filteredCases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelectedCaseDetail(c)}
                  className="hover:bg-[#F5F7FA] cursor-pointer transition-colors font-medium"
                >
                  {/* Postulante */}
                  <td className="p-3">
                    <div className="font-bold text-[#0E1B3A]">{c.fullName}</div>
                    <div className="text-[10px] font-mono text-[#5D6B82]">{c.code}</div>
                  </td>

                  {/* Programa */}
                  <td className="p-3 text-[#5D6B82]">
                    <div className="font-semibold text-[#0E1B3A] truncate max-w-[170px]">{c.program}</div>
                    <div className="text-[10px] text-[#5D6B82]">{c.modality}</div>
                  </td>

                  {/* Estado General */}
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      c.overallStatus === 'Vencido' ? 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 font-black' :
                      c.overallStatus === 'Observado' ? 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30 font-bold' :
                      c.overallStatus === 'Pendiente' ? 'bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-bold' :
                      'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 font-bold'
                    }`}>
                      {c.overallStatus}
                    </span>
                  </td>

                  {/* Avance Documental */}
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-[#D9E1EC] h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${c.progressPct === 100 ? 'bg-[#16A34A]' : c.progressPct < 50 ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'}`} 
                          style={{ width: `${c.progressPct}%` }}
                        />
                      </div>
                      <span className="font-bold text-[#0E1B3A] text-[11px]">{c.progressPct}%</span>
                    </div>
                  </td>

                  {/* Requisitos Faltantes */}
                  <td className="p-3 text-center">
                    <span className="font-bold text-[#0E1B3A]">
                      {c.completed} de {c.totalRequired} cumplidos
                    </span>
                    {c.pending > 0 && <span className="text-[10px] text-rose-700 block font-semibold">({c.pending} pendiente)</span>}
                    {c.observed > 0 && <span className="text-[10px] text-amber-700 block font-semibold">({c.observed} observado)</span>}
                    {c.expired > 0 && <span className="text-[10px] text-red-800 block font-black">({c.expired} vencido)</span>}
                  </td>

                  {/* Última Actualización */}
                  <td className="p-3 text-center text-[10px] text-[#5D6B82] font-mono">
                    {c.lastUpdateDate}
                  </td>

                  {/* Riesgo Deserción */}
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      c.dropoutRiskLevel === 'Crítico' ? 'bg-[#0E1B3A] text-[#F0DD00] font-black' :
                      c.dropoutRiskLevel === 'Alto' ? 'bg-rose-100 text-rose-800' :
                      c.dropoutRiskLevel === 'Medio' ? 'bg-amber-100 text-amber-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {c.dropoutRiskLevel}
                    </span>
                  </td>

                  {/* Acción Solo Consulta */}
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCaseDetail(c);
                      }}
                      className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] font-bold rounded-lg text-[11px] border border-[#D9E1EC] transition-all flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 7. MODAL DETALLE DEL CASO DOCUMENTAL (SECCIÓN 11 - SOLO CONSULTA)         */}
      {/* ========================================================================= */}
      {selectedCaseDetail && (
        <div className="fixed inset-0 z-50 bg-[#0E1B3A]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header Modal */}
            <div className="bg-[#0E1B3A] text-white p-5 flex items-center justify-between border-b border-[#2D4F7D]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 text-[9px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded uppercase">
                    Consulta Gerencial de Expediente
                  </span>
                  <span className="text-xs text-[#D9E1EC] font-mono">{selectedCaseDetail.code}</span>
                </div>
                <h3 className="text-lg font-black text-white">{selectedCaseDetail.fullName}</h3>
                <p className="text-xs text-[#D9E1EC]">{selectedCaseDetail.program} • {selectedCaseDetail.modality}</p>
              </div>

              <button
                onClick={() => setSelectedCaseDetail(null)}
                className="p-1.5 hover:bg-[#1D395D] rounded-xl text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Modal */}
            <div className="p-5 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              
              {/* Barra de Progreso y Datos Rápidos */}
              <div className="bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Progreso Doc.</span>
                  <span className="text-base font-black text-[#1D395D]">{selectedCaseDetail.progressPct}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Cumplidos</span>
                  <span className="text-base font-black text-[#16A34A]">{selectedCaseDetail.completed} / {selectedCaseDetail.totalRequired}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Pendientes</span>
                  <span className="text-base font-black text-rose-700">{selectedCaseDetail.pending}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Última Act.</span>
                  <span className="text-xs font-bold text-[#0E1B3A] block mt-1">{selectedCaseDetail.lastUpdateDate}</span>
                </div>
              </div>

              {/* Lista de Requisitos Requeridos */}
              <div className="space-y-2">
                <h4 className="font-bold text-[#0E1B3A] uppercase text-[11px] tracking-wider">
                  Desglose de Requisitos Exigidos para la Oferta:
                </h4>

                <div className="border border-[#D9E1EC] rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#EEF2F7] font-bold text-[#0E1B3A]">
                        <th className="p-2.5">Requisito Documental</th>
                        <th className="p-2.5 text-center">Estado</th>
                        <th className="p-2.5 text-center">Fecha Envío</th>
                        <th className="p-2.5 text-right">Vista Previa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2F7]">
                      {selectedCaseDetail.requirements.map((req) => (
                        <tr key={req.id} className="hover:bg-[#F5F7FA]">
                          <td className="p-2.5">
                            <div className="font-bold text-[#0E1B3A]">{req.name}</div>
                            {req.observationNotes && (
                              <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
                                Obs: {req.observationNotes}
                              </div>
                            )}
                          </td>
                          <td className="p-2.5 text-center">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              req.status === 'Aprobado' ? 'bg-emerald-100 text-emerald-800' :
                              req.status === 'Observado' ? 'bg-amber-100 text-amber-800' :
                              req.status === 'Vencido' ? 'bg-rose-100 text-rose-800 font-black' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="p-2.5 text-center text-[#5D6B82] font-mono text-[10px]">
                            {req.submissionDate}
                          </td>
                          <td className="p-2.5 text-right">
                            {req.status !== 'Pendiente' ? (
                              <button
                                onClick={() => setSelectedDocumentPreview({
                                  docName: req.name,
                                  studentName: selectedCaseDetail.fullName,
                                  status: req.status,
                                  date: req.submissionDate,
                                  notes: req.observationNotes
                                })}
                                className="px-2 py-1 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-[10px] rounded-lg transition-all"
                              >
                                Ver expediente
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#5D6B82] font-semibold">No cargado</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Aviso de Solo Consulta en Modal */}
              <div className="bg-[#EEF2F7] p-3 rounded-xl border border-[#D9E1EC] text-[11px] text-[#5D6B82] flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-[#1D395D]" />
                  Gerencia sólo tiene acceso a la lectura y análisis del expediente.
                </span>
                <span className="font-bold text-[#1D395D]">
                  Validación operativa a cargo de Admisiones
                </span>
              </div>

            </div>

            {/* Footer Modal */}
            <div className="p-4 bg-[#F5F7FA] border-t border-[#D9E1EC] flex items-center justify-end">
              <button
                onClick={() => setSelectedCaseDetail(null)}
                className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl text-xs transition-all"
              >
                Cerrar Detalle
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. MODAL CATEGORÍA DE ATENCIÓN (SOLO CONSULTA)                           */}
      {/* ========================================================================= */}
      {selectedCategoryModal && (
        <div className="fixed inset-0 z-50 bg-[#0E1B3A]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="bg-[#0E1B3A] text-white p-5 flex items-center justify-between border-b border-[#2D4F7D]">
              <div>
                <span className="px-2.5 py-0.5 text-[9px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded uppercase">
                  Categoría de Atención Gerencial
                </span>
                <h3 className="text-lg font-black text-white mt-0.5">{selectedCategoryModal.title}</h3>
                <p className="text-xs text-[#D9E1EC]">{selectedCategoryModal.description}</p>
              </div>

              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1.5 hover:bg-[#1D395D] rounded-xl text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs max-h-[70vh] overflow-y-auto">
              <div className="border border-[#D9E1EC] rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#EEF2F7] font-bold text-[#0E1B3A]">
                      <th className="p-2.5">Postulante / Estudiante</th>
                      <th className="p-2.5">Programa</th>
                      <th className="p-2.5 text-center">Estado</th>
                      <th className="p-2.5 text-center">Riesgo Deserción</th>
                      <th className="p-2.5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {selectedCategoryModal.cases.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F5F7FA]">
                        <td className="p-2.5 font-bold text-[#0E1B3A]">{c.fullName}</td>
                        <td className="p-2.5 text-[#5D6B82]">{c.program}</td>
                        <td className="p-2.5 text-center">
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-800 rounded">
                            {c.overallStatus}
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-bold text-amber-800">{c.dropoutRiskLevel}</td>
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => {
                              setSelectedCategoryModal(null);
                              setSelectedCaseDetail(c);
                            }}
                            className="px-2 py-1 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-[10px] rounded-lg transition-all"
                          >
                            Ver caso
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 bg-[#F5F7FA] border-t border-[#D9E1EC] flex items-center justify-end">
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl text-xs transition-all"
              >
                Cerrar Lista
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. MODAL VISTA PREVIA DE EXPEDIENTE (SOLO LECTURA DE ARCHIVO)            */}
      {/* ========================================================================= */}
      {selectedDocumentPreview && (
        <div className="fixed inset-0 z-50 bg-[#0E1B3A]/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="bg-[#0E1B3A] text-white p-4 flex items-center justify-between border-b border-[#2D4F7D]">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#F0DD00]" />
                <div>
                  <h4 className="text-sm font-bold text-white">{selectedDocumentPreview.docName}</h4>
                  <p className="text-[10px] text-[#D9E1EC]">Estudiante: {selectedDocumentPreview.studentName}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDocumentPreview(null)}
                className="p-1 hover:bg-[#1D395D] rounded-lg text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Banner de Aviso Solo Lectura */}
            <div className="bg-[#F0DD00] text-[#0E1B3A] px-4 py-1.5 text-[10px] font-black tracking-wider uppercase text-center">
              Vista Previa de Consulta Gerencial — Documento Digitalizado (Solo Lectura)
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="p-8 bg-[#F5F7FA] rounded-2xl border-2 border-dashed border-[#D9E1EC] flex flex-col items-center justify-center space-y-2">
                <FileText className="w-16 h-16 text-[#1D395D]" />
                <span className="text-xs font-bold text-[#0E1B3A]">{selectedDocumentPreview.docName}.pdf</span>
                <span className="text-[10px] text-[#5D6B82]">Documento Digitalizado Oficial • Fecha de Registro: {selectedDocumentPreview.date}</span>
                {selectedDocumentPreview.notes && (
                  <span className="text-[11px] text-amber-800 font-semibold bg-amber-50 px-3 py-1 rounded-lg border border-amber-200 mt-2">
                    Nota de Ventanilla: {selectedDocumentPreview.notes}
                  </span>
                )}
              </div>
            </div>

            <div className="p-4 bg-[#F5F7FA] border-t border-[#D9E1EC] flex items-center justify-between text-xs">
              <span className="text-[10px] text-[#5D6B82] font-semibold">SIAO Auditoría Gerencial</span>
              <button
                onClick={() => setSelectedDocumentPreview(null)}
                className="px-4 py-1.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl text-xs"
              >
                Cerrar Vista Previa
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
