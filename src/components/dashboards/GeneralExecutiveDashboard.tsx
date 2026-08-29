import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { KPICardData, StudentRecord, ProcessBottleneck, StrategicAlert } from '../../types/management';
import { 
  ShieldAlert, 
  ArrowRight, 
  AlertTriangle, 
  TrendingUp, 
  FileText, 
  Filter, 
  RotateCcw, 
  Users, 
  UserPlus, 
  DollarSign, 
  GraduationCap, 
  CheckSquare, 
  Download, 
  X, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Layers,
  Sparkles
} from 'lucide-react';

interface GeneralExecutiveDashboardProps {
  kpis: KPICardData[];
  onOpenKPIModal: (kpi: KPICardData) => void;
  onNavigateView: (view: string) => void;
  bottlenecks: ProcessBottleneck[];
  alerts: StrategicAlert[];
  students: StudentRecord[];
  onSelectStudent: (st: StudentRecord) => void;
}

export const GeneralExecutiveDashboard: React.FC<GeneralExecutiveDashboardProps> = ({
  kpis,
  onOpenKPIModal,
  onNavigateView,
  bottlenecks,
  alerts,
  students,
  onSelectStudent,
}) => {
  // -------------------------------------------------------------
  // 1. FILTROS EJECUTIVOS
  // -------------------------------------------------------------
  const [selectedGestion, setSelectedGestion] = useState<string>('2026-I');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('Todas');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');

  // Modal para Reporte Gerencial
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [reportModules, setReportModules] = useState<{ [key: string]: boolean }>({
    admisiones: true,
    academico: true,
    financiero: true,
    riesgoDesercion: true,
    documentacion: true,
  });
  const [generatedReport, setGeneratedReport] = useState<boolean>(false);
  const [reportToast, setReportToast] = useState<string | null>(null);

  const handleResetFilters = () => {
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedPeriodo('Actual');
  };

  const isFiltered = selectedGestion !== '2026-I' || selectedPrograma !== 'Todos' || selectedModalidad !== 'Todas' || selectedPeriodo !== 'Actual';

  // -------------------------------------------------------------
  // 2. RECÁLCULO DINÁMICO DE MOCK DATA
  // -------------------------------------------------------------
  const filteredMetrics = useMemo(() => {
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
      if (selectedPrograma.includes('MBA')) progMult = 0.22;
      else if (selectedPrograma.includes('Derecho Administrativo')) progMult = 0.18;
      else if (selectedPrograma.includes('Marketing')) progMult = 0.16;
      else if (selectedPrograma.includes('Derecho Constitucional')) progMult = 0.15;
      else progMult = 0.12;
    }

    const factor = mult * progMult;

    const estudiantesActivos = Math.round(4380 * factor);
    const nuevasAdmisiones = Math.round(285 * factor);
    const tasaConversion = (34.8 * (selectedGestion === '2025-II' ? 0.95 : 1.0)).toFixed(1);
    const riesgoDesercion = Math.max(2, Math.round(38 * factor));
    const riesgoFinanciero = Math.max(1, Math.round(24 * factor));
    const casosAcademicos = Math.max(1, Math.round(17 * factor));
    const docIncompleta = Math.max(1, Math.round(12 * factor));
    const tareasCriticas = Math.max(1, Math.round(9 * factor));

    return {
      estudiantesActivos,
      nuevasAdmisiones,
      tasaConversion,
      riesgoDesercion,
      riesgoFinanciero,
      casosAcademicos,
      docIncompleta,
      tareasCriticas,
      factor
    };
  }, [selectedGestion, selectedPrograma, selectedModalidad, selectedPeriodo]);

  // Dynamic Chart Data
  const admissionTrendData = useMemo(() => {
    const f = filteredMetrics.factor;
    return [
      { mes: 'Ene', prospectos: Math.round(410 * f), postulantes: Math.round(250 * f), admitidos: Math.round(180 * f), matriculados: Math.round(120 * f) },
      { mes: 'Feb', prospectos: Math.round(520 * f), postulantes: Math.round(310 * f), admitidos: Math.round(220 * f), matriculados: Math.round(160 * f) },
      { mes: 'Mar', prospectos: Math.round(680 * f), postulantes: Math.round(410 * f), admitidos: Math.round(290 * f), matriculados: Math.round(210 * f) },
      { mes: 'Abr', prospectos: Math.round(590 * f), postulantes: Math.round(360 * f), admitidos: Math.round(250 * f), matriculados: Math.round(180 * f) },
      { mes: 'May', prospectos: Math.round(620 * f), postulantes: Math.round(380 * f), admitidos: Math.round(270 * f), matriculados: Math.round(195 * f) },
      { mes: 'Jun', prospectos: Math.round(710 * f), postulantes: Math.round(440 * f), admitidos: Math.round(310 * f), matriculados: Math.round(230 * f) },
      { mes: 'Jul', prospectos: Math.round(820 * f), postulantes: Math.round(510 * f), admitidos: Math.round(370 * f), matriculados: Math.round(285 * f) },
    ];
  }, [filteredMetrics]);

  const studentsByProgramData = useMemo(() => {
    const f = filteredMetrics.factor;
    if (selectedPrograma !== 'Todos') {
      return [
        { programa: selectedPrograma.split('(')[0].trim(), estudiantes: filteredMetrics.estudiantesActivos, color: '#1D395D' }
      ];
    }
    return [
      { programa: 'MBA', estudiantes: Math.round(1250 * f), color: '#1D395D' },
      { programa: 'Der. Admin.', estudiantes: Math.round(920 * f), color: '#2563EB' },
      { programa: 'Mktg. Digital', estudiantes: Math.round(810 * f), color: '#0284C7' },
      { programa: 'Der. Const.', estudiantes: Math.round(740 * f), color: '#0D9488' },
      { programa: 'Gestión Púb.', estudiantes: Math.round(660 * f), color: '#4F46E5' },
    ];
  }, [selectedPrograma, filteredMetrics]);

  const riskDistributionData = useMemo(() => {
    const f = filteredMetrics.factor;
    return [
      { name: 'Bajo Riesgo', count: Math.round(4200 * f), color: '#16A34A' },
      { name: 'Riesgo Medio', count: Math.round(142 * f), color: '#F59E0B' },
      { name: 'Riesgo Alto', count: filteredMetrics.riesgoDesercion, color: '#DC2626' },
    ];
  }, [filteredMetrics]);

  const financialSummaryData = useMemo(() => {
    const f = filteredMetrics.factor;
    return [
      { name: 'Al día', count: Math.round(3890 * f), color: '#16A34A' },
      { name: 'Mora leve (1-60d)', count: Math.round(428 * f), color: '#F59E0B' },
      { name: 'Mora crítica (>60d)', count: filteredMetrics.riesgoFinanciero, color: '#DC2626' },
    ];
  }, [filteredMetrics]);

  // -------------------------------------------------------------
  // 3. INDICADORES PRINCIPALES (8 CARDS)
  // -------------------------------------------------------------
  const executiveKPIs = [
    {
      id: 'kpi-activos',
      title: 'Estudiantes activos',
      value: filteredMetrics.estudiantesActivos.toLocaleString(),
      variation: '+3.8%',
      variationType: 'positive' as const,
      description: 'Total matriculados con materias registradas',
      icon: Users,
      actionRoute: 'kpis',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    {
      id: 'kpi-admisiones',
      title: 'Nuevas admisiones',
      value: filteredMetrics.nuevasAdmisiones.toString(),
      variation: '+12.5%',
      variationType: 'positive' as const,
      description: 'Postulantes que completaron matriculación',
      icon: UserPlus,
      actionRoute: 'admissions',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    {
      id: 'kpi-conversion',
      title: 'Tasa de conversión',
      value: `${filteredMetrics.tasaConversion}%`,
      variation: '+2.1%',
      variationType: 'positive' as const,
      description: 'Prospectos convertidos en matriculados',
      icon: TrendingUp,
      actionRoute: 'admissions',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
    },
    {
      id: 'kpi-desercion',
      title: 'Riesgo alto de deserción',
      value: filteredMetrics.riesgoDesercion.toString(),
      variation: '-4.2%',
      variationType: 'negative' as const, // Alert KPI
      description: 'Estudiantes con probabilidad crítica de abandono',
      icon: AlertTriangle,
      actionRoute: 'dropout-risk',
      badgeColor: 'bg-red-100 text-red-800 border-red-300'
    },
    {
      id: 'kpi-financiero',
      title: 'Riesgo financiero',
      value: filteredMetrics.riesgoFinanciero.toString(),
      variation: '-8.0%',
      variationType: 'negative' as const,
      description: 'Estudiantes en mora crítica (>60 días)',
      icon: DollarSign,
      actionRoute: 'financial',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300'
    },
    {
      id: 'kpi-academicos',
      title: 'Casos académicos',
      value: filteredMetrics.casosAcademicos.toString(),
      variation: '-2.0%',
      variationType: 'neutral' as const,
      description: 'Convalidaciones y trámites pendientes',
      icon: GraduationCap,
      actionRoute: 'bottlenecks',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
    },
    {
      id: 'kpi-documental',
      title: 'Documentación incompleta',
      value: filteredMetrics.docIncompleta.toString(),
      variation: '-8.5%',
      variationType: 'neutral' as const,
      description: 'Expedientes sin verificación de título o CI',
      icon: FileText,
      actionRoute: 'documental',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
    },
    {
      id: 'kpi-tareas',
      title: 'Tareas críticas pendientes',
      value: filteredMetrics.tareasCriticas.toString(),
      variation: '-15.0%',
      variationType: 'positive' as const,
      description: 'Asignaciones operativas vencidas o próximas',
      icon: CheckSquare,
      actionRoute: 'tasks',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300'
    },
  ];

  const handleGenerateSimulatedReport = () => {
    setGeneratedReport(true);
    setReportToast('Reporte Gerencial Consolidado generado con éxito en modo demostración.');
    setTimeout(() => setReportToast(null), 4000);
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* ========================================================================= */}
      {/* 1. CABECERA                                                               */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-[#0E1B3A] via-[#1D395D] to-[#0E1B3A] text-white rounded-2xl p-6 shadow-xl border border-[#2D4F7D] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 text-xs font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block mb-2 shadow-sm">
            Resumen Ejecutivo • Gestión {selectedGestion}
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Dashboard Ejecutivo General</h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-3xl leading-relaxed">
            Resumen ejecutivo de indicadores de admisiones, seguimiento académico, situación financiera y riesgos para apoyar la toma de decisiones.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateView('reports')}
            className="px-4 py-2 text-xs font-bold bg-white text-[#1D395D] hover:bg-[#EEF2F7] rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2 border border-[#D9E1EC]"
          >
            <FileText className="w-4 h-4 text-[#1D395D]" />
            Generar Reporte Gerencial
          </button>
        </div>
      </div>

      {/* Toast alert */}
      {reportToast && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{reportToast}</span>
          </div>
          <button onClick={() => setReportToast(null)} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. FILTROS EJECUTIVOS                                                     */}
      {/* ========================================================================= */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">Filtros Ejecutivos de Control</h3>
            {isFiltered && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-[#1D395D] text-white rounded-full">
                Filtros Activos
              </span>
            )}
          </div>
          {isFiltered && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1 bg-[#EEF2F7] px-2.5 py-1 rounded-lg border border-[#D9E1EC] transition-all active:scale-95"
            >
              <RotateCcw className="w-3 h-3 text-[#1D395D]" />
              Restablecer
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {/* Filter 1: Gestión */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Gestión Académica</label>
            <select
              value={selectedGestion}
              onChange={(e) => setSelectedGestion(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] cursor-pointer"
            >
              <option value="2026-I">Gestión 2026-I (Actual)</option>
              <option value="2025-II">Gestión 2025-II</option>
              <option value="2025-I">Gestión 2025-I</option>
              <option value="2024-II">Gestión 2024-II</option>
            </select>
          </div>

          {/* Filter 2: Programa */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Programa Académico</label>
            <select
              value={selectedPrograma}
              onChange={(e) => setSelectedPrograma(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] cursor-pointer"
            >
              <option value="Todos">Todos los Programas</option>
              <option value="Maestría en Administración de Empresas (MBA)">Maestría en Adm. de Empresas (MBA)</option>
              <option value="Diplomado en Derecho Administrativo">Diplomado en Derecho Administrativo</option>
              <option value="Diplomado en Marketing Digital">Diplomado en Marketing Digital</option>
              <option value="Maestría en Derecho Constitucional">Maestría en Derecho Constitucional</option>
              <option value="Especialidad en Gestión Pública">Especialidad en Gestión Pública</option>
            </select>
          </div>

          {/* Filter 3: Modalidad */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Modalidad de Estudio</label>
            <select
              value={selectedModalidad}
              onChange={(e) => setSelectedModalidad(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] cursor-pointer"
            >
              <option value="Todas">Todas las Modalidades</option>
              <option value="Presencial">Presencial</option>
              <option value="Semipresencial">Semipresencial</option>
              <option value="Virtual">Virtual</option>
            </select>
          </div>

          {/* Filter 4: Periodo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo de Comparación</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] cursor-pointer"
            >
              <option value="Actual">Periodo Actual</option>
              <option value="Trimestre anterior">vs. Trimestre Anterior</option>
              <option value="Año anterior">vs. Año Anterior</option>
            </select>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. INDICADORES PRINCIPALES (MÁXIMO 8 KPIS)                               */}
      {/* ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#1D395D]" />
            Indicadores Principales (8 KPIs Clave)
          </h3>
          <span className="text-xs text-[#5D6B82] font-semibold">
            Haga clic en cualquier tarjeta para acceder al módulo correspondiente
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {executiveKPIs.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.id}
                onClick={() => onNavigateView(kpi.actionRoute)}
                className="bg-white p-4 rounded-2xl border border-[#D9E1EC] hover:border-[#1D395D] shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-3 relative overflow-hidden"
              >
                <div className="flex items-start justify-between">
                  <div className="p-2.5 rounded-xl bg-[#EEF2F7] text-[#1D395D] group-hover:bg-[#1D395D] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full border ${kpi.badgeColor}`}>
                    {kpi.variation}
                  </span>
                </div>

                <div>
                  <span className="text-2xl font-black text-[#0E1B3A] block tracking-tight">
                    {kpi.value}
                  </span>
                  <h4 className="text-xs font-bold text-[#1D395D] mt-0.5 group-hover:text-[#2D4F7D]">
                    {kpi.title}
                  </h4>
                  <p className="text-[11px] text-[#5D6B82] mt-1 line-clamp-2 leading-tight">
                    {kpi.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EEF2F7] flex items-center justify-between text-[11px] font-bold text-[#1D395D] group-hover:translate-x-1 transition-transform">
                  <span>Ver detalle</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. GRÁFICOS EJECUTIVOS                                                    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gráfico A: Tendencia de admisiones */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">A. Tendencia de Admisiones y Captación</h3>
              <p className="text-xs text-[#5D6B82]">Evolución comparativa: Prospectos, Postulantes, Admitidos y Matriculados</p>
            </div>
            <button
              onClick={() => onNavigateView('admissions')}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1"
            >
              Ver Embudo
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={admissionTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="prospectos" name="Prospectos" stroke="#1D395D" strokeWidth={2} />
                <Line type="monotone" dataKey="postulantes" name="Postulantes" stroke="#2563EB" strokeWidth={2} />
                <Line type="monotone" dataKey="admitidos" name="Admitidos" stroke="#0284C7" strokeWidth={2} />
                <Line type="monotone" dataKey="matriculados" name="Matriculados" stroke="#16A34A" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico B: Estudiantes por programa */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">B. Estudiantes por Programa Académico</h3>
              <p className="text-xs text-[#5D6B82]">Distribución de la matrícula activa por carrera o programa</p>
            </div>
            <button
              onClick={() => onNavigateView('kpis')}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1"
            >
              Ver Programas
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={studentsByProgramData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="programa" type="category" stroke="#5D6B82" fontSize={11} width={100} />
                <Tooltip />
                <Bar dataKey="estudiantes" name="Estudiantes Activos" fill="#1D395D" radius={[0, 6, 6, 0]}>
                  {studentsByProgramData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico C: Nivel de riesgo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">C. Nivel de Riesgo de Deserción</h3>
              <p className="text-xs text-[#5D6B82]">Clasificación según algoritmo de riesgo académico y permanencia</p>
            </div>
            <button
              onClick={() => onNavigateView('dropout-risk')}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1"
            >
              Ver Matriz
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="name" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" name="Estudiantes" radius={[6, 6, 0, 0]}>
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-risk-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico D: Situación financiera resumida */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-2">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">D. Situación Financiera Resumida</h3>
              <p className="text-xs text-[#5D6B82]">Estado de morosidad y cumplimiento de cuotas de matrícula</p>
            </div>
            <button
              onClick={() => onNavigateView('financial')}
              className="text-xs text-[#1D395D] hover:text-[#2D4F7D] font-bold flex items-center gap-1"
            >
              Ver Finanzas
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialSummaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="name" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Bar dataKey="count" name="Estudiantes" radius={[6, 6, 0, 0]}>
                  {financialSummaryData.map((entry, index) => (
                    <Cell key={`cell-fin-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. CASOS QUE REQUIEREN ATENCIÓN                                           */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/30 flex items-center justify-center text-[#DC2626]">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que Requieren Atención Directa</h3>
              <p className="text-xs text-[#5D6B82]">Resumen ejecutivo de situaciones prioritarias identificadas por el sistema</p>
            </div>
          </div>
          <span className="text-xs text-[#5D6B82] font-semibold">Seleccione un caso para abrir el módulo correspondientes</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Item 1 */}
          <div
            onClick={() => onNavigateView('dropout-risk')}
            className="p-4 bg-[#F5F7FA] hover:bg-white rounded-xl border border-[#D9E1EC] hover:border-[#DC2626] transition-all cursor-pointer group space-y-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-red-100 text-red-800 rounded-full border border-red-200">
                Prioridad Alta
              </span>
              <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
            </div>
            <div>
              <span className="text-xl font-black text-[#0E1B3A] block">
                {filteredMetrics.riesgoDesercion} Estudiantes
              </span>
              <p className="text-xs font-bold text-[#1D395D] mt-0.5">
                Riesgo alto de deserción
              </p>
              <p className="text-[11px] text-[#5D6B82] mt-1 leading-tight">
                Calificación de riesgo crítico por inactividad o promedio académico bajo.
              </p>
            </div>
            <div className="pt-2 border-t border-[#EEF2F7] text-[11px] font-bold text-[#DC2626] flex items-center justify-between group-hover:translate-x-1 transition-transform">
              <span>Abrir Riesgo de Deserción</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 2 */}
          <div
            onClick={() => onNavigateView('financial')}
            className="p-4 bg-[#F5F7FA] hover:bg-white rounded-xl border border-[#D9E1EC] hover:border-[#F59E0B] transition-all cursor-pointer group space-y-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-100 text-amber-800 rounded-full border border-amber-200">
                Mora Crítica
              </span>
              <DollarSign className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <div>
              <span className="text-xl font-black text-[#0E1B3A] block">
                {filteredMetrics.riesgoFinanciero} Estudiantes
              </span>
              <p className="text-xs font-bold text-[#1D395D] mt-0.5">
                Con mora crítica (&gt;60 días)
              </p>
              <p className="text-[11px] text-[#5D6B82] mt-1 leading-tight">
                Cuotas de colegiatura vencidas con riesgo de bloqueo de servicios.
              </p>
            </div>
            <div className="pt-2 border-t border-[#EEF2F7] text-[11px] font-bold text-[#F59E0B] flex items-center justify-between group-hover:translate-x-1 transition-transform">
              <span>Abrir Riesgo Financiero</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 3 */}
          <div
            onClick={() => onNavigateView('bottlenecks')}
            className="p-4 bg-[#F5F7FA] hover:bg-white rounded-xl border border-[#D9E1EC] hover:border-[#1D395D] transition-all cursor-pointer group space-y-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-blue-100 text-blue-800 rounded-full border border-blue-200">
                Trámites Pendientes
              </span>
              <GraduationCap className="w-4 h-4 text-[#1D395D]" />
            </div>
            <div>
              <span className="text-xl font-black text-[#0E1B3A] block">
                {filteredMetrics.casosAcademicos} Casos
              </span>
              <p className="text-xs font-bold text-[#1D395D] mt-0.5">
                Trámites académicos requeridos
              </p>
              <p className="text-[11px] text-[#5D6B82] mt-1 leading-tight">
                Convalidaciones y homologaciones demoradas por encima del límite.
              </p>
            </div>
            <div className="pt-2 border-t border-[#EEF2F7] text-[11px] font-bold text-[#1D395D] flex items-center justify-between group-hover:translate-x-1 transition-transform">
              <span>Abrir Cuellos de Botella</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 4 */}
          <div
            onClick={() => onNavigateView('documental')}
            className="p-4 bg-[#F5F7FA] hover:bg-white rounded-xl border border-[#D9E1EC] hover:border-[#1D395D] transition-all cursor-pointer group space-y-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-slate-200 text-slate-800 rounded-full border border-slate-300">
                Expedientes
              </span>
              <FileText className="w-4 h-4 text-[#5D6B82]" />
            </div>
            <div>
              <span className="text-xl font-black text-[#0E1B3A] block">
                {filteredMetrics.docIncompleta} Expedientes
              </span>
              <p className="text-xs font-bold text-[#1D395D] mt-0.5">
                Documentación incompleta
              </p>
              <p className="text-[11px] text-[#5D6B82] mt-1 leading-tight">
                Requisitos esenciales pendientes de verificación o legalización.
              </p>
            </div>
            <div className="pt-2 border-t border-[#EEF2F7] text-[11px] font-bold text-[#1D395D] flex items-center justify-between group-hover:translate-x-1 transition-transform">
              <span>Abrir Documentación</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: REPORTE GERENCIAL                                                  */}
      {/* ========================================================================= */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#D9E1EC] space-y-5 relative">
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#1D395D] text-white rounded-xl">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0E1B3A]">Generar Reporte Gerencial</h3>
                  <p className="text-xs text-[#5D6B82]">Configure los parámetros del informe gerencial consolidado</p>
                </div>
              </div>
              <button
                onClick={() => setIsReportModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-[#EEF2F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!generatedReport ? (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#0E1B3A] mb-1">Gestión</label>
                    <select
                      value={selectedGestion}
                      onChange={(e) => setSelectedGestion(e.target.value)}
                      className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
                    >
                      <option value="2026-I">Gestión 2026-I</option>
                      <option value="2025-II">Gestión 2025-II</option>
                      <option value="2025-I">Gestión 2025-I</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#0E1B3A] mb-1">Periodo</label>
                    <select
                      value={selectedPeriodo}
                      onChange={(e) => setSelectedPeriodo(e.target.value)}
                      className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
                    >
                      <option value="Actual">Periodo Actual</option>
                      <option value="Trimestre anterior">vs. Trimestre Anterior</option>
                      <option value="Año anterior">vs. Año Anterior</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#0E1B3A] mb-1">Programa Académico</label>
                  <select
                    value={selectedPrograma}
                    onChange={(e) => setSelectedPrograma(e.target.value)}
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A]"
                  >
                    <option value="Todos">Todos los Programas</option>
                    <option value="Maestría en Administración de Empresas (MBA)">Maestría en Adm. de Empresas (MBA)</option>
                    <option value="Diplomado en Derecho Administrativo">Diplomado en Derecho Administrativo</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#0E1B3A] mb-2">Indicadores Módulos a Incluir:</label>
                  <div className="space-y-2 bg-[#F5F7FA] p-3 rounded-xl border border-[#D9E1EC]">
                    {[
                      { id: 'admisiones', label: 'Módulo de Admisiones y Captación' },
                      { id: 'academico', label: 'Seguimiento Académico y Rendimiento' },
                      { id: 'financiero', label: 'Situación Financiera y Morosidad' },
                      { id: 'riesgoDesercion', label: 'Algoritmo y Matriz de Riesgo de Deserción' },
                      { id: 'documentacion', label: 'Verificación Documental y Expedientes' },
                    ].map((mod) => (
                      <label key={mod.id} className="flex items-center gap-2.5 font-semibold text-[#0E1B3A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={reportModules[mod.id]}
                          onChange={(e) => setReportModules({ ...reportModules, [mod.id]: e.target.checked })}
                          className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4 cursor-pointer"
                        />
                        <span>{mod.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#EEF2F7]">
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="px-4 py-2 font-bold text-slate-600 hover:bg-[#EEF2F7] rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateSimulatedReport}
                    className="px-5 py-2 font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all active:scale-95 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#F0DD00]" />
                    Generar Reporte Simulado
                  </button>
                </div>
              </div>
            ) : (
              /* Report Preview State */
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Informe Gerencial Generado Satisfactoriamente</span>
                  </div>
                  <p className="text-emerald-800 text-[11px] leading-relaxed">
                    Resumen consolidado generado para la <strong>Gestión {selectedGestion}</strong> ({selectedPrograma}). Incluye métricas ejecutivas de admisiones, permanencia, estado financiero y alertas estratégicas.
                  </p>
                </div>

                <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-2">
                  <h4 className="font-bold text-[#0E1B3A] uppercase tracking-wider text-[11px]">Resumen Ejecutivo del Reporte:</h4>
                  <ul className="space-y-1 text-[#5D6B82] list-disc list-inside text-[11px]">
                    <li><strong>Estudiantes Activos:</strong> {filteredMetrics.estudiantesActivos} matriculados</li>
                    <li><strong>Nuevas Admisiones:</strong> {filteredMetrics.nuevasAdmisiones} postulantes convertidos ({filteredMetrics.tasaConversion}% tasa de conversión)</li>
                    <li><strong>Riesgo de Deserción:</strong> {filteredMetrics.riesgoDesercion} casos de atención crítica</li>
                    <li><strong>Mora Financiera &gt;60d:</strong> {filteredMetrics.riesgoFinanciero} estudiantes registrados</li>
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2F7]">
                  <button
                    onClick={() => setGeneratedReport(false)}
                    className="text-xs text-[#1D395D] font-bold hover:underline"
                  >
                    ← Modificar parámetros
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setReportToast('Descarga simulada de informe PDF iniciada.');
                        setIsReportModalOpen(false);
                      }}
                      className="px-3 py-2 bg-[#1D395D] text-white font-bold rounded-xl flex items-center gap-1.5 hover:bg-[#2D4F7D] active:scale-95"
                    >
                      <Download className="w-3.5 h-3.5 text-[#F0DD00]" />
                      Descargar PDF Simulado
                    </button>
                    <button
                      onClick={() => {
                        setReportToast('Exportación simulada de datos Excel iniciada.');
                        setIsReportModalOpen(false);
                      }}
                      className="px-3 py-2 bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5 hover:bg-emerald-800 active:scale-95"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Excel Simulado
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
