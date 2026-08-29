import { AssistantAuditEntry } from '../../types/assistant';

const AUDIT_STORAGE_KEY = 'siao_assistant_audit_logs';

export function getAssistantAuditLogs(): AssistantAuditEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return getInitialDefaultAuditLogs();
    return JSON.parse(raw);
  } catch {
    return getInitialDefaultAuditLogs();
  }
}

export function logAssistantEvent(entry: Omit<AssistantAuditEntry, 'id' | 'timestamp'>): AssistantAuditEntry {
  const logs = getAssistantAuditLogs();
  const newEntry: AssistantAuditEntry = {
    ...entry,
    id: `AIAUDIT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
  };

  const updated = [newEntry, ...logs].slice(0, 100); // keep last 100
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Could not save assistant audit log to localStorage:', err);
  }

  return newEntry;
}

function getInitialDefaultAuditLogs(): AssistantAuditEntry[] {
  return [
    {
      id: 'AIAUDIT-101',
      userEmail: 'karen.quispe@esam.edu.bo',
      userRole: 'administrador',
      activeSedeId: 'S-SCZ',
      activeSedeName: 'ESAM Santa Cruz',
      moduleCode: 'admin.users',
      queryType: 'explanation',
      prompt: 'Explicar por qué este usuario no puede ingresar.',
      proposalGenerated: false,
      actionConfirmed: false,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      resultMessage: 'Explicación provista al administrador sobre falta de rol asignado.',
    },
    {
      id: 'AIAUDIT-102',
      userEmail: 'karen.quispe@esam.edu.bo',
      userRole: 'administrador',
      activeSedeId: 'S-SCZ',
      activeSedeName: 'ESAM Santa Cruz',
      moduleCode: 'admin.programs',
      queryType: 'proposal',
      prompt: 'Sugerir requisitos faltantes para MBA 2026.',
      proposalGenerated: true,
      actionConfirmed: true,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      resultMessage: 'Propuesta confirmada por usuario: Agregado Título Profesional al programa MBA 2026.',
    }
  ];
}
