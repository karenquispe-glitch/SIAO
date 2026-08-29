import { AdminContextCode } from '../types/assistant';

export const QUICK_QUESTIONS_BY_CONTEXT: Record<AdminContextCode, string[]> = {
  'admin.dashboard': [
    '¿Qué necesita atención?',
    'Resume el estado administrativo.',
    'Muéstrame configuraciones pendientes.',
    'Explícame este panel.',
  ],
  'admin.users': [
    'Detectar usuarios sin rol.',
    'Detectar usuarios sin acceso.',
    'Explicar por qué este usuario no puede ingresar.',
    'Resumir roles asignados.',
  ],
  'admin.roles': [
    'Revisar accesos del rol.',
    'Detectar permisos excesivos.',
    'Comparar con otro rol.',
    'Generar descripción del rol.',
    'Detectar usuarios afectados si se desactiva.',
  ],
  'admin.programs': [
    'Revisar requisitos.',
    'Detectar requisitos faltantes.',
    'Comparar con otro programa.',
    'Sugerir requisitos desde el catálogo.',
    'Detectar requisitos duplicados.',
  ],
  'admin.settings': [
    'Explicar esta configuración.',
    'Detectar valores riesgosos.',
    'Recomendar valores.',
    'Resumir cambios pendientes.',
  ],
  'admin.automation-rules': [
    'Crear borrador de regla.',
    'Explicar esta regla.',
    'Detectar reglas duplicadas.',
    'Detectar conflictos.',
  ],
  'admin.integrations': [
    'Resumir estado de integraciones',
    '¿Qué integración tiene problemas?',
    'Explicar esta advertencia',
    'Mostrar última sincronización',
    'Recomendar pasos de revisión',
  ],
  'admin.knowledge-base': [
    'Buscar información',
    'Resumir documento',
    'Detectar documentos duplicados',
    'Detectar contenido desactualizado',
    'Encontrar documentos relacionados',
    'Explicar este documento',
  ],
  'admin.audit': [
    'Resume la actividad de hoy.',
    'Detectar accesos fallidos.',
    'Mostrar acciones administrativas recientes.',
    'Detectar eventos inusuales.',
    'Explicar este registro.',
  ],
};

export function getQuickQuestions(contextCode: AdminContextCode): string[] {
  return QUICK_QUESTIONS_BY_CONTEXT[contextCode] || QUICK_QUESTIONS_BY_CONTEXT['admin.dashboard'];
}
