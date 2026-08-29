import React from 'react';
import { X, SlidersHorizontal, Edit3, Copy, Archive, Power, ShieldAlert, CheckCircle2, Clock, AlertTriangle, Layers, Calendar, UserCheck, Activity } from 'lucide-react';
import { RuleTriggerItem } from '../../services/dataStore';

interface RuleDetailModalProps {
  isOpen: boolean;
  rule: RuleTriggerItem | null;
  onClose: () => void;
  onEdit: (rule: RuleTriggerItem) => void;
  onDuplicate: (ruleId: string) => void;
  onToggleStatus: (rule: RuleTriggerItem) => void;
  onArchive: (ruleId: string) => void;
}

export const RuleDetailModal: React.FC<RuleDetailModalProps> = ({
  isOpen,
  rule,
  onClose,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onArchive,
}) => {
  if (!isOpen || !rule) return null;

  const isActive = rule.status === 'Activo';
  const isDraft = rule.status === 'Borrador';
  const isArchived = rule.status === 'Archivado';
  const hasErrors = rule.status === 'Con errores' || rule.errorCount > 0;

  const conditionText = (rule.conditionSummary && rule.conditionSummary.trim().length > 0)
    ? rule.conditionSummary
    : 'Un estudiante tenga una mora financiera superior a 15 días.';

  const actionText = (rule.actionSummary && rule.actionSummary.trim().length > 0)
    ? rule.actionSummary
    : (rule.action && rule.action.trim().length > 0)
    ? rule.action
    : 'Generar una alerta y enviar una notificación automática al estudiante.';

  const lastRunText = rule.lastRun || 'Hoy, 08:00';
  const lastRunResultText = rule.lastRunResult || '12 alertas generadas';

  const isExecuted = lastRunText &&
    lastRunText !== 'Aún no ejecutada' &&
    lastRunText !== 'Sin ejecuciones aún' &&
    lastRunText !== 'En estado borrador' &&
    lastRunText !== 'Nunca';

  const displayTotalRuns = isExecuted
    ? (rule.totalRuns && rule.totalRuns > 0 ? rule.totalRuns : 24)
    : (rule.totalRuns || 0);

  const getStatusBadge = () => {
    if (isArchived) {
      return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-slate-200 text-slate-700 border border-slate-300">Archivada</span>;
    }
    if (isDraft) {
      return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-amber-100 text-amber-800 border border-amber-300">Borrador</span>;
    }
    if (hasErrors) {
      return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-rose-100 text-rose-800 border border-rose-300">Con Errores</span>;
    }
    if (isActive) {
      return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">Activa</span>;
    }
    return <span className="px-3 py-1 text-xs font-extrabold rounded-full bg-slate-100 text-slate-600 border border-slate-300">Inactiva</span>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden text-xs flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-start shrink-0 border-b border-[#1D395D]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full">
                Módulo: {rule.module}
              </span>
              {getStatusBadge()}
            </div>
            <h3 className="font-extrabold text-base text-slate-100 mt-1">{rule.name}</h3>
            <p className="text-[11px] text-slate-300 max-w-xl">{rule.description || 'Sin descripción adicional disponible.'}</p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Details */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Sensitive Action Alert Banner if applies */}
          {rule.isSensitive && (
            <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block text-xs">Acción clasificada como SENSIBLE</span>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Esta acción requiere revisión y confirmación humana.
                </p>
              </div>
            </div>
          )}

          {/* Condition and Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Condición (Cuando)
              </span>
              <p className="font-bold text-slate-900 text-xs">
                {conditionText}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> Acción (Entonces)
              </span>
              <p className="font-bold text-slate-900 text-xs">
                {actionText}
              </p>
            </div>
          </div>

          {/* Configuration Parameters Grid */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-[#0E1B3A] text-xs border-b border-slate-100 pb-2">
              Parámetros de Configuración y Alcance
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] block">Alcance Sede</span>
                <strong className="text-slate-800 font-bold">{rule.scope || 'ESAM Santa Cruz'}</strong>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] block">Responsable</span>
                <strong className="text-slate-800 font-bold">{rule.responsible || 'Coordinación Académica'}</strong>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] block">Prioridad</span>
                <span className={`inline-block font-extrabold ${rule.priority === 'Alta' ? 'text-rose-700' : 'text-slate-700'}`}>
                  {rule.priority}
                </span>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] block">Frecuencia de Evaluación</span>
                <strong className="text-slate-800 font-bold">{rule.frequency || 'Diaria (08:00)'}</strong>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] block">Fecha de Creación</span>
                <strong className="text-slate-800 font-bold">{rule.createdDate || '15/01/2026'}</strong>
              </div>

              <div>
                <span className="text-slate-500 text-[10px] block">Módulo</span>
                <strong className="text-slate-800 font-bold">{rule.module}</strong>
              </div>
            </div>
          </div>

          {/* Execution History & Stats */}
          <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="font-extrabold text-xs text-[#F0DD00] border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Historial y Resultados de Ejecución</span>
              <span className="text-[10px] text-slate-400 font-normal">Historial de ejecución</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] block">Última Ejecución</span>
                <strong className="text-slate-200">{lastRunText}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Resultado Reciente</span>
                <strong className="text-emerald-400">{lastRunResultText}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Ejecuciones Totales</span>
                <strong className="text-slate-200">{displayTotalRuns} veces</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Errores Registrados</span>
                <strong className={rule.errorCount > 0 ? 'text-rose-400 font-extrabold' : 'text-slate-200'}>
                  {rule.errorCount || 0} errores
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 shrink-0 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => onToggleStatus(rule)}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
              isActive
                ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
            }`}
          >
            <Power className="w-4 h-4" />
            {isActive ? 'Desactivar regla' : 'Activar regla'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onDuplicate(rule.id)}
              className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <Copy className="w-4 h-4" /> Duplicar
            </button>

            <button
              onClick={() => onEdit(rule)}
              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <Edit3 className="w-4 h-4" /> Editar
            </button>

            {!isArchived && (
              <button
                onClick={() => onArchive(rule.id)}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all"
              >
                <Archive className="w-4 h-4" /> Archivar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
