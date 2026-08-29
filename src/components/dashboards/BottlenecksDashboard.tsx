import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line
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
  ShieldAlert, 
  Layers, 
  Briefcase, 
  FileText, 
  Building2, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  UserX,
  HelpCircle
} from 'lucide-react';

export interface BottlenecksDashboardProps {
  bottlenecks?: any[];
  onOpenStageList?: (stageName: string) => void;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export type BottleneckSeverity = 'Normal' | 'En observación' | 'Alto' | 'Crítico';

export interface BottleneckProcessItem {
  id: string;
  code: string;
  processName: string;
  area: 'Admisiones' | 'Coordinación Académica' | 'Documentación' | 'Contabilidad' | 'Tareas & Operaciones';
  situationDetected: string;
  targetTimeDays: number; // Tiempo objetivo de atención (días)
  currentTimeDays: number; // Tiempo promedio actual (días)
  delayDays: number; // Retraso promedio (+días)
  affectedCasesCount: number;
  severity: BottleneckSeverity;
  trend: 'Empeorando' | 'Estable' | 'Mejorando';
  possibleFactors: string[];
  affectedPrograms: string[];
  relatedCasesSample: {
    code: string;
    caseTitle: string;
    studentOrApplicant: string;
    delayDays: number;
    responsiblePerson: string;
    status: string;
  }[];
}

export const BottlenecksDashboard: React.FC<BottlenecksDashboardProps> = ({
  onNavigateView,
  onOpenAIAssistantWithQuery
}) => {
  // ---------------------------------------------------------------------------
  // 1. ESTADOS DE FILTROS GERENCIALES
  // ---------------------------------------------------------------------------
  const [selectedPeriodo, setSelectedPeriodo] = useState<string>('2026-I (Actual)');
  const [selectedArea, setSelectedArea] = useState<string>('Todas');
  const [selectedProceso, setSelectedProceso] = useState<string>('Todos');
  const [selectedSeveridad, setSelectedSeveridad] = useState<string>('Todas');
  const [selectedPrograma, setSelectedPrograma] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedAnalysisProcess, setSelectedAnalysisProcess] = useState<BottleneckProcessItem | null>(null);
  const [selectedAttentionCategory, setSelectedAttentionCategory] = useState<{
    id: string;
    title: string;
    count: number;
    description: string;
    badgeColor: string;
    cases: {
      code: string;
      title: string;
      studentOrApplicant: string;
      program: string;
      area: string;
      delayDays: number;
      responsible: string;
      status: string;
    }[];
  } | null>(null);

