import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { menus, roleLabels } from '../core/navigation/menu.config';
import { useSession } from '../core/session/SessionContext';
import type { RoleCode } from '../shared/types/database';
import { Assistant } from '../ai/components/Assistant';
import { useAuth } from '../core/auth/AuthContext';

export function MainLayout() {
  const { user, logout } = useAuth();
  const { role, setRole, sedeId, setSedeId, rolesDisponibles, sedesDisponibles, permissions } = useSession();
  const navigate = useNavigate();

  if (!user || !role) return null;

  const menuActual = menus[role].filter(item => !item.permission || permissions.includes(item.permission));

  const changeRole = (nextRole: RoleCode) => {
    setRole(nextRole);
    const nextPermissions = rolesDisponibles.find(r => r.code === nextRole)?.permissions ?? [];
    const first = menus[nextRole].find(item => !item.permission || nextPermissions.includes(item.permission));
    navigate(first?.path ?? '/');
  };

  const cerrarSesion = async () => {
    await logout();
    localStorage.removeItem('siao_active_role');
    navigate('/login', { replace: true });
  };

  const sedeActual = sedesDisponibles.find(s => s.id === sedeId);

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div><strong>SIAO</strong><br /><small>ESAM · {sedeActual?.name ?? 'Sin sede'}</small></div>
        </div>

        <div className="user-block">
          <strong>{user.nombre}</strong>
          <small>{user.cargo}</small>
        </div>

        {rolesDisponibles.length > 1 ? (
          <>
            <small>Rol activo</small>
            <select className="role-select" value={role} onChange={e => changeRole(e.target.value as RoleCode)}>
              {rolesDisponibles.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}
            </select>
          </>
        ) : (
          <div className="single-role"><small>Rol</small><strong>{roleLabels[role]}</strong></div>
        )}

        <nav className="nav">
          {menuActual.map(item => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'active' : ''}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {menuActual.length === 0 && <div className="single-role"><small>Este rol no tiene módulos habilitados.</small></div>}
        <button className="logout-button" onClick={cerrarSesion}>Cerrar sesión</button>
      </aside>

      <main className="content">
        <div className="topbar">
          <div>
            <strong>{roleLabels[role]}</strong>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>Sistema Inteligente de Asistencia Operativa</div>
          </div>

          {sedesDisponibles.length > 1 ? (
            <select className="sede" value={sedeId ?? ''} onChange={e => setSedeId(Number(e.target.value))}>
              {sedesDisponibles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : (
            <div className="sede">Sede activa: <strong>{sedeActual?.name ?? 'Sin sede'}</strong></div>
          )}
        </div>
        <Outlet />
      </main>
      <Assistant />
    </div>
  );
}
