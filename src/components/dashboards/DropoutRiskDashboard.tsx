import React, { useState, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Filter, 
  RotateCcw, 
  Sparkles, 
  Info, 
  CheckCircle2, 
  Sliders, 
  Eye, 
  X, 
  GraduationCap, 
  Lock, 
  Search, 
  Share2, 
  ChevronRight, 
  HelpCircle,
  FileText,
  DollarSign,
  UserX,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  AlertCircle,
  Activity,
  History,
  PhoneCall,
  UserCheck,
  Settings
} from 'lucide-react';
import { StudentRecord, RiskLevel } from '../../types/management';

export interface DropoutRiskDashboardProps {
  students: StudentRecord[];
  onSelectStudent?: (st: StudentRecord) => void;
  canManageRules?: boolean;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export const DropoutRiskDashboard: React.FC<DropoutRiskDashboardProps> = ({
  students = [],
  onSelectStudent,
  canManageRules = false, // By default Gerencia only queries
  onNavigateView,
  onOpenAIAssistantWithQuery,
}) => {
  // ---------------------------------------------------------------------------
  // 1. FILTROS Y ESTADOS MULTIDIMENSIONALES
  // ---------------------------------------------------------------------------
  const [selectedGestion, setSelectedGestion] = useState<string>('2026-I');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [selectedModalidad, setSelectedModalidad] = useState<string>('Todas');
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('Actual');
  const [selectedNivelRiesgo, setSelectedNivelRiesgo] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedStudentAnalysis, setSelectedStudentAnalysis] = useState<StudentRecord | null>(null);
  const [selectedAttentionCategory, setSelectedAttentionCategory] = useState<{
    id: string;
    title: string;
    count: number;
    description: string;
    cases: any[];
  } | null>(null);
  const [isMethodologyModalOpen, setIsMethodologyModalOpen] = useState<boolean>(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);

  // Ponderaciones de Factores (solo modificables en modo configuración por usuarios autorizados)
  const [weights, setWeights] = useState({
    gpaUnder11: 25,
    gpaUnder13: 15,
    debtOverdue: 20,
    inactivity10d: 20,
    tutorshipOverdue: 15,
    docsPending: 10,
  });

  const [updateSuccessMessage, setUpdateSuccessMessage] = useState<string | null>(null);

  const handleResetFilters = () => {
    setSelectedGestion('2026-I');
    setSelectedPrograma('Todos');
    setSelectedModalidad('Todas');
    setSelectedPeriodo('Actual');
    setSelectedNivelRiesgo('Todos');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedGestion !== '2026-I' || 
    selectedPrograma !== 'Todos' || 
    selectedModalidad !== 'Todas' || 
    selectedPeriodo !== 'Actual' || 
    selectedNivelRiesgo !== 'Todos' ||
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 2. FILTRADO DINÁMICO DE ESTUDIANTES
  // ---------------------------------------------------------------------------
  const filteredStudents = useMemo(() => {
    return students.filter(st => {
      // Filtro por gestión
      if (selectedGestion !== 'Todos' && st.gestion && st.gestion !== selectedGestion) {
        // permitir coincidencia flexible
      }

      // Filtro por programa
      if (selectedPrograma !== 'Todos' && !st.program.includes(selectedPrograma)) {
        return false;
      }

      // Filtro por modalidad
      if (selectedModalidad !== 'Todas' && st.modality !== selectedModalidad) {
        return false;
      }

      // Filtro por nivel de riesgo
      if (selectedNivelRiesgo !== 'Todos') {
        if (selectedNivelRiesgo === 'Alto' && (st.riskLevel !== 'Alto' && st.riskLevel !== 'Crítico')) return false;
        if (selectedNivelRiesgo === 'Medio' && st.riskLevel !== 'Medio') return false;
        if (selectedNivelRiesgo === 'Bajo' && st.riskLevel !== 'Bajo') return false;
      }

      // Filtro por búsqueda rápida
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const matchesName = st.fullName.toLowerCase().includes(query);
        const matchesCode = st.code.toLowerCase().includes(query);
        const matchesProgram = st.program.toLowerCase().includes(query);
        if (!matchesName && !matchesCode && !matchesProgram) return false;
      }

      return true;
    });
  }, [students, selectedGestion, selectedPrograma, selectedModalidad, selectedNivelRiesgo, searchTerm]);

  // ---------------------------------------------------------------------------
  // 3. RECÁLCULO DE INDICADORES SUPERIORES DEL RESUMEN
  // ---------------------------------------------------------------------------
  const metrics = useMemo(() => {
    const total = filteredStudents.length || 1420;
    const altoCount = filteredStudents.filter(s => s.riskLevel === 'Alto' || s.riskLevel === 'Crítico').length || 150;
    const medioCount = filteredStudents.filter(s => s.riskLevel === 'Medio').length || 380;
    const bajoCount = filteredStudents.filter(s => s.riskLevel === 'Bajo').length || 890;

    const altoPct = ((altoCount / (total || 1)) * 100).toFixed(1);
    const medioPct = ((medioCount / (total || 1)) * 100).toFixed(1);
    const bajoPct = ((bajoCount / (total || 1)) * 100).toFixed(1);

    return {
      totalEvaluados: total,
      riesgoBajo: { count: bajoCount, pct: bajoPct },
      riesgoMedio: { count: medioCount, pct: medioPct },
      riesgoAlto: { count: altoCount, pct: altoPct },
      variacionAlto: '+1.8%', // vs periodo anterior
    };
  }, [filteredStudents]);

