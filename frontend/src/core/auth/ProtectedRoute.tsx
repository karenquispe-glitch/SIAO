import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useSession } from '../session/SessionContext';
import { menus } from '../navigation/menu.config';
import type { RoleCode } from '../../shared/types/database';

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading">Validando sesión...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function RoleGuard({ allowed }: { allowed: RoleCode[] }) {
  const { role } = useSession();
  if (!role) return <Navigate to="/login" replace />;
  if (!allowed.includes(role)) return <Navigate to={menus[role][0].path} replace />;
  return <Outlet />;
}
