import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Sparkles, 
  RefreshCw, 
  ShieldCheck, 
  Bell,
  Database,
  CheckCircle2,
  AlertTriangle,
  ChevronDown
} from 'lucide-react';
import { EsamLogo } from './EsamLogo';

interface SedeOption {
  external_sede_id: string;
  name: string;
  city: string;
}

interface HeaderNavProps {
  currentView: string;
  onSelectView?: (view: string) => void;
  onNavigate?: (view: string) => void;
  onToggleAssistant?: () => void;
  onToggleAIAssistant?: () => void;
  onOpenPermissionsModal?: () => void;
  onOpenPermissionsBadge?: () => void;
  onRefreshData?: () => void;
  isRefreshing?: boolean;
  activeAlertsCount?: number;
  unreadAlertsCount?: number;
  activeSedeId?: string;
  activeSedeName?: string;
  assignedSedes?: SedeOption[];
  onSwitchSede?: (newSedeId: string) => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentView,
  onSelectView,
  onNavigate,
  onToggleAssistant,
  onToggleAIAssistant,
  onOpenPermissionsModal,
  onOpenPermissionsBadge,
  onRefreshData,
  isRefreshing = false,
  activeAlertsCount = 0,
  unreadAlertsCount = 0,
  activeSedeId = 'SED-SCZ',
  activeSedeName = 'Santa Cruz Central',
  assignedSedes = [
    { external_sede_id: 'SED-SCZ', name: 'Santa Cruz Central', city: 'Santa Cruz' },
    { external_sede_id: 'SED-LPZ-C', name: 'La Paz Central', city: 'La Paz' },
    { external_sede_id: 'SED-EAL', name: 'El Alto', city: 'El Alto' },
  ],
  onSwitchSede,
}) => {
  const [isSedeDropdownOpen, setIsSedeDropdownOpen] = useState(false);
  const [externalDbConnected, setExternalDbConnected] = useState(true);

  // Poll external DB status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/v1/external-db/status');
        if (res.ok) {
          const data = await res.json();
          setExternalDbConnected(data.isConnected);
        }
      } catch (err) {
        // silence
      }
    };
    fetchStatus();
  }, [isRefreshing]);

  const handleSelectView = (view: string) => {
    if (onSelectView) onSelectView(view);
    if (onNavigate) onNavigate(view);
  };

  const handleToggleAI = () => {
    if (onToggleAssistant) onToggleAssistant();
    if (onToggleAIAssistant) onToggleAIAssistant();
  };

  const handleOpenPermissions = () => {
    if (onOpenPermissionsModal) onOpenPermissionsModal();
    if (onOpenPermissionsBadge) onOpenPermissionsBadge();
  };

  const handleSedeChange = (sedeId: string) => {
    setIsSedeDropdownOpen(false);
    if (onSwitchSede) {
      onSwitchSede(sedeId);
    }
  };

  const alertsCount = unreadAlertsCount || activeAlertsCount || 0;

  const navItems = [
    { id: 'general', label: 'Dashboard General' },
    { id: 'admissions', label: 'Admisiones' },
    { id: 'academic', label: 'Seguimiento Académico' },
    { id: 'dropout-risk', label: 'Riesgos & Predicciones' },
    { id: 'financial', label: 'Seguimiento Financiero' },
    { id: 'documental', label: 'Documentación' },
    { id: 'tasks', label: 'Productividad & Carga' },
    { id: 'bottlenecks', label: 'Cuellos de Botella' },
    { id: 'alerts', label: 'Alertas Estratégicas', badge: alertsCount },
    { id: 'reports', label: 'Reportes & Historial' },
  ];

  return (
    <header className="bg-[#0E1B3A] text-white border-b border-[#2D4F7D] sticky top-0 z-40 shadow-md select-none">
      
      {/* Fallback Mode Banner when External DB is offline */}
      {!externalDbConnected && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between border-b border-amber-600 animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
            <span>MODO CONTINGENCIA: Base Externa Institucional fuera de línea. Mostrando información de la última sincronización en caché.</span>
          </div>
          <span className="text-[10px] bg-slate-950 text-amber-400 px-2 py-0.5 rounded font-mono">
            Operaciones SIAO Internas Permitidas
          </span>
        </div>
      )}

      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Institution Branding */}
          <div className="flex items-center gap-4">
            <EsamLogo variant="horizontal" mode="on-dark" size="md" />
            <div className="hidden md:block h-8 w-px bg-[#2D4F7D]" />
            <div className="hidden md:block">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base text-[#F8FAFC] tracking-tight">SIAO Gerencial</h1>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-[#16A34A]/20 text-[#16A34A] border border-[#16A34A]/30 rounded-full flex items-center gap-1" title="Base Externa es de solo consulta. SIAO guarda seguimiento local.">
                  <Database className="w-3 h-3 text-[#16A34A]" />
                  Base Externa: Solo Consulta
                </span>
              </div>
              <p className="text-[11px] text-[#D9E1EC] flex items-center gap-1">
                <Building2 className="w-3 h-3 text-[#F0DD00]" />
                ESAM Santa Cruz – Escuela de Negocios
              </p>
            </div>
          </div>

          {/* Active Sede Selector & Action Center Right */}
          <div className="flex items-center gap-3">
            
            {/* Active Sede Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSedeDropdownOpen(!isSedeDropdownOpen)}
                className="px-3 py-1.5 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#F0DD00] rounded-xl transition-all flex items-center gap-2 shadow-sm"
                title="Sede activa institucional para filtrado de datos"
              >
                <Building2 className="w-3.5 h-3.5 text-[#F0DD00]" />
                <div className="text-left hidden sm:block">
                  <span className="text-[9px] text-[#D9E1EC] block uppercase leading-none">Sede Activa</span>
                  <span className="text-xs text-white font-black">{activeSedeName}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#F0DD00]" />
              </button>

              {isSedeDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#0E1B3A] border border-[#2D4F7D] rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                  <span className="px-2 py-1 text-[10px] font-bold text-[#D9E1EC] block uppercase border-b border-[#2D4F7D] mb-1">
                    Sedes Asignadas Institucionalmente
                  </span>
                  <div className="space-y-1">
                    {assignedSedes.map((s) => {
                      const isSelected = s.external_sede_id === activeSedeId || s.name === activeSedeName;
                      return (
                        <button
                          key={s.external_sede_id}
                          onClick={() => handleSedeChange(s.external_sede_id)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between transition-colors ${
                            isSelected
                              ? 'bg-[#1D395D] text-[#F0DD00] border border-[#F0DD00]/40'
                              : 'text-white hover:bg-[#2D4F7D]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Building2 className={`w-3.5 h-3.5 ${isSelected ? 'text-[#F0DD00]' : 'text-slate-400'}`} />
                            <div>
                              <span className="block">{s.name}</span>
                              <span className="text-[10px] text-[#D9E1EC] font-normal">{s.city}</span>
                            </div>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sync & Refresh Button */}
            <button
              onClick={onRefreshData}
              disabled={isRefreshing}
              className="px-3 py-1.5 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#2D4F7D] rounded-xl transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
              title="Sincronizar datos con Base Externa e In-Memory SIAO"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#F0DD00] ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sincronizar</span>
            </button>

            {/* Permissions Badge */}
            <button
              onClick={handleOpenPermissions}
              className="px-3 py-1.5 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#2D4F7D] rounded-xl transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#F0DD00]" />
              <span className="hidden md:inline">Rol: Gerencia</span>
            </button>

            {/* Strategic Alerts Indicator */}
            <button
              onClick={() => handleSelectView('alerts')}
              className={`relative p-2 rounded-xl border transition-all ${
                alertsCount > 0
                  ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#F59E0B] hover:bg-[#F59E0B]/30'
                  : 'bg-[#1D395D] border-[#2D4F7D] text-[#D9E1EC] hover:bg-[#2D4F7D]'
              }`}
              title={`${alertsCount} Alertas Estratégicas Activas`}
            >
              <Bell className="w-4 h-4" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-1 px-1.5 py-0.2 text-[10px] font-black bg-[#F0DD00] text-[#0E1B3A] rounded-full animate-bounce">
                  {alertsCount}
                </span>
              )}
            </button>

            {/* AI Assistant Trigger Button */}
            <button
              onClick={handleToggleAI}
              className="px-3.5 py-2 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all flex items-center gap-2 border border-[#F0DD00] active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-[#F0DD00] animate-pulse" />
              <span>Asistente SIAO ({activeSedeName})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Bar */}
      <div className="bg-[#0E1B3A] border-t border-[#2D4F7D] overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 py-1.5 min-w-max">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectView(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#1D395D] text-white border-b-2 border-[#F0DD00] shadow-sm font-bold'
                    : 'text-[#D9E1EC] hover:text-white hover:bg-[#2D4F7D]'
                }`}
              >
                {item.label}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] font-black bg-[#F0DD00] text-[#0E1B3A] rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
