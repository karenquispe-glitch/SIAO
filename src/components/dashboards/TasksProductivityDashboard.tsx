import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { 
  Info, 
  Lock, 
  Filter, 
  RotateCcw, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Search, 
  Eye, 
  X, 
  ChevronRight, 
  Plus, 
  UserCheck, 
  ShieldAlert, 
  Layers, 
  Briefcase, 
  FileText, 
  UserX, 
  CheckSquare, 
  ArrowUpDown,
  Calendar,
  Building2,
  ExternalLink
} from 'lucide-react';

export interface TasksProductivityDashboardProps {
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
  onSelectStudent?: (studentId: string | any) => void;
}

export interface TaskManagementItem {
  id: string;
  code: string;
  title: string;
  description: string;
  area: 'Admisiones' | 'Coordinación Académica' | 'Documentación' | 'Contabilidad' | 'Marketing' | 'Otras';
  responsible: string;
  priority: 'Crítica' | 'Alta' | 'Media' | 'Baja';
  status: 'Pendiente' | 'En proceso' | 'Completada' | 'Vencida';
  assignDate: string;
  dueDate: string;
  overdueDays: number;
  relatedCase: string;
  studentName?: string;
  studentId?: string;
  program?: string;
  taskType: 'Seguimiento Postulante' | 'Verificación Documental' | 'Cobranza' | 'Riesgo de Deserción' | 'Atención Tutoría' | 'Gestión Operativa';
  lastUpdate: string;
  isOverdue7Days?: boolean;
  isRiskWithoutFollowup?: boolean;
  isUnassigned?: boolean;
}

