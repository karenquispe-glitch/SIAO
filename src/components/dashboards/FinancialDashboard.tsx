import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  Database, 
  Filter, 
  RotateCcw, 
  Sparkles, 
  Info, 
  ShieldAlert, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  CheckCircle2, 
  Clock, 
  Eye, 
  X, 
  FileText, 
  Search, 
  ChevronRight, 
  Calendar, 
  Lock, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertCircle,
  Briefcase,
  Layers,
  HelpCircle
} from 'lucide-react';
import { StudentRecord } from '../../types/management';

export interface FinancialDashboardProps {
  students?: StudentRecord[];
  onSelectStudent?: (st: StudentRecord) => void;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export interface FinancialStudentCase {
  id: string;
  code: string;
  fullName: string;
  program: string;
  modality: string;
  campus: string;
  financialStatus: 'Al día' | 'Mora leve' | 'Mora media' | 'Mora crítica';
  overdueInstallments: number;
  pendingDebtAmount: number;
  daysOverdue: number;
  lastPaymentDate: string;
  lastPaymentAmount: number;
  paymentCommitment: string;
  paymentCommitmentDate: string;
  hasCommitment: boolean;
  dropoutRiskLevel: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  dropoutRiskScore: number;
  lastUpdated: string;
}

export const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  students = [],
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
  const [selectedNivelMora, setSelectedNivelMora] = useState<string>('Todos');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<FinancialStudentCase | null>(null);
  const [selectedCategoryModal, setSelectedCategoryModal] = useState<{
    id: string;
    title: string;
    count: number;
    description: string;
    cases: FinancialStudentCase[];
  } | null>(null);

