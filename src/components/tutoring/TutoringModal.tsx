import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertTriangle, CheckCircle2, Video, User, BookOpen } from 'lucide-react';
import { dataStore, TutorshipRecord } from '../../services/dataStore';

interface TutoringModalProps {
  isOpen: boolean;
  onClose: () => void;
  tutorshipToEdit?: TutorshipRecord | null;
  onSuccess?: (message: string) => void;
  initialParticipant?: { name?: string; code?: string; student_id?: string; enrollment_id?: string };
}

export const TutoringModal: React.FC<TutoringModalProps> = ({
  isOpen,
  onClose,
  tutorshipToEdit,
  onSuccess,
  initialParticipant,
}) => {
  const [formData, setFormData] = useState({
    participant_name: '',
    participant_code: '',
    campus: 'Santa Cruz Central',
    program_type: 'Maestría',
    program_name: 'Maestría en Administración de Empresas (MBA)',
    gestion: '2026-I',
    version: 'Versión II',
    module_name: 'Análisis Financiero Avanzado',
    attention_type: 'Tutoría académica' as TutorshipRecord['attention_type'],
    reason: '',
    tutor_name: '',
    date: new Date().toISOString().split('T')[0],
    start_time: '15:00',
    end_time: '16:00',
    modality: 'Virtual' as TutorshipRecord['modality'],
    meet_link: 'https://meet.google.com/siao-tut-session',
    classroom: '',
    priority: 'Media' as TutorshipRecord['priority'],
    notes: '',
    registered_by: 'Coordinación Académica',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [scheduleWarning, setScheduleWarning] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (tutorshipToEdit) {
      setFormData({
        participant_name: tutorshipToEdit.participant_name || '',
        participant_code: tutorshipToEdit.participant_code || '',
        campus: tutorshipToEdit.campus || 'Santa Cruz Central',
        program_type: tutorshipToEdit.program_type || 'Maestría',
        program_name: tutorshipToEdit.program_name || '',
        gestion: tutorshipToEdit.gestion || '2026-I',
        version: tutorshipToEdit.version || 'Versión I',
        module_name: tutorshipToEdit.module_name || '',
        attention_type: tutorshipToEdit.attention_type || 'Tutoría académica',
        reason: tutorshipToEdit.reason || '',
        tutor_name: tutorshipToEdit.tutor_name || '',
        date: tutorshipToEdit.date || new Date().toISOString().split('T')[0],
        start_time: tutorshipToEdit.start_time || '15:00',
        end_time: tutorshipToEdit.end_time || '16:00',
        modality: tutorshipToEdit.modality || 'Virtual',
        meet_link: tutorshipToEdit.meet_link || '',
        classroom: tutorshipToEdit.classroom || '',
        priority: tutorshipToEdit.priority || 'Media',
        notes: tutorshipToEdit.notes || '',
        registered_by: tutorshipToEdit.registered_by || 'Coordinación Académica',
      });
    } else {
      setFormData({
        participant_name: initialParticipant?.name || '',
        participant_code: initialParticipant?.code || '',
        campus: 'Santa Cruz Central',
        program_type: 'Maestría',
        program_name: 'Maestría en Administración de Empresas (MBA)',
        gestion: '2026-I',
        version: 'Versión II',
        module_name: 'Análisis Financiero Avanzado',
        attention_type: 'Tutoría académica',
        reason: '',
        tutor_name: '',
        date: new Date().toISOString().split('T')[0],
        start_time: '15:00',
        end_time: '16:00',
        modality: 'Virtual',
        meet_link: 'https://meet.google.com/siao-tut-session',
        classroom: '',
        priority: 'Media',
        notes: '',
        registered_by: 'Coordinación Académica',
      });
    }
    setErrors({});
    setScheduleWarning(null);
  }, [tutorshipToEdit, isOpen, initialParticipant]);

  // Check schedule overlap whenever tutor, participant, date or time changes
  useEffect(() => {
    if (formData.tutor_name && formData.participant_name && formData.date && formData.start_time && formData.end_time) {
      const { tutorOverlap, participantOverlap } = dataStore.checkTutorshipOverlap(
        formData.tutor_name,
        formData.participant_name,
        formData.date,
        formData.start_time,
        formData.end_time,
        tutorshipToEdit?.id
      );

      if (tutorOverlap && participantOverlap) {
        setScheduleWarning('⚠️ Advertencia: Tanto el tutor como el participante ya tienen otra tutoría agendada en este mismo horario.');
      } else if (tutorOverlap) {
        setScheduleWarning(`⚠️ Advertencia: El tutor "${formData.tutor_name}" ya tiene otra tutoría o sesión asignada en este horario (${formData.date} ${formData.start_time}-${formData.end_time}).`);
      } else if (participantOverlap) {
        setScheduleWarning(`⚠️ Advertencia: El participante "${formData.participant_name}" ya registra una tutoría agendada en este mismo horario.`);
      } else {
        setScheduleWarning(null);
      }
    } else {
      setScheduleWarning(null);
    }
  }, [formData.tutor_name, formData.participant_name, formData.date, formData.start_time, formData.end_time]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    if (!formData.participant_name.trim()) errs.participant_name = 'El nombre del participante es obligatorio.';
    if (!formData.tutor_name.trim()) errs.tutor_name = 'El tutor o docente responsable es obligatorio.';
    if (!formData.reason.trim()) errs.reason = 'El motivo de la tutoría es obligatorio.';
    if (!formData.date) errs.date = 'La fecha de la tutoría es obligatoria.';
    if (!formData.start_time) errs.start_time = 'La hora de inicio es obligatoria.';
    if (!formData.end_time) errs.end_time = 'La hora de finalización es obligatoria.';

    if (formData.start_time && formData.end_time && formData.end_time <= formData.start_time) {
      errs.end_time = 'La hora de finalización debe ser posterior a la hora de inicio.';
    }

    if (formData.modality === 'Virtual' && !formData.meet_link.trim()) {
      errs.meet_link = 'El enlace de Google Meet es obligatorio cuando la modalidad es Virtual.';
    }

    if (formData.modality === 'Presencial' && !formData.classroom.trim()) {
      errs.classroom = 'El aula o lugar es obligatorio cuando la modalidad es Presencial.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      if (tutorshipToEdit) {
        dataStore.updateTutorship(tutorshipToEdit.id, formData);
        if (onSuccess) onSuccess(`La tutoría ${tutorshipToEdit.id} fue actualizada correctamente.`);
      } else {
        const created = dataStore.createTutorship(formData);
        if (onSuccess) onSuccess(`La tutoría ${created.id} fue programada correctamente y registrada en el expediente del participante.`);
      }
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      console.error('Error guardando tutoría:', err);
      setIsSubmitting(false);
      alert('No se pudo completar la acción. Revise la información e intente nuevamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 overflow-y-auto select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex items-center justify-between border-b border-[#2D4F7D] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1D395D] rounded-xl border border-[#2D4F7D]">
              <Calendar className="w-5 h-5 text-[#F0DD00]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                {tutorshipToEdit ? `Editar Tutoría: ${tutorshipToEdit.id}` : '+ Programar Nueva Tutoría Académica'}
              </h3>
              <p className="text-xs text-[#D9E1EC]">
                Registro oficial de sesión de apoyo tutoral, seguimiento y nivelación para ESAM Santa Cruz
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#D9E1EC] hover:text-white hover:bg-[#1D395D] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          
          {/* Overlap Warning Banner */}
          {scheduleWarning && (
            <div className="p-3 bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-xl text-[#0E1B3A] flex items-start gap-2.5 text-xs font-medium">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <div>{scheduleWarning}</div>
            </div>
          )}

          {/* SECTION 1: DATOS DEL PARTICIPANTE */}
          <div className="space-y-3 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
            <h4 className="font-bold text-[#0E1B3A] flex items-center gap-2 text-xs border-b border-[#D9E1EC] pb-2">
              <User className="w-4 h-4 text-[#1D395D]" /> 1. Información del Participante
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Nombre Completo del Participante *</label>
                <input
                  type="text"
                  value={formData.participant_name}
                  onChange={(e) => setFormData({ ...formData, participant_name: e.target.value })}
                  placeholder="Ej: Juan Pérez Mendoza"
                  className={`w-full p-2.5 bg-white border ${errors.participant_name ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                />
                {errors.participant_name && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.participant_name}</p>}
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Código o CI del Participante</label>
                <input
                  type="text"
                  value={formData.participant_code}
                  onChange={(e) => setFormData({ ...formData, participant_code: e.target.value })}
                  placeholder="Ej: EST-2026-001 o CI 8392011"
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: DATOS DEL PROGRAMA & ACADÉMICOS */}
          <div className="space-y-3 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
            <h4 className="font-bold text-[#0E1B3A] flex items-center gap-2 text-xs border-b border-[#D9E1EC] pb-2">
              <BookOpen className="w-4 h-4 text-[#1D395D]" /> 2. Programa y Módulo Académico
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Sede ESAM</label>
                <select
                  value={formData.campus}
                  onChange={(e) => setFormData({ ...formData, campus: e.target.value })}
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D] font-semibold"
                >
                  <option value="Santa Cruz Central">Sede Santa Cruz Central</option>
                  <option value="Santa Cruz Equipetrol">Sede Santa Cruz Equipetrol</option>
                  <option value="La Paz Central">Sede La Paz Central</option>
                  <option value="Cochabamba">Sede Cochabamba</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Tipo de Programa</label>
                <select
                  value={formData.program_type}
                  onChange={(e) => setFormData({ ...formData, program_type: e.target.value })}
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                >
                  <option value="Maestría">Maestría</option>
                  <option value="Diplomado">Diplomado</option>
                  <option value="Especialidad">Especialidad</option>
                  <option value="Doctorado">Doctorado</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Gestión & Versión</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.gestion}
                    onChange={(e) => setFormData({ ...formData, gestion: e.target.value })}
                    placeholder="2026-I"
                    className="w-1/2 p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                  />
                  <input
                    type="text"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    placeholder="Versión II"
                    className="w-1/2 p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Programa Académico</label>
                <input
                  type="text"
                  value={formData.program_name}
                  onChange={(e) => setFormData({ ...formData, program_name: e.target.value })}
                  placeholder="Ej: Maestría en Administración de Empresas (MBA)"
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                />
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Módulo o Unidad Relacionada</label>
                <input
                  type="text"
                  value={formData.module_name}
                  onChange={(e) => setFormData({ ...formData, module_name: e.target.value })}
                  placeholder="Ej: Análisis Financiero Avanzado"
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: DETALLES DE LA TUTORÍA & HORARIO */}
          <div className="space-y-3 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
            <h4 className="font-bold text-[#0E1B3A] flex items-center gap-2 text-xs border-b border-[#D9E1EC] pb-2">
              <Clock className="w-4 h-4 text-[#1D395D]" /> 3. Programación, Horario y Tutor Responsable
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Tipo de Atención *</label>
                <select
                  value={formData.attention_type}
                  onChange={(e) => setFormData({ ...formData, attention_type: e.target.value as TutorshipRecord['attention_type'] })}
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D] font-semibold text-[#1D395D]"
                >
                  <option value="Tutoría académica">Tutoría académica</option>
                  <option value="Nivelación">Nivelación</option>
                  <option value="Recuperatorio">Recuperatorio</option>
                  <option value="Asesoría">Asesoría de Tesis/Proyecto</option>
                  <option value="Seguimiento especial">Seguimiento especial</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Prioridad</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as TutorshipRecord['priority'] })}
                  className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
                >
                  <option value="Baja">Baja</option>
                  <option value="Media">Media</option>
                  <option value="Alta">Alta</option>
                  <option value="Urgente">Urgente</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Tutor o Docente Responsable *</label>
                <input
                  type="text"
                  value={formData.tutor_name}
                  onChange={(e) => setFormData({ ...formData, tutor_name: e.target.value })}
                  placeholder="Ej: Dra. Rosa Paredes / Prof. Mario Vargas"
                  className={`w-full p-2.5 bg-white border ${errors.tutor_name ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                />
                {errors.tutor_name && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.tutor_name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Fecha de la Tutoría *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className={`w-full p-2.5 bg-white border ${errors.date ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                />
                {errors.date && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.date}</p>}
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Hora de Inicio *</label>
                <input
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className={`w-full p-2.5 bg-white border ${errors.start_time ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                />
                {errors.start_time && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.start_time}</p>}
              </div>

              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Hora de Finalización *</label>
                <input
                  type="time"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className={`w-full p-2.5 bg-white border ${errors.end_time ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                />
                {errors.end_time && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.end_time}</p>}
              </div>
            </div>

            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Motivo de la Tutoría *</label>
              <textarea
                rows={2}
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Describa el motivo pedagógico o razón de seguimiento..."
                className={`w-full p-2.5 bg-white border ${errors.reason ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
              />
              {errors.reason && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.reason}</p>}
            </div>
          </div>

          {/* SECTION 4: MODALIDAD Y UBICACIÓN */}
          <div className="space-y-3 p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
            <h4 className="font-bold text-[#0E1B3A] flex items-center gap-2 text-xs border-b border-[#D9E1EC] pb-2">
              <Video className="w-4 h-4 text-[#1D395D]" /> 4. Modalidad y Lugar / Enlace
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-[#0E1B3A] block mb-1">Modalidad de Atención</label>
                <div className="flex gap-2 pt-1">
                  <label className={`flex-1 p-2.5 rounded-xl border text-center font-bold cursor-pointer transition-colors ${formData.modality === 'Virtual' ? 'bg-[#1D395D] text-white border-[#1D395D]' : 'bg-white text-[#0E1B3A] border-[#D9E1EC]'}`}>
                    <input
                      type="radio"
                      name="modality"
                      value="Virtual"
                      checked={formData.modality === 'Virtual'}
                      onChange={() => setFormData({ ...formData, modality: 'Virtual' })}
                      className="sr-only"
                    />
                    🌐 Virtual (Google Meet)
                  </label>
                  <label className={`flex-1 p-2.5 rounded-xl border text-center font-bold cursor-pointer transition-colors ${formData.modality === 'Presencial' ? 'bg-[#1D395D] text-white border-[#1D395D]' : 'bg-white text-[#0E1B3A] border-[#D9E1EC]'}`}>
                    <input
                      type="radio"
                      name="modality"
                      value="Presencial"
                      checked={formData.modality === 'Presencial'}
                      onChange={() => setFormData({ ...formData, modality: 'Presencial' })}
                      className="sr-only"
                    />
                    🏢 Presencial (Sede)
                  </label>
                </div>
              </div>

              {formData.modality === 'Virtual' ? (
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Enlace Google Meet *</label>
                  <input
                    type="url"
                    value={formData.meet_link}
                    onChange={(e) => setFormData({ ...formData, meet_link: e.target.value })}
                    placeholder="https://meet.google.com/xyz-abc-def"
                    className={`w-full p-2.5 bg-white border ${errors.meet_link ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D] font-mono`}
                  />
                  {errors.meet_link && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.meet_link}</p>}
                </div>
              ) : (
                <div>
                  <label className="font-bold text-[#0E1B3A] block mb-1">Lugar o Aula de Encuentro *</label>
                  <input
                    type="text"
                    value={formData.classroom}
                    onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
                    placeholder="Ej: Aula 204 - Bloque Central / Sala de Tutorías"
                    className={`w-full p-2.5 bg-white border ${errors.classroom ? 'border-[#DC2626]' : 'border-[#D9E1EC]'} rounded-xl text-xs focus:outline-none focus:border-[#1D395D]`}
                  />
                  {errors.classroom && <p className="text-[10px] text-[#DC2626] mt-1 font-semibold">{errors.classroom}</p>}
                </div>
              )}
            </div>

            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Observaciones Adicionales</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Observaciones previas, requerimientos de material o comentarios..."
                className="w-full p-2.5 bg-white border border-[#D9E1EC] rounded-xl text-xs focus:outline-none focus:border-[#1D395D]"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-[#EEF2F7] flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#5D6B82]">
              Responsable de Registro: <strong>{formData.registered_by}</strong>
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold bg-[#EEF2F7] text-[#0E1B3A] hover:bg-[#D9E1EC] rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl shadow transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>Guardando...</>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" />
                    {tutorshipToEdit ? 'Guardar Cambios' : 'Guardar Tutoría'}
                  </>
                )}
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
