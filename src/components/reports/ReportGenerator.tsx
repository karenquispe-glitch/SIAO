import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Clock, 
  Printer, 
  FileSpreadsheet, 
  Sparkles, 
  Eye, 
  RefreshCw, 
  ArrowLeft, 
  ArrowRight, 
  Shield, 
  Filter, 
  Layers, 
  Bot, 
  HelpCircle, 
  Check, 
  X, 
  Lock, 
  AlertTriangle, 
  TrendingUp, 
  Building2, 
  Calendar, 
  User,
  Info,
  BarChart2,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { GlobalFilters, ExecutiveReport } from '../../types/management';
import { MOCK_REPORTS_HISTORY } from '../../mockData';

interface ReportGeneratorProps {
  filters: GlobalFilters;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({ filters }) => {
  // ---------------------------------------------------------------------------
  // 1. ESTADOS DE CONFIGURACIÓN DEL REPORTE
  // ---------------------------------------------------------------------------
  const [reportType, setReportType] = useState<string>('Reporte Ejecutivo General');
  const [gestion, setGestion] = useState<string>(filters.gestion || '2026-I');
  const [periodo, setPeriodo] = useState<string>(filters.month || 'Julio 2026');
  const [programa, setPrograma] = useState<string>(filters.programa || 'Todos los programas');
  const [modalidad, setModalidad] = useState<string>(filters.modalidad || 'Todas las modalidades');

  // Título personalizado o autogenerado
  const [customTitle, setCustomTitle] = useState<string>('Informe Ejecutivo de Estado Institucional SIAO');

  // Secciones a incluir (10 Secciones exigidas en Sección 4)
  const [sections, setSections] = useState({
    resumen: true,
    admisiones: true,
    academico: true,
    desercion: true,
    financiero: true,
    documental: true,
    tareas: true,
    bottlenecks: true,
    alertas: true,
    comparativo: true,
  });

  // Estado de vista previa (Sección 5)
  const [showPreview, setShowPreview] = useState<boolean>(false);

  // Estados de generación simulada (Sección 6)
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgressStep, setGenerationProgressStep] = useState<string>('');
  const [lastGeneratedReport, setLastGeneratedReport] = useState<ExecutiveReport | null>(null);

  // Historial de Reportes (Sección 7)
  const [history, setHistory] = useState<ExecutiveReport[]>(() => {
    // Inicializar con el MOCK_REPORTS_HISTORY
    return MOCK_REPORTS_HISTORY.map(r => ({
      ...r,
      gestion: r.filtersApplied?.gestion || '2026-I',
      period: r.period || 'Julio 2026',
      program: r.filtersApplied?.programa || 'Todos los programas',
      modalidad: r.filtersApplied?.modalidad || 'Todas las modalidades',
      status: 'Generado',
      kpiCount: 24,
      sectionsIncluded: ['Resumen ejecutivo', 'Admisiones', 'Indicadores académicos', 'Riesgo de deserción', 'Riesgo financiero', 'Alertas estratégicas']
    }));
  });

  // Modal para ver reporte del historial
  const [viewingHistoryReport, setViewingHistoryReport] = useState<ExecutiveReport | null>(null);

  // State del Asistente SIAO en Reportes (Sección 9 & 10)
  const [aiAnalysisDraft, setAiAnalysisDraft] = useState<string | null>(
    'Se observa un incremento del 4.98% en la matrícula total respecto al periodo previo. No obstante, 38 estudiantes registran nivel crítico de riesgo académico en posgrado, por lo que se sugiere priorizar el seguimiento de tutorías en las primeras semanas del módulo.'
  );
  const [aiAssistantQuery, setAiAssistantQuery] = useState<string>('');
  const [aiThinking, setAiThinking] = useState<boolean>(false);

  // ---------------------------------------------------------------------------
  // 2. CAMBIO AUTOMÁTICO DE SECCIONES SEGÚN TIPO DE REPORTE (SECCIÓN 2 & 4)
  // ---------------------------------------------------------------------------
  const handleReportTypeChange = (newType: string) => {
    setReportType(newType);

    // Si es personalizado, permitir selección manual libre
    if (newType === 'Reporte Personalizado') {
      return;
    }

    // Presets según tipo
    switch (newType) {
      case 'Reporte de Admisiones':
        setSections({
          resumen: true,
          admisiones: true,
          academico: false,
          desercion: false,
          financiero: false,
          documental: true,
          tareas: false,
          bottlenecks: true,
          alertas: true,
          comparativo: true,
        });
        break;
      case 'Reporte de Indicadores Académicos':
        setSections({
          resumen: true,
          admisiones: false,
          academico: true,
          desercion: true,
          financiero: false,
          documental: false,
          tareas: true,
          bottlenecks: false,
          alertas: true,
          comparativo: true,
        });
        break;
      case 'Reporte de Riesgo de Deserción':
        setSections({
          resumen: true,
          admisiones: false,
          academico: true,
          desercion: true,
          financiero: false,
          documental: false,
          tareas: true,
          bottlenecks: false,
          alertas: true,
          comparativo: true,
        });
        break;
      case 'Reporte de Riesgo Financiero':
        setSections({
          resumen: true,
          admisiones: false,
          academico: false,
          desercion: true,
          financiero: true,
          documental: false,
          tareas: false,
          bottlenecks: false,
          alertas: true,
          comparativo: true,
        });
        break;
      case 'Reporte Documental':
        setSections({
          resumen: true,
          admisiones: true,
          academico: false,
          desercion: false,
          financiero: false,
          documental: true,
          tareas: false,
          bottlenecks: true,
          alertas: false,
          comparativo: false,
        });
        break;
      case 'Reporte de Seguimiento Operativo':
        setSections({
          resumen: true,
          admisiones: false,
          academico: false,
          desercion: false,
          financiero: false,
          documental: true,
          tareas: true,
          bottlenecks: true,
          alertas: true,
          comparativo: true,
        });
        break;
      case 'Reporte Ejecutivo General':
      default:
        setSections({
          resumen: true,
          admisiones: true,
          academico: true,
          desercion: true,
          financiero: true,
          documental: true,
          tareas: true,
          bottlenecks: true,
          alertas: true,
          comparativo: true,
        });
        break;
    }
  };