  const handleResetFilters = () => {
    setSelectedPeriodo('2026-I (Actual)');
    setSelectedArea('Todas');
    setSelectedProceso('Todos');
    setSelectedSeveridad('Todas');
    setSelectedPrograma('Todos');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedPeriodo !== '2026-I (Actual)' ||
    selectedArea !== 'Todas' ||
    selectedProceso !== 'Todos' ||
    selectedSeveridad !== 'Todas' ||
    selectedPrograma !== 'Todos' ||
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 2. BASE DE DATOS MOCK DE CUELLOS DE BOTELLA INSTITUCIONALES
  // ---------------------------------------------------------------------------
  const mockProcesses: BottleneckProcessItem[] = useMemo(() => [
    {
      id: 'proc-001',
      code: 'CB-ADM-01',
      processName: 'Revisión de documentos de admisión',
      area: 'Admisiones',
      situationDetected: 'Acumulación de títulos universitarios condicionales con plazo de prórroga ministerial vencido',
      targetTimeDays: 2.0,
      currentTimeDays: 5.8,
      delayDays: 3.8,
      affectedCasesCount: 42,
      severity: 'Alto',
      trend: 'Empeorando',
      possibleFactors: [
        'Aumento repentino del volumen de postulaciones en periodo de cierre de cohorte',
        'Casos con documentación incompleta sin respuesta rápida por parte del postulante',
        'Acumulación de trámites de prórroga ministerial pendientes de verificación de firma digital',
        'Casos asignados temporalmente sin gestor documental exclusivo'
      ],
      affectedPrograms: [
        'Maestría en Administración (MBA Exec.)',
        'Diplomado en Derecho Administrativo',
        'Especialización en Gestión Pública'
      ],
      relatedCasesSample: [
        { code: 'DOC-2026-891', caseTitle: 'Título en Provisión Nacional en legalización', studentOrApplicant: 'Mamani Quispe, Ronald Gonzalo', delayDays: 7, responsiblePerson: 'Lic. Laura Benítez', status: 'En verificación' },
        { code: 'DOC-2026-894', caseTitle: 'Certificado de Notas condicional vencido', studentOrApplicant: 'Arias Escalante, Patricia Lucía', delayDays: 9, responsiblePerson: 'Lic. Laura Benítez', status: 'Pendiente subsanación' },
        { code: 'DOC-2026-902', caseTitle: 'Apostilla universitaria en cotejo', studentOrApplicant: 'Paredes Mendoza, Javier', delayDays: 4, responsiblePerson: 'Sin asignar', status: 'En bandeja' }
      ]
    },
    {
      id: 'proc-002',
      code: 'CB-ADM-02',
      processName: 'Asignación de asesor a postulantes',
      area: 'Admisiones',
      situationDetected: 'Postulantes calificados en estado interesado pendientes de asignación de gestor comercial para entrevista diagnóstica',
      targetTimeDays: 1.0,
      currentTimeDays: 4.2,
      delayDays: 3.2,
      affectedCasesCount: 38,
      severity: 'Crítico',
      trend: 'Empeorando',
      possibleFactors: [
        'Capacidad límite alcanzada por los asesores comerciales activos',
        'Ausencia de reglas de derivación o rotación automática en la bandeja comercial',
        'Elevado registro de prospectos en fines de semana y horarios nocturnos',
        'Falta de filtro preliminar automatizado por perfil del postulante'
      ],
      affectedPrograms: [
        'Maestría en Derecho Constitucional',
        'Diplomado en Marketing Digital',
        'Maestría en Administración (MBA Exec.)'
      ],
      relatedCasesSample: [
        { code: 'POST-2026-102', caseTitle: 'Solicitud de entrevista para Maestría en Derecho', studentOrApplicant: 'Torres Morales, Ana Sofía', delayDays: 5, responsiblePerson: 'Sin asignar', status: 'Ingresado sin gestor' },
        { code: 'POST-2026-108', caseTitle: 'Postulante institucional corporativo', studentOrApplicant: 'Vargas Zeballos, Fernando José', delayDays: 4, responsiblePerson: 'Sin asignar', status: 'Calificado pendiente' },
        { code: 'POST-2026-115', caseTitle: 'Solicitud de plan de pagos especial', studentOrApplicant: 'Gutiérrez Balderrama, Carolina', delayDays: 3, responsiblePerson: 'Sin asignar', status: 'En espera' }
      ]
    },
    {
      id: 'proc-003',
      code: 'CB-ACA-01',
      processName: 'Seguimiento de estudiantes en riesgo',
      area: 'Coordinación Académica',
      situationDetected: 'Alertas académicas activas por inasistencias consecutivas y reprobación continua sin tarea de intervención ejecutada',
      targetTimeDays: 2.0,
      currentTimeDays: 6.5,
      delayDays: 4.5,
      affectedCasesCount: 29,
      severity: 'Crítico',
      trend: 'Empeorando',
      possibleFactors: [
        'Reportes de inasistencias docentes consolidados con desfase semanal',
        'Elevada carga de tutorías ordinarias que desplaza las intervenciones de emergencia',
        'Incomunicación telefónica o correos institucionales rebotados por el estudiante',
        'Procesos de recalificación académica pendientes de respuesta del docente titular'
      ],
      affectedPrograms: [
        'Diplomado en Derecho Administrativo',
        'Especialización en Gestión Pública',
        'Diplomado en Marketing Digital'
      ],
      relatedCasesSample: [
        { code: 'EST-2026-045', caseTitle: '3 faltas consecutivas en Módulo de Derecho Admin.', studentOrApplicant: 'Gutiérrez Balderrama, Carolina', delayDays: 8, responsiblePerson: 'Lic. María Torres', status: 'Sin contacto' },
        { code: 'EST-2026-052', caseTitle: 'Riesgo severo por nota menor a 50 puntos', studentOrApplicant: 'Flores Condori, María Elena', delayDays: 6, responsiblePerson: 'Dr. Carlos Mendoza', status: 'Tutoría pendiente' },
        { code: 'EST-2026-061', caseTitle: 'Solicitud de abandono temporal sin procesar', studentOrApplicant: 'Quinteros Paz, Jorge Luis', delayDays: 5, responsiblePerson: 'Lic. María Torres', status: 'En revisión' }
      ]
    },
    {
      id: 'proc-004',
      code: 'CB-TAR-01',
      processName: 'Tareas críticas vencidas',
      area: 'Tareas & Operaciones',
      situationDetected: 'Compromisos operativos asignados con prioridad crítica cuyo plazo límite de atención ha caducado sin cierre registrado',
      targetTimeDays: 3.0,
      currentTimeDays: 6.1,
      delayDays: 3.1,
      affectedCasesCount: 31,
      severity: 'Alto',
      trend: 'Estable',
      possibleFactors: [
        'Interdependencia de respuesta entre áreas (Contabilidad, Admisiones y Coordinación)',
        'Tareas reasignadas a nuevos funcionarios sin confirmación explícita de recepción',
        'Concentración de tareas operativas críticas en una sola jefatura de área',
        'Ausencia de alertas tempranas previas al día de vencimiento'
      ],
      affectedPrograms: [
        'Maestría en Administración (MBA Exec.)',
        'Diplomado en Derecho Administrativo',
        'Diplomado en Marketing Digital',
        'Maestría en Derecho Constitucional',
        'Especialización en Gestión Pública'
      ],
      relatedCasesSample: [
        { code: 'TAR-2026-101', caseTitle: 'Contacto prioritario con postulante en revisión', studentOrApplicant: 'Mamani Quispe, Ronald Gonzalo', delayDays: 12, responsiblePerson: 'Lic. Laura Benítez', status: 'Vencida' },
        { code: 'TAR-2026-103', caseTitle: 'Gestión de compromiso de pago vencido', studentOrApplicant: 'Vargas Zeballos, Fernando José', delayDays: 10, responsiblePerson: 'Ing. Roberto Silva', status: 'Vencida' },
        { code: 'TAR-2026-108', caseTitle: 'Verificación de prórroga condicional caducada', studentOrApplicant: 'Arias Escalante, Patricia Lucía', delayDays: 14, responsiblePerson: 'Sin asignar', status: 'Vencida sin gestor' }
      ]
    },
    {
      id: 'proc-005',
      code: 'CB-ACA-02',
      processName: 'Asignación de tutoría',
      area: 'Coordinación Académica',
      situationDetected: 'Solicitudes de tutorías de regularización y reprogramación evaluativa en espera de confirmación de agenda docente',
      targetTimeDays: 2.0,
      currentTimeDays: 3.5,
      delayDays: 1.5,
      affectedCasesCount: 18,
      severity: 'En observación',
      trend: 'Mejorando',
      possibleFactors: [
        'Disponibilidad limitada de horarios de docentes externos de posgrado',
        'Coordinación manual de salas virtuales por parte del equipo académico',
        'Solapamiento de fechas con exámenes finales de módulo'
      ],
      affectedPrograms: [
        'Maestría en Administración (MBA Exec.)',
        'Maestría en Derecho Constitucional'
      ],
      relatedCasesSample: [
        { code: 'TUT-2026-012', caseTitle: 'Reprogramación de examen oral Módulo II', studentOrApplicant: 'Paredes Mendoza, Javier', delayDays: 3, responsiblePerson: 'Dr. Carlos Mendoza', status: 'Docente notificado' },
        { code: 'TUT-2026-019', caseTitle: 'Refuerzo metodológico en elaboración de tesis', studentOrApplicant: 'Flores Condori, María Elena', delayDays: 2, responsiblePerson: 'Dr. Carlos Mendoza', status: 'En agenda' }
      ]
    },
    {
      id: 'proc-006',
      code: 'CB-CON-01',
      processName: 'Validación financiera de pagos',
      area: 'Contabilidad',
      situationDetected: 'Comprobantes de transferencia y compromisos de pago en revisión para habilitación de plataforma y aula virtual',
      targetTimeDays: 1.5,
      currentTimeDays: 2.2,
      delayDays: 0.7,
      affectedCasesCount: 14,
      severity: 'En observación',
      trend: 'Mejorando',
      possibleFactors: [
        'Tiempo de acreditación interbancaria de transferencias de fines de semana',
        'Comprobantes adjuntados con baja legibilidad que requieren reenvío del estudiante',
        'Procesamiento manual de conciliación de extractos bancarios'
      ],
      affectedPrograms: [
        'Diplomado en Marketing Digital',
        'Especialización en Gestión Pública'
      ],
      relatedCasesSample: [
        { code: 'PAG-2026-301', caseTitle: 'Validación de transferencia Cuota 2', studentOrApplicant: 'Vargas Zeballos, Fernando José', delayDays: 2, responsiblePerson: 'Ing. Roberto Silva', status: 'En conciliación' },
        { code: 'PAG-2026-312', caseTitle: 'Fraccionamiento de matrícula aprobada', studentOrApplicant: 'Arias Escalante, Patricia Lucía', delayDays: 1, responsiblePerson: 'Ing. Roberto Silva', status: 'En revisión' }
      ]
    },
    {
      id: 'proc-007',
      code: 'CB-ADM-03',
      processName: 'Revisión inicial de postulaciones',
      area: 'Admisiones',
      situationDetected: 'Validación de datos de contacto y perfil profesional de nuevos registrados en formularios web',
      targetTimeDays: 1.0,
      currentTimeDays: 1.2,
      delayDays: 0.2,
      affectedCasesCount: 12,
      severity: 'Normal',
      trend: 'Mejorando',
      possibleFactors: [
        'Operación en régimen normal dentro de márgenes operativos esperados',
        'Ligeros picos de registro al cierre de campañas digitales'
      ],
      affectedPrograms: [
        'Especialización en Gestión Pública',
        'Maestría en Derecho Constitucional'
      ],
      relatedCasesSample: [
        { code: 'REG-2026-050', caseTitle: 'Postulante registrado vía landing page', studentOrApplicant: 'Mendoza Ruiz, Alejandro', delayDays: 0, responsiblePerson: 'Mg. Ana Morales', status: 'Validado' }
      ]
    }
  ], []);

  // ---------------------------------------------------------------------------
  // 3. FILTRADO DINÁMICO DE PROCESOS
  // ---------------------------------------------------------------------------
  const filteredProcesses = useMemo(() => {
    return mockProcesses.filter(p => {
      if (selectedArea !== 'Todas' && p.area !== selectedArea) {
        return false;
      }
      if (selectedProceso !== 'Todos' && p.processName !== selectedProceso) {
        return false;
      }
      if (selectedSeveridad !== 'Todas' && p.severity !== selectedSeveridad) {
        return false;
      }
      if (selectedPrograma !== 'Todos') {
        const matchesProg = p.affectedPrograms.some(prog => prog.toLowerCase().includes(selectedPrograma.toLowerCase()));
        if (!matchesProg) return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const matchesName = p.processName.toLowerCase().includes(q);
        const matchesCode = p.code.toLowerCase().includes(q);
        const matchesArea = p.area.toLowerCase().includes(q);
        const matchesSit = p.situationDetected.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesArea && !matchesSit) return false;
      }
      return true;
    });
  }, [mockProcesses, selectedArea, selectedProceso, selectedSeveridad, selectedPrograma, searchTerm]);

