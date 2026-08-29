import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  CheckCircle2, 
  Lock, 
  ShieldCheck, 
  X, 
  Check, 
  SlidersHorizontal,
  RefreshCw
} from 'lucide-react';
import { AIProvider, dataStore } from '../../services/dataStore';

interface AIProvidersModalProps {
  isOpen: boolean;
  onClose: () => void;
  providers: AIProvider[];
  onProvidersUpdated: () => void;
}

export const AIProvidersModal: React.FC<AIProvidersModalProps> = ({
  isOpen,
  onClose,
  providers,
  onProvidersUpdated,
}) => {
  const [localProviders, setLocalProviders] = useState<AIProvider[]>(providers);
  const [kbActive, setKbActive] = useState<boolean>(true);
  const [humanConfirm, setHumanConfirm] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSetPrincipal = (id: string) => {
    const updated = localProviders.map(p => {
      if (p.id === id) {
        return { ...p, isPrincipal: true, isAlternative: false, status: 'Activo' as const, priority: 1 };
      }
      if (p.isPrincipal) {
        return { ...p, isPrincipal: false, isAlternative: true, priority: 2 };
      }
      return p;
    });
    setLocalProviders(updated);
    showToast(`Proveedor principal actualizado.`);
  };

  const handleSetAlternative = (id: string) => {
    const updated = localProviders.map(p => {
      if (p.id === id) {
        return { ...p, isAlternative: true, isPrincipal: false, status: 'Activo' as const, priority: 2 };
      }
      if (p.isAlternative) {
        return { ...p, isAlternative: false, priority: 3 };
      }
      return p;
    });
    setLocalProviders(updated);
    showToast(`Proveedor alternativo actualizado.`);
  };

  const handleToggleStatus = (id: string) => {
    const updated = localProviders.map(p => {
      if (p.id === id) {
        if (p.isPrincipal) {
          showToast('No se puede desactivar el proveedor principal activo.');
          return p;
        }
        const newStatus = p.status === 'Activo' ? ('Inactivo' as const) : ('Activo' as const);
        return { 
          ...p, 
          status: newStatus,
          isAlternative: newStatus === 'Inactivo' ? false : p.isAlternative,
          credentialStatus: newStatus === 'Activo' ? ('Credencial configurada' as const) : p.credentialStatus
        };
      }
      return p;
    });
    setLocalProviders(updated);
  };

  const handleModelChange = (id: string, model: string) => {
    const updated = localProviders.map(p => p.id === id ? { ...p, preferredModel: model } : p);
    setLocalProviders(updated);
  };

  const handleSave = () => {
    dataStore.updateAIProviders(localProviders);
    onProvidersUpdated();
    showToast('Configuración de proveedores de IA guardada con éxito.');
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-400/30 text-indigo-300">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Gestión de Proveedores de Inteligencia Artificial
              </h2>
              <p className="text-xs text-indigo-200/80 mt-0.5">
                Configura el motor principal y alternativo para el Asistente SIAO sin exponer credenciales.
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

        {/* Toast Alert */}
        {toastMessage && (
          <div className="bg-emerald-600 text-white px-6 py-2.5 text-sm font-medium flex items-center gap-2 shrink-0 animate-in fade-in duration-150">
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 bg-slate-50/50 flex-1">
          
          {/* Security Banner */}
          <div className="bg-indigo-50/80 border border-indigo-200/80 rounded-xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
            <div className="text-xs text-indigo-900 leading-relaxed">
              <span className="font-semibold block mb-0.5">Política de Privacidad e Independencia de Proveedores</span>
              El Asistente SIAO opera mediante abstracción de modelos. Las claves API y secretos son gestionados de forma transparente a nivel de infraestructura y nunca se muestran ni solicitan en la interfaz de administración.
            </div>
          </div>

          {/* Providers List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Proveedores Disponibles
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {localProviders.map((provider) => {
                const isGemini = provider.providerType === 'Gemini';
                const isOpenAI = provider.providerType === 'OpenAI';

                return (
                  <div 
                    key={provider.id}
                    className={`rounded-xl border p-4 transition-all bg-white flex flex-col justify-between ${
                      provider.isPrincipal 
                        ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-md' 
                        : provider.isAlternative 
                          ? 'border-emerald-500 ring-2 ring-emerald-500/10 shadow-sm'
                          : 'border-slate-200 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div>
                      {/* Badge status */}
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 ${
                          provider.isPrincipal
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            : provider.isAlternative
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {provider.isPrincipal && <Sparkles className="w-3 h-3 text-indigo-600" />}
                          {provider.isPrincipal ? 'Principal' : provider.isAlternative ? 'Alternativo' : 'Inactivo'}
                        </span>

                        <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-slate-400" />
                          {provider.credentialStatus}
                        </span>
                      </div>

                      {/* Name */}
                      <h4 className="text-base font-bold text-slate-900">{provider.name}</h4>

                      {/* Model Selector */}
                      <div className="mt-3">
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                          Modelo preferido:
                        </label>
                        <select
                          value={provider.preferredModel}
                          onChange={(e) => handleModelChange(provider.id, e.target.value)}
                          disabled={provider.status === 'Inactivo'}
                          className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-medium text-slate-800 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                        >
                          {isGemini && (
                            <>
                              <option value="Gemini 1.5 Pro">Gemini 1.5 Pro (Recomendado)</option>
                              <option value="Gemini 1.5 Flash">Gemini 1.5 Flash (Alta velocidad)</option>
                              <option value="Gemini Ultra">Gemini Ultra (Avanzado)</option>
                            </>
                          )}
                          {isOpenAI && (
                            <>
                              <option value="GPT-4o">GPT-4o (Multimodal)</option>
                              <option value="GPT-4o-mini">GPT-4o-mini (Ligero)</option>
                            </>
                          )}
                          {!isGemini && !isOpenAI && (
                            <>
                              <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet</option>
                              <option value="Claude 3 Haiku">Claude 3 Haiku</option>
                            </>
                          )}
                        </select>
                      </div>

                      {/* Enabled Functions */}
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                          Funciones habilitadas:
                        </span>
                        <ul className="space-y-1.5">
                          {provider.enabledFunctions.map((fn, idx) => (
                            <li key={idx} className="text-xs text-slate-700 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              <span>{fn}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-5 pt-3 border-t border-slate-100 flex flex-col gap-2">
                      {!provider.isPrincipal && (
                        <button
                          onClick={() => handleSetPrincipal(provider.id)}
                          className="w-full text-xs font-semibold py-1.5 px-3 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors"
                        >
                          Asignar como Principal
                        </button>
                      )}

                      {provider.isPrincipal && (
                        <div className="w-full text-center text-xs font-semibold py-1.5 text-indigo-700 bg-indigo-50/50 rounded-lg">
                          ✓ Proveedor Activo Principal
                        </div>
                      )}

                      {!provider.isPrincipal && !provider.isAlternative && provider.status === 'Activo' && (
                        <button
                          onClick={() => handleSetAlternative(provider.id)}
                          className="w-full text-xs font-semibold py-1.5 px-3 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                        >
                          Asignar como Alternativo
                        </button>
                      )}

                      <button
                        onClick={() => handleToggleStatus(provider.id)}
                        disabled={provider.isPrincipal}
                        className={`w-full text-xs font-medium py-1.5 px-3 rounded-lg transition-colors border ${
                          provider.status === 'Activo'
                            ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600'
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {provider.status === 'Activo' ? 'Desactivar proveedor' : 'Habilitar proveedor'}
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Platform Settings */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              Parámetros Generales del Asistente SIAO
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Inferencia con Base de Conocimiento (RAG)</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Adjunta reglamentos y manuales vigentes como contexto.</p>
                </div>
                <button
                  onClick={() => setKbActive(!kbActive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    kbActive ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    kbActive ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Confirmación Humana Obligatoria</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">La IA no realiza modificaciones de datos sin aprobación explícita.</p>
                </div>
                <button
                  onClick={() => setHumanConfirm(!humanConfirm)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    humanConfirm ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    humanConfirm ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Credenciales cifradas a nivel de infraestructura</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Guardar Configuración
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
