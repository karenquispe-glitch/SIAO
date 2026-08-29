import React, { useState, useMemo, useEffect } from 'react';
import { dataStore, TutorshipRecord } from '../../services/dataStore';
import { TutoringModal } from '../tutoring/TutoringModal';
import { TutoringDetailModal } from '../tutoring/TutoringDetailModal';
import { 
  BookMarked, 
  AlertTriangle, 
  ArrowLeft,
  Search, 
  RefreshCw,
  Eye,
  Plus,
  GraduationCap
} from 'lucide-react';
import { 
  FULL_STUDENTS_DATABASE, 
  PROGRAM_REQUIREMENTS_DATABASE, 
  DOCUMENT_SUBMISSIONS_DATABASE, 
  ENROLLMENT_RISK_DATABASE, 
  FINANCIAL_QUOTAS_DATABASE, 
  ACADEMIC_COURSES_DATABASE, 
  INTERACTIONS_DATABASE, 
  TUTORINGS_DATABASE, 
  COMMITMENTS_DATABASE, 
  TASKS_DATABASE, 
  ALERTS_DATABASE, 
  TIMELINE_DATABASE, 
  AUDIT_DATABASE 
} from '../../data/mockStudentDatabase';
import { User as AuthUser } from '../../types/auth';

/**
 * Safe text normalization helper to prevent undefined runtime errors
 */
export const normalizeText = (value: unknown): string =>
  String(value ?? '').trim().toLowerCase();

interface StudentFileShowProps {
  user: AuthUser;
  selectedStudentId: string | null;
  selectedEnrollmentId?: string | null;
  onSelectStudent: (studentId: string, enrollmentId?: string) => void;
  onBackToList?: () => void;
}

