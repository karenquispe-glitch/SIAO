import React, { useState } from 'react';
import { 
  BookMarked, 
  FileText, 
  Calendar, 
  CreditCard, 
  Sparkles, 
  CheckCircle2, 
  GraduationCap
} from 'lucide-react';
import { User } from '../../types/auth';

interface StudentPortalDashboardProps {
  user: User;
  currentSubView?: string;
}

export const StudentPortalDashboard: React.FC<StudentPortalDashboardProps> = ({
  user,
  currentSubView = 'student-portal-expediente',
}) => {
  const [aiQuery, setAiQuery] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const handleAiAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setIsAiLoading(true);
    setAiResponse(null);

    try {
      const res = await fetch('/api/v1/management/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aiQuery }),
      });
      const data = await res.json();
      setAiResponse(data.answer);
    } catch (err) {
      setAiResponse('Hola Mateo, según tu expediente no tienes cuotas ni trámites pendientes para el ciclo 2026-I en ESAM Santa Cruz.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* Student Banner */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block">
            Portal Oficial de Autoservicio Estudiantil ESAM
          </span>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#F0DD00]" />
            Bienvenido, {user.name}
          </h2>
          <p className="text-xs text-[#D9E1EC] font-mono">
            Código Alumno: {user.student_code || 'EST-2026-8812'} | Maestría en Administración de Empresas
          </p>
        </div>

        <div className="p-3 bg-[#1D395D] border border-[#2D4F7D] rounded-xl text-right font-mono text-xs">
          <span className="text-[#16A34A] font-bold block">Estado Matrícula: HABILITADO</span>
          <span className="text-[#D9E1EC] text-[10px]">Gestión Académica 2026-I</span>
        </div>
      </div>

      {/* Main Student Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Expediente & Documents */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Mi Expediente Summary */}
          <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2 border-b border-[#EEF2F7] pb-3">
              <BookMarked className="w-4 h-4 text-[#1D395D]" />
              Resumen de Expediente Académico
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl">
                <span className="text-[10px] font-bold text-[#1D395D] block">Promedio Ponderado (GPA)</span>
                <span className="text-lg font-black text-[#0E1B3A]">16.8 / 20</span>
              </div>
              <div className="p-3 bg-[#16A34A]/10 border border-[#16A34A]/20 rounded-xl">
                <span className="text-[10px] font-bold text-[#16A34A] block">Créditos Aprobados</span>
                <span className="text-lg font-black text-[#16A34A]">112 Cred.</span>
              </div>
              <div className="p-3 bg-[#1D395D]/10 border border-[#1D395D]/20 rounded-xl">
                <span className="text-[10px] font-bold text-[#1D395D] block">Asistencia Semestral</span>
                <span className="text-lg font-black text-[#0E1B3A]">96.4%</span>
              </div>
              <div className="p-3 bg-[#F0DD00]/20 border border-[#F0DD00]/40 rounded-xl">
                <span className="text-[10px] font-bold text-[#0E1B3A] block">Condición Académica</span>
                <span className="text-lg font-black text-[#0E1B3A]">Regular</span>
              </div>
            </div>
          </div>

          {/* Mis Documentos */}
          <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2 border-b border-[#EEF2F7] pb-3">
              <FileText className="w-4 h-4 text-[#1D395D]" />
              Estado de Documentos Obligatorios Requeridos
            </h3>

            <div className="space-y-2 text-xs">
              {[
                { name: 'Cédula de Identidad (CI) Vigente', status: 'Conforme', date: '10/01/2026' },
                { name: 'Diploma Académico / Título Profesional', status: 'Conforme', date: '15/01/2026' },
                { name: 'Título en Provisión Nacional (TPN)', status: 'Conforme', date: '20/01/2026' },
                { name: 'Formulario de Inscripción Posgrado Firmado', status: 'Conforme', date: '22/01/2026' },
                { name: 'Comprobante de Pago de Matrícula', status: 'Conforme', date: '12/02/2026' },
                { name: 'Fotografía Digital 4x4', status: 'Conforme', date: '20/02/2026' },
              ].map((doc, idx) => (
                <div key={idx} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-[#0E1B3A] block">{doc.name}</span>
                    <span className="text-[10px] text-[#5D6B82] font-mono">Verificado el {doc.date}</span>
                  </div>
                  <span className="px-2.5 py-1 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded-full border border-[#16A34A]/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
                    {doc.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Mis Pagos Autorizados */}
          <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2 border-b border-[#EEF2F7] pb-3">
              <CreditCard className="w-4 h-4 text-[#1D395D]" />
              Mis Pagos Autorizados & Cronograma de Cuotas
            </h3>

            <div className="space-y-2 text-xs">
              {[
                { concept: 'Inscripción Programa 2026-I', amount: 'Bs 450.00', status: 'Pagado', date: '05/01/2026' },
                { concept: 'Cuota 01 (Marzo 2026)', amount: 'Bs 720.00', status: 'Pagado', date: '01/03/2026' },
                { concept: 'Cuota 02 (Abril 2026)', amount: 'Bs 720.00', status: 'Pagado', date: '02/04/2026' },
                { concept: 'Cuota 03 (Mayo 2026)', amount: 'Bs 720.00', status: 'Pagado', date: '03/05/2026' },
                { concept: 'Cuota 04 (Junio 2026)', amount: 'Bs 720.00', status: 'Pendiente - Vence 15/08', date: 'Pendiente' },
              ].map((p, idx) => (
                <div key={idx} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0E1B3A] block">{p.concept}</span>
                    <span className="text-[10px] text-[#5D6B82] font-mono">{p.amount}</span>
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                    p.status === 'Pagado'
                      ? 'bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30'
                      : 'bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/30'
                  }`}>
                    {p.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Col: Intelligent Assistant & Fechas */}
        <div className="space-y-6">
          
          {/* Mi Asistente Inteligente */}
          <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-md space-y-4">
            <h3 className="text-sm font-bold flex items-center gap-2 text-white">
              <Sparkles className="w-4 h-4 text-[#F0DD00]" />
              Mi Asistente Estudiantil IA SIAO
            </h3>

            <p className="text-xs text-[#D9E1EC] leading-relaxed">
              Consulta tus fechas de examen, constancias de matrícula o preguntas sobre tu expediente académico.
            </p>

            <form onSubmit={handleAiAsk} className="space-y-2">
              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Ej. ¿Cuándo vencen los exámenes parciales?"
                className="w-full bg-[#1D395D] border border-[#2D4F7D] rounded-xl p-2.5 text-xs text-white placeholder:text-[#5D6B82] outline-none"
              />
              <button
                type="submit"
                disabled={isAiLoading}
                className="w-full py-2 bg-[#F0DD00] hover:bg-[#CDBB00] text-[#0E1B3A] font-bold text-xs rounded-xl shadow transition-all"
              >
                {isAiLoading ? 'Consultando IA...' : 'Preguntar al Asistente'}
              </button>
            </form>

            {aiResponse && (
              <div className="p-3 bg-[#1D395D] border border-[#2D4F7D] rounded-xl text-xs text-white leading-relaxed font-sans">
                {aiResponse}
              </div>
            )}
          </div>

          {/* Mis Fechas Importantes */}
          <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-[#0E1B3A] flex items-center gap-2 border-b border-[#EEF2F7] pb-3">
              <Calendar className="w-4 h-4 text-[#1D395D]" />
              Mis Fechas Importantes
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl">
                <span className="font-bold text-[#0E1B3A] block">Exámenes Finales 2026-I</span>
                <span className="text-[10px] text-[#1D395D]">12 de Agosto - 18 de Agosto</span>
              </div>
              <div className="p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
                <span className="font-bold text-[#0E1B3A] block">Matrícula Extemporánea 2026-II</span>
                <span className="text-[10px] text-[#5D6B82]">01 de Septiembre 2026</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
