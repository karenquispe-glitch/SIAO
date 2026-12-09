import type { RoleCode } from '../../shared/types/database';

export interface AuthRole {
  code: RoleCode;
  name: string;
  is_primary: boolean;
  permissions: string[];
}

export interface AuthSede {
  id: number;
  name: string;
}

export interface AuthUser {
  id_externo: number;
  tipo: 'USUARIO' | 'ESTUDIANTE';
  nombre: string;
  correo: string;
  cargo?: string;
  roles: AuthRole[];
  sedes: AuthSede[];
  active_role: RoleCode;
  active_sede: number | null;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
