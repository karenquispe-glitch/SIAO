import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { menus } from '../navigation/menu.config';
import type { AuthUser } from './auth.types';

function firstAllowedPath(user: AuthUser) {
  const role = user.active_role;
  const permissions = user.roles.find(r => r.code === role)?.permissions ?? [];
  return menus[role].find(item => !item.permission || permissions.includes(item.permission))?.path ?? '/login';
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('marketing@siao.demo');
  const [password, setPassword] = useState('Demo123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={firstAllowedPath(user)} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      localStorage.setItem('siao_active_role', loggedUser.active_role);
      navigate(firstAllowedPath(loggedUser), { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-mark">S</div>
        <div>
          <h1>SIAO</h1>
          <p>Sistema Inteligente de Asistencia Operativa</p>
          <span>ESAM · Gestión integrada por roles</span>
        </div>
      </section>

      <section className="login-form-panel">
        <form className="login-card" onSubmit={submit}>
          <div className="login-heading">
            <span className="eyebrow">ACCESO SIAO</span>
            <h2>Iniciar sesión</h2>
            <p>Ingresa con las credenciales asignadas a tu usuario.</p>
          </div>

          <label>Correo<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>Contraseña<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          {error && <div className="login-error">{error}</div>}
          <button className="login-submit" disabled={loading}>{loading ? 'Ingresando...' : 'Iniciar sesión'}</button>
          <div className="demo-help"><strong>Demo local:</strong> marketing@siao.demo · Demo123!</div>
        </form>
      </section>
    </div>
  );
}
