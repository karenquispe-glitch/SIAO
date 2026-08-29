import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Shield, 
  Key, 
  GraduationCap, 
  SlidersHorizontal, 
  Cable, 
  BookOpen, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  UserPlus, 
  RefreshCw, 
  History, 
  ShieldCheck, 
  AlertCircle,
  FileText,
  Lock,
  Layers,
  ArrowRight
} from 'lucide-react';
import { AuditLog, User } from '../../types/auth';
import { AdminUsersManagement } from './AdminUsersManagement';
import { AdminRolesManagement } from './AdminRolesManagement';
import { AdminAuditsView } from '../admin/AdminAuditsView';

interface AdminDashboardProps {
  currentView?: string;
  onNavigate?: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentView = 'admin-dashboard',
  onNavigate,
}) => {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [auditsList, setAuditsList] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // New User Form State
  const [isCreatingUser, setIsCreatingUser] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newEmail, setNewEmail] = useState<string>('');
  const [newRoleCode, setNewRoleCode] = useState<string>('gerencia');

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const [usersRes, auditsRes] = await Promise.all([
        fetch('/api/v1/admin/users'),
        fetch('/api/v1/admin/audits'),
      ]);

      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsersList(uData);
      }
      if (auditsRes.ok) {
        const aData = await auditsRes.json();
        setAuditsList(aData);
      }
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    try {
      const response = await fetch('/api/v1/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, email: newEmail, roleCode: newRoleCode, status: 'activo' }),
      });

      if (response.ok) {
        setNewName('');
        setNewEmail('');
        setIsCreatingUser(false);
        fetchAdminData();
      }
    } catch (err) {
      console.error('Error creating user:', err);
    }
  };

  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'activo' ? 'inactivo' : 'activo';
    try {
      const response = await fetch(`/api/v1/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (response.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error('Error updating user status:', err);
    }
  };

  const normalizeText = (val: unknown) => String(val ?? '').trim().toLowerCase();
  const search = normalizeText(searchTerm);

  const filteredUsers = usersList.filter(u => 
    normalizeText(u?.name).includes(search) || 
    normalizeText(u?.email).includes(search)
  );

  // User Stats calculations
  const totalUsers = usersList.length || 9;
  const activeUsers = usersList.filter(u => u.status === 'activo').length || 8;
  const inactiveUsers = usersList.filter(u => u.status === 'inactivo').length || 1;
  const blockedUsers = usersList.filter(u => u.status === 'bloqueado' || u.failed_login_attempts >= 5).length || 0;
  const multiRoleUsers = usersList.filter(u => u.roles && u.roles.length > 1).length || 1;

  // View routing check
  const isDashboardView = currentView === 'admin-dashboard';
  const isUsersView = currentView === 'admin-users';
  const isRolesView = currentView === 'admin-roles';
  const isAuditsView = currentView === 'admin-audits';

  return (
    <div className="space-y-6 select-none">

      {/* Navigation Sub-Header / Breadcrumbs for Admin Sub-Modules */}
      {!isDashboardView && (
        <div className="flex items-center justify-between bg-white px-5 py-3 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <button 
              onClick={() => onNavigate?.('admin-dashboard')}
              className="text-[#1D395D] hover:underline font-bold flex items-center gap-1 cursor-pointer"
            >
              Panel Principal
            </button>
            <span>/</span>
            <span className="text-slate-900 font-bold capitalize">
              {isUsersView && 'Gestión de Usuarios'}
              {isRolesView && 'Matriz de Roles'}
              {isAuditsView && 'Registro de Auditoría'}
            </span>
          </div>
          <button
            onClick={() => onNavigate?.('admin-dashboard')}
            className="text-xs font-bold text-[#1D395D] hover:text-[#0E1B3A] bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 transition-all cursor-pointer"
          >
            ← Volver a Inicio
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. INICIO VIEW (admin-dashboard)                                          */}
      {/* ========================================================================= */}
      {isDashboardView && (
        <div className="space-y-6">
          
          {/* 1.1 Cabecera */}
          <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block mb-1.5">
                Administración General SIAO
              </span>
              <h1 className="text-2xl font-black text-white tracking-tight">
                Panel de Administración SIAO
              </h1>
              <p className="text-xs text-[#D9E1EC] mt-1 font-medium max-w-2xl leading-relaxed">
                Resumen de accesos, configuraciones, automatizaciones e integraciones del sistema.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={fetchAdminData}
                className="px-3.5 py-2 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] rounded-xl border border-[#2D4F7D] transition-all flex items-center gap-2 shadow cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#F0DD00] ${isLoading ? 'animate-spin' : ''}`} />
                <span>Actualizar Datos</span>
              </button>
            </div>
          </div>

          {/* 1.2 Tarjetas Administrativas (8 Indicator Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Usuarios con acceso a SIAO */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Usuarios SIAO</span>
                  <div className="p-2 bg-indigo-50 text-[#1D395D] rounded-xl">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">{totalUsers}</div>
                <p className="text-xs text-slate-500 font-medium">Cuentas con acceso registrado</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Activos:</span><span className="text-emerald-600 font-bold">{activeUsers}</span></div>
                <div className="flex justify-between"><span>Inactivos:</span><span className="text-amber-600 font-bold">{inactiveUsers}</span></div>
                <div className="flex justify-between"><span>Bloqueados:</span><span className="text-red-600 font-bold">{blockedUsers}</span></div>
              </div>
            </div>

            {/* Card 2: Roles configurados */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Roles Configurados</span>
                  <div className="p-2 bg-slate-100 text-[#0E1B3A] rounded-xl">
                    <Shield className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">7</div>
                <p className="text-xs text-slate-500 font-medium">Perfiles de acceso del sistema</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Roles del sistema:</span><span className="text-slate-900 font-bold">7 roles</span></div>
                <div className="flex justify-between"><span>Usuarios multi-rol:</span><span className="text-indigo-600 font-bold">{multiRoleUsers} usuario</span></div>
              </div>
            </div>

            {/* Card 3: Gobernanza de Accesos */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Gobernanza de Accesos</span>
                  <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                    <Key className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">15 Módulos</div>
                <p className="text-xs text-slate-500 font-medium">Accesos centralizados por rol</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Asignación de accesos:</span><span className="text-slate-900 font-bold">Por Roles</span></div>
                <div className="flex justify-between"><span>Interfaces protegidas:</span><span className="text-emerald-600 font-bold">15 módulos</span></div>
              </div>
            </div>

            {/* Card 4: Programas disponibles */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Programas Externos</span>
                  <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-2xl font-black text-slate-900">6</span>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full border border-slate-200">
                    Solo lectura
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Consultados desde base externa</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Origen de datos:</span><span className="text-slate-900 font-bold">ERP MySQL (ReadOnly)</span></div>
                <div className="flex justify-between"><span>Edición local:</span><span className="text-slate-500">Deshabilitada</span></div>
              </div>
            </div>

            {/* Card 5: Reglas automáticas */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Reglas Automáticas</span>
                  <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">7</div>
                <p className="text-xs text-slate-500 font-medium">Flujos y triggers del sistema</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Activas:</span><span className="text-emerald-600 font-bold">5</span></div>
                <div className="flex justify-between"><span>Pausadas:</span><span className="text-slate-500 font-bold">1</span></div>
                <div className="flex justify-between"><span>Con errores:</span><span className="text-red-600 font-bold">1</span></div>
              </div>
            </div>

            {/* Card 6: Integraciones */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Integraciones API</span>
                  <div className="p-2 bg-purple-50 text-purple-700 rounded-xl">
                    <Cable className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">6</div>
                <p className="text-xs text-slate-500 font-medium">Servicios y conectores externos</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Operativas:</span><span className="text-emerald-600 font-bold">4</span></div>
                <div className="flex justify-between"><span>Con advertencia:</span><span className="text-amber-600 font-bold">1</span></div>
                <div className="flex justify-between"><span>No disponibles:</span><span className="text-red-600 font-bold">1</span></div>
              </div>
            </div>

            {/* Card 7: Base de conocimiento */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Base de Conocimiento</span>
                  <div className="p-2 bg-teal-50 text-teal-700 rounded-xl">
                    <BookOpen className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">15</div>
                <p className="text-xs text-slate-500 font-medium">Documentos y prompts para IA</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Publicados:</span><span className="text-emerald-600 font-bold">12</span></div>
                <div className="flex justify-between"><span>Pendientes revisión:</span><span className="text-amber-600 font-bold">2</span></div>
                <div className="flex justify-between"><span>Archivados:</span><span className="text-slate-400 font-bold">1</span></div>
              </div>
            </div>

            {/* Card 8: Configuraciones pendientes */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Configuraciones</span>
                  <div className="p-2 bg-orange-50 text-orange-700 rounded-xl">
                    <Settings className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-2xl font-black text-slate-900 mb-1">4</div>
                <p className="text-xs text-slate-500 font-medium">Tareas de ajuste pendientes</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600 space-y-1">
                <div className="flex justify-between"><span>Requisitos sin configurar:</span><span className="text-amber-600 font-bold">2</span></div>
                <div className="flex justify-between"><span>Plantillas pendientes:</span><span className="text-indigo-600 font-bold">1</span></div>
                <div className="flex justify-between"><span>Reglas incompletas:</span><span className="text-red-600 font-bold">1</span></div>
              </div>
            </div>

          </div>

          {/* 1.3 Alertas Administrativas (Alertas Operativas) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Alertas Operativas del Sistema</h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                Puntos de atención técnica y configuraciones pendientes
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              
              <div className="p-3.5 bg-red-50/80 border border-red-200 rounded-xl flex items-start gap-3 text-xs">
                <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-red-900 block mb-0.5">Integración no disponible (Pasarela SMS/WhatsApp)</span>
                  <p className="text-red-700 leading-relaxed">
                    La clave API de la pasarela de notificaciones expiró. Actualizar credenciales en la pestaña de Integraciones.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl flex items-start gap-3 text-xs">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900 block mb-0.5">Regla automática con error</span>
                  <p className="text-amber-800 leading-relaxed">
                    El disparador "Alerta de Riesgo Académico" reportó 1 fallo por falta de parámetro de nota promedio en ERP.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl flex items-start gap-3 text-xs">
                <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900 block mb-0.5">Usuario bloqueado por seguridad</span>
                  <p className="text-amber-800 leading-relaxed">
                    La cuenta "postulante@siao.test" superó los 5 intentos fallidos de contraseña. Desbloqueo manual disponible en Usuarios.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl flex items-start gap-3 text-xs">
                <GraduationCap className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-blue-900 block mb-0.5">Programa sin requisitos configurados</span>
                  <p className="text-blue-800 leading-relaxed">
                    El programa "Maestría en Derecho Corporativo" requiere vincular la lista de documentos obligatorios de inscripción.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-blue-50/80 border border-blue-200 rounded-xl flex items-start gap-3 text-xs">
                <BookOpen className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-blue-900 block mb-0.5">Documento institucional pendiente de revisión</span>
                  <p className="text-blue-800 leading-relaxed">
                    2 guías operativas en la Base de Conocimiento aguardan aprobación antes de estar visibles para el Asistente IA.
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-start gap-3 text-xs">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-indigo-900 block mb-0.5">Plantilla de notificación incompleta</span>
                  <p className="text-indigo-800 leading-relaxed">
                    La plantilla "Aviso de Mora Cuota 2" carece del campo obligatorio de fecha límite de pago.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* 1.4 Estado Resumido de Integraciones + Configuraciones Pendientes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Box: Integraciones */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Cable className="w-4 h-4 text-[#1D395D]" />
                  <h3 className="text-sm font-bold text-slate-900">Estado Resumido de Integraciones</h3>
                </div>
                <button
                  onClick={() => onNavigate?.('admin-integrations')}
                  className="text-xs font-bold text-[#1D395D] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Ver todas
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Base de Datos ERP (MySQL)</span>
                      <span className="text-[11px] text-slate-500">Consulta en solo lectura de programas y sedes</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 font-bold text-[10px] bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Operativa
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Motor de Inteligencia Artificial (Gemini API)</span>
                      <span className="text-[11px] text-slate-500">Procesamiento de contexto y asistente interactivo</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 font-bold text-[10px] bg-emerald-100 text-emerald-800 rounded-md shrink-0">
                    Operativa
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Google Workspace API (OAuth)</span>
                      <span className="text-[11px] text-slate-500">Integración con Calendar, Drive y Sheets</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 font-bold text-[10px] bg-amber-100 text-amber-800 rounded-md shrink-0">
                    Advertencia
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 block">Pasarela de SMS & WhatsApp</span>
                      <span className="text-[11px] text-slate-500">Envío masivo de avisos e interacciones</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 font-bold text-[10px] bg-red-100 text-red-800 rounded-md shrink-0">
                    No Disponible
                  </span>
                </div>
              </div>
            </div>

            {/* Right Box: Configuraciones Pendientes */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#1D395D]" />
                  <h3 className="text-sm font-bold text-slate-900">Configuraciones Pendientes</h3>
                </div>
                <button
                  onClick={() => onNavigate?.('admin-config')}
                  className="text-xs font-bold text-[#1D395D] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  Abrir Ajustes
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl space-y-1">
                  <span className="font-bold text-amber-900 block">Requisitos Malla Académica 2026</span>
                  <p className="text-amber-800 text-[11px] leading-relaxed">
                    2 programas académicos importados desde la base de datos externa no tienen asignada la matriz local de documentos de admisión.
                  </p>
                </div>

                <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded-xl space-y-1">
                  <span className="font-bold text-indigo-900 block">Plantillas de Notificaciones Oficiales</span>
                  <p className="text-indigo-800 text-[11px] leading-relaxed">
                    1 plantilla de correo electrónico para aviso de compromisos de pago se encuentra en estado borrador.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <span className="font-bold text-slate-900 block">Regla Automática de Inactividad</span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Regla de alerta preventiva pausada por falta de horario configurado para el envío automático de informes.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* 1.5 Acciones Rápidas */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1D395D]" />
              Acciones Rápidas de Administración
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              
              <button
                onClick={() => onNavigate?.('admin-users')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <Users className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Gestionar usuarios</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Cuentas y estados</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-roles')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <Shield className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Gestionar roles</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Perfiles de acceso</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-roles')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <Shield className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Configurar roles</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Interfaces y acciones</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-programs')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <GraduationCap className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Consultar programas</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Base de datos externa</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-rules')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <SlidersHorizontal className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Configurar reglas</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Triggers y alertas</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-integrations')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <Cable className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Revisar integraciones</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Conectores API</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-kb')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <BookOpen className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Base de conocimiento</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Prompts e IA</span>
                </div>
              </button>

              <button
                onClick={() => onNavigate?.('admin-config')}
                className="p-3.5 bg-slate-50 hover:bg-[#1D395D] hover:text-white border border-slate-200 rounded-xl text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <div className="p-2 bg-white group-hover:bg-white/10 rounded-lg w-fit transition-colors">
                  <Settings className="w-4 h-4 text-[#1D395D] group-hover:text-[#F0DD00]" />
                </div>
                <div>
                  <span className="font-bold text-xs block group-hover:text-white text-slate-900">Abrir configuración</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-slate-200 block">Ajustes generales</span>
                </div>
              </button>

            </div>
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. USUARIOS VIEW (admin-users)                                            */}
      {/* ========================================================================= */}
      {isUsersView && (
        <AdminUsersManagement onNavigate={onNavigate} />
      )}

      {/* ========================================================================= */}
      {/* 3. ROLES VIEW (admin-roles)                                               */}
      {/* ========================================================================= */}
      {isRolesView && (
        <AdminRolesManagement onNavigate={onNavigate} />
      )}

      {/* ========================================================================= */}
      {/* 4. AUDITORÍA VIEW (admin-audits)                                          */}
      {/* ========================================================================= */}
      {isAuditsView && (
        <AdminAuditsView activeSedeName="ESAM Santa Cruz" />
      )}

    </div>
  );
};
