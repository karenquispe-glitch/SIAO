import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User as UserIcon, 
  Database, 
  ArrowRight, 
  RefreshCw, 
  PlusCircle, 
  History, 
  Trash2, 
  Shield, 
  Building2, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Lock, 
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { GlobalFilters, AIAssistantResponse } from '../../types/management';
import { User } from '../../types/auth';
import { EsamLogo } from '../common/EsamLogo';

export interface AIAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  filters: GlobalFilters;
  currentView?: string;
  currentUser?: User;
  activeRole?: string;
  onExecuteProposedAction: (actionType: string, params?: any) => void;
}

// Interfaz para elemento del historial de conversaciones (Sección 6)
interface ChatHistorySession {
  id: string;
  timestamp: string;
  moduleKey: string;
  moduleName: string;
  summaryTitle: string;
  lastQuestion: string;
  messages: Array<{ sender: 'user' | 'assistant'; text?: string; data?: AIAssistantResponse; isSecurityNotice?: boolean }>;
}

// Mapeo de nombres de módulos legibles
const MODULE_NAMES: Record<string, string> = {
  general: 'Dashboard Ejecutivo',
  dashboard: 'Dashboard Ejecutivo',
  kpis: 'Indicadores',
  admissions: 'Admisiones',
  'dropout-risk': 'Riesgo de Deserción',
  financial: 'Riesgo Financiero',
  documental: 'Documentación',
  tasks: 'Tareas',
  bottlenecks: 'Cuellos de Botella',
  alerts: 'Alertas Estratégicas',
  reports: 'Reportes',
  prospects: 'Prospectos',
  applicants: 'Postulantes',
  interactions: 'Interacciones',
  students: 'Estudiantes',
  'student-360': 'Expediente 360°',
};

const ADMISSIONS_OPERATIONAL_QUESTIONS = [
  '¿Qué debo atender primero?',
  'Resume mis pendientes.',
  '¿Qué documentos están pendientes?',
  'Muéstrame postulantes sin seguimiento.',
  '¿Qué tareas están vencidas?',
];

