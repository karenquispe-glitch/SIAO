import React from 'react';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { RiskFactor, StudentRecord } from '../../types/management';
import { AlertTriangle } from 'lucide-react';

interface AcademicDashboardProps {
  riskFactors: RiskFactor[];
  students: StudentRecord[];
  onSelectStudent: (st: StudentRecord) => void;
  onNavigateDropoutRisk: () => void;
}

export const AcademicDashboard: React.FC<AcademicDashboardProps> = ({
  riskFactors,
  students,
  onSelectStudent,
  onNavigateDropoutRisk,
}) => {
  const riskEvolutionData = [
    { period: 'Ene 2026', bajo: 4100, medio: 160, alto: 45, critico: 15 },
    { period: 'Feb 2026', bajo: 4250, medio: 150, alto: 40, critico: 14 },
    { period: 'Mar 2026', bajo: 4400, medio: 155, alto: 38, critico: 12 },
    { period: 'Abr 2026', bajo: 4520, medio: 148, alto: 35, critico: 10 },
    { period: 'May 2026', bajo: 4600, medio: 145, alto: 36, critico: 11 },
    { period: 'Jun 2026', bajo: 4620, medio: 155, alto: 34, critico: 9 },
    { period: 'Jul 2026', bajo: 4850, medio: 142, alto: 38, critico: 12 },
  ];

  const tutorshipsData = [
    { mes: 'Ene', programadas: 180, realizadas: 150, vencidas: 20, canceladas: 10 },
    { mes: 'Feb', programadas: 210, realizadas: 180, vencidas: 22, canceladas: 8 },
    { mes: 'Mar', programadas: 240, realizadas: 200, vencidas: 30, canceladas: 10 },
    { mes: 'Abr', programadas: 220, realizadas: 190, vencidas: 20, canceladas: 10 },
    { mes: 'May', programadas: 250, realizadas: 215, vencidas: 25, canceladas: 10 },
    { mes: 'Jun', programadas: 280, realizadas: 235, vencidas: 32, canceladas: 13 },
    { mes: 'Jul', programadas: 310, realizadas: 255, vencidas: 41, canceladas: 14 },
  ];

  return (
    <div className="space-y-6 select-none">
      
      {/* Header Banner */}
      <div className="bg-[#0E1B3A] text-white p-5 rounded-2xl border border-[#2D4F7D] shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block mb-1.5">
            Módulo Académico & Retención Estudiantil ESAM
          </span>
          <h2 className="text-xl font-black text-white">Seguimiento Académico y Factores de Riesgo</h2>
          <p className="text-xs text-[#D9E1EC] mt-0.5">
            Evaluación continua del rendimiento académico, intervenciones tutorales y monitoreo preventivo de deserción escolar.
          </p>
        </div>

        <button
          onClick={onNavigateDropoutRisk}
          className="px-4 py-2 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white border border-[#F0DD00] rounded-xl transition-all shadow active:scale-95 flex items-center gap-1.5"
        >
          <AlertTriangle className="w-4 h-4 text-[#F0DD00]" />
          Ver Algoritmo de Predicción
        </button>
      </div>

      {/* 5.1 & 5.2 Grid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 5.1 Estudiantes por nivel de riesgo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0E1B3A]">5.1 Estudiantes por Nivel de Riesgo</h3>
              <p className="text-xs text-[#5D6B82]">Distribución institucional de alumnos según nivel asignado</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
            <div className="p-2.5 bg-[#16A34A]/10 rounded-xl border border-[#16A34A]/30">
              <span className="text-[#16A34A] font-bold block">Bajo Riesgo</span>
              <strong className="text-lg font-black text-[#16A34A]">4,200</strong>
              <span className="text-[10px] text-[#5D6B82] block">86.6% del total</span>
            </div>
            <div className="p-2.5 bg-[#F59E0B]/10 rounded-xl border border-[#F59E0B]/30">
              <span className="text-[#F59E0B] font-bold block">Riesgo Medio</span>
              <strong className="text-lg font-black text-[#F59E0B]">142</strong>
              <span className="text-[10px] text-[#5D6B82] block">2.9% del total</span>
            </div>
            <div className="p-2.5 bg-[#2563EB]/10 rounded-xl border border-[#2563EB]/30">
              <span className="text-[#2563EB] font-bold block">Riesgo Alto</span>
              <strong className="text-lg font-black text-[#2563EB]">38</strong>
              <span className="text-[10px] text-[#5D6B82] block">0.78% del total</span>
            </div>
            <div className="p-2.5 bg-[#DC2626]/10 rounded-xl border border-[#DC2626]/30">
              <span className="text-[#DC2626] font-bold block">Riesgo Crítico</span>
              <strong className="text-lg font-black text-[#DC2626]">12</strong>
              <span className="text-[10px] text-[#5D6B82] block">0.25% del total</span>
            </div>
          </div>

          {/* List of High/Critical Risk Students preview */}
          <div className="pt-2">
            <h4 className="text-xs font-bold text-[#0E1B3A] mb-2">Estudiantes que requieren atención prioritaria:</h4>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {students.filter(s => s.riskLevel === 'Alto' || s.riskLevel === 'Crítico').map(st => (
                <div 
                  key={st.id}
                  onClick={() => onSelectStudent(st)}
                  className="p-2 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-lg flex items-center justify-between text-xs cursor-pointer transition-colors"
                >
                  <div>
                    <span className="font-bold text-[#0E1B3A]">{st.fullName}</span>
                    <span className="text-[#5D6B82] text-[11px] block">{st.program} • {st.campus}</span>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      st.riskLevel === 'Crítico' ? 'bg-[#DC2626]/10 text-[#DC2626]' : 'bg-[#F59E0B]/10 text-[#F59E0B]'
                    }`}>
                      {st.riskScore} pts ({st.riskLevel})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5.2 Evolución del riesgo de deserción */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">5.2 Evolución del Riesgo de Deserción</h3>
            <p className="text-xs text-[#5D6B82]">Comportamiento histórico mensual de niveles de riesgo</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={riskEvolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="period" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line type="monotone" dataKey="medio" name="Riesgo Medio" stroke="#F59E0B" strokeWidth={2} />
                <Line type="monotone" dataKey="alto" name="Riesgo Alto" stroke="#2563EB" strokeWidth={2.5} />
                <Line type="monotone" dataKey="critico" name="Riesgo Crítico" stroke="#DC2626" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 5.3 & 5.4 Grid Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 5.3 Principales factores de riesgo */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">5.3 Principales Factores de Riesgo Detectados</h3>
            <p className="text-xs text-[#5D6B82]">Frecuencia de factores desencadenantes en la población estudiantil</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={riskFactors}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis type="number" stroke="#5D6B82" fontSize={11} />
                <YAxis dataKey="factor" type="category" stroke="#5D6B82" fontSize={10} width={130} />
                <Tooltip />
                <Bar dataKey="studentCount" name="Estudiantes Afectados" fill="#1D395D" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5.5 Tutorías e intervenciones */}
        <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#0E1B3A]">5.5 Tutorías e Intervenciones Psicopedagógicas</h3>
            <p className="text-xs text-[#5D6B82]">Monitoreo de citas programadas, realizadas, canceladas y vencidas</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tutorshipsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" />
                <XAxis dataKey="mes" stroke="#5D6B82" fontSize={11} />
                <YAxis stroke="#5D6B82" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="programadas" name="Programadas" fill="#1D395D" />
                <Bar dataKey="realizadas" name="Realizadas" fill="#16A34A" />
                <Bar dataKey="vencidas" name="Vencidas" fill="#DC2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
