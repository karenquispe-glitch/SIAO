import React from 'react';
import { Bot, Sparkles, HelpCircle } from 'lucide-react';
import { AdminContextInfo } from '../../types/assistant';
import { getInitialContextMessage } from '../../services/assistant/assistantContextService';

interface AssistantEmptyStateProps {
  context: AdminContextInfo;
  quickQuestions: string[];
  onSelectQuestion: (question: string) => void;
}

export const AssistantEmptyState: React.FC<AssistantEmptyStateProps> = ({
  context,
  quickQuestions,
  onSelectQuestion,
}) => {
  const initialMessage = getInitialContextMessage(context);

  return (
    <div className="flex flex-col items-center text-center p-5 space-y-4 my-auto">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0E1B3A] to-[#1D395D] text-[#F0DD00] border border-[#F0DD00]/40 flex items-center justify-center shadow-lg animate-bounce-short">
        <Bot className="w-6 h-6" />
      </div>

      <div className="space-y-1.5 max-w-sm">
        <h4 className="font-extrabold text-slate-900 text-sm flex items-center justify-center gap-1.5">
          Asistente de Configuración SIAO
          <Sparkles className="w-4 h-4 text-[#F0DD00] fill-[#F0DD00]" />
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed font-medium bg-slate-50 p-3 rounded-2xl border border-slate-200/80 shadow-sm">
          "{initialMessage}"
        </p>
      </div>

      {quickQuestions.length > 0 && (
        <div className="w-full pt-2 space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block flex items-center justify-center gap-1">
            <HelpCircle className="w-3 h-3 text-[#0E1B3A]" />
            Preguntas recomendadas para {context.displayName}:
          </span>
          <div className="flex flex-wrap gap-2 justify-center">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => onSelectQuestion(q)}
                className="px-3 py-1.5 bg-white hover:bg-indigo-50/80 text-[#0E1B3A] border border-indigo-200 hover:border-indigo-400 font-semibold text-xs rounded-xl shadow-sm transition-all hover:shadow text-left cursor-pointer active:scale-95"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
