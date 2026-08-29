import React, { useState } from 'react';
import { 
  X, 
  User, 
  GraduationCap, 
  AlertTriangle, 
  CreditCard, 
  FileText, 
  Phone, 
  Mail, 
  Building, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Send,
  MessageSquare,
  Lock
} from 'lucide-react';
import { StudentRecord } from '../../types/management';

interface Student360DrawerProps {
  student: StudentRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus?: (studentId: string, status: StudentRecord['reviewStatus'], note?: string) => void;
}

export const Student360Drawer: React.FC<Student360DrawerProps> = ({
  student,
  isOpen,
  onClose,
  onUpdateStatus,
}) => {
  if (!isOpen || !student) return null;

  const [reviewNote, setReviewNote] = useState<string>('');
  const [currentStatus, setCurrentStatus] = useState<StudentRecord['reviewStatus']>(student.reviewStatus);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const handleStatusChange = (newStatus: StudentRecord['reviewStatus']) => {
    setCurrentStatus(newStatus);
    if (onUpdateStatus) {
      onUpdateStatus(student.id, newStatus, reviewNote);
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="bg-white w-full max-w-2xl h-full shadow-2xl flex flex-col border-l border-slate-200 animate-slide-left overflow-hidden">
        
        {/* Drawer Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold text-lg">
              {student.fullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-indigo-300 font-semibold">{student.code}</span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-slate-300 rounded border border-slate-700">
                  Gestión {student.gestion}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-100">{student.fullName}</h2>
              <p className="text-xs text-slate-400">{student.program} • {student.campus}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Read-Only Gerencia Notice */}
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-2.5 flex items-center gap-2 text-xs text-amber-800 font-medium">
          <Lock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Vista de Expediente 360° Gerencial:</strong> Este módulo es de consulta estratégica. No se permiten modificaciones directas a notas ni pagos.
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          
          {/* Risk Level Badge & Score Header */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs text-slate-500 font-semibold uppercase">Puntaje de Riesgo de Deserción</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-slate-900">{student.riskScore}</span>
                <span className="text-xs font-semibold text-slate-400">/ 100 pts</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-500 font-semibold uppercase">Nivel Clasificado</span>
              <div className="mt-1">
                <span className={`px-3 py-1 text-xs font-extrabold rounded-full border shadow-sm ${
                  student.riskLevel === 'Crítico' ? 'bg-red-100 text-red-800 border-red-300' :
                  student.riskLevel === 'Alto' ? 'bg-orange-100 text-orange-800 border-orange-300' :
                  student.riskLevel === 'Medio' ? 'bg-amber-100 text-amber-800 border-amber-300' :
                  'bg-emerald-100 text-emerald-800 border-emerald-300'
                }`}>
                  Riesgo {student.riskLevel}
                </span>
              </div>
            </div>
          </div>

          {/* Risk Factors Breakdown */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Factores Detectados por el Algoritmo (Ponderado)
            </h3>
            {student.riskFactors && student.riskFactors.length > 0 ? (
              <div className="space-y-2">
                {student.riskFactors.map((rf, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="font-medium text-slate-800">{rf.factor}</span>
                    <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                      +{rf.points} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">No se detectaron factores críticos de riesgo en el último cálculo.</p>
            )}
          </div>

          {/* Operational Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Academic Status */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 uppercase">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                Desempeño Académico
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span>Promedio Ponderado:</span>
                  <strong className="text-slate-900">{student.gpa} / 20</strong>
                </div>
                <div className="flex justify-between">
                  <span>Inactividad reciente:</span>
                  <strong className="text-slate-900">{student.lastInteractionDaysAgo} días sin portal</strong>
                </div>
                <div className="flex justify-between">
                  <span>Tutorías vencidas:</span>
                  <strong className="text-rose-600 font-bold">{student.unattendedTutorships} pendientes</strong>
                </div>
              </div>
            </div>

            {/* Financial Status */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 uppercase">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Estado Financiero (Siga ERP)
              </div>
              <div className="text-xs text-slate-600 space-y-1">
                <div className="flex justify-between">
                  <span>Cuotas vencidas:</span>
                  <strong className={student.overdueInstallments > 0 ? "text-rose-600" : "text-slate-900"}>
                    {student.overdueInstallments} cuotas
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Monto pendiente:</span>
                  <strong className="text-slate-900">Bs {student.pendingDebtAmount}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Docs. pendientes:</span>
                  <strong className="text-slate-900">{student.pendingDocumentsCount} documentos</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Contact & Advisor Info */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
              <User className="w-4 h-4 text-indigo-600" />
              Información de Contacto y Seguimiento Asignado
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{student.email}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{student.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 col-span-2">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Modalidad: <strong>{student.modality}</strong> | Asesor Tutoral: <strong>{student.assignedAdvisor}</strong></span>
              </div>
            </div>
          </div>

          {/* Executive Review & Action Assignment */}
          <div className="bg-indigo-900 text-white p-5 rounded-2xl space-y-4 shadow-md">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                Seguimiento Ejecutivo y Estado de Revisión
              </h3>
              {saveSuccess && (
                <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Estado actualizado
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleStatusChange('Pendiente')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${
                  currentStatus === 'Pendiente'
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-indigo-950/80 text-indigo-200 border-indigo-700/60 hover:bg-indigo-800'
                }`}
              >
                Pendiente
              </button>
              <button
                onClick={() => handleStatusChange('Intervención Programada')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${
                  currentStatus === 'Intervención Programada'
                    ? 'bg-indigo-500 text-white border-indigo-400'
                    : 'bg-indigo-950/80 text-indigo-200 border-indigo-700/60 hover:bg-indigo-800'
                }`}
              >
                Intervención
              </button>
              <button
                onClick={() => handleStatusChange('Revisado')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all ${
                  currentStatus === 'Revisado'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-indigo-950/80 text-indigo-200 border-indigo-700/60 hover:bg-indigo-800'
                }`}
              >
                Revisado
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-indigo-200 mb-1">
                Nota u Observación Ejecutiva para Coordinación:
              </label>
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Ejemplo: Se solicita priorizar llamada de tutoría psicopedagógica antes del cierre de semana..."
                rows={2}
                className="w-full bg-indigo-950/90 text-xs text-slate-100 rounded-lg border border-indigo-700/80 p-2.5 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 outline-none"
              />
            </div>
          </div>

        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">ID Expediente: {student.id}</span>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors"
          >
            Cerrar Expediente
          </button>
        </div>

      </div>
    </div>
  );
};
