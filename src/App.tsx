import React, { useState, useEffect } from 'react';
import { LoginScreen } from './components/auth/LoginScreen';
import { ForgotPasswordModal } from './components/auth/ForgotPasswordModal';
import { RoleSelectorModal } from './components/auth/RoleSelectorModal';
import { SiaoSidebar } from './components/common/SiaoSidebar';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { GeneralExecutiveDashboard } from './components/dashboards/GeneralExecutiveDashboard';
import { ManagementIndicatorsDashboard } from './components/dashboards/ManagementIndicatorsDashboard';
import { AdmissionsDashboard } from './components/dashboards/AdmissionsDashboard';
import { AdmissionsOperationalDashboard } from './components/dashboards/AdmissionsOperationalDashboard';
import { AcademicDashboard } from './components/dashboards/AcademicDashboard';
import { FinancialDashboard } from './components/dashboards/FinancialDashboard';
import { DocumentalDashboard } from './components/dashboards/DocumentalDashboard';
import { TasksProductivityDashboard } from './components/dashboards/TasksProductivityDashboard';
import { DropoutRiskDashboard } from './components/dashboards/DropoutRiskDashboard';
import { BottlenecksDashboard } from './components/dashboards/BottlenecksDashboard';
import { StrategicAlertsDashboard } from './components/dashboards/StrategicAlertsDashboard';
import { MarketingDashboard } from './components/dashboards/MarketingDashboard';
import { StudentPortalDashboard } from './components/dashboards/StudentPortalDashboard';
import { ApplicantPortalDashboard } from './components/dashboards/ApplicantPortalDashboard';
import { SubModuleView } from './components/common/SubModuleView';
import { StudentsIndex } from './components/students/StudentsIndex';
import { StudentFileShow } from './components/students/StudentFileShow';
import { ReportGenerator } from './components/reports/ReportGenerator';
import { IndicatorDetailModal } from './components/common/IndicatorDetailModal';
import { Student360Drawer } from './components/common/Student360Drawer';
import { PeriodComparatorModal } from './components/common/PeriodComparatorModal';
import { AIAssistantPanel } from './components/assistant/AIAssistantPanel';
import { GerenciaAssistantButton } from './components/assistant/GerenciaAssistantButton';
import { AdminAssistantButton } from './components/assistant/AdminAssistantButton';
import { AdminAssistantPanel } from './components/assistant/AdminAssistantPanel';
import { AdminConfigView } from './components/admin/AdminConfigView';
import { AdminRulesView } from './components/admin/AdminRulesView';
import { AdminKnowledgeBaseView } from './components/admin/AdminKnowledgeBaseView';
import { AdminIntegrationsView } from './components/admin/AdminIntegrationsView';
import { AdminAuditsView } from './components/admin/AdminAuditsView';
import { resolveAdminContext, resolveSedeName } from './services/assistant/assistantContextService';
import { InstitucionSelectionModal } from './components/auth/InstitucionSelectionModal';
import { RoleCode, User, Permission } from './types/auth';
import { 
  GlobalFilters, 
  KPICardData, 
  StudentRecord, 
  AdmissionFunnelStage, 
  ChannelConversion, 
  ProgramConversion, 
  RiskFactor, 
  ProcessBottleneck, 
  StrategicAlert 
} from './types/management';
import { Sparkles, ShieldCheck, LogOut, SlidersHorizontal, RefreshCw, Building2, ChevronRight } from 'lucide-react';

