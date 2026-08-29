import React, { useState } from 'react';
import { 
  X, Clock, User, AlertCircle, CheckCircle2, 
  RefreshCw, FileText, Ban, ExternalLink, History 
} from 'lucide-react';
import { dataStore, TutorshipRecord, TutorshipResultData } from '../../services/dataStore';

interface TutoringDetailModalProps {
  isOpen: boolean;
  tutorship: TutorshipRecord | null;
  onClose: () => void;
  onEdit: (tutorship: TutorshipRecord) => void;
  onOpenStudent360?: (studentCode: string) => void;
  onSuccess?: (msg: string) => void;
}

export const TutoringDetailModal: React.FC<TutoringDetailModalProps> = ({
  isOpen,
  tutorship,
  onClose,
  onEdit,
  onOpenStudent360,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'reprogram' | 'result' | 'cancel'>('details');

  // Reprogram state
  const [reprogramData, setReprogramData] = useState({
    newDate: '',
    newStartTime: '15:00',
    newEndTime: '16:00',
    reason: '',
  });

  // Result state
  const [resultData, setResultData] = useState<TutorshipResultData>({
    effective_date: new Date().toISOString().split('T')[0],
    attendance: 'Asistió',
    outcome: 'Superado',
    summary: '',
    commitments: '',
    recommendations: '',
    next_followup_date: '',
    evidence_ref: '',
  });

  // Cancel state
  const [cancelReason, setCancelReason] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !tutorship) return null;

  const handleReprogramSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reprogramData.newDate) {
      setErrorMessage('Seleccione la nueva fecha de reprogramación.');
      return;
    }
    if (!reprogramData.reason.trim()) {
      setErrorMessage('Escriba el motivo de la reprogramación.');
      return;
    }
    if (reprogramData.newEndTime <= reprogramData.newStartTime) {
      setErrorMessage('La hora de finalización debe ser posterior a la de inicio.');
      return;
    }

    dataStore.reprogramTutorship(
      tutorship.id,
      reprogramData.newDate,
      reprogramData.newStartTime,
      reprogramData.newEndTime,
      reprogramData.reason,
      'Coordinación Académica'
    );

    if (onSuccess) onSuccess(`La tutoría ${tutorship.id} fue reprogramada para el ${reprogramData.newDate}.`);
    setActiveTab('details');
  };

  const handleResultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultData.summary.trim()) {
      setErrorMessage('Ingrese una descripción de lo trabajado durante la tutoría.');
      return;
    }

    dataStore.recordTutorshipResult(tutorship.id, resultData, 'Docente / Tutor');
    if (onSuccess) onSuccess(`Se registró el resultado de la tutoría ${tutorship.id} exitosamente.`);
    setActiveTab('details');
  };

  const handleCancelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelReason.trim()) {
      setErrorMessage('El motivo de cancelación es obligatorio.');
      return;
    }

    dataStore.cancelTutorship(tutorship.id, cancelReason, 'Coordinación Académica');
    if (onSuccess) onSuccess(`La tutoría ${tutorship.id} fue cancelada y conservada en el historial.`);
    setActiveTab('details');
  };

  const getStatusBadge = (status: TutorshipRecord['status']) => {
    switch (status) {
      case 'Programada':
        return 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30';
      case 'Confirmada':
        return 'bg-[#1D395D]/10 text-[#1D395D] border-[#1D395D]/30';
      case 'En proceso':
        return 'bg-[#2D4F7D]/10 text-[#2D4F7D] border-[#2D4F7D]/30';
      case 'Completada':
        return 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30';
      case 'Reprogramada':
        return 'bg-[#1D395D]/20 text-[#0E1B3A] border-[#1D395D]/40';
      case 'No asistió':
        return 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30';
      case 'Cancelada':
        return 'bg-[#EEF2F7] text-[#5D6B82] border-[#D9E1EC]';
      case 'Requiere seguimiento':
        return 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30';
      default:
        return 'bg-[#EEF2F7] text-[#5D6B82]';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 overflow-y-auto select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex items-center justify-between border-b border-[#2D4F7D] shrink-0">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-lg">
              {tutorship.id}
            </span>
            <div>
              <h3 className="font-bold text-base text-white">{tutorship.participant_name}</h3>
              <p className="text-xs text-[#D9E1EC]">{tutorship.program_name} • {tutorship.campus}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadge(tutorship.status)}`}>
              {tutorship.status}
            </span>
            <button onClick={onClose} className="p-1.5 rounded-lg text-[#D9E1EC] hover:text-white hover:bg-[#1D395D]">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Header */}
        <div className="flex items-center gap-1 bg-[#EEF2F7] px-6 py-2 border-b border-[#D9E1EC] text-xs shrink-0 font-bold text-[#5D6B82] overflow-x-auto">
          <button
            onClick={() => { setActiveTab('details'); setErrorMessage(''); }}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'details' ? 'bg-white text-[#1D395D] shadow-sm' : 'hover:bg-[#D9E1EC]'}`}
          >
            <FileText className="w-3.5 h-3.5" /> Detalle General
          </button>

          {tutorship.status !== 'Cancelada' && tutorship.status !== 'Completada' && (
            <>
              <button
                onClick={() => { setActiveTab('reprogram'); setErrorMessage(''); }}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'reprogram' ? 'bg-white text-[#1D395D] shadow-sm' : 'hover:bg-[#D9E1EC]'}`}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reprogramar
              </button>

              <button
                onClick={() => { setActiveTab('result'); setErrorMessage(''); }}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'result' ? 'bg-white text-[#16A34A] shadow-sm' : 'hover:bg-[#D9E1EC]'}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Registrar Resultado
              </button>

              <button
                onClick={() => { setActiveTab('cancel'); setErrorMessage(''); }}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${activeTab === 'cancel' ? 'bg-white text-[#DC2626] shadow-sm' : 'hover:bg-[#D9E1EC]'}`}
              >
                <Ban className="w-3.5 h-3.5" /> Cancelar
              </button>
            </>
          )}

          {onOpenStudent360 && (
            <button
              onClick={() => onOpenStudent360(tutorship.participant_code || 'EST-2026-001')}
              className="ml-auto px-3 py-1.5 rounded-lg bg-[#1D395D] text-white hover:bg-[#2D4F7D] transition-colors flex items-center gap-1 font-bold"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#F0DD00]" /> Ver Expediente 360°
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
          
          {errorMessage && (
            <div className="p-3 bg-[#DC2626]/10 border border-[#DC2626]/30 text-[#DC2626] rounded-xl font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* TAB 1: DETAILS */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              
              {/* Primary Info Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-2">
                  <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-[#1D395D]" /> Datos del Participante
                  </h4>
                  <p><strong>Nombre:</strong> {tutorship.participant_name}</p>
                  <p><strong>Código / CI:</strong> {tutorship.participant_code || 'EST-2026-001'}</p>
                  <p><strong>Programa:</strong> {tutorship.program_name}</p>
                  <p><strong>Módulo:</strong> {tutorship.module_name}</p>
                  <p><strong>Sede ESAM:</strong> {tutorship.campus} ({tutorship.gestion} {tutorship.version})</p>
                </div>

                <div className="p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-2">
                  <h4 className="font-bold text-[#0E1B3A] border-b border-[#D9E1EC] pb-1 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#1D395D]" /> Tutoría & Horario
                  </h4>
                  <p><strong>Tutor Asignado:</strong> {tutorship.tutor_name}</p>
                  <p><strong>Tipo de Atención:</strong> <span className="font-bold text-[#1D395D]">{tutorship.attention_type}</span></p>
                  <p><strong>Fecha y Hora:</strong> {tutorship.date} de {tutorship.start_time} a {tutorship.end_time}</p>
                  <p><strong>Modalidad:</strong> {tutorship.modality === 'Virtual' ? `Virtual (Google Meet: ${tutorship.meet_link})` : `Presencial (${tutorship.classroom})`}</p>
                  <p><strong>Prioridad:</strong> <span className="font-bold">{tutorship.priority}</span></p>
                </div>
              </div>

              {/* Motivo & Notes */}
              <div className="p-4 bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl space-y-2">
                <h4 className="font-bold text-[#0E1B3A]">Motivo de la Tutoría</h4>
                <p className="text-[#1B2B44] leading-relaxed">{tutorship.reason}</p>
                {tutorship.notes && (
                  <p className="text-[#5D6B82] text-[11px] pt-2 border-t border-[#D9E1EC]">
                    <strong>Observaciones:</strong> {tutorship.notes}
                  </p>
                )}
              </div>

              {/* Result if completed */}
              {tutorship.result && (
                <div className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl space-y-2">
                  <h4 className="font-bold text-[#16A34A] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Resultado de la Tutoría Registrado
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <p><strong>Asistencia:</strong> {tutorship.result.attendance}</p>
                    <p><strong>Resultado:</strong> {tutorship.result.outcome}</p>
                  </div>
                  <p><strong>Resumen de Trabajo:</strong> {tutorship.result.summary}</p>
                  <p><strong>Compromisos:</strong> {tutorship.result.commitments}</p>
                  <p><strong>Recomendaciones:</strong> {tutorship.result.recommendations}</p>
                  {tutorship.result.next_followup_date && (
                    <p className="text-[#16A34A] font-bold">
                      Próxima Fecha de Seguimiento: {tutorship.result.next_followup_date}
                    </p>
                  )}
                </div>
              )}

              {/* Cancellation Reason if canceled */}
              {tutorship.status === 'Cancelada' && tutorship.cancellation_reason && (
                <div className="p-4 bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl space-y-1 text-[#0E1B3A]">
                  <h4 className="font-bold text-[#DC2626] flex items-center gap-1.5">
                    <Ban className="w-4 h-4" /> Motivo de Cancelación
                  </h4>
                  <p>{tutorship.cancellation_reason}</p>
                </div>
              )}

              {/* History of changes */}
              <div className="p-4 bg-white border border-[#D9E1EC] rounded-xl space-y-3">
                <h4 className="font-bold text-[#0E1B3A] flex items-center gap-1.5">
                  <History className="w-4 h-4 text-[#5D6B82]" /> Historial de Cambios y Trazabilidad
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(tutorship.history || []).map((h, idx) => (
                    <div key={idx} className="p-2 bg-[#F5F7FA] rounded-lg border border-[#D9E1EC] flex items-start justify-between text-[11px]">
                      <div>
                        <span className="font-bold text-[#1D395D] block">{h.action} por {h.actor}</span>
                        <p className="text-[#5D6B82]">{h.details}</p>
                      </div>
                      <span className="text-[10px] text-[#5D6B82] font-mono shrink-0 ml-2">{h.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Edit Trigger */}
              {tutorship.status !== 'Cancelada' && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => onEdit(tutorship)}
                    className="px-4 py-2 bg-[#1D395D] text-white font-bold rounded-xl text-xs hover:bg-[#2D4F7D] transition-colors shadow"
                  >
                    Editar Información de la Tutoría
                  </button>
                </div>
              )}

            </div>
          )}

          {/* TAB 2: REPROGRAM */}
          {activeTab === 'reprogram' && (
            <form onSubmit={handleReprogramSubmit} className="space-y-4 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
              <h4 className="font-bold text-[#0E1B3A] text-sm border-b border-[#D9E1EC] pb-2">
                Reprogramar Fecha y Hora de la Tutoría
              </h4>

              <p className="text-[#5D6B82] text-[11px]">
                Fecha y Hora actual: <strong>{tutorship.date} ({tutorship.start_time} - {tutorship.end_time})</strong>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Nueva Fecha *</label>
                  <input
                    type="date"
                    value={reprogramData.newDate}
                    onChange={(e) => setReprogramData({ ...reprogramData, newDate: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Nueva Hora Inicio *</label>
                  <input
                    type="time"
                    value={reprogramData.newStartTime}
                    onChange={(e) => setReprogramData({ ...reprogramData, newStartTime: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Nueva Hora Fin *</label>
                  <input
                    type="time"
                    value={reprogramData.newEndTime}
                    onChange={(e) => setReprogramData({ ...reprogramData, newEndTime: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Motivo de la Reprogramación *</label>
                <textarea
                  rows={3}
                  value={reprogramData.reason}
                  onChange={(e) => setReprogramData({ ...reprogramData, reason: e.target.value })}
                  placeholder="Justifique el motivo de cambio de fecha/hora (solicitud del estudiante, cruce de horario del docente, etc.)..."
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1D395D] text-white font-bold rounded-xl hover:bg-[#2D4F7D] shadow"
                >
                  Confirmar Reprogramación
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: RESULT */}
          {activeTab === 'result' && (
            <form onSubmit={handleResultSubmit} className="space-y-4 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
              <h4 className="font-bold text-[#0E1B3A] text-sm border-b border-[#D9E1EC] pb-2">
                Registrar Resultado y Asistencia de la Tutoría
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Asistencia del Participante *</label>
                  <select
                    value={resultData.attendance}
                    onChange={(e) => setResultData({ ...resultData, attendance: e.target.value as any })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs font-bold"
                  >
                    <option value="Asistió">Asistió</option>
                    <option value="No asistió">No asistió</option>
                    <option value="Justificó">Justificó inasistencia</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Resultado de la Sesión *</label>
                  <select
                    value={resultData.outcome}
                    onChange={(e) => setResultData({ ...resultData, outcome: e.target.value as any })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs font-bold text-[#1D395D]"
                  >
                    <option value="Superado">Superado (Objetivo alcanzado)</option>
                    <option value="Requiere nueva tutoría">Requiere nueva tutoría</option>
                    <option value="Derivado a nivelación">Derivado a nivelación intensiva</option>
                    <option value="Derivado a recuperatorio">Derivado a examen recuperatorio</option>
                    <option value="En seguimiento">En seguimiento especial</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Descripción de lo Trabajado *</label>
                <textarea
                  rows={2}
                  value={resultData.summary}
                  onChange={(e) => setResultData({ ...resultData, summary: e.target.value })}
                  placeholder="Detalle los temas abordados, ejercicios realizados y avance del participante..."
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Compromisos del Participante</label>
                  <input
                    type="text"
                    value={resultData.commitments}
                    onChange={(e) => setResultData({ ...resultData, commitments: e.target.value })}
                    placeholder="Ej: Entregar ejercicios prácticos antes del viernes"
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Recomendaciones del Tutor</label>
                  <input
                    type="text"
                    value={resultData.recommendations}
                    onChange={(e) => setResultData({ ...resultData, recommendations: e.target.value })}
                    placeholder="Ej: Repasar lecturas de unidad 2"
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Próxima Fecha de Seguimiento (Opcional)</label>
                  <input
                    type="date"
                    value={resultData.next_followup_date || ''}
                    onChange={(e) => setResultData({ ...resultData, next_followup_date: e.target.value })}
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>

                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Referencia o Documento de Evidencia</label>
                  <input
                    type="text"
                    value={resultData.evidence_ref || ''}
                    onChange={(e) => setResultData({ ...resultData, evidence_ref: e.target.value })}
                    placeholder="Código de informe / Acta de tutoría"
                    className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#16A34A] text-white font-bold rounded-xl hover:bg-[#15803D] shadow"
                >
                  Guardar Resultado
                </button>
              </div>
            </form>
          )}

          {/* TAB 4: CANCEL */}
          {activeTab === 'cancel' && (
            <form onSubmit={handleCancelSubmit} className="space-y-4 p-4 bg-[#DC2626]/10 border border-[#DC2626]/30 rounded-xl">
              <h4 className="font-bold text-[#DC2626] text-sm border-b border-[#DC2626]/30 pb-2 flex items-center gap-2">
                <Ban className="w-4 h-4 text-[#DC2626]" /> Cancelar Tutoría Programada
              </h4>

              <p className="text-[#0E1B3A] text-xs">
                La tutoría cambiará de estado a <strong>Cancelada</strong> y se notificará al estudiante.
                La tutoría no se eliminará físicamente para mantener la trazabilidad en la auditoría de ESAM Santa Cruz.
              </p>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Motivo Obligatorio de Cancelación *</label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Escriba la razón de la cancelación..."
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] font-bold rounded-xl"
                >
                  Volver
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#DC2626] text-white font-bold rounded-xl hover:bg-[#B91C1C] shadow"
                >
                  Confirmar Cancelación
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