  // ---------------------------------------------------------------------------
  // 4. INDICADORES PRINCIPALES (KPIS EXIGIDOS EN SECCIÓN 3)
  // ---------------------------------------------------------------------------
  const kpiMetrics = useMemo(() => {
    const totalDetectados = filteredProcesses.length;
    const criticos = filteredProcesses.filter(p => p.severity === 'Crítico').length;
    const observacion = filteredProcesses.filter(p => p.severity === 'En observación').length;
    const resueltosPeriodo = 5; // Cuellos resueltos en el periodo
    
    const sumRetrasos = filteredProcesses.reduce((acc, p) => acc + p.delayDays, 0);
    const avgRetraso = totalDetectados > 0 ? (sumRetrasos / totalDetectados).toFixed(1) : '0.0';
    
    const totalCasosAfectados = filteredProcesses.reduce((acc, p) => acc + p.affectedCasesCount, 0);

    return {
      totalDetectados,
      criticos,
      observacion,
      resueltosPeriodo,
      avgRetraso,
      totalCasosAfectados
    };
  }, [filteredProcesses]);

  // ---------------------------------------------------------------------------
  // 5. DATOS PARA GRÁFICOS GERENCIALES (SECCIÓN 8)
  // ---------------------------------------------------------------------------

  // A. Tiempo objetivo vs Tiempo actual por proceso
  const targetVsActualData = useMemo(() => {
    return filteredProcesses.map(p => ({
      shortName: p.processName.length > 22 ? p.processName.substring(0, 20) + '...' : p.processName,
      fullName: p.processName,
      target: p.targetTimeDays,
      actual: p.currentTimeDays,
      delay: p.delayDays,
      severity: p.severity
    }));
  }, [filteredProcesses]);

