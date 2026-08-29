import React from 'react';
import { HelpCircle } from 'lucide-react';

interface AssistantQuickActionsProps {
  questions: string[];
  onSelectQuestion: (q: string) => void;
  disabled?: boolean;
}

export const AssistantQuickActions: React.FC<AssistantQuickActionsProps> = ({
  questions,
  onSelectQuestion,
  disabled = false,
}) => {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="p-3 bg-slate-100/80 border-t border-slate-200 space-y-1.5">
      <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <HelpCircle className="w-3 h-3 text-[#0E1B3A]" />
        <span>Consultas rápidas del contexto:</span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {questions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onSelectQuestion(q)}
            disabled={disabled}
            className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-[#0E1B3A] border border-indigo-200/80 hover:border-indigo-300 font-semibold text-[11px] rounded-lg shrink-0 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
};
