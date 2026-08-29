import React from 'react';
import { Sparkles, Bot } from 'lucide-react';

interface GerenciaAssistantButtonProps {
  onClick: () => void;
  isOpen: boolean;
  roleCode?: string;
}

export const GerenciaAssistantButton: React.FC<GerenciaAssistantButtonProps> = ({
  onClick,
  isOpen,
  roleCode = 'gerencia',
}) => {
  if (isOpen) return null;

  const isAdmisiones = roleCode === 'admisiones';

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 animate-bounce-subtle">
      {/* Small Contextual Badge Tag */}
      <span className="hidden md:flex items-center gap-1.5 px-3 py-1 bg-[#F0DD00] text-[#0E1B3A] font-extrabold text-[11px] rounded-full shadow-lg border border-[#0E1B3A]/20">
        <Sparkles className="w-3.5 h-3.5 fill-[#0E1B3A]" />
        {isAdmisiones ? 'Operaciones Admisiones SIAO' : 'Análisis de Gerencia SIAO'}
      </span>

      {/* Main Floating Button */}
      <button
        onClick={onClick}
        className="group relative px-4 py-3 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-black text-xs rounded-2xl shadow-2xl border-2 border-[#F0DD00]/50 transition-all duration-200 transform hover:scale-105 active:scale-95 flex items-center gap-2.5 cursor-pointer"
        title="Abrir Asistente Flotante Contextual SIAO"
      >
        <div className="w-7 h-7 rounded-xl bg-[#1D395D] group-hover:bg-[#0E1B3A] text-[#F0DD00] flex items-center justify-center border border-[#F0DD00]/30 shadow-inner">
          <Bot className="w-4 h-4" />
        </div>

        <span className="tracking-wide text-white font-extrabold hidden sm:inline">
          Asistente SIAO
        </span>

        <Sparkles className="w-4 h-4 text-[#F0DD00] fill-[#F0DD00]" />

        {/* Pulse Indicator Dot */}
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-white rounded-full">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        </span>
      </button>
    </div>
  );
};
