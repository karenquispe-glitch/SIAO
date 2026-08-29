import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, Plus, CheckCircle2, Search, Filter, AlertCircle, Eye, Power, AlertTriangle, Layers, ShieldAlert, Sparkles } from 'lucide-react';
import { dataStore, RuleTriggerItem } from '../../services/dataStore';
import { RuleWizardModal } from '../modals/RuleWizardModal';
import { RuleDetailModal } from './RuleDetailModal';
import { RuleDeactivateConfirmModal } from './RuleDeactivateConfirmModal';

interface AdminRulesViewProps {
  activeSedeName?: string;
  onShowToast?: (message: string) => void;
}

export const AdminRulesView: React.FC<AdminRulesViewProps> = ({
  activeSedeName = 'ESAM Santa Cruz',
  onShowToast,
}) => {
  const [rules, setRules] = useState<RuleTriggerItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState('Todos');
  const [selectedStatus, setSelectedStatus] = useState('Todas');
  const [onlyErrorsFilter, setOnlyErrorsFilter] = useState(false);

  // Modals state
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleTriggerItem | null>(null);
  const [detailRule, setDetailRule] = useState<RuleTriggerItem | null>(null);
  const [deactivatingRule, setDeactivatingRule] = useState<RuleTriggerItem | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = dataStore.subscribe(() => {
      setRules(dataStore.getRules());
    });
    setRules(dataStore.getRules());
    return () => unsubscribe();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (onShowToast) onShowToast(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Helper to trigger deactivation confirmation or direct activation
  const handleToggleClick = (rule: RuleTriggerItem) => {
    if (rule.status === 'Activo') {
      setDeactivatingRule(rule);
    } else {
      dataStore.setRuleStatus(rule.id, 'Activo');
      showToast(`La regla "${rule.name}" fue activada nuevamente.`);
      if (detailRule?.id === rule.id) {
        setDetailRule({ ...detailRule, status: 'Activo' });
      }
    }
  };

  const handleConfirmDeactivation = () => {
    if (!deactivatingRule) return;
    dataStore.setRuleStatus(deactivatingRule.id, 'Inactivo');
    showToast(`La regla "${deactivatingRule.name}" fue desactivada.`);
    if (detailRule?.id === deactivatingRule.id) {
      setDetailRule({ ...detailRule, status: 'Inactivo' });
    }
    setDeactivatingRule(null);
  };

  const handleDuplicate = (ruleId: string) => {
    const copy = dataStore.duplicateRule(ruleId);
    if (copy) {
      showToast(`Copia creada en borrador: "${copy.name}".`);
      if (detailRule?.id === ruleId) {
        setDetailRule(null);
      }
    }
  };

  const handleArchive = (ruleId: string) => {
    dataStore.archiveRule(ruleId);
    showToast(`La regla fue archivada correctamente.`);
    setDetailRule(null);
  };

  const handleOpenEdit = (rule: RuleTriggerItem) => {
    setEditingRule(rule);
    setDetailRule(null);
    setIsWizardOpen(true);
  };

  const handleOpenNew = () => {
    setEditingRule(null);
    setIsWizardOpen(true);
  };

  // Filter logic
  const filteredRules = rules.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.conditionSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.actionSummary.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesModule = selectedModule === 'Todos' || r.module.toLowerCase() === selectedModule.toLowerCase();

    let matchesStatus = true;
    if (selectedStatus === 'Activas') matchesStatus = r.status === 'Activo';
    else if (selectedStatus === 'Inactivas') matchesStatus = r.status === 'Inactivo';
    else if (selectedStatus === 'Borradores') matchesStatus = r.status === 'Borrador';
    else if (selectedStatus === 'Con errores') matchesStatus = r.status === 'Con errores' || r.errorCount > 0;
    else if (selectedStatus === 'Archivadas') matchesStatus = r.status === 'Archivado';

    const matchesErrorOnly = !onlyErrorsFilter || r.status === 'Con errores' || r.errorCount > 0;

    return matchesSearch && matchesModule && matchesStatus && matchesErrorOnly;
  });

  const activeCount = rules.filter((r) => r.status === 'Activo').length;
  const draftCount = rules.filter((r) => r.status === 'Borrador').length;
  const errorCount = rules.filter((r) => r.status === 'Con errores' || r.errorCount > 0).length;

  return (
    <div className="space-y-6 select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-600 text-white font-bold rounded-xl text-xs shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            {toastMessage}
          </span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Header Banner - Legible Sede Name without internal codes */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#1D395D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-3 py-1 text-[10px] font-extrabold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full inline-block mb-2 uppercase tracking-wider">
            Reglas automáticas · {activeSedeName}
          </span>
          <h2 className="text-xl font-black text-slate-100">Automatizaciones y flujos de trabajo</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Configuración de reglas automáticas, alertas estratégicas y derivaciones operativas sin intervención manual.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nueva regla automática
        </button>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 font-bold text-[10px] uppercase block">Reglas Totales</span>
            <span className="text-lg font-black text-[#0E1B3A]">{rules.length}</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 font-bold text-[10px] uppercase block">Reglas Activas</span>
            <span className="text-lg font-black text-emerald-700">{activeCount}</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 font-bold text-[10px] uppercase block">Borradores</span>
            <span className="text-lg font-black text-amber-700">{draftCount}</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-slate-500 font-bold text-[10px] uppercase block">Con Errores</span>
            <span className="text-lg font-black text-rose-700">{errorCount}</span>
          </div>
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar regla por nombre, condición o acción..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0E1B3A] text-xs font-medium text-slate-800"
            />
          </div>

          {/* Module Filter */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-500 font-bold text-[11px]">Módulo:</span>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
            >
              <option value="Todos">Todos los módulos</option>
              <option value="Contabilidad">Contabilidad</option>
              <option value="Admisiones">Admisiones</option>
              <option value="Coordinación">Coordinación</option>
              <option value="Documentación">Documentación</option>
              <option value="Sistemas">Sistemas</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-500 font-bold text-[11px]">Estado:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
            >
              <option value="Todas">Todas</option>
              <option value="Activas">Activas</option>
              <option value="Inactivas">Inactivas</option>
              <option value="Borradores">Borradores</option>
              <option value="Con errores">Con errores</option>
              <option value="Archivadas">Archivadas</option>
            </select>
          </div>

          {/* Errors Only Toggle */}
          <label className="flex items-center gap-2 shrink-0 cursor-pointer text-slate-700 font-bold bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 transition-all">
            <input
              type="checkbox"
              checked={onlyErrorsFilter}
              onChange={(e) => setOnlyErrorsFilter(e.target.checked)}
              className="rounded text-[#0E1B3A] focus:ring-0 cursor-pointer"
            />
            <span>Solo con errores</span>
          </label>
        </div>
      </div>

      {/* Rules List Container */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h4 className="font-extrabold text-[#0E1B3A] text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              Reglas y Automatizaciones Vigentes ({filteredRules.length})
            </h4>
            <p className="text-slate-500 text-xs mt-0.5">
              Alertas, derivaciones y notificaciones configuradas para la sede {activeSedeName}.
            </p>
          </div>
        </div>

        {/* Empty State */}
        {filteredRules.length === 0 && (
          <div className="p-8 text-center space-y-2 bg-slate-50 rounded-xl border border-slate-200">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h5 className="font-bold text-slate-700">No se encontraron reglas automáticas</h5>
            <p className="text-slate-500 text-xs">Ajusta los filtros de búsqueda o crea una nueva regla para esta sede.</p>
          </div>
        )}

        {/* Rules Cards List */}
        <div className="grid grid-cols-1 gap-3.5">
          {filteredRules.map((r) => {
            const isActive = r.status === 'Activo';
            const isDraft = r.status === 'Borrador';
            const isArchived = r.status === 'Archivado';
            const hasErrors = r.status === 'Con errores' || r.errorCount > 0;

            return (
              <div
                key={r.id}
                className={`p-4 rounded-xl border transition-all space-y-3 ${
                  isActive
                    ? 'bg-slate-50/80 border-slate-200 shadow-sm hover:border-slate-300'
                    : isDraft
                    ? 'bg-amber-50/40 border-amber-200/80'
                    : isArchived
                    ? 'bg-slate-100/50 border-slate-200 opacity-60'
                    : 'bg-slate-100/60 border-slate-200/80'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 text-sm">{r.name}</span>
                    <span className="px-2.5 py-0.5 text-[9.5px] font-extrabold rounded-full bg-indigo-100 text-indigo-900 border border-indigo-200">
                      Módulo: {r.module}
                    </span>
                    {r.isSensitive && (
                      <span className="px-2.5 py-0.5 text-[9.5px] font-extrabold rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3 text-amber-600" /> Acción Sensible
                      </span>
                    )}
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    {isArchived && <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-slate-200 text-slate-700">Archivada</span>}
                    {isDraft && <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-100 text-amber-800 border border-amber-300">Borrador</span>}
                    {hasErrors && <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-rose-100 text-rose-800 border border-rose-300 font-bold">Con Errores</span>}
                    {isActive && <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">Activo</span>}
                    {!isActive && !isDraft && !isArchived && !hasErrors && <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-slate-200 text-slate-600">Inactivo</span>}
                  </div>
                </div>

                {/* Condition & Action Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Cuando (Condición):</span>
                    <span className="text-slate-800 font-medium">{r.conditionSummary}</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-lg border border-slate-200/80">
                    <span className="text-slate-500 font-bold block text-[10px] uppercase">Entonces (Acción):</span>
                    <span className="text-slate-800 font-medium">{r.actionSummary}</span>
                  </div>
                </div>

                {/* Execution Stats & Controls Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[10.5px]">
                  <div className="flex flex-wrap items-center gap-4 text-slate-600">
                    <span>
                      Última ejecución: <strong className="text-slate-800 font-semibold">{r.lastRun || 'Hoy, 08:00'}</strong>
                    </span>
                    <span>
                      Resultado: <strong className="text-slate-800 font-semibold">{r.lastRunResult || 'Completado'}</strong>
                    </span>
                  </div>

                  {/* Actions & Toggle */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setDetailRule(r)}
                      className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-lg font-bold flex items-center gap-1 transition-all active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5" /> Ver detalle
                    </button>

                    {/* Toggle Switch */}
                    {!isArchived && (
                      <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                        <span className={`text-[11px] font-bold ${isActive ? 'text-emerald-700' : 'text-slate-500'}`}>
                          {isActive ? 'Activo' : 'Inactivo'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleClick(r)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            isActive ? 'bg-[#16A34A]' : 'bg-slate-300'
                          }`}
                          title={isActive ? 'Desactivar regla' : 'Activar regla'}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                              isActive ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Guided 5-Step Rule Wizard Modal */}
      <RuleWizardModal
        isOpen={isWizardOpen}
        existingRule={editingRule}
        activeSedeName={activeSedeName}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingRule(null);
        }}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Rule Detail Modal */}
      <RuleDetailModal
        isOpen={!!detailRule}
        rule={detailRule}
        onClose={() => setDetailRule(null)}
        onEdit={handleOpenEdit}
        onDuplicate={handleDuplicate}
        onToggleStatus={handleToggleClick}
        onArchive={handleArchive}
      />

      {/* Confirmation Modal Before Deactivating */}
      <RuleDeactivateConfirmModal
        isOpen={!!deactivatingRule}
        ruleName={deactivatingRule?.name || ''}
        onClose={() => setDeactivatingRule(null)}
        onConfirm={handleConfirmDeactivation}
      />
    </div>
  );
};
