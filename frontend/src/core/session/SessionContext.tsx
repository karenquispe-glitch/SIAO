import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { RoleCode } from '../../shared/types/database';
import { useAuth } from '../auth/AuthContext';
import type { AuthRole, AuthSede } from '../auth/auth.types';

type Session = {
  role: RoleCode | null;
  setRole: (role: RoleCode) => void;
  sedeId: number | null;
  setSedeId: (id: number) => void;
  usuarioId: number;
  rolesDisponibles: AuthRole[];
  sedesDisponibles: AuthSede[];
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [role, setRoleState] = useState<RoleCode | null>(null);
  const [sedeId, setSedeState] = useState<number | null>(null);

  useEffect(() => {
    if (!user) {
      setRoleState(null);
      setSedeState(null);
      return;
    }

    setRoleState(current =>
      current && user.roles.some(r => r.code === current) ? current : user.active_role
    );
    setSedeState(current =>
      current && user.sedes.some(s => s.id === current) ? current : user.active_sede
    );
  }, [user]);

  const setRole = (nextRole: RoleCode) => {
    if (!user?.roles.some(r => r.code === nextRole)) return;
    setRoleState(nextRole);
  };

  const setSedeId = (id: number) => {
    if (!user?.sedes.some(s => s.id === id)) return;
    setSedeState(id);
  };

  const value = useMemo(() => ({
    role,
    setRole,
    sedeId,
    setSedeId,
    usuarioId: user?.id_externo ?? 0,
    rolesDisponibles: user?.roles ?? [],
    sedesDisponibles: user?.sedes ?? [],
  }), [role, sedeId, user]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const context = useContext(Ctx);
  if (!context) throw new Error('SessionProvider faltante');
  return context;
}
