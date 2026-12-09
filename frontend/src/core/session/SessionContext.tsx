import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { RoleCode } from '../../shared/types/database';
import { useAuth } from '../auth/AuthContext';
import type { AuthRole, AuthSede } from '../auth/auth.types';

const ACTIVE_ROLE_KEY = 'siao_active_role';

type Session = {
  role: RoleCode | null;
  setRole: (role: RoleCode) => void;
  sedeId: number | null;
  setSedeId: (id: number) => void;
  usuarioId: number;
  rolesDisponibles: AuthRole[];
  sedesDisponibles: AuthSede[];
  permissions: string[];
  can: (permission: string) => boolean;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [role, setRoleState] = useState<RoleCode | null>(null);
  const [sedeId, setSedeState] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      localStorage.removeItem(ACTIVE_ROLE_KEY);
      setRoleState(null);
      setSedeState(null);
      return;
    }

    const stored = localStorage.getItem(ACTIVE_ROLE_KEY) as RoleCode | null;
    const nextRole = stored && user.roles.some(r => r.code === stored) ? stored : user.active_role;
    setRoleState(nextRole);
    localStorage.setItem(ACTIVE_ROLE_KEY, nextRole);

    setSedeState(current =>
      current && user.sedes.some(s => s.id === current) ? current : user.active_sede
    );
  }, [user]);

  const setRole = (nextRole: RoleCode) => {
    if (!user?.roles.some(r => r.code === nextRole)) return;
    setRoleState(nextRole);
    localStorage.setItem(ACTIVE_ROLE_KEY, nextRole);
  };

  const setSedeId = (id: number) => {
    if (!user?.sedes.some(s => s.id === id)) return;
    setSedeState(id);
  };

  const permissions = useMemo(
    () => user?.roles.find(r => r.code === role)?.permissions ?? [],
    [user, role]
  );

  const value = useMemo(() => ({
    role,
    setRole,
    sedeId,
    setSedeId,
    usuarioId: user?.id_externo ?? 0,
    rolesDisponibles: user?.roles ?? [],
    sedesDisponibles: user?.sedes ?? [],
    permissions,
    can: (permission: string) => permissions.includes(permission),
  }), [role, sedeId, user, permissions]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const context = useContext(Ctx);
  if (!context) throw new Error('SessionProvider faltante');
  return context;
}
