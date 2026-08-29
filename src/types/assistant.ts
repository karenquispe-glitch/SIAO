export type AdminContextCode =
  | 'admin.dashboard'
  | 'admin.users'
  | 'admin.roles'
  | 'admin.programs'
  | 'admin.settings'
  | 'admin.automation-rules'
  | 'admin.knowledge-base'
  | 'admin.integrations'
  | 'admin.audit';

export interface AdminContextInfo {
  code: AdminContextCode;
  displayName: string;
  activeSedeId: string;
  activeSedeName: string;
  selectedRecordId?: string;
  selectedRecordType?: 'user' | 'role' | 'program' | 'rule' | 'integration' | 'document' | 'setting';
  selectedRecordName?: string;
  subDetails?: string;
}

export type ResponseType = 
  | 'explanation' 
  | 'summary' 
  | 'warning' 
  | 'recommendation' 
  | 'proposal' 
  | 'error';

export interface AssistantProposal {
  id: string;
  title: string;
  affectedRecord: string;
  affectedRecordId?: string;
  recordType: 'user_role' | 'user_access' | 'program_requirement' | 'automation_rule' | 'setting' | 'integration_retry' | 'close_session';
  currentValue: string;
  proposedValue: string;
  reason: string;
  consequences: string;
  status: 'pending' | 'confirmed' | 'discarded';
  actionData?: any;
}

export interface QuickActionOption {
  label: string;
  actionCode: string;
  payload?: any;
}

export interface AssistantMessageItem {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  responseType?: ResponseType;
  suggestions?: string[];
  warnings?: string[];
  proposal?: AssistantProposal;
  quickActions?: QuickActionOption[];
  requiresConfirmation?: boolean;
  createdAt: string;
}

export interface AssistantAuditEntry {
  id: string;
  userEmail: string;
  userRole: string;
  activeSedeId: string;
  activeSedeName: string;
  moduleCode: string;
  queryType: string;
  prompt: string;
  proposalGenerated?: boolean;
  actionConfirmed?: boolean;
  timestamp: string;
  resultMessage: string;
}

export interface AssistantSettings {
  isEnabled: boolean;
  requireHumanConfirmation: boolean;
  keepSessionHistory: boolean;
  protectPersonalData: boolean;
  disableSensitiveAutoActions: boolean;
}
