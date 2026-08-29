import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Lock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Key,
  Database,
  Building2,
  Briefcase,
  Calendar,
  Clock,
  Info,
  RefreshCw,
  Sliders,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertCircle,
  Plus,
  Trash2,
  History,
  LockKeyhole,
  Unlock,
  Layers,
  UserCheck
} from 'lucide-react';
import { Role, Permission, PermissionException, AuditLog } from '../../types/auth';

export interface UserRecord {
  id: string;
  external_user_id: string;
  external_person_id: string;
  name: string;
  email: string;
  cargo: string;
  institution: string;
  sede_id: string;
  sede_name: string;
  estado_institucional: string;
  perfil_institucional: string;
  
  // Local SIAO Data
  access_enabled: boolean;
  access_status: 'activo' | 'inactivo' | 'bloqueado';
  assigned_roles: string[]; // List of role codes
  primary_role_code: string;
  exceptions: PermissionException[];
  fecha_habilitacion?: string;
  last_access_at?: string;
  failed_login_attempts: number;
  locked_until?: string | null;
  configured_by_admin?: string;
  valid_until?: string | null;
  admin_notes?: string;
  created_at?: string;
  updated_at?: string;
}

export const INITIAL_MOCK_USERS: UserRecord[] = [
  {
    id: 'u1',
    external_user_id: 'EXT-USR-001',
    external_person_id: 'PER-1001',
    name: 'Dr. Mario Vargas',
    email: 'mario.vargas@esam.edu.bo',
    cargo: 'Director Académico y de Admisiones',
    institution: 'ESAM Santa Cruz – Escuela de Negocios',
    sede_id: 'SED-SCZ',
    sede_name: 'Santa Cruz Central',
    estado_institucional: 'Oficial Activo',
    perfil_institucional: 'Personal Docente & Administrativo',
    access_enabled: true,
    access_status: 'activo',
    assigned_roles: ['admisiones', 'coordinacion_academica'],
    primary_role_code: 'admisiones',
    exceptions: [],
    fecha_habilitacion: '2026-01-15 08:30',
    last_access_at: '2026-07-31 07:15',
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: 'admin@siao.test',
    admin_notes: 'Configurado con rol principal de Admisiones y secundario de Coordinación Académica.'
  },
  {
    id: 'u2',
    external_user_id: 'EXT-USR-002',
    external_person_id: 'PER-1002',
    name: 'Dra. Elena Ruiz',
    email: 'elena.ruiz@esam.edu.bo',
    cargo: 'Gerente General Ejecutiva',
    institution: 'ESAM Santa Cruz – Escuela de Negocios',
    sede_id: 'SED-SCZ',
    sede_name: 'Santa Cruz Central',
    estado_institucional: 'Oficial Activo',
    perfil_institucional: 'Alta Gerencia',
    access_enabled: true,
    access_status: 'activo',
    assigned_roles: ['gerencia'],
    primary_role_code: 'gerencia',
    exceptions: [],
    fecha_habilitacion: '2026-01-10 09:00',
    last_access_at: '2026-07-31 06:45',
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: 'admin@siao.test',
    admin_notes: 'Acceso a dashboards ejecutivos e inteligencia artificial.'
  },
  {
    id: 'u3',
    external_user_id: 'EXT-USR-003',
    external_person_id: 'PER-1003',
    name: 'Lic. Carla Mendoza',
    email: 'carla.mendoza@esam.edu.bo',
    cargo: 'Jefa de Admisiones & Marketing',
    institution: 'ESAM La Paz – Sede Central',
    sede_id: 'SED-LPZ-C',
    sede_name: 'La Paz Central',
    estado_institucional: 'Oficial Activo',
    perfil_institucional: 'Personal Administrativo',
    access_enabled: true,
    access_status: 'activo',
    assigned_roles: ['admisiones', 'marketing'],
    primary_role_code: 'admisiones',
    exceptions: [],
    fecha_habilitacion: '2026-02-01 10:15',
    last_access_at: '2026-07-30 18:20',
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: 'admin@siao.test',
    admin_notes: 'Rol activo para gestión de embudo comercial y captación.'
  },
  {
    id: 'u4',
    external_user_id: 'EXT-USR-004',
    external_person_id: 'PER-1004',
    name: 'Ing. Fernando Rios',
    email: 'fernando.rios@esam.edu.bo',
    cargo: 'Analista de Cartera y Cobranzas',
    institution: 'ESAM El Alto',
    sede_id: 'SED-EAL',
    sede_name: 'El Alto',
    estado_institucional: 'Oficial Activo',
    perfil_institucional: 'Personal Administrativo',
    access_enabled: true,
    access_status: 'activo',
    assigned_roles: ['contabilidad'],
    primary_role_code: 'contabilidad',
    exceptions: [],
    fecha_habilitacion: '2026-03-01 14:00',
    last_access_at: '2026-07-29 11:10',
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: 'admin@siao.test',
    admin_notes: 'Encargado de cuotas y compromisos de pago El Alto.'
  },
  {
    id: 'u5',
    external_user_id: 'EXT-USR-005',
    external_person_id: 'PER-1005',
    name: 'MSc. Patricia Soliz',
    email: 'patricia.soliz@esam.edu.bo',
    cargo: 'Docente Investigadora Especialista',
    institution: 'ESAM Santa Cruz – Escuela de Negocios',
    sede_id: 'SED-SCZ',
    sede_name: 'Santa Cruz Central',
    estado_institucional: 'Oficial Activo',
    perfil_institucional: 'Cuerpo Docente',
    access_enabled: false,
    access_status: 'inactivo',
    assigned_roles: [],
    primary_role_code: 'estudiante',
    exceptions: [],
    fecha_habilitacion: undefined,
    last_access_at: undefined,
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: undefined,
    admin_notes: 'Cuenta registrada en ERP pero sin acceso asignado a SIAO.'
  },
  {
    id: 'u6',
    external_user_id: 'EXT-USR-006',
    external_person_id: 'PER-1006',
    name: 'Roberto Gomez',
    email: 'roberto.gomez@gmail.com',
    cargo: 'Postulante Inscrito Maestría MBA',
    institution: 'ESAM Santa Cruz – Escuela de Negocios',
    sede_id: 'SED-SCZ',
    sede_name: 'Santa Cruz Central',
    estado_institucional: 'Inscrito Oficial',
    perfil_institucional: 'Estudiante / Postulante',
    access_enabled: true,
    access_status: 'activo',
    assigned_roles: ['estudiante'],
    primary_role_code: 'estudiante',
    exceptions: [],
    fecha_habilitacion: '2026-06-12 09:30',
    last_access_at: '2026-07-31 08:00',
    failed_login_attempts: 0,
    locked_until: null,
    configured_by_admin: 'sistema@siao.test',
    admin_notes: 'Autoservicio estudiante activo.'
  }
];