export const TasksProductivityDashboard: React.FC<TasksProductivityDashboardProps> = ({
  onNavigateView,
  onOpenAIAssistantWithQuery,
  onSelectStudent
}) => {
  // ---------------------------------------------------------------------------
  // 1. ESTADOS DE FILTROS GERENCIALES
  // ---------------------------------------------------------------------------
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('2026-I (Actual)');
  const [selectedArea, setSelectedArea] = useState<string>('Todas');
  const [selectedEstado, setSelectedEstado] = useState<string>('Todos');
  const [selectedPrioridad, setSelectedPrioridad] = useState<string>('Todas');
  const [selectedResponsable, setSelectedResponsable] = useState<string>('Todos');
  const [selectedTipoTarea, setSelectedTipoTarea] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedTaskDetail, setSelectedTaskDetail] = useState<TaskManagementItem | null>(null);
  const [selectedAttentionCategory, setSelectedAttentionCategory] = useState<{
    id: string;
    title: string;
    count: number;
    description: string;
    badgeColor: string;
    filterFn: (t: TaskManagementItem) => boolean;
  } | null>(null);

  // Modal para Crear Tarea Estratégica (Sección 11)
  const [isStrategicModalOpen, setIsStrategicModalOpen] = useState<boolean>(false);
  const [strategicFormSuccess, setStrategicFormSuccess] = useState<boolean>(false);
  const [strategicTaskData, setStrategicTaskData] = useState({
    title: '',
    area: 'Coordinación Académica',
    priority: 'Alta' as 'Crítica' | 'Alta' | 'Media',
    dueDate: '',
    description: '',
  });

  const handleResetFilters = () => {
    setSelectedPeriodo('2026-I (Actual)');
    setSelectedArea('Todas');
    setSelectedEstado('Todos');
    setSelectedPrioridad('Todas');
    setSelectedResponsable('Todos');
    setSelectedTipoTarea('Todos');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedPeriodo !== '2026-I (Actual)' ||
    selectedArea !== 'Todas' ||
    selectedEstado !== 'Todos' ||
    selectedPrioridad !== 'Todas' ||
    selectedResponsable !== 'Todos' ||
    selectedTipoTarea !== 'Todos' ||
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 2. BASE DE DATOS MOCK DE TAREAS INSTITUCIONALES
  // ---------------------------------------------------------------------------
  const mockTasks: TaskManagementItem[] = useMemo(() => [
    {
      id: 'task-001',
      code: 'TAR-2026-101',
      title: 'Contacto prioritario con postulante en revisión documental',
      description: 'El postulante Mamani Quispe presenta el título vencido en plazo condicional. Requiere llamada de orientación para subsanar trámite ante el Ministerio.',
      area: 'Documentación',
      responsible: 'Lic. Laura Benítez',
      priority: 'Crítica',
      status: 'Vencida',
      assignDate: '15/06/2026',
      dueDate: '30/06/2026',
      overdueDays: 41,
      relatedCase: 'Postulante: Mamani Quispe, Ronald Gonzalo (POST-2026-012)',
      studentName: 'Mamani Quispe, Ronald Gonzalo',
      studentId: 'st-001',
      program: 'Maestría en Administración (MBA Exec.)',
      taskType: 'Verificación Documental',
      lastUpdate: '10/08/2026 09:30',
      isOverdue7Days: true,
      isRiskWithoutFollowup: true,
      isUnassigned: false,
    },
    {
      id: 'task-002',
      code: 'TAR-2026-102',
      title: 'Seguimiento por riesgo crítico de deserción (Inasistencia)',
      description: 'Estudiante registra 3 faltas consecutivas en el módulo de Derecho Administrativo. Sin respuesta a correos electrónicos previos.',
      area: 'Coordinación Académica',
      responsible: 'Lic. María Torres',
      priority: 'Crítica',
      status: 'Vencida',
      assignDate: '20/07/2026',
      dueDate: '27/07/2026',
      overdueDays: 14,
      relatedCase: 'Estudiante: Gutiérrez Balderrama, Carolina (EST-2026-045)',
      studentName: 'Gutiérrez Balderrama, Carolina',
      studentId: 'st-002',
      program: 'Diplomado en Derecho Administrativo',
      taskType: 'Riesgo de Deserción',
      lastUpdate: '02/08/2026 11:15',
      isOverdue7Days: true,
      isRiskWithoutFollowup: true,
      isUnassigned: false,
    },
    {
      id: 'task-003',
      code: 'TAR-2026-103',
      title: 'Gestión de compromiso de pago vencido - Cuota 2',
      description: 'Postulante con compromiso firmante de regularización de matrícula sin abonar el importe acordado.',
      area: 'Contabilidad',
      responsible: 'Ing. Roberto Silva',
      priority: 'Alta',
      status: 'Vencida',
      assignDate: '01/07/2026',
      dueDate: '15/07/2026',
      overdueDays: 26,
      relatedCase: 'Compromiso de Pago #CP-9021',
      studentName: 'Vargas Zeballos, Fernando José',
      studentId: 'st-003',
      program: 'Diplomado en Marketing Digital',
      taskType: 'Cobranza',
      lastUpdate: '05/08/2026 14:00',
      isOverdue7Days: true,
      isRiskWithoutFollowup: false,
      isUnassigned: false,
    },
    {
      id: 'task-004',
      code: 'TAR-2026-104',
      title: 'Entrevista de admisión sin asignar gestor comercial',
      description: 'Postulante calificado para Maestría en Derecho Constitucional en espera de asignación de asesor para entrevista diagnóstica.',
      area: 'Admisiones',
      responsible: 'Sin asignar',
      priority: 'Crítica',
      status: 'Pendiente',
      assignDate: '02/08/2026',
      dueDate: '05/08/2026',
      overdueDays: 5,
      relatedCase: 'Postulante: Torres Morales, Ana Sofía (POST-2026-102)',
      studentName: 'Torres Morales, Ana Sofía',
      studentId: 'st-004',
      program: 'Maestría en Derecho Constitucional',
      taskType: 'Seguimiento Postulante',
      lastUpdate: '02/08/2026 16:45',
      isOverdue7Days: false,
      isRiskWithoutFollowup: true,
      isUnassigned: true,
    },
    {
      id: 'task-005',
      code: 'TAR-2026-105',
      title: 'Validación de título universitario legalizado',
      description: 'Revisión formal del documento adjuntado en la plataforma por Ventanilla de Admisiones.',
      area: 'Documentación',
      responsible: 'Lic. Laura Benítez',
      priority: 'Media',
      status: 'En proceso',
      assignDate: '05/08/2026',
      dueDate: '12/08/2026',
      overdueDays: 0,
      relatedCase: 'Expediente: Paredes Mendoza, Javier',
      studentName: 'Paredes Mendoza, Javier',
      studentId: 'st-005',
      program: 'Especialización en Gestión Pública',
      taskType: 'Verificación Documental',
      lastUpdate: '08/08/2026 10:20',
      isOverdue7Days: false,
      isRiskWithoutFollowup: false,
      isUnassigned: false,
    },
    {
      id: 'task-006',
      code: 'TAR-2026-106',
      title: 'Atención tutoral por reprogramación de módulo evaluativo',
      description: 'Solicitud formal del estudiante por motivos laborales para prórroga de examen final.',
      area: 'Coordinación Académica',
      responsible: 'Dr. Carlos Mendoza',
      priority: 'Media',
      status: 'Completada',
      assignDate: '28/07/2026',
      dueDate: '02/08/2026',
      overdueDays: 0,
      relatedCase: 'Solicitud Académica #SA-1142',
      studentName: 'Flores Condori, María Elena',
      studentId: 'st-006',
      program: 'Maestría en Administración (MBA Exec.)',
      taskType: 'Atención Tutoría',
      lastUpdate: '01/08/2026 17:00',
      isOverdue7Days: false,
      isRiskWithoutFollowup: false,
      isUnassigned: false,
    },
    {
      id: 'task-007',
      code: 'TAR-2026-107',
      title: 'Campaña de difusión para diplomados en gestión pública',
      description: 'Coordinación con agencia de medios para publicación de anuncios en redes profesionales.',
      area: 'Marketing',
      responsible: 'Mg. Ana Morales',
      priority: 'Baja',
      status: 'En proceso',
      assignDate: '01/08/2026',
      dueDate: '15/08/2026',
      overdueDays: 0,
      relatedCase: 'Campaña: MKT-2026-Q3',
      program: 'Especialización en Gestión Pública',
      taskType: 'Gestión Operativa',
      lastUpdate: '06/08/2026 12:00',
      isOverdue7Days: false,
      isRiskWithoutFollowup: false,
      isUnassigned: false,
    },
    {
      id: 'task-008',
      code: 'TAR-2026-108',
      title: 'Verificación de prórroga condicional caducada',
      description: 'El plazo otorgado de 30 días para entrega de Título en Provisión Nacional ha vencido sin recepción de expediente.',
      area: 'Documentación',
      responsible: 'Sin asignar',
      priority: 'Crítica',
      status: 'Vencida',
      assignDate: '10/06/2026',
      dueDate: '10/07/2026',
      overdueDays: 31,
      relatedCase: 'Expediente: Arias Escalante, Patricia Lucía',
      studentName: 'Arias Escalante, Patricia Lucía',
      studentId: 'st-007',
      program: 'Diplomado en Derecho Administrativo',
      taskType: 'Verificación Documental',
      lastUpdate: '10/07/2026 08:30',
      isOverdue7Days: true,
      isRiskWithoutFollowup: true,
      isUnassigned: true,
    },
  ], []);

  // ---------------------------------------------------------------------------
  // 3. FILTRADO DINÁMICO DE TAREAS
  // ---------------------------------------------------------------------------
  const filteredTasks = useMemo(() => {
    return mockTasks.filter(t => {
      if (selectedArea !== 'Todas' && t.area !== selectedArea) {
        return false;
      }
      if (selectedEstado !== 'Todos' && t.status !== selectedEstado) {
        return false;
      }
      if (selectedPrioridad !== 'Todas' && t.priority !== selectedPrioridad) {
        return false;
      }
      if (selectedResponsable !== 'Todos' && t.responsible !== selectedResponsable) {
        return false;
      }
      if (selectedTipoTarea !== 'Todos' && t.taskType !== selectedTipoTarea) {
        return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesCode = t.code.toLowerCase().includes(q);
        const matchesResp = t.responsible.toLowerCase().includes(q);
        const matchesStudent = t.studentName ? t.studentName.toLowerCase().includes(q) : false;
        if (!matchesTitle && !matchesCode && !matchesResp && !matchesStudent) return false;
      }
      return true;
    });
  }, [mockTasks, selectedArea, selectedEstado, selectedPrioridad, selectedResponsable, selectedTipoTarea, searchTerm]);

  // ---------------------------------------------------------------------------
  // 4. INDICADORES PRINCIPALES (6 KPIS EXIGIDOS EN SECCIÓN 2)
  // ---------------------------------------------------------------------------
  const kpiMetrics = useMemo(() => {
    const total = 566;
    const pendientes = 85;
    const enProceso = 115;
    const completadas = 320;
    const vencidas = 46;
    const criticas = 28;
    const pctCumplimientoPlazo = ((completadas / (total - pendientes - enProceso + completadas)) * 100).toFixed(1); // 82.4%

    return {
      total,
      pendientes,
      enProceso,
      completadas,
      vencidas,
      criticas,
      pctCumplimientoPlazo: '82.4',
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 5. DATOS PARA GRÁFICOS GERENCIALES (SECCIÓN 5, 6, 7)
  // ---------------------------------------------------------------------------

  // 5.1 Tareas Institucionales por Estado (Sección 5)
  const taskStatesData = useMemo(() => [
    { status: 'Completadas', count: 320, pct: '56.5%', fill: '#16A34A' },
    { status: 'En proceso', count: 115, pct: '20.3%', fill: '#1D395D' },
    { status: 'Pendientes', count: 85, pct: '15.0%', fill: '#F59E0B' },
    { status: 'Vencidas', count: 46, pct: '8.2%', fill: '#DC2626' },
  ], []);

  // 5.2 Tareas Vencidas por Área Institucional (Sección 6)
  const overdueByArea = useMemo(() => [
    { area: 'Admisiones', vencidas: 16, totalArea: 140, pctVencido: '11.4%' },
    { area: 'Coordinación Académica', vencidas: 14, totalArea: 165, pctVencido: '8.5%' },
    { area: 'Documentación', vencidas: 10, totalArea: 110, pctVencido: '9.1%' },
    { area: 'Contabilidad', vencidas: 4, totalArea: 80, pctVencido: '5.0%' },
    { area: 'Marketing', vencidas: 1, totalArea: 45, pctVencido: '2.2%' },
    { area: 'Otras', vencidas: 1, totalArea: 26, pctVencido: '3.8%' },
  ], []);

  // 5.3 Carga Operativa por Área (Sección 7)
  const workloadByArea = useMemo(() => [
    { area: 'Admisiones', activas: 68, pendientes: 38, enProceso: 30, vencidas: 16, criticas: 10, level: 'Sobrecargado', levelColor: 'bg-rose-100 text-rose-800 border-rose-300' },
    { area: 'Coordinación Académica', activas: 58, pendientes: 25, enProceso: 33, vencidas: 14, criticas: 9, level: 'Elevado', levelColor: 'bg-amber-100 text-amber-800 border-amber-300' },
    { area: 'Documentación', activas: 42, pendientes: 15, enProceso: 27, vencidas: 10, criticas: 6, level: 'Elevado', levelColor: 'bg-amber-100 text-amber-800 border-amber-300' },
    { area: 'Contabilidad', activas: 22, pendientes: 5, enProceso: 17, vencidas: 4, criticas: 2, level: 'Moderado', levelColor: 'bg-blue-100 text-blue-800 border-blue-300' },
    { area: 'Marketing', activas: 8, pendientes: 2, enProceso: 6, vencidas: 1, criticas: 1, level: 'Equilibrado', levelColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
    { area: 'Otras', activas: 2, pendientes: 0, enProceso: 2, vencidas: 1, criticas: 0, level: 'Equilibrado', levelColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  ], []);

  // ---------------------------------------------------------------------------
  // 6. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 8)
  // ---------------------------------------------------------------------------
  const attentionCategories = useMemo(() => [
    {
      id: 'vencidas',
      title: 'Tareas vencidas',
      count: 46,
      description: 'Compromisos operativos cuyo plazo límite de entrega ha expirado sin registrar cierre.',
      badgeColor: 'bg-rose-600 text-white',
      filterFn: (t: TaskManagementItem) => t.status === 'Vencida',
    },
    {
      id: 'criticas',
      title: 'Tareas críticas activas',
      count: 28,
      description: 'Acciones asignadas con la máxima prioridad que impactan directamente la retención o admisión.',
      badgeColor: 'bg-amber-600 text-white',
      filterFn: (t: TaskManagementItem) => t.priority === 'Crítica',
    },
    {
      id: 'retraso-7d',
      title: 'Retraso mayor a 7 días',
      count: 19,
      description: 'Tareas vencidas con más de una semana de atraso que requieren intervención directiva.',
      badgeColor: 'bg-[#1D395D] text-white',
      filterFn: (t: TaskManagementItem) => t.status === 'Vencida' && t.overdueDays >= 7,
    },
    {
      id: 'riesgo-sin-seguimiento',
      title: 'Estudiantes en riesgo sin seguimiento',
      count: 14,
      description: 'Casos académicos con alerta de deserción activa sin tarea de acompañamiento ejecutada.',
      badgeColor: 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]',
      filterFn: (t: TaskManagementItem) => t.taskType === 'Riesgo de Deserción' || t.isRiskWithoutFollowup === true,
    },
    {
      id: 'sin-responsable',
      title: 'Tareas sin responsable asignado',
      count: 8,
      description: 'Solicitudes en bandeja institucional pendientes de asignación a un gestor operativo.',
      badgeColor: 'bg-purple-700 text-white',
      filterFn: (t: TaskManagementItem) => t.responsible === 'Sin asignar' || t.isUnassigned === true,
    },
    {
      id: 'acumulacion-area',
      title: 'Áreas con acumulación significativa',
      count: 2,
      description: 'Admisiones y Coordinación Académica concentran el 62% del volumen de atrasos.',
      badgeColor: 'bg-slate-800 text-white',
      filterFn: (t: TaskManagementItem) => t.area === 'Admisiones' || t.area === 'Coordinación Académica',
    },
  ], []);

  // ---------------------------------------------------------------------------
  // 7. MANEJADOR DE CREACIÓN DE TAREA ESTRATÉGICA (SECCIÓN 11)
  // ---------------------------------------------------------------------------
  const handleCreateStrategicTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStrategicFormSuccess(true);
    setTimeout(() => {
      setStrategicFormSuccess(false);
      setIsStrategicModalOpen(false);
      setStrategicTaskData({
        title: '',
        area: 'Coordinación Académica',
        priority: 'Alta',
        dueDate: '',
        description: '',
      });
    }, 1800);
  };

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
      {/* 1. CABECERA INSTITUCIONAL GERENCIAL (SECCIÓN 1)                          */}
      {/* ========================================================================= */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md tracking-wider uppercase">
              Módulo: Tareas
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              SIAO • Inteligencia Gerencial
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Seguimiento de Tareas y Carga Operativa
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Supervisión del cumplimiento de tareas, carga operativa y casos pendientes por área.
          </p>
        </div>

        {/* Acciones de Cabecera */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Botón Tarea Estratégica (Sección 11) */}
          <button
            onClick={() => setIsStrategicModalOpen(true)}
            className="px-3.5 py-2 bg-[#F0DD00] hover:bg-[#d8c700] text-[#0E1B3A] text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-2 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Crear Tarea Estratégica</span>
          </button>

          {/* Indicador de Solo Consulta */}
          <div className="bg-[#1D395D] px-3.5 py-2 rounded-xl border border-[#2D4F7D] flex items-center gap-2.5 text-xs shrink-0">
            <Lock className="w-4 h-4 text-[#F0DD00] shrink-0" />
            <div>
              <span className="text-white font-bold block text-[11px]">Modo Solo Supervisión Gerencial</span>
              <span className="text-[10px] text-[#D9E1EC]">Consulta de cumplimiento institucional</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DIRECTRIZ INSTITUTIONAL (SECCIÓN 3)                                    */}
      {/* ========================================================================= */}
      <div className="bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl p-4 shadow-sm flex items-center gap-3 text-xs text-[#1B2B44]">
        <div className="p-2 bg-[#1D395D] text-white rounded-xl shrink-0">
          <Info className="w-4 h-4 text-[#F0DD00]" />
        </div>
        <div className="leading-relaxed">
          <strong className="text-[#0E1B3A] font-bold">Directriz Institucional de Gerencia:</strong>{' '}
          Estos indicadores permiten detectar sobrecarga, retrasos y necesidades de redistribución. No deben utilizarse para aplicar sanciones automáticas.
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. INDICADORES PRINCIPALES (6 KPIS EXIGIDOS EN SECCIÓN 2)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* KPI 1: Tareas Totales */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Tareas Totales</span>
          <div className="text-xl font-black text-[#0E1B3A]">
            {kpiMetrics.total.toLocaleString()}
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            Registradas en gestión
          </span>
        </div>

        {/* KPI 2: Pendientes */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Pendientes</span>
          <div className="text-xl font-black text-amber-600">
            {kpiMetrics.pendientes}
          </div>
          <span className="text-[10px] font-semibold text-amber-800 block">
            Sin iniciar
          </span>
        </div>

        {/* KPI 3: En Proceso */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">En Proceso</span>
          <div className="text-xl font-black text-[#1D395D]">
            {kpiMetrics.enProceso}
          </div>
          <span className="text-[10px] font-semibold text-[#1D395D] block">
            En atención activa
          </span>
        </div>

        {/* KPI 4: Vencidas */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Vencidas</span>
          <div className="text-xl font-black text-[#DC2626]">
            {kpiMetrics.vencidas}
          </div>
          <span className="text-[10px] font-semibold text-rose-800 block">
            Plazo límite excedido
          </span>
        </div>

        {/* KPI 5: Críticas */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Críticas</span>
          <div className="text-xl font-black text-rose-700">
            {kpiMetrics.criticas}
          </div>
          <span className="text-[10px] font-semibold text-rose-900 block">
            Máxima prioridad
          </span>
        </div>

        {/* KPI 6: % Cumplimiento en Plazo */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">% Cumplimiento Plazo</span>
          <div className="text-xl font-black text-[#16A34A]">
            {kpiMetrics.pctCumplimientoPlazo}%
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            Promedio institucional
          </span>
        </div>

      </div>

      {/* Prompts Rápidos del Asistente SIAO (Sección 12) */}
      <div className="bg-white p-3 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#1D395D] text-white rounded-lg">
            <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <span className="font-bold text-[#0E1B3A]">Consultar al Asistente SIAO:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Resume tareas pendientes', query: 'Resume las tareas pendientes de la institución.' },
            { label: '¿Qué áreas tienen más vencimientos?', query: '¿Qué áreas tienen más vencimientos de tareas?' },
            { label: 'Detecta casos críticos', query: 'Detecta los casos de tareas críticas que requieren atención.' },
            { label: '¿Dónde existe mayor carga?', query: '¿Dónde existe mayor carga operativa acumulada?' },
            { label: 'Riesgo sin seguimiento', query: '¿Qué tareas relacionadas con estudiantes en riesgo están pendientes?' },
            { label: 'Compara periodo anterior', query: 'Compara el cumplimiento de tareas con el periodo anterior.' },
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
      {/* 4. FILTROS DE ANÁLISIS GERENCIAL (SECCIÓN 4)                              */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Análisis Gerencial
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Filtra indicadores, gráficos y lista de tareas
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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 text-xs">
          
          {/* Periodo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo</label>
            <select
              value={selectedPeriodo}
              onChange={(e) => setSelectedPeriodo(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="2026-I (Actual)">2026-I (Actual)</option>
              <option value="Trimestre Anterior">Trimestre Anterior</option>
              <option value="Últimos 30 días">Últimos 30 días</option>
              <option value="Año 2025">Año 2025</option>
            </select>
          </div>

          {/* Área */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Área</label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las áreas</option>
              <option value="Admisiones">Admisiones</option>
              <option value="Coordinación Académica">Coordinación Académica</option>
              <option value="Documentación">Documentación</option>
              <option value="Contabilidad">Contabilidad</option>
              <option value="Marketing">Marketing</option>
              <option value="Otras">Otras</option>
            </select>
          </div>

          {/* Estado */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Estado</label>
            <select
              value={selectedEstado}
              onChange={(e) => setSelectedEstado(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En proceso">En proceso</option>
              <option value="Completada">Completada</option>
              <option value="Vencida">Vencida</option>
            </select>
          </div>

          {/* Prioridad */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Prioridad</label>
            <select
              value={selectedPrioridad}
              onChange={(e) => setSelectedPrioridad(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las prioridades</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Baja">Baja</option>
            </select>
          </div>

          {/* Responsable */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Responsable</label>
            <select
              value={selectedResponsable}
              onChange={(e) => setSelectedResponsable(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los responsables</option>
              <option value="Lic. Laura Benítez">Lic. Laura Benítez</option>
              <option value="Lic. María Torres">Lic. María Torres</option>
              <option value="Ing. Roberto Silva">Ing. Roberto Silva</option>
              <option value="Dr. Carlos Mendoza">Dr. Carlos Mendoza</option>
              <option value="Mg. Ana Morales">Mg. Ana Morales</option>
              <option value="Sin asignar">Sin asignar</option>
            </select>
          </div>

          {/* Tipo de Tarea */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Tipo de Tarea</label>
            <select
              value={selectedTipoTarea}
              onChange={(e) => setSelectedTipoTarea(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los tipos</option>
              <option value="Seguimiento Postulante">Seguimiento Postulante</option>
              <option value="Verificación Documental">Verificación Documental</option>
              <option value="Cobranza">Cobranza</option>
              <option value="Riesgo de Deserción">Riesgo de Deserción</option>
              <option value="Atención Tutoría">Atención Tutoría</option>
              <option value="Gestión Operativa">Gestión Operativa</option>
            </select>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 8)                              */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que requieren atención</h3>
              <p className="text-xs text-[#5D6B82]">Categorización gerencial de alertas operativas que requieren supervisión inmediata</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Consulta de Intervención Gerencial
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {attentionCategories.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedAttentionCategory(item)}
              className="p-3.5 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] hover:border-[#1D395D] rounded-2xl transition-all cursor-pointer flex flex-col justify-between space-y-3 group shadow-sm hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full ${item.badgeColor}`}>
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
                <span>Ver casos en detalle</span>
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. GRÁFICOS GERENCIALES (SECCIÓN 5 & 6)                                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 5. Tareas Institucionales por Estado (Sección 5) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Tareas Institucionales por Estado</h3>
              <p className="text-xs text-[#5D6B82]">Cantidad y porcentaje sobre el total registrado</p>
            </div>
            <span className="text-[10px] font-bold text-[#1D395D] bg-[#EEF2F7] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Total: 566 tareas
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={taskStatesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="status" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip formatter={(val: any, name: string, item: any) => [`${val} tareas (${item.payload.pct})`, 'Cantidad']} />
                <Bar dataKey="count" name="Cantidad de Tareas">
                  {taskStatesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Tareas Vencidas por Área Institucional (Sección 6) */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Tareas Vencidas por Área Institucional</h3>
              <p className="text-xs text-[#5D6B82]">Distribución de atrasos operativos por unidad de gestión</p>
            </div>
            <span className="text-[10px] font-bold text-[#DC2626] bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
              Total: 46 vencidas
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={overdueByArea}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="area" type="category" stroke="#5D6B82" fontSize={10} width={140} />
                <Tooltip formatter={(val: any, name: string, item: any) => [`${val} vencidas (${item.payload.pctVencido} del área)`, 'Vencidas']} />
                <Bar 
                  dataKey="vencidas" 
                  name="Tareas Vencidas" 
                  fill="#DC2626" 
                  radius={[0, 4, 4, 0]} 
                  onClick={(data: any) => {
                    if (data && data.area) setSelectedArea(data.area);
                  }}
                  className="cursor-pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 7. CARGA OPERATIVA POR ÁREA (SECCIÓN 7)                                  */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
        <div className="border-b border-[#EEF2F7] pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Carga Operativa por Área</h3>
            <p className="text-xs text-[#5D6B82]">Evaluación del volumen institucional por área para redistribución de tareas (Sin scoring individual)</p>
          </div>
          <span className="text-xs font-bold text-[#1D395D] bg-[#EEF2F7] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Análisis de Capacidad Institucional
          </span>
        </div>

        <div className="border border-[#D9E1EC] rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#EEF2F7] font-extrabold text-[#0E1B3A] text-[10px] uppercase border-b border-[#D9E1EC]">
              <tr>
                <th className="p-3">Área Institucional</th>
                <th className="p-3 text-center">Tareas Activas</th>
                <th className="p-3 text-center">Pendientes</th>
                <th className="p-3 text-center text-rose-700">Vencidas</th>
                <th className="p-3 text-center text-rose-800">Críticas</th>
                <th className="p-3 text-right">Nivel de Carga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {workloadByArea.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#F5F7FA] transition-colors font-medium">
                  <td className="p-3 font-bold text-[#0E1B3A] flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#1D395D]" />
                    <span>{row.area}</span>
                  </td>
                  <td className="p-3 text-center font-bold text-[#0E1B3A]">{row.activas}</td>
                  <td className="p-3 text-center font-bold text-amber-600">{row.pendientes}</td>
                  <td className="p-3 text-center font-bold text-rose-700">{row.vencidas}</td>
                  <td className="p-3 text-center font-bold text-rose-800">{row.criticas}</td>
                  <td className="p-3 text-right">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${row.levelColor}`}>
                      {row.level}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 8. LISTADO DE TAREAS Y CONSULTA (SECCIÓN 9)                              */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Listado de Tareas Institucionales</h3>
            <p className="text-xs text-[#5D6B82]">Registros de compromisos y asignaciones (Modo Solo Supervisión Gerencial)</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D6B82]" />
              <input
                type="text"
                placeholder="Buscar por código, título, responsable..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs font-semibold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] w-64"
              />
            </div>
            <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC]">
              {filteredTasks.length} tareas
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Código y Nombre de Tarea</th>
                <th className="p-3">Área</th>
                <th className="p-3">Responsable</th>
                <th className="p-3 text-center">Prioridad</th>
                <th className="p-3 text-center">Estado</th>
                <th className="p-3 text-center">Fecha Límite</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
              {filteredTasks.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => setSelectedTaskDetail(t)}
                  className="hover:bg-[#F5F7FA] cursor-pointer transition-colors font-medium"
                >
                  {/* Tarea */}
                  <td className="p-3 max-w-[260px]">
                    <div className="font-bold text-[#0E1B3A] line-clamp-1">{t.title}</div>
                    <div className="text-[10px] font-mono text-[#5D6B82] flex items-center gap-1 mt-0.5">
                      <span>{t.code}</span>
                      <span>•</span>
                      <span>{t.taskType}</span>
                    </div>
                  </td>

                  {/* Área */}
                  <td className="p-3 font-semibold text-[#0E1B3A]">
                    {t.area}
                  </td>

                  {/* Responsable */}
                  <td className="p-3">
                    <span className={`text-xs ${t.responsible === 'Sin asignar' ? 'text-purple-700 font-extrabold italic' : 'text-[#0E1B3A] font-bold'}`}>
                      {t.responsible}
                    </span>
                  </td>

                  {/* Prioridad */}
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      t.priority === 'Crítica' ? 'bg-rose-100 text-rose-800 border border-rose-300 font-black' :
                      t.priority === 'Alta' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {t.priority}
                    </span>
                  </td>

                  {/* Estado */}
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      t.status === 'Vencida' ? 'bg-rose-600 text-white font-black' :
                      t.status === 'En proceso' ? 'bg-[#1D395D] text-white' :
                      t.status === 'Pendiente' ? 'bg-amber-500 text-white' :
                      'bg-emerald-600 text-white'
                    }`}>
                      {t.status}
                    </span>
                  </td>

                  {/* Fecha Límite */}
                  <td className="p-3 text-center">
                    <div className="font-semibold text-[#0E1B3A]">{t.dueDate}</div>
                    {t.overdueDays > 0 && (
                      <span className="text-[10px] text-rose-700 font-black block">
                        +{t.overdueDays}d atraso
                      </span>
                    )}
                  </td>

                  {/* Acción */}
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTaskDetail(t);
                      }}
                      className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver Detalle</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: DETALLE DE TAREA (SECCIÓN 9)                                    */}
      {/* ========================================================================= */}
      {selectedTaskDetail && (
        <div className="fixed inset-0 bg-[#0E1B3A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header Modal */}
            <div className="bg-[#0E1B3A] text-white p-5 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded">
                    {selectedTaskDetail.code}
                  </span>
                  <span className="text-xs text-[#D9E1EC] font-semibold">
                    {selectedTaskDetail.taskType}
                  </span>
                </div>
                <h3 className="text-lg font-black leading-tight">
                  {selectedTaskDetail.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedTaskDetail(null)}
                className="p-1 rounded-lg text-[#D9E1EC] hover:text-white hover:bg-[#1D395D] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 text-xs text-[#1B2B44]">
              
              {/* Info Badges Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#F5F7FA] p-3 rounded-xl border border-[#D9E1EC]">
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Área</span>
                  <span className="font-extrabold text-[#0E1B3A]">{selectedTaskDetail.area}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Responsable</span>
                  <span className="font-extrabold text-[#0E1B3A]">{selectedTaskDetail.responsible}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Prioridad</span>
                  <span className="font-extrabold text-rose-700">{selectedTaskDetail.priority}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Estado</span>
                  <span className="font-extrabold text-[#1D395D]">{selectedTaskDetail.status}</span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-bold text-[#0E1B3A] mb-1">Descripción de la Tarea</h4>
                <div className="p-3 bg-[#EEF2F7] rounded-xl border border-[#D9E1EC] text-xs leading-relaxed font-medium">
                  {selectedTaskDetail.description}
                </div>
              </div>

              {/* Dates & Delay */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-2.5 bg-white border border-[#D9E1EC] rounded-xl">
                  <span className="text-[10px] text-[#5D6B82] font-bold block">Fecha de Asignación</span>
                  <span className="font-bold text-[#0E1B3A]">{selectedTaskDetail.assignDate}</span>
                </div>
                <div className="p-2.5 bg-white border border-[#D9E1EC] rounded-xl">
                  <span className="text-[10px] text-[#5D6B82] font-bold block">Fecha Límite</span>
                  <span className="font-bold text-[#0E1B3A]">{selectedTaskDetail.dueDate}</span>
                </div>
                <div className="p-2.5 bg-white border border-[#D9E1EC] rounded-xl">
                  <span className="text-[10px] text-[#5D6B82] font-bold block">Días de Retraso</span>
                  <span className={`font-black ${selectedTaskDetail.overdueDays > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {selectedTaskDetail.overdueDays > 0 ? `${selectedTaskDetail.overdueDays} días` : 'Sin retraso'}
                  </span>
                </div>
              </div>

              {/* Caso Relacionado */}
              <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                <span className="text-[10px] text-[#5D6B82] uppercase font-bold block">Caso Relacionado</span>
                <div className="font-bold text-[#0E1B3A] text-xs mt-0.5">
                  {selectedTaskDetail.relatedCase}
                </div>
                {selectedTaskDetail.program && (
                  <div className="text-[11px] text-[#5D6B82] font-medium mt-0.5">
                    Programa: {selectedTaskDetail.program}
                  </div>
                )}
              </div>

              {/* Last Update & Security Guardrail */}
              <div className="flex items-center justify-between text-[10px] text-[#5D6B82] pt-2 border-t border-[#EEF2F7]">
                <span>Última actualización: <strong>{selectedTaskDetail.lastUpdate}</strong></span>
                <span className="text-amber-800 font-bold flex items-center gap-1">
                  <Lock className="w-3 h-3 text-amber-600" />
                  Gerencia: Modo Solo Consulta
                </span>
              </div>

            </div>

            {/* Footer Actions */}
            <div className="bg-[#F5F7FA] px-6 py-3 border-t border-[#D9E1EC] flex items-center justify-between">
              
              {selectedTaskDetail.studentId && onSelectStudent ? (
                <button
                  onClick={() => {
                    const stId = selectedTaskDetail.studentId;
                    setSelectedTaskDetail(null);
                    onSelectStudent(stId);
                  }}
                  className="px-3.5 py-1.5 bg-[#1D395D] hover:bg-[#0E1B3A] text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#F0DD00]" />
                  <span>Ver Caso Relacionado</span>
                </button>
              ) : (
                <span className="text-[11px] text-[#5D6B82] italic">
                  Caso registrado en módulo operativo
                </span>
              )}

              <button
                onClick={() => setSelectedTaskDetail(null)}
                className="px-4 py-1.5 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#0E1B3A] font-bold rounded-xl text-xs transition-colors"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: CASOS QUE REQUIEREN ATENCIÓN (DETALLE DE CATEGORÍA)             */}
      {/* ========================================================================= */}
      {selectedAttentionCategory && (
        <div className="fixed inset-0 bg-[#0E1B3A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="bg-[#0E1B3A] text-white p-5 flex items-center justify-between">
              <div>
                <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full ${selectedAttentionCategory.badgeColor} inline-block mb-1`}>
                  {selectedAttentionCategory.count} casos detectados
                </span>
                <h3 className="text-lg font-black">
                  {selectedAttentionCategory.title}
                </h3>
                <p className="text-xs text-[#D9E1EC]">
                  {selectedAttentionCategory.description}
                </p>
              </div>
              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="p-1 rounded-lg text-[#D9E1EC] hover:text-white hover:bg-[#1D395D] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3 text-xs">
              {mockTasks.filter(selectedAttentionCategory.filterFn).map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedAttentionCategory(null);
                    setSelectedTaskDetail(t);
                  }}
                  className="p-3 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-[#0E1B3A] flex items-center gap-2">
                      <span>{t.title}</span>
                      <span className="text-[10px] font-mono text-[#5D6B82]">({t.code})</span>
                    </div>
                    <div className="text-[11px] text-[#5D6B82]">
                      Área: <strong>{t.area}</strong> • Resp: <strong>{t.responsible}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      {t.status}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#5D6B82]" />
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#F5F7FA] px-6 py-3 border-t border-[#D9E1EC] flex justify-end">
              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="px-4 py-1.5 bg-[#1D395D] hover:bg-[#0E1B3A] text-white font-bold rounded-xl text-xs transition-colors"
              >
                Entendido / Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: CREAR TAREA ESTRATÉGICA (PERMISO OPCIONAL - SECCIÓN 11)           */}
      {/* ========================================================================= */}
      {isStrategicModalOpen && (
        <div className="fixed inset-0 bg-[#0E1B3A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#D9E1EC] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="bg-[#0E1B3A] text-white p-5 flex items-center justify-between">
              <div>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded">
                  Permiso: gerencia.tareas.crear_estrategica
                </span>
                <h3 className="text-base font-black mt-1">
                  Crear Tarea Estratégica de Seguimiento
                </h3>
              </div>
              <button
                onClick={() => setIsStrategicModalOpen(false)}
                className="p-1 rounded-lg text-[#D9E1EC] hover:text-white hover:bg-[#1D395D] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {strategicFormSuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto animate-bounce" />
                <h4 className="text-base font-black text-[#0E1B3A]">
                  Tarea Estratégica Asignada
                </h4>
                <p className="text-xs text-[#5D6B82]">
                  La tarea de seguimiento ha sido registrada formalmente en la bandeja del área destinataria.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateStrategicTaskSubmit} className="p-5 space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">
                    Título de la Tarea Estratégica *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Auditoría de expedientes condicionales MBA"
                    value={strategicTaskData.title}
                    onChange={(e) => setStrategicTaskData({ ...strategicTaskData, title: e.target.value })}
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">
                      Área Destinataria *
                    </label>
                    <select
                      value={strategicTaskData.area}
                      onChange={(e) => setStrategicTaskData({ ...strategicTaskData, area: e.target.value })}
                      className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A] focus:outline-none"
                    >
                      <option value="Admisiones">Admisiones</option>
                      <option value="Coordinación Académica">Coordinación Académica</option>
                      <option value="Documentación">Documentación</option>
                      <option value="Contabilidad">Contabilidad</option>
                      <option value="Marketing">Marketing</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">
                      Prioridad *
                    </label>
                    <select
                      value={strategicTaskData.priority}
                      onChange={(e) => setStrategicTaskData({ ...strategicTaskData, priority: e.target.value as any })}
                      className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A] focus:outline-none"
                    >
                      <option value="Crítica">Crítica</option>
                      <option value="Alta">Alta</option>
                      <option value="Media">Media</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">
                    Plazo / Fecha Límite *
                  </label>
                  <input
                    type="date"
                    required
                    value={strategicTaskData.dueDate}
                    onChange={(e) => setStrategicTaskData({ ...strategicTaskData, dueDate: e.target.value })}
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-3 py-2 font-bold text-[#0E1B3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">
                    Instrucciones / Justificación Gerencial
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Escriba los lineamientos específicos para el equipo..."
                    value={strategicTaskData.description}
                    onChange={(e) => setStrategicTaskData({ ...strategicTaskData, description: e.target.value })}
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-3 font-medium text-[#0E1B3A] focus:outline-none"
                  ></textarea>
                </div>

                <div className="p-2.5 bg-[#EEF2F7] rounded-xl border border-[#D9E1EC] text-[10px] text-[#5D6B82] flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#1D395D] shrink-0" />
                  <span>Esta función registra un requerimiento estratégico sin alterar el historial operativo del área.</span>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsStrategicModalOpen(false)}
                    className="px-4 py-2 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#0E1B3A] font-bold rounded-xl transition-colors text-xs"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#1D395D] hover:bg-[#0E1B3A] text-white font-black rounded-xl transition-colors text-xs shadow-md"
                  >
                    Asignar Tarea
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
