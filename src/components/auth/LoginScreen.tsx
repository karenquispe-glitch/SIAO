import React, { useState } from 'react';
import { 
  Building2, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  Sparkles, 
  ArrowRight,
  FileText,
  CheckSquare,
} from 'lucide-react';
import { RoleCode, User } from '../../types/auth';
import { EsamLogo } from '../common/EsamLogo';

interface LoginScreenProps {
  onLoginSuccess: (userData: { token: string; user: User; activeRole: RoleCode; redirectUrl: string }) => void;
  onOpenForgotPassword: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onOpenForgotPassword,
}) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Quick fill demo user credentials with institutional roles
  const demoUsers: Array<{ label: string; email: string; roleName: string; color: string }> = [
    { label: 'Administrador', email: 'admin@siao.test', roleName: 'Administración Total', color: 'bg-[#1D395D]' },
    { label: 'Gerencia', email: 'gerencia@siao.test', roleName: 'Director Ejecutivo', color: 'bg-[#0E1B3A]' },
    { label: 'Admisiones', email: 'admisiones@siao.test', roleName: 'Jefe de Admisiones', color: 'bg-[#2D4F7D]' },
    { label: 'Marketing', email: 'marketing@siao.test', roleName: 'Coordinador Comercial', color: 'bg-[#F0DD00]' },
    { label: 'Académico', email: 'academico@siao.test', roleName: 'Coordinación Tutoral', color: 'bg-[#16A34A]' },
    { label: 'Contabilidad', email: 'contabilidad@siao.test', roleName: 'Finanzas y Cobranzas', color: 'bg-[#2563EB]' },
    { label: 'Postulante', email: 'postulante@siao.test', roleName: 'Portal de Admisión', color: 'bg-[#5D6B82]' },
    { label: 'Estudiante', email: 'estudiante@siao.test', roleName: 'Portal Estudiantil', color: 'bg-[#CDBB00]' },
    { label: 'Multi-Rol', email: 'multirol@siao.test', roleName: 'Admin + Gerencia', color: 'bg-[#1B2B44]' },
  ];

  const handleQuickFill = (targetEmail: string) => {
    setEmail(targetEmail);
    setPassword('Siao2026!');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Por favor ingrese su correo electrónico y contraseña.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, remember: rememberMe }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || 'Error al validar credenciales de acceso.');
        setIsLoading(false);
        return;
      }

      // Success Login
      onLoginSuccess({
        token: data.token,
        user: data.user,
        activeRole: data.activeRole,
        redirectUrl: data.redirectUrl,
      });
    } catch (err) {
      console.error('Error in login submit:', err);
      setErrorMessage('Ocurrió un error de conexión con el servidor SIAO Laravel.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E1B3A] flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-[#F0DD00] selection:text-[#0E1B3A] relative overflow-hidden">
      
      {/* Background Accent Lines */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#1D395D]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#F0DD00]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-5xl bg-[#0E1B3A] border border-[#2D4F7D] rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Side: Branding Banner */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0E1B3A] via-[#1D395D]/80 to-[#0E1B3A] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#2D4F7D] text-white relative">
          <div className="space-y-6">
            {/* 1. Logo, 2. SIAO & Version, 3. Subtitle */}
            <div className="space-y-4">
              <div className="flex justify-start items-center">
                <EsamLogo variant="full" mode="on-dark" size="xl" />
              </div>
              <div className="pt-1">
                <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  SIAO <span className="text-xs font-bold px-2 py-0.5 bg-[#F0DD00] text-[#0E1B3A] rounded-full">v2.6</span>
                </h1>
                <p className="text-xs text-[#D9E1EC] font-semibold mt-0.5">Sistema Inteligente de Asistencia Operativa</p>
              </div>
            </div>

            {/* 4. Separator & 5. Title & 6. Description */}
            <div className="space-y-3 pt-4 border-t border-[#2D4F7D]">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider leading-snug">
                PLATAFORMA INSTITUCIONAL DE GESTIÓN Y SEGUIMIENTO
              </h2>
              <p className="text-xs text-[#D9E1EC] leading-relaxed font-normal">
                Centraliza el seguimiento de estudiantes, procesos académicos y actividades operativas en una plataforma segura, organizada y adaptada al perfil de cada usuario.
              </p>
            </div>

            {/* 7. Benefits with Institutional Yellow Icons */}
            <div className="space-y-3 text-xs pt-1">
              <div className="flex items-center gap-2.5 text-[#F8FAFC] font-medium">
                <FileText className="w-4 h-4 text-[#F0DD00] shrink-0" />
                <span>Expediente integral y seguimiento personalizado</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#F8FAFC] font-medium">
                <CheckSquare className="w-4 h-4 text-[#F0DD00] shrink-0" />
                <span>Tareas, alertas y procesos centralizados</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#F8FAFC] font-medium">
                <Sparkles className="w-4 h-4 text-[#F0DD00] shrink-0" />
                <span>Asistencia inteligente para una atención oportuna</span>
              </div>
            </div>
          </div>

          {/* 8. Technical Footer Info */}
          <div className="pt-8 border-t border-[#2D4F7D] text-[11px] text-[#D9E1EC] flex items-center justify-between">
            <span>Servidor PHP 8.2 / Laravel 11</span>
            <span className="font-mono text-[#F0DD00] font-bold">Estado: Activo</span>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 bg-[#FFFFFF] flex flex-col justify-between">
          <div>
            {/* Demo Environment Badge */}
            <div className="mb-4 p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl text-xs flex items-center justify-between font-medium">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                <span><strong>Entorno de demostración</strong> (SIAO_USE_MOCK_DATA=true) — Sistema activo sin conexión a BD obligatoria.</span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-bold text-[#1B2B44]">Iniciar Sesión</h3>
              <p className="text-xs text-[#5D6B82] mt-1">Ingrese sus credenciales institucionales asignadas para ingresar al sistema SIAO.</p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="mb-5 p-3.5 bg-[#DC2626]/10 border border-[#DC2626] text-[#DC2626] rounded-xl text-xs flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold block">Error de Validación:</span>
                  <span>{errorMessage}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold text-[#1B2B44] mb-1.5">
                  Correo Electrónico Institucional:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5D6B82] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ejemplo@siao.test"
                    required
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] focus:border-[#1D395D] focus:ring-1 focus:ring-[#1D395D] text-[#1B2B44] text-xs rounded-xl pl-10 pr-4 py-2.5 outline-none transition-all placeholder:text-[#5D6B82] font-medium"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#1B2B44]">
                    Contraseña:
                  </label>
                  <button
                    type="button"
                    onClick={onOpenForgotPassword}
                    className="text-[11px] font-semibold text-[#1D395D] hover:text-[#2D4F7D] transition-colors"
                  >
                    ¿Olvidó su contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5D6B82] absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    required
                    className="w-full bg-[#F5F7FA] border border-[#D9E1EC] focus:border-[#1D395D] focus:ring-1 focus:ring-[#1D395D] text-[#1B2B44] text-xs rounded-xl pl-10 pr-10 py-2.5 outline-none transition-all placeholder:text-[#5D6B82] font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 text-[#5D6B82] hover:text-[#1B2B44] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#5D6B82] select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-[#FFFFFF] border-[#D9E1EC] text-[#1D395D] focus:ring-[#1D395D]"
                  />
                  <span>Recordar sesión en este equipo</span>
                </label>
                <span className="text-[10px] text-[#5D6B82] font-medium">Acceso Privado</span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-[#1D395D] hover:bg-[#2D4F7D] focus:ring-2 focus:ring-[#F0DD00] active:scale-[0.99] disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Validando credenciales en servidor SIAO...</span>
                  </>
                ) : (
                  <>
                    <span>Iniciar Sesión</span>
                    <ArrowRight className="w-4 h-4 text-[#F0DD00]" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Demo Credentials Panel */}
          <div className="mt-8 pt-6 border-t border-[#D9E1EC]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-[#1D395D] flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#1D395D]" />
                Acceso Rápido de Prueba (Demo Roles)
              </span>
              <span className="text-[10px] font-mono text-[#5D6B82] bg-[#EEF2F7] px-2 py-0.5 rounded">Clave: Siao2026!</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {demoUsers.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => handleQuickFill(u.email)}
                  className="p-2.5 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] hover:border-[#1D395D] rounded-xl text-left transition-all group"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <div className={`w-2.5 h-2.5 rounded-full ${u.color}`} />
                    <span className="text-[11px] font-bold text-[#1B2B44] truncate group-hover:text-[#1D395D]">
                      {u.label}
                    </span>
                  </div>
                  <span className="text-[9.5px] text-[#5D6B82] block truncate font-mono">
                    {u.email}
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