  // B. Casos acumulados por área
  const casesByArea = useMemo(() => {
    const map: Record<string, number> = {};
    filteredProcesses.forEach(p => {
      map[p.area] = (map[p.area] || 0) + p.affectedCasesCount;
    });
    return Object.keys(map).map(areaName => ({
      area: areaName,
      cases: map[areaName]
    })).sort((a, b) => b.cases - a.cases);
  }, [filteredProcesses]);

  // C. Evolución de cuellos de botella por periodo
  const evolutionData = useMemo(() => [
    { month: 'Ene', criticos: 4, altos: 5, observacion: 3, resueltos: 2 },
    { month: 'Feb', criticos: 3, altos: 4, observacion: 4, resueltos: 3 },
    { month: 'Mar', criticos: 5, altos: 3, observacion: 2, resueltos: 4 },
    { month: 'Abr', criticos: 3, altos: 4, observacion: 3, resueltos: 5 },
    { month: 'May', criticos: 2, altos: 3, observacion: 4, resueltos: 4 },
    { month: 'Jun (Actual)', criticos: 2, altos: 2, observacion: 2, resueltos: 5 },
  ], []);

  // D. Distribución por severidad
  const severityDistribution = useMemo(() => {
    const counts = {
      'Crítico': filteredProcesses.filter(p => p.severity === 'Crítico').length,
      'Alto': filteredProcesses.filter(p => p.severity === 'Alto').length,
      'En observación': filteredProcesses.filter(p => p.severity === 'En observación').length,
      'Normal': filteredProcesses.filter(p => p.severity === 'Normal').length,
    };
    return [
      { name: 'Crítico', value: counts['Crítico'], fill: '#DC2626' },
      { name: 'Alto', value: counts['Alto'], fill: '#EA580C' },
      { name: 'En observación', value: counts['En observación'], fill: '#D97706' },
      { name: 'Normal', value: counts['Normal'], fill: '#16A34A' },
    ].filter(d => d.value > 0);
  }, [filteredProcesses]);

