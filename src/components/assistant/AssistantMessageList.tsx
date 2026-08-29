import React, { useRef, useEffect } from 'react';
import { Loader2, Bot } from 'lucide-react';
import { AssistantMessageItem, AssistantProposal, AdminContextInfo } from '../../types/assistant';
import { AssistantMessage } from './AssistantMessage';
import { AssistantEmptyState } from './AssistantEmptyState';

interface AssistantMessageListProps {
  messages: AssistantMessageItem[];
  isLoading: boolean;
  context: AdminContextInfo;
  quickQuestions: string[];
  onConfirmProposal: (proposal: AssistantProposal) => void;
  onDiscardProposal: (proposal: AssistantProposal) => void;
  onReviewProposal: (proposal: AssistantProposal) => void;
  onSelectQuestion: (question: string) => void;
}

export const AssistantMessageList: React.FC<AssistantMessageListProps> = ({
  messages,
  isLoading,
  context,
  quickQuestions,
  onConfirmProposal,
  onDiscardProposal,
  onReviewProposal,
  onSelectQuestion,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-center">
        <AssistantEmptyState
          context={context}
          quickQuestions={quickQuestions}
          onSelectQuestion={onSelectQuestion}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-300">
      {messages.map((msg) => (
        <AssistantMessage
          key={msg.id}
          message={msg}
          onConfirmProposal={onConfirmProposal}
          onDiscardProposal={onDiscardProposal}
          onReviewProposal={onReviewProposal}
          onSelectSuggestion={onSelectQuestion}
        />
      ))}

      {/* Typing / Analyzing Animation */}
      {isLoading && (
        <div className="flex items-center gap-2.5 my-3 animate-pulse">
          <div className="w-7 h-7 rounded-xl bg-[#0E1B3A] text-[#F0DD00] border border-[#F0DD00]/30 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-2 text-xs text-slate-600 font-semibold">
            <Loader2 className="w-4 h-4 text-[#0E1B3A] animate-spin" />
            <span>Analizando información disponible...</span>
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};
