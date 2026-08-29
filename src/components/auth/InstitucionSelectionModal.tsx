import React, { useState } from 'react';
import { Building2, CheckCircle2, ChevronRight, ShieldCheck, ArrowRight } from 'lucide-react';

interface SedeOption {
  external_sede_id: string;
  name: string;
  city?: string;
  code?: string;
}

interface InstitucionSelectionModalProps {
  isOpen: boolean;
  userName: string;
  assignedSedes: SedeOption[];
  defaultSedeId: string;
  onConfirmSelection: (selectedSedeId: string) => void;
}

export const InstitucionSelectionModal: React.FC<InstitucionSelectionModalProps> = ({
  isOpen,
  userName,
  assignedSedes,
  defaultSedeId,
  onConfirmSelection,
}) => {
  const [selectedSedeId, setSelectedSedeId] = useState<string>(
    defaultSedeId || (assignedSedes.length > 0 ? assignedSedes[0].external_sede_id : 'SED-SCZ')
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSedeId) {
      onConfirmSelection(selectedSedeId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden transition-all">
        
        {/* Header Banner */}
        <div className="bg-[#1D395D] px-6 py-6 text-white relative">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm border border-white/15">
              <Building2 className="w-6 h-6 text-[#F0DD00]" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F0DD00] block">
                SIAO - Contexto Institucional
              </span>
              <h2 className="text-xl font-bold tracking-tight text-white">
                Bienvenido/a{userName ? `, ${userName}` : ''}
              </h2>
            </div>
          </div>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-sm text-slate-600 font-medium leading-relaxed">
            Selecciona la institución o convenio con la que trabajarás en esta sesión.
          </p>

          <div className="space-y-2">
            <label htmlFor="institucion-select" className="block text-xs font-bold uppercase tracking-wider text-[#1B2B44]">
              Institución o convenio <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="institucion-select"
                value={selectedSedeId}
                onChange={(e) => setSelectedSedeId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-[#1B2B44] focus:outline-none focus:ring-2 focus:ring-[#1D395D] focus:bg-white transition-all appearance-none pr-10 cursor-pointer shadow-sm"
              >
                {assignedSedes.map((sede) => (
                  <option key={sede.external_sede_id} value={sede.external_sede_id}>
                    {sede.name} {sede.city ? `(${sede.city})` : ''}
                  </option>
                ))}
              </select>
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                <ChevronRight className="w-4 h-4 rotate-90" />
              </div>
            </div>
          </div>

          {/* Additional Info Box */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Los datos, reportes y herramientas de la plataforma se adaptarán automáticamente al contexto seleccionado.
            </span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 px-5 bg-[#1D395D] hover:bg-[#162C48] text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.99]"
          >
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Notice Footer */}
          <p className="text-center text-xs text-slate-500 font-medium">
            Podrás cambiar esta selección desde la barra superior.
          </p>
        </form>
      </div>
    </div>
  );
};
