import React from 'react';
import { AlertTriangle, Power, X } from 'lucide-react';

interface RuleDeactivateConfirmModalProps {
  isOpen: boolean;
  ruleName: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const RuleDeactivateConfirmModal: React.FC<RuleDeactivateConfirmModalProps> = ({
  isOpen,
  ruleName,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden text-xs">
        {/* Header */}
        <div className="px-5 py-4 bg-amber-500 text-white flex justify-between items-center">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-950 shrink-0" />
            <h3 className="font-extrabold text-sm text-slate-900">¿Desactivar regla automática?</h3>
          </div>
          <button onClick={onClose} className="text-slate-900 hover:text-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-3 text-slate-800">
          <p className="font-bold text-slate-900 text-xs">
            Regla: <span className="text-amber-900 font-extrabold">"{ruleName}"</span>
          </p>
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs leading-relaxed">
            Esta regla dejará de evaluar nuevas condiciones. Su configuración e historial se conservarán.
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold text-xs transition-all"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
          >
            <Power className="w-4 h-4" /> Desactivar regla
          </button>
        </div>
      </div>
    </div>
  );
};
