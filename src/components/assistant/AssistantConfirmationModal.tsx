import React from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight, XCircle } from 'lucide-react';
import { AssistantProposal } from '../../types/assistant';

interface AssistantConfirmationModalProps {
  proposal: AssistantProposal | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (proposal: AssistantProposal) => void;
  onDiscard: (proposal: AssistantProposal) => void;
}

export const AssistantConfirmationModal: React.FC<AssistantConfirmationModalProps> = ({
  proposal,
  isOpen,
  onClose,
  onConfirm,
  onDiscard,
}) => {
  if (!isOpen || !proposal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden space-y-0">
        
        {/* Modal Header */}
        <div className="p-4 bg-[#0E1B3A] text-white flex items-center justify-between border-b border-[#1D395D]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-[#F0DD00] rounded-xl border border-[#F0DD00]/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">Confirmación Humana Requerida</h3>
              <p className="text-[11px] text-slate-300">Validación de cambio administrativo sensible</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white bg-[#1D395D] hover:bg-[#2D4F7D] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-slate-800 text-xs">
          
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 flex items-start gap-2 text-[11px]">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              El Asistente SIAO ha generado esta propuesta. Por política de seguridad, ninguna acción sobre usuarios, roles, programas o reglas se aplica automáticamente sin tu confirmación explícita.
            </p>
          </div>

          {/* Proposal Summary Box */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Propuesta:</span>
              <h4 className="font-extrabold text-slate-900 text-sm">{proposal.title}</h4>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Registro Afectado:</span>
              <div className="p-2 bg-white rounded-xl border border-slate-200 font-mono text-slate-800 text-[11px] font-bold">
                {proposal.affectedRecord}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-rose-800 uppercase block">Valor Actual:</span>
                <p className="text-slate-800 font-medium whitespace-pre-wrap">{proposal.currentValue}</p>
              </div>

              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block flex items-center gap-1">
                  Valor Propuesto
                  <ArrowRight className="w-3 h-3 text-emerald-600" />
                </span>
                <p className="text-slate-900 font-bold whitespace-pre-wrap">{proposal.proposedValue}</p>
              </div>
            </div>

            <div className="space-y-1 pt-1 border-t border-slate-200">
              <p className="text-slate-700">
                <strong>Justificación Técnica:</strong> {proposal.reason}
              </p>
              <p className="text-[#1D395D] font-bold">
                <strong>Consecuencias del Cambio:</strong> {proposal.consequences}
              </p>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onDiscard(proposal);
              onClose();
            }}
            className="px-4 py-2 bg-white hover:bg-slate-200 text-slate-700 font-bold rounded-2xl border border-slate-300 text-xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <XCircle className="w-4 h-4 text-slate-500" />
            Descartar Propuesta
          </button>

          <button
            onClick={() => {
              onConfirm(proposal);
              onClose();
            }}
            className="px-5 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-extrabold rounded-2xl text-xs shadow-md transition-all cursor-pointer flex items-center gap-2 border border-indigo-400/40 active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" />
            Confirmar y Aplicar Cambio
          </button>
        </div>

      </div>
    </div>
  );
};
