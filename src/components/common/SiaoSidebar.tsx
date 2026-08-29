import React from 'react';
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  Shield, 
  Key, 
  GraduationCap, 
  MapPin, 
  Settings, 
  SlidersHorizontal, 
  BookOpen, 
  Cable, 
  History, 
  LineChart, 
  UserPlus, 
  AlertTriangle, 
  DollarSign, 
  FileText, 
  CheckSquare, 
  GitCommit, 
  Bell, 
  Sparkles, 
  Target, 
  Megaphone, 
  BarChart2, 
  Clock, 
  MessageSquare, 
  BookMarked, 
  Calendar, 
  CreditCard, 
  LogOut,
  ChevronRight,
  FolderOpen
} from 'lucide-react';
import { RoleCode, User } from '../../types/auth';
import { EsamLogo } from './EsamLogo';

interface SiaoSidebarProps {
  user: User;
  activeRole: RoleCode;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  onOpenRoleSelector?: () => void;
}

export const SiaoSidebar: React.FC<SiaoSidebarProps> = ({
  user,
  activeRole,
  currentView,
  onNavigate,
  onLogout,
  onOpenRoleSelector,
}) => {
  
  // Get Menu config for active role
  const getRoleMenuItems = (role: RoleCode) => {
    switch (role) {
      case 'administrador':
        return [
          { id: 'admin-dashboard', label: 'Inicio', icon: LayoutDashboard },
          { id: 'admin-users', label: 'Usuarios', icon: Users },
          { id: 'admin-roles', label: 'Roles', icon: Shield },
          { id: 'admin-programs', label: 'Programas', icon: GraduationCap },
          { id: 'admin-config', label: 'Configuración', icon: Settings },
          { id: 'admin-rules', label: 'Reglas Automáticas', icon: SlidersHorizontal },
          { id: 'admin-kb', label: 'Base de Conocimiento', icon: BookOpen },
          { id: 'admin-integrations', label: 'Integraciones', icon: Cable },
          { id: 'admin-audits', label: 'Auditoría', icon: History },
        ];

      case 'gerencia':
        return [
          { id: 'general', label: 'Dashboard Ejecutivo', icon: LayoutDashboard },
          { id: 'kpis', label: 'Indicadores', icon: LineChart },
          { id: 'admissions', label: 'Admisiones', icon: UserPlus },
          { id: 'dropout-risk', label: 'Riesgo de Deserción', icon: AlertTriangle },
          { id: 'financial', label: 'Riesgo Financiero', icon: DollarSign },
          { id: 'documental', label: 'Documentación', icon: FileText },
          { id: 'tasks', label: 'Tareas', icon: CheckSquare },
          { id: 'bottlenecks', label: 'Cuellos de Botella', icon: GitCommit },
          { id: 'alerts', label: 'Alertas Estratégicas', icon: Bell },
          { id: 'reports', label: 'Reportes', icon: FolderOpen },
        ];

      case 'admisiones':
        return [
          { id: 'admissions', label: 'Inicio', icon: LayoutDashboard },
          { id: 'prospects', label: 'Prospectos', icon: Target },
          { id: 'applicants', label: 'Postulantes', icon: UserPlus },
          { id: 'students', label: 'Estudiantes', icon: GraduationCap },
          { id: 'student-360', label: 'Expediente 360°', icon: BookMarked },
          { id: 'documental', label: 'Documentos', icon: FileText },
          { id: 'interactions', label: 'Interacciones', icon: MessageSquare },
          { id: 'tasks', label: 'Tareas', icon: CheckSquare },
          { id: 'alerts', label: 'Alertas', icon: Bell },
        ];

      case 'marketing':
        return [
          { id: 'marketing-dashboard', label: 'Dashboard Comercial', icon: LayoutDashboard },
          { id: 'prospects', label: 'Prospectos', icon: Target },
          { id: 'campaigns', label: 'Campañas', icon: Megaphone },
          { id: 'commercial-tracking', label: 'Seguimiento Comercial', icon: BarChart2 },
          { id: 'conversion', label: 'Conversión', icon: LineChart },
          { id: 'interactions', label: 'Interacciones', icon: MessageSquare },
          { id: 'tasks', label: 'Tareas', icon: CheckSquare },
          { id: 'commercial-reports', label: 'Reportes Comerciales', icon: FileText },
        ];

      case 'coordinacion_academica':
        return [
          { id: 'academic', label: 'Dashboard Académico', icon: LayoutDashboard },
          { id: 'students', label: 'Estudiantes', icon: GraduationCap },
          { id: 'student-360', label: 'Expediente 360°', icon: BookMarked },
          { id: 'tutoring', label: 'Tutorías', icon: Users },
          { id: 'interventions', label: 'Intervenciones', icon: CheckSquare },
          { id: 'academic-tracking', label: 'Seguimiento Académico', icon: LineChart },
          { id: 'dropout-risk', label: 'Riesgos', icon: AlertTriangle },
          { id: 'tasks', label: 'Tareas', icon: CheckSquare },
          { id: 'alerts', label: 'Alertas', icon: Bell },
        ];

      case 'contabilidad':
        return [
          { id: 'financial', label: 'Dashboard Financiero', icon: LayoutDashboard },
          { id: 'students', label: 'Estudiantes', icon: GraduationCap },
          { id: 'financial-status', label: 'Estado Financiero', icon: DollarSign },
          { id: 'installments', label: 'Cuotas', icon: CreditCard },
          { id: 'financial-tracking', label: 'Seguimiento Financiero', icon: LineChart },
          { id: 'payment-commitments', label: 'Compromisos de Pago', icon: Clock },
          { id: 'tasks', label: 'Tareas', icon: CheckSquare },
          { id: 'alerts', label: 'Alertas', icon: Bell },
        ];

      case 'estudiante':
        return [
          { id: 'student-portal-expediente', label: 'Mi Expediente', icon: BookMarked },
          { id: 'student-portal-documentos', label: 'Mis Documentos', icon: FileText },
          { id: 'student-portal-observaciones', label: 'Mis Observaciones', icon: Bell },
          { id: 'student-portal-fechas', label: 'Mis Fechas Importantes', icon: Calendar },
          { id: 'student-portal-pagos', label: 'Mis Pagos Autorizados', icon: CreditCard },
          { id: 'student-portal-notificaciones', label: 'Mis Notificaciones', icon: MessageSquare },
          { id: 'student-portal-asistente', label: 'Mi Asistente Inteligente', icon: Sparkles },
        ];

      case 'postulante':
        return [
          { id: 'applicant-portal-inscription', label: 'Mi Inscripción', icon: GraduationCap },
          { id: 'applicant-portal-docs', label: 'Subir Documentos', icon: FileText },
          { id: 'applicant-portal-review', label: 'Estado de Revisión', icon: Clock },
          { id: 'applicant-portal-notifications', label: 'Notificaciones', icon: Bell },
          { id: 'applicant-portal-assistant', label: 'Asistente de Postulación', icon: Sparkles },
        ];

      default:
        return [
          { id: 'general', label: 'Inicio', icon: LayoutDashboard },
        ];
    }
  };

  const menuItems = getRoleMenuItems(activeRole);
  const activeRoleObj = user.roles.find((r) => r.code === activeRole) || user.roles[0];

  return (
    <aside className="w-64 bg-[#0E1B3A] text-[#F8FAFC] flex flex-col h-screen border-r border-[#2D4F7D] shrink-0 select-none">
      
      {/* Official ESAM Logo Header */}
      <div className="p-4 border-b border-[#2D4F7D] flex flex-col items-center gap-1.5 bg-[#0E1B3A]">
        <div className="flex justify-center items-center py-1 w-full">
          <EsamLogo variant="full" mode="on-dark" size="md" />
        </div>
        <div className="flex items-center justify-between w-full mt-1 pt-2 border-t border-[#2D4F7D]/50">
          <span className="text-[10px] font-bold text-[#F0DD00] uppercase tracking-wider">
            SIAO Operativo
          </span>
          <span className="text-[10px] text-[#D9E1EC] bg-[#1D395D] px-2 py-0.5 rounded font-medium">
            {activeRoleObj?.name || 'Sistema SIAO'}
          </span>
        </div>
      </div>

      {/* Role Switcher Badge if multi-role */}
      {user.roles.length > 1 && onOpenRoleSelector && (
        <div className="px-3 pt-3">
          <button
            onClick={onOpenRoleSelector}
            className="w-full bg-[#1D395D] hover:bg-[#2D4F7D] border border-[#2D4F7D] p-2.5 rounded-xl text-left transition-all flex items-center justify-between group"
          >
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-[#F0DD00] block">Perfil Activo</span>
              <span className="text-xs font-bold text-white block truncate">{activeRoleObj?.name}</span>
            </div>
            <span className="text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] px-2 py-0.5 rounded-md group-hover:bg-white transition-colors">
              Cambiar ({user.roles.length})
            </span>
          </button>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
        <div className="px-2 py-1 text-[10px] font-bold text-[#D9E1EC]/70 uppercase tracking-wider">
          Módulos Autorizados
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all relative ${
                isActive
                  ? 'bg-[#1D395D] text-white font-bold border-l-4 border-[#F0DD00] shadow-md'
                  : 'text-[#D9E1EC] hover:bg-[#2D4F7D] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#F0DD00]' : 'text-[#D9E1EC]'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#F0DD00]" />}
            </button>
          );
        })}
      </nav>

      {/* User Footer Card */}
      <div className="p-3 border-t border-[#2D4F7D] bg-[#0E1B3A]">
        <div className="p-2.5 bg-[#1D395D]/60 rounded-xl flex items-center justify-between gap-2 border border-[#2D4F7D]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#1D395D] text-[#F0DD00] font-black flex items-center justify-center text-xs shrink-0 border border-[#F0DD00]/40">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0 text-left">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-[#D9E1EC] truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Cerrar sesión"
            className="p-1.5 text-[#D9E1EC] hover:text-[#DC2626] hover:bg-[#DC2626]/20 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

    </aside>
  );
};
