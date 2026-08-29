import { AssistantProposal, ResponseType } from '../types/assistant';

export interface PrebuiltAssistantPattern {
  keywords: string[];
  responseType: ResponseType;
  text: string;
  suggestions?: string[];
  warnings?: string[];
  proposal?: AssistantProposal;
}

export const USER_CONTEXT_PATTERNS: PrebuiltAssistantPattern[] = [
  {
    keywords: ['sin rol', 'no tiene rol', 'usuarios sin rol'],
    responseType: 'warning',
    text: 'Se han detectado 2 usuarios activos en la fuente institucional que no tienen un rol asignado en SIAO: "Carlos Mendoza" y "Lucía Vaca". Para habilitar su acceso de manera segura, asigna un rol desde la lista de usuarios.',
    suggestions: ['Revisar usuarios sin rol', 'Ver matriz de roles'],
    warnings: ['Los usuarios sin rol no pueden iniciar sesión ni acceder a módulos.'],
  },
  {
    keywords: ['sin acceso', 'bloqueado', 'no puede ingresar', 'por que este usuario'],
    responseType: 'explanation',
    text: 'El usuario se encuentra activo en la fuente institucional, pero su acceso está deshabilitado dentro de SIAO debido a la ausencia de un rol asignado o un bloqueo de seguridad tras intentos fallidos.',
    suggestions: ['Revisar roles disponibles', 'Restablecer contador de intentos'],
    proposal: {
      id: 'PROP-USR-01',
      title: 'Habilitar acceso y asignar rol',
      affectedRecord: 'Carlos Mendoza (cmendoza@esam.edu.bo)',
      recordType: 'user_role',
      currentValue: 'Sin Rol (Acceso Deshabilitado)',
      proposedValue: 'Rol: Coordinación Académica',
      reason: 'El usuario cuenta con contrato activo en la sede pero requiere acceso a listas de estudiantes.',
      consequences: 'El usuario podrá iniciar sesión e ingresar al dashboard de Coordinación Académica.',
      status: 'pending',
      actionData: { userId: 'USR-102', roleCode: 'coordinacion_academica' }
    }
  },
  {
    keywords: ['resumir roles', 'roles asignados', 'resumen usuarios'],
    responseType: 'summary',
    text: 'Distribución actual de usuarios activos en esta sede:\n• Administrador: 2 usuarios\n• Gerencia: 3 usuarios\n• Admisiones: 5 usuarios\n• Coordinación Académica: 4 usuarios\n• Contabilidad: 2 usuarios\n• Total: 16 usuarios habilitados.',
    suggestions: ['Detectar accesos excesivos', 'Exportar resumen de accesos'],
  }
];

export const ROLE_CONTEXT_PATTERNS: PrebuiltAssistantPattern[] = [
  {
    keywords: ['accesos del rol', 'revisa el rol admisiones', 'revisar admisiones'],
    responseType: 'recommendation',
    text: 'El rol Admisiones tiene acceso a postulantes, expedientes, documentos, interacciones y tareas. No tiene habilitada la acción para observar documentos. Se recomienda revisar esa acción antes de guardar.',
    suggestions: ['Agregar acción Observar Documentos', 'Comparar con Gerencia'],
    proposal: {
      id: 'PROP-ROL-01',
      title: 'Habilitar acción Observar Documentos',
      affectedRecord: 'Rol: Admisiones',
      recordType: 'setting',
      currentValue: 'Observar Documentos: Deshabilitado',
      proposedValue: 'Observar Documentos: Habilitado',
      reason: 'Permite a los asesores marcar observaciones en requisitos sin requerir privilegios de administrador.',
      consequences: 'Los usuarios con el rol Admisiones podrán devolver expedientes con notas aclaratorias.',
      status: 'pending',
      actionData: { roleCode: 'admisiones', permissionCode: 'observe_docs' }
    }
  },
  {
    keywords: ['permisos excesivos', 'accesos excesivos', 'riesgo'],
    responseType: 'warning',
    text: 'Análisis de la matriz de roles: Se detectó que el rol "Coordinación Académica" posee permisos para modificar la configuración de automatizaciones generales. Se sugiere restringir dicho acceso únicamente al rol Administrador.',
    warnings: ['Permiso crítico de configuración global asignado a un rol no administrativo.'],
    suggestions: ['Remover permiso de configuración global'],
  }
];

