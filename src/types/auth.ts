export type RoleCode = 
  | 'administrador'
  | 'gerencia'
  | 'admisiones'
  | 'marketing'
  | 'coordinacion_academica'
  | 'contabilidad'
  | 'estudiante'
  | 'postulante'
  | string;

export interface Permission {
  id: string;
  name: string;
  code: string;
  module: string;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  code: RoleCode;
  description: string;
  is_active: boolean;
  initial_page?: string;
  visible_modules?: string[];
  enabled_interfaces?: string[];
  role_type?: 'sistema' | 'institucional' | 'personalizado';
  associated_users_count?: number;
  permissions?: Permission[];
}

export interface PermissionException {
  id: string;
  permission_code: string;
  permission_name?: string;
  type: 'grant' | 'revoke'; // 'grant' = Conceder, 'revoke' = Retirar
  reason: string;
  responsible_admin: string;
  start_date: string;
  expiration_date?: string;
  created_at: string;
}

export interface User {
  id: string;
  external_user_id?: string;
  external_person_id?: string;
  name: string;
  email: string;
  status: 'activo' | 'inactivo' | 'bloqueado';
  cargo_institucional?: string;
  institution_name?: string;
  sede_name?: string;
  access_enabled?: boolean;
  last_login_at?: string;
  last_login_ip?: string;
  failed_login_attempts: number;
  locked_until?: string | null;
  role?: Role;
  roles: Role[];
  assigned_roles_codes?: string[];
  primary_role_code: RoleCode;
  exceptions?: PermissionException[];
  assigned_sedes?: string[];
  assigned_sedes_objects?: Array<{ external_sede_id: string; name: string; city?: string }>;
  active_sede_id?: string;
  active_sede_name?: string;
  avatar_url?: string;
  person_name?: string;
  student_code?: string;
}

export interface AuditLog {
  id: string;
  user_email: string;
  user_name?: string;
  action: string;
  module: string;
  ip_address: string;
  user_agent: string;
  status: 'exitoso' | 'fallido';
  reason?: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  activeRole: RoleCode | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

