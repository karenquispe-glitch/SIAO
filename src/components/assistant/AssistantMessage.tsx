import React from 'react';
import { Bot, User, AlertTriangle, CheckCircle2, Sparkles, Sliders } from 'lucide-react';
import { AssistantMessageItem, AssistantProposal } from '../../types/assistant';
import { AssistantProposalCard } from './AssistantProposalCard';

interface AssistantMessageProps {
  message: AssistantMessageItem;
  onConfirmProposal: (proposal: AssistantProposal) => void;
  onDiscardProposal: (proposal: AssistantProposal) => void;
  onReviewProposal: (proposal: AssistantProposal) => void;
  onSelectSuggestion?: (sug: string) => void;
}

export const AssistantMessage: React.FC<AssistantMessageProps> = ({
  message,
  onConfirmProposal,
  onDiscardProposal,
  onReviewProposal,
  onSelectSuggestion,
}) => {
  const isUser = message.sender === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end my-2">
        <div className="max-w-[85%] bg-[#0E1B3A] text-white p-3 rounded-2xl rounded-tr-xs shadow-sm space-y-1 text-xs">
          <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
          <span className="text-[9px] text-slate-300 font-mono block text-right">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    );
  }

  // Assistant Response Badges Map
  const BADGE_MAP: Record<string, { label: string; style: string }> = {
    explanation: { label: 'Explicación', style: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
    summary: { label: 'Resumen Diagnóstico', style: 'bg-slate-100 text-slate-800 border-slate-300' },
    warning: { label: 'Advertencia de Riesgo', style: 'bg-rose-100 text-rose-900 border-rose-300' },
    recommendation: { label: 'Recomendación Técnica', style: 'bg-amber-100 text-amber-900 border-amber-300' },
    proposal: { label: 'Propuesta de Cambio', style: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    error: { label: 'Restricción de Seguridad', style: 'bg-red-100 text-red-900 border-red-300' },
  };

  const badge = message.responseType ? BADGE_MAP[message.responseType] : null;

  return (
    <div className="flex items-start gap-2.5 my-3">
      {/* Bot Avatar */}
      <div className="w-7 h-7 rounded-xl bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center shrink-0 mt-1 shadow-sm">
        <Bot className="w-4 h-4" />
      </div>

      <div className="max-w-[88%] space-y-2">
        {/* Main Text Bubble */}
        <div className="bg-white p-3.5 rounded-2xl rounded-tl-xs border border-slate-200/90 shadow-sm space-y-2 text-xs text-slate-800 leading-relaxed">
          
          {badge && (
            <span className={`inline-block px-2 py-0.5 text-[9px] font-extrabold rounded-md border ${badge.style} uppercase tracking-wider mb-1`}>
              {badge.label}
            </span>
          )}

          <p className="whitespace-pre-wrap">{message.text}</p>

          {/* Warnings List */}
          {message.warnings && message.warnings.length > 0 && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1 text-rose-900 text-[11px] font-medium">
              {message.warnings.map((w, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* Timestamp */}
          <span className="text-[9px] text-slate-400 font-mono block text-right">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Structured Proposal Card if available */}
        {message.proposal && (
          <AssistantProposalCard
            proposal={message.proposal}
            onConfirm={onConfirmProposal}
            onDiscard={onDiscardProposal}
            onReview={onReviewProposal}
          />
        )}

        {/* Suggestions Chips */}
        {message.suggestions && message.suggestions.length > 0 && onSelectSuggestion && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.suggestions.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => onSelectSuggestion(sug)}
                className="px-2.5 py-1 bg-indigo-50/80 hover:bg-indigo-100 text-[#0E1B3A] border border-indigo-200 font-bold text-[10.5px] rounded-lg transition-all cursor-pointer"
              >
                {sug}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
