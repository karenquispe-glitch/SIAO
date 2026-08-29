import React from 'react';
import { X, ArrowLeftRight, TrendingUp, TrendingDown, Minus, CheckCircle2 } from 'lucide-react';

interface PeriodComparatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PeriodComparatorModal: React.FC<PeriodComparatorModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const comparisons = [
    {
      metric: 'Total Estudiantes Activos',
      current: '4,850',
      previous: '4,620',
      diff: '+230 (+4.98%)',
      isPositive: true,
      category: 'Académico',
    },
    {
      metric: 'Nuevas Admisiones',
      current: '820',
      previous: '750',
      diff: '+70 (+9.33%)',
      isPositive: true,
      category: 'Admisiones',
    },
    {
      metric: 'Tasa de Conversión Prospectos',
      current: '28.5%',
      previous: '26.1%',
      diff: '+2.4% abs',
      isPositive: true,
      category: 'Admisiones',
    },
    {
      metric: 'Riesgo Alto de Deserción',
      current: '38 casos',
      previous: '34 casos',
      diff: '+4 casos (+11.76%)',
      isPositive: false, // Increase in risk is BAD
      category: 'Académico',
    },
    {
      metric: 'Monto Pendiente de Mora',
      current: 'Bs 248,500',
      previous: 'Bs 220,100',
      diff: '+Bs 28,400 (+12.9%)',
      isPositive: false,
      category: 'Financiero',
    },
    {
      metric: 'Documentos Pendientes',
      current: '184',
      previous: '210',
      diff: '-26 (-12.38%)',
      isPositive: true, // Decrease in pending docs is GOOD
      category: 'Documental',
    },
    {
      metric: 'Tiempo Promedio de Admisión',
      current: '4.2 días',
      previous: '5.1 días',
      diff: '-0.9 días (-17.65%)',
      isPositive: true, // Shorter admission time is GOOD
      category: 'Admisiones',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300">
              <ArrowLeftRight className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Comparativa de Periodos Institucionales</h2>
              <p className="text-xs text-slate-400">Comparando Gestión 2026-I vs. Gestión 2025-II</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              <strong>Análisis Comparativo Automatizado:</strong> Los valores reflejan la variación consolidada de los indicadores clave para la toma de decisiones gerenciales.
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th className="p-3">Indicador Institucional</th>
                  <th className="p-3 text-center">Gestión 2025-II (Anterior)</th>
                  <th className="p-3 text-center">Gestión 2026-I (Actual)</th>
                  <th className="p-3 text-right">Variación / Tendencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisons.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-semibold text-slate-900">
                      {c.metric}
                      <span className="block text-[10px] text-slate-400 font-normal">{c.category}</span>
                    </td>
                    <td className="p-3 text-center font-mono text-slate-600">{c.previous}</td>
                    <td className="p-3 text-center font-mono font-bold text-slate-900">{c.current}</td>
                    <td className="p-3 text-right font-bold">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                        c.isPositive
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}>
                        {c.isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {c.diff}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors"
          >
            Cerrar Comparativa
          </button>
        </div>

      </div>
    </div>
  );
};
