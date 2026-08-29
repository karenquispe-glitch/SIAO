import { 
  AdminContextInfo, 
  AssistantMessageItem, 
  AssistantProposal, 
  ResponseType 
} from '../../types/assistant';

import { 
  USER_CONTEXT_PATTERNS, 
  ROLE_CONTEXT_PATTERNS, 
  PROGRAM_CONTEXT_PATTERNS, 
  AUTOMATION_CONTEXT_PATTERNS 
} from '../../data/mockAssistantResponses';

import { logAssistantEvent } from './assistantAuditMockService';

export class AdminAssistantMockService {
  
  public async processQuery(
    prompt: string,
    context: AdminContextInfo,
    userEmail: string = 'karen.quispe@esam.edu.bo',
    userRole: string = 'administrador'
  ): Promise<AssistantMessageItem> {
    
    // Simulate natural AI thinking delay (400 - 800 ms)
    await new Promise((resolve) => setTimeout(resolve, 600));

    const cleanPrompt = prompt.trim().toLowerCase();
    const activeSedeId = context.activeSedeId;
    const activeSedeName = context.activeSedeName;

    // Security Check: Unauthorized Sede Access Attempt
    const forbiddenSedes = [
      { id: 'S-LPZ', name: 'la paz' },
      { id: 'S-CBBA', name: 'cochabamba' },
      { id: 'S-SUC', name: 'sucre' },
      { id: 'S-TRI', name: 'trinidad' }
    ].filter(s => s.id !== activeSedeId);

    const attemptedForbidden = forbiddenSedes.find(s => cleanPrompt.includes(s.name));
    if (attemptedForbidden && !cleanPrompt.includes('comparar con mi sede')) {
      const errorMsg: AssistantMessageItem = {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `No tienes autorización para consultar información de la sede ${attemptedForbidden.name.toUpperCase()}. Tu sesión está restringida a la sede activa ${activeSedeName}.`,
        responseType: 'error',
        warnings: ['Acceso denegado por política de aislamiento multi-sede.'],
        createdAt: new Date().toISOString()
      };

      logAssistantEvent({
        userEmail,
        userRole,
        activeSedeId,
        activeSedeName,
        moduleCode: context.code,
        queryType: 'error',
        prompt,
        proposalGenerated: false,
        actionConfirmed: false,
        resultMessage: `Bloqueo de seguridad: Intento de consulta a sede no autorizada (${attemptedForbidden.name}).`
      });

      return errorMsg;
    }

    // Process query based on context module
    let responseItem: AssistantMessageItem | null = null;

    switch (context.code) {
      case 'admin.users':
        responseItem = this.handleUsersContext(cleanPrompt, context);
        break;
      case 'admin.roles':
        responseItem = this.handleRolesContext(cleanPrompt, context);
        break;
      case 'admin.programs':
        responseItem = this.handleProgramsContext(cleanPrompt, context);
        break;
      case 'admin.settings':
        responseItem = this.handleSettingsContext(cleanPrompt, context);
        break;
      case 'admin.automation-rules':
        responseItem = this.handleAutomationContext(cleanPrompt, context);
        break;
      case 'admin.integrations':
        responseItem = this.handleIntegrationsContext(cleanPrompt, context);
        break;
      case 'admin.knowledge-base':
        responseItem = this.handleKnowledgeBaseContext(cleanPrompt, context);
        break;
      case 'admin.audit':
        responseItem = this.handleAuditContext(cleanPrompt, context);
        break;
      case 'admin.dashboard':
      default:
        responseItem = this.handleDashboardContext(cleanPrompt, context);
        break;
    }

    // Fallback if no specific pattern was matched
    if (!responseItem) {
      responseItem = {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: 'No cuento con información suficiente para realizar esa revisión en el contexto actual.',
        responseType: 'explanation',
        suggestions: ['¿Qué necesita atención?', 'Resume el estado administrativo.'],
        createdAt: new Date().toISOString()
      };
    }

    // Log event in assistant audit
    logAssistantEvent({
      userEmail,
      userRole,
      activeSedeId,
      activeSedeName,
      moduleCode: context.code,
      queryType: responseItem.responseType || 'explanation',
      prompt,
      proposalGenerated: !!responseItem.proposal,
      actionConfirmed: false,
      resultMessage: responseItem.text.substring(0, 150)
    });

    return responseItem;
  }

  // --- Handlers by Module ---

