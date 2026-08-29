import React from 'react';
import { X, Sparkles, MapPin, Layers, RefreshCw } from 'lucide-react';
import { AdminContextInfo } from '../../types/assistant';

interface AssistantHeaderProps {
  context: AdminContextInfo;
  onClose: () => void;
  onClearHistory: () => void;
}

export const AssistantHeader: React.FC<AssistantHeaderProps> = ({
  context,
  onClose,
  onClearHistory,
}) => {
  return (
    <div className="p-4 bg-[#0E1B3A] text-white flex flex-col gap-2.5 border-b border-[#1D395D] shadow-md">
      {/* Top row: Title, role badge & close button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1D395D] to-[#0E1B3A] border border-[#F0DD00]/30 flex items-center justify-center text-[#F0DD00] shadow-inner">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              Asistente SIAO
              <span className="px-2 py-0.5 text-[9px] font-extrabold bg-[#F0DD00] text-[#0E1B3A] rounded-md uppercase tracking-wider">
                Administrador
              </span>
            </h3>
            <p className="text-[11px] text-slate-300 font-medium flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#F0DD00]" />
              {context.activeSedeName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onClearHistory}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-[#1D395D] rounded-lg transition-colors text-[10px] font-medium flex items-center gap-1 cursor-pointer"
            title="Limpiar conversación actual"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Limpiar</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white bg-[#1D395D] hover:bg-[#2D4F7D] rounded-lg transition-colors cursor-pointer"
            aria-label="Cerrar asistente"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Context banner */}
      <div className="px-3 py-1.5 bg-[#1D395D]/80 rounded-xl border border-indigo-400/20 text-[11px] flex flex-wrap items-center justify-between gap-1.5 text-slate-200">
        <div className="flex items-center gap-1.5 font-medium">
          <Layers className="w-3.5 h-3.5 text-[#F0DD00]" />
          <span>Contexto: <strong className="text-white">{context.displayName}</strong></span>
        </div>

        {context.selectedRecordName && (
          <span className="px-2 py-0.5 bg-indigo-950/80 text-indigo-200 rounded font-mono text-[10px] border border-indigo-500/30 truncate max-w-[200px]">
            {context.selectedRecordName}
          </span>
        )}
      </div>
    </div>
  );
};
