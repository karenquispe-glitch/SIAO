import React from 'react';
import { Sliders, CheckCircle2, XCircle, ArrowRight, AlertCircle, FileText } from 'lucide-react';
import { AssistantProposal } from '../../types/assistant';

interface AssistantProposalCardProps {
  proposal: AssistantProposal;
  onConfirm: (proposal: AssistantProposal) => void;
  onDiscard: (proposal: AssistantProposal) => void;
  onReview: (proposal: AssistantProposal) => void;
}

export const AssistantProposalCard: React.FC<AssistantProposalCardProps> = ({
  proposal,
  onConfirm,
  onDiscard,
  onReview,
}) => {
  const isPending = proposal.status === 'pending';
  const isConfirmed = proposal.status === 'confirmed';
  const isDiscarded = proposal.status === 'discarded';

  return (
    <div className="p-3.5 my-2 bg-gradient-to-br from-indigo-50/90 to-white border-2 border-indigo-200 rounded-2xl space-y-2.5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-indigo-100 pb-2">
        <div className="flex items-start gap-2">
          <div className="p-1.5 bg-[#0E1B3A] text-[#F0DD00] rounded-xl shrink-0 mt-0.5">
            <Sliders className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-indigo-900 uppercase tracking-wider block">
              Propuesta de Cambio Estructurada
            </span>
            <h5 className="font-extrabold text-slate-900 text-xs leading-tight">{proposal.title}</h5>
          </div>
        </div>

        {/* Status Tag */}
        {isConfirmed && (
          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full font-extrabold text-[9px] flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Confirmado
          </span>
        )}

        {isDiscarded && (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-300 rounded-full font-extrabold text-[9px] flex items-center gap-1 shrink-0">
            <XCircle className="w-3 h-3" />
            Descartado
          </span>
        )}

        {isPending && (
          <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-full font-extrabold text-[9px] flex items-center gap-1 shrink-0 animate-pulse">
            <AlertCircle className="w-3 h-3" />
            Pendiente
          </span>
        )}
      </div>

      {/* Affected Record & Changes Comparison */}
      <div className="space-y-1.5 text-[11px]">
        <div className="p-2 bg-white rounded-xl border border-slate-200/80 space-y-1">
          <span className="text-slate-500 font-bold block text-[10px]">Registro Afectado:</span>
          <strong className="text-slate-800 font-mono text-[11px] block">{proposal.affectedRecord}</strong>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-rose-50/70 border border-rose-200/60 rounded-xl space-y-0.5">
            <span className="text-rose-700 font-bold text-[10px] block">Valor Actual:</span>
            <span className="text-slate-700 whitespace-pre-wrap leading-tight block text-[10.5px]">
              {proposal.currentValue}
            </span>
          </div>

          <div className="p-2 bg-emerald-50/70 border border-emerald-200/60 rounded-xl space-y-0.5">
            <span className="text-emerald-800 font-bold text-[10px] block flex items-center gap-1">
              Valor Propuesto
              <ArrowRight className="w-3 h-3 text-emerald-600" />
            </span>
            <span className="text-slate-900 font-semibold whitespace-pre-wrap leading-tight block text-[10.5px]">
              {proposal.proposedValue}
            </span>
          </div>
        </div>

        {/* Reason & Consequences */}
        <div className="p-2 bg-slate-50 rounded-xl border border-slate-200/60 space-y-1 text-[10.5px]">
          <p className="text-slate-700">
            <strong>Motivo:</strong> {proposal.reason}
          </p>
          <p className="text-indigo-900 font-medium border-t border-slate-200/60 pt-1">
            <strong>Consecuencias:</strong> {proposal.consequences}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      {isPending && (
        <div className="pt-1 flex items-center justify-end gap-2 border-t border-indigo-100">
          <button
            onClick={() => onDiscard(proposal)}
            className="px-2.5 py-1.2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs transition-all cursor-pointer active:scale-95"
          >
            Descartar
          </button>

          <button
            onClick={() => onReview(proposal)}
            className="px-2.5 py-1.2 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 font-bold rounded-xl text-xs transition-all cursor-pointer active:scale-95 flex items-center gap-1"
          >
            <FileText className="w-3 h-3" />
            Revisar
          </button>

          <button
            onClick={() => onConfirm(proposal)}
            className="px-3 py-1.2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold rounded-xl text-xs shadow transition-all cursor-pointer active:scale-95 flex items-center gap-1 border border-indigo-400/40"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#F0DD00]" />
            Confirmar
          </button>
        </div>
      )}
    </div>
  );
};
