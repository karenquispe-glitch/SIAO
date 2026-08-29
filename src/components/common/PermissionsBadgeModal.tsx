import React from 'react';
import { X, ShieldCheck, Lock, CheckCircle2, ShieldAlert } from 'lucide-react';

interface PermissionsBadgeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PermissionsBadgeModal: React.FC<PermissionsBadgeModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const permissions = [
    { code: 'gerencia.dashboard.ver', label: 'Ver Dashboard Ejecutivo General', status: 'Otorgado' },
    { code: 'gerencia.indicadores.ver', label: 'Consultar Indicadores KPI Institucionales', status: 'Otorgado' },
    { code: 'gerencia.admisiones.ver', label: 'Ver Dashboard y Embudo de Admisiones', status: 'Otorgado' },
    { code: 'gerencia.academico.ver', label: 'Ver Dashboard y Riesgos Académicos', status: 'Otorgado' },
    { code: 'gerencia.financiero.ver', label: 'Ver Estado Financiero y Mora (Siga ERP)', status: 'Otorgado' },
    { code: 'gerencia.documental.ver', label: 'Ver Estado de Trámites Documentales', status: 'Otorgado' },
    { code: 'gerencia.tareas.ver', label: 'Ver Productividad y Carga de Trabajo', status: 'Otorgado' },
    { code: 'gerencia.riesgos.ver', label: 'Ver Algoritmo de Predicción de Deserción', status: 'Otorgado' },
    { code: 'gerencia.alertas.ver', label: 'Ver Alertas Estratégicas Institucionales', status: 'Otorgado' },
    { code: 'gerencia.reportes.generar', label: 'Generar Reportes Ejecutivos', status: 'Otorgado' },
    { code: 'gerencia.reportes.exportar', label: 'Exportar Reportes (PDF, Excel)', status: 'Otorgado' },
    { code: 'gerencia.asistente.usar', label: 'Interactuar con Asistente Gerencial IA', status: 'Otorgado' },
    { code: 'gerencia.detalles.ver', label: 'Ver Registros de Detalle y Expedientes 360°', status: 'Otorgado' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Matriz de Permisos de Gerencia</h2>
              <p className="text-xs text-slate-400">Perfil: Gerente General / Director Institucional</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice */}
        <div className="p-4 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-start gap-2">
          <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Regla de Seguridad Institucional SIAO:</strong> El perfil Gerencia no otorga permisos de modificación operativa (edición de notas, cobro directo de cajas, alteración de expedientes). El módulo opera en modo de supervisión estratégica.
          </div>
        </div>

        {/* Permissions List */}
        <div className="p-5 overflow-y-auto max-h-[60vh] space-y-2">
          {permissions.map((p, i) => (
            <div key={i} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 text-xs">
              <div>
                <span className="font-semibold text-slate-900 block">{p.label}</span>
                <span className="font-mono text-[10px] text-slate-500">{p.code}</span>
              </div>
              <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {p.status}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>
  );
};
