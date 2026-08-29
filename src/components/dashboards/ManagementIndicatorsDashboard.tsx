import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, 
  Filter, 
  RotateCcw, 
  ArrowRight, 
  Users, 
  UserPlus, 
  DollarSign, 
  GraduationCap, 
  AlertTriangle, 
  FileText, 
  Layers, 
  Sparkles, 
  ChevronRight, 
  X, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight, 
  Minus,
  BarChart3,
  PieChart as PieChartIcon,
  GitCompare,
  Eye,
  Calendar,
  BookOpen,
  ShieldAlert,
  Search
} from 'lucide-react';

interface ManagementIndicatorsDashboardProps {
  onNavigateView: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

type AreaType = 'general' | 'admisiones' | 'academico' | 'financiero' | 'riesgo';

interface ProgramBreakdownData {
  id: string;
  programa: string;
  estudiantesActivos: number;
  estudiantesAnterior: number;
  nuevasAdmisiones: number;
  nuevasAdmAnterior: number;
  tasaConversion: number;
  tasaConvAnterior: number;
  riesgoAlto: number;
  riesgoAltoAnterior: number;
  casosMora: number;
  casosMoraAnterior: number;
  variacion: string;
  modalidades: { presencial: number; semipresencial: number; virtual: number };
}

export const ManagementIndicatorsDashboard: React.FC<ManagementIndicatorsDashboardProps> = ({
  onNavigateView,
  onOpenAIAssistantWithQuery,
}) => {
  // -------------------------------------------------------------
  // 1. FILTROS Y ESTADOS
  // -------------------------------------------------------------
  const [selectedArea, setSelectedArea] = useState<AreaType>('general');
  const [selectedGestion, setSelectedGestion] = useState<string>('2026-I');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('Todas');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');
  const [comparePrevPeriod, setComparePrevPeriod] = useState<boolean>(true);

  // Estados de comparación personalizada
  const [compDimension, setCompDimension] = useState<'gestion' | 'programa' | 'modalidad'>('gestion');
  const [compItemA, setCompItemA] = useState<string>('2026-I');
  const [compItemB, setCompItemB] = useState<string>('2025-II');

  // Modal para ver desglose de programa
  const [selectedProgramDetail, setSelectedProgramDetail] = useState<ProgramBreakdownData | null>(null);

  const handleResetFilters = () => {
    setSelectedArea('general');
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedPeriodo('Actual');
    setComparePrevPeriod(true);
  };

  const isFiltered = 
    selectedArea !== 'general' || 
    selectedGestion !== '2026-I' || 
    selectedPrograma !== 'Todos' || 
    selectedModalidad !== 'Todas' || 
    selectedPeriodo !== 'Actual' || 
    !comparePrevPeriod;

  // -------------------------------------------------------------
  // 2. RECÁLCULO DINÁMICO DE DATOS
  // -------------------------------------------------------------
  const metricsFactor = useMemo(() => {
    let mult = 1.0;
    if (selectedGestion === '2025-II') mult *= 0.91;
    if (selectedGestion === '2025-I') mult *= 0.84;
    if (selectedGestion === '2024-II') mult *= 0.76;

    if (selectedModalidad === 'Presencial') mult *= 0.48;
    if (selectedModalidad === 'Semipresencial') mult *= 0.28;
    if (selectedModalidad === 'Virtual') mult *= 0.24;

    if (selectedPeriodo === 'Trimestre anterior') mult *= 0.95;
    if (selectedPeriodo === 'Año anterior') mult *= 0.82;

    let progMult = 1.0;
    if (selectedPrograma !== 'Todos') {
      if (selectedPrograma.includes('MBA')) progMult = 0.28;
      else if (selectedPrograma.includes('Derecho Admin')) progMult = 0.22;
      else if (selectedPrograma.includes('Marketing')) progMult = 0.19;
      else if (selectedPrograma.includes('Derecho Const')) progMult = 0.17;
      else progMult = 0.14;
    }

    return mult * progMult;
  }, [selectedGestion, selectedPrograma, selectedModalidad, selectedPeriodo]);

  // Indicadores calculados por área
  const areaIndicators = useMemo(() => {
    const f = metricsFactor;

    if (selectedArea === 'admisiones') {
      return [
        {
          id: 'ind-prospectos',
          title: 'Prospectos captados',
          value: Math.round(820 * f).toLocaleString(),
          prevValue: Math.round(710 * f).toLocaleString(),
          diff: `+${Math.round(110 * f)}`,
          variation: '+15.5%',
          variationType: 'positive' as const,
          description: 'Interesados registrados en CRM y pauta digital',
          icon: Users,
        },
        {
          id: 'ind-postulantes',
          title: 'Postulantes evaluados',
          value: Math.round(510 * f).toLocaleString(),
          prevValue: Math.round(440 * f).toLocaleString(),
          diff: `+${Math.round(70 * f)}`,
          variation: '+15.9%',
          variationType: 'positive' as const,
          description: 'Expedientes ingresados a revisión de requisitos',
          icon: FileText,
        },
        {
          id: 'ind-admitidos',
          title: 'Admitidos finales',
          value: Math.round(370 * f).toLocaleString(),
          prevValue: Math.round(310 * f).toLocaleString(),
          diff: `+${Math.round(60 * f)}`,
          variation: '+19.3%',
          variationType: 'positive' as const,
          description: 'Postulantes aprobados con dictamen favorable',
          icon: GraduationCap,
        },
        {
          id: 'ind-matriculados',
          title: 'Matriculados confirmados',
          value: Math.round(285 * f).toLocaleString(),
          prevValue: Math.round(230 * f).toLocaleString(),
          diff: `+${Math.round(55 * f)}`,
          variation: '+23.9%',
          variationType: 'positive' as const,
          description: 'Pago de matrícula y carga horaria asignada',
          icon: UserPlus,
        },
        {
          id: 'ind-conv-etapa',
          title: 'Conversión por etapa',
          value: '34.8%',
          prevValue: '32.4%',
          diff: '+2.4%',
          variation: '+7.4%',
          variationType: 'positive' as const,
          description: 'Ratio Prospecto → Matriculado efectivo',
          icon: TrendingUp,
        },
        {
          id: 'ind-conv-programa',
          title: 'Conversión por programa',
          value: '38.2%',
          prevValue: '35.1%',
          diff: '+3.1%',
          variation: '+8.8%',
          variationType: 'positive' as const,
          description: 'Promedio ponderado de eficiencias por posgrado',
          icon: BarChart3,
        },
      ];
    }

    if (selectedArea === 'academico') {
      return [
        {
          id: 'ind-promedio-gen',
          title: 'Promedio general notas',
          value: '15.4 / 20',
          prevValue: '15.1 / 20',
          diff: '+0.3 pts',
          variation: '+2.0%',
          variationType: 'positive' as const,
          description: 'Calificación promedio global en módulos activos',
          icon: GraduationCap,
        },
        {
          id: 'ind-bajo-rendimiento',
          title: 'Estudiantes bajo rendimiento',
          value: Math.round(124 * f).toString(),
          prevValue: Math.round(140 * f).toString(),
          diff: `-${Math.round(16 * f)}`,
          variation: '-11.4%',
          variationType: 'positive' as const, // reduction is good
          description: 'Calificación acumulada inferior a 11/20',
          icon: AlertTriangle,
        },
        {
          id: 'ind-tutorias-activas',
          title: 'Tutorías activas',
          value: Math.round(86 * f).toString(),
          prevValue: Math.round(62 * f).toString(),
          diff: `+${Math.round(24 * f)}`,
          variation: '+38.7%',
          variationType: 'positive' as const,
          description: 'Acompañamientos psicopedagógicos en curso',
          icon: BookOpen,
        },
        {
          id: 'ind-casos-pendientes',
          title: 'Casos académicos pendientes',
          value: Math.round(17 * f).toString(),
          prevValue: Math.round(21 * f).toString(),
          diff: `-${Math.round(4 * f)}`,
          variation: '-19.0%',
          variationType: 'positive' as const,
          description: 'Trámites de convalidaciones y homologaciones',
          icon: Layers,
        },
        {
          id: 'ind-evolucion-rend',
          title: 'Evolución del rendimiento',
          value: '+4.2%',
          prevValue: '+1.8%',
          diff: '+2.4%',
          variation: '+133%',
          variationType: 'positive' as const,
          description: 'Crecimiento de la tasa de desempeño satisfactorio',
          icon: TrendingUp,
        },
        {
          id: 'ind-tasa-aprobacion',
          title: 'Tasa de aprobación global',
          value: '91.8%',
          prevValue: '89.5%',
          diff: '+2.3%',
          variation: '+2.6%',
          variationType: 'positive' as const,
          description: 'Estudiantes aprobados en el primer intento',
          icon: CheckCircle2,
        },
      ];
    }

    if (selectedArea === 'financiero') {
      return [
        {
          id: 'ind-al-dia',
          title: 'Estudiantes al día',
          value: Math.round(3890 * f).toLocaleString(),
          prevValue: Math.round(3720 * f).toLocaleString(),
          diff: `+${Math.round(170 * f)}`,
          variation: '+4.6%',
          variationType: 'positive' as const,
          description: 'Pagos al corriente sin mora registrada',
          icon: CheckCircle2,
        },
        {
          id: 'ind-mora-leve',
          title: 'Mora leve (1-60 días)',
          value: Math.round(428 * f).toString(),
          prevValue: Math.round(480 * f).toString(),
          diff: `-${Math.round(52 * f)}`,
          variation: '-10.8%',
          variationType: 'positive' as const,
          description: 'Atraso de 1 a 2 cuotas mensuales',
          icon: DollarSign,
        },
        {
          id: 'ind-mora-critica',
          title: 'Mora crítica (>60 días)',
          value: Math.round(24 * f).toString(),
          prevValue: Math.round(31 * f).toString(),
          diff: `-${Math.round(7 * f)}`,
          variation: '-22.5%',
          variationType: 'positive' as const,
          description: 'Cuotas con más de 60 días de saldo pendiente',
          icon: AlertTriangle,
        },
        {
          id: 'ind-recuperacion',
          title: 'Porcentaje de recuperación',
          value: '88.4%',
          prevValue: '82.1%',
          diff: '+6.3%',
          variation: '+7.7%',
          variationType: 'positive' as const,
          description: 'Efectividad de cobranza sobre cartera atrasada',
          icon: TrendingUp,
        },
        {
          id: 'ind-tendencia-mora',
          title: 'Tendencia de mora global',
          value: '5.4%',
          prevValue: '6.8%',
          diff: '-1.4%',
          variation: '-20.5%',
          variationType: 'positive' as const,
          description: 'Porcentaje de mora sobre cartera total',
          icon: BarChart3,
        },
        {
          id: 'ind-recaudacion-proj',
          title: 'Ejecución presupuestaria',
          value: '94.2%',
          prevValue: '91.0%',
          diff: '+3.2%',
          variation: '+3.5%',
          variationType: 'positive' as const,
          description: 'Cumplimiento de metas de cobranza de colegiatura',
          icon: DollarSign,
        },
      ];
    }

    if (selectedArea === 'riesgo') {
      return [
        {
          id: 'ind-riesgo-bajo',
          title: 'Estudiantes en riesgo bajo',
          value: Math.round(4200 * f).toLocaleString(),
          prevValue: Math.round(4010 * f).toLocaleString(),
          diff: `+${Math.round(190 * f)}`,
          variation: '+4.7%',
          variationType: 'positive' as const,
          description: 'Continuidad regular y sin alertas activas',
          icon: CheckCircle2,
        },
        {
          id: 'ind-riesgo-medio',
          title: 'Estudiantes en riesgo medio',
          value: Math.round(142 * f).toString(),
          prevValue: Math.round(168 * f).toString(),
          diff: `-${Math.round(26 * f)}`,
          variation: '-15.5%',
          variationType: 'positive' as const,
          description: 'Alertas tempranas académicas o inactividad breve',
          icon: ShieldAlert,
        },
        {
          id: 'ind-riesgo-alto',
          title: 'Estudiantes en riesgo alto',
          value: Math.round(38 * f).toString(),
          prevValue: Math.round(44 * f).toString(),
          diff: `-${Math.round(6 * f)}`,
          variation: '-13.6%',
          variationType: 'positive' as const,
          description: 'Riesgo crítico de deserción o abandono',
          icon: AlertTriangle,
        },
        {
          id: 'ind-variacion-riesgo',
          title: 'Variación respecto a gestión previa',
          value: '-13.6%',
          prevValue: '-8.2%',
          diff: '-5.4%',
          variation: '-65.8%',
          variationType: 'positive' as const,
          description: 'Reducción neta de población con riesgo crítico',
          icon: TrendingUp,
        },
        {
          id: 'ind-concentracion-prog',
          title: 'Concentración en programa líder',
          value: '36.8%',
          prevValue: '40.9%',
          diff: '-4.1%',
          variation: '-10.0%',
          variationType: 'positive' as const,
          description: 'Porcentaje de riesgo crítico concentrado en MBA',
          icon: PieChartIcon,
        },
        {
          id: 'ind-intervenciones',
          title: 'Intervenciones efectivas',
          value: '78.9%',
          prevValue: '71.4%',
          diff: '+7.5%',
          variation: '+10.5%',
          variationType: 'positive' as const,
          description: 'Estudiantes rescatados de riesgo alto a medio/bajo',
          icon: CheckCircle2,
        },
      ];
    }

    // Default: GENERAL
    return [
      {
        id: 'ind-gen-activos',
        title: 'Estudiantes activos',
        value: Math.round(4380 * f).toLocaleString(),
        prevValue: Math.round(4220 * f).toLocaleString(),
        diff: `+${Math.round(160 * f)}`,
        variation: '+3.8%',
        variationType: 'positive' as const,
        description: 'Total matriculados con materias registradas',
        icon: Users,
      },
      {
        id: 'ind-gen-admisiones',
        title: 'Nuevas admisiones',
        value: Math.round(285 * f).toString(),
        prevValue: Math.round(253 * f).toString(),
        diff: `+${Math.round(32 * f)}`,
        variation: '+12.5%',
        variationType: 'positive' as const,
        description: 'Postulantes que completaron matriculación',
        icon: UserPlus,
      },
      {
        id: 'ind-gen-conversion',
        title: 'Tasa de conversión',
        value: '34.8%',
        prevValue: '32.7%',
        diff: '+2.1%',
        variation: '+6.4%',
        variationType: 'positive' as const,
        description: 'Prospectos convertidos en matriculados',
        icon: TrendingUp,
      },
      {
        id: 'ind-gen-riesgo',
        title: 'Riesgo alto de deserción',
        value: Math.round(38 * f).toString(),
        prevValue: Math.round(44 * f).toString(),
        diff: `-${Math.round(6 * f)}`,
        variation: '-13.6%',
        variationType: 'positive' as const,
        description: 'Estudiantes con probabilidad crítica de abandono',
        icon: AlertTriangle,
      },
      {
        id: 'ind-gen-mora',
        title: 'Mora financiera (>60 días)',
        value: Math.round(24 * f).toString(),
        prevValue: Math.round(31 * f).toString(),
        diff: `-${Math.round(7 * f)}`,
        variation: '-22.5%',
        variationType: 'positive' as const,
        description: 'Estudiantes en morosidad prolongada',
        icon: DollarSign,
      },
      {
        id: 'ind-gen-casos',
        title: 'Casos académicos pendientes',
        value: Math.round(17 * f).toString(),
        prevValue: Math.round(21 * f).toString(),
        diff: `-${Math.round(4 * f)}`,
        variation: '-19.0%',
        variationType: 'positive' as const,
        description: 'Convalidaciones y homologaciones en proceso',
        icon: GraduationCap,
      },
    ];
  }, [selectedArea, metricsFactor]);

  // Chart 1: Evolución mensual
  const monthlyEvolutionData = useMemo(() => {
    const f = metricsFactor;
    return [
      { mes: 'Ene', actual: Math.round(310 * f), anterior: Math.round(280 * f), meta: Math.round(300 * f) },
      { mes: 'Feb', actual: Math.round(420 * f), anterior: Math.round(380 * f), meta: Math.round(400 * f) },
      { mes: 'Mar', actual: Math.round(590 * f), anterior: Math.round(510 * f), meta: Math.round(550 * f) },
      { mes: 'Abr', actual: Math.round(520 * f), anterior: Math.round(460 * f), meta: Math.round(500 * f) },
      { mes: 'May', actual: Math.round(610 * f), anterior: Math.round(530 * f), meta: Math.round(580 * f) },
      { mes: 'Jun', actual: Math.round(740 * f), anterior: Math.round(650 * f), meta: Math.round(700 * f) },
      { mes: 'Jul', actual: Math.round(820 * f), anterior: Math.round(710 * f), meta: Math.round(780 * f) },
    ];
  }, [metricsFactor]);

  // Chart 2: Comparación entre periodos
  const periodComparisonData = useMemo(() => {
    const f = metricsFactor;
    return [
      { metrica: 'Matrícula', periodoActual: Math.round(4380 * f), periodoAnterior: Math.round(4220 * f) },
      { metrica: 'Admisiones', periodoActual: Math.round(285 * f), periodoAnterior: Math.round(253 * f) },
      { metrica: 'Bajo Rend.', periodoActual: Math.round(124 * f), periodoAnterior: Math.round(140 * f) },
      { metrica: 'Mora (>60d)', periodoActual: Math.round(24 * f), periodoAnterior: Math.round(31 * f) },
      { metrica: 'Riesgo Alto', periodoActual: Math.round(38 * f), periodoAnterior: Math.round(44 * f) },
    ];
  }, [metricsFactor]);

  // Chart 3: Conversión de admisiones
  const conversionFunnelData = useMemo(() => {
    const f = metricsFactor;
    return [
      { etapa: 'Prospectos', cantidad: Math.round(820 * f), tasa: '100%' },
      { etapa: 'Postulantes', cantidad: Math.round(510 * f), tasa: '62.2%' },
      { etapa: 'Admitidos', cantidad: Math.round(370 * f), tasa: '45.1%' },
      { etapa: 'Matriculados', cantidad: Math.round(285 * f), tasa: '34.8%' },
    ];
  }, [metricsFactor]);

  // Chart 4: Estudiantes por programa
  const programDistributionData = useMemo(() => {
    const f = metricsFactor;
    return [
      { programa: 'MBA', activos: Math.round(1250 * f), anterior: Math.round(1200 * f), color: '#1D395D' },
      { programa: 'Der. Admin.', activos: Math.round(920 * f), anterior: Math.round(880 * f), color: '#2563EB' },
      { programa: 'Mktg Digital', activos: Math.round(810 * f), anterior: Math.round(780 * f), color: '#0284C7' },
      { programa: 'Der. Const.', activos: Math.round(740 * f), anterior: Math.round(710 * f), color: '#0D9488' },
      { programa: 'Gestión Púb.', activos: Math.round(660 * f), anterior: Math.round(650 * f), color: '#4F46E5' },
    ];
  }, [metricsFactor]);

  // Chart 5: Riesgo por programa
  const programRiskData = useMemo(() => {
    const f = metricsFactor;
    return [
      { programa: 'MBA', riesgoAlto: Math.round(14 * f), riesgoMedio: Math.round(52 * f) },
      { programa: 'Der. Admin.', riesgoAlto: Math.round(10 * f), riesgoMedio: Math.round(38 * f) },
      { programa: 'Mktg Digital', riesgoAlto: Math.round(8 * f), riesgoMedio: Math.round(26 * f) },
      { programa: 'Der. Const.', riesgoAlto: Math.round(4 * f), riesgoMedio: Math.round(16 * f) },
      { programa: 'Gestión Púb.', riesgoAlto: Math.round(2 * f), riesgoMedio: Math.round(10 * f) },
    ];
  }, [metricsFactor]);

  // Chart 6: Situación Financiera
  const financialStatusData = useMemo(() => {
    const f = metricsFactor;
    return [
      { name: 'Al día', value: Math.round(3890 * f), color: '#16A34A' },
      { name: 'Mora Leve (1-60d)', value: Math.round(428 * f), color: '#F59E0B' },
      { name: 'Mora Crítica (>60d)', value: Math.round(24 * f), color: '#DC2626' },
    ];
  }, [metricsFactor]);

  // Chart 7: Rendimiento Académico
  const academicPerformanceData = useMemo(() => {
    const f = metricsFactor;
    return [
      { rango: '18-20 (Sobresaliente)', cantidad: Math.round(1120 * f), color: '#16A34A' },
      { rango: '15-17 (Bueno)', cantidad: Math.round(2150 * f), color: '#2563EB' },
      { rango: '11-14 (Regular)', cantidad: Math.round(980 * f), color: '#F59E0B' },
      { rango: '<11 (Bajo Rendimiento)', cantidad: Math.round(130 * f), color: '#DC2626' },
    ];
  }, [metricsFactor]);

  // Tabla de desglose por programa
  const programBreakdownTable: ProgramBreakdownData[] = useMemo(() => {
    const f = metricsFactor;
    return [
      {
        id: 'mba',
        programa: 'Maestría en Administración de Empresas (MBA)',
        estudiantesActivos: Math.round(1250 * f),
        estudiantesAnterior: Math.round(1200 * f),
        nuevasAdmisiones: Math.round(85 * f),
        nuevasAdmAnterior: Math.round(72 * f),
        tasaConversion: 38.5,
        tasaConvAnterior: 35.2,
        riesgoAlto: Math.round(14 * f),
        riesgoAltoAnterior: Math.round(18 * f),
        casosMora: Math.round(8 * f),
        casosMoraAnterior: Math.round(11 * f),
        variacion: '+4.2%',
        modalidades: { presencial: Math.round(600 * f), semipresencial: Math.round(400 * f), virtual: Math.round(250 * f) },
      },
      {
        id: 'der-admin',
        programa: 'Diplomado en Derecho Administrativo',
        estudiantesActivos: Math.round(920 * f),
        estudiantesAnterior: Math.round(880 * f),
        nuevasAdmisiones: Math.round(62 * f),
        nuevasAdmAnterior: Math.round(55 * f),
        tasaConversion: 34.2,
        tasaConvAnterior: 32.1,
        riesgoAlto: Math.round(10 * f),
        riesgoAltoAnterior: Math.round(12 * f),
        casosMora: Math.round(6 * f),
        casosMoraAnterior: Math.round(8 * f),
        variacion: '+4.5%',
        modalidades: { presencial: Math.round(400 * f), semipresencial: Math.round(320 * f), virtual: Math.round(200 * f) },
      },
      {
        id: 'mktg-digital',
        programa: 'Diplomado en Marketing Digital',
        estudiantesActivos: Math.round(810 * f),
        estudiantesAnterior: Math.round(780 * f),
        nuevasAdmisiones: Math.round(58 * f),
        nuevasAdmAnterior: Math.round(48 * f),
        tasaConversion: 36.8,
        tasaConvAnterior: 33.4,
        riesgoAlto: Math.round(8 * f),
        riesgoAltoAnterior: Math.round(9 * f),
        casosMora: Math.round(5 * f),
        casosMoraAnterior: Math.round(6 * f),
        variacion: '+3.8%',
        modalidades: { presencial: Math.round(300 * f), semipresencial: Math.round(260 * f), virtual: Math.round(250 * f) },
      },
      {
        id: 'der-const',
        programa: 'Maestría en Derecho Constitucional',
        estudiantesActivos: Math.round(740 * f),
        estudiantesAnterior: Math.round(710 * f),
        nuevasAdmisiones: Math.round(45 * f),
        nuevasAdmAnterior: Math.round(40 * f),
        tasaConversion: 32.1,
        tasaConvAnterior: 30.5,
        riesgoAlto: Math.round(4 * f),
        riesgoAltoAnterior: Math.round(3 * f),
        casosMora: Math.round(3 * f),
        casosMoraAnterior: Math.round(4 * f),
        variacion: '+4.2%',
        modalidades: { presencial: Math.round(380 * f), semipresencial: Math.round(220 * f), virtual: Math.round(140 * f) },
      },
      {
        id: 'gest-pub',
        programa: 'Especialidad en Gestión Pública',
        estudiantesActivos: Math.round(660 * f),
        estudiantesAnterior: Math.round(650 * f),
        nuevasAdmisiones: Math.round(35 * f),
        nuevasAdmAnterior: Math.round(38 * f),
        tasaConversion: 30.4,
        tasaConvAnterior: 31.8,
        riesgoAlto: Math.round(2 * f),
        riesgoAltoAnterior: Math.round(2 * f),
        casosMora: Math.round(2 * f),
        casosMoraAnterior: Math.round(2 * f),
        variacion: '+1.5%',
        modalidades: { presencial: Math.round(280 * f), semipresencial: Math.round(220 * f), virtual: Math.round(160 * f) },
      },
    ];
  }, [metricsFactor]);

  // Manejador de consultas directas al Asistente SIAO
  const handleAssistantPrompt = (query: string) => {
    if (onOpenAIAssistantWithQuery) {
      onOpenAIAssistantWithQuery(query);
    } else {
      onNavigateView('assistant');
    }
  };

  return (
    <div className="space-y-6 select-none">

      {/* ========================================================================= */}
      {/* 1. CABECERA ESPECÍFICA DE INDICADORES GERENCIALES                          */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#1D395D] text-white rounded-md tracking-wider uppercase">
              SIAO • Inteligencia Gerencial
            </span>
            <span className="text-xs text-[#5D6B82] font-semibold">
              Gestión {selectedGestion}
            </span>
          </div>
          <h2 className="text-2xl font-black text-[#0E1B3A] tracking-tight">Indicadores Gerenciales</h2>
          <p className="text-xs text-[#5D6B82] mt-0.5 max-w-2xl">
            Analiza tendencias, variaciones y resultados por gestión, programa, modalidad y área.
          </p>
        </div>

        {/* SIAO Assistant Quick Actions */}
        <div className="bg-[#EEF2F7] p-2.5 rounded-xl border border-[#D9E1EC] flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-lg border border-[#D9E1EC]">
            <Sparkles className="w-3.5 h-3.5 text-[#F0DD00] fill-[#1D395D]" />
            <span className="text-[11px] font-bold text-[#0E1B3A]">Consultar SIAO:</span>
          </div>

          {[
            { label: 'Analiza esta tendencia', query: 'Analiza la tendencia general de los indicadores en esta gestión.' },
            { label: 'Compara con periodo anterior', query: 'Compara los resultados actuales con el periodo anterior.' },
            { label: '¿Qué programa requiere atención?', query: '¿Qué programa académico presenta mayor riesgo o atención prioritaria?' },
            { label: 'Resume los indicadores', query: 'Resume los indicadores gerenciales clave de esta pantalla.' },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleAssistantPrompt(item.query)}
              className="px-2.5 py-1 bg-white hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all shadow-sm active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. BARRA DE FILTROS Y ÁREA DE ANÁLISIS                                    */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        {/* Selector de Área de Análisis (Tabs) */}
        <div>
          <label className="block text-[11px] font-bold text-[#5D6B82] mb-2 uppercase tracking-wider">
            Área de Análisis
          </label>
          <div className="flex flex-wrap gap-2 border-b border-[#EEF2F7] pb-3">
            {[
              { id: 'general', label: 'Visión General', icon: Layers, count: 6 },
              { id: 'admisiones', label: 'Admisiones & Captación', icon: UserPlus, count: 6 },
              { id: 'academico', label: 'Rendimiento Académico', icon: GraduationCap, count: 6 },
              { id: 'financiero', label: 'Situación Financiera', icon: DollarSign, count: 6 },
              { id: 'riesgo', label: 'Matriz de Riesgo', icon: AlertTriangle, count: 6 },
            ].map((area) => {
              const Icon = area.icon;
              const isActive = selectedArea === area.id;
              return (
                <button
                  key={area.id}
                  onClick={() => setSelectedArea(area.id as AreaType)}
                  className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 border ${
                    isActive
                      ? 'bg-[#1D395D] text-white border-[#1D395D] shadow-md scale-[1.02]'
                      : 'bg-[#F5F7FA] text-[#5D6B82] hover:text-[#0E1B3A] hover:bg-white border-[#D9E1EC]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#F0DD00]' : 'text-[#5D6B82]'}`} />
                  <span>{area.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros Secundarios */}
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <span className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros Multidimensionales
            </span>
          </div>
          {isFiltered && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1 bg-[#EEF2F7] px-2.5 py-1 rounded-lg border border-[#D9E1EC] transition-all active:scale-95"
            >
              <RotateCcw className="w-3 h-3 text-[#1D395D]" />
              Restablecer Filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          {/* Gestión */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Gestión</label>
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
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Programa</label>
            <select
              value={selectedPrograma}
              onChange={(e) => setSelectedPrograma(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Programas</option>
              <option value="Maestría en Administración de Empresas (MBA)">Maestría en Adm. de Empresas (MBA)</option>
              <option value="Diplomado en Derecho Admin.">Diplomado en Derecho Admin.</option>
              <option value="Diplomado en Marketing Digital">Diplomado en Marketing Digital</option>
              <option value="Maestría en Derecho Const.">Maestría en Derecho Const.</option>
              <option value="Especialidad en Gestión Pública">Especialidad en Gestión Pública</option>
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

          {/* Periodo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo de Comparación</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Actual">Periodo Actual</option>
              <option value="Trimestre anterior">vs. Trimestre Anterior</option>
              <option value="Año anterior">vs. Año Anterior</option>
            </select>
          </div>

          {/* Comparar con periodo anterior Toggle */}
          <div className="flex flex-col justify-end">
            <label className="flex items-center gap-2 cursor-pointer bg-[#F5F7FA] p-2 rounded-xl border border-[#D9E1EC] hover:bg-white transition-colors h-[34px]">
              <input
                type="checkbox"
                checked={comparePrevPeriod}
                onChange={(e) => setComparePrevPeriod(e.target.checked)}
                className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4 cursor-pointer"
              />
              <span className="text-[11px] font-bold text-[#0E1B3A] truncate">
                Comparar con periodo previo
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Banner de Modo Comparativo Activo */}
      {comparePrevPeriod && (
        <div className="p-3 bg-[#1D395D]/5 border border-[#1D395D]/20 rounded-xl text-xs flex items-center justify-between text-[#1D395D] font-medium">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[#1D395D]" />
            <span>
              <strong>Modo Comparativo Activo:</strong> Mostrando métricas de <strong>Gestión {selectedGestion}</strong> vs <strong>Periodo Anterior ({selectedPeriodo})</strong>.
            </span>
          </div>
          <span className="text-[10px] font-extrabold bg-[#1D395D] text-white px-2 py-0.5 rounded-full">
            Delta Activo
          </span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. TARJETAS DE INDICADORES DETALLADOS DE ÁREA (6 CARDS)                   */}
      {/* ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#1D395D]" />
            Indicadores Detallados — Área: <span className="text-[#1D395D] uppercase">{selectedArea}</span>
          </h3>
          <span className="text-xs text-[#5D6B82] font-semibold">
            {areaIndicators.length} Métricas clave bajo análisis
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {areaIndicators.map((ind) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.id}
                className="bg-white p-3.5 rounded-2xl border border-[#D9E1EC] hover:border-[#1D395D] shadow-sm transition-all flex flex-col justify-between space-y-2 relative overflow-hidden group"
              >
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-xl bg-[#EEF2F7] text-[#1D395D] group-hover:bg-[#1D395D] group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-emerald-100 text-emerald-800 rounded-full border border-emerald-200">
                    {ind.variation}
                  </span>
                </div>

                <div>
                  <span className="text-xl font-black text-[#0E1B3A] block tracking-tight">
                    {ind.value}
                  </span>
                  <h4 className="text-xs font-bold text-[#1D395D] mt-0.5 line-clamp-1">
                    {ind.title}
                  </h4>
                  <p className="text-[10px] text-[#5D6B82] mt-0.5 line-clamp-2 leading-tight">
                    {ind.description}
                  </p>
                </div>

                {/* Comparative details row */}
                {comparePrevPeriod && (
                  <div className="pt-2 border-t border-[#EEF2F7] text-[10px] space-y-0.5 bg-[#F5F7FA] p-1.5 rounded-lg border border-[#D9E1EC]">
                    <div className="flex justify-between text-[#5D6B82]">
                      <span>Anterior:</span>
                      <strong className="text-[#0E1B3A]">{ind.prevValue}</strong>
                    </div>
                    <div className="flex justify-between text-[#5D6B82]">
                      <span>Diferencia:</span>
                      <strong className="text-emerald-700">{ind.diff}</strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. GRÁFICOS MOCK ESPECÍFICOS                                              */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart 1: Evolución Mensual & Tendencia */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-[#0E1B3A]">Evolución Mensual & Tendencia</h4>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-md">
                  +15.5% vs. Anterior
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Comparativa mensual: Periodo Actual vs. Periodo Anterior vs. Meta</p>
            </div>
            <span className="text-[11px] font-bold text-[#1D395D] bg-[#EEF2F7] px-2.5 py-1 rounded-lg">
              Gestión {selectedGestion}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="actual" name="Periodo Actual" stroke="#1D395D" fill="#1D395D" fillOpacity={0.15} strokeWidth={2.5} />
                <Area type="monotone" dataKey="anterior" name="Periodo Anterior" stroke="#2563EB" fill="#2563EB" fillOpacity={0.05} strokeWidth={2} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="meta" name="Meta Institucional" stroke="#16A34A" strokeWidth={1.5} strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Comparación entre Periodos por Indicador */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-[#0E1B3A]">Comparación entre Periodos</h4>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded-md">
                  Diferencia Neta
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Contraste directo de volúmenes: Actual vs Anterior</p>
            </div>
            <span className="text-[11px] font-bold text-[#1D395D] bg-[#EEF2F7] px-2.5 py-1 rounded-lg">
              Multimétrica
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="metrica" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="periodoActual" name="Periodo Actual" fill="#1D395D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="periodoAnterior" name="Periodo Anterior" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Embudo de Conversión de Admisiones */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-[#0E1B3A]">Conversión de Admisiones (Embudo)</h4>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-md">
                  34.8% Eficiencia Final
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Rendimiento de conversión desde prospecto hasta matrícula</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversionFunnelData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="etapa" type="category" stroke="#5D6B82" fontSize={11} width={90} />
                <Tooltip />
                <Bar dataKey="cantidad" name="Cantidad de Estudiantes" fill="#0284C7" radius={[0, 6, 6, 0]}>
                  {conversionFunnelData.map((_, index) => (
                    <Cell key={`funnel-${index}`} fill={['#1D395D', '#2563EB', '#0284C7', '#16A34A'][index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Estudiantes y Riesgo por Programa */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-[#0E1B3A]">Riesgo Concentrado por Programa</h4>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-md">
                  Atención en MBA
                </span>
              </div>
              <p className="text-xs text-[#5D6B82]">Conteo de estudiantes en Riesgo Alto y Riesgo Medio por programa</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programRiskData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="programa" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="riesgoAlto" name="Riesgo Alto" fill="#DC2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="riesgoMedio" name="Riesgo Medio" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. MÓDULO DE COMPARACIÓN PERSONALIZADA (GESTIÓN, PROGRAMA, MODALIDAD)     */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#1D395D] text-white rounded-xl">
              <GitCompare className="w-4 h-4 text-[#F0DD00]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Análisis Comparativo Directo</h3>
              <p className="text-xs text-[#5D6B82]">Compara dos escenarios específicos lado a lado sin inferencia de causalidad</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] text-xs">
          
          {/* Dimension Selector */}
          <div>
            <label className="block font-bold text-[#0E1B3A] mb-1">Dimensión de Comparación</label>
            <select
              value={compDimension}
              onChange={(e) => {
                const dim = e.target.value as 'gestion' | 'programa' | 'modalidad';
                setCompDimension(dim);
                if (dim === 'gestion') { setCompItemA('2026-I'); setCompItemB('2025-II'); }
                if (dim === 'programa') { setCompItemA('MBA'); setCompItemB('Der. Admin.'); }
                if (dim === 'modalidad') { setCompItemA('Presencial'); setCompItemB('Virtual'); }
              }}
              className="w-full bg-white border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
            >
              <option value="gestion">Gestión vs. Gestión</option>
              <option value="programa">Programa vs. Programa</option>
              <option value="modalidad">Modalidad vs. Modalidad</option>
            </select>
          </div>

          {/* Item A */}
          <div>
            <label className="block font-bold text-[#0E1B3A] mb-1">Escenario A (Referencia)</label>
            <select
              value={compItemA}
              onChange={(e) => setCompItemA(e.target.value)}
              className="w-full bg-white border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
            >
              {compDimension === 'gestion' && (
                <>
                  <option value="2026-I">Gestión 2026-I</option>
                  <option value="2025-II">Gestión 2025-II</option>
                  <option value="2025-I">Gestión 2025-I</option>
                </>
              )}
              {compDimension === 'programa' && (
                <>
                  <option value="MBA">MBA</option>
                  <option value="Der. Admin.">Diplomado Derecho Admin.</option>
                  <option value="Mktg Digital">Marketing Digital</option>
                </>
              )}
              {compDimension === 'modalidad' && (
                <>
                  <option value="Presencial">Presencial</option>
                  <option value="Semipresencial">Semipresencial</option>
                  <option value="Virtual">Virtual</option>
                </>
              )}
            </select>
          </div>

          {/* Item B */}
          <div>
            <label className="block font-bold text-[#0E1B3A] mb-1">Escenario B (Comparación)</label>
            <select
              value={compItemB}
              onChange={(e) => setCompItemB(e.target.value)}
              className="w-full bg-white border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
            >
              {compDimension === 'gestion' && (
                <>
                  <option value="2025-II">Gestión 2025-II</option>
                  <option value="2025-I">Gestión 2025-I</option>
                  <option value="2024-II">Gestión 2024-II</option>
                </>
              )}
              {compDimension === 'programa' && (
                <>
                  <option value="Der. Admin.">Diplomado Derecho Admin.</option>
                  <option value="MBA">MBA</option>
                  <option value="Mktg Digital">Marketing Digital</option>
                </>
              )}
              {compDimension === 'modalidad' && (
                <>
                  <option value="Virtual">Virtual</option>
                  <option value="Presencial">Presencial</option>
                  <option value="Semipresencial">Semipresencial</option>
                </>
              )}
            </select>
          </div>

        </div>

        {/* Results of Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          
          <div className="p-3 bg-white rounded-xl border border-[#D9E1EC] space-y-1">
            <span className="text-[10px] font-bold text-[#5D6B82] uppercase">Estudiantes Activos</span>
            <div className="flex items-baseline justify-between">
              <span className="font-bold text-[#0E1B3A]">{compItemA}: <strong>4,380</strong></span>
              <span className="text-[#5D6B82]">{compItemB}: <strong>4,220</strong></span>
            </div>
            <div className="text-[11px] font-extrabold text-emerald-700 flex items-center justify-between pt-1 border-t border-[#EEF2F7]">
              <span>Diferencia: +160</span>
              <span>+3.8%</span>
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#D9E1EC] space-y-1">
            <span className="text-[10px] font-bold text-[#5D6B82] uppercase">Nuevas Admisiones</span>
            <div className="flex items-baseline justify-between">
              <span className="font-bold text-[#0E1B3A]">{compItemA}: <strong>285</strong></span>
              <span className="text-[#5D6B82]">{compItemB}: <strong>253</strong></span>
            </div>
            <div className="text-[11px] font-extrabold text-emerald-700 flex items-center justify-between pt-1 border-t border-[#EEF2F7]">
              <span>Diferencia: +32</span>
              <span>+12.5%</span>
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#D9E1EC] space-y-1">
            <span className="text-[10px] font-bold text-[#5D6B82] uppercase">Tasa de Conversión</span>
            <div className="flex items-baseline justify-between">
              <span className="font-bold text-[#0E1B3A]">{compItemA}: <strong>34.8%</strong></span>
              <span className="text-[#5D6B82]">{compItemB}: <strong>32.7%</strong></span>
            </div>
            <div className="text-[11px] font-extrabold text-emerald-700 flex items-center justify-between pt-1 border-t border-[#EEF2F7]">
              <span>Diferencia: +2.1%</span>
              <span>+6.4%</span>
            </div>
          </div>

          <div className="p-3 bg-white rounded-xl border border-[#D9E1EC] space-y-1">
            <span className="text-[10px] font-bold text-[#5D6B82] uppercase">Riesgo Alto Deserción</span>
            <div className="flex items-baseline justify-between">
              <span className="font-bold text-[#0E1B3A]">{compItemA}: <strong>38</strong></span>
              <span className="text-[#5D6B82]">{compItemB}: <strong>44</strong></span>
            </div>
            <div className="text-[11px] font-extrabold text-emerald-700 flex items-center justify-between pt-1 border-t border-[#EEF2F7]">
              <span>Diferencia: -6</span>
              <span>-13.6%</span>
            </div>
          </div>

        </div>

        <p className="text-[10px] text-[#5D6B82] italic">
          * Nota metodológica: Los valores tabulados muestran variaciones registradas en el sistema SIAO entre ambos escenarios. No representan afirmación de causalidad automática.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 6. TABLA DE DESGLOSE POR PROGRAMA                                         */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3 overflow-hidden">
        <div className="p-5 border-b border-[#EEF2F7] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Desglose Institucional por Programa Académico</h3>
            <p className="text-xs text-[#5D6B82]">Matriz de indicadores de rendimiento, conversión y riesgo por posgrado</p>
          </div>
          <span className="text-xs text-[#1D395D] font-bold bg-[#EEF2F7] px-3 py-1 rounded-xl">
            {programBreakdownTable.length} Programas Activos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F7FA] border-b border-[#D9E1EC] text-[#5D6B82] font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Programa Académico</th>
                <th className="py-3 px-4 text-center">Estudiantes Activos</th>
                <th className="py-3 px-4 text-center">Nuevas Admisiones</th>
                <th className="py-3 px-4 text-center">Tasa Conversión</th>
                <th className="py-3 px-4 text-center">Riesgo Alto</th>
                <th className="py-3 px-4 text-center">Casos con Mora</th>
                <th className="py-3 px-4 text-center">Variación</th>
                <th className="py-3 px-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] font-medium text-[#0E1B3A]">
              {programBreakdownTable.map((row) => (
                <tr key={row.id} className="hover:bg-[#EEF2F7]/50 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#1D395D]">
                    {row.programa}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold">
                    {row.estudiantesActivos.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-800">
                    +{row.nuevasAdmisiones}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold">
                    {row.tasaConversion}%
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      row.riesgoAlto > 10 ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {row.riesgoAlto} casos
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-slate-100 text-slate-800">
                      {row.casosMora} alumnos
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-emerald-700">
                    {row.variacion}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <button
                      onClick={() => setSelectedProgramDetail(row)}
                      className="px-3 py-1 text-[11px] font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-lg transition-all active:scale-95 flex items-center gap-1 mx-auto"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Ver desglose</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: DETALLE DESGLOSADO DE PROGRAMA                                     */}
      {/* ========================================================================= */}
      {selectedProgramDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D9E1EC] space-y-5 relative">
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#1D395D] text-white rounded-xl">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0E1B3A]">{selectedProgramDetail.programa}</h3>
                  <p className="text-xs text-[#5D6B82]">Desglose institucional completo por modalidades y riesgos</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProgramDetail(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-[#EEF2F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                  <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Matrícula Activa</span>
                  <span className="text-lg font-black text-[#0E1B3A]">{selectedProgramDetail.estudiantesActivos}</span>
                  <span className="text-[10px] text-emerald-700 block font-bold mt-0.5">Anterior: {selectedProgramDetail.estudiantesAnterior}</span>
                </div>

                <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                  <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Nuevas Admisiones</span>
                  <span className="text-lg font-black text-emerald-800">+{selectedProgramDetail.nuevasAdmisiones}</span>
                  <span className="text-[10px] text-[#5D6B82] block font-bold mt-0.5">Anterior: +{selectedProgramDetail.nuevasAdmAnterior}</span>
                </div>

                <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                  <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Tasa Conversión</span>
                  <span className="text-lg font-black text-[#1D395D]">{selectedProgramDetail.tasaConversion}%</span>
                  <span className="text-[10px] text-[#5D6B82] block font-bold mt-0.5">Anterior: {selectedProgramDetail.tasaConvAnterior}%</span>
                </div>

                <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                  <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Riesgo Alto</span>
                  <span className="text-lg font-black text-[#DC2626]">{selectedProgramDetail.riesgoAlto} casos</span>
                  <span className="text-[10px] text-[#5D6B82] block font-bold mt-0.5">Anterior: {selectedProgramDetail.riesgoAltoAnterior} casos</span>
                </div>
              </div>

              {/* Distribución por Modalidad */}
              <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A] uppercase tracking-wider text-[11px]">Distribución de Matrícula por Modalidad</h4>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 bg-white rounded-lg border border-[#D9E1EC] text-center">
                    <span className="text-[10px] text-[#5D6B82] block">Presencial</span>
                    <strong className="text-sm font-black text-[#0E1B3A]">{selectedProgramDetail.modalidades.presencial}</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-[#D9E1EC] text-center">
                    <span className="text-[10px] text-[#5D6B82] block">Semipresencial</span>
                    <strong className="text-sm font-black text-[#0E1B3A]">{selectedProgramDetail.modalidades.semipresencial}</strong>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-[#D9E1EC] text-center">
                    <span className="text-[10px] text-[#5D6B82] block">Virtual</span>
                    <strong className="text-sm font-black text-[#0E1B3A]">{selectedProgramDetail.modalidades.virtual}</strong>
                  </div>
                </div>
              </div>

              {/* Acciones Recomendadas */}
              <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 rounded-xl space-y-1">
                <span className="font-bold text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#1D395D]" />
                  Recomendación del Asistente SIAO:
                </span>
                <p className="text-[11px] leading-relaxed text-blue-800">
                  Para el programa <strong>{selectedProgramDetail.programa}</strong>, se recomienda reforzar el monitoreo tutoral en el segundo módulo de cursada, donde se concentra el {selectedProgramDetail.riesgoAlto > 5 ? '80%' : '50%'} de las alertas de riesgo.
                </p>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
                <button
                  onClick={() => setSelectedProgramDetail(null)}
                  className="px-4 py-2 font-bold bg-[#1D395D] text-white rounded-xl shadow hover:bg-[#2D4F7D]"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
