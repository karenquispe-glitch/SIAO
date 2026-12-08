import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { menus, roleLabels } from '../core/navigation/menu.config';
import { useSession } from '../core/session/SessionContext';
import type { RoleCode } from '../shared/types/database';
import { Assistant } from '../ai/components/Assistant';
import { useAuth } from '../core/auth/AuthContext';

export function MainLayout() {
  const { user, logout } = useAuth();
  const { role, setRole, sedeId, setSedeId, rolesDisponibles, sedesDisponibles } = useSession();
  const navigate = useNavigate();

  if (!user || !role) return null;

  const changeRole = (nextRole: RoleCode) => {
    setRole(nextRole);
    navigate(menus[nextRole][0].path);
  };

  const cerrarSesion = async () => {
    await logout();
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
          {menus[role].map(item => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => isActive ? 'active' : ''}>
              {item.label}
            </NavLink>
          ))}
        </nav>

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