  // ---------------------------------------------------------------------------
  // 6. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 10)
  // ---------------------------------------------------------------------------
  const attentionCategories = useMemo(() => [
    {
      id: 'procesos-criticos',
      title: 'Procesos críticos con mayor retraso',
      count: 2,
      description: 'Etapas donde el tiempo actual supera en más de 3 días el tiempo objetivo de atención.',
      badgeColor: 'bg-rose-600 text-white',
      cases: [
        { code: 'CB-ADM-02', title: 'Asignación de asesor a postulantes', studentOrApplicant: '38 postulantes interesados', program: 'Todos los programas', area: 'Admisiones', delayDays: 3.2, responsible: 'Equipo comercial', status: 'Crítico' },
        { code: 'CB-ACA-01', title: 'Seguimiento de estudiantes en riesgo', studentOrApplicant: '29 estudiantes en alerta', program: 'Posgrado general', area: 'Coordinación Académica', delayDays: 4.5, responsible: 'Tutorías académicas', status: 'Crítico' }
      ]
    },
    {
      id: 'sin-responsable',
      title: 'Casos sin responsable asignado',
      count: 18,
      description: 'Solicitudes y postulaciones acumuladas en bandeja general pendientes de derivación.',
      badgeColor: 'bg-purple-700 text-white',
      cases: [
        { code: 'POST-2026-102', title: 'Postulante calificado MBA Exec.', studentOrApplicant: 'Torres Morales, Ana Sofía', program: 'MBA Exec.', area: 'Admisiones', delayDays: 5, responsible: 'Sin asignar', status: 'Pendiente gestor' },
        { code: 'POST-2026-108', title: 'Postulante institucional diplomado', studentOrApplicant: 'Vargas Zeballos, Fernando José', program: 'Dip. Marketing', area: 'Admisiones', delayDays: 4, responsible: 'Sin asignar', status: 'Pendiente gestor' },
        { code: 'DOC-2026-902', title: 'Validación de apostilla universitaria', studentOrApplicant: 'Paredes Mendoza, Javier', program: 'Spec. Gestión Pública', area: 'Documentación', delayDays: 4, responsible: 'Sin asignar', status: 'En bandeja' }
      ]
    },
    {
      id: 'retraso-7d',
      title: 'Retrasos superiores a 7 días',
      count: 15,
      description: 'Tramitaciones o tareas con retraso extremo respecto al tiempo objetivo de atención.',
      badgeColor: 'bg-[#1D395D] text-white',
      cases: [
        { code: 'TAR-2026-101', title: 'Verificación documental de título', studentOrApplicant: 'Mamani Quispe, Ronald Gonzalo', program: 'MBA Exec.', area: 'Documentación', delayDays: 12, responsible: 'Lic. Laura Benítez', status: 'Vencida +12d' },
        { code: 'EST-2026-045', title: 'Intervención académica por faltas', studentOrApplicant: 'Gutiérrez Balderrama, Carolina', program: 'Dip. Derecho Admin.', area: 'Coordinación Académica', delayDays: 8, responsible: 'Lic. María Torres', status: 'Sin contacto +8d' },
        { code: 'TAR-2026-103', title: 'Gestión de compromiso de pago vencido', studentOrApplicant: 'Vargas Zeballos, Fernando José', program: 'Dip. Marketing', area: 'Contabilidad', delayDays: 10, responsible: 'Ing. Roberto Silva', status: 'Vencida +10d' }
      ]
    },
    {
      id: 'riesgo-sin-seguimiento',
      title: 'Estudiantes en riesgo sin seguimiento',
      count: 14,
      description: 'Estudiantes con riesgo alto/crítico de deserción sin tarea de tutoría ni contacto activo registrado.',
      badgeColor: 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]',
      cases: [
        { code: 'EST-2026-045', title: 'Riesgo crítico por inasistencia', studentOrApplicant: 'Gutiérrez Balderrama, Carolina', program: 'Dip. Derecho Admin.', area: 'Coordinación Académica', delayDays: 8, responsible: 'Lic. María Torres', status: 'Alerta sin tutoría' },
        { code: 'EST-2026-052', title: 'Riesgo académico nota < 50', studentOrApplicant: 'Flores Condori, María Elena', program: 'MBA Exec.', area: 'Coordinación Académica', delayDays: 6, responsible: 'Dr. Carlos Mendoza', status: 'Pendiente citación' }
      ]
    },
    {
      id: 'postulantes-estancados',
      title: 'Postulantes estancados en embudo',
      count: 22,
      description: 'Postulantes interesados sin avance de etapa en los últimos 5 días habiles.',
      badgeColor: 'bg-amber-600 text-white',
      cases: [
        { code: 'POST-2026-102', title: 'Postulante en fase de entrevista', studentOrApplicant: 'Torres Morales, Ana Sofía', program: 'Maestría Derecho Const.', area: 'Admisiones', delayDays: 5, responsible: 'Sin asignar', status: 'Sin avance' },
        { code: 'POST-2026-115', title: 'Plan de pagos en revisión comercial', studentOrApplicant: 'Gutiérrez Balderrama, Carolina', program: 'Dip. Derecho Admin.', area: 'Admisiones', delayDays: 6, responsible: 'Lic. Laura Benítez', status: 'Detenido' }
      ]
    },
    {
      id: 'documentos-pendientes-exceso',
      title: 'Documentos pendientes > tiempo objetivo',
      count: 26,
      description: 'Expedientes documentales cuya revisión ha superado los 2 días objetivos previstos.',
      badgeColor: 'bg-slate-800 text-white',
      cases: [
        { code: 'DOC-2026-891', title: 'Cotejo de título en provisión nacional', studentOrApplicant: 'Mamani Quispe, Ronald Gonzalo', program: 'MBA Exec.', area: 'Documentación', delayDays: 7, responsible: 'Lic. Laura Benítez', status: 'Demorado' },
        { code: 'DOC-2026-894', title: 'Certificado de notas universitario', studentOrApplicant: 'Arias Escalante, Patricia Lucía', program: 'Dip. Derecho Admin.', area: 'Documentación', delayDays: 9, responsible: 'Lic. Laura Benítez', status: 'Demorado' }
      ]
    }
  ], []);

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
      {/* 1. CABECERA GERENCIAL Y TITULARES (SECCIÓN 1)                            */}
      {/* ========================================================================= */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md tracking-wider uppercase">
              Módulo: Cuellos de Botella
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              Análisis de Procesos • SIAO
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Detección de Cuellos de Botella y Retrasos
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Identifica etapas con acumulación de casos, retrasos y tiempos de atención superiores a los valores esperados.
          </p>
        </div>

        {/* Indicador de Modo Solo Consulta Gerencial */}
        <div className="bg-[#1D395D] px-4 py-2.5 rounded-xl border border-[#2D4F7D] flex items-center gap-3 text-xs shrink-0 shadow-md">
          <Lock className="w-4 h-4 text-[#F0DD00] shrink-0" />
          <div>
            <span className="text-white font-bold block text-[11px]">Modo Consulta Gerencial</span>
            <span className="text-[10px] text-[#D9E1EC]">Análisis de procesos e hipótesis de optimización</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DIRECTRIZ INSTITUCIONAL DE GERENCIA (SECCIÓN 2)                        */}
      {/* ========================================================================= */}
      <div className="bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl p-4 shadow-sm flex items-center gap-3 text-xs text-[#1B2B44]">
        <div className="p-2 bg-[#1D395D] text-white rounded-xl shrink-0">
          <Info className="w-4 h-4 text-[#F0DD00]" />
        </div>
        <div className="leading-relaxed">
          <strong className="text-[#0E1B3A] font-bold">Directriz Institucional de Gerencia:</strong>{' '}
          Este análisis identifica cuellos de botella y niveles de acumulación operativa para optimizar el flujo de procesos. No debe utilizarse para aplicar sanciones automáticas al personal.
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. INDICADORES PRINCIPALES (6 KPIS EXIGIDOS EN SECCIÓN 3)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* KPI 1: Cuellos detectados */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Cuellos Detectados</span>
          <div className="text-xl font-black text-[#0E1B3A]">
            {kpiMetrics.totalDetectados} <span className="text-xs font-semibold text-[#5D6B82]">procesos</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            En monitoreo activo
          </span>
        </div>

        {/* KPI 2: Cuellos críticos */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Cuellos Críticos</span>
          <div className="text-xl font-black text-[#DC2626]">
            {kpiMetrics.criticos}
          </div>
          {kpiMetrics.criticos === 0 ? (
            <span className="text-[10px] font-bold text-emerald-700 block">
              No se detectaron cuellos críticos actualmente.
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-rose-800 block">
              Superan tiempo objetivo
            </span>
          )}
        </div>

        {/* KPI 3: Procesos en observación */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">En Observación</span>
          <div className="text-xl font-black text-amber-600">
            {kpiMetrics.observacion}
          </div>
          <span className="text-[10px] font-semibold text-amber-800 block">
            Límite preventivo
          </span>
        </div>

        {/* KPI 4: Cuellos resueltos */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Cuellos Resueltos</span>
          <div className="text-xl font-black text-[#16A34A]">
            {kpiMetrics.resueltosPeriodo}
          </div>
          <span className="text-[10px] font-semibold text-emerald-800 block">
            Optimizados este periodo
          </span>
        </div>

        {/* KPI 5: Tiempo promedio de retraso */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Retraso Promedio</span>
          <div className="text-xl font-black text-[#1D395D]">
            +{kpiMetrics.avgRetraso} <span className="text-xs font-semibold text-[#5D6B82]">días</span>
          </div>
          <span className="text-[10px] font-semibold text-[#1D395D] block">
            Sobre tiempo objetivo
          </span>
        </div>

        {/* KPI 6: Casos afectados */}
        <div className="p-3.5 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Casos Afectados</span>
          <div className="text-xl font-black text-[#0E1B3A]">
            {kpiMetrics.totalCasosAfectados} <span className="text-xs font-semibold text-[#5D6B82]">casos</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            Volumen con demora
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
            { label: '¿Dónde está el principal cuello?', query: '¿Dónde está el principal cuello de botella de la institución?' },
            { label: '¿Qué proceso empeoró?', query: '¿Qué proceso empeoró su tiempo de atención recientemente?' },
            { label: '¿Áreas con mayor acumulación?', query: '¿Qué áreas tienen mayor acumulación de casos y retrasos?' },
            { label: 'Analiza este retraso', query: 'Analiza las causas e hipótesis de los retrasos documentales y comerciales.' },
            { label: '¿Qué casos requieren atención?', query: '¿Qué casos específicos requieren atención gerencial prioritaria?' },
            { label: 'Compara periodo anterior', query: 'Compara la cantidad de cuellos de botella con el periodo anterior.' },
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
      {/* 4. FILTROS DE ANÁLISIS DE PROCESOS (SECCIÓN 4)                           */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Análisis de Procesos
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Ajusta los indicadores, gráficos y lista de procesos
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
              <option value="Tareas & Operaciones">Tareas & Operaciones</option>
            </select>
          </div>

          {/* Proceso */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Proceso</label>
            <select
              value={selectedProceso}
              onChange={(e) => setSelectedProceso(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los procesos</option>
              <option value="Revisión de documentos de admisión">Revisión de documentos de admisión</option>
              <option value="Asignación de asesor a postulantes">Asignación de asesor a postulantes</option>
              <option value="Seguimiento de estudiantes en riesgo">Seguimiento de estudiantes en riesgo</option>
              <option value="Tareas críticas vencidas">Tareas críticas vencidas</option>
              <option value="Asignación de tutoría">Asignación de tutoría</option>
              <option value="Validación financiera de pagos">Validación financiera de pagos</option>
              <option value="Revisión inicial de postulaciones">Revisión inicial de postulaciones</option>
            </select>
          </div>

          {/* Severidad */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Severidad</label>
            <select
              value={selectedSeveridad}
              onChange={(e) => setSelectedSeveridad(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las severidades</option>
              <option value="Crítico">Crítico</option>
              <option value="Alto">Alto</option>
              <option value="En observación">En observación</option>
              <option value="Normal">Normal</option>
            </select>
          </div>

          {/* Programa */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Programa</label>
            <select
              value={selectedPrograma}
              onChange={(e) => setSelectedPrograma(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los programas</option>
              <option value="MBA Exec.">MBA Executive</option>
              <option value="Derecho Administrativo">Diplomado Derecho Admin.</option>
              <option value="Marketing Digital">Diplomado Marketing Digital</option>
              <option value="Derecho Constitucional">Maestría Derecho Const.</option>
              <option value="Gestión Pública">Especialización Gestión Pública</option>
            </select>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 10)                             */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos que requieren atención</h3>
              <p className="text-xs text-[#5D6B82]">Categorización gerencial de acumulación de casos por tipo de cuello u origen</p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-2.5 py-1 rounded-lg border border-[#D9E1EC]">
            Modo Consulta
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
      {/* 6. GRÁFICOS GERENCIALES (SECCIÓN 8: A, B, C, D)                           */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Gráfico A: Tiempo objetivo vs Tiempo actual por proceso */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Tiempo Objetivo vs Tiempo Actual</h3>
              <p className="text-xs text-[#5D6B82]">Comparativa en días entre el tiempo objetivo de atención y el tiempo real</p>
            </div>
            <span className="text-[10px] font-bold text-[#1D395D] bg-[#EEF2F7] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Valores en días
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={targetVsActualData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="shortName" stroke="#5D6B82" fontSize={10} interval={0} angle={-15} textAnchor="end" height={45} />
                <YAxis stroke="#5D6B82" fontSize={11} label={{ value: 'Días', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <Tooltip 
                  formatter={(val: any, name: string) => [`${val} días`, name === 'target' ? 'Tiempo Objetivo' : 'Tiempo Actual']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                />
                <Legend formatter={(value) => value === 'target' ? 'Tiempo Objetivo' : 'Tiempo Actual'} wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="target" name="target" fill="#1D395D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="actual" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico B: Casos acumulados por área */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Casos Acumulados por Área</h3>
              <p className="text-xs text-[#5D6B82]">Volumen total de casos afectados distribuidos por unidad responsable</p>
            </div>
            <span className="text-[10px] font-bold text-[#0E1B3A] bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Total: {kpiMetrics.totalCasosAfectados} casos
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={casesByArea}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="area" type="category" stroke="#5D6B82" fontSize={10} width={130} />
                <Tooltip formatter={(val: any) => [`${val} casos acumulados`, 'Casos']} />
                <Bar dataKey="cases" name="Casos Acumulados" fill="#0E1B3A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico C: Evolución de cuellos de botella por periodo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Evolución de Cuellos de Botella</h3>
              <p className="text-xs text-[#5D6B82]">Histórico de procesos detectados por severidad a lo largo del año</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Tendencia semestral
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="month" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="criticos" name="Críticos" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="altos" name="Altos" stroke="#EA580C" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="observacion" name="En Observación" stroke="#1D395D" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="resueltos" name="Resueltos" stroke="#16A34A" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico D: Distribución por severidad */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">Distribución por Severidad</h3>
              <p className="text-xs text-[#5D6B82]">Proporción de procesos clasificados según nivel de impacto</p>
            </div>
            <span className="text-[10px] font-bold text-[#1D395D] bg-[#EEF2F7] px-2 py-0.5 rounded border border-[#D9E1EC]">
              {filteredProcesses.length} procesos
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val} procesos`, 'Cantidad']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 7. LISTADO DE CUELLOS DE BOTELLA (SECCIÓN 6 & 7)                        */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        
        <div className="p-4 border-b border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">Registro de Procesos y Tiempos de Atención</h3>
            <p className="text-xs text-[#5D6B82]">Situación detectada, tiempos objetivos vs actuales y nivel de severidad</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#5D6B82]" />
              <input
                type="text"
                placeholder="Buscar proceso, área, situación..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs font-semibold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] w-64"
              />
            </div>
            <span className="text-xs font-bold text-[#5D6B82] bg-[#F5F7FA] px-3 py-1.5 rounded-xl border border-[#D9E1EC]">
              {filteredProcesses.length} registros
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase border-b border-[#D9E1EC] text-[10px] tracking-wider">
                <th className="p-3">Nombre del Proceso</th>
                <th className="p-3">Área</th>
                <th className="p-3">Situación Detectada</th>
                <th className="p-3 text-center">Tiempo Objetivo</th>
                <th className="p-3 text-center">Tiempo Actual</th>
                <th className="p-3 text-center">Retraso Prom.</th>
                <th className="p-3 text-center">Casos Afect.</th>
                <th className="p-3 text-center">Severidad</th>
                <th className="p-3 text-center">Tendencia</th>
                <th className="p-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
              {filteredProcesses.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelectedAnalysisProcess(p)}
                  className="hover:bg-[#F5F7FA] cursor-pointer transition-colors font-medium"
                >
                  {/* Nombre del Proceso */}
                  <td className="p-3 max-w-[220px]">
                    <div className="font-bold text-[#0E1B3A] line-clamp-1">{p.processName}</div>
                    <div className="text-[10px] font-mono text-[#5D6B82] flex items-center gap-1 mt-0.5">
                      <span>{p.code}</span>
                    </div>
                  </td>

                  {/* Área */}
                  <td className="p-3 font-semibold text-[#0E1B3A]">
                    {p.area}
                  </td>

                  {/* Situación Detectada */}
                  <td className="p-3 max-w-[280px]">
                    <p className="text-[11px] text-[#5D6B82] line-clamp-2 leading-tight">
                      {p.situationDetected}
                    </p>
                  </td>

                  {/* Tiempo Objetivo */}
                  <td className="p-3 text-center font-bold text-[#0E1B3A]">
                    {p.targetTimeDays}d
                  </td>

                  {/* Tiempo Actual */}
                  <td className="p-3 text-center font-extrabold text-rose-700">
                    {p.currentTimeDays}d
                  </td>

                  {/* Retraso */}
                  <td className="p-3 text-center font-black text-rose-800">
                    +{p.delayDays}d
                  </td>

                  {/* Casos Afectados */}
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-[#EEF2F7] text-[#0E1B3A] rounded-md border border-[#D9E1EC]">
                      {p.affectedCasesCount}
                    </span>
                  </td>

                  {/* Severidad */}
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      p.severity === 'Crítico' ? 'bg-rose-600 text-white font-black' :
                      p.severity === 'Alto' ? 'bg-amber-600 text-white font-bold' :
                      p.severity === 'En observación' ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold' :
                      'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold'
                    }`}>
                      {p.severity}
                    </span>
                  </td>

                  {/* Tendencia */}
                  <td className="p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-[11px] font-bold">
                      {p.trend === 'Empeorando' && (
                        <span className="text-rose-700 flex items-center gap-0.5">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>Empeorando</span>
                        </span>
                      )}
                      {p.trend === 'Estable' && (
                        <span className="text-amber-700 flex items-center gap-0.5">
                          <Minus className="w-3.5 h-3.5" />
                          <span>Estable</span>
                        </span>
                      )}
                      {p.trend === 'Mejorando' && (
                        <span className="text-emerald-700 flex items-center gap-0.5">
                          <TrendingDown className="w-3.5 h-3.5" />
                          <span>Mejorando</span>
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Acción Ver Análisis */}
                  <td className="p-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAnalysisProcess(p);
                      }}
                      className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver Análisis</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: VER ANÁLISIS DE PROCESO (SECCIÓN 9)                             */}
      {/* ========================================================================= */}
      {selectedAnalysisProcess && (
        <div className="fixed inset-0 bg-[#0E1B3A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-[#D9E1EC] shadow-2xl space-y-5 p-6">
            
            {/* Encabezado Modal */}
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 text-[10px] font-mono font-extrabold bg-[#1D395D] text-white rounded">
                    {selectedAnalysisProcess.code}
                  </span>
                  <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full ${
                    selectedAnalysisProcess.severity === 'Crítico' ? 'bg-rose-600 text-white' :
                    selectedAnalysisProcess.severity === 'Alto' ? 'bg-amber-600 text-white' :
                    selectedAnalysisProcess.severity === 'En observación' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                    'bg-emerald-100 text-emerald-800'
                  }`}>
                    {selectedAnalysisProcess.severity}
                  </span>
                </div>
                <h3 className="text-xl font-black text-[#0E1B3A]">
                  Análisis: {selectedAnalysisProcess.processName}
                </h3>
                <p className="text-xs text-[#5D6B82]">
                  Área responsable: <strong>{selectedAnalysisProcess.area}</strong>
                </p>
              </div>

              <button
                onClick={() => setSelectedAnalysisProcess(null)}
                className="p-1.5 hover:bg-[#EEF2F7] rounded-xl text-[#5D6B82] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ficha Diagnóstica */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F5F7FA] p-4 rounded-xl border border-[#D9E1EC] text-xs text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#5D6B82] block">Tiempo Objetivo</span>
                <strong className="text-[#0E1B3A] font-black text-base">{selectedAnalysisProcess.targetTimeDays} días</strong>
              </div>
              <div className="border-x border-[#D9E1EC]">
                <span className="text-[10px] uppercase font-bold text-[#5D6B82] block">Tiempo Actual</span>
                <strong className="text-rose-700 font-black text-base">{selectedAnalysisProcess.currentTimeDays} días</strong>
              </div>
              <div className="border-r border-[#D9E1EC]">
                <span className="text-[10px] uppercase font-bold text-[#5D6B82] block">Retraso Promedio</span>
                <strong className="text-rose-800 font-black text-base">+{selectedAnalysisProcess.delayDays} días</strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#5D6B82] block">Casos Afectados</span>
                <strong className="text-[#0E1B3A] font-black text-base">{selectedAnalysisProcess.affectedCasesCount} casos</strong>
              </div>
            </div>

            {/* Situación Detectada */}
            <div className="p-3.5 bg-[#EEF2F7] rounded-xl border border-[#D9E1EC] text-xs space-y-1">
              <span className="font-extrabold text-[#0E1B3A] block">Situación Operativa Detectada:</span>
              <p className="text-[#1B2B44] leading-relaxed">
                {selectedAnalysisProcess.situationDetected}
              </p>
            </div>

            {/* Posibles Factores (Hipótesis o Señales) */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#1D395D]" />
                <h4 className="text-xs font-extrabold text-[#0E1B3A] uppercase tracking-wider">
                  Posibles Factores u Orígenes
                </h4>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed mb-2 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-[11px]">
                  <strong>Aviso Institucional:</strong> Estos factores se presentan como hipótesis o señales operativas detectadas por el sistema para orientar la gestión gerencial, no como causas confirmadas automáticamente.
                </p>
              </div>

              <ul className="space-y-1.5 text-xs text-[#1B2B44]">
                {selectedAnalysisProcess.possibleFactors.map((factor, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-[#F5F7FA] p-2.5 rounded-lg border border-[#D9E1EC]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D395D] shrink-0 mt-1.5" />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Programas Afectados */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-[#0E1B3A] uppercase tracking-wider">
                Programas Académicos Impactados
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedAnalysisProcess.affectedPrograms.map((prog, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-[#EEF2F7] text-[#0E1B3A] font-bold text-[11px] rounded-lg border border-[#D9E1EC]">
                    {prog}
                  </span>
                ))}
              </div>
            </div>

            {/* Muestra de Casos Relacionados */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold text-[#0E1B3A] uppercase tracking-wider">
                Muestra de Casos en Observación
              </h4>
              <div className="border border-[#D9E1EC] rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#EEF2F7] font-bold text-[#0E1B3A] text-[10px] uppercase">
                    <tr>
                      <th className="p-2.5">Código / Trámite</th>
                      <th className="p-2.5">Postulante / Estudiante</th>
                      <th className="p-2.5 text-center">Retraso</th>
                      <th className="p-2.5">Responsable</th>
                      <th className="p-2.5 text-right">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2F7]">
                    {selectedAnalysisProcess.relatedCasesSample.map((c, idx) => (
                      <tr key={idx} className="hover:bg-[#F5F7FA]">
                        <td className="p-2.5 font-bold text-[#0E1B3A]">{c.code}</td>
                        <td className="p-2.5 font-semibold text-[#1B2B44]">{c.studentOrApplicant}</td>
                        <td className="p-2.5 text-center font-extrabold text-rose-700">+{c.delayDays}d</td>
                        <td className="p-2.5 text-[#5D6B82]">{c.responsiblePerson}</td>
                        <td className="p-2.5 text-right font-bold text-[#1D395D]">{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pie de Modal */}
            <div className="pt-3 border-t border-[#EEF2F7] flex justify-end gap-2">
              <button
                onClick={() => setSelectedAnalysisProcess(null)}
                className="px-4 py-2 bg-[#1D395D] text-white text-xs font-bold rounded-xl hover:bg-[#2D4F7D] transition-colors"
              >
                Cerrar Análisis
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: VER CASOS QUE REQUIEREN ATENCIÓN (SECCIÓN 10)                  */}
      {/* ========================================================================= */}
      {selectedAttentionCategory && (
        <div className="fixed inset-0 bg-[#0E1B3A]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto border border-[#D9E1EC] shadow-2xl space-y-4 p-6">
            
            <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3">
              <div>
                <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full ${selectedAttentionCategory.badgeColor}`}>
                  {selectedAttentionCategory.count} casos en consulta
                </span>
                <h3 className="text-lg font-black text-[#0E1B3A] mt-1">
                  {selectedAttentionCategory.title}
                </h3>
                <p className="text-xs text-[#5D6B82]">
                  {selectedAttentionCategory.description}
                </p>
              </div>

              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="p-1.5 hover:bg-[#EEF2F7] rounded-xl text-[#5D6B82] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border border-[#D9E1EC] rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#EEF2F7] text-[#0E1B3A] font-extrabold uppercase text-[10px]">
                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Detalle / Trámite</th>
                    <th className="p-3">Postulante / Estudiante</th>
                    <th className="p-3">Programa / Área</th>
                    <th className="p-3 text-center">Retraso</th>
                    <th className="p-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F7] text-[#1B2B44]">
                  {selectedAttentionCategory.cases.map((c, idx) => (
                    <tr key={idx} className="hover:bg-[#F5F7FA]">
                      <td className="p-3 font-bold text-[#0E1B3A]">{c.code}</td>
                      <td className="p-3 font-semibold text-[#0E1B3A]">{c.title}</td>
                      <td className="p-3 font-medium text-[#1B2B44]">{c.studentOrApplicant}</td>
                      <td className="p-3 text-[#5D6B82]">
                        <span className="block font-semibold text-[#0E1B3A]">{c.area}</span>
                        <span className="text-[10px]">{c.program}</span>
                      </td>
                      <td className="p-3 text-center font-black text-rose-700">+{c.delayDays}d</td>
                      <td className="p-3 text-right font-bold text-[#1D395D]">{c.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 border-t border-[#EEF2F7] flex justify-between items-center text-xs text-[#5D6B82]">
              <span className="text-[11px] font-semibold">
                Modo Consulta: Registro informativo de supervisión gerencial
              </span>
              <button
                onClick={() => setSelectedAttentionCategory(null)}
                className="px-4 py-2 bg-[#1D395D] text-white text-xs font-bold rounded-xl hover:bg-[#2D4F7D] transition-colors"
              >
                Cerrar Detalle
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