export const PROGRAM_CONTEXT_PATTERNS: PrebuiltAssistantPattern[] = [
  {
    keywords: ['requisitos', 'faltan', 'que requisitos', 'revisar requisitos'],
    responseType: 'explanation',
    text: 'El programa seleccionado tiene configurados: Documento de identidad, Título profesional y Currículum vitae. Dentro del catálogo de admisiones existen también: Diploma académico, Certificado de notas y Fotografía actual. Revisa si corresponden antes de agregarlos.',
    suggestions: ['Sugerir requisitos del catálogo', 'Comparar con MBA General'],
    proposal: {
      id: 'PROP-PROG-01',
      title: 'Agregar requisito de admisión desde catálogo',
      affectedRecord: 'Programa: Maestría en Administración de Empresas (MBA 2026)',
      recordType: 'program_requirement',
      currentValue: '3 requisitos configurados (Obligatorios)',
      proposedValue: 'Agregar "Diploma Académico" como requisito Obligatorio',
      reason: 'Normativa institucional exige Diploma Académico legalizado para programas de postgrado.',
      consequences: 'Los postulantes a este programa deberán adjuntar el Diploma Académico durante el trámite de admisión.',
      status: 'pending',
      actionData: { programId: 'PROG-MBA-2026', reqCode: 'DIPLOMA_ACADEMICO', isRequired: true }
    }
  },
  {
    keywords: ['sugerir requisitos', 'catalogo', 'agregar requisito'],
    responseType: 'proposal',
    text: 'Basado en los requisitos exigidos por el Ministerio de Educación para el nivel de Postgrado, se propone incorporar el requisito "Certificado de Notas Grado" como opcional durante la fase inicial.',
    proposal: {
      id: 'PROP-PROG-02',
      title: 'Agregar Certificado de Notas al programa',
      affectedRecord: 'Programa seleccionado',
      recordType: 'program_requirement',
      currentValue: 'Sin Certificado de Notas',
      proposedValue: 'Certificado de Notas (Opcional)',
      reason: 'Facilita la convalidación de asignaturas de maestría.',
      consequences: 'El postulante podrá cargarlo de forma optativa.',
      status: 'pending',
      actionData: { reqCode: 'CERTIFICADO_NOTAS', isRequired: false }
    }
  }
];

export const AUTOMATION_CONTEXT_PATTERNS: PrebuiltAssistantPattern[] = [
  {
    keywords: ['cuando un postulante', 'cinco dias', '5 dias', 'crear borrador', 'borrador de regla'],
    responseType: 'proposal',
    text: 'He generado un borrador de regla automática estructurada según la instrucción provista:',
    proposal: {
      id: 'PROP-RULE-01',
      title: 'Borrador de regla automática: Seguimiento de documentos pendientes',
      affectedRecord: 'Módulo Postulantes & Admisiones',
      recordType: 'automation_rule',
      currentValue: 'Sin regla activa para postulantes con 5 días de inactividad',
      proposedValue: 'Nombre: "Seguimiento de documentos pendientes"\nCondición: Postulante con requisitos obligatorios pendientes por 5 días\nAcción: Crear tarea de seguimiento asignada al rol Admisiones\nPrioridad: Media\nEstado: Borrador',
      reason: 'Evita la fuga de postulantes en la etapa de recepción de expediente.',
      consequences: 'Se generará una tarea automática diaria en la bandeja de los asesores de admisiones.',
      status: 'pending',
      actionData: {
        ruleName: 'Seguimiento de documentos pendientes',
        trigger: 'postulante_documentos_pendientes_5d',
        action: 'crear_tarea_admisiones',
        priority: 'media'
      }
    }
  }
];