export default function App() {
  // Authentication State
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('siao_token'));
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeRole, setActiveRole] = useState<RoleCode | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Modals & Drawers
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState<boolean>(false);
  const [isRoleSelectorOpen, setIsRoleSelectorOpen] = useState<boolean>(false);
  const [isInstitucionModalOpen, setIsInstitucionModalOpen] = useState<boolean>(false);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState<boolean>(false);
  const [isAdminAIPanelOpen, setIsAdminAIPanelOpen] = useState<boolean>(false);
  const [isPeriodComparatorOpen, setIsPeriodComparatorOpen] = useState<boolean>(false);

  // Navigation View State with URL hash / sessionStorage restoration
  const [currentView, setCurrentView] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) return hash;
    const savedView = sessionStorage.getItem('siao_current_view');
    return savedView || 'general';
  });

  // Keep URL hash and sessionStorage synced with currentView
  useEffect(() => {
    if (currentView) {
      window.location.hash = currentView;
      sessionStorage.setItem('siao_current_view', currentView);
    }
  }, [currentView]);

  // Global Filter State for Dashboards
  const [filters, setFilters] = useState<GlobalFilters>({
    dateStart: '2026-07-01',
    dateEnd: '2026-07-31',
    gestion: '2026-I',
    month: 'Julio',
    sede: 'Todas',
    programa: 'Todos',
    modalidad: 'Todas',
    area: 'Todas',
    responsable: 'Todos',
    estadoEstudiante: 'Todos',
    etapaProceso: 'Todas',
    nivelRiesgo: 'Todos',
    tipoAlerta: 'Todas',
    comparePeriod: false,
  });

  // Selected Student & Enrollment for Expediente 360°
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);

  // Modal / Drawer Selection States
  const [selectedKPI, setSelectedKPI] = useState<KPICardData | null>(null);
  const [isKPIModalOpen, setIsKPIModalOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [isStudentDrawerOpen, setIsStudentDrawerOpen] = useState<boolean>(false);

  // Data States
  const [kpis, setKpis] = useState<KPICardData[]>([]);
  const [funnel, setFunnel] = useState<AdmissionFunnelStage[]>([]);
  const [channels, setChannels] = useState<ChannelConversion[]>([]);
  const [programs, setPrograms] = useState<ProgramConversion[]>([]);
  const [riskFactors, setRiskFactors] = useState<RiskFactor[]>([]);
  const [bottlenecks, setBottlenecks] = useState<ProcessBottleneck[]>([]);
  const [alerts, setAlerts] = useState<StrategicAlert[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [admissionTimeline, setAdmissionTimeline] = useState<any[]>([]);

  // Check Auth Session on Mount
  useEffect(() => {
    const verifyAuth = async () => {
      if (!authToken) {
        setIsAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/v1/auth/me?token=${authToken}`);
        if (response.ok) {
          const data = await response.json();
          setCurrentUser(data.user);
          setActiveRole(data.activeRole);
          setPermissions(data.permissions || []);
          setDefaultViewForRole(data.activeRole);
        } else {
          localStorage.removeItem('siao_token');
          setAuthToken(null);
        }
      } catch (err) {
        console.error('Error verifying auth session:', err);
      } finally {
        setIsAuthLoading(false);
      }
    };

    verifyAuth();
  }, [authToken]);

  // Set default view for role (if no hash/session view is set)
  const setDefaultViewForRole = (roleCode: RoleCode) => {
    const hash = window.location.hash.replace('#', '');
    const savedView = sessionStorage.getItem('siao_current_view');
    const existingView = hash || savedView;
    if (existingView) {
      setCurrentView(existingView);
      return;
    }

    switch (roleCode) {
      case 'administrador':
        setCurrentView('admin-dashboard');
        break;
      case 'gerencia':
        setCurrentView('general');
        break;
      case 'admisiones':
        setCurrentView('admissions');
        break;
      case 'marketing':
        setCurrentView('marketing-dashboard');
        break;
      case 'coordinacion_academica':
        setCurrentView('academic');
        break;
      case 'contabilidad':
        setCurrentView('financial');
        break;
      case 'estudiante':
        setCurrentView('student-portal-expediente');
        break;
      case 'postulante':
        setCurrentView('applicant-portal-inscription');
        break;
      default:
        setCurrentView('general');
    }
  };

  // Fetch Dashboard Data for Management roles
  const fetchDashboardData = async () => {
    if (!currentUser) return;
    try {
      const response = await fetch('/api/v1/management/dashboard');
      if (response.ok) {
        const data = await response.json();
        setKpis(data.kpis || []);
        setBottlenecks(data.bottlenecks || []);
        setAlerts(data.alerts || []);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchDashboardData();
    }
  }, [currentUser, filters]);

  // Handle Switch Sede / Institution
  const handleSwitchSede = async (newSedeId: string) => {
    if (!authToken || !currentUser) return;
    try {
      const response = await fetch('/api/v1/auth/switch-sede', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: authToken, newSedeId }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('siao_active_sede_id', data.activeSedeId);
        setCurrentUser((prevUser) => prevUser ? {
          ...prevUser,
          active_sede_id: data.activeSedeId,
          active_sede_name: data.activeSedeName,
        } : null);
        setFilters((prev) => ({ ...prev, sede: data.activeSedeName }));
        setIsInstitucionModalOpen(false);
        fetchDashboardData();
      } else {
        const errData = await response.json();
        alert(errData.message || 'Acceso denegado a la sede solicitada (403)');
      }
    } catch (err) {
      console.error('Error al cambiar de institución/sede:', err);
    }
  };

  // Handle Successful Login
  const handleLoginSuccess = (authData: { token: string; user: User; activeRole: RoleCode; redirectUrl: string }) => {
    localStorage.setItem('siao_token', authData.token);
    setAuthToken(authData.token);
    setCurrentUser(authData.user);
    setActiveRole(authData.activeRole);
    setDefaultViewForRole(authData.activeRole);

    const assignedSedes = authData.user.assigned_sedes || [];
    if (assignedSedes.length === 1) {
      const singleSede = assignedSedes[0];
      localStorage.setItem('siao_active_sede_id', singleSede);
      setIsInstitucionModalOpen(false);
      if (authData.user.active_sede_id !== singleSede) {
        handleSwitchSede(singleSede);
      }
    } else if (assignedSedes.length > 1) {
      const savedSede = localStorage.getItem('siao_active_sede_id');
      if (savedSede && assignedSedes.includes(savedSede)) {
        if (authData.user.active_sede_id !== savedSede) {
          handleSwitchSede(savedSede);
        }
      } else {
        localStorage.setItem('siao_active_sede_id', authData.user.active_sede_id || assignedSedes[0]);
      }
      setIsInstitucionModalOpen(false);
    } else {
      setIsInstitucionModalOpen(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: authToken }),
        });
      } catch (err) {
        console.error(err);
      }
    }
    localStorage.removeItem('siao_token');
    setAuthToken(null);
    setCurrentUser(null);
    setActiveRole(null);
  };

  // Handle Switch Role
  const handleSelectRole = async (newRoleCode: RoleCode) => {
    if (!authToken) return;
    try {
      const response = await fetch('/api/v1/auth/switch-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: authToken, newRole: newRoleCode }),
      });

      if (response.ok) {
        setActiveRole(newRoleCode);
        setDefaultViewForRole(newRoleCode);
        setIsRoleSelectorOpen(false);
      }
    } catch (err) {
      console.error('Error switching role:', err);
    }
  };

  // Execute AI Assistant Action
  const handleExecuteAIAction = (actionType: string, params?: any) => {
    if (actionType === 'open_filtered_students' || actionType === 'filter_high_risk') {
      setCurrentView('dropout-risk');
      setIsAIPanelOpen(false);
    } else if (actionType === 'create_management_report') {
      setCurrentView('reports');
      setIsAIPanelOpen(false);
    }
  };

  // Initial Auth Spinner
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-sans">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Cargando motor de autenticación SIAO Laravel...</p>
        </div>
      </div>
    );
  }

  // If Not Authenticated -> Show Login Screen
  if (!currentUser || !activeRole) {
    return (
      <>
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onOpenForgotPassword={() => setIsForgotPasswordOpen(true)}
        />
        <ForgotPasswordModal
          isOpen={isForgotPasswordOpen}
          onClose={() => setIsForgotPasswordOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex h-screen overflow-hidden selection:bg-indigo-500 selection:text-white">
      
      {/* Dynamic Role-Based Sidebar */}
      <SiaoSidebar
        user={currentUser}
        activeRole={activeRole}
        currentView={currentView}
        onNavigate={setCurrentView}
        onLogout={handleLogout}
        onOpenRoleSelector={() => setIsRoleSelectorOpen(true)}
      />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        
        {/* Top Navbar */}
        <header className="bg-slate-900 text-white px-6 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold tracking-tight text-slate-100">
              SIAO
            </h2>
            <span className="text-xs text-slate-500 font-mono">|</span>
            <span className="text-xs text-slate-300 font-semibold">
              Módulo:{' '}
              {currentView === 'admissions'
                ? 'Admisiones'
                : currentView === 'prospects'
                ? 'Prospectos'
                : currentView === 'applicants'
                ? 'Postulantes'
                : currentView === 'students'
                ? 'Estudiantes'
                : currentView === 'student-360'
                ? 'Expediente 360°'
                : currentView === 'documental'
                ? 'Documentos'
                : currentView === 'interactions'
                ? 'Interacciones'
                : currentView === 'tasks'
                ? 'Tareas'
                : currentView === 'alerts'
                ? 'Alertas'
                : currentView === 'academic'
                ? 'Académico'
                : currentView === 'financial'
                ? 'Financiero'
                : currentView === 'general'
                ? 'Ejecutivo'
                : currentView === 'marketing' || currentView === 'marketing-dashboard'
                ? 'Marketing'
                : currentView.replace('-', ' ')}
            </span>

            {/* Selector discreto de Institución / Convenio Activo en la Barra Superior */}
            <div className="ml-2 pl-3 border-l border-slate-800 flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">Institución:</span>
              {currentUser?.assigned_sedes && currentUser.assigned_sedes.length > 1 ? (
                <div className="relative">
                  <select
                    value={currentUser.active_sede_id || 'SED-SCZ'}
                    onChange={(e) => handleSwitchSede(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-amber-300 font-bold text-xs rounded-lg px-2.5 py-1 pr-6 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer appearance-none shadow-sm"
                  >
                    {(currentUser.assigned_sedes_objects || [
                      { external_sede_id: 'SED-SCZ', name: 'ESAM Santa Cruz' },
                      { external_sede_id: 'SED-LPZ-C', name: 'ESAM La Paz' },
                      { external_sede_id: 'SED-CONV-A', name: 'Institución de Convenio A' },
                    ])
                    .filter(s => currentUser.assigned_sedes?.includes(s.external_sede_id))
                    .map((s) => (
                      <option key={s.external_sede_id} value={s.external_sede_id} className="bg-slate-900 text-white">
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <ChevronRight className="w-3 h-3 rotate-90 absolute right-1.5 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
                </div>
              ) : (
                <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-indigo-400 shrink-0" />
                  {currentUser?.active_sede_name || 'ESAM Santa Cruz'}
                </span>
              )}
            </div>
            
            {/* Demo Environment Visible Indicator */}
            <span className="ml-2 px-2.5 py-1 text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg hidden lg:flex items-center gap-1.5 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              Entorno de demostración
            </span>
          </div>

          <div className="flex items-center gap-3">
            {activeRole === 'gerencia' && (
              <button
                onClick={() => setIsAIPanelOpen(!isAIPanelOpen)}
                className="px-3 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Asistente SIAO</span>
              </button>
            )}

            <div className="flex items-center gap-2 pl-3 border-l border-slate-800 text-xs">
              {(() => {
                const activeUserRoles = (currentUser.roles || []).filter(r => r.is_active !== false);
                if (activeUserRoles.length > 1) {
                  return (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 font-medium hidden md:inline">Perfil:</span>
                      <select
                        value={activeRole || currentUser.primary_role_code}
                        onChange={(e) => handleSelectRole(e.target.value as RoleCode)}
                        className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-400 cursor-pointer shadow-sm"
                        title="Cambiar de perfil activo (Multi-rol)"
                      >
                        {activeUserRoles.map((r) => (
                          <option key={r.code} value={r.code} className="bg-slate-900 text-white">
                            {r.name} {r.code === currentUser.primary_role_code ? '★ (Principal)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                } else if (activeUserRoles.length === 1) {
                  return (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">
                      {activeUserRoles[0].name}
                    </span>
                  );
                } else {
                  return (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                      Sin rol activo
                    </span>
                  );
                }
              })()}
              <span className="font-bold text-slate-200 hidden sm:inline">{currentUser.name}</span>
            </div>
          </div>
        </header>

        {/* Dashboard Views Container */}
        <main className="flex-1 overflow-y-auto p-6">
          
          {/* Administrador */}
          {activeRole === 'administrador' && (
            <>
              {(currentView === 'admin-dashboard' || currentView === 'admin-users' || currentView === 'admin-roles' || currentView === 'admin-permissions') && (
                <AdminDashboard currentView={currentView} onNavigate={setCurrentView} />
              )}
              {currentView === 'admin-audits' && (
                <AdminAuditsView activeSedeName={resolveSedeName(currentUser?.active_sede_id)} currentUser={currentUser} />
              )}
              {currentView === 'admin-programs' && (
                <SubModuleView roleCode="administrador" viewId="admin-programs" title="Gestión de Programas Académicos" subtitle="Administración de carreras, planes de estudio y mallas curriculares" />
              )}
              {currentView === 'admin-config' && (
                <AdminConfigView activeSedeName={resolveSedeName(currentUser?.active_sede_id)} />
              )}
              {currentView === 'admin-rules' && (
                <AdminRulesView activeSedeName={resolveSedeName(currentUser?.active_sede_id)} />
              )}
              {currentView === 'admin-kb' && (
                <AdminKnowledgeBaseView activeSedeName={resolveSedeName(currentUser?.active_sede_id)} />
              )}
              {currentView === 'admin-integrations' && (
                <AdminIntegrationsView activeSedeName={resolveSedeName(currentUser?.active_sede_id)} />
              )}
            </>
          )}

          {/* Gerencia */}
          {activeRole === 'gerencia' && (
            <>
              {currentView === 'general' && (
                <GeneralExecutiveDashboard
                  kpis={kpis}
                  onOpenKPIModal={(card) => { setSelectedKPI(card); setIsKPIModalOpen(true); }}
                  onNavigateView={setCurrentView}
                  bottlenecks={bottlenecks}
                  alerts={alerts}
                  students={students}
                  onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }}
                />
              )}
              {currentView === 'kpis' && (
                <ManagementIndicatorsDashboard
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={(query) => {
                    setIsAIPanelOpen(true);
                  }}
                />
              )}
              {currentView === 'admissions' && (
                <AdmissionsDashboard 
                  funnel={funnel} 
                  channels={channels} 
                  programs={programs} 
                  timeline={admissionTimeline} 
                  onSelectStageList={() => {}} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'dropout-risk' && (
                <DropoutRiskDashboard 
                  students={students} 
                  onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'financial' && (
                <FinancialDashboard 
                  students={students} 
                  onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'documental' && (
                <DocumentalDashboard 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'tasks' && (
                <TasksProductivityDashboard 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                  onSelectStudent={(stId) => {
                    setSelectedStudentId(typeof stId === 'string' ? stId : stId?.id || 'st-001');
                    setCurrentView('student-360');
                  }}
                />
              )}
              {currentView === 'bottlenecks' && (
                <BottlenecksDashboard 
                  bottlenecks={bottlenecks} 
                  onOpenStageList={() => {}} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={(query) => {
                    setIsAIPanelOpen(true);
                  }}
                />
              )}
              {currentView === 'alerts' && (
                <StrategicAlertsDashboard 
                  alerts={alerts} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'reports' && <ReportGenerator filters={filters} />}
              {currentView === 'assistant' && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    Asistente SIAO - Análisis Gerencial
                  </h3>
                  <p className="text-xs text-slate-600">
                    Utilice el panel lateral de Inteligencia Artificial para formular consultas ejecutivas en lenguaje natural.
                  </p>
                  <button
                    onClick={() => setIsAIPanelOpen(true)}
                    className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow"
                  >
                    Abrir Panel Interactivo de IA
                  </button>
                </div>
              )}
            </>
          )}

          {/* Admisiones */}
          {activeRole === 'admisiones' && (
            <>
              {currentView === 'admissions' && (
                <AdmissionsOperationalDashboard 
                  onNavigateView={setCurrentView}
                  onSelectStudent={(stId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(null);
                    setCurrentView('student-360');
                  }}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {(currentView === 'prospects' || currentView === 'applicants' || currentView === 'interactions') && (
                <SubModuleView roleCode="admisiones" viewId="prospects" title="Gestión de Prospectos y Postulantes" subtitle="Bandeja de leads, revisión de expedientes y registro de atenciones" />
              )}
              {currentView === 'students' && (
                <StudentsIndex
                  user={currentUser}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                    setCurrentView('student-360');
                  }}
                />
              )}
              {currentView === 'student-360' && (
                <StudentFileShow
                  user={currentUser}
                  selectedStudentId={selectedStudentId}
                  selectedEnrollmentId={selectedEnrollmentId}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                  }}
                  onBackToList={() => setCurrentView('students')}
                />
              )}
              {currentView === 'documental' && (
                <DocumentalDashboard 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'tasks' && <TasksProductivityDashboard />}
              {currentView === 'alerts' && (
                <StrategicAlertsDashboard 
                  alerts={alerts} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
            </>
          )}

          {/* Marketing */}
          {activeRole === 'marketing' && (
            <>
              {currentView === 'marketing-dashboard' && <MarketingDashboard />}
              {currentView === 'prospects' && (
                <SubModuleView roleCode="marketing" viewId="prospects" title="Pipeline de Prospectos Captados" subtitle="Lista de prospectos generados por campañas digitales y eventos" />
              )}
              {currentView === 'campaigns' && (
                <SubModuleView roleCode="marketing" viewId="campaigns" title="Gestión de Campañas de Admisión" subtitle="Monitoreo de presupuesto, leads generados, CPL y retorno ROI" />
              )}
              {(currentView === 'commercial-tracking' || currentView === 'conversion' || currentView === 'interactions') && (
                <SubModuleView roleCode="marketing" viewId="conversion" title="Seguimiento Comercial & Conversión" subtitle="Embudo de conversión por canal, gestiones comerciales e interacciones" />
              )}
              {currentView === 'tasks' && (
                <TasksProductivityDashboard 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'commercial-reports' && <ReportGenerator filters={filters} />}
            </>
          )}

          {/* Coordinación Académica */}
          {activeRole === 'coordinacion_academica' && (
            <>
              {currentView === 'academic' && (
                <AcademicDashboard riskFactors={riskFactors} students={students} onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }} onNavigateDropoutRisk={() => setCurrentView('dropout-risk')} />
              )}
              {currentView === 'students' && (
                <StudentsIndex
                  user={currentUser}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                    setCurrentView('student-360');
                  }}
                />
              )}
              {currentView === 'student-360' && (
                <StudentFileShow
                  user={currentUser}
                  selectedStudentId={selectedStudentId}
                  selectedEnrollmentId={selectedEnrollmentId}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                  }}
                  onBackToList={() => setCurrentView('students')}
                />
              )}
              {currentView === 'dropout-risk' && (
                <DropoutRiskDashboard 
                  students={students} 
                  onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'tutoring' && (
                <SubModuleView 
                  roleCode="coordinacion_academica" 
                  viewId="tutoring" 
                  title="Gestión de Tutorías Académicas" 
                  subtitle="Programación de sesiones de tutoría, docentes asesores y seguimiento" 
                  onNavigate={(v) => setCurrentView(v)}
                  onSelectStudent360={(stId) => {
                    setSelectedStudentId(stId);
                    setCurrentView('student-360');
                  }}
                />
              )}
              {(currentView === 'interventions' || currentView === 'academic-tracking') && (
                <SubModuleView 
                  roleCode="coordinacion_academica" 
                  viewId="interventions" 
                  title="Intervenciones y Seguimiento Pedagógico" 
                  subtitle="Monitoreo tutoral, observaciones docentes y compromisos académicos" 
                  onNavigate={(v) => setCurrentView(v)}
                  onSelectStudent360={(stId) => {
                    setSelectedStudentId(stId);
                    setCurrentView('student-360');
                  }}
                />
              )}
              {currentView === 'tasks' && <TasksProductivityDashboard />}
              {currentView === 'alerts' && (
                <StrategicAlertsDashboard 
                  alerts={alerts} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
            </>
          )}

          {/* Contabilidad */}
          {activeRole === 'contabilidad' && (
            <>
              {(currentView === 'financial' || currentView === 'financial-status' || currentView === 'installments') && (
                <FinancialDashboard 
                  students={students} 
                  onSelectStudent={(st) => { setSelectedStudent(st); setIsStudentDrawerOpen(true); }} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'students' && (
                <StudentsIndex
                  user={currentUser}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                    setCurrentView('student-360');
                  }}
                />
              )}
              {currentView === 'student-360' && (
                <StudentFileShow
                  user={currentUser}
                  selectedStudentId={selectedStudentId}
                  selectedEnrollmentId={selectedEnrollmentId}
                  onSelectStudent={(stId, enrId) => {
                    setSelectedStudentId(stId);
                    setSelectedEnrollmentId(enrId || null);
                  }}
                  onBackToList={() => setCurrentView('students')}
                />
              )}
              {(currentView === 'financial-tracking' || currentView === 'payment-commitments') && (
                <SubModuleView roleCode="contabilidad" viewId="payment-commitments" title="Compromisos de Pago & Cartera Vencida" subtitle="Seguimiento de convenios de pago, fraccionamientos y cobranza" />
              )}
              {currentView === 'tasks' && (
                <TasksProductivityDashboard 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
              {currentView === 'alerts' && (
                <StrategicAlertsDashboard 
                  alerts={alerts} 
                  onNavigateView={setCurrentView}
                  onOpenAIAssistantWithQuery={() => setIsAIPanelOpen(true)}
                />
              )}
            </>
          )}

          {/* Estudiante Portal */}
          {activeRole === 'estudiante' && (
            <StudentPortalDashboard user={currentUser} currentSubView={currentView} />
          )}

          {/* Postulante Portal */}
          {activeRole === 'postulante' && (
            <ApplicantPortalDashboard user={currentUser} currentSubView={currentView} />
          )}

        </main>
      </div>

      {/* Role Selector Modal for Multi-role Users */}
      <RoleSelectorModal
        isOpen={isRoleSelectorOpen}
        onClose={() => setIsRoleSelectorOpen(false)}
        roles={currentUser.roles}
        activeRole={activeRole}
        onSelectRole={handleSelectRole}
      />

      {/* Institution / Convenio / Campus Post-Login Selector Modal */}
      <InstitucionSelectionModal
        isOpen={isInstitucionModalOpen}
        userName={currentUser?.name || ''}
        assignedSedes={(currentUser?.assigned_sedes_objects || [
          { external_sede_id: 'SED-SCZ', name: 'ESAM Santa Cruz', city: 'Santa Cruz' },
          { external_sede_id: 'SED-LPZ-C', name: 'ESAM La Paz', city: 'La Paz' },
          { external_sede_id: 'SED-CONV-A', name: 'Institución de Convenio A', city: 'Cochabamba' },
        ]).filter(s => currentUser?.assigned_sedes?.includes(s.external_sede_id))}
        defaultSedeId={currentUser?.active_sede_id || 'SED-SCZ'}
        onConfirmSelection={handleSwitchSede}
      />

      {/* Indicator Modal */}
      <IndicatorDetailModal
        kpi={selectedKPI}
        isOpen={isKPIModalOpen}
        onClose={() => setIsKPIModalOpen(false)}
        studentsList={students}
        onSelectStudent={(st) => {
          setIsKPIModalOpen(false);
          setSelectedStudent(st);
          setIsStudentDrawerOpen(true);
        }}
      />

      {/* Student 360 Drawer */}
      <Student360Drawer
        student={selectedStudent}
        isOpen={isStudentDrawerOpen}
        onClose={() => setIsStudentDrawerOpen(false)}
      />

      {/* AI Assistant Drawer Panel & Floating Button for Gerencia and Admisiones */}
      {(activeRole === 'gerencia' || activeRole === 'admisiones') && (
        <GerenciaAssistantButton
          onClick={() => setIsAIPanelOpen(true)}
          isOpen={isAIPanelOpen}
          roleCode={activeRole}
        />
      )}

      <AIAssistantPanel
        isOpen={isAIPanelOpen}
        onClose={() => setIsAIPanelOpen(false)}
        filters={filters}
        currentView={currentView}
        currentUser={currentUser}
        activeRole={activeRole || 'gerencia'}
        onExecuteProposedAction={handleExecuteAIAction}
      />

      {/* Admin Contextual AI Assistant for Administrador */}
      {activeRole === 'administrador' && (
        <>
          <AdminAssistantButton
            onClick={() => setIsAdminAIPanelOpen(true)}
            isOpen={isAdminAIPanelOpen}
            isEnabled={true}
          />

          <AdminAssistantPanel
            isOpen={isAdminAIPanelOpen}
            onClose={() => setIsAdminAIPanelOpen(false)}
            context={resolveAdminContext(currentView, currentUser?.active_sede_id || 'S-SCZ')}
            userEmail={currentUser?.email}
            userRole={activeRole}
            onApplyProposalAction={(proposal) => {
              console.log('Admin confirmed proposal action:', proposal);
            }}
          />
        </>
      )}

    </div>
  );
}