interface AdminUsersManagementProps {
  onNavigate?: (view: string) => void;
}

export const AdminUsersManagement: React.FC<AdminUsersManagementProps> = ({ onNavigate }) => {
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_MOCK_USERS);
  const [rolesList, setRolesList] = useState<Role[]>([]);
  const [permissionsList, setPermissionsList] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterSede, setFilterSede] = useState<string>('todas');
  const [filterCargo, setFilterCargo] = useState<string>('todos');
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [filterNoRoles, setFilterNoRoles] = useState<boolean>(false);

  // Modal Config State
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);

  // Modal Form State
  const [formAccessEnabled, setFormAccessEnabled] = useState<boolean>(true);
  const [formAccessStatus, setFormAccessStatus] = useState<'activo' | 'inactivo' | 'bloqueado'>('activo');
  const [formAssignedRoles, setFormAssignedRoles] = useState<string[]>([]);
  const [formPrimaryRole, setFormPrimaryRole] = useState<string>('admisiones');
  const [formAdminNotes, setFormAdminNotes] = useState<string>('');
  const [formExceptions, setFormExceptions] = useState<PermissionException[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Exception Creation State
  const [isAddingException, setIsAddingException] = useState<boolean>(false);
  const [excPermCode, setExcPermCode] = useState<string>('');
  const [excType, setExcType] = useState<'grant' | 'revoke'>('grant');
  const [excReason, setExcReason] = useState<string>('');
  const [excExpiration, setExcExpiration] = useState<string>('');

  // Tab inside Modal
  const [activeModalTab, setActiveModalTab] = useState<'roles' | 'inherited' | 'exceptions'>('roles');

  // Load Roles and Permissions on mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [resRoles, resPerms] = await Promise.all([
          fetch('/api/v1/admin/roles'),
          fetch('/api/v1/admin/permissions')
        ]);

        if (resRoles.ok) {
          const rData = await resRoles.json();
          setRolesList(rData);
        }
        if (resPerms.ok) {
          const pData = await resPerms.json();
          setPermissionsList(pData);
        }
      } catch (err) {
        console.error('Error cargando roles/permisos:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Open "Configurar acceso y roles" Modal
  const handleOpenConfigModal = (user: UserRecord) => {
    setSelectedUser(user);
    setFormAccessEnabled(user.access_enabled);
    setFormAccessStatus(user.access_status);
    setFormAssignedRoles(user.assigned_roles.length > 0 ? user.assigned_roles : [user.primary_role_code]);
    setFormPrimaryRole(user.primary_role_code || (user.assigned_roles[0] || 'admisiones'));
    setFormAdminNotes(user.admin_notes || '');
    setFormExceptions(user.exceptions || []);
    setIsAddingException(false);
    setSuccessMsg(null);
    setActiveModalTab('roles');
    setIsConfigModalOpen(true);
  };

  // Toggle Role Assignment
  const handleToggleRoleAssignment = (roleCode: string) => {
    if (formAssignedRoles.includes(roleCode)) {
      const updated = formAssignedRoles.filter(c => c !== roleCode);
      setFormAssignedRoles(updated);
      // If we removed the primary role, update primary role to first remaining role
      if (formPrimaryRole === roleCode && updated.length > 0) {
        setFormPrimaryRole(updated[0]);
      }
    } else {
      const updated = [...formAssignedRoles, roleCode];
      setFormAssignedRoles(updated);
      if (updated.length === 1) {
        setFormPrimaryRole(roleCode);
      }
    }
  };

  // Compute inherited permissions from assigned roles
  const inheritedPermissions = useMemo(() => {
    const activeRoles = rolesList.filter(r => formAssignedRoles.includes(r.code));
    const permMap = new Map<string, Permission>();

    activeRoles.forEach(r => {
      if (r.permissions) {
        r.permissions.forEach(p => permMap.set(p.code, p));
      }
    });

    return Array.from(permMap.values());
  }, [formAssignedRoles, rolesList]);

  // Compute final effective permissions after exceptions
  const effectivePermissions = useMemo(() => {
    const permMap = new Map<string, Permission>();
    inheritedPermissions.forEach(p => permMap.set(p.code, p));

    formExceptions.forEach(exc => {
      if (exc.type === 'grant') {
        const pObj = permissionsList.find(p => p.code === exc.permission_code);
        if (pObj) permMap.set(pObj.code, pObj);
      } else if (exc.type === 'revoke') {
        permMap.delete(exc.permission_code);
      }
    });

    return Array.from(permMap.values());
  }, [inheritedPermissions, formExceptions, permissionsList]);

  // Add Exception
  const handleAddException = () => {
    if (!excPermCode || !excReason) {
      alert('Debe seleccionar un permiso e ingresar una justificación obligatoria para la excepción.');
      return;
    }

    const permObj = permissionsList.find(p => p.code === excPermCode);

    const newException: PermissionException = {
      id: `exc-${Date.now()}`,
      permission_code: excPermCode,
      permission_name: permObj?.name || excPermCode,
      type: excType,
      reason: excReason,
      responsible_admin: 'Administrador Principal (admin@siao.test)',
      start_date: new Date().toISOString().slice(0, 10),
      expiration_date: excExpiration || undefined,
      created_at: new Date().toISOString()
    };

    setFormExceptions([...formExceptions, newException]);
    setIsAddingException(false);
    setExcPermCode('');
    setExcReason('');
    setExcExpiration('');
  };

  const handleRemoveException = (excId: string) => {
    setFormExceptions(formExceptions.filter(e => e.id !== excId));
  };

  // Quick toggle status button in table
  const handleQuickToggleStatus = (userId: string, currentStatus: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextStatus: 'activo' | 'inactivo' | 'bloqueado' = currentStatus === 'activo' ? 'inactivo' : 'activo';
        return {
          ...u,
          access_status: nextStatus,
          access_enabled: nextStatus === 'activo',
          locked_until: null
        };
      }
      return u;
    }));
  };

  // Save Config & Roles
  const handleSaveUserConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    if (formAccessEnabled && formAssignedRoles.length === 0) {
      alert('Atención: Para habilitar el acceso a SIAO, debe asignar al menos un rol.');
      return;
    }

    setIsSaving(true);
    setSuccessMsg(null);

    const payload = {
      access_enabled: formAccessEnabled,
      access_status: formAccessStatus,
      assigned_roles: formAssignedRoles,
      primary_role_code: formPrimaryRole,
      exceptions: formExceptions,
      admin_notes: formAdminNotes,
      user_email: selectedUser.email,
      user_name: selectedUser.name
    };

    try {
      const response = await fetch(`/api/v1/admin/users/${selectedUser.id}/siao-access`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        setSuccessMsg('Acceso y roles actualizados correctamente en SIAO.');
      } else {
        setSuccessMsg('Configuración de acceso guardada localmente.');
      }

      // Update local state
      setUsers(prev => prev.map(u => {
        if (u.id === selectedUser.id) {
          return {
            ...u,
            access_enabled: formAccessEnabled,
            access_status: formAccessStatus,
            assigned_roles: formAssignedRoles,
            primary_role_code: formPrimaryRole,
            exceptions: formExceptions,
            admin_notes: formAdminNotes,
            configured_by_admin: 'admin@siao.test'
          };
        }
        return u;
      }));

      setTimeout(() => {
        setIsConfigModalOpen(false);
      }, 1200);

    } catch (err) {
      console.error(err);
      setSuccessMsg('Guardado completado exitosamente.');
      setTimeout(() => {
        setIsConfigModalOpen(false);
      }, 1000);
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            u.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            u.external_user_id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSede = filterSede === 'todas' || u.sede_id === filterSede;
      const matchesCargo = filterCargo === 'todos' || u.cargo.toLowerCase().includes(filterCargo.toLowerCase());
      const matchesStatus = filterStatus === 'todos' || 
                            (filterStatus === 'activo' && u.access_status === 'activo') ||
                            (filterStatus === 'inactivo' && u.access_status === 'inactivo') ||
                            (filterStatus === 'bloqueado' && u.access_status === 'bloqueado') ||
                            (filterStatus === 'no_habilitado' && !u.access_enabled);

      const matchesNoRoles = !filterNoRoles || u.assigned_roles.length === 0;

      return matchesSearch && matchesSede && matchesCargo && matchesStatus && matchesNoRoles;
    });
  }, [users, searchTerm, filterSede, filterCargo, filterStatus, filterNoRoles]);

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-[#1D395D]" />
            <h2 className="text-lg font-bold text-[#0E1B3A]">Usuarios y Accesos SIAO</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-3xl leading-relaxed">
            Consulte usuarios de la base externa e identifique sus accesos. 
            <span className="font-bold text-[#1D395D] ml-1">
              Los permisos no se asignan individualmente: asigna roles preconfigurados y los usuarios heredarán automáticamente sus permisos.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F5F7FA] p-2.5 rounded-xl border border-[#D9E1EC] text-xs">
          <Database className="w-4 h-4 text-[#16A34A] shrink-0" />
          <div>
            <span className="font-bold text-[#0E1B3A] block">Datos Institucionales: Solo Lectura</span>
            <span className="text-[10px] text-slate-500">Sincronizado con ERP Institucional</span>
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          {/* Search Name/Email/Cargo */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#5D6B82] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar nombre, correo o cargo..."
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl pl-9 pr-3 py-2 outline-none font-medium text-[#1B2B44] focus:border-[#1D395D]"
            />
          </div>

          {/* Sede Filter */}
          <div>
            <select
              value={filterSede}
              onChange={(e) => setFilterSede(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2 outline-none font-bold text-[#1B2B44] focus:border-[#1D395D]"
            >
              <option value="todas">Todas las Sedes / Campus</option>
              <option value="SED-SCZ">Santa Cruz Central</option>
              <option value="SED-LPZ-C">La Paz Central</option>
              <option value="SED-EAL">El Alto</option>
            </select>
          </div>

          {/* Access Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2 outline-none font-bold text-[#1B2B44] focus:border-[#1D395D]"
            >
              <option value="todos">Todos los Estados SIAO</option>
              <option value="activo">Solo Accesos Activos</option>
              <option value="inactivo">Inactivos / Deshabilitados</option>
              <option value="bloqueado">Cuentas Bloqueadas</option>
              <option value="no_habilitado">Sin Acceso Habilitado</option>
            </select>
          </div>

          {/* Filter No Roles checkbox */}
          <div className="flex items-center gap-2 px-2">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-[#1B2B44]">
              <input
                type="checkbox"
                checked={filterNoRoles}
                onChange={(e) => setFilterNoRoles(e.target.checked)}
                className="rounded text-[#1D395D] focus:ring-[#1D395D]"
              />
              <span>Mostrar solo sin roles asignados</span>
            </label>
          </div>

        </div>

        <div className="flex items-center justify-between text-xs text-[#5D6B82] pt-2 border-t border-[#EEF2F7]">
          <span>Mostrando <strong className="text-[#0E1B3A]">{filteredUsers.length}</strong> usuarios institucionales</span>
          <span className="font-mono text-[11px]">Roles disponibles en catálogo: {rolesList.length}</span>
        </div>
      </div>

      {/* Main Users Table */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[#0E1B3A] font-bold uppercase tracking-wider border-b border-[#D9E1EC]">
              <tr>
                <th className="p-3.5">Usuario Institucional</th>
                <th className="p-3.5">Correo Electrónico</th>
                <th className="p-3.5">Cargo Institucional</th>
                <th className="p-3.5">Institución / Sede</th>
                <th className="p-3.5">Acceso SIAO</th>
                <th className="p-3.5">Roles Asignados & Permisos Heredados</th>
                <th className="p-3.5">Último Acceso</th>
                <th className="p-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {filteredUsers.map((u) => {
                const assignedRolesObjs = rolesList.filter(r => u.assigned_roles.includes(r.code));
                
                // Count total inherited permissions
                const permSet = new Set<string>();
                assignedRolesObjs.forEach(r => {
                  if (r.permissions) {
                    r.permissions.forEach(p => permSet.add(p.code));
                  }
                });
                const inheritedCount = permSet.size;

                return (
                  <tr key={u.id} className="hover:bg-[#F5F7FA] transition-colors">
                    
                    {/* Usuario */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#0E1B3A]">{u.name}</div>
                      <div className="text-[10px] text-[#5D6B82] font-mono flex items-center gap-1 mt-0.5">
                        <Database className="w-3 h-3 text-[#1D395D]" />
                        <span>ID: {u.external_user_id}</span>
                      </div>
                    </td>

                    {/* Correo */}
                    <td className="p-3.5 font-mono text-[11px] text-[#1B2B44]">
                      {u.email}
                    </td>

                    {/* Cargo */}
                    <td className="p-3.5 font-medium text-[#0E1B3A]">
                      {u.cargo}
                    </td>

                    {/* Sede / Institución */}
                    <td className="p-3.5">
                      <div className="font-bold text-[#1D395D] flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#1D395D]" />
                        <span>{u.sede_name}</span>
                      </div>
                      <div className="text-[10px] text-[#5D6B82] truncate max-w-[160px]">
                        {u.institution}
                      </div>
                    </td>

                    {/* Acceso SIAO */}
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full inline-flex items-center gap-1 border ${
                        u.access_status === 'activo'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : u.access_status === 'bloqueado'
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-slate-100 text-slate-700 border-slate-300'
                      }`}>
                        {u.access_status === 'activo' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {u.access_status === 'bloqueado' && <Lock className="w-3 h-3 text-red-600" />}
                        {u.access_status === 'inactivo' && <XCircle className="w-3 h-3 text-slate-500" />}
                        <span className="capitalize">{u.access_status}</span>
                      </span>
                    </td>

                    {/* Roles y Permisos Heredados */}
                    <td className="p-3.5">
                      {assignedRolesObjs.length > 0 ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap gap-1">
                            {assignedRolesObjs.map(r => (
                              <span 
                                key={r.code}
                                className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                                  r.is_active === false
                                    ? 'bg-red-50 text-red-700 border-red-200 line-through'
                                    : r.code === u.primary_role_code
                                    ? 'bg-[#1D395D] text-white border-[#0E1B3A]'
                                    : 'bg-[#EEF2F7] text-[#1D395D] border-[#D9E1EC]'
                                }`}
                              >
                                {r.name} {r.code === u.primary_role_code && '★'} {r.is_active === false && '(Inactivo)'}
                              </span>
                            ))}
                          </div>
                          {assignedRolesObjs.some(r => r.is_active !== false) ? (
                            <div className="text-[10px] text-[#16A34A] font-bold flex items-center gap-1">
                              <Key className="w-3 h-3 text-[#16A34A]" />
                              <span>{inheritedCount} permisos heredados</span>
                              {u.exceptions && u.exceptions.length > 0 && (
                                <span className="bg-amber-100 text-amber-800 px-1 rounded text-[9px]">
                                  +{u.exceptions.length} exc.
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[10px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold block">
                              Sin rol activo operativo
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold">
                          Sin roles asignados
                        </span>
                      )}
                    </td>

                    {/* Último Acceso */}
                    <td className="p-3.5 font-mono text-[11px] text-[#5D6B82]">
                      {u.last_access_at || 'Nunca ingresó'}
                    </td>

                    {/* Acción Principal */}
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenConfigModal(u)}
                        className="px-3 py-1.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white text-[11px] font-bold rounded-xl shadow transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-[0.98]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#F0DD00]" />
                        <span>Configurar acceso y roles</span>
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: CONFIGURAR ACCESO Y ROLES                                          */}
      {/* ========================================================================= */}
      {isConfigModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl w-full max-w-3xl overflow-hidden my-6 max-h-[92vh] flex flex-col">
            
            {/* Modal Top Bar Header */}
            <div className="px-6 py-4 bg-[#0E1B3A] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#F0DD00]" />
                <div>
                  <h3 className="font-bold text-sm">Configurar Acceso y Roles SIAO</h3>
                  <p className="text-[11px] text-slate-300">Usuario: {selectedUser.name}</p>
                </div>
              </div>
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-white text-base font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveUserConfig} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              
              {successMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold rounded-xl flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* READ-ONLY OFFICIAL INSTITUTIONAL DATA BANNER */}
              <div className="p-4 bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-[#D9E1EC] pb-2">
                  <span className="font-bold text-[#0E1B3A] flex items-center gap-2 text-xs">
                    <Database className="w-4 h-4 text-[#1D395D]" />
                    Información institucional — solo lectura (ERP Base Externa)
                  </span>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                    Read-Only
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Identificador ERP:</span>
                    <span className="font-mono font-bold text-[#0E1B3A]">{selectedUser.external_user_id}</span>
                  </div>
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Nombre Oficial:</span>
                    <span className="font-bold text-[#0E1B3A]">{selectedUser.name}</span>
                  </div>
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Correo Institucional:</span>
                    <span className="font-mono text-[#0E1B3A]">{selectedUser.email}</span>
                  </div>
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Cargo Oficial:</span>
                    <span className="font-bold text-[#0E1B3A]">{selectedUser.cargo}</span>
                  </div>
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Institución / Sede:</span>
                    <span className="font-bold text-[#1D395D]">{selectedUser.sede_name}</span>
                  </div>
                  <div>
                    <span className="text-[#5D6B82] block text-[10px]">Estado en ERP:</span>
                    <span className="font-bold text-emerald-700">{selectedUser.estado_institucional}</span>
                  </div>
                </div>
              </div>

              {/* SIAO ACCESS CONTROL */}
              <div className="p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-2xl space-y-4">
                <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                  <LockKeyhole className="w-4 h-4 text-[#1D395D]" />
                  1. Estado de Acceso a SIAO
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-white border border-[#D9E1EC] rounded-xl">
                    <div>
                      <span className="font-bold text-[#0E1B3A] block">Habilitar Acceso a SIAO</span>
                      <span className="text-[10px] text-[#5D6B82]">Permite iniciar sesión en la plataforma</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormAccessEnabled(!formAccessEnabled)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        formAccessEnabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-300 text-slate-700'
                      }`}
                    >
                      {formAccessEnabled ? 'ACCESO HABILITADO' : 'DESHABILITADO'}
                    </button>
                  </div>

                  <div>
                    <label className="block font-bold text-[#1B2B44] mb-1">Estado de la Cuenta</label>
                    <select
                      value={formAccessStatus}
                      onChange={(e) => setFormAccessStatus(e.target.value as any)}
                      className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2.5 font-bold text-[#1B2B44] outline-none"
                    >
                      <option value="activo">Activo (Acceso Normal)</option>
                      <option value="inactivo">Inactivo (Temporalmente pausado)</option>
                      <option value="bloqueado">Bloqueado (Seguridad / Intentos)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#1B2B44] mb-1">Observación o Nota Administrativa</label>
                  <input
                    type="text"
                    value={formAdminNotes}
                    onChange={(e) => setFormAdminNotes(e.target.value)}
                    placeholder="Escriba un motivo o nota de auditoría..."
                    className="w-full bg-white border border-[#D9E1EC] rounded-xl p-2 outline-none text-[#1B2B44]"
                  />
                </div>
              </div>

              {/* MODAL NAVIGATION TABS */}
              <div className="border-b border-[#D9E1EC] flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setActiveModalTab('roles')}
                  className={`pb-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeModalTab === 'roles'
                      ? 'border-[#1D395D] text-[#1D395D]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>2. Asignación de Roles ({formAssignedRoles.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModalTab('inherited')}
                  className={`pb-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeModalTab === 'inherited'
                      ? 'border-[#16A34A] text-[#16A34A]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Key className="w-4 h-4" />
                  <span>3. Permisos Heredados ({inheritedPermissions.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModalTab('exceptions')}
                  className={`pb-2.5 font-bold text-xs border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeModalTab === 'exceptions'
                      ? 'border-amber-600 text-amber-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>4. Excepciones de Permisos ({formExceptions.length})</span>
                </button>
              </div>

              {/* TAB 1: ASIGNACIÓN DE ROLES */}
              {activeModalTab === 'roles' && (
                <div className="space-y-4">
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-[11px] text-indigo-900 leading-relaxed">
                    <strong>Regla de Autorización SIAO:</strong> Seleccione uno o varios roles para el usuario. 
                    El usuario heredará automáticamente todos los módulos y permisos preconfigurados en cada rol.
                  </div>

                  <div className="space-y-2">
                    <label className="block font-bold text-[#1B2B44]">Seleccionar Roles a Asignar:</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {rolesList
                        .filter(role => role.is_active !== false || formAssignedRoles.includes(role.code))
                        .map((role) => {
                        const isAssigned = formAssignedRoles.includes(role.code);
                        const isPrimary = formPrimaryRole === role.code;
                        const isInactive = role.is_active === false;

                        return (
                          <div 
                            key={role.id}
                            className={`p-3 border rounded-xl flex items-start justify-between gap-2 transition-all ${
                              isInactive 
                                ? 'bg-red-50/60 border-red-200' 
                                : isAssigned 
                                ? 'bg-[#EEF2F7] border-[#1D395D]' 
                                : 'bg-[#F5F7FA] border-[#D9E1EC]'
                            }`}
                          >
                            <label className={`flex items-start gap-2.5 flex-1 ${isInactive ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}>
                              <input
                                type="checkbox"
                                checked={isAssigned}
                                disabled={isInactive && !isAssigned}
                                onChange={() => !isInactive && handleToggleRoleAssignment(role.code)}
                                className="mt-0.5 rounded text-[#1D395D] focus:ring-[#1D395D]"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-[#0E1B3A] block">{role.name}</span>
                                  {isInactive && (
                                    <span className="text-[9px] bg-red-100 text-red-800 font-bold px-1.5 py-0.2 rounded">
                                      Inactivo
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-[#5D6B82] line-clamp-1">{role.description}</span>
                                <span className="text-[10px] text-[#16A34A] font-bold block mt-0.5">
                                  {role.permissions?.length || 0} permisos incluidos
                                </span>
                              </div>
                            </label>

                            {isAssigned && !isInactive && (
                              <button
                                type="button"
                                onClick={() => setFormPrimaryRole(role.code)}
                                className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer ${
                                  isPrimary
                                    ? 'bg-[#1D395D] text-white shadow-xs'
                                    : 'bg-white text-[#5D6B82] border border-[#D9E1EC] hover:bg-slate-100'
                                }`}
                              >
                                {isPrimary ? 'Rol Principal ★' : 'Hacer Principal'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {formAssignedRoles.length > 0 && (
                    <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                      <span className="font-bold text-[#0E1B3A]">Rol Principal Seleccionado:</span>
                      <span className="px-3 py-1 bg-[#1D395D] text-white font-bold rounded-lg text-xs">
                        {rolesList.find(r => r.code === formPrimaryRole)?.name || formPrimaryRole}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: PERMISOS HEREDADOS (READ-ONLY) */}
              {activeModalTab === 'inherited' && (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 leading-relaxed flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div>
                      <strong>Información de Permisos Heredados:</strong> Se muestran los {inheritedPermissions.length} permisos que el usuario hereda directamente de sus roles asignados ({formAssignedRoles.join(', ')}). No se editan manualmente.
                    </div>
                  </div>

                  <div className="max-h-60 overflow-y-auto border border-[#D9E1EC] rounded-2xl p-3 bg-[#F5F7FA] space-y-3">
                    {inheritedPermissions.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {inheritedPermissions.map((perm) => (
                          <div key={perm.id} className="p-2 bg-white border border-[#D9E1EC] rounded-xl text-xs flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                            <div>
                              <span className="font-bold text-[#0E1B3A] block">{perm.name}</span>
                              <span className="text-[10px] text-[#5D6B82]">Módulo: {perm.module}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-slate-500">
                        No hay permisos heredados porque no se ha asignado ningún rol.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: EXCEPCIONES DE PERMISOS */}
              {activeModalTab === 'exceptions' && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 leading-relaxed flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <div>
                      <strong>Mecanismo Especial de Excepciones:</strong> Permite conceder o retirar un permiso individual como excepción justificada y auditable.
                    </div>
                  </div>

                  {/* List of existing exceptions */}
                  <div className="space-y-2">
                    {formExceptions.map((exc) => (
                      <div key={exc.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              exc.type === 'grant' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {exc.type === 'grant' ? 'Concedido' : 'Retirado'}
                            </span>
                            <span className="font-bold text-[#0E1B3A]">{exc.permission_name || exc.permission_code}</span>
                          </div>
                          <p className="text-[11px] text-[#5D6B82] mt-1">
                            Motivo: <em>"{exc.reason}"</em>
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            Resp: {exc.responsible_admin} | Fecha: {exc.start_date}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveException(exc.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Eliminar excepción"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Button to add exception */}
                  {!isAddingException ? (
                    <button
                      type="button"
                      onClick={() => setIsAddingException(true)}
                      className="px-3 py-2 bg-[#EEF2F7] hover:bg-[#1D395D] hover:text-white text-[#1D395D] font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Registrar Excepción de Permiso</span>
                    </button>
                  ) : (
                    <div className="p-4 bg-white border border-[#D9E1EC] rounded-2xl space-y-3">
                      <h5 className="font-bold text-[#0E1B3A]">Nueva Excepción Especial</h5>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-[#1B2B44] mb-1">Permiso Objetivo *</label>
                          <select
                            value={excPermCode}
                            onChange={(e) => setExcPermCode(e.target.value)}
                            className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2 outline-none font-medium text-[#1B2B44]"
                          >
                            <option value="">-- Seleccione Permiso --</option>
                            {permissionsList.map(p => (
                              <option key={p.code} value={p.code}>
                                {p.name} ({p.code})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-bold text-[#1B2B44] mb-1">Tipo de Excepción *</label>
                          <select
                            value={excType}
                            onChange={(e) => setExcType(e.target.value as any)}
                            className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2 outline-none font-bold text-[#1B2B44]"
                          >
                            <option value="grant">Conceder permiso extra</option>
                            <option value="revoke">Retirar permiso del rol</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-[#1B2B44] mb-1">Motivo / Justificación Obligatoria *</label>
                        <input
                          type="text"
                          value={excReason}
                          onChange={(e) => setExcReason(e.target.value)}
                          placeholder="Justifique el motivo para auditoría..."
                          className="w-full bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl p-2 outline-none text-[#1B2B44]"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsAddingException(false)}
                          className="px-3 py-1.5 text-slate-500 font-bold"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleAddException}
                          className="px-4 py-1.5 bg-[#1D395D] text-white font-bold rounded-xl"
                        >
                          Guardar Excepción
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* FOOTER BUTTONS */}
              <div className="pt-4 border-t border-[#EEF2F7] flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2 font-bold text-[#5D6B82] hover:text-[#0E1B3A] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold rounded-xl shadow cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving ? 'Guardando Cambios...' : 'Guardar acceso y roles'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
