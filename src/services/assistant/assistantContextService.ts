import { AdminContextCode, AdminContextInfo } from '../../types/assistant';

const CONTEXT_MAPPINGS: Record<string, { code: AdminContextCode; displayName: string }> = {
  'admin-dashboard': { code: 'admin.dashboard', displayName: 'Inicio' },
  'admin-users': { code: 'admin.users', displayName: 'Usuarios' },
  'admin-roles': { code: 'admin.roles', displayName: 'Roles' },
  'admin-programs': { code: 'admin.programs', displayName: 'Programas' },
  'admin-config': { code: 'admin.settings', displayName: 'Configuración' },
  'admin-rules': { code: 'admin.automation-rules', displayName: 'Reglas automáticas' },
  'admin-kb': { code: 'admin.knowledge-base', displayName: 'Base de conocimiento' },
  'admin-integrations': { code: 'admin.integrations', displayName: 'Integraciones' },
  'admin-audits': { code: 'admin.audit', displayName: 'Auditoría' },
};

export const SEDE_NAMES: Record<string, string> = {
  'S-SCZ': 'ESAM Santa Cruz',
  'S-LPZ': 'ESAM La Paz',
  'S-CBBA': 'ESAM Cochabamba',
  'S-SUC': 'ESAM Sucre',
  'S-TRI': 'ESAM Trinidad',
};

export function resolveSedeName(sedeId?: string): string {
  if (!sedeId) return 'ESAM Santa Cruz';
  return SEDE_NAMES[sedeId] || `Sede ${sedeId}`;
}

export function resolveAdminContext(
  currentView: string,
  activeSedeId: string,
  selectedRecord?: {
    id?: string;
    type?: 'user' | 'role' | 'program' | 'rule' | 'integration' | 'document' | 'setting';
    name?: string;
    subDetails?: string;
  }
): AdminContextInfo {
  const mapped = CONTEXT_MAPPINGS[currentView] || { code: 'admin.dashboard', displayName: 'Inicio' };
  const activeSedeName = resolveSedeName(activeSedeId);

  return {
    code: mapped.code,
    displayName: mapped.displayName,
    activeSedeId: activeSedeId || 'S-SCZ',
    activeSedeName,
    selectedRecordId: selectedRecord?.id,
    selectedRecordType: selectedRecord?.type,
    selectedRecordName: selectedRecord?.name,
    subDetails: selectedRecord?.subDetails,
  };
}

export function getInitialContextMessage(context: AdminContextInfo): string {
  const sedeName = context.activeSedeName;

  switch (context.code) {
    case 'admin.dashboard':
      return `Puedo ayudarte a revisar el estado general administrativo y la configuración de la sede ${sedeName}.`;
    case 'admin.users':
      if (context.selectedRecordName) {
        return `Puedo ayudarte a analizar los permisos, accesos y estado del usuario ${context.selectedRecordName} en la sede ${sedeName}.`;
      }
      return `Puedo ayudarte a verificar usuarios sin acceso, sin rol o con inconsistencias en la sede ${sedeName}.`;
    case 'admin.roles':
      if (context.selectedRecordName) {
        return `Puedo ayudarte a revisar los permisos habilitados y restricciones del rol ${context.selectedRecordName}.`;
      }
      return `Puedo ayudarte a analizar la matriz de roles, permisos excesivos y usuarios asignados en la sede ${sedeName}.`;
    case 'admin.programs':
      if (context.selectedRecordName) {
        return `Puedo ayudarte a revisar los requisitos de admisión del programa ${context.selectedRecordName}.`;
      }
      return `Puedo ayudarte a analizar los requisitos de admisión de los programas académicos configurados para la sede ${sedeName}.`;
    case 'admin.settings':
      return `Puedo ayudarte a comprender las opciones de configuración institucional de la sede ${sedeName} y validar valores de seguridad.`;
    case 'admin.automation-rules':
      return `Puedo ayudarte a convertir instrucciones en reglas automáticas o revisar si existen reglas duplicadas o en conflicto.`;
    case 'admin.knowledge-base':
      return `Puedo ayudarte a consultar documentos normativos, reglamentos e instrucciones de la sede ${sedeName}.`;
    case 'admin.integrations':
      return `Puedo ayudarte a revisar el estado de sincronización con PostgreSQL, Google Workspace y pasarelas de la sede ${sedeName}.`;
    case 'admin.audit':
      return `Puedo ayudarte a resumir el historial de auditoría, actividades sospechosas o fallos de inicio de sesión en la sede ${sedeName}.`;
    default:
      return `Puedo asistirte en las tareas administrativas del sistema SIAO para la sede ${sedeName}.`;
  }
}
