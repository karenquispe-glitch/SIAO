import React from 'react';
import { Sparkles, Bot } from 'lucide-react';

interface AdminAssistantButtonProps {
  onClick: () => void;
  isOpen: boolean;
  hasSuggestions?: boolean;
  suggestionCount?: number;
  isEnabled?: boolean;
}

export const AdminAssistantButton: React.FC<AdminAssistantButtonProps> = ({
  onClick,
  isOpen,
  hasSuggestions = true,
  suggestionCount = 3,
  isEnabled = true,
}) => {
  if (!isEnabled || isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 animate-bounce-subtle">
      {/* Small suggestion badge tag */}
      {hasSuggestions && (
        <span className="hidden md:flex items-center gap-1 px-2.5 py-1 bg-[#F0DD00] text-[#0E1B3A] font-extrabold text-[10px] rounded-full shadow-md border border-[#0E1B3A]/20 animate-pulse">
          <Sparkles className="w-3 h-3 fill-[#0E1B3A]" />
          {suggestionCount} sugerencias disponibles
        </span>
      )}

      {/* Main Floating Button */}
      <button
        onClick={onClick}
        className="group relative px-4 py-3 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-extrabold text-xs rounded-2xl shadow-2xl border-2 border-[#F0DD00]/40 transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center gap-2.5 cursor-pointer"
        title="Abrir Asistente Inteligente SIAO"
      >
        <div className="w-7 h-7 rounded-xl bg-[#1D395D] group-hover:bg-[#0E1B3A] text-[#F0DD00] flex items-center justify-center border border-[#F0DD00]/30 shadow-inner">
          <Bot className="w-4 h-4" />
        </div>

        <span className="tracking-wide text-white font-bold hidden sm:inline">
          Asistente SIAO
        </span>

        <Sparkles className="w-4 h-4 text-[#F0DD00] fill-[#F0DD00]" />

        {/* Pulse Dot */}
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        </span>
      </button>
    </div>
  );
};