// PREGUNTAS RÁPIDAS POR MÓDULO EXIGIDAS EN SECCIÓN 4
const QUICK_QUESTIONS_BY_MODULE: Record<string, string[]> = {
  general: [
    'Resume la situación general.',
    '¿Qué indicador requiere atención?',
    'Prepara un resumen ejecutivo.',
    'Compara con el periodo anterior.',
  ],
  dashboard: [
    'Resume la situación general.',
    '¿Qué indicador requiere atención?',
    'Prepara un resumen ejecutivo.',
    'Compara con el periodo anterior.',
  ],
  kpis: [
    'Analiza esta tendencia.',
    '¿Qué programa presenta peor evolución?',
    'Detecta cambios relevantes.',
    'Compara gestiones.',
  ],
  admissions: [
    'Analiza el embudo.',
    '¿Dónde se pierden más prospectos?',
    '¿Qué programa tiene mejor conversión?',
    '¿Qué canal obtiene mejores resultados?',
  ],
  'dropout-risk': [
    'Resume los casos críticos.',
    '¿Qué factores aparecen con mayor frecuencia?',
    '¿Qué programas presentan mayor riesgo?',
    'Compara con el periodo anterior.',
  ],
  financial: [
    'Resume la situación financiera.',
    '¿Qué programas concentran más mora?',
    'Detecta casos críticos.',
    'Relaciona mora con riesgo de deserción.',
  ],
  documental: [
    'Resume el cumplimiento documental.',
    '¿Qué programas tienen más pendientes?',
    'Detecta casos críticos.',
    'Compara con el periodo anterior.',
  ],
  tasks: [
    '¿Qué áreas tienen más tareas vencidas?',
    'Resume los casos críticos.',
    '¿Dónde existe mayor carga operativa?',
    'Detecta seguimientos pendientes.',
  ],
  bottlenecks: [
    '¿Dónde está el principal cuello de botella?',
    '¿Qué proceso empeoró?',
    'Analiza este retraso.',
    '¿Qué casos requieren atención?',
  ],
  alerts: [
    'Resume las alertas activas.',
    '¿Cuál requiere mayor atención?',
    'Explica esta alerta.',
    '¿Qué cambió respecto al periodo anterior?',
  ],
  reports: [
    'Prepara un resumen ejecutivo.',
    '¿Qué indicadores debería incluir?',
    'Resume los principales riesgos.',
    'Compara con el periodo anterior.',
  ],
};

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  isOpen,
  onClose,
  filters,
  currentView = 'general',
  currentUser,
  activeRole,
  onExecuteProposedAction,
}) => {
  if (!isOpen) return null;

  const effectiveRole = activeRole || currentUser?.role || 'gerencia';
  const isAdmisionesRole = effectiveRole === 'admisiones';

  // Modulo actual
  const activeModuleKey = currentView || (isAdmisionesRole ? 'admissions' : 'general');
  const activeModuleName = isAdmisionesRole && activeModuleKey === 'admissions'
    ? 'Panel Operativo de Admisiones'
    : (MODULE_NAMES[activeModuleKey] || 'Panel Operativo');

  // Preguntas Rápidas según rol y módulo
  const quickQuestions = isAdmisionesRole
    ? ADMISSIONS_OPERATIONAL_QUESTIONS
    : (QUICK_QUESTIONS_BY_MODULE[activeModuleKey] || [
        'Resume la situación general.',
        '¿Qué indicador requiere atención?',
        'Prepara un resumen ejecutivo.',
        'Compara con el periodo anterior.',
      ]);

  // Estado del Panel
  const [activeTab, setActiveTab] = useState<'chat' | 'history'>('chat');
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Generador de saludo inicial contextual
  const getInitialGreeting = (modName: string, sede: string) => {
    if (isAdmisionesRole) {
      return `¡Hola, ${currentUser?.name || 'Equipo de Admisiones'}! Soy el Asistente SIAO para el rol Admisiones.
Estoy analizando el **Panel Operativo de Admisiones** en la sede **${sede}** (Gestión: ${filters.gestion || '2026-I'}).
¿En qué puedo orientarte hoy respecto a casos prioritarios, seguimiento de prospectos o documentación?`;
    }

    return `¡Hola, ${currentUser?.name || 'Gerente general'}! Soy el Asistente SIAO para el rol Gerencia.
Estoy analizando el módulo de **${modName}** en la sede **${sede}** (Gestión: ${filters.gestion || '2026-I'}, Periodo: ${filters.month || 'Julio 2026'}).
¿En qué análisis o interpretación ejecutiva puedo colaborarle hoy?`;
  };

  // Conversación actual
  const [messages, setMessages] = useState<
    Array<{ sender: 'user' | 'assistant'; text?: string; data?: AIAssistantResponse; isSecurityNotice?: boolean }>
  >([
    {
      sender: 'assistant',
      text: getInitialGreeting(activeModuleName, filters.sede || 'ESAM Santa Cruz'),
    },
  ]);

  // Historial de Sesiones (Sección 6)
  const [historySessions, setHistorySessions] = useState<ChatHistorySession[]>([
    {
      id: 'HIST-001',
      timestamp: '10/08/2026 14:15',
      moduleKey: 'admissions',
      moduleName: 'Admisiones',
      summaryTitle: 'Análisis de Embudo de Conversión Comercial',
      lastQuestion: '¿Dónde se pierden más prospectos?',
      messages: [
        { sender: 'user', text: '¿Dónde se pierden más prospectos?' },
        { 
          sender: 'assistant', 
          text: 'El cuello de botella principal se concentra en la etapa de Entrevista de Selección (38% de deserción), principalmente por la demora de 4.2 días en la asignación de cita con los coordinadores de programa.' 
        }
      ]
    },
    {
      id: 'HIST-002',
      timestamp: '10/08/2026 11:30',
      moduleKey: 'financial',
      moduleName: 'Riesgo Financiero',
      summaryTitle: 'Evaluación de Cartera en Mora >60 días',
      lastQuestion: 'Resume la situación financiera.',
      messages: [
        { sender: 'user', text: 'Resume la situación financiera.' },
        { 
          sender: 'assistant', 
          text: 'La mora total en la sede asciende a $34,500 USD, concentrada en un 64% en la Maestría en Administración. Se observa una correlación del 82% entre la mora de la cuota 3 y la inasistencia académica.' 
        }
      ]
    }
  ]);

  // Actualizar contexto dinámicamente si cambia el módulo o los filtros (Sección 3)
  useEffect(() => {
    // Si la conversación solo tiene el saludo inicial previo, actualizarlo con el nuevo contexto
    if (messages.length <= 1) {
      setMessages([
        {
          sender: 'assistant',
          text: getInitialGreeting(activeModuleName, filters.sede || 'ESAM Santa Cruz'),
        },
      ]);
    }
  }, [currentView, filters.sede, filters.gestion, filters.month]);

  // Acción: Nueva Conversación (Sección 5)
  const handleNewConversation = () => {
    // Guardar actual en historial si tiene consultas del usuario
    if (messages.length > 1) {
      const userQuestions = messages.filter(m => m.sender === 'user');
      const lastQ = userQuestions[userQuestions.length - 1]?.text || 'Consulta general';
      const newSession: ChatHistorySession = {
        id: `HIST-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' }),
        moduleKey: activeModuleKey,
        moduleName: activeModuleName,
        summaryTitle: `Consulta sobre ${activeModuleName}`,
        lastQuestion: lastQ,
        messages: [...messages],
      };
      setHistorySessions(prev => [newSession, ...prev]);
    }

    setMessages([
      {
        sender: 'assistant',
        text: getInitialGreeting(activeModuleName, filters.sede || 'ESAM Santa Cruz'),
      },
    ]);
    setActiveTab('chat');
  };

  // Acción: Limpiar Conversación (Sección 5)
  const handleClearConversation = () => {
    setMessages([
      {
        sender: 'assistant',
        text: getInitialGreeting(activeModuleName, filters.sede || 'ESAM Santa Cruz'),
      },
    ]);
  };

  // Acción: Cargar sesión desde Historial (Sección 6)
  const handleRestoreSession = (session: ChatHistorySession) => {
    setMessages(session.messages);
    setActiveTab('chat');
  };

  // Detectar solicitudes de modificación no autorizadas (Sección 8: Limitaciones)
  const checkRestrictedIntent = (query: string): boolean => {
    const q = query.toLowerCase();
    const restrictedKeywords = [
      'modificar estudiante', 'cambiar nota', 'aprobar nota', 'aprobar pago',
      'registrar pago', 'modificar pago', 'eliminar estudiante', 'cambiar estado',
      'aprobar documento', 'aprobar requisito', 'reasignar personal', 'modificar contrato',
      'borrar registro', 'alterar auditoria', 'cambiar beca', 'otorgar descuento'
    ];
    return restrictedKeywords.some(kw => q.includes(kw));
  };

  // Enviar Consulta
  const handleSendQuery = async (queryText?: string) => {
    const promptToSend = queryText || inputQuery;
    if (!promptToSend.trim()) return;

    // Agregar mensaje del usuario
    setMessages(prev => [...prev, { sender: 'user', text: promptToSend }]);
    setInputQuery('');
    setIsLoading(true);

    // Verificar si es una acción restringida (Sección 8)
    if (checkRestrictedIntent(promptToSend)) {
      setTimeout(() => {
        setIsLoading(false);
        setMessages(prev => [
          ...prev,
          {
            sender: 'assistant',
            isSecurityNotice: true,
            text: `🔒 **Aviso de Seguridad y Permisos SIAO (Rol Gerencia)**:\n\nComo Asistente Inteligente de Gerencia, opero en nivel exclusivamente consultivo y analítico para apoyar la toma de decisiones.\n\nPor políticas de gobierno institucional, el asistente **no dispone de atribuciones ni permisos** para realizar modificaciones de registros académicos, aprobación de documentos, registro de pagos ni alteración de datos oficiales.\n\n**Acciones permitidas**: Análisis de tendencias, recomendaciones estratégicas, resúmenes ejecutivos, comparaciones de periodos y preparación de borradores de reportes. Por favor, gestione los cambios operativos directamente con el personal encargado del módulo correspondiente.`
          }
        ]);
      }, 500);
      return;
    }

    try {
      const response = await fetch('/api/v1/management/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: promptToSend,
          active_sede_id: filters.sede || 'S-SCZ',
          user_email: currentUser?.email || 'gerencia@siao.test',
          user_role: 'gerencia',
          module: activeModuleKey,
          filters: {
            ...filters,
            moduleName: activeModuleName,
            gestion: filters.gestion || '2026-I',
            periodo: filters.month || 'Julio 2026',
          }
        }),
      });

      if (response.ok) {
        const data: AIAssistantResponse = await response.json();
        setMessages(prev => [...prev, { sender: 'assistant', data }]);
      } else {
        throw new Error('Endpoint response error');
      }
    } catch (err) {
      console.warn('Fallback simulated response for SIAO query:', err);
      // Fallback local enriquecido
      const lower = promptToSend.toLowerCase();
      let answerText = `Análisis asistido por SIAO para **${activeModuleName}** (${filters.sede}):\n\nBasado en los datos de la gestión ${filters.gestion || '2026-I'}, la tendencia general refleja estabilidad operativa. Se registran avances en los indicadores clave con una variabilidad controlada dentro de los parámetros esperados.`;

      if (isAdmisionesRole) {
        if (lower.includes('primero') || lower.includes('atender') || lower.includes('pendientes')) {
          answerText = `**Prioridades Operativas de Hoy (Admisiones):**\n\n1. **Juan Pérez:** Documento de identidad pendiente (hace 3 días) — Prioridad Alta.\n2. **María Gómez:** 2 documentos observados (hace 2 días) — Prioridad Alta.\n3. **Andrea Vargas:** Sin seguimiento durante 5 días — Prioridad Alta.\n4. **Carlos Rojas:** Admitido pendiente de completar matrícula — Prioridad Media.\n5. **Tareas Vencidas:** 6 actividades requieren atención urgente hoy.`;
        } else if (lower.includes('observados') || lower.includes('observado')) {
          answerText = `**Documentos Observados (Admisiones):**\n\nActualmente se registran **17 documentos observados** en la sede.\n\n• **Caso Destacado:** María Gómez (Diplomado en Derecho Administrativo) tiene 2 documentos con observación activa.\n• **Esperando nueva versión:** 9 postulantes han sido notificados para reenviar archivos.\n• Recuerde gestionar la validación oficial dentro del módulo de Documentos.`;
        } else if (lower.includes('sin seguimiento') || lower.includes('seguimiento')) {
          answerText = `**Casos Sin Seguimiento (Admisiones):**\n\n• Se detectan **12 postulantes** sin contacto reciente (>3 días).\n• **8 prospectos** están a la espera de su primera llamada de contacto.\n• **Andrea Vargas** suma 5 días sin interacción registrada. Se sugiere registrar contacto hoy en la bandeja de Interacciones.`;
        } else if (lower.includes('documentación') || lower.includes('documental') || lower.includes('requisito')) {
          answerText = `**Resumen de Documentación Pendiente:**\n\n• **38** documentos enviados pendientes de revisión inicial.\n• **17** documentos con observaciones pendientes de corrección.\n• **9** expedientes en espera de nueva versión cargada.\n• **5** postulaciones próximas a vencer su plazo documental.`;
        } else if (lower.includes('admitidos') || lower.includes('matrícula') || lower.includes('matriculados')) {
          answerText = `**Admitidos Pendientes de Completar Proceso:**\n\nDe los **1.266 admitidos**, **820** han completado su matrícula (tasa de conversión 64.8%).\n\n• Hay **446 admitidos** en seguimiento para formalizar el pago de matrícula o selección horaria.\n• **Caso Destacado:** Carlos Rojas (Marketing Digital) completó admisión hoy y está pendiente de matrícula.`;
        }
      } else {
        if (lower.includes('resumen') || lower.includes('situación') || lower.includes('embudo')) {
          answerText = `**Resumen Ejecutivo SIAO - ${activeModuleName} (${filters.sede}):**\n\n• **Rendimiento General:** Cumplimiento del 92.4% respecto a los objetivos estratégicos.\n• **Punto de Atención:** Se identificaron variaciones en los tiempos de respuesta del programa de posgrado.\n• **Comparación:** Crecimiento del +4.2% comparado con el periodo anterior.`;
        } else if (lower.includes('atención') || lower.includes('riesgo') || lower.includes('crítico')) {
          answerText = `**Análisis de Factores Prioritarios (${activeModuleName}):**\n\n1. **Casos Críticos:** 14 registros requieren seguimiento prioritario en la sede ${filters.sede}.\n2. **Cuellos de Botella:** Ligero retraso en la validación de requisitos de inscripción.\n3. **Recomendación:** Se sugiere disponer de una revisión de casos por la Jefatura Académica.`;
        }
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          data: {
            answer: answerText,
            dataSource: isAdmisionesRole ? `Panel Operativo Admisiones - Sede ${filters.sede}` : `Módulo ${activeModuleName} - Sede ${filters.sede}`,
            period: { start: filters.month || 'Julio 2026', end: 'Actualidad' },
            indicators: isAdmisionesRole ? [
              { name: 'Prospectos Nuevos', value: 23, previous_value: 19, change: '+21.0%' },
              { name: 'Postulantes Activos', value: 146, previous_value: 138, change: '+5.8%' },
              { name: 'Docs. por Revisar', value: 38, previous_value: 42, change: '-9.5%' },
            ] : [
              { name: `Total Evaluado en ${activeModuleName}`, value: 142, previous_value: 135, change: '+5.1%' },
              { name: 'Índice de Oportunidad SIAO', value: '94.8%', previous_value: '92.1%', change: '+2.7%' }
            ],
            proposed_actions: [
              {
                type: 'open_module',
                label: isAdmisionesRole ? 'Ir a Bandeja de Postulantes' : `Profundizar en ${activeModuleName}`,
                params: { view: isAdmisionesRole ? 'applicants' : activeModuleKey },
                requires_confirmation: false
              }
            ]
          }
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white text-[#0E1B3A] shadow-2xl flex flex-col border-l border-[#2D4F7D] animate-slide-left select-none">
      
      {/* ========================================================================= */}
      {/* 1. CABECERA DEL PANEL & CONTROLES IN-PANEL (EXIGIDOS EN SECCIÓN 5)         */}
      {/* ========================================================================= */}
      <div className="p-4 bg-[#0E1B3A] text-white flex items-center justify-between border-b border-[#2D4F7D] shrink-0">
        <div className="flex items-center gap-3">
          <EsamLogo variant="icon" mode="on-dark" size="sm" />
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <span>Asistente SIAO</span>
              <span className="px-2 py-0.5 text-[10px] font-black bg-[#F0DD00] text-[#0E1B3A] rounded-full uppercase tracking-wider">
                Rol: Gerencia
              </span>
            </h3>
            <p className="text-[11px] text-[#D9E1EC] flex items-center gap-1">
              <Building2 className="w-3 h-3 text-[#F0DD00]" />
              Sede: <strong className="text-white font-extrabold">{filters.sede || 'ESAM Santa Cruz'}</strong>
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-[#D9E1EC] hover:text-white bg-[#1D395D] hover:bg-[#2D4F7D] rounded-lg transition-colors active:scale-95"
          title="Cerrar panel de asistente"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* TOOLBAR SECUNDARIA DENTRO DEL PANEL: Nueva conversación, Historial, Limpiar (Sección 5) */}
      <div className="bg-[#1D395D] text-white px-4 py-2 flex items-center justify-between border-b border-[#2D4F7D] text-xs shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'chat'
                ? 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]/40 shadow-sm'
                : 'text-[#D9E1EC] hover:text-white hover:bg-[#2D4F7D]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat Activo</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]/40 shadow-sm'
                : 'text-[#D9E1EC] hover:text-white hover:bg-[#2D4F7D]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historial ({historySessions.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleNewConversation}
            className="p-1.5 bg-[#0E1B3A] hover:bg-[#2D4F7D] text-[#F0DD00] rounded-lg transition-all text-[11px] font-bold flex items-center gap-1 active:scale-95"
            title="Iniciar nueva conversación limpia"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nueva</span>
          </button>

          <button
            onClick={handleClearConversation}
            className="p-1.5 bg-[#0E1B3A] hover:bg-rose-900 text-rose-300 rounded-lg transition-all text-[11px] font-bold flex items-center gap-1 active:scale-95"
            title="Limpiar pantalla de conversación"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. TARJETA DE CONTEXTO AUTOMÁTICO (EXIGIDO EN SECCIÓN 3)                   */}
      {/* ========================================================================= */}
      <div className="bg-[#EEF2F7] p-3 border-b border-[#D9E1EC] text-xs shrink-0 space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-extrabold text-[#0E1B3A] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#1D395D]" />
            Contexto Reconocido Automáticamente:
          </span>
          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-md border border-emerald-300 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Sincronizado con Pantalla
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-white p-2.5 rounded-xl border border-[#D9E1EC] shadow-sm">
          <div>
            <span className="text-[#5D6B82] block text-[10px] font-bold">Módulo Activo:</span>
            <strong className="text-[#1D395D] font-extrabold">{activeModuleName}</strong>
          </div>
          <div>
            <span className="text-[#5D6B82] block text-[10px] font-bold">Sede Autorizada:</span>
            <strong className="text-[#0E1B3A] font-extrabold">{filters.sede || 'ESAM Santa Cruz'}</strong>
          </div>
          <div>
            <span className="text-[#5D6B82] block text-[10px] font-bold">Gestión / Periodo:</span>
            <span className="font-bold text-slate-800">{filters.gestion || '2026-I'} • {filters.month || 'Julio 2026'}</span>
          </div>
          <div>
            <span className="text-[#5D6B82] block text-[10px] font-bold">Programa:</span>
            <span className="font-bold text-slate-800 truncate block">{filters.programa || 'Todos los programas'}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VISTA A: CONVERSACIÓN / CHAT                                             */}
      {/* ========================================================================= */}
      {activeTab === 'chat' ? (
        <>
          {/* PREGUNTAS RÁPIDAS SEGÚN MÓDULO (SECCIÓN 4) */}
          <div className="p-3 bg-white border-b border-[#D9E1EC] shrink-0">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#5D6B82] block mb-1.5">
              Preguntas Rápidas del Módulo ({activeModuleName}):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendQuery(q)}
                  disabled={isLoading}
                  className="px-2.5 py-1 text-[11px] bg-[#EEF2F7] hover:bg-[#1D395D] text-[#1D395D] hover:text-white font-bold rounded-lg border border-[#D9E1EC] transition-all whitespace-nowrap active:scale-95 shadow-sm disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* ÁREA DE MENSAJES (SECCIÓN 5) */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-[#F5F7FA]">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-[#0E1B3A] text-[#F0DD00] border border-[#2D4F7D] flex items-center justify-center shrink-0 font-bold shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[88%] rounded-2xl p-3.5 space-y-3 ${
                  msg.sender === 'user'
                    ? 'bg-[#1D395D] text-white rounded-br-none font-semibold shadow-md'
                    : msg.isSecurityNotice
                    ? 'bg-amber-50 border-2 border-amber-300 text-amber-950 rounded-bl-none shadow-sm'
                    : 'bg-white border border-[#D9E1EC] text-[#0E1B3A] rounded-bl-none shadow-sm'
                }`}>
                  {/* Etiqueta Discreta de Análisis Inteligente (Sección 10 de Requerimiento de Prompt General) */}
                  {msg.sender === 'assistant' && !msg.isSecurityNotice && (
                    <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-1.5 text-[10px]">
                      <span className="font-extrabold text-[#1D395D] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#F0DD00] fill-[#F0DD00]" />
                        Análisis asistido por SIAO
                      </span>
                      <span className="text-[#5D6B82] font-semibold">Consultivo</span>
                    </div>
                  )}

                  {/* Texto simple de la respuesta */}
                  {msg.text && (
                    <p className="leading-relaxed whitespace-pre-wrap text-xs">
                      {msg.text}
                    </p>
                  )}

                  {/* Respuesta estructurada con KPIs de backend */}
                  {msg.data && (
                    <div className="space-y-3">
                      <div className="leading-relaxed font-normal whitespace-pre-wrap text-xs text-[#0E1B3A]">
                        {msg.data.answer}
                      </div>

                      {msg.data.indicators && msg.data.indicators.length > 0 && (
                        <div className="bg-[#EEF2F7] rounded-xl p-2.5 border border-[#D9E1EC] space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-[#1D395D] tracking-wider block mb-1">
                            Indicadores Extraídos de {activeModuleName}:
                          </span>
                          {msg.data.indicators.map((ind, i) => (
                            <div key={i} className="flex justify-between items-center text-[11px] py-1 border-b border-[#D9E1EC] last:border-0 font-medium">
                              <span className="text-[#5D6B82]">{ind.name}</span>
                              <span className="font-extrabold text-[#0E1B3A]">
                                {ind.value} <span className="text-emerald-700 font-bold">({ind.change})</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#D9E1EC] text-[10px] text-[#5D6B82] flex items-center justify-between">
                        <span className="flex items-center gap-1 font-bold text-[#1D395D]">
                          <Database className="w-3 h-3" />
                          {msg.data.dataSource}
                        </span>
                        <span>Evaluado: {filters.month || 'Julio 2026'}</span>
                      </div>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-[#1D395D] text-white flex items-center justify-center shrink-0 font-bold shadow-sm">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-[#1D395D] text-xs p-3.5 bg-white border border-[#D9E1EC] rounded-2xl animate-pulse font-bold shadow-sm">
                <RefreshCw className="w-4 h-4 animate-spin text-[#1D395D]" />
                <span>SIAO procesando métricas y ejecutando inferencia en {activeModuleName}...</span>
              </div>
            )}
          </div>

          {/* CAMPO DE TEXTO Y BOTÓN ENVIAR (SECCIÓN 5) */}
          <div className="p-3 bg-white border-t border-[#D9E1EC] shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuery();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                placeholder={`Consultar al Asistente SIAO en ${activeModuleName}...`}
                className="flex-1 bg-[#F5F7FA] text-xs text-[#0E1B3A] placeholder-[#5D6B82] rounded-xl border border-[#D9E1EC] p-2.5 focus:border-[#1D395D] focus:ring-2 focus:ring-[#1D395D]/20 outline-none font-medium"
              />
              <button
                type="submit"
                disabled={isLoading || !inputQuery.trim()}
                className="p-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl transition-all disabled:opacity-50 active:scale-95 shadow font-bold flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4 text-[#F0DD00]" />
              </button>
            </form>
            <span className="text-[10px] text-[#5D6B82] text-center block mt-1.5 font-semibold">
              El Asistente SIAO provee análisis de apoyo. No realiza modificaciones directas sobre la base de datos.
            </span>
          </div>
        </>
      ) : (
        /* ========================================================================= */
        /* VISTA B: HISTORIAL DE CONVERSACIONES DENTRO DEL PANEL (SECCIÓN 6)          */
        /* ========================================================================= */
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-[#F5F7FA]">
          <div className="flex items-center justify-between border-b border-[#D9E1EC] pb-2">
            <h4 className="font-bold text-sm text-[#0E1B3A] flex items-center gap-2">
              <History className="w-4 h-4 text-[#1D395D]" />
              Historial de Consultas Recientes
            </h4>
            <span className="text-[10px] font-bold text-[#5D6B82] bg-[#EEF2F7] px-2 py-0.5 rounded">
              {historySessions.length} sesiones
            </span>
          </div>

          <p className="text-[11px] text-[#5D6B82] leading-relaxed">
            Consulte y reabra conversaciones realizadas previamente en distintos módulos de la gestión actual.
          </p>

          <div className="space-y-3">
            {historySessions.map((session) => (
              <div
                key={session.id}
                className="bg-white p-3.5 rounded-2xl border border-[#D9E1EC] space-y-2 hover:border-[#1D395D] transition-all shadow-sm"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-extrabold text-[#1D395D] bg-[#EEF2F7] px-2 py-0.5 rounded border border-[#D9E1EC]">
                    Módulo: {session.moduleName}
                  </span>
                  <span className="text-slate-500 font-semibold">{session.timestamp}</span>
                </div>

                <h5 className="font-bold text-[#0E1B3A] text-xs">
                  {session.summaryTitle}
                </h5>

                <div className="p-2 bg-[#F5F7FA] rounded-xl text-[11px] text-slate-700 border border-[#EEF2F7]">
                  <strong className="text-[#1D395D] font-bold block text-[10px]">Última pregunta:</strong>
                  "{session.lastQuestion}"
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleRestoreSession(session)}
                    className="px-3 py-1.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 active:scale-95 shadow-sm"
                  >
                    <span>Cargar Conversación</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#F0DD00]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
