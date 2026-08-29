import React, { useState, useMemo } from 'react';
import { StrategicAlert } from '../../types/management';
import { 
  BellRing, 
  AlertTriangle, 
  ShieldAlert, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  Sparkles, 
  Eye, 
  Activity, 
  Search, 
  Filter, 
  RotateCcw, 
  ChevronRight, 
  X, 
  ArrowRight, 
  Layers, 
  Calendar, 
  Building2, 
  BookOpen, 
  TrendingUp, 
  TrendingDown, 
  Lock, 
  HelpCircle,
  FileText
} from 'lucide-react';

export interface StrategicAlertsDashboardProps {
  alerts?: StrategicAlert[];
  onOpenAlertDetails?: (alert: StrategicAlert) => void;
  onNavigateView?: (view: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

export type AlertSeverityType = 'Crítica' | 'Alta' | 'Media' | 'Informativa';
export type AlertStatusType = 'Nueva' | 'Revisada' | 'En seguimiento' | 'Resuelta';

export const StrategicAlertsDashboard: React.FC<StrategicAlertsDashboardProps> = ({
  alerts: initialAlertsFromProps,
  onOpenAlertDetails,
  onNavigateView,
  onOpenAIAssistantWithQuery
}) => {
  // ---------------------------------------------------------------------------
  // 1. BASE DE DATOS MOCK DE ALERTAS ESTRATÉGICAS INSTITUCIONALES (GERENCIA)
  // ---------------------------------------------------------------------------
  const defaultMockAlerts: StrategicAlert[] = useMemo(() => [
    {
      id: 'alt-2026-001',
      title: 'Aumento de estudiantes con riesgo alto',
      description: '38 estudiantes presentan riesgo alto, un 11,7 % más que el periodo anterior.',
      severity: 'Crítica',
      status: 'Nueva',
      date: '08 Ago 2026',
      assignedArea: 'Riesgo Estudiantil / Académico',
      relatedKPI: 'Tasa de Riesgo Académico & Deserción',
      program: 'Posgrado General',
      moduleKey: 'dropout-risk',
      currentSituation: 'Incremento sostenido de alumnos con calificaciones inferiores a 51/100 y más de 3 inasistencias en el módulo activo.',
      currentValue: '38 estudiantes',
      previousValue: '34 estudiantes',
      variation: '+11.7%',
      affectedCasesCount: 38,
      possibleFactors: [
        'Reprobación atípica en el examen parcial del módulo de metodología/estadística',
        'Inasistencias continuas no justificadas en las primeras 3 semanas de clases',
        'Falta de contacto o respuesta activa en los canales institucionales de WhatsApp y correo',
        'Retraso en la asignación inicial de tutores de apoyo psicopedagógico'
      ],
      recommendation: 'Convocar reunión extraordinaria con la Dirección Académica para activar el protocolo de tutorías prioritarias y citación directa a estudiantes.',
      rootCause: 'Factores combinados de rendimiento académico parcial y falta de seguimiento tutoral temprano.'
    },
    {
      id: 'alt-2026-002',
      title: 'Incremento de mora crítica',
      description: '24 estudiantes acumulan más de tres cuotas vencidas.',
      severity: 'Alta',
      status: 'En seguimiento',
      date: '07 Ago 2026',
      assignedArea: 'Finanzas',
      relatedKPI: 'Monto de Cartera Vencida (>60 días)',
      program: 'MBA Exec. & Diplomados',
      moduleKey: 'financial-risk',
      currentSituation: 'Cartera en mora crítica superior a 90 días alcanzó $34,500 USD concentrada en cohorte de posgrado.',
      currentValue: '24 estudiantes ($34,500 USD)',
      previousValue: '18 estudiantes ($25,800 USD)',
      variation: '+33.3%',
      affectedCasesCount: 24,
      possibleFactors: [
        'Ajuste en las fechas límite de pago no notificado con suficiente antelación a los estudiantes',
        'Ausencia de recordatorios automatizados de pago previo al vencimiento',
        'Comprobantes de transferencia en revisión manual acumulados en Tesorería',
        'Falta de propuesta de convenios de pago flexibles previa a la restricción de aula virtual'
      ],
      recommendation: 'Autorizar plan flexible de reprogramación de cuotas antes del inicio del siguiente módulo y habilitar canal directo de tesorería.',
      rootCause: 'Desfase en la conciliación de transferencias e inexistencia de plan de facilidades en mora temprana.'
    },
    {
      id: 'alt-2026-003',
      title: 'Caída de conversión en programa',
      description: 'La tasa de conversión del programa MBA disminuyó respecto al periodo anterior.',
      severity: 'Media',
      status: 'Nueva',
      date: '06 Ago 2026',
      assignedArea: 'Admisiones',
      relatedKPI: 'Tasa de Conversión Prospecto -> Inscrito',
      program: 'Maestría en Administración (MBA Exec.)',
      moduleKey: 'admissions',
      currentSituation: 'La conversión efectiva cayó del 17.5% al 14.2% en el embudo de admisiones de la cohorte 2026-I.',
      currentValue: '14.2% conversión',
      previousValue: '17.5% conversión',
      variation: '-3.3%',
      affectedCasesCount: 42,
      possibleFactors: [
        'Demora promedio superior a 48 horas en el primer contacto telefónico por parte de los asesores',
        'Elevada exigencia documental preliminar antes de concretar la entrevista diagnóstica',
        'Campaña activa de la competencia con ofertas de descuento agresivas en matrícula',
        'Postulantes calificados sin gestor comercial asignado en bandeja general'
      ],
      recommendation: 'Revisar tiempos de respuesta de la fuerza comercial e implementar incentivo de matrícula anticipada con asesoría personalizada.',
      rootCause: 'Lentitud en el primer contacto comercial y fricción en la etapa documental inicial.'
    },
    {
      id: 'alt-2026-004',
      title: 'Acumulación de requisitos pendientes',
      description: 'Expedientes de titulación y prórrogas condicionales acumulan retrasos de validación.',
      severity: 'Media',
      status: 'Revisada',
      date: '05 Ago 2026',
      assignedArea: 'Documentación',
      relatedKPI: 'Cotejo y Verificación de Documentos',
      program: 'Diplomado en Derecho Administrativo',
      moduleKey: 'documental',
      currentSituation: '52 expedientes de postulantes y estudiantes matriculados presentan títulos o certificados con prorroga vencida sin validar.',
      currentValue: '52 expedientes',
      previousValue: '38 expedientes',
      variation: '+36.8%',
      affectedCasesCount: 52,
      possibleFactors: [
        'Carga de documentos digitales en baja resolución o con apostillas ilegibles',
        'Proceso manual de verificación ante registros universitarios de origen',
        'Falta de personal exclusivo de cotejo documental durante el pico de matrículas',
        'Notificaciones de subsanación no leídas por los postulantes'
      ],
      recommendation: 'Habilitar mesa de ayuda documental virtual y establecer recordatorios automáticos de carga de archivos.',
      rootCause: 'Capacidad operativa superada en Mesa de Partes durante periodo de alta demanda.'
    },
    {
      id: 'alt-2026-005',
      title: 'Retraso superior al tiempo objetivo en revisión documental',
      description: 'El tiempo medio de atención documental se encuentra en 5.8 días frente a los 2.0 días previstos.',
      severity: 'Alta',
      status: 'En seguimiento',
      date: '04 Ago 2026',
      assignedArea: 'Cuellos de Botella / Procesos',
      relatedKPI: 'Tiempo Promedio de Atención (Días)',
      program: 'Todos los programas',
      moduleKey: 'bottlenecks',
      currentSituation: 'El proceso CB-ADM-01 presenta un retraso promedio de +3.8 días sobre la meta institucional de 2 días hábiles.',
      currentValue: '5.8 días promedio',
      previousValue: '3.2 días promedio',
      variation: '+81.2%',
      affectedCasesCount: 84,
      possibleFactors: [
        'Acumulación de títulos condicionales pendientes de verificación de firma digital ministerial',
        'Falta de reglas de derivación automática de expedientes atascados',
        'Ausencia de personal temporal de refresco en momentos de cierre de cohorte'
      ],
      recommendation: 'Redistribuir la carga de validadores de Secretaría General y automatizar la confirmación de firmas digitales.',
      rootCause: 'Cuello de botella operativo en la etapa de cotejo de firmas ministeriales.'
    },
    {
      id: 'alt-2026-006',
      title: 'Incremento de tareas críticas vencidas',
      description: '31 tareas operativas críticas vencieron su plazo sin registro de cierre ni derivación.',
      severity: 'Alta',
      status: 'Nueva',
      date: '03 Ago 2026',
      assignedArea: 'Tareas & Operaciones',
      relatedKPI: 'Cumplimiento de Compromisos Operativos',
      program: 'Posgrado General',
      moduleKey: 'tasks',
      currentSituation: '31 compromisos etiquetados con prioridad crítica caducaron su fecha límite sin informe de resolución.',
      currentValue: '31 tareas vencidas',
      previousValue: '19 tareas vencidas',
      variation: '+63.1%',
      affectedCasesCount: 31,
      possibleFactors: [
        'Concentración de tareas operativas críticas en una sola jefatura de área',
        'Falta de alertas preventivas de vencimiento en el tablero diario de los funcionarios',
        'Tareas reasignadas a nuevos miembros de equipo sin confirmación de recepción'
      ],
      recommendation: 'Reasignar tareas con más de 5 días de retraso a coordinadores adjuntos y revisar la matriz de responsabilidades.',
      rootCause: 'Sobrecarga en la jefatura de operaciones e interdependencia de respuesta entre áreas.'
    },
    {
      id: 'alt-2026-007',
      title: 'Sincronización de extractos bancarios completada',
      description: 'La inconsistencia temporal en la conciliación de transferencias interbancarias fue solucionada.',
      severity: 'Informativa',
      status: 'Resuelta',
      date: '01 Ago 2026',
      assignedArea: 'Finanzas',
      relatedKPI: 'Conciliación Automática de Extractos',
      program: 'Todos los programas',
      moduleKey: 'financial-risk',
      currentSituation: 'Se restableció el flujo automático de conciliación bancaria con el ERP institucional al 99.4% de efectividad.',
      currentValue: '0 descalces pendientes',
      previousValue: '12 descalces pendientes',
      variation: '-100%',
      affectedCasesCount: 0,
      possibleFactors: [
        'Desfase de la pasarela bancaria durante el fin de semana corregido por soporte de TI'
      ],
      recommendation: 'Mantener el monitoreo de rutina del job de sincronización nocturna.',
      rootCause: 'Interrupción temporal del servicio web de la pasarela bancaria.'
    }
  ], []);

  // Estado local para alertas
  const [alertsList, setAlertsList] = useState<StrategicAlert[]>(() => {
    if (initialAlertsFromProps && initialAlertsFromProps.length > 0) {
      // Unir o usar
      return initialAlertsFromProps.map(a => ({
        ...a,
        severity: (['Crítica', 'Alta', 'Media', 'Informativa'].includes(a.severity) ? a.severity : 'Alta') as any,
        status: (['Nueva', 'Revisada', 'En seguimiento', 'Resuelta'].includes(a.status) ? a.status : 'Nueva') as any,
        currentValue: a.currentValue || '38 casos',
        previousValue: a.previousValue || '34 casos',
        variation: a.variation || '+11.7%',
        affectedCasesCount: a.affectedCasesCount || 38,
        possibleFactors: a.possibleFactors || [a.rootCause || 'Factor en análisis gerencial'],
        currentSituation: a.currentSituation || a.description
      }));
    }
    return defaultMockAlerts;
  });

  // Modal de Detalle de Alerta
  const [selectedAlertForAnalysis, setSelectedAlertForAnalysis] = useState<StrategicAlert | null>(null);

  // ---------------------------------------------------------------------------
  // 2. FILTROS DE ALERTAS ESTRATÉGICAS
  // ---------------------------------------------------------------------------
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('Todas');
  const [selectedStatus, setSelectedStatus] = useState<string>('Todos');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2026-I (Actual)');
  const [selectedProgram, setSelectedProgram] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const handleResetFilters = () => {
    setSelectedCategory('Todas');
    setSelectedSeverity('Todas');
    setSelectedStatus('Todos');
    setSelectedPeriod('2026-I (Actual)');
    setSelectedProgram('Todos');
    setSearchTerm('');
  };

  const isFiltered = 
    selectedCategory !== 'Todas' ||
    selectedSeverity !== 'Todas' ||
    selectedStatus !== 'Todos' ||
    selectedPeriod !== '2026-I (Actual)' ||
    selectedProgram !== 'Todos' ||
    searchTerm !== '';

  // ---------------------------------------------------------------------------
  // 3. FILTRADO DINÁMICO
  // ---------------------------------------------------------------------------
  const filteredAlerts = useMemo(() => {
    return alertsList.filter(alt => {
      // Categoría / Módulo
      if (selectedCategory !== 'Todas') {
        if (!alt.assignedArea.toLowerCase().includes(selectedCategory.toLowerCase())) {
          return false;
        }
      }
      // Severidad
      if (selectedSeverity !== 'Todas' && alt.severity !== selectedSeverity) {
        return false;
      }
      // Estado
      if (selectedStatus !== 'Todos' && alt.status !== selectedStatus) {
        return false;
      }
      // Programa
      if (selectedProgram !== 'Todos') {
        const altProg = alt.program || '';
        if (!altProg.toLowerCase().includes(selectedProgram.toLowerCase()) && !altProg.includes('Todos') && !altProg.includes('Posgrado General')) {
          return false;
        }
      }
      // Buscador (Search)
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const mTitle = alt.title.toLowerCase().includes(q);
        const mDesc = alt.description.toLowerCase().includes(q);
        const mArea = alt.assignedArea.toLowerCase().includes(q);
        const mProg = (alt.program || '').toLowerCase().includes(q);
        if (!mTitle && !mDesc && !mArea && !mProg) return false;
      }
      return true;
    });
  }, [alertsList, selectedCategory, selectedSeverity, selectedStatus, selectedProgram, searchTerm]);

  // ---------------------------------------------------------------------------
  // 4. INDICADORES KPIS (EXIGIDOS EN SECCIÓN 2)
  // ---------------------------------------------------------------------------
  const kpiMetrics = useMemo(() => {
    const totalActivas = alertsList.filter(a => a.status !== 'Resuelta').length;
    const criticas = alertsList.filter(a => a.severity === 'Crítica' && a.status !== 'Resuelta').length;
    const enSeguimiento = alertsList.filter(a => a.status === 'En seguimiento').length;
    const resueltasPeriodo = alertsList.filter(a => a.status === 'Resuelta').length;

    return {
      totalActivas,
      criticas,
      enSeguimiento,
      resueltasPeriodo
    };
  }, [alertsList]);

  // ---------------------------------------------------------------------------
  // 5. ACCIONES DE SEGUIMIENTO EN EL DETALLE
  // ---------------------------------------------------------------------------
  const handleMarkAsReviewed = (alertId: string) => {
    setAlertsList(prev => prev.map(a => a.id === alertId ? { ...a, status: 'Revisada' } : a));
    if (selectedAlertForAnalysis && selectedAlertForAnalysis.id === alertId) {
      setSelectedAlertForAnalysis(prev => prev ? { ...prev, status: 'Revisada' } : null);
    }
  };

  const handleStartFollowUp = (alertId: string) => {
    setAlertsList(prev => prev.map(a => a.id === alertId ? { ...a, status: 'En seguimiento' } : a));
    if (selectedAlertForAnalysis && selectedAlertForAnalysis.id === alertId) {
      setSelectedAlertForAnalysis(prev => prev ? { ...prev, status: 'En seguimiento' } : null);
    }
  };

  const handleNavigateToRelatedModule = (moduleKey?: string) => {
    if (!moduleKey) return;
    if (onNavigateView) {
      onNavigateView(moduleKey);
    }
  };

  const handleOpenAssistantQuery = (query: string) => {
    if (onOpenAIAssistantWithQuery) {
      onOpenAIAssistantWithQuery(query);
    } else if (onNavigateView) {
      onNavigateView('assistant');
    }
  };

  // Helper de formato de Severidad (Badge de color + texto)
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Crítica':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-100 text-rose-700 border border-rose-300 shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            Severidad: Crítica
          </span>
        );
      case 'Alta':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-orange-100 text-orange-800 border border-orange-300 shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            Severidad: Alta
          </span>
        );
      case 'Media':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-800 border border-amber-300 shadow-sm">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            Severidad: Media
          </span>
        );
      case 'Informativa':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black bg-sky-100 text-sky-800 border border-sky-300 shadow-sm">
            <Info className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            Severidad: Informativa
          </span>
        );
    }
  };

  // Helper de formato de Estado (Badge)
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Nueva':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-black bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00] shadow-sm">
            <Sparkles className="w-3 h-3 text-[#F0DD00] shrink-0" />
            Nueva
          </span>
        );
      case 'Revisada':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-[#EEF2F7] text-[#1D395D] border border-[#D9E1EC] shadow-sm">
            <Eye className="w-3 h-3 text-[#1D395D] shrink-0" />
            Revisada
          </span>
        );
      case 'En seguimiento':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-[#1D395D] text-white shadow-sm">
            <Activity className="w-3 h-3 text-[#F0DD00] shrink-0" />
            En seguimiento
          </span>
        );
      case 'Resuelta':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-sm">
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
            Resuelta
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 select-none">

      {/* ========================================================================= */}
      {/* 1. CABECERA Y TITULARES (EXIGIDOS EN SECCIÓN 1)                          */}
      {/* ========================================================================= */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md tracking-wider uppercase">
              Módulo: Alertas Estratégicas
            </span>
            <span className="text-xs text-[#D9E1EC] font-semibold">
              Centro de Alertas Estratégicas
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Alertas Estratégicas SIAO
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl leading-relaxed">
            Seguimiento de situaciones relevantes detectadas en admisiones, riesgo estudiantil, finanzas, documentación y procesos operativos.
          </p>
        </div>

        {/* Indicador de Modo Consulta Gerencial */}
        <div className="bg-[#1D395D] px-4 py-2.5 rounded-xl border border-[#2D4F7D] flex items-center gap-3 text-xs shrink-0 shadow-md">
          <Lock className="w-4 h-4 text-[#F0DD00] shrink-0" />
          <div>
            <span className="text-white font-bold block text-[11px]">Modo Consulta Gerencial</span>
            <span className="text-[10px] text-[#D9E1EC]">Sistemas de detección e inteligencia estratégica</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. INDICADORES GERENCIALES (4 KPIS EXIGIDOS EN SECCIÓN 2)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* KPI 1: Alertas Activas */}
        <div className="p-4 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Alertas Activas</span>
          <div className="text-2xl font-black text-[#0E1B3A]">
            {kpiMetrics.totalActivas} <span className="text-xs font-semibold text-[#5D6B82]">alertas</span>
          </div>
          <span className="text-[10px] font-semibold text-[#5D6B82] block">
            Requieren atención o revisión
          </span>
        </div>

        {/* KPI 2: Alertas Críticas */}
        <div className="p-4 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Alertas Críticas</span>
          <div className="text-2xl font-black text-rose-600">
            {kpiMetrics.criticas}
          </div>
          {kpiMetrics.criticas === 0 ? (
            <span className="text-[10px] font-bold text-emerald-700 block">
              Sin alertas críticas activas
            </span>
          ) : (
            <span className="text-[10px] font-bold text-rose-700 block">
              Prioridad alta de Gerencia
            </span>
          )}
        </div>

        {/* KPI 3: Alertas en Seguimiento */}
        <div className="p-4 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">En Seguimiento</span>
          <div className="text-2xl font-black text-[#1D395D]">
            {kpiMetrics.enSeguimiento}
          </div>
          <span className="text-[10px] font-semibold text-[#1D395D] block">
            Con plan de acción iniciado
          </span>
        </div>

        {/* KPI 4: Alertas Resueltas en el Periodo */}
        <div className="p-4 bg-white rounded-2xl border border-[#D9E1EC] shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#5D6B82] block tracking-wider">Resueltas (Periodo)</span>
          <div className="text-2xl font-black text-emerald-600">
            {kpiMetrics.resueltasPeriodo}
          </div>
          <span className="text-[10px] font-semibold text-emerald-700 block">
            Situaciones normalizadas
          </span>
        </div>

      </div>

      {/* Prompts Rápidos del Asistente SIAO (Sección 11) */}
      <div className="bg-white p-3.5 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#1D395D] text-white rounded-lg">
            <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          </div>
          <span className="font-bold text-[#0E1B3A]">Consultar al Asistente SIAO:</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { label: 'Resume las alertas activas', query: 'Resume las alertas activas registradas en SIAO.' },
            { label: '¿Qué alerta requiere mayor atención?', query: '¿Qué alerta requiere mayor atención gerencial inmediata?' },
            { label: '¿Qué cambió respecto al periodo anterior?', query: '¿Qué cambió en las alertas estratégicas respecto al periodo anterior?' },
            { label: 'Analiza las alertas de deserción', query: 'Analiza en detalle las alertas relacionadas con deserción y riesgo académico.' },
            { label: '¿Qué programas presentan más alertas?', query: '¿Qué programas posgrado presentan mayor cantidad de alertas?' },
            { label: 'Resume los casos críticos', query: 'Resume los casos críticos involucrados en las alertas estratégicas.' }
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleOpenAssistantQuery(item.query)}
              className="px-2.5 py-1 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all shadow-sm active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. BARRA DE FILTROS GERENCIALES (EXIGIDOS EN SECCIÓN 7)                   */}
      {/* ========================================================================= */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        
        <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider">
              Filtros de Alertas Estratégicas
            </h3>
            <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
              Filtra alertas por categoría, severidad, estado y programa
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

        {/* Fila de Controles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          
          {/* Buscador */}
          <div className="lg:col-span-1">
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Buscador</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5D6B82] absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por título..."
                className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl pl-8 pr-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D] text-xs"
              />
            </div>
          </div>

          {/* Categoría / Módulo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Categoría / Módulo</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las categorías</option>
              <option value="Riesgo Estudiantil">Riesgo Estudiantil / Académico</option>
              <option value="Finanzas">Finanzas / Mora</option>
              <option value="Admisiones">Admisiones</option>
              <option value="Documentación">Documentación</option>
              <option value="Cuellos de Botella">Cuellos de Botella / Procesos</option>
              <option value="Tareas">Tareas & Operaciones</option>
            </select>
          </div>

          {/* Severidad */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Severidad</label>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todas">Todas las severidades</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Media">Media</option>
              <option value="Informativa">Informativa</option>
            </select>
          </div>

          {/* Estado */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Estado</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Nueva">Nueva</option>
              <option value="Revisada">Revisada</option>
              <option value="En seguimiento">En seguimiento</option>
              <option value="Resuelta">Resuelta</option>
            </select>
          </div>

          {/* Periodo */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Periodo</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="2026-I (Actual)">2026-I (Actual)</option>
              <option value="Trimestre Anterior">Trimestre Anterior</option>
              <option value="Últimos 30 días">Últimos 30 días</option>
              <option value="Año 2025">Año 2025</option>
            </select>
          </div>

          {/* Programa */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] mb-1">Programa</label>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl px-2.5 py-1.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
            >
              <option value="Todos">Todos los programas</option>
              <option value="MBA Exec.">MBA Executive</option>
              <option value="Derecho Administrativo">Dip. Derecho Admin.</option>
              <option value="Marketing Digital">Dip. Marketing Digital</option>
              <option value="Derecho Constitucional">Maestría Derecho Const.</option>
              <option value="Gestión Pública">Especialización Gestión Pública</option>
            </select>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. LISTADO DE ALERTAS ESTRATÉGICAS (EXIGIDOS EN SECCIÓN 6)                */}
      {/* ========================================================================= */}
      <div className="space-y-4">
        
        {/* Cabecera del Listado */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#1D395D]" />
            <h3 className="text-sm font-bold text-[#0E1B3A]">
              Alertas Estratégicas Detectadas
            </h3>
            <span className="text-xs text-[#5D6B82] font-semibold">
              ({filteredAlerts.length} {filteredAlerts.length === 1 ? 'alerta' : 'alertas'})
            </span>
          </div>

          <span className="text-xs font-bold text-[#5D6B82]">
            Ordenado por prioridad de severidad
          </span>
        </div>

        {/* ESTADO VACÍO (EXIGIDO EN SECCIÓN 10) */}
        {filteredAlerts.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-[#D9E1EC] text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 bg-[#EEF2F7] text-[#1D395D] rounded-full flex items-center justify-center mx-auto border border-[#D9E1EC]">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-base font-black text-[#0E1B3A]">
                No hay alertas estratégicas activas.
              </h3>
              <p className="text-xs text-[#5D6B82] leading-relaxed">
                Los indicadores actuales se encuentran dentro de los rangos establecidos para este filtro.
              </p>
            </div>
            
            <button
              onClick={() => {
                handleResetFilters();
                setSelectedStatus('Resuelta');
              }}
              className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-xs font-bold rounded-xl transition-all shadow-sm active:scale-95 inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" />
              Ver alertas resueltas recientemente
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredAlerts.map((alt) => (
              <div
                key={alt.id}
                className={`bg-white p-5 rounded-2xl border shadow-sm transition-all hover:shadow-md space-y-3 ${
                  alt.severity === 'Crítica' ? 'border-rose-300 bg-rose-50/20' :
                  alt.severity === 'Alta' ? 'border-orange-300 bg-orange-50/20' :
                  alt.severity === 'Media' ? 'border-amber-200' : 'border-[#D9E1EC]'
                }`}
              >
                
                {/* Fila Superior: Badges y Fecha */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F7] pb-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    
                    {/* Badge Categoría / Módulo */}
                    <span className="px-2.5 py-0.5 text-[11px] font-black bg-[#1D395D] text-white rounded-md">
                      {alt.assignedArea}
                    </span>

                    {/* Badge Programa */}
                    {alt.program && (
                      <span className="px-2.5 py-0.5 text-[11px] font-bold bg-[#EEF2F7] text-[#0E1B3A] rounded-md border border-[#D9E1EC]">
                        {alt.program}
                      </span>
                    )}

                    {/* Severidad (Badge exigido) */}
                    {getSeverityBadge(alt.severity)}

                    {/* Estado (Badge exigido) */}
                    {getStatusBadge(alt.status)}
                  </div>

                  {/* Fecha de detección */}
                  <div className="flex items-center gap-1 text-[11px] text-[#5D6B82] font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#5D6B82]" />
                    <span>Detectada: {alt.date}</span>
                  </div>
                </div>

                {/* Título y Resumen */}
                <div>
                  <h3 className="text-base font-black text-[#0E1B3A] tracking-tight mb-1">
                    {alt.title}
                  </h3>
                  <p className="text-xs text-[#1B2B44] leading-relaxed bg-[#F5F7FA] p-3 rounded-xl border border-[#D9E1EC]">
                    {alt.description}
                  </p>
                </div>

                {/* Métricas y Datos Clave */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                  
                  <div className="p-2 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Situación Actual</span>
                    <span className="font-bold text-[#0E1B3A] text-[11px] truncate block">{alt.currentValue || '38 casos'}</span>
                  </div>

                  <div className="p-2 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Periodo Anterior</span>
                    <span className="font-bold text-[#5D6B82] text-[11px] block">{alt.previousValue || '34 casos'}</span>
                  </div>

                  <div className="p-2 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Variación</span>
                    <span className={`font-black text-[11px] block ${
                      (alt.variation || '').startsWith('+') ? 'text-rose-600' : 'text-emerald-600'
                    }`}>
                      {alt.variation || '+11.7%'}
                    </span>
                  </div>

                  <div className="p-2 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Casos Afectados</span>
                    <span className="font-black text-[#1D395D] text-[11px] block">{alt.affectedCasesCount || 38} casos</span>
                  </div>

                </div>

                {/* Pie de Alerta: Botón de Análisis Gerencial */}
                <div className="flex items-center justify-between pt-2 border-t border-[#EEF2F7]">
                  <div className="text-[11px] text-[#5D6B82] font-semibold flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#1D395D]" />
                    <span>KPI Relacionado: <strong className="text-[#0E1B3A] font-bold">{alt.relatedKPI}</strong></span>
                  </div>

                  <button
                    onClick={() => setSelectedAlertForAnalysis(alt)}
                    className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-xs font-black rounded-xl transition-all shadow-sm active:scale-95 flex items-center gap-2 shrink-0"
                  >
                    <span>Ver análisis</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#F0DD00]" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* 5. MODAL DE DETALLE DE ALERTA (ANÁLISIS GERENCIAL - SECCIÓN 8)          */}
      {/* ========================================================================= */}
      {selectedAlertForAnalysis && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-[#D9E1EC] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            
            {/* Header del Modal */}
            <div className="bg-[#0E1B3A] text-white p-5 flex items-start justify-between gap-4 border-b border-[#2D4F7D]">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 text-[10px] font-black bg-[#1D395D] text-white rounded-md">
                    {selectedAlertForAnalysis.assignedArea}
                  </span>
                  {getSeverityBadge(selectedAlertForAnalysis.severity)}
                  {getStatusBadge(selectedAlertForAnalysis.status)}
                </div>
                <h3 className="text-xl font-black text-white leading-tight">
                  {selectedAlertForAnalysis.title}
                </h3>
                <p className="text-xs text-[#D9E1EC] mt-1">
                  Fecha de detección: {selectedAlertForAnalysis.date} • Módulo: {selectedAlertForAnalysis.assignedArea}
                </p>
              </div>

              <button
                onClick={() => setSelectedAlertForAnalysis(null)}
                className="p-2 text-[#D9E1EC] hover:text-white hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cuerpo del Modal */}
            <div className="p-6 space-y-5 overflow-y-auto text-xs text-[#0E1B3A]">
              
              {/* Situación Actual y Valores Comparativos */}
              <div className="bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#D9E1EC] pb-2">
                  <h4 className="font-extrabold text-sm text-[#0E1B3A] flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-[#1D395D]" />
                    Situación Actual e Indicadores
                  </h4>
                  <span className="text-[11px] font-bold text-[#1D395D]">
                    Periodo 2026-I
                  </span>
                </div>

                <p className="text-xs text-[#1B2B44] leading-relaxed">
                  {selectedAlertForAnalysis.currentSituation || selectedAlertForAnalysis.description}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="p-2.5 bg-white rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Valor Actual</span>
                    <span className="font-black text-sm text-[#0E1B3A]">{selectedAlertForAnalysis.currentValue || '38'}</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Periodo Anterior</span>
                    <span className="font-black text-sm text-[#5D6B82]">{selectedAlertForAnalysis.previousValue || '34'}</span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Variación</span>
                    <span className={`font-black text-sm ${
                      (selectedAlertForAnalysis.variation || '').startsWith('+') ? 'text-rose-600' : 'text-emerald-600'
                    }`}>
                      {selectedAlertForAnalysis.variation || '+11.7%'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-[#D9E1EC]">
                    <span className="text-[10px] text-[#5D6B82] font-bold block uppercase">Casos Afectados</span>
                    <span className="font-black text-sm text-[#1D395D]">{selectedAlertForAnalysis.affectedCasesCount || 38} casos</span>
                  </div>
                </div>
              </div>

              {/* Posibles Factores (SEÑALES O HIPÓTESIS - SECCIÓN 9) */}
              <div className="bg-white border border-[#D9E1EC] rounded-2xl p-4 space-y-2.5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0E1B3A]">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Posibles Factores Detectados (Señales o hipótesis identificadas - no causa comprobada):</span>
                </div>

                <ul className="space-y-1.5 pl-2">
                  {(selectedAlertForAnalysis.possibleFactors || [selectedAlertForAnalysis.rootCause]).map((factor, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#1B2B44] leading-normal">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1D395D] mt-1.5 shrink-0" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recomendación de Seguimiento Gerencial */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
                <h4 className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-700" />
                  Recomendación de Seguimiento Gerencial:
                </h4>
                <p className="text-xs text-amber-950 leading-relaxed font-medium">
                  {selectedAlertForAnalysis.recommendation}
                </p>
              </div>

            </div>

            {/* Pie de Modal con Acciones Gerenciales */}
            <div className="bg-[#F5F7FA] p-4 border-t border-[#D9E1EC] flex flex-wrap items-center justify-between gap-3 text-xs">
              
              <div className="flex flex-wrap items-center gap-2">
                
                {/* Botón Ver Módulo Relacionado */}
                {selectedAlertForAnalysis.moduleKey && (
                  <button
                    onClick={() => {
                      handleNavigateToRelatedModule(selectedAlertForAnalysis.moduleKey);
                      setSelectedAlertForAnalysis(null);
                    }}
                    className="px-3.5 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#F0DD00]" />
                    Ver módulo relacionado
                  </button>
                )}

                {/* Botón Marcar como Revisada */}
                {selectedAlertForAnalysis.status !== 'Revisada' && selectedAlertForAnalysis.status !== 'Resuelta' && (
                  <button
                    onClick={() => handleMarkAsReviewed(selectedAlertForAnalysis.id)}
                    className="px-3 py-2 bg-white hover:bg-[#EEF2F7] text-[#1D395D] border border-[#D9E1EC] font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Marcar como revisada
                  </button>
                )}

                {/* Botón Iniciar Seguimiento */}
                {selectedAlertForAnalysis.status !== 'En seguimiento' && selectedAlertForAnalysis.status !== 'Resuelta' && (
                  <button
                    onClick={() => handleStartFollowUp(selectedAlertForAnalysis.id)}
                    className="px-3 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-[#F0DD00] font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95 border border-[#F0DD00]/30"
                  >
                    <Activity className="w-3.5 h-3.5 text-[#F0DD00]" />
                    Iniciar seguimiento
                  </button>
                )}
              </div>

              <button
                onClick={() => setSelectedAlertForAnalysis(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition-colors"
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Pie de Garantía de Solo Consulta Gerencial */}
      <div className="bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl p-4 text-[11px] text-[#5D6B82] leading-relaxed flex items-center gap-3">
        <Info className="w-4 h-4 text-[#1D395D] shrink-0" />
        <span>
          <strong>Aviso institucional SIAO:</strong> Las alertas estratégicas y las hipótesis de posibles factores son procesadas automáticamente con fines de análisis gerencial. El Asistente SIAO puede analizar, resumir y recomendar, pero no modifica de forma automática los registros oficiales ni académicos de la institución.
        </span>
      </div>

    </div>
  );
};
