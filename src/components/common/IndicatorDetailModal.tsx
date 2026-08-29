import React from 'react';
import { 
  X, 
  Database, 
  Calendar, 
  Filter, 
  Layers, 
  UserCheck, 
  FileText, 
  ExternalLink,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { KPICardData, StudentRecord } from '../../types/management';

interface IndicatorDetailModalProps {
  kpi: KPICardData | null;
  isOpen: boolean;
  onClose: () => void;
  studentsList: StudentRecord[];
  onSelectStudent: (student: StudentRecord) => void;
}

export const IndicatorDetailModal: React.FC<IndicatorDetailModalProps> = ({
  kpi,
  isOpen,
  onClose,
  studentsList,
  onSelectStudent,
}) => {
  if (!isOpen || !kpi) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-start justify-between border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                Detalle de Indicador Institucional
              </span>
              <span className="text-xs text-slate-400">ID: {kpi.id}</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-100">{kpi.name}</h2>
            <p className="text-xs text-slate-300 mt-0.5">{kpi.explanation}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* Top Metric Cards Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Valor Actual</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{kpi.value}</div>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Variación Periodo</span>
              <div className={`text-lg font-bold mt-1 ${kpi.changePercentage >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {kpi.changePercentage > 0 ? `+${kpi.changePercentage}%` : `${kpi.changePercentage}%`} vs. anterior
              </div>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Fuente de Datos</span>
              <div className="text-xs font-semibold text-slate-800 mt-1 flex items-center gap-1">
                <Database className="w-3.5 h-3.5 text-indigo-500" />
                <span className="truncate">{kpi.dataSource}</span>
              </div>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Fecha de Cálculo</span>
              <div className="text-xs font-semibold text-slate-800 mt-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                <span>{kpi.lastCalculated}</span>
              </div>
            </div>
          </div>

          {/* Applied Filters Context */}
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4">
            <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wide flex items-center gap-1.5 mb-2">
              <Filter className="w-4 h-4 text-indigo-600" />
              Filtros que originaron este indicador
            </h4>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-white px-2.5 py-1 rounded-md border border-indigo-200 text-indigo-900 font-medium">
                Gestión: 2026-I
              </span>
              <span className="bg-white px-2.5 py-1 rounded-md border border-indigo-200 text-indigo-900 font-medium">
                Sede: Todas las Sedes
              </span>
              <span className="bg-white px-2.5 py-1 rounded-md border border-indigo-200 text-indigo-900 font-medium">
                Programa: Todos los Programas
              </span>
              <span className="bg-white px-2.5 py-1 rounded-md border border-indigo-200 text-indigo-900 font-medium">
                Estado: Activos / En Seguimiento
              </span>
            </div>
          </div>

          {/* Main Contributing Factors */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5 mb-3">
              <Layers className="w-4 h-4 text-indigo-600" />
              Factores Principales de Incidencia
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-700">1. Bajo rendimiento en evaluaciones parciales (GPA &lt; 11.0)</span>
                <span className="font-bold text-slate-900">42.5% de frecuencia</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-700">2. Inactividad en plataforma virtual por más de 10 días</span>
                <span className="font-bold text-slate-900">28.1% de frecuencia</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded-lg">
                <span className="font-medium text-slate-700">3. Mora o retraso en cuotas de pensión de enseñanza</span>
                <span className="font-bold text-slate-900">18.4% de frecuencia</span>
              </div>
            </div>
          </div>

          {/* Individual Records Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-indigo-600" />
                  Registros Individuales Relacionados ({studentsList.length})
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Haga clic en cualquier estudiante para abrir su Expediente 360° institucional.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3">Código</th>
                    <th className="p-3">Estudiante</th>
                    <th className="p-3">Programa</th>
                    <th className="p-3">Sede</th>
                    <th className="p-3">Promedio (GPA)</th>
                    <th className="p-3">Puntaje Riesgo</th>
                    <th className="p-3">Nivel Riesgo</th>
                    <th className="p-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {studentsList.map((st) => (
                    <tr 
                      key={st.id} 
                      onClick={() => onSelectStudent(st)}
                      className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                    >
                      <td className="p-3 font-mono text-indigo-700 font-semibold">{st.code}</td>
                      <td className="p-3 font-semibold text-slate-900">{st.fullName}</td>
                      <td className="p-3">{st.program}</td>
                      <td className="p-3">{st.campus}</td>
                      <td className="p-3 font-bold">{st.gpa} / 20</td>
                      <td className="p-3 font-bold">{st.riskScore} / 100</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                          st.riskLevel === 'Crítico' ? 'bg-red-100 text-red-800 border border-red-200' :
                          st.riskLevel === 'Alto' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                          st.riskLevel === 'Medio' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                          'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {st.riskLevel}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectStudent(st);
                          }}
                          className="px-2.5 py-1 text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md border border-indigo-200 transition-colors inline-flex items-center gap-1"
                        >
                          Expediente 360°
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span className="flex items-center gap-1 text-slate-500">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
            Acceso restringido a Gerencia Institucional (Modo Consulta)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors"
          >
            Cerrar Detalle
          </button>
        </div>

      </div>
    </div>
  );
};