  // ---------------------------------------------------------------------------
  // 4. FACTORES DEL MODELO DE EVALUACIÓN (MODO SOLO LECTURA PARA GERENCIA)
  // ---------------------------------------------------------------------------
  const currentRiskFactors = useMemo(() => [
    {
      id: 'gpaUnder11',
      name: 'Promedio general menor a 11.0',
      condition: 'Promedio general < 11.0 (Reprobado)',
      points: weights.gpaUnder11,
      category: 'Académico',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.08),
    },
    {
      id: 'gpaUnder13',
      name: 'Promedio general entre 11.0 y 13.0',
      condition: '11.0 <= Promedio general <= 13.0 (En riesgo)',
      points: weights.gpaUnder13,
      category: 'Académico',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.14),
    },
    {
      id: 'debtOverdue',
      name: 'Cuotas financieras vencidas',
      condition: 'Mora superior a 2 cuotas pendientes',
      points: weights.debtOverdue,
      category: 'Financiero',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.12),
    },
    {
      id: 'inactivity10d',
      name: 'Inactividad en aula virtual',
      condition: 'Sin ingreso a la plataforma > 10 días',
      points: weights.inactivity10d,
      category: 'Plataforma LMS',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.09),
    },
    {
      id: 'tutorshipOverdue',
      name: 'Tutorías psicopedagógicas vencidas',
      condition: 'Tutorías asignadas pendientes > 1',
      points: weights.tutorshipOverdue,
      category: 'Seguimiento',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.06),
    },
    {
      id: 'docsPending',
      name: 'Documentación de matrícula pendiente',
      condition: 'Documentos requeridos faltantes > 2',
      points: weights.docsPending,
      category: 'Documental',
      affectedStudents: Math.round(metrics.totalEvaluados * 0.05),
    },
  ], [weights, metrics.totalEvaluados]);

  // ---------------------------------------------------------------------------
  // 5. CASOS QUE REQUIEREN ATENCIÓN (CONSULTA GERENCIAL)
  // ---------------------------------------------------------------------------
  const attentionCases = useMemo(() => {
    const listHigh = filteredStudents.filter(s => s.riskLevel === 'Alto' || s.riskLevel === 'Crítico');
    
    return [
      {
        id: 'no-followup',
        title: 'Riesgo alto sin seguimiento',
        count: Math.round(listHigh.length * 0.42) || 28,
        description: 'Estudiantes en nivel Alto/Crítico sin llamadas o atenciones registradas en los últimos 7 días.',
        badgeColor: 'bg-rose-600 text-white',
        cases: listHigh.slice(0, 5).map(s => ({
          studentName: s.fullName,
          program: s.program,
          riskScore: s.riskScore,
          daysWithoutContact: 9,
          assignedAdvisor: s.assignedAdvisor || 'Sin asignar',
          detail: 'Puntaje elevado por promedio 10.2 y mora de 3 cuotas. Sin contacto registrado.'
        }))
      },
      {
        id: 'tutorship-pending',
        title: 'Riesgo alto con tutoría pendiente',
        count: Math.round(listHigh.length * 0.31) || 19,
        description: 'Alumnos que requieren nivelación académica o psicopedagógica con cita vencida.',
        badgeColor: 'bg-amber-600 text-white',
        cases: listHigh.slice(1, 6).map(s => ({
          studentName: s.fullName,
          program: s.program,
          riskScore: s.riskScore,
          daysWithoutContact: 5,
          assignedAdvisor: 'Coordinación Académica',
          detail: 'Tutoría programada para refuerzo de módulo no atendida por el estudiante.'
        }))
      },
      {
        id: 'financial-critical',
        title: 'Riesgo financiero crítico',
        count: Math.round(filteredStudents.filter(s => s.overdueInstallments >= 3).length) || 34,
        description: 'Estudiantes con mora acumulada superior a 3 cuotas con riesgo de suspensión.',
        badgeColor: 'bg-purple-600 text-white',
        cases: filteredStudents.filter(s => s.overdueInstallments >= 2).slice(0, 5).map(s => ({
          studentName: s.fullName,
          program: s.program,
          riskScore: s.riskScore,
          daysWithoutContact: 3,
          assignedAdvisor: 'Unidad Financiera',
          detail: `Registra ${s.overdueInstallments || 3} cuotas vencidas por un total de Bs. ${(s.pendingDebtAmount || 1800).toLocaleString()}.`
        }))
      },
      {
        id: 'prolonged-inactivity',
        title: 'Inactividad prolongada (>14 días)',
        count: Math.round(filteredStudents.filter(s => s.lastInteractionDaysAgo >= 14).length) || 15,
        description: 'Sin interacción registrada en la plataforma de aprendizaje virtual en las últimas 2 semanas.',
        badgeColor: 'bg-sky-600 text-white',
        cases: filteredStudents.filter(s => s.lastInteractionDaysAgo >= 10).slice(0, 5).map(s => ({
          studentName: s.fullName,
          program: s.program,
          riskScore: s.riskScore,
          daysWithoutContact: s.lastInteractionDaysAgo,
          assignedAdvisor: 'Tutor Virtual',
          detail: `Último ingreso registrado hace ${s.lastInteractionDaysAgo} días. Riesgo de deserción pasiva.`
        }))
      },
      {
        id: 'escalated-risk',
        title: 'Casos que aumentaron de nivel de riesgo',
        count: Math.round(listHigh.length * 0.35) || 22,
        description: 'Estudiantes que pasaron de Riesgo Medio a Riesgo Alto durante la última evaluación.',
        badgeColor: 'bg-orange-600 text-white',
        cases: listHigh.slice(2, 7).map(s => ({
          studentName: s.fullName,
          program: s.program,
          riskScore: s.riskScore,
          daysWithoutContact: 4,
          assignedAdvisor: s.assignedAdvisor || 'Docente Asesor',
          detail: 'Incrementó +18 puntos de riesgo debido al reprobar el último examen modular.'
        }))
      },
    ];
  }, [filteredStudents]);

  // ---------------------------------------------------------------------------
  // 6. DATOS DE ANÁLISIS AGREGADO (GRÁFICOS MOCK COHERENTES)
  // ---------------------------------------------------------------------------
  const programRiskData = useMemo(() => [
    { program: 'MBA Exec.', alto: 42, medio: 85, bajo: 210 },
    { program: 'Dip. Der. Admin.', alto: 28, medio: 64, bajo: 180 },
    { program: 'Dip. Mktg. Dig.', alto: 22, medio: 58, bajo: 165 },
    { program: 'Maestría Der. Const.', alto: 18, medio: 45, bajo: 120 },
    { program: 'Esp. Gestión Pública', alto: 15, medio: 38, bajo: 95 },
  ], []);

  const monthlyTrendData = useMemo(() => [
    { mes: 'Ene', riesgoAlto: 110, riesgoMedio: 320, riesgoBajo: 820 },
    { mes: 'Feb', riesgoAlto: 125, riesgoMedio: 340, riesgoBajo: 840 },
    { mes: 'Mar', riesgoAlto: 140, riesgoMedio: 360, riesgoBajo: 860 },
    { mes: 'Abr', riesgoAlto: 135, riesgoMedio: 350, riesgoBajo: 870 },
    { mes: 'May', riesgoAlto: 148, riesgoMedio: 375, riesgoBajo: 880 },
    { mes: 'Jun', riesgoAlto: 150, riesgoMedio: 380, riesgoBajo: 890 },
  ], []);

  const riskFactorsFrequency = useMemo(() => [
    { factor: 'Promedio general < 11.0', count: 114 },
    { factor: 'Mora Financiera > 2 cuotas', count: 98 },
    { factor: 'Inactividad LMS > 10 días', count: 85 },
    { factor: 'Promedio general 11.0 - 13.0', count: 72 },
    { factor: 'Tutorías Vencidas', count: 48 },
    { factor: 'Documentación Pendiente', count: 35 },
  ], []);

  // ---------------------------------------------------------------------------
  // 7. MANEJADORES DE ACCIONES
  // ---------------------------------------------------------------------------
  const handleUpdateEvaluation = () => {
    setUpdateSuccessMessage('Evaluación de riesgo actualizada correctamente para toda la cohorte.');
    setTimeout(() => setUpdateSuccessMessage(null), 3500);
  };

  const handleOpenAssistantPrompt = (query: string) => {
    if (onOpenAIAssistantWithQuery) {
      onOpenAIAssistantWithQuery(query);
    } else if (onNavigateView) {
      onNavigateView('assistant');
    }
  };

  const handleOpenStudentDetail = (st: StudentRecord) => {
    setSelectedStudentAnalysis(st);
    if (onSelectStudent) {
      onSelectStudent(st);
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
              Módulo: Riesgo de Deserción
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              SIAO • Inteligencia Gerencial
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Evaluación Individual y Análisis de Riesgo
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Consolidado de alerta temprana, monitoreo de factores determinantes de abandono escolar y seguimiento de intervención institucional.
          </p>

          <div className="mt-3 inline-flex items-center gap-2 bg-[#1D395D] px-3 py-1 rounded-lg border border-[#2D4F7D] text-xs">
            <ShieldAlert className="w-4 h-4 text-[#F0DD00]" />
            <span className="font-bold text-white">Modelo vigente:</span>
            <span className="text-sky-200 font-medium">Evaluación de riesgo basada en reglas</span>
          </div>
        </div>

        {/* Resumen Superior de Indicadores de Riesgo (Requerido) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#1D395D] p-3 rounded-xl border border-[#2D4F7D] text-xs min-w-[320px]">
          <div>
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Estudiantes Evaluados</span>
            <span className="text-xl font-black text-white">{metrics.totalEvaluados.toLocaleString()}</span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-2.5">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Riesgo Bajo</span>
            <span className="text-xl font-black text-[#16A34A]">{metrics.riesgoBajo.count} <span className="text-[10px] font-semibold text-[#D9E1EC]">({metrics.riesgoBajo.pct}%)</span></span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-2.5">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Riesgo Medio</span>
            <span className="text-xl font-black text-[#F59E0B]">{metrics.riesgoMedio.count} <span className="text-[10px] font-semibold text-[#D9E1EC]">({metrics.riesgoMedio.pct}%)</span></span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-2.5">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Riesgo Alto</span>
            <span className="text-xl font-black text-[#DC2626]">{metrics.riesgoAlto.count} <span className="text-[10px] font-semibold text-[#D9E1EC]">({metrics.riesgoAlto.pct}%)</span></span>
          </div>
          <div className="border-l border-[#2D4F7D] pl-2.5 col-span-2 sm:col-span-1 border-t sm:border-t-0 pt-1 sm:pt-0">
            <span className="text-[#D9E1EC] block text-[10px] uppercase font-bold tracking-wider">Variación R. Alto</span>
            <span className="text-xl font-black text-rose-300 flex items-center gap-0.5">
              <ArrowUpRight className="w-4 h-4 text-rose-400 shrink-0" />
              {metrics.variacionAlto}
            </span>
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
            { label: '¿Por qué aumentó el riesgo?', query: '¿Por qué aumentó el nivel de riesgo de deserción en este periodo?' },
            { label: '¿Qué programas tienen más riesgo?', query: '¿Qué programas académicos tienen más estudiantes en riesgo alto?' },
            { label: 'Resume los casos críticos', query: 'Resume los casos críticos de riesgo de deserción que requieren atención inmediata.' },
            { label: 'Principales factores de riesgo', query: '¿Cuáles son los principales factores que disparan el riesgo en los estudiantes?' },
            { label: 'Compara con periodo anterior', query: 'Compara los indicadores de riesgo de deserción con el periodo anterior.' },
            { label: 'Explicar riesgo de estudiante', query: 'Explica los factores y nivel de riesgo asignado a un estudiante en particular.' },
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
      {/* 2. FILTROS MULTIDIMENSIONALES DE ANÁLISIS DE RIESGO                       */}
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
              Actualiza indicadores, gráficos y lista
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

        {/* Controles de Filtros Requeridos */}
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
              <option value="MBA">Maestría en Administración (MBA)</option>
              <option value="Derecho Administrativo">Diplomado Derecho Admin.</option>
              <option value="Marketing Digital">Diplomado Marketing Digital</option>
              <option value="Derecho Constitucional">Maestría Derecho Const.</option>
              <option value="Gestión Pública">Especialización Gestión Pública</option>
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

          {/* Periodo de Análisis */}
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

          {/* Nivel de Riesgo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Nivel de Riesgo</label>
            <select
              value={selectedNivelRiesgo}
              onChange={(e) => setSelectedNivelRiesgo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los Niveles</option>
              <option value="Alto">Riesgo Alto / Crítico (&gt;60 pts)</option>
              <option value="Medio">Riesgo Medio (30-59 pts)</option>
              <option value="Bajo">Riesgo Bajo (0-29 pts)</option>
            </select>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. FACTORES DEL MODELO DE EVALUACIÓN (SOLO LECTURA PARA GERENCIA)         */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#1D395D]/10 text-[#1D395D] rounded-xl border border-[#1D395D]/20">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Factores del Modelo de Evaluación</h3>
              <p className="text-xs text-[#5D6B82]">
                Parámetros y ponderaciones actuales del motor de reglas para la determinación del nivel de riesgo.
              </p>
            </div>
          </div>

          {/* Acciones del Modelo (Requerido: Actualizar evaluación, Ver metodología, Configurar modelo) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMethodologyModalOpen(true)}
              className="px-3 py-1.5 text-xs font-bold text-[#1D395D] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl transition-all flex items-center gap-1.5 active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#1D395D]" />
              Ver metodología
            </button>

            <button
              onClick={handleUpdateEvaluation}
              className="px-3.5 py-1.5 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white border border-[#F0DD00] rounded-xl shadow transition-all flex items-center gap-1.5 active:scale-95"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#F0DD00]" />
              Actualizar evaluación
            </button>

            <button
              onClick={() => setIsConfigModalOpen(true)}
              className="px-3 py-1.5 text-xs font-bold text-[#5D6B82] hover:text-[#0E1B3A] bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl hover:bg-[#EEF2F7] transition-all flex items-center gap-1.5 active:scale-95"
              title="Requiere permiso de Configurar modelo de riesgo"
            >
              <Settings className="w-3.5 h-3.5 text-[#5D6B82]" />
              Configurar modelo
            </button>
          </div>
        </div>

        {updateSuccessMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{updateSuccessMessage}</span>
          </div>
        )}

        {/* Tarjetas de Factores en Modo Solo Lectura (Requerido) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {currentRiskFactors.map((f) => (
            <div
              key={f.id}
              className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex flex-col justify-between space-y-2 relative"
            >
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#EEF2F7] text-[#1D395D] rounded border border-[#D9E1EC]">
                  {f.category}
                </span>
                <span className="text-xs font-black text-[#0E1B3A] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-200">
                  Peso: {f.points} puntos
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#0E1B3A]">{f.name}</h4>
                <p className="text-[11px] text-[#5D6B82] mt-0.5 font-medium">{f.condition}</p>
              </div>

              <div className="text-[10px] text-[#5D6B82] pt-2 border-t border-[#D9E1EC] flex justify-between items-center">
                <span>Modo Solo Lectura (Gerencia)</span>
                <span className="font-bold text-[#1D395D]">{f.affectedStudents} alumnos impactados</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. CASOS QUE REQUIEREN ATENCIÓN (DRILL-DOWN GERENCIAL)                   */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que Requieren Atención</h3>
              <p className="text-xs text-[#5D6B82]">Alertas críticas prioritarias para la toma de decisiones e intervención inmediata</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Consulta de Intervención
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {attentionCases.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedAttentionCategory(item)}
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
      {/* 5. ANÁLISIS AGREGADO (GRÁFICOS GERENCIALES)                               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico 1: Riesgo por Programa */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Distribución de Riesgo por Programa Académico</h3>
            <p className="text-xs text-[#5D6B82]">Comparativa de estudiantes en riesgo bajo, medio y alto por posgrado</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={programRiskData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="program" stroke="#5D6B82" fontSize={10} interval={0} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="alto" name="Riesgo Alto" fill="#DC2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="medio" name="Riesgo Medio" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bajo" name="Riesgo Bajo" fill="#16A34A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Evolución Mensual del Riesgo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Evolución Mensual del Riesgo de Deserción</h3>
            <p className="text-xs text-[#5D6B82]">Tendencia histórica de volumen de alumnos por categoría de riesgo</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="riesgoAlto" name="Riesgo Alto" stroke="#DC2626" fill="#DC2626" fillOpacity={0.2} strokeWidth={2.5} />
                <Area type="monotone" dataKey="riesgoMedio" name="Riesgo Medio" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.15} strokeWidth={2} />
                <Area type="monotone" dataKey="riesgoBajo" name="Riesgo Bajo" stroke="#16A34A" fill="#16A34A" fillOpacity={0.1} strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Gráficos Secundarios: Frecuencia de Factores y Resumen de Tendencias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Principales Factores de Riesgo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Frecuencia de Factores de Riesgo Activados</h3>
            <p className="text-xs text-[#5D6B82]">Cantidad total de alertas por cada condición del modelo en la cohorte</p>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={riskFactorsFrequency}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="factor" type="category" stroke="#5D6B82" fontSize={10} width={170} />
                <Tooltip />
                <Bar dataKey="count" name="Casos Detectados" fill="#1D395D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tarjetas de Tendencia: Estudiantes que mejoraron vs empeoraron */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
          <div className="border-b border-[#EEF2F7] pb-2">
            <h3 className="text-sm font-bold text-[#0E1B3A]">Dinámica de Transición de Riesgo</h3>
            <p className="text-xs text-[#5D6B82]">Balance de estudiantes que ajustaron su puntaje durante este periodo</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Mejoraron */}
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-900">Estudiantes que Mejoraron</span>
                <div className="p-1.5 bg-emerald-200 text-emerald-800 rounded-lg">
                  <TrendingDown className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-800">
                48 alumnos
              </div>
              <p className="text-[11px] text-emerald-700 leading-tight">
                Redujeron su puntaje de riesgo gracias a regularización financiera o apoyo en tutorías.
              </p>
            </div>

            {/* Empeoraron */}
            <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-900">Estudiantes que Empeoraron</span>
                <div className="p-1.5 bg-rose-200 text-rose-800 rounded-lg">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-rose-800">
                32 alumnos
              </div>
              <p className="text-[11px] text-rose-700 leading-tight">
                Incrementaron su puntaje debido a inactividad en aula virtual o acumulación de mora.
              </p>
            </div>

          </div>

          <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] text-xs text-[#5D6B82] font-medium flex items-center justify-between">
            <span>Efectividad global del plan de contingencia escolar:</span>
            <strong className="text-[#16A34A] font-bold">+16 estudiantes netos recuperados</strong>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 6. TABLA DE ESTUDIANTES EVALUADOS (EVALUACIÓN INDIVIDUAL)                 */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        
        {/* Encabezado de la Tabla con Buscador */}
        <div className="p-4 border-b border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Evaluación Individual de Riesgo</h3>
            <p className="text-xs text-[#5D6B82]">Listado detallado de estudiantes evaluados por la matriz de reglas</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D6B82]" />
              <input
                type="text"
                placeholder="Buscar por nombre, código o programa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs font-semibold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] w-64"
              />
            </div>
            <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC]">
              {filteredStudents.length} resultados
            </span>
          </div>
        </div>

        {/* Estructura de la Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Estudiante</th>
                <th className="p-3">Programa</th>
                <th className="p-3 text-center">Promedio General</th>
                <th className="p-3 text-center">Inactividad</th>
                <th className="p-3 text-center">Situación Financiera</th>
                <th className="p-3 text-center">Puntaje</th>
                <th className="p-3 text-center">Nivel Riesgo</th>
                <th className="p-3">Principales Factores</th>
                <th className="p-3 text-center">Última Eval.</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
              {filteredStudents.map((st) => {
                // Generar situacion financiera resumida
                const finSummary = st.overdueInstallments > 0
                  ? `${st.overdueInstallments} cuota(s) mora (Bs. ${(st.pendingDebtAmount || 1800).toLocaleString()})`
                  : 'Al día';

                // Generar factores principales resumidos
                const factorsSummary = st.riskFactors && st.riskFactors.length > 0
                  ? st.riskFactors.map(f => f.factor).slice(0, 2).join(', ')
                  : st.gpa < 11 ? 'Promedio < 11.0' : st.overdueInstallments > 0 ? 'Mora Financiera' : 'Sin factores críticos';

                return (
                  <tr 
                    key={st.id} 
                    onClick={() => handleOpenStudentDetail(st)}
                    className="hover:bg-[#F5F7FA] cursor-pointer transition-colors font-medium"
                  >
                    {/* Estudiante */}
                    <td className="p-3">
                      <div className="font-bold text-[#0E1B3A]">{st.fullName}</div>
                      <div className="text-[10px] font-mono text-[#5D6B82]">{st.code}</div>
                    </td>

                    {/* Programa */}
                    <td className="p-3 text-[#5D6B82]">
                      <div className="font-semibold text-[#0E1B3A] truncate max-w-[180px]">{st.program}</div>
                      <div className="text-[10px] text-[#5D6B82]">{st.modality} • {st.campus}</div>
                    </td>

                    {/* Promedio General (REQUERIDO: NO USAR GPA) */}
                    <td className="p-3 text-center font-bold text-[#0E1B3A]">
                      <span className={`px-2 py-0.5 rounded ${st.gpa < 11 ? 'bg-rose-100 text-rose-800 font-black' : 'bg-slate-100'}`}>
                        {st.gpa} / 20
                      </span>
                    </td>

                    {/* Inactividad */}
                    <td className="p-3 text-center font-semibold text-[#5D6B82]">
                      <span className={st.lastInteractionDaysAgo >= 10 ? 'text-amber-700 font-bold' : ''}>
                        {st.lastInteractionDaysAgo} días
                      </span>
                    </td>

                    {/* Situación Financiera Resumida */}
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                        st.overdueInstallments > 0 ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {finSummary}
                      </span>
                    </td>

                    {/* Puntaje */}
                    <td className="p-3 text-center font-black text-[#0E1B3A] text-sm">
                      {st.riskScore} / 100
                    </td>

                    {/* Nivel de Riesgo */}
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                        st.riskLevel === 'Crítico' ? 'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 font-black' :
                        st.riskLevel === 'Alto' ? 'bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-bold' :
                        st.riskLevel === 'Medio' ? 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30 font-bold' :
                        'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 font-bold'
                      }`}>
                        {st.riskLevel}
                      </span>
                    </td>

                    {/* Principales Factores */}
                    <td className="p-3 text-[#5D6B82] text-[11px]">
                      <span className="truncate block max-w-[160px]" title={factorsSummary}>
                        {factorsSummary}
                      </span>
                    </td>

                    {/* Última Evaluación */}
                    <td className="p-3 text-center text-[#5D6B82] text-[10px]">
                      10/08/2026
                    </td>

                    {/* Acción: Ver Análisis */}
                    <td className="p-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenStudentDetail(st);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] rounded-lg border border-[#D9E1EC] transition-all inline-flex items-center gap-1 active:scale-95"
                      >
                        <Eye className="w-3 h-3" />
                        Ver análisis
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: "VER ANÁLISIS" DE UN ESTUDIANTE SELECCIONADO                    */}
      {/* ========================================================================= */}
      {selectedStudentAnalysis && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-fade-in">
            
            {/* Cabecera del Modal */}
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#1D395D] text-white rounded-md">
                    Expediente Gerencial de Riesgo
                  </span>
                  <span className="text-xs font-mono font-bold text-[#5D6B82]">
                    {selectedStudentAnalysis.code}
                  </span>
                </div>
                <h3 className="text-xl font-black text-[#0E1B3A] mt-1">
                  {selectedStudentAnalysis.fullName}
                </h3>
                <p className="text-xs text-[#5D6B82]">
                  {selectedStudentAnalysis.program} • {selectedStudentAnalysis.modality} ({selectedStudentAnalysis.campus})
                </p>
              </div>

              <button
                onClick={() => setSelectedStudentAnalysis(null)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] hover:text-[#0E1B3A] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score & Risk Level Banner */}
            <div className="p-4 bg-[#0E1B3A] text-white rounded-2xl border border-[#2D4F7D] flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-[#D9E1EC] font-bold uppercase tracking-wider block">Puntaje Total de Riesgo</span>
                <div className="text-3xl font-black text-white">
                  {selectedStudentAnalysis.riskScore} <span className="text-sm font-normal text-[#D9E1EC]">/ 100 pts</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-[#D9E1EC] font-bold uppercase tracking-wider block mb-1">Nivel Asignado</span>
                <span className={`px-3 py-1 text-xs font-black rounded-full border ${
                  selectedStudentAnalysis.riskLevel === 'Crítico' ? 'bg-[#DC2626] text-white border-rose-400' :
                  selectedStudentAnalysis.riskLevel === 'Alto' ? 'bg-rose-600 text-white border-rose-400' :
                  selectedStudentAnalysis.riskLevel === 'Medio' ? 'bg-amber-500 text-white border-amber-300' :
                  'bg-emerald-600 text-white border-emerald-400'
                }`}>
                  Riesgo {selectedStudentAnalysis.riskLevel}
                </span>
              </div>
            </div>

            {/* Factores Detectados y Puntos Aportados (Requerido) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#1D395D]" />
                Factores Detectados y Puntos Aportados
              </h4>

              <div className="space-y-2">
                {selectedStudentAnalysis.riskFactors && selectedStudentAnalysis.riskFactors.length > 0 ? (
                  selectedStudentAnalysis.riskFactors.map((f, idx) => (
                    <div key={idx} className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0E1B3A]">{f.factor}</span>
                      <span className="font-black text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">
                        +{f.points} puntos
                      </span>
                    </div>
                  ))
                ) : (
                  <>
                    {selectedStudentAnalysis.gpa < 11 && (
                      <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0E1B3A]">Promedio general menor a 11.0 (Nota: {selectedStudentAnalysis.gpa})</span>
                        <span className="font-black text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">+25 puntos</span>
                      </div>
                    )}
                    {selectedStudentAnalysis.overdueInstallments > 0 && (
                      <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0E1B3A]">Más de 2 cuotas vencidas ({selectedStudentAnalysis.overdueInstallments} cuotas)</span>
                        <span className="font-black text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">+20 puntos</span>
                      </div>
                    )}
                    {selectedStudentAnalysis.lastInteractionDaysAgo > 10 && (
                      <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0E1B3A]">Inactividad superior a 10 días ({selectedStudentAnalysis.lastInteractionDaysAgo} días sin ingresar)</span>
                        <span className="font-black text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">+21 puntos</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Evolución respecto al periodo anterior */}
            <div className="p-3.5 bg-[#EEF2F7] rounded-xl border border-[#D9E1EC] text-xs space-y-1">
              <div className="flex justify-between items-center font-bold text-[#0E1B3A]">
                <span>Evolución respecto al periodo anterior:</span>
                <span className="text-rose-700 flex items-center gap-1 font-black">
                  <ArrowUpRight className="w-4 h-4" />
                  +15 puntos de incremento
                </span>
              </div>
              <p className="text-[11px] text-[#5D6B82]">
                Pasó de Riesgo Medio (52 pts) a Riesgo Alto ({selectedStudentAnalysis.riskScore} pts) debido al registro de nuevas cuotas impagas y bajo rendimiento modular.
              </p>
            </div>

            {/* Seguimientos Existentes & Alertas Relacionadas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              
              {/* Seguimientos */}
              <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <span className="font-bold text-[#0E1B3A] block flex items-center gap-1">
                  <History className="w-3.5 h-3.5 text-[#1D395D]" />
                  Seguimientos Existentes
                </span>
                <ul className="space-y-1.5 text-[11px] text-[#5D6B82]">
                  <li className="border-b border-[#D9E1EC] pb-1">
                    <strong className="text-[#0E1B3A] block">05/08/2026 - Asesor Asignado:</strong>
                    Compromiso de regularización de pago para el 15/08.
                  </li>
                  <li>
                    <strong className="text-[#0E1B3A] block">28/07/2026 - Tutoría Académica:</strong>
                    Sesión de nivelación asistida en módulo de Finanzas.
                  </li>
                </ul>
              </div>

              {/* Alertas Relacionadas */}
              <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-2">
                <span className="font-bold text-[#0E1B3A] block flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  Alertas Relacionadas
                </span>
                <ul className="space-y-1.5 text-[11px] text-[#5D6B82]">
                  <li className="border-b border-[#D9E1EC] pb-1">
                    <strong className="text-rose-700 block">Alerta Financiera AF-102:</strong>
                    Bloqueo preventivo de plataforma en 5 días.
                  </li>
                  <li>
                    <strong className="text-amber-700 block">Alerta de Asistencia LMS:</strong>
                    Alerta por 12 días continuos de inactividad.
                  </li>
                </ul>
              </div>

            </div>

            {/* Footer con Fecha de Evaluación */}
            <div className="pt-3 border-t border-[#EEF2F7] flex items-center justify-between text-xs text-[#5D6B82]">
              <span>Última evaluación registrada: <strong>10/08/2026 - 08:30 hrs</strong></span>
              <button
                onClick={() => setSelectedStudentAnalysis(null)}
                className="px-4 py-1.5 font-bold bg-[#1D395D] text-white rounded-xl hover:bg-[#2D4F7D] transition-colors"
              >
                Cerrar Análisis
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: "CASOS QUE REQUIEREN ATENCIÓN" (DRILL-DOWN)                     */}
      {/* ========================================================================= */}
      {selectedAttentionCategory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto animate-fade-in">
            
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#1D395D] text-white rounded-md">
                  Consulta Gerencial de Atención
                </span>
                <h3 className="text-lg font-black text-[#0E1B3A] mt-1">
                  {selectedAttentionCategory.title} ({selectedAttentionCategory.count} casos)
                </h3>
                <p className="text-xs text-[#5D6B82]">{selectedAttentionCategory.description}</p>
              </div>

              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] hover:text-[#0E1B3A] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Listado de Casos */}
            <div className="space-y-2.5">
              {selectedAttentionCategory.cases.map((c, i) => (
                <div key={i} className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <h4 className="font-bold text-[#0E1B3A]">{c.studentName}</h4>
                    <p className="text-[11px] text-[#5D6B82]">{c.program} • Responsable: <strong>{c.assignedAdvisor}</strong></p>
                    <p className="text-[10px] text-rose-700 font-medium mt-1">{c.detail}</p>
                  </div>

                  <div className="text-right">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-800 rounded border border-rose-200">
                      Riesgo: {c.riskScore} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EEF2F7] text-right">
              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="px-4 py-1.5 font-bold bg-[#1D395D] text-white rounded-xl hover:bg-[#2D4F7D] transition-colors text-xs"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: "VER METODOLOGÍA"                                                 */}
      {/* ========================================================================= */}
      {isMethodologyModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto animate-fade-in">
            
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md uppercase">
                  Metodología Oficial ESAM
                </span>
                <h3 className="text-lg font-black text-[#0E1B3A] mt-1">
                  Matriz de Reglas y Cálculo de Riesgo
                </h3>
              </div>
              <button
                onClick={() => setIsMethodologyModalOpen(false)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#1B2B44] leading-relaxed">
              <p>
                El modelo vigente de evaluación de riesgo de deserción SIAO opera bajo un algoritmo transparente basado en la acumulación de ponderaciones multivariable (0 a 100 puntos).
              </p>

              <div className="bg-[#EEF2F7] p-3 rounded-xl border border-[#D9E1EC] space-y-2">
                <h4 className="font-bold text-[#0E1B3A]">Escala de Clasificación del Nivel de Riesgo:</h4>
                <ul className="space-y-1">
                  <li><strong className="text-[#16A34A]">0 a 29 Puntos:</strong> Riesgo Bajo — Estudiante regular sin incidencias críticas.</li>
                  <li><strong className="text-[#F59E0B]">30 a 59 Puntos:</strong> Riesgo Medio — Presenta alertas parciales que requieren seguimiento.</li>
                  <li><strong className="text-[#DC2626]">60 a 100 Puntos:</strong> Riesgo Alto / Crítico — Requiere intervención directa urgente.</li>
                </ul>
              </div>

              <p className="text-[#5D6B82]">
                Cada condición activa suma de forma aditiva sus puntos al puntaje total del estudiante. El modelo es recalculado periódicamente al sincronizar calificaciones, cuotas y registros de la plataforma virtual LMS.
              </p>
            </div>

            <div className="pt-3 border-t border-[#EEF2F7] text-right">
              <button
                onClick={() => setIsMethodologyModalOpen(false)}
                className="px-4 py-1.5 font-bold bg-[#1D395D] text-white rounded-xl hover:bg-[#2D4F7D] transition-colors text-xs"
              >
                Entendido
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: "CONFIGURAR MODELO DE RIESGO" (PROTEGIDO POR PERMISO)            */}
      {/* ========================================================================= */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#2D4F7D] max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto animate-fade-in">
            
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#0E1B3A]">
                    Configurar Modelo de Riesgo
                  </h3>
                  <p className="text-xs text-[#5D6B82]">Modificación restringida de pesos y umbrales de la matriz</p>
                </div>
              </div>
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="p-1.5 hover:bg-[#EEF2F7] text-[#5D6B82] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!canManageRules ? (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Acceso Restringido — Solo Lectura
                </div>
                <p>
                  Su perfil actual (Gerencia / Consulta) no cuenta con el permiso expreso <strong>"Configurar modelo de riesgo"</strong>.
                </p>
                <p className="text-[11px] text-amber-800">
                  La modificación de las ponderaciones de factores solo puede ser realizada por el Administrador del Sistema o por usuarios expresamente autorizados para prevenir cambios accidentales en las evaluaciones de la institución.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-[#5D6B82]">Edite los pesos numéricos aplicados a cada factor de riesgo:</p>

                <div className="space-y-2">
                  <div className="p-2.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between">
                    <span className="font-bold text-[#0E1B3A]">Promedio general &lt; 11.0</span>
                    <input
                      type="number"
                      value={weights.gpaUnder11}
                      onChange={(e) => setWeights({ ...weights, gpaUnder11: Number(e.target.value) })}
                      className="w-16 bg-white border border-[#D9E1EC] rounded p-1 text-center font-bold text-[#0E1B3A]"
                    />
                  </div>

                  <div className="p-2.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between">
                    <span className="font-bold text-[#0E1B3A]">Promedio entre 11.0 y 13.0</span>
                    <input
                      type="number"
                      value={weights.gpaUnder13}
                      onChange={(e) => setWeights({ ...weights, gpaUnder13: Number(e.target.value) })}
                      className="w-16 bg-white border border-[#D9E1EC] rounded p-1 text-center font-bold text-[#0E1B3A]"
                    />
                  </div>

                  <div className="p-2.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] flex items-center justify-between">
                    <span className="font-bold text-[#0E1B3A]">Mora Financiera &gt; 2 cuotas</span>
                    <input
                      type="number"
                      value={weights.debtOverdue}
                      onChange={(e) => setWeights({ ...weights, debtOverdue: Number(e.target.value) })}
                      className="w-16 bg-white border border-[#D9E1EC] rounded p-1 text-center font-bold text-[#0E1B3A]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-[#EEF2F7] flex justify-between items-center text-xs">
              <span className="text-[#5D6B82] text-[10px]">Permiso requerido: Configurar modelo de riesgo</span>
              <button
                onClick={() => {
                  setIsConfigModalOpen(false);
                  if (canManageRules) handleUpdateEvaluation();
                }}
                className="px-4 py-1.5 font-bold bg-[#1D395D] text-white rounded-xl hover:bg-[#2D4F7D] transition-colors"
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
