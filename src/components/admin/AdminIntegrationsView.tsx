import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Mail, 
  MessageSquare, 
  Bot, 
  LayoutGrid, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Search, 
  Filter, 
  ShieldCheck, 
  Layers, 
  Zap, 
  Lock, 
  Sparkles, 
  SlidersHorizontal,
  ChevronRight,
  Info,
  Check
} from 'lucide-react';
import { IntegrationItem, dataStore } from '../../services/dataStore';
import { IntegrationDetailModal } from './IntegrationDetailModal';
import { AIProvidersModal } from './AIProvidersModal';

interface AdminIntegrationsViewProps {
  activeSedeName?: string;
}

export const AdminIntegrationsView: React.FC<AdminIntegrationsViewProps> = ({
  activeSedeName = 'La Paz Central'
}) => {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [scopeFilter, setScopeFilter] = useState<string>('Todos');

  // Modals
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAIProvidersOpen, setIsAIProvidersOpen] = useState(false);

  // Global Refresh state
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadIntegrations = () => {
    const list = dataStore.getIntegrations();
    setIntegrations(list);
  };

  useEffect(() => {
    loadIntegrations();
    const unsubscribe = dataStore.subscribe(() => {
      loadIntegrations();
    });
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleGlobalRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      loadIntegrations();
      setIsRefreshing(false);
      showToast('Estado de todas las integraciones actualizado en tiempo real.');
    }, 600);
  };

  // KPIs
  const totalConfigured = integrations.filter(i => i.status !== 'No configurada').length;
  const totalOperative = integrations.filter(i => i.status === 'Operativa').length;
  const totalWarnings = integrations.filter(i => i.status === 'Con advertencia').length;
  const totalNotConfigured = integrations.filter(i => i.status === 'No configurada').length;

  // Filtering
  const filteredIntegrations = integrations.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.usage.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'Todos' || item.status === statusFilter;
    const matchesType = typeFilter === 'Todos' || item.categoryType === typeFilter;
    const matchesScope = scopeFilter === 'Todos' || item.scope === scopeFilter;

    return matchesSearch && matchesStatus && matchesType && matchesScope;
  });

  const getIcon = (item: IntegrationItem) => {
    if (item.id === 'INT-001') return <Database className="w-5 h-5 text-indigo-600" />;
    if (item.id === 'INT-002') return <Mail className="w-5 h-5 text-sky-600" />;
    if (item.id === 'INT-003') return <MessageSquare className="w-5 h-5 text-emerald-600" />;
    if (item.id === 'INT-004') return <Bot className="w-5 h-5 text-purple-600" />;
    return <LayoutGrid className="w-5 h-5 text-amber-600" />;
  };

  const getStatusBadge = (status: IntegrationItem['status']) => {
    switch (status) {
      case 'Operativa':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Operativa
          </span>
        );
      case 'Con advertencia':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Con advertencia
          </span>
        );
      case 'No configurada':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            No configurada
          </span>
        );
      case 'No disponible':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            No disponible
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            {status}
          </span>
        );
    }
  };

  const getScopeBadge = (scope: IntegrationItem['scope']) => {
    switch (scope) {
      case 'Global':
        return <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">Global</span>;
      case 'Institucional':
        return <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">Institucional</span>;
      default:
        return <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Sede ({activeSedeName})</span>;
    }
  };

  const handleTestCardConnection = (item: IntegrationItem) => {
    const res = dataStore.testIntegrationConnection(item.id);
    if (res.success) {
      showToast(`Conexión con ${item.name} probada exitosamente (${res.responseTimeMs}ms)`);
    } else {
      showToast(res.message);
    }
    loadIntegrations();
  };

  const aiIntegration = integrations.find(i => i.id === 'INT-004');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
              Módulo: Integraciones
            </span>
            <span className="text-xs font-medium text-slate-400">|</span>
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Conexiones Seguras SIAO
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Integraciones de SIAO
          </h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Supervisa las conexiones de SIAO con sistemas institucionales, servicios de comunicación y proveedores de inteligencia artificial.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleGlobalRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all shadow-sm flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            <span>{isRefreshing ? 'Sincronizando...' : 'Actualizar Estado'}</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Indicator KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Configuradas</span>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900">{totalConfigured}</span>
            <span className="text-xs text-slate-500 font-medium">de {integrations.length} servicios</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Conectadas y activas</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Operativas</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-700">{totalOperative}</span>
            <span className="text-xs text-emerald-600 font-medium">100% estables</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Sin errores detectados</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Con Advertencias</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-600 border border-amber-100">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-700">{totalWarnings}</span>
            <span className="text-xs text-amber-600 font-medium">requieren revisión</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Sincronización parcial</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">No Configuradas</span>
            <div className="p-2 bg-slate-100 rounded-xl text-slate-500 border border-slate-200">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-700">{totalNotConfigured}</span>
            <span className="text-xs text-slate-500 font-medium">pendientes</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Canal opcional</p>
        </div>

      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, uso o descripción..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span>Filtros:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            <option value="Todos">Estado: Todos</option>
            <option value="Operativa">Operativa</option>
            <option value="Con advertencia">Con advertencia</option>
            <option value="No configurada">No configurada</option>
            <option value="No disponible">No disponible</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            <option value="Todos">Tipo: Todos</option>
            <option value="Datos institucionales">Datos institucionales</option>
            <option value="Comunicación">Comunicación</option>
            <option value="Inteligencia artificial">Inteligencia artificial</option>
            <option value="Productividad">Productividad</option>
          </select>

          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-indigo-500"
          >
            <option value="Todos">Alcance: Todos</option>
            <option value="Global">Global</option>
            <option value="Institucional">Institucional</option>
            <option value="Específica de una sede">Específica de sede</option>
          </select>

        </div>

      </div>

      {/* Integration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIntegrations.map((item) => {
          const isAI = item.id === 'INT-004';

          return (
            <div 
              key={item.id}
              className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between hover:shadow-md ${
                item.status === 'Con advertencia' 
                  ? 'border-amber-300 ring-2 ring-amber-500/10' 
                  : item.status === 'Operativa'
                    ? 'border-slate-200 hover:border-indigo-200'
                    : 'border-slate-200 opacity-90'
              }`}
            >
              <div className="p-5 space-y-4">
                
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl shrink-0">
                      {getIcon(item)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">{item.name}</h3>
                      <div className="mt-1 flex items-center gap-2">
                        {getScopeBadge(item.scope)}
                        <span className="text-[11px] font-medium text-slate-400">• {item.categoryType}</span>
                      </div>
                    </div>
                  </div>

                  {getStatusBadge(item.status)}
                </div>

                {/* Purpose / Usage */}
                <div className="bg-slate-50/80 p-3 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Uso Institucional</span>
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">{item.usage}</p>
                </div>

                {/* AI specific highlights if AI card */}
                {isAI && item.aiConfig && (
                  <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100 space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-purple-900 font-medium">Proveedor Principal:</span>
                      <span className="font-bold text-purple-950 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-600" />
                        {item.aiConfig.principalProvider}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-purple-900 font-medium">Proveedor Alternativo:</span>
                      <span className="font-bold text-purple-900">{item.aiConfig.alternativeProvider}</span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-purple-700 pt-1 border-t border-purple-200/50">
                      <span className="flex items-center gap-1">
                        <Lock className="w-3 h-3 text-purple-600" />
                        Credencial configurada
                      </span>
                      <span className="font-semibold">Confirmación Humana: Habilitada</span>
                    </div>
                  </div>
                )}

                {/* Connection Details */}
                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Modo de acceso:</span>
                    <span className="font-bold text-slate-800">{item.accessType || 'Estándar'}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Última conexión:</span>
                    <span className="font-semibold text-slate-800">{item.lastConnection}</span>
                  </div>

                  {item.lastSync && (
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">Última sincronización:</span>
                      <span className="font-semibold text-slate-800">{item.lastSync}</span>
                    </div>
                  )}

                  {item.lastResult && (
                    <div className="pt-1 text-[11px] text-slate-500 italic truncate" title={item.lastResult}>
                      Resultado: {item.lastResult}
                    </div>
                  )}
                </div>

                {/* Warning box if warning state */}
                {item.status === 'Con advertencia' && item.warningDetail && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      Advertencia de sincronización
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed">{item.warningDetail}</p>
                  </div>
                )}

              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 rounded-b-2xl flex items-center justify-between gap-2">
                {isAI ? (
                  <>
                    <button
                      onClick={() => setIsAIProvidersOpen(true)}
                      className="px-3.5 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Administrar proveedores</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedIntegration(item);
                        setIsDetailOpen(true);
                      }}
                      className="px-3 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1"
                    >
                      <span>Ver detalle</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleTestCardConnection(item)}
                      className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Probar conexión</span>
                    </button>

                    <button
                      onClick={() => {
                        setSelectedIntegration(item);
                        setIsDetailOpen(true);
                      }}
                      className="px-3 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-colors flex items-center gap-1"
                    >
                      <span>Ver detalle</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {filteredIntegrations.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Info className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No se encontraron integraciones</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No existen servicios registrados que coincidan con los filtros aplicados.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setStatusFilter('Todos');
              setTypeFilter('Todos');
              setScopeFilter('Todos');
            }}
            className="px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-xl hover:bg-indigo-100 transition-colors"
          >
            Limpiar Filtros
          </button>
        </div>
      )}

      {/* Integration Detail Modal */}
      <IntegrationDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        integration={selectedIntegration}
        onUpdated={loadIntegrations}
      />

      {/* AI Providers Management Modal */}
      <AIProvidersModal
        isOpen={isAIProvidersOpen}
        onClose={() => setIsAIProvidersOpen(false)}
        providers={aiIntegration?.aiConfig?.providers || []}
        onProvidersUpdated={loadIntegrations}
      />

    </div>
  );
};