  private handleUsersContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('no puede ingresar') || prompt.includes('sin acceso') || prompt.includes('explicar')) {
      const name = context.selectedRecordName || 'el usuario seleccionado';
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `El usuario "${name}" se encuentra activo en la fuente institucional, pero no tiene un rol activo asignado dentro de SIAO para la sede ${context.activeSedeName}. Para habilitar su acceso, asigna un rol previamente configurado.`,
        responseType: 'explanation',
        suggestions: ['Revisar roles disponibles', 'Asignar rol de Coordinación Académica'],
        quickActions: [
          { label: 'Revisar roles disponibles', actionCode: 'VIEW_ROLES' }
        ],
        proposal: {
          id: `PROP-USR-${Date.now()}`,
          title: `Asignar rol y habilitar acceso a ${name}`,
          affectedRecord: name,
          recordType: 'user_role',
          currentValue: 'Sin Rol (Acceso Deshabilitado)',
          proposedValue: 'Rol: Coordinación Académica',
          reason: 'El usuario tiene nombramiento institucional activo en la sede.',
          consequences: 'El usuario podrá iniciar sesión e ingresar al módulo de gestión.',
          status: 'pending',
          actionData: { userId: context.selectedRecordId || 'USR-101', roleCode: 'coordinacion_academica' }
        },
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('sin rol') || prompt.includes('detectar usuarios sin rol')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `En la sede ${context.activeSedeName}, se detectaron 2 usuarios sin rol activo asignado: "Carlos Mendoza" y "Lucía Vaca". Se recomienda asignar un rol antes de habilitar sus credenciales.`,
        responseType: 'warning',
        warnings: ['2 usuarios sin rol no pueden ingresar al sistema.'],
        suggestions: ['Ver lista de usuarios', 'Asignar rol a Carlos Mendoza'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('resumir') || prompt.includes('roles asignados')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Resumen de usuarios en la sede ${context.activeSedeName}:\n• Administrador: 2 usuarios\n• Gerencia: 3 usuarios\n• Admisiones: 5 usuarios\n• Coordinación Académica: 4 usuarios\n• Contabilidad: 2 usuarios\n• Sin rol: 2 usuarios\nTotal: 18 registros.`,
        responseType: 'summary',
        suggestions: ['Ver usuarios sin rol', 'Revisar accesos de Admisiones'],
        createdAt: new Date().toISOString()
      };
    }

    return null;
  }

  private handleRolesContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('admisiones') || prompt.includes('revisar accesos')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: 'El rol Admisiones tiene acceso a postulantes, expedientes, documentos, interacciones y tareas. No tiene habilitada la acción para observar documentos. Se recomienda revisar esa acción antes de guardar.',
        responseType: 'recommendation',
        suggestions: ['Habilitar la acción Observar Documentos', 'Comparar con el rol Gerencia'],
        proposal: {
          id: `PROP-ROL-${Date.now()}`,
          title: 'Habilitar acción Observar Documentos para Admisiones',
          affectedRecord: 'Rol: Admisiones',
          recordType: 'setting',
          currentValue: 'Observar Documentos: Deshabilitado',
          proposedValue: 'Observar Documentos: Habilitado',
          reason: 'Permite a los asesores señalar aclaraciones en requisitos documentales.',
          consequences: 'El usuario de admisiones podrá agregar notas u observaciones en expedientes.',
          status: 'pending',
          actionData: { roleCode: 'admisiones', permission: 'observe_documents' }
        },
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('permisos excesivos') || prompt.includes('riesgo')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: 'Se detectó que el rol "Coordinación Académica" posee permisos para modificar triggers y automatizaciones globales. Se recomienda restringir este acceso únicamente al rol Administrador.',
        responseType: 'warning',
        warnings: ['Acceso a configuración global de reglas automáticas otorgado a rol secundario.'],
        suggestions: ['Remover permiso de automatización'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('descripcion') || prompt.includes('generar descripcion')) {
      const roleName = context.selectedRecordName || 'Admisiones';
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Descripción recomendada para el rol "${roleName}": "Perfil operativo encargado de la captura, gestión, verificación documental y seguimiento de postulantes durante el embudo de admisiones de la sede."`,
        responseType: 'summary',
        createdAt: new Date().toISOString()
      };
    }

    return null;
  }

  private handleProgramsContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('requisitos') || prompt.includes('faltan') || prompt.includes('catalogo') || prompt.includes('sugerir')) {
      const progName = context.selectedRecordName || 'MBA 2026';
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `El programa ${progName} tiene configurados: Documento de Identidad, Título Profesional y Currículum Vitae. Dentro del catálogo de admisiones existen también: Diploma Académico, Certificado de Notas y Fotografía Actual. Revisa si corresponden antes de agregarlos.`,
        responseType: 'proposal',
        suggestions: ['Sugerir requisitos del catálogo', 'Ver programa MBA'],
        proposal: {
          id: `PROP-PROG-${Date.now()}`,
          title: `Agregar "Diploma Académico" al programa ${progName}`,
          affectedRecord: `Programa: ${progName}`,
          recordType: 'program_requirement',
          currentValue: '3 requisitos configurados',
          proposedValue: 'Agregar "Diploma Académico" (Obligatorio)',
          reason: 'Exigencia formal de la normativa nacional de Postgrado.',
          consequences: 'Los postulantes deberán presentar fotocopia legalizada del diploma académico.',
          status: 'pending',
          actionData: { programId: context.selectedRecordId || 'PROG-MBA', reqCode: 'DIPLOMA_ACADEMICO', isRequired: true }
        },
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('duplicados')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: 'Se analizó la lista de requisitos y no se encontraron requisitos duplicados en los programas de esta sede.',
        responseType: 'summary',
        createdAt: new Date().toISOString()
      };
    }

    return null;
  }

  private handleSettingsContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('riesgosos') || prompt.includes('valores') || prompt.includes('explicar')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: 'Se detectó que el tiempo de expiración de sesión inactiva está configurado en 12 horas. Para entornos de administración académica, se recomienda establecer un tiempo máximo de 2 horas por seguridad.',
        responseType: 'warning',
        warnings: ['Tiempo de sesión prolongado aumenta el riesgo de accesos desatendidos.'],
        proposal: {
          id: `PROP-CFG-${Date.now()}`,
          title: 'Ajustar tiempo de sesión inactiva a 2 horas',
          affectedRecord: 'Configuración General de Seguridad',
          recordType: 'setting',
          currentValue: 'Tiempo de sesión: 12 horas',
          proposedValue: 'Tiempo de sesión: 2 horas (120 min)',
          reason: 'Alineación con la directiva de seguridad de la información institucional.',
          consequences: 'Las sesiones inactivas expirarán tras 120 minutos de inactividad.',
          status: 'pending',
          actionData: { settingKey: 'session_timeout_minutes', value: 120 }
        },
        createdAt: new Date().toISOString()
      };
    }

    return null;
  }

  private handleAutomationContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('explicar') || prompt.includes('explicación')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Explicación funcional de la regla:\n\n• **Condición**: Evalúa periódicamente si los registros cumplen los plazos establecidos (ej. morosidad > 15 días o expediente con documentos vencidos).\n• **Acción**: Genera alertas institucionales, asigna tareas al responsable del módulo o emite notificaciones preventivas.\n• **Alcance**: Aplicación exclusiva sobre registros de la sede ${context.activeSedeName}.\n\nEsta automatización opera sin modificar accesos ni estados sensibles sin confirmación previa.`,
        responseType: 'explanation',
        suggestions: ['Detectar conflictos', 'Crear borrador de regla'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('duplicada') || prompt.includes('duplicadas')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Análisis de duplicidad en la sede ${context.activeSedeName}:\n\n✅ **No se detectaron reglas duplicadas.** Todas las reglas registradas poseen nombres, módulos y condiciones únicas.`,
        responseType: 'summary',
        suggestions: ['Detectar reglas contradictorias', 'Recomendar mejoras'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('contradictorias') || prompt.includes('conflictos') || prompt.includes('conflicto')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Análisis de consistencia operativa en la sede ${context.activeSedeName}:\n\n✅ **No se detectaron reglas en conflicto o contradictorias.**\n\n• La regla "Bloqueo por documento vencido" se encuentra inactiva, por lo que no interfiere con la emisión de certificados de la regla de mora.`,
        responseType: 'summary',
        suggestions: ['Detectar reglas incompletas', 'Recomendar mejoras'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('incompletas') || prompt.includes('incompleta')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Diagnóstico de integridad de reglas en la sede ${context.activeSedeName}:\n\n✅ **Todas las reglas cuentan con la configuración requerida completa** (Nombre, Módulo, Condición legible, Acción asignada, Prioridad y Alcance por Sede).`,
        responseType: 'summary',
        suggestions: ['Recomendar mejoras', 'Crear borrador de regla'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('recomendar') || prompt.includes('mejoras') || prompt.includes('mejora')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Recomendaciones del Asistente SIAO para optimizar la sede ${context.activeSedeName}:\n\n1. **Recordatorio Preventivo de Expediente**: Crear una regla que avise 10 días antes del vencimiento del plazo documental para reducir bloqueos posteriores.\n2. **Alerta de Inactividad de Postulante**: Generar una tarea para el equipo comercial cuando un postulante calificado no reciba contacto en 3 días.`,
        responseType: 'proposal',
        suggestions: ['Crear borrador de regla', 'Explicar esta regla'],
        proposal: {
          id: `PROP-RULE-REC-${Date.now()}`,
          title: 'Borrador: Alerta de Inactividad de Postulante (3 días)',
          affectedRecord: `Reglas Automáticas (${context.activeSedeName})`,
          recordType: 'automation_rule',
          currentValue: 'Sin regla de inactividad comercial',
          proposedValue: 'Nombre: "Alerta por postulante sin seguimiento"\nCondición: Postulante calificado sin contacto en 3 días\nAcción: Crear tarea para Admisiones\nEstado: Borrador',
          reason: 'Prevenir que postulantes interesados queden desatendidos.',
          consequences: 'Se creará una tarea en la bandeja de Admisiones tras 3 días de inactividad.',
          status: 'pending',
          actionData: {
            ruleName: 'Alerta por postulante sin seguimiento',
            trigger: 'postulante_sin_contacto_3d',
            actionRole: 'admisiones',
            priority: 'media'
          }
        },
        createdAt: new Date().toISOString()
      };
    }

    // Default: Crear borrador de regla
    return {
      id: `MSG-${Date.now()}`,
      sender: 'assistant',
      text: 'He generado una propuesta de borrador para la regla de seguimiento documental:',
      responseType: 'proposal',
      suggestions: ['Explicar esta regla', 'Detectar reglas duplicadas', 'Recomendar mejoras'],
      proposal: {
        id: `PROP-RULE-${Date.now()}`,
        title: 'Borrador de regla: Seguimiento de documentos pendientes',
        affectedRecord: `Reglas Automáticas (${context.activeSedeName})`,
        recordType: 'automation_rule',
        currentValue: 'Sin regla de inactividad a los 5 días',
        proposedValue: 'Nombre: "Seguimiento de documentos pendientes"\nCondición: Postulante con requisitos obligatorios pendientes durante 5 días\nAcción: Crear tarea asignada a Admisiones\nPrioridad: Media\nEstado: Borrador',
        reason: 'Prevenir que postulantes interesados queden estancados en el embudo.',
        consequences: 'Se creará una tarea en la bandeja de Admisiones cuando un expediente lleve 5 días incompleto.',
        status: 'pending',
        actionData: {
          ruleName: 'Seguimiento de documentos pendientes',
          trigger: 'postulante_documentos_pendientes_5d',
          actionRole: 'admisiones',
          priority: 'media'
        }
      },
      createdAt: new Date().toISOString()
    };
  }

  private handleIntegrationsContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    const p = prompt.toLowerCase();

    if (p.includes('problema') || p.includes('problemas') || p.includes('error')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Integraciones con incidencias o advertencias (${context.activeSedeName}):**\n\n⚠️ **Google Workspace** (Estado: *Con advertencia*)\n• **Detalle**: Última sincronización incompleta. 18 registros no pudieron actualizarse por inconsistencia de documento de identidad.\n• **Causa**: Fichas de estudiantes con número de carnet o correo duplicado en el sistema origen.\n• **Recomendación**: Corregir los datos de los 18 estudiantes en la Base Institucional Externa y presionar "Probar conexión" o "Actualizar ahora".`,
        responseType: 'summary',
        suggestions: ['Explicar esta advertencia', 'Recomendar pasos de revisión', 'Resumir estado de integraciones'],
        createdAt: new Date().toISOString()
      };
    }

    if (p.includes('advertencia') || p.includes('explicar')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Explicación de la Advertencia en Google Workspace:**\n\nLa alerta "Inconsistencia de registros" ocurrió durante el proceso automático nocturno (04:00 AM) al intentar asociar las cuentas institucionales, debido a que 18 fichas de estudiantes contenían datos personales duplicados o sin documento de identidad validado en el origen.\n\n_El servicio de Google Workspace continúa funcionando con normalidad para las demás cuentas correctamente identificadas._`,
        responseType: 'explanation',
        suggestions: ['Recomendar pasos de revisión', 'Mostrar última sincronización'],
        createdAt: new Date().toISOString()
      };
    }

    if (p.includes('sincronización') || p.includes('sincronizaciones') || p.includes('sincronizar')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Últimas Sincronizaciones Registradas (${context.activeSedeName}):**\n\n1. **Base Institucional Externa**: Hoy, 04:00 AM — *14,820 registros procesados*\n2. **Inteligencia Artificial (Gemini 1.5 Pro)**: En tiempo real — *Respuesta en 240ms*\n3. **Correo Institucional**: En tiempo real — *1,842 envíos exitosos*\n4. **Google Workspace**: 07/08/2026, 04:00 AM — *Incompleta (18 advertencias)*`,
        responseType: 'summary',
        suggestions: ['¿Qué integración tiene problemas?', 'Resumir estado de integraciones'],
        createdAt: new Date().toISOString()
      };
    }

    if (p.includes('pasos') || p.includes('revisar') || p.includes('revisión') || p.includes('recomendar')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Pasos de revisión recomendados:**\n\n1. Haz clic en **"Ver detalle"** en la tarjeta de **Google Workspace** y revisa las incidencias registradas.\n2. Verifica en la **Base Institucional Externa** que las 18 fichas de estudiantes observadas tengan documento de identidad corregido.\n3. En el detalle de la **Base Institucional Externa**, presiona **"Actualizar ahora"** para ejecutar una sincronización forzada en vivo.`,
        responseType: 'explanation',
        suggestions: ['Mostrar última sincronización', 'Resumir estado de integraciones'],
        createdAt: new Date().toISOString()
      };
    }

    // Default: Resumir estado de integraciones
    return {
      id: `MSG-${Date.now()}`,
      sender: 'assistant',
      text: `**Resumen del Estado de Integraciones (${context.activeSedeName}):**\n\n• **Configuradas**: 4 de 5 integraciones.\n• **Operativas (3)**: Base Institucional Externa (14,820 registros), Correo Institucional (1,842 envíos) e Inteligencia Artificial (Gemini 1.5 Pro).\n• **Con Advertencia (1)**: Google Workspace (18 registros incompletos).\n• **No Configurada (1)**: Servicio de Mensajería (SMS).\n\n_SIAO garantiza que todas las credenciales permanecen protegidas y no expuestas al usuario._`,
      responseType: 'summary',
      suggestions: [
        'Resumir estado de integraciones',
        '¿Qué integración tiene problemas?',
        'Explicar esta advertencia',
        'Mostrar última sincronización',
        'Recomendar pasos de revisión'
      ],
      createdAt: new Date().toISOString()
    };
  }

  private handleKnowledgeBaseContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    if (prompt.includes('resumir') || prompt.includes('resumen')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Resumen del Reglamento de Admisiones (v2):**\n\n• **Objeto**: Regula el proceso de postulación, convalidación de diplomas y matriculación de postgrado.\n• **Requisitos clave**: Fotocopia de Título en Provisión Nacional legalizado, Cédula de Identidad vigente y Formulario de postulación.\n• **Criterios de Admisión**: Entrevista técnica con Coordinación Académica y evaluación de antecedentes laborales.\n\n_Fuente utilizada: Reglamento de Admisiones — Versión 2 (Sede: ${context.activeSedeName})_`,
        responseType: 'explanation',
        suggestions: ['Buscar información', 'Detectar contenido desactualizado', 'Encontrar documentos relacionados'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('duplicado') || prompt.includes('duplicados')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Análisis de duplicidad en fuentes institucionales (${context.activeSedeName}):**\n\n✅ **No se detectaron documentos duplicados en la Base de Conocimiento.**\n\n• Cada reglamento, manual y guía registrada posee un título, versión y código de control único.\n• El "Manual de Inscripciones" de Santa Cruz complementa el "Reglamento de Admisiones" General sin sobreponer cláusulas.`,
        responseType: 'summary',
        suggestions: ['Detectar contenido desactualizado', 'Encontrar documentos relacionados'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('desactualizado') || prompt.includes('desactualizados') || prompt.includes('obsoleto')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Diagnóstico de vigencia documental (${context.activeSedeName}):**\n\n⚠️ **1 documento requiere actualización o revisión:**\n\n1. **Política de Descuentos y Convenios (Gestión Anterior)**\n   • Estado: *Archivado*\n   • Observación: Reemplazado por el Reglamento de Becas 2025-2026. Se recomienda verificar si existen estudiantes con convenios de gestiones pasadas pendientes.\n\n2. **Procedimiento de Cobranza (v1)**\n   • Estado: *En revisión*\n   • Requiere aprobación de Finanzas antes de ser activado para el Asistente.`,
        responseType: 'summary',
        suggestions: ['Resumir Reglamento de Admisiones', 'Detectar documentos duplicados'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('relacionado') || prompt.includes('relacionados')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Documentos relacionados con Admisiones y Matriculación (${context.activeSedeName}):**\n\n1. **Reglamento de Admisiones (v2)** — Estado: *Activo*\n2. **Manual de Inscripciones (v1)** — Estado: *Activo*\n3. **Preguntas Frecuentes de Estudiantes (v1)** — Estado: *Activo*\n\n_Todas las fuentes están habilitadas para el Asistente SIAO._`,
        responseType: 'summary',
        suggestions: ['Resumir documento', 'Explicar este documento'],
        createdAt: new Date().toISOString()
      };
    }

    if (prompt.includes('explicar') || prompt.includes('explicación')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `**Explicación del Manual de Inscripciones Santa Cruz (v1):**\n\nEste manual detalla los pasos operativos de ventanilla en la sede **${context.activeSedeName}** para convertir a un postulante en estudiante regular:\n\n1. Verificación de pago de matrícula inicial.\n2. Apertura del expediente en el sistema SIAO.\n3. Emisión del código de estudiante y credenciales digitales.\n\n_Fuente utilizada: Manual de Inscripciones — Versión 1_`,
        responseType: 'explanation',
        suggestions: ['Buscar información', 'Encontrar documentos relacionados'],
        createdAt: new Date().toISOString()
      };
    }

    // Default: Buscar información
    return {
      id: `MSG-${Date.now()}`,
      sender: 'assistant',
      text: `**Búsqueda en la Base de Conocimiento (${context.activeSedeName}):**\n\nSe han localizado 5 fuentes activas compatibles con tu rol de Administrador y la sede **${context.activeSedeName}**:\n\n• **Reglamento de Admisiones** (v2 - Activo)\n• **Manual de Inscripciones** (v1 - Activo)\n• **Guía de Tutorías** (v3 - Activo)\n• **Preguntas Frecuentes de Estudiantes** (v1 - Activo)\n\n¿Deseas consultar algún requisito o procedimiento específico?`,
      responseType: 'explanation',
      suggestions: [
        'Resumir documento',
        'Detectar documentos duplicados',
        'Detectar contenido desactualizado',
        'Encontrar documentos relacionados',
        'Explicar este documento'
      ],
      createdAt: new Date().toISOString()
    };
  }

  private handleAuditContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    const clean = prompt.toLowerCase();

    if (clean.includes('resume la actividad de hoy') || clean.includes('actividad de hoy') || clean.includes('resumir')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Resumen de actividad registrada hoy en ${context.activeSedeName}:\n\n• **Accesos e inicios de sesión:** 12 inicios de sesión exitosos (Administrador, Coordinación Académica, Estudiantes).\n• **Acciones administrativas:** 3 cambios de roles y accesos habilitados por Administrador SIAO.\n• **Configuración y Reglas:** 1 regla automática modificada y 1 requisito de admisión agregado al programa MBA 2026.\n• **Base de Conocimiento e Integraciones:** 2 actualizaciones de documentos y 1 actualización de credenciales de pasarela Libélula.`,
        responseType: 'summary',
        suggestions: ['Detectar accesos fallidos', 'Mostrar acciones administrativas recientes', 'Detectar eventos inusuales'],
        createdAt: new Date().toISOString()
      };
    }

    if (clean.includes('fallidos') || clean.includes('accesos fallidos') || clean.includes('intento fallido')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Análisis de accesos fallidos en la sede ${context.activeSedeName}:\n\n• **Registros identificados:** 1 intento fallido de inicio de sesión desde la IP 181.176.50.xxx para la cuenta 'invitado_unknown@gmail.com'.\n• **Acción de seguridad tomada:** El sistema activó el bloqueo automático tras alcanzar el límite de intentos de contraseña fallidos.\n• **Cuentas administrativas:** 0 fallos de contraseña registrados en cuentas con rol de Administrador o Gerencia.`,
        responseType: 'explanation',
        warnings: ['Monitoreo activo de contraseñas incorrectas en el portal de acceso.'],
        suggestions: ['Detectar eventos inusuales', 'Resume la actividad de hoy'],
        createdAt: new Date().toISOString()
      };
    }

    if (clean.includes('administrativas recientes') || clean.includes('acciones administrativas')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Acciones administrativas recientes registradas para ${context.activeSedeName}:\n\n1. **Asignación de Rol:** Asignado el rol 'Coordinación Académica' a Lic. Carlos Mendoza por Administrador SIAO.\n2. **Modificación de Requisitos:** Incorporado requisito 'Título Profesional Legalizado' al Programa MBA 2026.\n3. **Reglas Automáticas:** Creación de regla R-2026-09 para notificaciones de admisión.\n4. **Base de Conocimiento:** Carga de 'Guía de Inscripción Posgrado 2026 v3.pdf'.`,
        responseType: 'summary',
        suggestions: ['Resume la actividad de hoy', 'Explicar este registro'],
        createdAt: new Date().toISOString()
      };
    }

    if (clean.includes('inusuales') || clean.includes('eventos inusuales') || clean.includes('sospechoso')) {
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Evaluación de eventos inusuales y seguridad para ${context.activeSedeName}:\n\n• **Intento de acceso no autorizado:** 1 intento denegado (HTTP 403) a la ruta '/administracion/integraciones' por un usuario del área de Admisiones sin permisos de gestión de claves API.\n• **Bloqueo por contraseña:** 1 cuenta externa bloqueada automáticamente.\n• **Integridad multi-sede:** No se detectan violaciones de acceso cruzado entre sedes no autorizadas.`,
        responseType: 'explanation',
        warnings: ['Se recomienda revisar la matriz de permisos si el usuario de Admisiones requiere ver la pasarela.'],
        suggestions: ['Explicar este registro', 'Detectar accesos fallidos'],
        createdAt: new Date().toISOString()
      };
    }

    if (clean.includes('explicar este registro') || clean.includes('explicar') || clean.includes('registro')) {
      const recordName = context.selectedRecordName || 'el registro seleccionado';
      return {
        id: `MSG-${Date.now()}`,
        sender: 'assistant',
        text: `Explicación del evento de auditoría "${recordName}" en ${context.activeSedeName}:\n\n• **Propósito:** Registra una modificación o evento de seguridad ejecutado dentro de SIAO.\n• **Trazabilidad:** Almacena la dirección IP del cliente, usuario autenticado, hora exacta, módulo y el valor anterior y nuevo del registro.\n• **Garantía de Inmutabilidad:** Este registro es de solo lectura y no puede ser modificado, eliminado ni ocultado por ningún rol del sistema.`,
        responseType: 'explanation',
        suggestions: ['Resume la actividad de hoy', 'Mostrar acciones administrativas recientes'],
        createdAt: new Date().toISOString()
      };
    }

    return {
      id: `MSG-${Date.now()}`,
      sender: 'assistant',
      text: `Resumen general de auditoría para ${context.activeSedeName}:\n• Todos los eventos están ordenados cronológicamente.\n• Total de eventos disponibles para consulta: 20 registros auditados.\n• Sin incidentes críticos pendientes de revisión.`,
      responseType: 'summary',
      suggestions: [
        'Resume la actividad de hoy.',
        'Detectar accesos fallidos.',
        'Mostrar acciones administrativas recientes.',
        'Detectar eventos inusuales.',
        'Explicar este registro.'
      ],
      createdAt: new Date().toISOString()
    };
  }

  private handleDashboardContext(prompt: string, context: AdminContextInfo): AssistantMessageItem | null {
    return {
      id: `MSG-${Date.now()}`,
      sender: 'assistant',
      text: `Resumen de atención administrativa para ${context.activeSedeName}:\n1. 2 usuarios nuevos requieren asignación de rol.\n2. El programa MBA 2026 cuenta con 3 de 4 requisitos recomendados.\n3. Todos los conectores e integraciones están funcionando correctamente.`,
      responseType: 'summary',
      suggestions: ['Detectar usuarios sin rol', 'Revisar requisitos de MBA'],
      createdAt: new Date().toISOString()
    };
  }
}

export const adminAssistantMockService = new AdminAssistantMockService();
