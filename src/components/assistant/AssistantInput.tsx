import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface AssistantInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const AssistantInput: React.FC<AssistantInputProps> = ({
  onSend,
  disabled = false,
  placeholder = 'Escribe tu consulta o instrucción...',
}) => {
  const [text, setText] = useState<string>('');

  const handleSend = () => {
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-3 bg-white border-t border-slate-200">
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-2xl p-1.5 focus-within:ring-2 focus-within:ring-[#0E1B3A]/30 focus-within:border-[#0E1B3A] transition-all shadow-inner">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-none disabled:opacity-50"
        />

        <button
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="p-2 bg-[#0E1B3A] hover:bg-[#1D395D] disabled:bg-slate-300 text-white disabled:text-slate-500 rounded-xl transition-all shadow cursor-pointer disabled:cursor-not-allowed shrink-0 active:scale-95"
          title="Enviar consulta al Asistente"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-[9.5px] text-slate-400 font-medium text-center pt-1.5 flex items-center justify-center gap-1">
        <Sparkles className="w-2.5 h-2.5 text-[#0E1B3A]" />
        Asistente Contextual SIAO • Requiere confirmación humana para cambios
      </p>
    </div>
  );
};
