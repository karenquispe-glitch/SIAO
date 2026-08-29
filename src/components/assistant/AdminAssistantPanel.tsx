import React, { useState, useEffect } from 'react';
import { AdminContextInfo, AssistantMessageItem, AssistantProposal } from '../../types/assistant';
import { AdminAssistantService } from '../../services/assistant/AdminAssistantService';
import { getQuickQuestions } from '../../data/mockAssistantSuggestions';

import { AssistantHeader } from './AssistantHeader';
import { AssistantMessageList } from './AssistantMessageList';
import { AssistantQuickActions } from './AssistantQuickActions';
import { AssistantInput } from './AssistantInput';
import { AssistantConfirmationModal } from './AssistantConfirmationModal';

interface AdminAssistantPanelProps {
  isOpen: boolean;
  onClose: () => void;
  context: AdminContextInfo;
  userEmail?: string;
  userRole?: string;
  onApplyProposalAction?: (proposal: AssistantProposal) => void;
}

export const AdminAssistantPanel: React.FC<AdminAssistantPanelProps> = ({
  isOpen,
  onClose,
  context,
  userEmail = 'karen.quispe@esam.edu.bo',
  userRole = 'administrador',
  onApplyProposalAction,
}) => {
  if (!isOpen) return null;

  const [messages, setMessages] = useState<AssistantMessageItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // Proposal Confirmation Modal State
  const [activeProposalModal, setActiveProposalModal] = useState<AssistantProposal | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Quick Questions for current context
  const quickQuestions = getQuickQuestions(context.code);

  // Clear messages when active sede changes to guarantee security isolation
  useEffect(() => {
    const savedSedeKey = `siao_assistant_messages_${context.activeSedeId}`;
    try {
      const saved = localStorage.getItem(savedSedeKey);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
    }
  }, [context.activeSedeId]);

  // Persist messages per sede
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(`siao_assistant_messages_${context.activeSedeId}`, JSON.stringify(messages));
      } catch (e) {
        console.warn('Could not save assistant conversation:', e);
      }
    }
  }, [messages, context.activeSedeId]);

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;

    // Add user message
    const userMsg: AssistantMessageItem = {
      id: `USER-${Date.now()}`,
      sender: 'user',
      text: promptText,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const assistantResponse = await AdminAssistantService.sendMessage(
        context,
        promptText,
        userEmail,
        userRole
      );

      setMessages((prev) => [...prev, assistantResponse]);
    } catch (err) {
      console.error('Error in Admin Assistant service:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `ERR-${Date.now()}`,
          sender: 'assistant',
          text: 'Disculpe, ocurrió una interrupción al analizar la información. Intente nuevamente.',
          responseType: 'error',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([]);
    localStorage.removeItem(`siao_assistant_messages_${context.activeSedeId}`);
  };

  // Proposal Handlers
  const handleReviewProposal = (proposal: AssistantProposal) => {
    setActiveProposalModal(proposal);
    setIsModalOpen(true);
  };

  const handleConfirmProposal = (proposal: AssistantProposal) => {
    // Mark proposal as confirmed in messages
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.proposal && msg.proposal.id === proposal.id) {
          return {
            ...msg,
            proposal: { ...msg.proposal, status: 'confirmed' },
          };
        }
        return msg;
      })
    );

    // Trigger parent callback to execute mock change if provided
    if (onApplyProposalAction) {
      onApplyProposalAction(proposal);
    }
  };

  const handleDiscardProposal = (proposal: AssistantProposal) => {
    // Mark proposal as discarded in messages
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.proposal && msg.proposal.id === proposal.id) {
          return {
            ...msg,
            proposal: { ...msg.proposal, status: 'discarded' },
          };
        }
        return msg;
      })
    );
  };

  return (
    <>
      <div className="fixed inset-y-0 right-0 z-50 w-full md:w-[460px] bg-[#F8FAFC] shadow-2xl flex flex-col border-l border-slate-300 animate-slide-left select-none">
        {/* Header */}
        <AssistantHeader
          context={context}
          onClose={onClose}
          onClearHistory={handleClearHistory}
        />

        {/* Message List */}
        <AssistantMessageList
          messages={messages}
          isLoading={isLoading}
          context={context}
          quickQuestions={quickQuestions}
          onConfirmProposal={handleReviewProposal}
          onDiscardProposal={handleDiscardProposal}
          onReviewProposal={handleReviewProposal}
          onSelectQuestion={handleSendPrompt}
        />

        {/* Quick Context Chips */}
        {messages.length > 0 && (
          <AssistantQuickActions
            questions={quickQuestions}
            onSelectQuestion={handleSendPrompt}
            disabled={isLoading}
          />
        )}

        {/* Input Bar */}
        <AssistantInput
          onSend={handleSendPrompt}
          disabled={isLoading}
        />
      </div>

      {/* Confirmation Modal */}
      <AssistantConfirmationModal
        proposal={activeProposalModal}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmProposal}
        onDiscard={handleDiscardProposal}
      />
    </>
  );
};