export const StudentFileShow: React.FC<StudentFileShowProps> = ({
  user,
  selectedStudentId,
  selectedEnrollmentId,
  onSelectStudent,
  onBackToList,
}) => {
  const [quickSearch, setQuickSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Simulate smooth loading transition when student ID changes
  useEffect(() => {
    if (selectedStudentId) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 250);
      return () => clearTimeout(timer);
    }
  }, [selectedStudentId]);

  // Find Student safely
  const studentData = useMemo(() => {
    if (!selectedStudentId) return null;
    const found = FULL_STUDENTS_DATABASE.find((s) => s && s.id === selectedStudentId);
    return found || null;
  }, [selectedStudentId]);

  // Enrollments array safely initialized
  const enrollments = useMemo(() => {
    return Array.isArray(studentData?.enrollments) ? studentData.enrollments : [];
  }, [studentData]);

  // Current selected enrollment ID state
  const [currentEnrollmentId, setCurrentEnrollmentId] = useState<string | null>(null);

  // Sync current enrollment whenever studentData or selectedEnrollmentId changes
  useEffect(() => {
    if (studentData && enrollments.length > 0) {
      if (selectedEnrollmentId && enrollments.some((e) => e && e.id === selectedEnrollmentId)) {
        setCurrentEnrollmentId(selectedEnrollmentId);
      } else {
        const active = enrollments.find((e) => e && e.is_active);
        setCurrentEnrollmentId(active ? active.id : enrollments[0].id);
      }
    } else {
      setCurrentEnrollmentId(null);
    }
  }, [selectedStudentId, selectedEnrollmentId, studentData, enrollments]);

  // Active Enrollment Object
  const currentEnrollment = useMemo(() => {
    if (!studentData || enrollments.length === 0) return null;
    if (currentEnrollmentId) {
      const found = enrollments.find((e) => e && e.id === currentEnrollmentId);
      if (found) return found;
    }
    return enrollments.find((e) => e && e.is_active) || enrollments[0] || null;
  }, [studentData, enrollments, currentEnrollmentId]);

  // Active Tab
  const [activeTab, setActiveTab] = useState<string>('resumen');

  // Tutoring modal states
  const [isTutoringModalOpen, setIsTutoringModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTutoringDetail, setSelectedTutoringDetail] = useState<TutorshipRecord | null>(null);

  // Dynamic Tutoring sessions from dataStore
  const [dataStoreTutorings, setDataStoreTutorings] = useState<TutorshipRecord[]>(() => dataStore.getTutorings());

  useEffect(() => {
    const sync = () => {
      const all = dataStore.getTutorings();
      setDataStoreTutorings(Array.isArray(all) ? all : []);
    };
    sync();
    return dataStore.subscribe(sync);
  }, []);

  // 1. LOADING STATE
  if (isLoading) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-[#D9E1EC] shadow-sm text-center max-w-xl mx-auto my-12 space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-[#1D395D] border-t-transparent animate-spin mx-auto"></div>
        <h3 className="text-base font-bold text-[#0E1B3A]">Cargando expediente del participante ESAM...</h3>
        <p className="text-xs text-[#5D6B82]">
          Sincronizando la bitácora académica, documentos, cuotas y sesiones de tutoría.
        </p>
      </div>
    );
  }

  // 2. INVALID STUDENT ID (STUDENT NOT FOUND)
  if (selectedStudentId && !studentData) {
    return (
      <div className="bg-white p-10 rounded-2xl border border-[#D9E1EC] shadow-sm text-center max-w-xl mx-auto my-8 space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-black text-[#0E1B3A]">No se encontró el expediente solicitado</h3>
          <p className="text-xs text-[#5D6B82]">
            El identificador de expediente no corresponde a ningún registro activo en el sistema.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          {onBackToList && (
            <button
              onClick={onBackToList}
              className="px-4 py-2.5 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4 text-[#F0DD00]" />
              Volver a Expedientes
            </button>
          )}
          <button
            onClick={() => onSelectStudent('')}
            className="px-4 py-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-xs rounded-xl shadow transition-all flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar Búsqueda
          </button>
        </div>
      </div>
    );
  }

  // 3. NO STUDENT SELECTED YET -> SHOW QUICK SEARCH & SELECTOR
  if (!studentData || !currentEnrollment) {
    const term = normalizeText(quickSearch);
    const matchingStudents = FULL_STUDENTS_DATABASE.filter((s) => {
      if (!s) return false;
      const name = normalizeText(s.fullName || (s as any).full_name);
      const code = normalizeText(s.student_code);
      const dni = normalizeText(s.dni || (s as any).ci);
      return name.includes(term) || code.includes(term) || dni.includes(term);
    });

    return (
      <div className="space-y-6 select-none">
        <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full uppercase">
              SIAO ESAM / Expediente 360° Estudiantil
            </span>
            <h2 className="text-2xl font-black text-white flex items-center gap-2 mt-1">
              <BookMarked className="w-7 h-7 text-[#F0DD00]" />
              Consulta Unificada de Expediente 360°
            </h2>
            <p className="text-xs text-[#D9E1EC] mt-1">
              Visión holística e integral por programa, historial de documentos, cuotas, tutorías y nivel de riesgo.
            </p>
          </div>
        </div>

        <div className="bg-white p-10 rounded-2xl border border-[#D9E1EC] shadow-sm text-center max-w-2xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#EEF2F7] border border-[#D9E1EC] text-[#1D395D] flex items-center justify-center mx-auto">
            <BookMarked className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-black text-[#0E1B3A]">Seleccione un estudiante para consultar su expediente</h3>
            <p className="text-xs text-[#5D6B82] max-w-md mx-auto">
              Utilice el buscador a continuación o seleccione un expediente disponible para ingresar a la vista detallada por programa.
            </p>
          </div>

          <div className="relative max-w-md mx-auto">
            <Search className="w-4 h-4 text-[#5D6B82] absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Escriba Nombre, CI o Código..."
              className="w-full pl-10 pr-4 py-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs text-[#0E1B3A] focus:outline-none focus:border-[#1D395D] font-medium"
            />
          </div>

          <div className="space-y-2 text-left">
            <span className="text-[11px] font-bold uppercase text-[#5D6B82] block px-1">
              Expedientes Disponibles para Consulta:
            </span>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {matchingStudents.map((st) => {
                const sName = st.fullName || (st as any).full_name || 'Sin nombre';
                const sCode = st.student_code || 'Sin código';
                const firstEnr = Array.isArray(st.enrollments) ? st.enrollments[0] : null;
                return (
                  <div
                    key={st.id}
                    onClick={() => onSelectStudent(st.id, firstEnr?.id)}
                    className="p-3 bg-[#F5F7FA] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#1D395D] text-white font-bold text-xs flex items-center justify-center">
                        {sName.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-[#0E1B3A] block">{sName}</span>
                        <span className="text-[10px] text-[#5D6B82] font-mono">
                          {sCode} • {firstEnr?.program_name || 'Programa no especificado'} ({firstEnr?.gestion || 'Gestión N/A'})
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#1D395D] group-hover:translate-x-1 transition-transform">
                      Abrir 360° →
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4. ACTIVE EXPEDIENTE VIEW FOR VALID STUDENT & ENROLLMENT
  const studentFullName = studentData.fullName || (studentData as any).full_name || 'Estudiante sin nombre';
  const studentCode = studentData.student_code || 'Sin código';
  const studentCI = studentData.dni || (studentData as any).ci || 'Sin CI';

  // Relational data collections
  const reqKey = currentEnrollment.program_id || '';
  const requirements = Array.isArray(PROGRAM_REQUIREMENTS_DATABASE[reqKey]) 
    ? PROGRAM_REQUIREMENTS_DATABASE[reqKey] 
    : Array.isArray(PROGRAM_REQUIREMENTS_DATABASE['prog-mae-adm'])
    ? PROGRAM_REQUIREMENTS_DATABASE['prog-mae-adm']
    : [];

  const enrKey = currentEnrollment.id || '';
  const docSubmissions = Array.isArray(DOCUMENT_SUBMISSIONS_DATABASE[enrKey]) ? DOCUMENT_SUBMISSIONS_DATABASE[enrKey] : [];
  const riskPrediction = ENROLLMENT_RISK_DATABASE[enrKey] || null;
  const financialQuotas = Array.isArray(FINANCIAL_QUOTAS_DATABASE[enrKey]) ? FINANCIAL_QUOTAS_DATABASE[enrKey] : [];
  const academicCourses = Array.isArray(ACADEMIC_COURSES_DATABASE[enrKey]) ? ACADEMIC_COURSES_DATABASE[enrKey] : [];
  const interactions = Array.isArray(INTERACTIONS_DATABASE[enrKey]) ? INTERACTIONS_DATABASE[enrKey] : [];
  const staticTutorings = Array.isArray(TUTORINGS_DATABASE[enrKey]) ? TUTORINGS_DATABASE[enrKey] : [];
  const commitments = Array.isArray(COMMITMENTS_DATABASE[enrKey]) ? COMMITMENTS_DATABASE[enrKey] : [];
  const tasks = Array.isArray(TASKS_DATABASE[enrKey]) ? TASKS_DATABASE[enrKey] : [];
  const alerts = Array.isArray(ALERTS_DATABASE[enrKey]) ? ALERTS_DATABASE[enrKey] : [];
  const timeline = Array.isArray(TIMELINE_DATABASE[enrKey]) ? TIMELINE_DATABASE[enrKey] : [];
  const auditLogs = Array.isArray(AUDIT_DATABASE[studentData.id || '']) ? AUDIT_DATABASE[studentData.id || ''] : [];

  // Documents Progress Calculation
  const requiredCount = requirements.filter((r) => r && r.is_required).length;
  const approvedRequiredCount = docSubmissions.filter((d) => 
    d && (d.status === 'Conforme' || d.status === 'Aprobado' || d.status === 'Corregido')
  ).length;
  const docProgressPercentage = requiredCount > 0 ? Math.round((approvedRequiredCount / requiredCount) * 100) : 100;

  // Unified Tutoring Sessions
  const normSName = normalizeText(studentFullName);
  const normSCode = normalizeText(studentCode);
  const normSId = normalizeText(studentData.id);
  const normEId = normalizeText(currentEnrollment.id);

  const matchedDataStoreTutorings = dataStoreTutorings.filter((t) => {
    if (!t) return false;
    const tEId = normalizeText(t.enrollment_id);
    const tSId = normalizeText(t.student_id);
    const tCode = normalizeText(t.participant_code);
    const tName = normalizeText(t.participant_name);

    if (normEId && tEId && normEId === tEId) return true;
    if (normSId && tSId && normSId === tSId) return true;
    if (normSCode && tCode && (tCode.includes(normSCode) || normSCode.includes(tCode))) return true;
    if (normSName && tName && (tName.includes(normSName) || normSName.includes(tName))) return true;

    return false;
  });

  const formattedStaticTutorings: TutorshipRecord[] = staticTutorings.map((st) => ({
    id: st.id || 'TUT-STAT',
    participant_name: studentFullName,
    participant_code: studentCode,
    student_id: studentData.id,
    enrollment_id: currentEnrollment.id,
    campus: currentEnrollment.campus_name || 'Sede Santa Cruz',
    program_type: 'Posgrado',
    program_name: currentEnrollment.program_name || 'Programa sin nombre',
    gestion: currentEnrollment.gestion || '2026-I',
    version: 'Versión I',
    module_name: st.course_name || 'Módulo académico',
    attention_type: 'Tutoría académica',
    reason: st.notes || 'Acompañamiento y seguimiento académico del estudiante',
    tutor_name: st.tutor_name || 'Tutor sin asignar',
    date: st.scheduled_at || 'Fecha no definida',
    start_time: '15:00',
    end_time: '16:00',
    modality: 'Virtual',
    priority: 'Media',
    notes: st.notes || '',
    registered_by: 'Coordinación Académica',
    status: (st.status as any) || 'Programada',
    history: [],
  }));

  const allTutoringsMap = new Map<string, TutorshipRecord>();
  matchedDataStoreTutorings.forEach((t) => allTutoringsMap.set(t.id, t));
  formattedStaticTutorings.forEach((t) => {
    if (!allTutoringsMap.has(t.id)) {
      allTutoringsMap.set(t.id, t);
    }
  });

  const studentTutorings = Array.from(allTutoringsMap.values());

  // Permissions
  const userRoleCode = user.role?.code || user.roles?.[0]?.code || user.primary_role_code;
  const canViewRisk = userRoleCode === 'administrador' || userRoleCode === 'gerencia' || userRoleCode === 'coordinacion_academica' || userRoleCode === 'admisiones';
  const canViewAudit = userRoleCode === 'administrador' || userRoleCode === 'gerencia';

  return (
    <div className="space-y-6 select-none">
      {/* Top Navigation Bar */}
      {onBackToList && (
        <button
          onClick={onBackToList}
          className="px-3.5 py-1.5 text-xs font-bold bg-white text-[#0E1B3A] hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl shadow-sm transition-all flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 text-[#1D395D]" />
          Volver al Listado de Estudiantes
        </button>
      )}

      {/* EXPEDIENTE 360° INSTITUTIONAL HEADER */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1D395D] text-white font-black text-xl flex items-center justify-center border-2 border-[#2D4F7D] shadow-md">
              {studentFullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full font-mono">
                  {studentCode}
                </span>
                <span className="text-xs text-[#D9E1EC] font-mono">
                  CI: {studentCI}
                </span>
              </div>
              <h2 className="text-2xl font-black text-white">{studentFullName}</h2>
              <p className="text-xs text-[#D9E1EC] mt-0.5 flex items-center gap-2">
                <span>{currentEnrollment.program_name || 'Programa no asignado'}</span>
                <span>•</span>
                <span>{currentEnrollment.campus_name || 'Sede Santa Cruz'}</span>
                <span>•</span>
                <span>{currentEnrollment.modality_name || 'Modalidad N/A'}</span>
              </p>
            </div>
          </div>

          {/* PROGRAM OR ENROLLMENT SELECTOR */}
          <div className="bg-[#1D395D] p-3 rounded-xl border border-[#2D4F7D] min-w-[280px]">
            <label className="text-[10px] font-bold uppercase text-[#D9E1EC] block mb-1">
              Programa o inscripción consultada:
            </label>
            <select
              value={currentEnrollment.id}
              onChange={(e) => setCurrentEnrollmentId(e.target.value)}
              className="w-full bg-[#0E1B3A] text-white border border-[#2D4F7D] rounded-lg text-xs p-2 outline-none font-medium"
            >
              {enrollments.map((enr) => (
                <option key={enr.id} value={enr.id}>
                  {enr.program_name || 'Programa'} ({enr.gestion || 'Gestión N/A'}) [{enr.status || 'Activo'}]
                </option>
              ))}
            </select>
            {enrollments.length > 1 && (
              <span className="text-[10px] text-[#F0DD00] block mt-1 font-mono">
                ✓ Cambiar la selección actualiza todas las pestañas
              </span>
            )}
          </div>
        </div>

        {/* Operational Metrics Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-3 border-t border-[#2D4F7D] text-xs">
          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Estado Inscripción:</span>
            <span className={`font-bold ${currentEnrollment.status === 'Activo' ? 'text-[#16A34A]' : 'text-[#F59E0B]'}`}>
              {currentEnrollment.status || 'Activo'}
            </span>
          </div>

          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Etapa Actual:</span>
            <span className="font-bold text-white">{currentEnrollment.current_stage_name || 'En Cursada'}</span>
          </div>

          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Responsable:</span>
            <span className="font-bold text-white">{currentEnrollment.responsible_user_name || 'Coordinación'}</span>
          </div>

          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Fecha Inscripción:</span>
            <span className="font-bold text-white">{currentEnrollment.enrollment_date || 'Sin fecha'}</span>
          </div>

          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Última Interacción:</span>
            <span className="font-bold text-white">{currentEnrollment.last_interaction_date || 'Reciente'}</span>
          </div>

          <div className="p-2.5 bg-[#1D395D]/60 rounded-xl border border-[#2D4F7D]">
            <span className="text-[#D9E1EC] text-[10px] block">Próxima Acción:</span>
            <span className="font-bold text-[#F0DD00] text-[11px] truncate block">{currentEnrollment.next_action || 'Ninguna'}</span>
          </div>
        </div>
      </div>

      {/* EXPEDIENTE TABS NAVIGATION */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] p-2 shadow-sm overflow-x-auto">
        <div className="flex items-center gap-1 text-xs font-bold min-w-max">
          {[
            { id: 'resumen', label: 'Resumen' },
            { id: 'personales', label: 'Datos personales' },
            { id: 'inscripcion', label: 'Inscripción' },
            { id: 'documentos', label: `Documentos (${approvedRequiredCount}/${requiredCount})` },
            { id: 'academico', label: 'Seguimiento académico' },
            { id: 'financiero', label: 'Seguimiento financiero' },
            { id: 'interacciones', label: `Interacciones (${interactions.length})` },
            { id: 'tutorias', label: `Tutorías (${studentTutorings.length})` },
            { id: 'compromisos', label: `Compromisos (${commitments.length})` },
            { id: 'tareas', label: `Tareas (${tasks.length})` },
            { id: 'alertas', label: `Alertas (${alerts.length})` },
            { id: 'timeline', label: 'Línea de tiempo' },
            ...(canViewRisk ? [{ id: 'riesgo', label: 'Riesgo' }] : []),
            ...(canViewAudit ? [{ id: 'auditoria', label: 'Auditoría' }] : []),
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-[#1D395D] text-white shadow-md'
                  : 'text-[#5D6B82] hover:bg-[#EEF2F7] hover:text-[#0E1B3A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TABS PANELS */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm text-xs space-y-6">
        
        {/* TAB 1: RESUMEN */}
        {activeTab === 'resumen' && (
          <div className="space-y-6">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Resumen Ejecutivo de la Inscripción Consultada
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl space-y-2">
                <span className="text-[#5D6B82] block">Promedio Académico (GPA):</span>
                <span className="text-2xl font-black text-[#0E1B3A]">{currentEnrollment.gpa ?? 10.0} / 20</span>
                <p className="text-[11px] text-[#1D395D]">Periodo {currentEnrollment.gestion || '2026-I'}</p>
              </div>

              <div className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/20 rounded-2xl space-y-2">
                <span className="text-[#5D6B82] block">Avance de Expediente Documental:</span>
                <span className="text-2xl font-black text-[#16A34A]">{docProgressPercentage}% Aprobado</span>
                <p className="text-[11px] text-[#16A34A]">{approvedRequiredCount} de {requiredCount} documentos obligatorios listos</p>
              </div>

              <div className="p-4 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-2xl space-y-2">
                <span className="text-[#5D6B82] block">Estado del Nivel de Riesgo:</span>
                <span className="text-2xl font-black text-[#F59E0B]">Riesgo {currentEnrollment.status === 'En Riesgo' ? 'Alto' : 'Bajo'}</span>
                <p className="text-[11px] text-[#F59E0B]">Evaluado en base a {currentEnrollment.enrollment_code || 'inscripción'}</p>
              </div>
            </div>

            <div className="p-4 bg-[#F5F7FA] border border-[#D9E1EC] rounded-2xl space-y-2">
              <h4 className="font-bold text-[#0E1B3A] text-xs">Próxima Acción Programada:</h4>
              <p className="text-[#1B2B44] font-semibold">{currentEnrollment.next_action || 'Sin acciones pendientes'}</p>
            </div>
          </div>
        )}

        {/* TAB 2: DATOS PERSONALES */}
        {activeTab === 'personales' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Información del Participante
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Nombre Completo:</span>
                <strong className="text-[#0E1B3A]">{studentFullName}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Cédula de Identidad / DNI:</span>
                <strong className="text-[#0E1B3A]">{studentCI}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Código Estudiantil:</span>
                <strong className="text-[#0E1B3A]">{studentCode}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Correo Electrónico:</span>
                <strong className="text-[#0E1B3A]">{studentData.email || 'No registrado'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Teléfono de Contacto:</span>
                <strong className="text-[#0E1B3A]">{studentData.phone || 'No registrado'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Dirección Domiciliaria:</span>
                <strong className="text-[#0E1B3A]">{studentData.address || 'No registrada'}</strong>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INSCRIPCIÓN */}
        {activeTab === 'inscripcion' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Detalle Técnico de la Matriculación Consultada
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Programa Académico:</span>
                <strong className="text-[#1D395D]">{currentEnrollment.program_name || 'No asignado'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Código de Matrícula:</span>
                <strong className="text-[#0E1B3A]">{currentEnrollment.enrollment_code || 'Sin código'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Sede de Estudios:</span>
                <strong className="text-[#0E1B3A]">{currentEnrollment.campus_name || 'Sede Santa Cruz'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Modalidad:</span>
                <strong className="text-[#0E1B3A]">{currentEnrollment.modality_name || 'Semi-presencial'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Gestión Académica:</span>
                <strong className="text-[#0E1B3A]">{currentEnrollment.gestion || '2026-I'}</strong>
              </div>
              <div className="p-3.5 bg-[#F5F7FA] rounded-xl border border-[#D9E1EC] space-y-1">
                <span className="text-[#5D6B82] font-bold block text-[10px]">Fecha de Inicio / Alta:</span>
                <strong className="text-[#0E1B3A]">{currentEnrollment.enrollment_date || 'Fecha no definida'}</strong>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DOCUMENTOS */}
        {activeTab === 'documentos' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Expediente Documental Digital
            </h3>
            <div className="space-y-3">
              {requirements.map((req) => {
                const doc = docSubmissions.find((d) => d && d.program_requirement_id === req.id);
                const status = doc?.status || 'Pendiente';

                return (
                  <div key={req.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between gap-4">
                    <div>
                      <span className="font-bold text-[#0E1B3A] block">{req.document_type_name || 'Documento Requerido'}</span>
                      <span className="text-[10px] text-[#5D6B82]">{req.is_required ? 'Obligatorio para habilitación' : 'Opcional'}</span>
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border ${
                      status === 'Conforme' || status === 'Aprobado' || status === 'Corregido'
                        ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                        : status === 'Observado'
                        ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30'
                        : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
                    }`}>
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: SEGUIMIENTO ACADÉMICO */}
        {activeTab === 'academico' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Rendimiento y Calificaciones por Módulo
            </h3>
            {academicCourses.length > 0 ? (
              <div className="space-y-3">
                {academicCourses.map((c) => (
                  <div key={c.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                    <div>
                      <strong className="text-[#0E1B3A] block">{c.course_name || 'Módulo'}</strong>
                      <span className="text-[10px] text-[#5D6B82]">Docente: {c.professor || 'Sin asignar'}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-[#1D395D] block">{c.partial_grade ?? 'N/A'} / 20</span>
                      <span className="text-[10px] text-[#5D6B82]">{c.status || 'En Cursada'}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#5D6B82] italic">Sin módulos calificados registrados en esta gestión.</p>
            )}
          </div>
        )}

        {/* TAB 6: SEGUIMIENTO FINANCIERO */}
        {activeTab === 'financiero' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Estado de Cuotas y Plan de Pagos
            </h3>
            {financialQuotas.length > 0 ? (
              <div className="space-y-3">
                {financialQuotas.map((q) => (
                  <div key={q.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                    <div>
                      <strong className="text-[#0E1B3A] block">{q.quota_number || 'Cuota'}</strong>
                      <span className="text-[10px] text-[#5D6B82]">Vencimiento: {q.due_date || 'Fecha no definida'}</span>
                    </div>
                    <div className="text-right">
                      <strong className="text-[#0E1B3A] block">Bs. {q.amount ?? 0}</strong>
                      <span className={`text-[10px] font-bold ${q.status === 'Pagado' ? 'text-[#16A34A]' : 'text-[#F59E0B]'}`}>
                        {q.status || 'Pendiente'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#5D6B82] italic">No hay cuotas programadas para esta inscripción.</p>
            )}
          </div>
        )}

        {/* TAB 7: INTERACCIONES */}
        {activeTab === 'interacciones' && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Bitácora de Contacto e Interacciones
            </h3>
            {interactions.length > 0 ? (
              interactions.map((i) => (
                <div key={i.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#1D395D]">{i.type || 'Interacción'} — {i.user_name || 'Usuario'}</span>
                    <span className="text-[#5D6B82] font-mono text-[10px]">{i.created_at || 'Fecha no definida'}</span>
                  </div>
                  <p className="text-[#1B2B44]">{i.description || 'Sin descripción'}</p>
                  <p className="text-[11px] font-bold text-[#16A34A]">Resultado: {i.outcome || 'Registrado'}</p>
                </div>
              ))
            ) : (
              <p className="text-[#5D6B82] italic">No hay interacciones registradas.</p>
            )}
          </div>
        )}

        {/* TAB 8: TUTORÍAS */}
        {activeTab === 'tutorias' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2F7] pb-3">
              <div>
                <h3 className="font-bold text-sm text-[#0E1B3A]">
                  Bitácora de Sesiones de Tutoría, Nivelación y Apoyo
                </h3>
                <p className="text-[11px] text-[#5D6B82]">
                  Acompañamiento psicopedagógico y académico sincronizado con el módulo central.
                </p>
              </div>
              <button
                onClick={() => setIsTutoringModalOpen(true)}
                className="px-3.5 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Programar Tutoría para este Estudiante
              </button>
            </div>

            {studentTutorings.length > 0 ? (
              <div className="space-y-3">
                {studentTutorings.map((t) => {
                  const tId = t.id || 'TUT-N/A';
                  const tModule = t.module_name || t.program_name || 'Módulo no especificado';
                  const tTutor = t.tutor_name || 'Sin tutor asignado';
                  const tReason = t.reason || t.notes || 'Sin motivo registrado';
                  const tDate = t.date || 'Fecha no definida';
                  const tTime = (t.start_time && t.end_time) ? `${t.start_time} - ${t.end_time}` : 'Horario a coordinar';
                  const tCampus = t.campus || 'Sede Santa Cruz';
                  const tModality = t.modality || 'Virtual';
                  const tStatus = t.status || 'Programada';
                  const tAttention = t.attention_type || 'Tutoría académica';

                  return (
                    <div 
                      key={tId} 
                      className="p-4 bg-[#EEF2F7]/50 hover:bg-[#EEF2F7] border border-[#D9E1EC] rounded-2xl space-y-2.5 transition-all shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E1EC] pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-white rounded-md font-mono">
                            {tId}
                          </span>
                          <span className="font-bold text-[#0E1B3A] text-xs">
                            {tAttention} — {tModule}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${
                            tStatus === 'Completada'
                              ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                              : tStatus === 'Cancelada'
                              ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30'
                              : 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30'
                          }`}>
                            {tStatus}
                          </span>
                          <button
                            onClick={() => {
                              setSelectedTutoringDetail(t);
                              setIsDetailModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-white hover:bg-[#EEF2F7] text-[#1D395D] border border-[#D9E1EC] text-[11px] font-bold rounded-lg transition-all flex items-center gap-1 shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#1D395D]" />
                            Ver Detalle
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11px] text-[#5D6B82]">
                        <div>
                          <span className="text-[#5D6B82] font-bold block text-[10px]">Tutor Responsable:</span>
                          <strong className="text-[#0E1B3A]">{tTutor}</strong>
                        </div>
                        <div>
                          <span className="text-[#5D6B82] font-bold block text-[10px]">Fecha y Horario:</span>
                          <strong className="text-[#0E1B3A]">{tDate} ({tTime})</strong>
                        </div>
                        <div>
                          <span className="text-[#5D6B82] font-bold block text-[10px]">Modalidad & Sede:</span>
                          <strong className="text-[#0E1B3A]">{tModality} • {tCampus}</strong>
                        </div>
                        <div>
                          <span className="text-[#5D6B82] font-bold block text-[10px]">Resultado / Estado:</span>
                          <strong className="text-[#16A34A]">
                            {t.result ? `${t.result.attendance} — ${t.result.outcome}` : 'Pendiente de sesión'}
                          </strong>
                        </div>
                      </div>

                      <div className="bg-white p-2.5 rounded-xl border border-[#D9E1EC] text-[11px]">
                        <span className="font-bold text-[#0E1B3A]">Motivo / Temática: </span>
                        <span className="text-[#1B2B44]">{tReason}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#F5F7FA] border border-dashed border-[#D9E1EC] rounded-2xl p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2F7] border border-[#D9E1EC] text-[#1D395D] flex items-center justify-center mx-auto">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-[#0E1B3A] text-sm">
                    El participante no tiene tutorías, nivelaciones o recuperatorios registrados.
                  </h4>
                  <p className="text-xs text-[#5D6B82] max-w-md mx-auto">
                    Puede agendar una nueva sesión de tutoría académica o acompañamiento psicopedagógico utilizando el botón a continuación.
                  </p>
                </div>
                <button
                  onClick={() => setIsTutoringModalOpen(true)}
                  className="px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold rounded-xl text-xs shadow transition-all inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Programar Tutoría para este Estudiante
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 9: COMPROMISOS */}
        {activeTab === 'compromisos' && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Compromisos Firmados por la Inscripción
            </h3>
            {commitments.length > 0 ? (
              commitments.map((c) => (
                <div key={c.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#0E1B3A]">{c.type || 'Compromiso'}: {c.description || 'Sin detalle'}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded">{c.status || 'Vigente'}</span>
                  </div>
                  <p className="text-[#5D6B82] font-mono text-[10px]">Fecha Límite: {c.target_date || 'No definida'} | Acordado por: {c.agreed_by || 'SIAO'}</p>
                </div>
              ))
            ) : (
              <p className="text-[#5D6B82] italic">No hay compromisos registrados.</p>
            )}
          </div>
        )}

        {/* TAB 10: TAREAS */}
        {activeTab === 'tareas' && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Tareas Operativas Asignadas sobre este Expediente
            </h3>
            {tasks.length > 0 ? (
              tasks.map((tk) => (
                <div key={tk.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#0E1B3A]">{tk.title || 'Tarea'}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-white rounded">{tk.status || 'Pendiente'}</span>
                  </div>
                  <p className="text-[#5D6B82] font-mono text-[10px]">Asignado a: {tk.assigned_to || 'Operativo'} | Vence: {tk.due_date || 'No definida'}</p>
                </div>
              ))
            ) : (
              <p className="text-[#5D6B82] italic">No hay tareas pendientes registradas para este expediente.</p>
            )}
          </div>
        )}

        {/* TAB 11: ALERTAS */}
        {activeTab === 'alertas' && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Alertas Activas del Expediente
            </h3>
            {alerts.length > 0 ? (
              alerts.map((al) => (
                <div key={al.id} className="p-3 bg-[#DC2626]/10 border border-[#DC2626]/30 rounded-xl space-y-1">
                  <span className="font-bold text-[#DC2626] block">{al.title || 'Alerta de riesgo'}</span>
                  <p className="text-[#DC2626] text-[11px]">Severidad: {al.severity || 'Media'} | Creada: {al.created_at || 'Reciente'}</p>
                </div>
              ))
            ) : (
              <p className="text-[#5D6B82] italic">No hay alertas activas en este expediente.</p>
            )}
          </div>
        )}

        {/* TAB 12: LÍNEA DE TIEMPO */}
        {activeTab === 'timeline' && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Cronograma Histórico de Hitos
            </h3>
            <div className="space-y-3">
              {timeline.length > 0 ? (
                timeline.map((tm) => (
                  <div key={tm.id} className="flex gap-3 items-start border-l-2 border-[#1D395D] pl-3 py-1">
                    <div>
                      <span className="text-[10px] font-mono text-[#1D395D] font-bold block">{tm.date || 'Fecha N/A'}</span>
                      <strong className="text-[#0E1B3A]">{tm.title || 'Hito'}</strong>
                      <p className="text-[#5D6B82] text-[11px]">{tm.description || ''}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[#5D6B82] italic">Sin eventos registrados en la línea de tiempo.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 13: RIESGO DE DESERCIÓN */}
        {activeTab === 'riesgo' && canViewRisk && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Evaluación de Riesgo de Deserción de esta Inscripción
            </h3>
            {riskPrediction ? (
              <div className="space-y-4">
                <div className="p-4 bg-[#0E1B3A] text-white rounded-2xl flex justify-between items-center border border-[#2D4F7D]">
                  <div>
                    <span className="text-[#D9E1EC] text-[10px] uppercase font-bold block">Puntaje de Riesgo Calculado:</span>
                    <span className="text-3xl font-black text-[#DC2626]">{riskPrediction.score ?? 0} / 100</span>
                    <span className="text-xs text-[#D9E1EC] block font-mono">Algoritmo {riskPrediction.algorithm_version || 'v2.4'}</span>
                  </div>
                  <span className="px-3 py-1 bg-[#DC2626] text-white font-bold rounded-xl text-xs">
                    Riesgo {riskPrediction.risk_level || 'Evaluado'}
                  </span>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-[#0E1B3A]">Factores Ponderados Identificados:</h4>
                  {Array.isArray(riskPrediction.factors) && riskPrediction.factors.map((f, idx) => (
                    <div key={idx} className="p-3 bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-xl flex justify-between items-center">
                      <span className="font-medium text-[#0E1B3A]">{f.factor}</span>
                      <strong className="text-[#F59E0B] font-mono">+{f.points} pts</strong>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl">
                  <strong className="text-[#16A34A] block mb-1">Recomendación IA del Sistema:</strong>
                  <p className="text-[#0E1B3A]">{riskPrediction.recommendation || 'Realizar entrevista de seguimiento.'}</p>
                </div>
              </div>
            ) : (
              <p className="text-[#5D6B82] italic">No hay cálculo de riesgo registrado para esta inscripción.</p>
            )}
          </div>
        )}

        {/* TAB 14: AUDITORÍA */}
        {activeTab === 'auditoria' && canViewAudit && (
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-[#0E1B3A] border-b border-[#EEF2F7] pb-3">
              Bitácora de Auditoría de Acceso e Interacciones
            </h3>
            {auditLogs.length > 0 ? (
              auditLogs.map((aud) => (
                <div key={aud.id} className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl font-mono text-[11px] space-y-0.5">
                  <div className="flex justify-between text-[#0E1B3A] font-bold">
                    <span>{aud.action || 'Acceso'} — {aud.user_name || 'Usuario'} ({aud.user_role || 'Rol'})</span>
                    <span>{aud.timestamp || 'Fecha'}</span>
                  </div>
                  <p className="text-[#5D6B82]">IP: {aud.ip_address || '127.0.0.1'} | {aud.details || ''}</p>
                </div>
              ))
            ) : (
              <p className="text-[#5D6B82] italic">Sin registros de auditoría para este estudiante.</p>
            )}
          </div>
        )}

      </div>

      {/* TUTORING MODAL FOR PROGRAMMING NEW SESSION */}
      <TutoringModal
        isOpen={isTutoringModalOpen}
        onClose={() => setIsTutoringModalOpen(false)}
        initialParticipant={{
          name: studentFullName,
          code: studentCode,
          student_id: studentData.id,
          enrollment_id: currentEnrollment.id,
        }}
      />

      {/* TUTORING DETAIL MODAL FOR VIEWING/EDITING DETAILS */}
      <TutoringDetailModal
        isOpen={isDetailModalOpen}
        tutorship={selectedTutoringDetail}
        onClose={() => setIsDetailModalOpen(false)}
        onEdit={(t) => {
          setIsDetailModalOpen(false);
          setIsTutoringModalOpen(true);
        }}
      />
    </div>
  );
};