  // Cálculo dinámico de cantidad de indicadores (Sección 5)
  const activeSectionsList = useMemo(() => {
    const list: string[] = [];
    if (sections.resumen) list.push('Resumen ejecutivo');
    if (sections.admisiones) list.push('Admisiones & Embudo');
    if (sections.academico) list.push('Indicadores académicos');
    if (sections.desercion) list.push('Riesgo de deserción');
    if (sections.financiero) list.push('Riesgo financiero');
    if (sections.documental) list.push('Documentación & Expedientes');
    if (sections.tareas) list.push('Tareas y carga operativa');
    if (sections.bottlenecks) list.push('Cuellos de botella');
    if (sections.alertas) list.push('Alertas estratégicas');
    if (sections.comparativo) list.push('Comparación con periodo anterior');
    return list;
  }, [sections]);

  const calculatedKPICount = useMemo(() => {
    return activeSectionsList.length * 4 + 2; // ~18-42 indicadores según secciones
  }, [activeSectionsList]);

  // Document Title dinámico
  const fullDocumentTitle = useMemo(() => {
    return `${customTitle} - ${periodo} (${gestion})`;
  }, [customTitle, periodo, gestion]);

  // ---------------------------------------------------------------------------
  // 3. GENERACIÓN SIMULADA DE REPORTE (SECCIÓN 6)
  // ---------------------------------------------------------------------------
  const handleTriggerGeneration = (format: 'PDF' | 'Excel') => {
    setIsGenerating(true);
    setGenerationProgressStep('Iniciando compilación de indicadores autorizados...');

    setTimeout(() => {
      setGenerationProgressStep(`Consultando métricas de Sede: ${filters.sede} (${programa})...`);
    }, 600);

    setTimeout(() => {
      setGenerationProgressStep(`Maquetando secciones (${activeSectionsList.length} activas) en formato ${format}...`);
    }, 1200);

    setTimeout(() => {
      setIsGenerating(false);
      setGenerationProgressStep('');

      const newReport: ExecutiveReport = {
        id: `REP-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        title: fullDocumentTitle,
        type: reportType,
        format,
        gestion,
        period: periodo,
        program: programa,
        modalidad,
        generatedAt: new Date().toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' }),
        generatedBy: 'Gerencia General (M. López)',
        filtersApplied: {
          ...filters,
          gestion,
          month: periodo,
          programa,
          modalidad,
        },
        summary: aiAnalysisDraft || 'Informe ejecutivo consolidado generado automáticamente con métricas de gestión.',
        keyInsights: [
          `Métricas procesadas para la sede ${filters.sede}.`,
          `Totales de indicadores tabulados: ${calculatedKPICount} variables.`,
          `Comportamiento académico y financiero dentro del estándar institucional.`
        ],
        recommendations: [
          'Efectuar revisión de cartera en mora temprana.',
          'Reforzar seguimiento de tutorías en casos con riesgo alto.'
        ],
        sectionsIncluded: activeSectionsList,
        kpiCount: calculatedKPICount,
        isAIAssisted: !!aiAnalysisDraft,
        status: 'Generado',
      };

      setLastGeneratedReport(newReport);
      setHistory(prev => [newReport, ...prev]);
      setShowPreview(false);
    }, 1800);
  };

  // Acción: Generar nuevamente desde un elemento del historial (Sección 7)
  const handleRecreateFromHistory = (item: ExecutiveReport) => {
    setReportType(item.type || 'Reporte Ejecutivo General');
    setGestion(item.gestion || item.filtersApplied?.gestion || '2026-I');
    setPeriodo(item.period || item.filtersApplied?.month || 'Julio 2026');
    setPrograma(item.program || item.filtersApplied?.programa || 'Todos los programas');
    setModalidad(item.modalidad || item.filtersApplied?.modalidad || 'Todas las modalidades');
    setCustomTitle(item.title.split(' - ')[0] || 'Informe Ejecutivo de Estado Institucional SIAO');
    setShowPreview(true);
    setViewingHistoryReport(null);
  };

  // ---------------------------------------------------------------------------
  // 4. CONSULTAS AL ASISTENTE SIAO EN REPORTES (SECCIÓN 9)
  // ---------------------------------------------------------------------------
  const handleRunAIAssistantQuery = (queryText: string) => {
    setAiThinking(true);
    setAiAssistantQuery(queryText);

    setTimeout(() => {
      setAiThinking(false);
      if (queryText.includes('resumen ejecutivo')) {
        setAiAnalysisDraft(
          'Resumen Ejecutivo SIAO: En el periodo activo 2026-I, la sede registra una estabilidad en conversión de admisiones (28.5%). Sin embargo, 38 estudiantes concentran riesgo académico en posgrado y la cartera morosa a >60 días suma $34,500 USD, recomendándose acciones de acompañamiento tutoral y facilidades de pago.'
        );
      } else if (queryText.includes('indicadores')) {
        setAiAnalysisDraft(
          'Sugerencia de Contenido SIAO: Para este tipo de informe se recomienda priorizar los KPIs de Tasa de Retención, Conversión por Canal Comercial, % de Cumplimiento de Tutorías y Mora Crítica.'
        );
      } else if (queryText.includes('riesgos')) {
        setAiAnalysisDraft(
          'Análisis de Riesgos SIAO: Los dos riesgos principales son el incremento del 11.7% en deserción potencial de la cohorte de posgrado y la acumulación de 52 expedientes en revisión de títulos condicionales.'
        );
      } else if (queryText.includes('periodo anterior')) {
        setAiAnalysisDraft(
          'Comparativa SIAO: La matrícula creció un +4.98% respecto a 2025-II, mientras que la mora temprana disminuyó un -3.2% gracias a las notificaciones automáticas.'
        );
      } else {
        setAiAnalysisDraft(
          `Respuesta SIAO: Análisis consolidado sobre "${queryText}". Los datos institucionales reflejan un desempeño operativo estable bajo los parámetros de ${filters.sede}.`
        );
      }
    }, 700);
  };

  return (
    <div className="space-y-6 select-none">

      {/* ========================================================================= */}
      {/* 1. CABECERA & TEXTOS CORREGIDOS (EXIGIDOS EN SECCIÓN 1)                   */}
      {/* ========================================================================= */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            {/* Texto corregido: "Módulo: Reportes" */}
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md tracking-wider uppercase">
              Módulo: Reportes
            </span>
            {/* Texto corregido: "Centro de Reportes Gerenciales" (Sin repetir ESAM Santa Cruz) */}
            <span className="text-xs text-[#D9E1EC] font-semibold">
              Centro de Reportes Gerenciales
            </span>
          </div>

          {/* Título Oficial Mantener: "Generador de Reportes Ejecutivos SIAO" */}
          <h2 className="text-2xl font-black text-white tracking-tight">
            Generador de Reportes Ejecutivos SIAO
          </h2>

          {/* Subtítulo Actualizado Exigido */}
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-3xl leading-relaxed">
            Genera informes ejecutivos con indicadores, gráficos, comparaciones y análisis para apoyar la toma de decisiones.
          </p>
        </div>

        {/* Notificación de Seguridad Contextual (Sección 11) */}
        <div className="bg-[#1D395D] px-4 py-3 rounded-xl border border-[#2D4F7D] flex items-center gap-3 text-xs shrink-0 shadow-md">
          <Shield className="w-5 h-5 text-[#F0DD00] shrink-0" />
          <div>
            <span className="text-white font-bold block text-[11px]">Contexto Autorizado</span>
            <span className="text-[10px] text-[#D9E1EC]">Sede: <strong className="text-white font-black">{filters.sede}</strong> • Rol Gerencial</span>
          </div>
        </div>
      </div>

      {/* Banner de Confirmación de Generación Reciente */}
      {lastGeneratedReport && !showPreview && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-950 rounded-2xl text-xs font-bold flex flex-wrap items-center justify-between gap-3 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span className="block font-black text-[#0E1B3A]">¡Reporte generado con éxito!</span>
              <span className="text-[11px] font-semibold text-emerald-800">
                "{lastGeneratedReport.title}" ({lastGeneratedReport.format}) listo para su descarga oficial.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => alert(`Iniciando descarga oficial de ${lastGeneratedReport.id}.${lastGeneratedReport.format.toLowerCase()}`)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Archivo Oficial</span>
            </button>
            <button
              onClick={() => setLastGeneratedReport(null)}
              className="p-1.5 text-emerald-700 hover:text-emerald-950 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VISTA A: FORMULARIO Y HISTORIAL (MODO EDICIÓN DE PARÁMETROS)             */}
      {/* ========================================================================= */}
      {!showPreview ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Panel Izquierdo: Configuración del Informe (2 columnas) */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
                <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#1D395D]" />
                  Configuración y Parámetros del Informe
                </h3>

                <span className="text-[10px] text-[#5D6B82] font-semibold bg-[#F5F7FA] px-2 py-0.5 rounded border border-[#D9E1EC]">
                  Ajuste los parámetros antes de previsualizar
                </span>
              </div>

              <div className="space-y-4 text-xs">
                
                {/* 1. Título del Documento */}
                <div>
                  <label className="block font-bold text-[#0E1B3A] mb-1">Título del Documento Gerencial:</label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Ej. Informe Ejecutivo de Estado Institucional SIAO"
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
                  />
                </div>

                {/* 2. Seleccionar Tipo de Reporte (SECCIÓN 2) */}
                <div>
                  <label className="block font-bold text-[#0E1B3A] mb-1">Tipo de Reporte Gerencial:</label>
                  <select
                    value={reportType}
                    onChange={(e) => handleReportTypeChange(e.target.value)}
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2.5 font-bold text-[#0E1B3A] focus:outline-none focus:ring-2 focus:ring-[#1D395D]"
                  >
                    <option value="Reporte Ejecutivo General">Reporte Ejecutivo General</option>
                    <option value="Reporte de Admisiones">Reporte de Admisiones</option>
                    <option value="Reporte de Indicadores Académicos">Reporte de Indicadores Académicos</option>
                    <option value="Reporte de Riesgo de Deserción">Reporte de Riesgo de Deserción</option>
                    <option value="Reporte de Riesgo Financiero">Reporte de Riesgo Financiero</option>
                    <option value="Reporte Documental">Reporte Documental</option>
                    <option value="Reporte de Seguimiento Operativo">Reporte de Seguimiento Operativo</option>
                    <option value="Reporte Personalizado">Reporte Personalizado</option>
                  </select>
                </div>

                {/* 3. Filtros del Informe (SECCIÓN 3: Gestión, Periodo, Programa, Modalidad + Sede de Top Bar) */}
                <div className="p-4 bg-[#F5F7FA] rounded-2xl border border-[#D9E1EC] space-y-3">
                  <span className="text-[11px] font-extrabold text-[#0E1B3A] uppercase tracking-wider block">
                    Filtros y Alcance del Informe
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    
                    {/* Gestión */}
                    <div>
                      <label className="block font-bold text-[#5D6B82] mb-1">Gestión Académica:</label>
                      <select
                        value={gestion}
                        onChange={(e) => setGestion(e.target.value)}
                        className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2 font-bold text-[#0E1B3A]"
                      >
                        <option value="2026-I">Gestión 2026-I (Actual)</option>
                        <option value="2026-II">Gestión 2026-II</option>
                        <option value="2025-II">Gestión 2025-II</option>
                        <option value="2025-I">Gestión 2025-I</option>
                      </select>
                    </div>

                    {/* Periodo */}
                    <div>
                      <label className="block font-bold text-[#5D6B82] mb-1">Periodo Evaluado:</label>
                      <select
                        value={periodo}
                        onChange={(e) => setPeriodo(e.target.value)}
                        className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2 font-bold text-[#0E1B3A]"
                      >
                        <option value="Julio 2026">Julio 2026 (Mes Actual)</option>
                        <option value="Junio 2026">Junio 2026</option>
                        <option value="Mayo 2026">Mayo 2026</option>
                        <option value="Trimestre Actual (2026-I)">Trimestre Actual (2026-I)</option>
                        <option value="Consolidado Anual 2026">Consolidado Anual 2026</option>
                      </select>
                    </div>

                    {/* Programa */}
                    <div>
                      <label className="block font-bold text-[#5D6B82] mb-1">Programa / Oferta:</label>
                      <select
                        value={programa}
                        onChange={(e) => setPrograma(e.target.value)}
                        className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2 font-bold text-[#0E1B3A]"
                      >
                        <option value="Todos los programas">Todos los programas</option>
                        <option value="Maestría en Administración (MBA Exec.)">Maestría en Administración (MBA Exec.)</option>
                        <option value="Diplomado en Derecho Administrativo">Diplomado en Derecho Administrativo</option>
                        <option value="Diplomado en Marketing Digital">Diplomado en Marketing Digital</option>
                        <option value="Maestría en Derecho Constitucional">Maestría en Derecho Constitucional</option>
                        <option value="Especialización en Gestión Pública">Especialización en Gestión Pública</option>
                      </select>
                    </div>

                    {/* Modalidad */}
                    <div>
                      <label className="block font-bold text-[#5D6B82] mb-1">Modalidad:</label>
                      <select
                        value={modalidad}
                        onChange={(e) => setModalidad(e.target.value)}
                        className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2 font-bold text-[#0E1B3A]"
                      >
                        <option value="Todas las modalidades">Todas las modalidades</option>
                        <option value="Presencial">Presencial</option>
                        <option value="Virtual / Online">Virtual / Online</option>
                        <option value="Híbrida">Híbrida</option>
                        <option value="Semipresencial">Semipresencial</option>
                      </select>
                    </div>

                  </div>

                  {/* Sede obtenida del selector superior */}
                  <div className="pt-2 border-t border-[#EEF2F7] flex items-center justify-between text-[11px] text-[#5D6B82]">
                    <span className="flex items-center gap-1 font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-[#1D395D]" />
                      Sede seleccionada en barra superior:
                    </span>
                    <span className="px-2.5 py-0.5 bg-[#1D395D] text-white font-extrabold rounded-md">
                      {filters.sede}
                    </span>
                  </div>
                </div>

                {/* 4. Secciones a Incluir (SECCIÓN 4: 10 Checkboxes exigidos) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="font-bold text-[#0E1B3A]">Secciones a incluir en el informe:</label>
                    {reportType === 'Reporte Personalizado' && (
                      <span className="text-[10px] font-bold text-[#1D395D] bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                        Selección personalizada libre
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#F5F7FA] p-3.5 rounded-2xl border border-[#D9E1EC]">
                    
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.resumen}
                        onChange={(e) => setSections({ ...sections, resumen: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>1. Resumen ejecutivo</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.admisiones}
                        onChange={(e) => setSections({ ...sections, admisiones: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>2. Admisiones & Embudo</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.academico}
                        onChange={(e) => setSections({ ...sections, academico: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>3. Indicadores académicos</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.desercion}
                        onChange={(e) => setSections({ ...sections, desercion: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>4. Riesgo de deserción</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.financiero}
                        onChange={(e) => setSections({ ...sections, financiero: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>5. Riesgo financiero & Mora</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.documental}
                        onChange={(e) => setSections({ ...sections, documental: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>6. Documentación & Requisitos</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.tareas}
                        onChange={(e) => setSections({ ...sections, tareas: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>7. Tareas y carga operativa</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.bottlenecks}
                        onChange={(e) => setSections({ ...sections, bottlenecks: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>8. Cuellos de botella</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.alertas}
                        onChange={(e) => setSections({ ...sections, alertas: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>9. Alertas estratégicas</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#0E1B3A]">
                      <input
                        type="checkbox"
                        checked={sections.comparativo}
                        onChange={(e) => setSections({ ...sections, comparativo: e.target.checked })}
                        className="rounded text-[#1D395D] focus:ring-[#1D395D] w-4 h-4"
                      />
                      <span>10. Comparación con periodo anterior</span>
                    </label>

                  </div>
                </div>

              </div>

              {/* Botones Principales para ir a la Vista Previa o Generar Directamente */}
              <div className="pt-4 border-t border-[#EEF2F7] flex flex-wrap items-center justify-between gap-3">
                <div className="text-[11px] text-[#5D6B82] font-semibold">
                  Secciones seleccionadas: <strong className="text-[#0E1B3A]">{activeSectionsList.length} de 10</strong> ({calculatedKPICount} indicadores)
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setShowPreview(true)}
                    className="px-5 py-2.5 text-xs font-black bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all flex items-center gap-2 active:scale-95"
                  >
                    <Eye className="w-4 h-4 text-[#F0DD00]" />
                    <span>Ver Vista Previa del Contenido</span>
                  </button>
                </div>
              </div>

            </div>

            {/* ========================================================================= */}
            {/* 5. SECCIÓN ASISTENTE SIAO (EXIGIDOS EN SECCIÓN 9 & 10)                    */}
            {/* ========================================================================= */}
            <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#0E1B3A] text-white rounded-lg">
                    <Sparkles className="w-4 h-4 text-[#F0DD00]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0E1B3A]">
                      Asistente SIAO para Redacción Ejecutiva
                    </h3>
                    <p className="text-[11px] text-[#5D6B82]">
                      Genera borradores, resúmenes e interpretaciones asistidas para incorporar al informe.
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 text-[10px] font-black bg-purple-100 text-purple-900 rounded-md border border-purple-200">
                  Análisis asistido por SIAO
                </span>
              </div>

              {/* Preguntas Rápidas exigidas en Sección 9 */}
              <div>
                <label className="block text-[11px] font-bold text-[#0E1B3A] mb-1.5">
                  Consultas rápidas para estructurar el reporte:
                </label>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {[
                    { label: 'Prepara un resumen ejecutivo.', q: 'Prepara un resumen ejecutivo para el reporte gerencial.' },
                    { label: '¿Qué indicadores debería incluir?', q: '¿Qué indicadores debería incluir en este informe?' },
                    { label: 'Resume los principales riesgos.', q: 'Resume los principales riesgos académicos y financieros.' },
                    { label: 'Compara con el periodo anterior.', q: 'Compara con el periodo anterior y resalta cambios.' },
                    { label: '¿Qué cambios debería destacar?', q: '¿Qué cambios clave debería destacar al directorio?' },
                    { label: 'Explica las principales variaciones.', q: 'Explica las principales variaciones observadas.' }
                  ].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleRunAIAssistantQuery(item.q)}
                      disabled={aiThinking}
                      className="px-2.5 py-1.5 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] transition-all active:scale-95 disabled:opacity-50"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Estado Pensando o Borrador Generado */}
              {aiThinking ? (
                <div className="p-4 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] text-xs font-bold text-[#1D395D] flex items-center gap-2 animate-pulse">
                  <Sparkles className="w-4 h-4 text-[#F0DD00] animate-spin" />
                  <span>SIAO procesando métricas y maquetando recomendación gerencial...</span>
                </div>
              ) : aiAnalysisDraft ? (
                <div className="p-4 bg-purple-50/60 border border-purple-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    {/* Identificación Discreta exigida en Sección 10 */}
                    <span className="font-extrabold text-purple-900 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-purple-700" />
                      Análisis asistido por SIAO
                    </span>
                    <span className="text-[10px] text-purple-700 font-semibold">
                      Análisis interpretativo preliminar
                    </span>
                  </div>

                  <p className="text-xs text-purple-950 font-medium leading-relaxed bg-white p-3 rounded-xl border border-purple-100">
                    {aiAnalysisDraft}
                  </p>

                  <div className="text-[10px] text-purple-800 font-semibold">
                    * Nota: Las recomendaciones generadas por IA asisten el análisis pero no sustituyen los datos oficiales institucionales.
                  </div>
                </div>
              ) : null}

            </div>

          </div>

          {/* Panel Derecho: Historial de Reportes Generados (SECCIÓN 7 - 1 columna) */}
          <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4 h-fit">
            <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3">
              <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1D395D]" />
                Historial de Reportes Generados
              </h3>
              <span className="text-[10px] font-bold text-[#5D6B82] bg-[#EEF2F7] px-2 py-0.5 rounded">
                {history.length} guardados
              </span>
            </div>

            <p className="text-[11px] text-[#5D6B82] leading-normal">
              Registro histórico inmutable de informes oficiales emitidos anteriormente.
            </p>

            <div className="space-y-3 text-xs max-h-[600px] overflow-y-auto pr-1">
              {history.map((item) => (
                <div key={item.id} className="p-3.5 bg-[#F5F7FA] rounded-2xl border border-[#D9E1EC] space-y-2 hover:border-[#1D395D] transition-colors">
                  
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#1D395D] font-extrabold bg-[#EEF2F7] px-2 py-0.5 rounded border border-[#D9E1EC]">
                      {item.id}
                    </span>
                    <span className={`px-2 py-0.5 text-[10px] font-black rounded-md ${
                      item.format === 'PDF' ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {item.format}
                    </span>
                  </div>

                  <h4 className="font-bold text-[#0E1B3A] text-xs leading-snug">
                    {item.title}
                  </h4>

                  <div className="grid grid-cols-2 gap-1 text-[10px] text-[#5D6B82] font-semibold bg-white p-2 rounded-xl border border-[#EEF2F7]">
                    <span>Gestión: <strong>{item.gestion || '2026-I'}</strong></span>
                    <span>Periodo: <strong>{item.period}</strong></span>
                    <span className="col-span-2 text-[10px]">Emitido: {item.generatedAt}</span>
                    <span className="col-span-2 text-[10px] text-slate-500">Por: {item.generatedBy}</span>
                  </div>

                  {/* Estado (Generado / Procesando / Error) Exigido en Sección 7 */}
                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[#EEF2F7]">
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Estado: Generado
                    </span>

                    {/* Acciones Exigidas en Sección 7 (Ver, Descargar nuevamente, Generar nuevamente) */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setViewingHistoryReport(item)}
                        className="p-1 bg-white hover:bg-[#EEF2F7] text-[#1D395D] font-bold rounded border border-[#D9E1EC] text-[10px] flex items-center gap-1"
                        title="Ver detalle del reporte"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Ver</span>
                      </button>

                      <button
                        onClick={() => alert(`Re-descargando archivo oficial ${item.id}.${item.format.toLowerCase()}`)}
                        className="p-1 bg-white hover:bg-emerald-50 text-emerald-800 font-bold rounded border border-[#D9E1EC] text-[10px] flex items-center gap-1"
                        title="Descargar nuevamente"
                      >
                        <Download className="w-3 h-3 text-emerald-600" />
                        <span>Descargar</span>
                      </button>

                      <button
                        onClick={() => handleRecreateFromHistory(item)}
                        className="p-1 bg-[#1D395D] text-white hover:bg-[#2D4F7D] font-bold rounded text-[10px] flex items-center gap-1"
                        title="Generar nueva versión con estos parámetros"
                      >
                        <RefreshCw className="w-3 h-3 text-[#F0DD00]" />
                        <span>Re-generar</span>
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* ========================================================================= */
        /* VISTA B: "VISTA PREVIA DEL CONTENIDO" (EXIGIDO EN SECCIÓN 5)              */
        /* ========================================================================= */
        <div className="bg-white p-6 rounded-3xl border border-[#D9E1EC] shadow-lg space-y-6 animate-in fade-in zoom-in-95 duration-150">
          
          {/* Cabecera de la Vista Previa */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEF2F7] pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-3 py-1.5 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] text-xs font-bold rounded-xl transition-all border border-[#D9E1EC] flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver a Configuración</span>
              </button>

              <span className="px-3 py-1 text-xs font-black bg-[#0E1B3A] text-[#F0DD00] rounded-xl border border-[#F0DD00]/40">
                Vista Previa del Contenido
              </span>
            </div>

            {/* Botones de Generación Final desde Vista Previa */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleTriggerGeneration('PDF')}
                disabled={isGenerating}
                className="px-4 py-2 text-xs font-black bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <Printer className="w-4 h-4 text-[#F0DD00]" />
                <span>Generar Reporte (PDF)</span>
              </button>

              <button
                onClick={() => handleTriggerGeneration('Excel')}
                disabled={isGenerating}
                className="px-4 py-2 text-xs font-black bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl shadow transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-white" />
                <span>Generar Reporte (Excel)</span>
              </button>
            </div>
          </div>

          {/* Indicador de Estado de Carga Durante la Generación (Sección 6) */}
          {isGenerating && (
            <div className="p-5 bg-[#0E1B3A] text-white rounded-2xl text-xs font-bold flex items-center gap-3 animate-pulse border border-[#2D4F7D] shadow-lg">
              <Sparkles className="w-5 h-5 text-[#F0DD00] animate-spin shrink-0" />
              <div>
                <span className="block font-black text-sm text-[#F0DD00]">Generando Informe Gerencial Oficial...</span>
                <span className="text-xs text-[#D9E1EC]">{generationProgressStep}</span>
              </div>
            </div>
          )}

          {/* DOCUMENTO DE VISTA PREVIA (SECCIÓN 5: Título, Gestión, Periodo, Programa, Secciones, Fecha, Sede, Cantidad de KPIs) */}
          <div className="p-8 bg-[#F5F7FA] rounded-3xl border border-[#D9E1EC] space-y-6 shadow-inner text-xs text-[#0E1B3A]">
            
            {/* Header Institucional del Documento Preliminar */}
            <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black bg-[#1D395D] text-white px-2 py-0.5 rounded">
                    DOCUMENTO OFICIAL SIAO
                  </span>
                  <span className="text-[10px] font-bold text-[#5D6B82]">
                    Contexto: {filters.sede}
                  </span>
                </div>
                <h2 className="text-xl font-black text-[#0E1B3A]">
                  {fullDocumentTitle}
                </h2>
                <p className="text-xs text-[#5D6B82] mt-0.5">
                  Tipo: <strong className="text-[#0E1B3A]">{reportType}</strong> • Emitido para la Dirección Ejecutiva
                </p>
              </div>

              <div className="text-right text-[11px] space-y-1 bg-[#EEF2F7] p-3 rounded-xl border border-[#D9E1EC]">
                <div>Sede Utilizada: <strong className="text-[#0E1B3A] font-extrabold">{filters.sede}</strong></div>
                <div>Gestión: <strong className="text-[#0E1B3A] font-extrabold">{gestion}</strong> • Periodo: <strong className="text-[#0E1B3A] font-extrabold">{periodo}</strong></div>
                <div>Fecha de generación: <strong className="text-[#0E1B3A] font-extrabold">{new Date().toLocaleDateString('es-BO')}</strong></div>
                <div>Indicadores Incluidos: <strong className="text-emerald-700 font-extrabold">{calculatedKPICount} KPIs</strong></div>
              </div>
            </div>

            {/* Resumen de Metadatos de la Configuración Exigidos en Sección 5 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-white rounded-xl border border-[#D9E1EC]">
                <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Programa Evaluado</span>
                <span className="font-extrabold text-[#0E1B3A] text-xs truncate block">{programa}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#D9E1EC]">
                <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Modalidad</span>
                <span className="font-extrabold text-[#0E1B3A] text-xs block">{modalidad}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#D9E1EC]">
                <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Secciones Activas</span>
                <span className="font-extrabold text-[#1D395D] text-xs block">{activeSectionsList.length} secciones</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#D9E1EC]">
                <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Seguridad Contextual</span>
                <span className="font-extrabold text-emerald-800 text-xs block">Verificado SIAO</span>
              </div>
            </div>

            {/* Badges de Secciones Seleccionadas */}
            <div className="bg-white p-4 rounded-2xl border border-[#D9E1EC] space-y-2">
              <span className="text-[11px] font-bold text-[#0E1B3A] block uppercase tracking-wider">
                Secciones Seleccionadas para la Maquetación:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {activeSectionsList.map((secName, idx) => (
                  <span key={idx} className="px-2.5 py-1 bg-[#EEF2F7] text-[#1D395D] text-[11px] font-bold rounded-lg border border-[#D9E1EC] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {secName}
                  </span>
                ))}
              </div>
            </div>

            {/* PRE-DRAFT DEL CONTENIDO SEGÚN SECCIONES Y DIFERENCIACIÓN DE DATOS (SECCIÓN 10) */}
            <div className="space-y-4">
              
              {/* Diferenciación Clara: Datos Institucionales vs Indicadores vs IA */}
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-[11px] text-amber-950 flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-amber-700" />
                  Estructura del Informe Gerencial:
                </span>
                <div className="flex gap-2">
                  <span className="px-2 py-0.5 bg-white border border-amber-300 rounded font-bold text-[#0E1B3A]">Datos Institucionales</span>
                  <span className="px-2 py-0.5 bg-white border border-amber-300 rounded font-bold text-[#1D395D]">Indicadores Calculados</span>
                  <span className="px-2 py-0.5 bg-purple-100 border border-purple-300 rounded font-bold text-purple-900">Análisis asistido por SIAO</span>
                </div>
              </div>

              {/* Bloque 1: Resumen Ejecutivo & Interpretación IA */}
              {sections.resumen && (
                <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] space-y-3">
                  <h3 className="font-black text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-2 flex items-center justify-between">
                    <span>1. Resumen Ejecutivo de Gestión</span>
                    <span className="text-[10px] font-bold text-[#5D6B82] bg-[#F5F7FA] px-2 py-0.5 rounded">Sección Activa</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                      <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Dato Institucional</span>
                      <div className="text-base font-black text-[#0E1B3A]">1,280 Estudiantes</div>
                      <span className="text-[10px] text-slate-600 block">Matrícula Total Sede {filters.sede}</span>
                    </div>

                    <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                      <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Indicador Calculado</span>
                      <div className="text-base font-black text-[#1D395D]">28.5% Conversión</div>
                      <span className="text-[10px] text-emerald-700 font-bold block">+2.1% vs periodo previo</span>
                    </div>

                    <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                      <span className="text-[10px] text-[#5D6B82] font-bold uppercase block">Dato Institucional</span>
                      <div className="text-base font-black text-rose-600">$34,500 USD</div>
                      <span className="text-[10px] text-rose-700 font-bold block">Cartera Morosa &gt;60 días</span>
                    </div>
                  </div>

                  {/* Análisis asistido por SIAO (Etiqueta Discreta Exigida) */}
                  {aiAnalysisDraft && (
                    <div className="p-3.5 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1.5">
                      <span className="text-[10px] font-extrabold text-purple-900 uppercase tracking-wider block flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-700" />
                        Análisis asistido por SIAO
                      </span>
                      <p className="text-xs text-purple-950 font-medium leading-relaxed">
                        {aiAnalysisDraft}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Bloque 2: Admisiones & Alertas */}
              {(sections.admisiones || sections.alertas) && (
                <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] space-y-3">
                  <h3 className="font-black text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-2">
                    2. Desempeño Comercial y Alertas Estratégicas Activas
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                      <strong className="block text-[#0E1B3A] font-bold">Embudo de Postulaciones (Dato Institucional)</strong>
                      <p className="text-[11px] text-[#5D6B82]">490 prospectos evaluados, 210 postulantes documentados y 140 matriculados efectivamente.</p>
                    </div>
                    <div className="p-3 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                      <strong className="block text-[#0E1B3A] font-bold">Alertas Críticas Registradas</strong>
                      <p className="text-[11px] text-rose-700 font-bold">1 alerta crítica por aumento de riesgo de deserción en posgrado.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Acciones de Cierre de la Vista Previa */}
            <div className="pt-4 border-t border-[#D9E1EC] flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] font-bold rounded-xl transition-all border border-[#D9E1EC]"
              >
                Volver a Modificar Filtros
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTriggerGeneration('PDF')}
                  disabled={isGenerating}
                  className="px-5 py-2.5 text-xs font-black bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <Printer className="w-4 h-4 text-[#F0DD00]" />
                  <span>Confirmar y Generar PDF</span>
                </button>

                <button
                  onClick={() => handleTriggerGeneration('Excel')}
                  disabled={isGenerating}
                  className="px-5 py-2.5 text-xs font-black bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl shadow transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-4 h-4 text-white" />
                  <span>Confirmar y Generar Excel</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VER DETALLE DE REPORTE DEL HISTORIAL (INMUTABLE - SECCIÓN 7)      */}
      {/* ========================================================================= */}
      {viewingHistoryReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-[#D9E1EC] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            
            <div className="bg-[#0E1B3A] text-white p-5 flex items-start justify-between gap-4 border-b border-[#2D4F7D]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 text-[10px] font-black bg-[#1D395D] text-white rounded">
                    DOCUMENTO HISTÓRICO INMUTABLE
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded">
                    Estado: {viewingHistoryReport.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white leading-snug">
                  {viewingHistoryReport.title}
                </h3>
                <p className="text-xs text-[#D9E1EC] mt-0.5">
                  ID: {viewingHistoryReport.id} • Formato: {viewingHistoryReport.format}
                </p>
              </div>

              <button
                onClick={() => setViewingHistoryReport(null)}
                className="p-1.5 text-[#D9E1EC] hover:text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs text-[#0E1B3A]">
              
              <div className="grid grid-cols-2 gap-2 bg-[#F5F7FA] p-3 rounded-2xl border border-[#D9E1EC] text-[11px]">
                <div>Gestión: <strong>{viewingHistoryReport.gestion || '2026-I'}</strong></div>
                <div>Periodo: <strong>{viewingHistoryReport.period}</strong></div>
                <div>Fecha de emisión: <strong>{viewingHistoryReport.generatedAt}</strong></div>
                <div>Emitido por: <strong>{viewingHistoryReport.generatedBy}</strong></div>
              </div>

              <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl space-y-2">
                <strong className="text-xs font-bold text-[#0E1B3A] block">Resumen del Informe:</strong>
                <p className="text-xs text-[#5D6B82] leading-relaxed">
                  {viewingHistoryReport.summary}
                </p>
              </div>

              {viewingHistoryReport.keyInsights && viewingHistoryReport.keyInsights.length > 0 && (
                <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl space-y-2">
                  <strong className="text-xs font-bold text-[#0E1B3A] block">Puntos Clave Registrados:</strong>
                  <ul className="space-y-1 pl-4 list-disc text-xs text-[#5D6B82]">
                    {viewingHistoryReport.keyInsights.map((insight, idx) => (
                      <li key={idx}>{insight}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 font-semibold">
                * Nota de Seguridad: Este informe fue generado con firma institucional y no admite modificaciones de contenido.
              </div>

            </div>

            <div className="bg-[#F5F7FA] p-4 border-t border-[#D9E1EC] flex flex-wrap items-center justify-between gap-3 text-xs">
              <button
                onClick={() => handleRecreateFromHistory(viewingHistoryReport)}
                className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
              >
                <RefreshCw className="w-4 h-4 text-[#F0DD00]" />
                <span>Generar Nueva Versión con estos Datos</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => alert(`Descargando copia de ${viewingHistoryReport.id}.${viewingHistoryReport.format.toLowerCase()}`)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Archivo</span>
                </button>

                <button
                  onClick={() => setViewingHistoryReport(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl transition-colors"
                >
                  Cerrar
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Pie de Garantía Institucional */}
      <div className="bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl p-4 text-[11px] text-[#5D6B82] flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-bold text-[#0E1B3A]">
          <Lock className="w-3.5 h-3.5 text-[#1D395D]" />
          Generación Auditada de Reportes Gerenciales SIAO
        </span>
        <span>Todos los reportes quedan registrados con sello de tiempo y trazabilidad de usuario.</span>
      </div>

    </div>
  );
};