  const handleResetFilters = () => {
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedNivelMora('Todos');
    setSelectedPeriodo('Actual');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedGestion !== '2026-I' || 
    selectedPrograma !== 'Todos' || 
    selectedModalidad !== 'Todas' || 
    selectedNivelMora !== 'Todos' || 
    selectedPeriodo !== 'Actual' || 
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 2. BASE DE DATOS MOCK COHERENTE DE CASOS FINANCIEROS (CON DUAL RIESGO)
  // ---------------------------------------------------------------------------
  const mockFinancialCases: FinancialStudentCase[] = useMemo(() => [
    {
      id: 'fin-001',
      code: 'EST-2026-081',
      fullName: 'Gutiérrez Quispe, Carlos Eduardo',
      program: 'Maestría en Administración (MBA Exec.)',
      modality: 'Presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 4,
      pendingDebtAmount: 3200,
      daysOverdue: 85,
      lastPaymentDate: '15/03/2026',
      lastPaymentAmount: 800,
      paymentCommitment: 'Compromiso incumplido. Solicitó reprogramación.',
      paymentCommitmentDate: '30/06/2026',
      hasCommitment: true,
      dropoutRiskLevel: 'Crítico',
      dropoutRiskScore: 88,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-002',
      code: 'EST-2026-042',
      fullName: 'Torres Morales, Ana Sofía',
      program: 'Diplomado en Derecho Administrativo',
      modality: 'Semi-presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 3,
      pendingDebtAmount: 2400,
      daysOverdue: 72,
      lastPaymentDate: '10/04/2026',
      lastPaymentAmount: 800,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Alto',
      dropoutRiskScore: 78,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-003',
      code: 'EST-2026-105',
      fullName: 'Mamani Calle, Roberto',
      program: 'Diplomado en Marketing Digital',
      modality: 'Virtual',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 3,
      pendingDebtAmount: 2100,
      daysOverdue: 65,
      lastPaymentDate: '20/04/2026',
      lastPaymentAmount: 700,
      paymentCommitment: 'Promesa de cancelación por transferencia bancaria',
      paymentCommitmentDate: '15/08/2026',
      hasCommitment: true,
      dropoutRiskLevel: 'Alto',
      dropoutRiskScore: 74,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-004',
      code: 'EST-2026-118',
      fullName: 'Vargas Zeballos, Mariela',
      program: 'Maestría en Derecho Constitucional',
      modality: 'Presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora media',
      overdueInstallments: 2,
      pendingDebtAmount: 1800,
      daysOverdue: 45,
      lastPaymentDate: '02/05/2026',
      lastPaymentAmount: 900,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Medio',
      dropoutRiskScore: 52,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-005',
      code: 'EST-2026-142',
      fullName: 'Paredes Mendoza, Javier Fernando',
      program: 'Especialización en Gestión Pública',
      modality: 'Virtual',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora media',
      overdueInstallments: 2,
      pendingDebtAmount: 1600,
      daysOverdue: 38,
      lastPaymentDate: '12/05/2026',
      lastPaymentAmount: 800,
      paymentCommitment: 'Compromiso registrado para quincena',
      paymentCommitmentDate: '18/08/2026',
      hasCommitment: true,
      dropoutRiskLevel: 'Alto',
      dropoutRiskScore: 68,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-006',
      code: 'EST-2026-190',
      fullName: 'Rojas Alarcón, Claudia Patricia',
      program: 'Maestría en Administración (MBA Exec.)',
      modality: 'Presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora leve',
      overdueInstallments: 1,
      pendingDebtAmount: 900,
      daysOverdue: 18,
      lastPaymentDate: '10/06/2026',
      lastPaymentAmount: 900,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Bajo',
      dropoutRiskScore: 22,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-007',
      code: 'EST-2026-215',
      fullName: 'Flores Condori, Gonzalo',
      program: 'Diplomado en Derecho Administrativo',
      modality: 'Virtual',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 3,
      pendingDebtAmount: 2700,
      daysOverdue: 68,
      lastPaymentDate: '28/03/2026',
      lastPaymentAmount: 900,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Crítico',
      dropoutRiskScore: 82,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-008',
      code: 'EST-2026-230',
      fullName: 'Suárez Justiniano, Diego Armando',
      program: 'Diplomado en Marketing Digital',
      modality: 'Semi-presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 4,
      pendingDebtAmount: 3600,
      daysOverdue: 92,
      lastPaymentDate: '10/02/2026',
      lastPaymentAmount: 900,
      paymentCommitment: 'Solicitud de plan de pagos especial',
      paymentCommitmentDate: '25/08/2026',
      hasCommitment: true,
      dropoutRiskLevel: 'Alto',
      dropoutRiskScore: 76,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-009',
      code: 'EST-2026-288',
      fullName: 'Chávez Balderrama, Valeria',
      program: 'Maestría en Derecho Constitucional',
      modality: 'Presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Al día',
      overdueInstallments: 0,
      pendingDebtAmount: 0,
      daysOverdue: 0,
      lastPaymentDate: '01/08/2026',
      lastPaymentAmount: 1000,
      paymentCommitment: 'Al día en cuotas',
      paymentCommitmentDate: '-',
      hasCommitment: true,
      dropoutRiskLevel: 'Bajo',
      dropoutRiskScore: 12,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-010',
      code: 'EST-2026-310',
      fullName: 'Mendoza Ruiz, Fernando Jose',
      program: 'Especialización en Gestión Pública',
      modality: 'Virtual',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 3,
      pendingDebtAmount: 2400,
      daysOverdue: 62,
      lastPaymentDate: '15/04/2026',
      lastPaymentAmount: 800,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Alto',
      dropoutRiskScore: 71,
      lastUpdated: '10/08/2026 14:00',
    },
    {
      id: 'fin-011',
      code: 'EST-2026-340',
      fullName: 'Arias Escalante, Patricia Lucía',
      program: 'Maestría en Administración (MBA Exec.)',
      modality: 'Presencial',
      campus: 'Santa Cruz Central',
      financialStatus: 'Mora crítica',
      overdueInstallments: 3,
      pendingDebtAmount: 2700,
      daysOverdue: 61,
      lastPaymentDate: '22/04/2026',
      lastPaymentAmount: 900,
      paymentCommitment: 'Sin compromiso registrado',
      paymentCommitmentDate: '-',
      hasCommitment: false,
      dropoutRiskLevel: 'Crítico',
      dropoutRiskScore: 86,
      lastUpdated: '10/08/2026 14:00',
    }
  ], []);

  // ---------------------------------------------------------------------------
  // 3. FILTRADO DINÁMICO DE CASOS
  // ---------------------------------------------------------------------------
  const filteredCases = useMemo(() => {
    return mockFinancialCases.filter(c => {
      if (selectedPrograma !== 'Todos' && !c.program.includes(selectedPrograma)) {
        return false;
      }
      if (selectedModalidad !== 'Todas' && c.modality !== selectedModalidad) {
        return false;
      }
      if (selectedNivelMora !== 'Todos' && c.financialStatus !== selectedNivelMora) {
        return false;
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
  }, [mockFinancialCases, selectedPrograma, selectedModalidad, selectedNivelMora, searchTerm]);

  // ---------------------------------------------------------------------------
  // 4. INDICADORES GERENCIALES (KPIS SOLICITADOS EN SECCIÓN 3)
  // ---------------------------------------------------------------------------
  const kpiMetrics = useMemo(() => {
    const totalEstudiantesTotal = 1420;
    const conMoraCount = 312;
    const alDiaCount = totalEstudiantesTotal - conMoraCount; // 1108
    const pctAlDia = ((alDiaCount / totalEstudiantesTotal) * 100).toFixed(1); // 78.0%

    const moraCriticaCount = 45; // Estudiantes con mora > 60d o >=3 cuotas
    const totalMontoPendiente = 248500; // Bs
    const montoRecuperadoPeriodo = 124800; // Bs recuperados en el periodo
    const variacionMoraPct = -3.2; // -3.2% vs periodo anterior (reducción de mora)

    return {
      montoTotalPendiente: totalMontoPendiente,
      estudiantesConMora: conMoraCount,
      pctEstudiantesAlDia: pctAlDia,
      estudiantesAlDiaCount: alDiaCount,
      estudiantesMoraCritica: moraCriticaCount,
      montoRecuperadoPeriodo: montoRecuperadoPeriodo,
      variacionMoraPct: variacionMoraPct,
      esVariacionPositiva: variacionMoraPct <= 0, // Disminución de mora es favorable
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 5. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 7 & 8)
  // ---------------------------------------------------------------------------
  const attentionCategories = useMemo(() => {
    const criticalCases = mockFinancialCases.filter(c => c.financialStatus === 'Mora crítica');
    const over3Installments = mockFinancialCases.filter(c => c.overdueInstallments >= 3);
    const noCommitment = mockFinancialCases.filter(c => !c.hasCommitment && c.financialStatus !== 'Al día');
    const prolongedMora = mockFinancialCases.filter(c => c.daysOverdue >= 60);
    const dualRisk = mockFinancialCases.filter(c => 
      (c.financialStatus === 'Mora crítica' || c.overdueInstallments >= 3) && 
      (c.dropoutRiskLevel === 'Alto' || c.dropoutRiskLevel === 'Crítico')
    );

    return [
      {
        id: 'critical-mora',
        title: 'Mora crítica (>60 días / >=3 cuotas)',
        count: 45,
        description: 'Estudiantes con retraso severo que amenazan la sostenibilidad de matrícula.',
        badgeColor: 'bg-rose-600 text-white',
        cases: criticalCases,
      },
      {
        id: 'over-3-installments',
        title: 'Más de 3 cuotas vencidas',
        count: 38,
        description: 'Casos acumulados con deuda superior a 3 mensualidades sin regularizar.',
        badgeColor: 'bg-amber-600 text-white',
        cases: over3Installments,
      },
      {
        id: 'no-payment-commitment',
        title: 'Sin compromiso de pago registrado',
        count: 52,
        description: 'Alumnos en mora que no han firmado o acordado un plan de pagos con Cobranzas.',
        badgeColor: 'bg-[#1D395D] text-white',
        cases: noCommitment,
      },
      {
        id: 'prolonged-mora',
        title: 'Mora prolongada (Antigüedad >60d)',
        count: 29,
        description: 'Deuda vencida con antigüedad mayor a 2 meses sin transacciones registradas.',
        badgeColor: 'bg-purple-600 text-white',
        cases: prolongedMora,
      },
      {
        id: 'dual-risk-critical',
        title: 'Riesgo financiero crítico + Alto riesgo deserción',
        count: 11,
        description: 'Casos prioritarios de intersección: morosidad elevada + riesgo académico/asistencia alto.',
        badgeColor: 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]',
        cases: dualRisk,
      },
    ];
  }, [mockFinancialCases]);

  // ---------------------------------------------------------------------------
  // 6. DATOS DE GRÁFICOS (SECCIÓN 6: MANTENER Y AGREGAR)
  // ---------------------------------------------------------------------------
  // 7.1 Estado General de Cuotas de Pensión
  const installmentsOverviewData = useMemo(() => [
    { category: 'Al día', count: 1108, fill: '#16A34A', porcentaje: '78.0%' },
    { category: 'Mora leve (1 cuota)', count: 182, fill: '#2563EB', porcentaje: '12.8%' },
    { category: 'Mora media (2 cuotas)', count: 85, fill: '#F59E0B', porcentaje: '6.0%' },
    { category: 'Mora crítica (>=3 cuotas)', count: 45, fill: '#DC2626', porcentaje: '3.2%' },
  ], []);

  // 7.2 Evolución Histórica de la Mora (Bs) - Comparativo con Periodo Anterior
  const debtEvolutionData = useMemo(() => [
    { mes: 'Ene', periodoActual: 180000, periodoAnterior: 195000 },
    { mes: 'Feb', periodoActual: 195000, periodoAnterior: 210000 },
    { mes: 'Mar', periodoActual: 210000, periodoAnterior: 225000 },
    { mes: 'Abr', periodoActual: 205000, periodoAnterior: 218000 },
    { mes: 'May', periodoActual: 218000, periodoAnterior: 235000 },
    { mes: 'Jun', periodoActual: 220100, periodoAnterior: 242000 },
    { mes: 'Jul', periodoActual: 248500, periodoAnterior: 256800 },
  ], []);

  // 7.3 Mora por Programa Académico
  const debtByProgramData = useMemo(() => [
    { program: 'MBA Exec.', estudiantes: 78, monto: 62400, porcentaje: 25.1 },
    { program: 'Dip. Derecho Admin.', estudiantes: 65, monto: 58500, porcentaje: 23.5 },
    { program: 'Dip. Mktg. Digital', estudiantes: 52, monto: 46800, porcentaje: 18.8 },
    { program: 'Maestría Der. Const.', estudiantes: 41, monto: 32800, porcentaje: 13.2 },
    { program: 'Esp. Gestión Pública', estudiantes: 38, monto: 30400, porcentaje: 12.2 },
    { program: 'Otros Posgrados', estudiantes: 38, monto: 17600, porcentaje: 7.2 },
  ], []);

  // 7.4 Recuperación de Cartera por Periodo vs Meta
  const portfolioRecoveryData = useMemo(() => [
    { mes: 'Ene', recuperado: 110000, meta: 120000 },
    { mes: 'Feb', recuperado: 115000, meta: 120000 },
    { mes: 'Mar', recuperado: 132000, meta: 125000 },
    { mes: 'Abr', recuperado: 128000, meta: 125000 },
    { mes: 'May', recuperado: 140000, meta: 130000 },
    { mes: 'Jun', recuperado: 124800, meta: 130000 },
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

  const handleOpenStudentDetail = (c: FinancialStudentCase) => {
    setSelectedStudentDetail(c);
  };

  const handleOpenDualRiskCases = () => {
    const dualCategory = attentionCategories.find(cat => cat.id === 'dual-risk-critical');
    if (dualCategory) {
      setSelectedCategoryModal(dualCategory);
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
              Módulo: Riesgo Financiero
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              SIAO • Inteligencia Gerencial
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Análisis de Riesgo Financiero
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Seguimiento Financiero y Morosidad — Consolidado de pensiones pagadas, compromisos de pago, mora por programa y estimación de cartera vencida para análisis gerencial.
          </p>
        </div>

        {/* Indicador de Solo Consulta */}
        <div className="bg-[#1D395D] px-3.5 py-2 rounded-xl border border-[#2D4F7D] flex items-center gap-2.5 text-xs shrink-0">
          <Lock className="w-4 h-4 text-[#F0DD00] shrink-0" />
          <div>
            <span className="text-white font-bold block text-[11px]">Modo Solo Consulta Gerencial</span>
            <span className="text-[10px] text-[#D9E1EC]">Sin permisos de modificación contable</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. FUENTE DE INFORMACIÓN (SIMPLIFICADO SEGÚN SECCIÓN 2)                    */}
      {/* ========================================================================= */}
      <div className="bg-white border border-[#D9E1EC] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#1D395D] text-white rounded-xl shrink-0">
            <Database className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <div>
            <div className="font-bold text-[#0E1B3A] text-xs">
              Fuente: Sistema financiero institucional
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
      {/* 3. INDICADORES PRINCIPALES (6 KPIS REQUERIDOS EN SECCIÓN 3)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* KPI 1: Monto Total Pendiente */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Monto Total Pendiente</span>
          <div className="text-xl font-black text-[#DC2626]">
            Bs {kpiMetrics.montoTotalPendiente.toLocaleString()}
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            Cartera en mora
          </span>
        </div>

        {/* KPI 2: Estudiantes con Mora */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Estudiantes con Mora</span>
          <div className="text-xl font-black text-[#0E1B3A]">
            {kpiMetrics.estudiantesConMora} <span className="text-xs font-semibold text-[#5D6B82]">(22.0%)</span>
          </div>
          <span className="text-[10px] font-semibold text-amber-700 block">
            De 1,420 matriculados
          </span>
        </div>

        {/* KPI 3: Porcentaje al Día */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">% Estudiantes al Día</span>
          <div className="text-xl font-black text-[#16A34A]">
            {kpiMetrics.pctEstudiantesAlDia}%
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            {kpiMetrics.estudiantesAlDiaCount} al día
          </span>
        </div>

        {/* KPI 4: Mora Crítica */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Mora Crítica</span>
          <div className="text-xl font-black text-[#DC2626]">
            {kpiMetrics.estudiantesMoraCritica} <span className="text-xs font-semibold text-[#5D6B82]">alumnos</span>
          </div>
          <span className="text-[10px] font-semibold text-rose-800 block">
            &gt;60 días / &gt;=3 cuotas
          </span>
        </div>

        {/* KPI 5: Monto Recuperado */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Monto Recuperado</span>
          <div className="text-xl font-black text-[#16A34A]">
            Bs {kpiMetrics.montoRecuperadoPeriodo.toLocaleString()}
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            Recaudación del periodo
          </span>
        </div>

        {/* KPI 6: Variación de Mora */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Variación de Mora</span>
          <div className="text-xl font-black text-emerald-600 flex items-center gap-1">
            <ArrowDownRight className="w-4 h-4 text-emerald-600 shrink-0" />
            {kpiMetrics.variacionMoraPct}%
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            vs periodo anterior
          </span>
        </div>

      </div>

      {/* Prompts Rápidos del Asistente SIAO (Sección 11) */}
      <div className="bg-white p-3 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#1D395D] text-white rounded-lg">
            <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <span className="font-bold text-[#0E1B3A]">Consultar al Asistente SIAO:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Resume la situación financiera', query: 'Resume la situación financiera global de la institución.' },
            { label: '¿Qué programas concentran más mora?', query: '¿Qué programas académicos concentran el mayor saldo de mora?' },
            { label: '¿Cuántos en mora crítica?', query: '¿Cuántos estudiantes se encuentran en situación de mora crítica?' },
            { label: 'Compara con periodo anterior', query: 'Compara los indicadores financieros y de mora con el periodo anterior.' },
            { label: '¿Casos con riesgo de deserción?', query: '¿Qué estudiantes en mora crítica también presentan riesgo alto de deserción?' },
            { label: 'Analiza la evolución', query: 'Analiza la evolución de la cartera vencida y recuperación de pagos.' },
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
      {/* 4. ANÁLISIS CRUZADO: RIESGO FINANCIERO + RIESGO DESERCIÓN (SECCIÓN 8)     */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-[#0E1B3A] via-[#1D395D] to-[#0E1B3A] text-white p-5 rounded-2xl border border-[#2D4F7D] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#F0DD00] text-[#0E1B3A] rounded-2xl shrink-0 font-bold shadow-md">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-[9px] font-extrabold uppercase bg-rose-500 text-white rounded">
                Alerta Cruzada de Inteligencia
              </span>
              <span className="text-xs text-[#D9E1EC] font-medium">Intersección de Variables</span>
            </div>
            <h3 className="text-base font-black text-white mt-0.5">
              11 estudiantes presentan simultáneamente riesgo financiero crítico y riesgo alto de deserción.
            </h3>
            <p className="text-xs text-[#D9E1EC] mt-0.5">
              Casos prioritarios donde la mora acumulada impacta directamente en el rendimiento académico y la permanencia.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenDualRiskCases}
          className="px-4 py-2 bg-[#F0DD00] hover:bg-yellow-400 text-[#0E1B3A] text-xs font-black rounded-xl shadow transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
        >
          <Eye className="w-4 h-4 text-[#0E1B3A]" />
          Ver 11 casos de doble riesgo
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 5. FILTROS DE ANÁLISIS DE MOROSIDAD (SECCIÓN 5)                          */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Análisis Gerencial
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Filtra indicadores, gráficos y lista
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
              <option value="2024-II">Gestión 2024-II</option>
              <option value="Todos">Todas las Gestiones</option>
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

          {/* Nivel de Mora (Sección 4) */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Nivel de Mora</label>
            <select
              value={selectedNivelMora}
              onChange={(e) => setSelectedNivelMora(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Niveles</option>
              <option value="Al día">Al día (0 cuotas)</option>
              <option value="Mora leve">Mora leve (1 cuota)</option>
              <option value="Mora media">Mora media (2 cuotas)</option>
              <option value="Mora crítica">Mora crítica (&gt;=3 cuotas)</option>
            </select>
          </div>

          {/* Periodo de Análisis */}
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

        {/* Nota sobre la clasificación fija (Sección 4 & 10) */}
        <div className="bg-[#F5F7FA] p-2.5 rounded-xl border border-[#D9E1EC] text-[11px] text-[#5D6B82] flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-medium">
            <Info className="w-3.5 h-3.5 text-[#1D395D] shrink-0" />
            Clasificación oficial: <strong>Al día</strong> (0d), <strong>Mora leve</strong> (1-30d), <strong>Mora media</strong> (31-60d), <strong>Mora crítica</strong> (&gt;60d / &gt;=3 cuotas).
          </span>
          <span className="font-bold text-[#1D395D]">
            Criterios institucionales protegidos (Solo Consulta)
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 7)                              */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que Requieren Atención</h3>
              <p className="text-xs text-[#5D6B82]">Alertas prioritarias de morosidad y riesgo para toma de decisiones</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Consulta de Intervención Gerencial
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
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
                <span>Ver listado</span>
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 7. GRÁFICOS GERENCIALES (SECCIÓN 6: MANTENER Y AGREGAR)                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico 1: Estado General de Cuotas de Pensión */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Estado General de Cuotas de Pensión</h3>
            <p className="text-xs text-[#5D6B82]">Distribución de compromisos financieros por categoría de mora</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={installmentsOverviewData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="category" stroke="#5D6B82" fontSize={10} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(val: any) => [`${val} estudiantes`, 'Cantidad']} />
                <Bar dataKey="count" name="Estudiantes">
                  {installmentsOverviewData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Evolución Histórica de la Mora (Comparativa con periodo anterior) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Evolución Histórica de la Mora (Bs)</h3>
              <p className="text-xs text-[#5D6B82]">Comportamiento del saldo pendiente acumulado vs periodo anterior</p>
            </div>
            <span className="text-[10px] font-bold text-[#16A34A] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Tendencia a la baja (-3.2%)
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={debtEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(value: any, name: string) => [`Bs ${value.toLocaleString()}`, name === 'periodoActual' ? 'Periodo Actual' : 'Periodo Anterior']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="periodoActual" name="Periodo Actual (2026)" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="periodoAnterior" name="Periodo Anterior (2025)" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Gráficos Secundarios: Mora por Programa y Recuperación de Cartera (Nuevos) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico 3: Concentración de Mora por Programa */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Concentración de Mora por Programa Académico</h3>
            <p className="text-xs text-[#5D6B82]">Distribución de saldo pendiente acumulado (Bs) por posgrado</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={debtByProgramData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="program" type="category" stroke="#5D6B82" fontSize={10} width={130} />
                <Tooltip formatter={(value: any, name: string) => [name === 'Monto Pendiente (Bs)' ? `Bs ${value.toLocaleString()}` : value, name]} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="monto" name="Monto Pendiente (Bs)" fill="#1D395D" radius={[0, 4, 4, 0]} />
                <Bar dataKey="estudiantes" name="Estudiantes Afectados" fill="#2563EB" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 4: Recuperación de Cartera por Periodo (Nuevo Requerido) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Recuperación de Cartera por Periodo vs Meta</h3>
            <p className="text-xs text-[#5D6B82]">Efectividad en cobro de pensiones y pagos registrados por mes</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={portfolioRecoveryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(val: any) => [`Bs ${val.toLocaleString()}`, 'Monto']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="recuperado" name="Monto Recuperado (Bs)" fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="meta" name="Meta Recaudación (Bs)" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 8. LISTA DE DETALLE DE CASOS EVALUADOS (SOLO CONSULTA)                    */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Listado de Consulta de Estado Financiero por Estudiante</h3>
            <p className="text-xs text-[#5D6B82]">Registros oficiales provenientes del sistema financiero (Solo Lectura)</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D6B82]" />
              <input
                type="text"
                placeholder="Buscar por estudiante, código o programa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs font-semibold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] w-64"
              />
            </div>
            <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC]">
              {filteredCases.length} registros
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Estudiante</th>
                <th className="p-3">Programa</th>
                <th className="p-3 text-center">Estado Financiero</th>
                <th className="p-3 text-center">Cuotas Vencidas</th>
                <th className="p-3 text-right">Saldo Pendiente</th>
                <th className="p-3 text-center">Antigüedad</th>
                <th className="p-3 text-center">Último Pago</th>
                <th className="p-3">Compromiso de Pago</th>
                <th className="p-3 text-center">Riesgo Deserción</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
              {filteredCases.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => handleOpenStudentDetail(c)}
                  className="hover:bg-[#F5F7FA] cursor-pointer transition-colors font-medium"
                >
                  {/* Estudiante */}
                  <td className="p-3">
                    <div className="font-bold text-[#0E1B3A]">{c.fullName}</div>
                    <div className="text-[10px] font-mono text-[#5D6B82]">{c.code}</div>
                  </td>

                  {/* Programa */}
                  <td className="p-3 text-[#5D6B82]">
                    <div className="font-semibold text-[#0E1B3A] truncate max-w-[170px]">{c.program}</div>
                    <div className="text-[10px] text-[#5D6B82]">{c.modality}</div>
                  </td>

                  {/* Estado Financiero (Sección 4) */}
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      c.financialStatus === 'Mora crítica' ? 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 font-black' :
                      c.financialStatus === 'Mora media' ? 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30 font-bold' :
                      c.financialStatus === 'Mora leve' ? 'bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-bold' :
                      'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 font-bold'
                    }`}>
                      {c.financialStatus}
                    </span>
                  </td>

                  {/* Cuotas Vencidas */}
                  <td className="p-3 text-center font-bold text-[#0E1B3A]">
                    {c.overdueInstallments > 0 ? (
                      <span className="text-rose-700 font-extrabold">{c.overdueInstallments} cuota(s)</span>
                    ) : (
                      <span className="text-emerald-700">0</span>
                    )}
                  </td>

                  {/* Saldo Pendiente */}
                  <td className="p-3 text-right font-black text-[#0E1B3A]">
                    {c.pendingDebtAmount > 0 ? `Bs ${c.pendingDebtAmount.toLocaleString()}` : 'Bs 0'}
                  </td>

                  {/* Antigüedad de Deuda */}
                  <td className="p-3 text-center text-[#5D6B82]">
                    {c.daysOverdue > 0 ? `${c.daysOverdue} días` : 'Al día'}
                  </td>

                  {/* Último Pago */}
                  <td className="p-3 text-center text-[10px] text-[#5D6B82]">
                    <div>{c.lastPaymentDate}</div>
                    <div className="font-bold text-[#0E1B3A]">Bs {c.lastPaymentAmount}</div>
                  </td>

                  {/* Compromiso de Pago */}
                  <td className="p-3 text-[11px] text-[#5D6B82]">
                    <div className="truncate max-w-[150px]" title={c.paymentCommitment}>
                      {c.hasCommitment ? (
                        <span className="text-[#1D395D] font-bold">{c.paymentCommitment}</span>
                      ) : (
                        <span className="text-rose-600 font-semibold">Sin compromiso</span>
                      )}
                    </div>
                  </td>

                  {/* Riesgo de Deserción (Análisis Cruzado) */}
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      c.dropoutRiskLevel === 'Crítico' || c.dropoutRiskLevel === 'Alto'
                        ? 'bg-rose-100 text-rose-900 border border-rose-300 font-black'
                        : 'bg-slate-100 text-slate-800'
                    }`}>
                      {c.dropoutRiskLevel} ({c.dropoutRiskScore} pts)
                    </span>
                  </td>

                  {/* Acción */}
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenStudentDetail(c);
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] rounded-lg border border-[#D9E1EC] transition-all inline-flex items-center gap-1 active:scale-95"
                    >
                      <Eye className="w-3 h-3" />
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
      {/* MODAL DETALLE DEL ESTUDIANTE (SECCIÓN 9)                                  */}
      {/* ========================================================================= */}
      {selectedStudentDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-fade-in">
            
            {/* Header del Modal */}
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div>
                <span className="px-2.5 py-0.5 text-[10px] font-black bg-[#1D395D] text-white rounded-md uppercase">
                  Ficha de Consulta Financiera
                </span>
                <h3 className="text-lg font-black text-[#0E1B3A] mt-1">
                  {selectedStudentDetail.fullName}
                </h3>
                <p className="text-xs text-[#5D6B82]">
                  {selectedStudentDetail.code} • {selectedStudentDetail.program} ({selectedStudentDetail.campus})
                </p>
              </div>

              <button
                onClick={() => setSelectedStudentDetail(null)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] hover:text-[#0E1B3A] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Campos Detallados Requeridos (Sección 9) */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC]">
              
              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Estado Financiero</span>
                <span className={`inline-block mt-0.5 px-2.5 py-0.5 text-[11px] font-black rounded-full ${
                  selectedStudentDetail.financialStatus === 'Mora crítica' ? 'bg-rose-600 text-white' :
                  selectedStudentDetail.financialStatus === 'Mora media' ? 'bg-amber-500 text-white' :
                  selectedStudentDetail.financialStatus === 'Mora leve' ? 'bg-blue-600 text-white' :
                  'bg-emerald-600 text-white'
                }`}>
                  {selectedStudentDetail.financialStatus}
                </span>
              </div>

              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Cuotas Vencidas</span>
                <span className="text-sm font-black text-[#0E1B3A] mt-0.5 block">
                  {selectedStudentDetail.overdueInstallments} cuota(s)
                </span>
              </div>

              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Saldo Pendiente</span>
                <span className="text-sm font-black text-[#DC2626] mt-0.5 block">
                  Bs {selectedStudentDetail.pendingDebtAmount.toLocaleString()}
                </span>
              </div>

              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Antigüedad de la Deuda</span>
                <span className="text-sm font-bold text-[#0E1B3A] mt-0.5 block">
                  {selectedStudentDetail.daysOverdue} días
                </span>
              </div>

              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Último Pago Registrado</span>
                <span className="text-xs font-bold text-[#0E1B3A] mt-0.5 block">
                  {selectedStudentDetail.lastPaymentDate} (Bs {selectedStudentDetail.lastPaymentAmount})
                </span>
              </div>

              <div>
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Riesgo de Deserción</span>
                <span className="text-xs font-black text-purple-900 bg-purple-100 px-2 py-0.5 rounded inline-block mt-0.5">
                  {selectedStudentDetail.dropoutRiskLevel} ({selectedStudentDetail.dropoutRiskScore} pts)
                </span>
              </div>

              <div className="col-span-2 border-t border-[#D9E1EC] pt-2">
                <span className="text-[#5D6B82] block text-[10px] uppercase font-bold">Compromiso de Pago Registrado</span>
                <p className="text-xs font-medium text-[#0E1B3A] mt-0.5 bg-white p-2 rounded border border-[#D9E1EC]">
                  {selectedStudentDetail.paymentCommitment} 
                  {selectedStudentDetail.paymentCommitmentDate !== '-' && ` (Fecha pactada: ${selectedStudentDetail.paymentCommitmentDate})`}
                </p>
              </div>

              <div className="col-span-2 text-[10px] text-[#5D6B82] pt-1">
                Última sincronización con sistema financiero: {selectedStudentDetail.lastUpdated}
              </div>

            </div>

            {/* Botón Ver Expediente y Disclaimer Solo Consulta */}
            <div className="flex items-center justify-between pt-2 border-t border-[#EEF2F7]">
              <div className="flex items-center gap-1.5 text-[11px] text-[#5D6B82]">
                <Lock className="w-3.5 h-3.5 text-[#1D395D]" />
                <span>Datos protegidos de modificación contable</span>
              </div>

              <button
                onClick={() => {
                  if (onSelectStudent) {
                    const matched = students.find(s => s.code === selectedStudentDetail.code);
                    if (matched) {
                      onSelectStudent(matched);
                    }
                  }
                  if (onNavigateView) {
                    onNavigateView('student-360');
                  }
                  setSelectedStudentDetail(null);
                }}
                className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5 active:scale-95"
              >
                <FileText className="w-4 h-4 text-[#F0DD00]" />
                Ver expediente completó
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL LISTA DE CATEGORÍA DE ATENCIÓN                                     */}
      {/* ========================================================================= */}
      {selectedCategoryModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-fade-in">
            
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-md uppercase">
                  Detalle de Atención Gerencial
                </span>
                <h3 className="text-lg font-black text-[#0E1B3A] mt-1">
                  {selectedCategoryModal.title}
                </h3>
                <p className="text-xs text-[#5D6B82]">
                  {selectedCategoryModal.description}
                </p>
              </div>

              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] hover:text-[#0E1B3A] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {selectedCategoryModal.cases.length > 0 ? (
                selectedCategoryModal.cases.map(c => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedStudentDetail(c);
                      setSelectedCategoryModal(null);
                    }}
                    className="p-3 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl cursor-pointer transition-all flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-xs text-[#0E1B3A]">{c.fullName}</div>
                      <div className="text-[10px] text-[#5D6B82]">
                        {c.code} • {c.program}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className="text-right">
                        <div className="font-black text-rose-700">Bs {c.pendingDebtAmount.toLocaleString()}</div>
                        <div className="text-[10px] text-[#5D6B82]">{c.overdueInstallments} cuota(s) mora</div>
                      </div>

                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        c.financialStatus === 'Mora crítica' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                      }`}>
                        {c.financialStatus}
                      </span>

                      <Eye className="w-4 h-4 text-[#1D395D]" />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#5D6B82] text-center py-4">No hay casos en esta categoría para los filtros actuales.</p>
              )}
            </div>

            <div className="pt-2 border-t border-[#EEF2F7] flex justify-end">
              <button
                onClick={() => setSelectedCategoryModal(null)}
                className="px-4 py-1.5 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#0E1B3A] text-xs font-bold rounded-xl"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
