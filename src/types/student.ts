import { RiskLevel, ModalityType, CampusType } from './management';

export interface Enrollment {
  id: string;
  student_id: string;
  program_id: string;
  program_name: string;
  campus_id: string;
  campus_name: CampusType;
  modality_id: string;
  modality_name: ModalityType;
  academic_period_id: string;
  gestion: string; // e.g. '2026-I', '2024-II'
  enrollment_code: string;
  enrollment_date: string;
  current_stage_id: string;
  current_stage_name: string;
  responsible_user_id: string;
  responsible_user_name: string;
  status: 'Activo' | 'En Riesgo' | 'Completado' | 'Retirado' | 'Inactivo' | 'Graduado';
  started_at: string;
  completed_at?: string | null;
  gpa: number;
  last_interaction_date: string;
  next_action: string;
  is_active: boolean; // Flag for active primary enrollment
}

export type DocumentStatus = 
  | 'Pendiente'
  | 'Presentado'
  | 'En revisión'
  | 'Conforme'
  | 'Aprobado' // Backward compatibility alias for Conforme
  | 'Observado'
  | 'Corrección pendiente'
  | 'Corregido'
  | 'No aplica';

export interface ProgramRequirement {
  id: string;
  program_type?: 'Maestría' | 'Diplomado' | 'Doctorado' | 'Especialidad' | 'Curso Especializado' | 'Todos';
  program_id: string;
  program_name?: string;
  gestion?: string; // e.g. '2026-I', '2026-II', 'Todas'
  version?: string; // e.g. 'Versión I', 'Versión II', 'Todas'
  campus_id?: string; // e.g. 'camp-1', 'Todas'
  campus_name?: string;
  document_type_id: string;
  document_type_name: string;
  is_required: boolean;
  validity_days: number;
  instructions: string;
  display_order: number;
  is_active: boolean;
}

export interface DocumentSubmission {
  id: string;
  student_id: string;
  enrollment_id: string;
  program_requirement_id: string;
  document_name: string;
  file_url?: string;
  file_size?: string;
  status: DocumentStatus;
  submission_date?: string;
  review_date?: string;
  reviewed_by?: string;
  review_notes?: string;
}

export interface EnrollmentRiskPrediction {
  id: string;
  student_id: string;
  enrollment_id: string;
  program_id: string;
  score: number; // 0-100
  risk_level: RiskLevel;
  calculated_at: string;
  algorithm_version: string;
  factors: { factor: string; points: number; category: string }[];
  recommendation: string;
}

export interface StudentInteraction {
  id: string;
  student_id: string;
  enrollment_id: string;
  type: 'Llamada' | 'Correo' | 'Reunión Presencial' | 'WhatsApp' | 'Atención Ventanilla';
  description: string;
  user_name: string;
  created_at: string;
  outcome: string;
}

export interface StudentTutoringSession {
  id: string;
  student_id: string;
  enrollment_id: string;
  tutor_name: string;
  course_name: string;
  scheduled_at: string;
  status: 'Programada' | 'Completada' | 'Cancelada' | 'Pendiente';
  notes?: string;
}

export interface StudentCommitment {
  id: string;
  student_id: string;
  enrollment_id: string;
  type: 'Académico' | 'Financiero' | 'Documental';
  description: string;
  target_date: string;
  status: 'Vigente' | 'Cumplido' | 'Incumplido';
  agreed_by: string;
}

export interface StudentTaskItem {
  id: string;
  student_id: string;
  enrollment_id: string;
  title: string;
  assigned_to: string;
  due_date: string;
  priority: 'Alta' | 'Media' | 'Baja';
  status: 'Pendiente' | 'En Proceso' | 'Completada';
}

export interface StudentAlertItem {
  id: string;
  student_id: string;
  enrollment_id: string;
  title: string;
  severity: 'Crítica' | 'Alta' | 'Media' | 'Baja';
  created_at: string;
  status: 'Activa' | 'En Atención' | 'Resuelta';
}

export interface StudentFinancialQuota {
  id: string;
  student_id: string;
  enrollment_id: string;
  quota_number: string; // e.g. 'Cuota 01'
  due_date: string;
  amount: number;
  status: 'Pagado' | 'Vencido' | 'Pendiente';
  payment_date?: string;
  receipt_code?: string;
}

export interface StudentAcademicCourseItem {
  id: string;
  enrollment_id: string;
  course_code: string;
  course_name: string;
  credits: number;
  professor: string;
  partial_grade: number;
  final_grade?: number;
  attendance_percentage: number;
  status: 'En Curso' | 'Aprobado' | 'Desaprobado';
}

export interface StudentTimelineEventItem {
  id: string;
  enrollment_id: string;
  date: string;
  title: string;
  description: string;
  category: 'Matrícula' | 'Documento' | 'Pago' | 'Académico' | 'Tutoría' | 'Alerta';
  actor: string;
}

export interface StudentAuditLogItem {
  id: string;
  student_id: string;
  enrollment_id?: string;
  action: string;
  user_name: string;
  user_role: string;
  ip_address: string;
  timestamp: string;
  details: string;
}

export interface FullStudentData {
  id: string;
  student_code: string;
  fullName: string;
  dni: string;
  email: string;
  phone: string;
  address: string;
  birth_date: string;
  guardian_name?: string;
  guardian_phone?: string;
  enrollments: Enrollment[];
}
