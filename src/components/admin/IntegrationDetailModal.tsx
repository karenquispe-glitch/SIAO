import React, { useState } from 'react';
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
  Lock, 
  ShieldCheck, 
  X, 
  Check, 
  Info,
  ExternalLink,
  Layers,
  Zap
} from 'lucide-react';
import { IntegrationItem, dataStore } from '../../services/dataStore';

interface IntegrationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  integration: IntegrationItem | null;
  onUpdated: () => void;
}

export const IntegrationDetailModal: React.FC<IntegrationDetailModalProps> = ({
  isOpen,
  onClose,
  integration,
  onUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'incidents'>('general');
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  if (!isOpen || !integration) return null;

  const showToast = (type: 'success' | 'error' | 'info', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const isBaseExterna = integration.id === 'INT-001';
  const isEmail = integration.id === 'INT-002';
  const isMessaging = integration.id === 'INT-003';
  const isAI = integration.id === 'INT-004';
  const isWorkspace = integration.id === 'INT-005';

  const handleTestConnection = () => {
    setTesting(true);
    setTimeout(() => {
      const res = dataStore.testIntegrationConnection(integration.id);
      setTesting(false);
      if (res.success) {
        showToast('success', res.message);
      } else {
        showToast('error', res.message);
      }
      onUpdated();
    }, 700);
  };

  const handleSyncNow = () => {
    setSyncing(true);
    setTimeout(() => {
      const res = dataStore.syncIntegrationNow(integration.id);
      setSyncing(false);
      if (res.success) {
        showToast('success', `${res.message} Registros procesados: ${res.recordsProcessed ? res.recordsProcessed.toLocaleString() : 'En tiempo real'}`);
      } else {
        showToast('error', res.message);
      }
      onUpdated();
    }, 900);
  };

  const getStatusBadge = () => {
    switch (integration.status) {
      case 'Operativa':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Operativa
          </span>
        );
      case 'Con advertencia':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Con advertencia
          </span>
        );
      case 'No configurada':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5 text-slate-500" />
            No configurada
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            {integration.status}
          </span>
        );
    }
  };

  const getIcon = () => {
    if (isBaseExterna) return <Database className="w-6 h-6 text-indigo-600" />;
    if (isEmail) return <Mail className="w-6 h-6 text-sky-600" />;
    if (isMessaging) return <MessageSquare className="w-6 h-6 text-emerald-600" />;
    if (isAI) return <Bot className="w-6 h-6 text-purple-600" />;
    return <LayoutGrid className="w-6 h-6 text-amber-600" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-white/10 rounded-xl border border-white/20">
              {getIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{integration.name}</h2>
                {getStatusBadge()}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {integration.usage}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toast alert */}
        {toast && (
          <div className={`px-6 py-3 text-xs font-semibold flex items-center gap-2 shrink-0 ${
            toast.type === 'success' ? 'bg-emerald-600 text-white' :
            toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-indigo-600 text-white'
          }`}>
            <Check className="w-4 h-4" />
            <span>{toast.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="px-6 bg-slate-100 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('general')}
              className={`py-3 text-xs font-bold border-b-2 transition-colors ${
                activeTab === 'general'
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Detalles e Información
            </button>
            <button
              onClick={() => setActiveTab('incidents')}
              className={`py-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'incidents'
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Historial de Incidencias</span>
              {integration.incidents.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-extrabold">
                  {integration.incidents.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleTestConnection}
              disabled={testing}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 text-amber-500 ${testing ? 'animate-bounce' : ''}`} />
              <span>{testing ? 'Probando...' : 'Probar conexión'}</span>
            </button>

            <button
              onClick={handleSyncNow}
              disabled={syncing || integration.status === 'No configurada'}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Sincronizando...' : 'Actualizar ahora'}</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">

          {activeTab === 'general' && (
            <>
              {/* Security Banner Notice */}
              <div className="bg-slate-900 text-slate-200 rounded-xl p-4 border border-slate-800 flex items-start gap-3">
                <Lock className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-white block mb-0.5">Seguridad y Privacidad Institucional</span>
                  Por normatividad institucional y protección de datos, esta pantalla supervisa únicamente el estado operacional, la frecuencia de sincronización y el volumen de registros. No se exponen contraseñas, URLs privadas ni claves de acceso.
                </div>
              </div>

              {/* Warning Notice if any */}
              {integration.status === 'Con advertencia' && integration.warningDetail && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Advertencia Detectada</h4>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      {integration.warningDetail}
                    </p>
                  </div>
                </div>
              )}

              {/* General Metadata Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Propósito y Uso</span>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed">{integration.description}</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Parámetros Operativos</span>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Alcance:</span>
                      <span className="font-bold text-slate-900">{integration.scope}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Modo de acceso:</span>
                      <span className="font-bold text-slate-900">{integration.accessType || 'Consulta estándar'}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Categoría:</span>
                      <span className="font-bold text-slate-900">{integration.categoryType}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Specific Content for Base Externa */}
              {isBaseExterna && (
                <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      Entidades y Datos Oficiales Disponibles (Solo Consulta)
                    </h3>
                    <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
                      {integration.recordsProcessed?.toLocaleString()} registros
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    SIAO consulta en modo de solo lectura las siguientes entidades oficiales para contextualizar las respuestas del asistente y validar reglas automáticas:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {integration.entitiesCovered?.map((entity, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="capitalize">{entity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Connection Timestamps */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  Actividad Reciente y Sincronizaciones
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block text-[11px] mb-1">Última Conexión</span>
                    <span className="font-bold text-slate-900">{integration.lastConnection}</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block text-[11px] mb-1">Última Sincronización</span>
                    <span className="font-bold text-slate-900">{integration.lastSync || 'En tiempo real'}</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <span className="text-slate-500 block text-[11px] mb-1">Resultado Reciente</span>
                    <span className="font-bold text-slate-900 truncate block" title={integration.lastResult}>
                      {integration.lastResult || 'Operación normal'}
                    </span>
                  </div>
                </div>
              </div>

            </>
          )}

          {activeTab === 'incidents' && (
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Historial de Registro de Incidencias
              </h3>

              {integration.incidents.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-800">Sin incidencias registradas</h4>
                  <p className="text-xs text-slate-500">
                    Esta integración no ha presentado fallas o advertencias durante su operación reciente.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {integration.incidents.map((inc) => (
                    <div key={inc.id} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                          {inc.title}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">{inc.date}</span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed pl-6">{inc.detail}</p>

                      <div className="ml-6 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 font-medium">
                        <span className="font-bold block mb-0.5">Recomendación de resolución:</span>
                        {inc.recommendation}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            Supervisión continua activa por el motor SIAO
          </span>

          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-200 bg-white border border-slate-300 rounded-xl transition-colors shadow-sm"
          >
            Cerrar Detalle
          </button>
        </div>

      </div>
    </div>
  );
};
