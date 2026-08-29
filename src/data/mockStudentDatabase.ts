import {
  FullStudentData,
  ProgramRequirement,
  DocumentSubmission,
  EnrollmentRiskPrediction,
  StudentInteraction,
  StudentTutoringSession,
  StudentCommitment,
  StudentTaskItem,
  StudentAlertItem,
  StudentFinancialQuota,
  StudentAcademicCourseItem,
  StudentTimelineEventItem,
  StudentAuditLogItem
} from '../types/student';

// Program Requirements Map
export const PROGRAM_REQUIREMENTS_DATABASE: Record<string, ProgramRequirement[]> = {
  'prog-mae-adm': [
    { id: 'req-1', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-ci', document_type_name: 'Cédula de Identidad (CI Vigente)', is_required: true, validity_days: 365, instructions: 'Fotocopia simple a color y legible por ambas caras.', display_order: 1, is_active: true },
    { id: 'req-2', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-diploma', document_type_name: 'Diploma Académico de Licenciatura', is_required: true, validity_days: 0, instructions: 'Fotocopia legalizada o certificado digital oficial.', display_order: 2, is_active: true },
    { id: 'req-3', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-tpn', document_type_name: 'Título en Provisión Nacional (TPN)', is_required: true, validity_days: 0, instructions: 'Fotocopia legalizada de TPN cuando corresponda.', display_order: 3, is_active: true },
    { id: 'req-4', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-form', document_type_name: 'Formulario de Inscripción Posgrado Firmado', is_required: true, validity_days: 0, instructions: 'Documento en PDF firmado por el postulante.', display_order: 4, is_active: true },
    { id: 'req-5', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-pago', document_type_name: 'Comprobante de Pago de Inscripción / Matrícula', is_required: true, validity_days: 0, instructions: 'Comprobante de depósito o transferencia bancaria.', display_order: 5, is_active: true },
    { id: 'req-6', program_type: 'Maestría', program_id: 'prog-mae-adm', program_name: 'Maestría en Administración de Empresas (MBA)', gestion: '2026-I', version: 'Versión I', campus_id: 'camp-1', campus_name: 'La Paz Central', document_type_id: 'doc-foto', document_type_name: 'Fotografía Digital 4x4 Fondo Plomo Neutral', is_required: false, validity_days: 365, instructions: 'Archivo digital JPG en alta resolución (Dato demostrativo).', display_order: 6, is_active: true },
  ],
  'prog-dip-edu': [
    { id: 'req-7', program_type: 'Diplomado', program_id: 'prog-dip-edu', program_name: 'Diplomado en Educación Superior', gestion: '2026-I', version: 'Versión II', campus_id: 'camp-scz', campus_name: 'Santa Cruz Central', document_type_id: 'doc-ci', document_type_name: 'Cédula de Identidad (CI Vigente)', is_required: true, validity_days: 365, instructions: 'Copia a color.', display_order: 1, is_active: true },
    { id: 'req-8', program_type: 'Diplomado', program_id: 'prog-dip-edu', program_name: 'Diplomado en Educación Superior', gestion: '2026-I', version: 'Versión II', campus_id: 'camp-scz', campus_name: 'Santa Cruz Central', document_type_id: 'doc-diploma', document_type_name: 'Diploma Académico / Grado Universitario', is_required: true, validity_days: 0, instructions: 'Documento digital escaneado.', display_order: 2, is_active: true },
    { id: 'req-9', program_type: 'Diplomado', program_id: 'prog-dip-edu', program_name: 'Diplomado en Educación Superior', gestion: '2026-I', version: 'Versión II', campus_id: 'camp-scz', campus_name: 'Santa Cruz Central', document_type_id: 'doc-form', document_type_name: 'Formulario de Inscripción', is_required: true, validity_days: 0, instructions: 'Llenado online y firmado.', display_order: 3, is_active: true },
    { id: 'req-10', program_type: 'Diplomado', program_id: 'prog-dip-edu', program_name: 'Diplomado en Educación Superior', gestion: '2026-I', version: 'Versión II', campus_id: 'camp-scz', campus_name: 'Santa Cruz Central', document_type_id: 'doc-pago', document_type_name: 'Comprobante de Pago de Matrícula', is_required: true, validity_days: 0, instructions: 'Voucher o transferencia.', display_order: 4, is_active: true },
  ],
};

// Full Database of Students with Multiple Enrollments
export const FULL_STUDENTS_DATABASE: FullStudentData[] = [
  {
    id: 'est-001',
    student_code: '2025-10482',
    fullName: 'Juan Pérez Mendoza',
    dni: '4589210-LP',
    email: 'juan.perez@siao.test',
    phone: '+591 712 34567',
    address: 'Av. 6 de Agosto N° 2412, Sopocachi, La Paz',
    birth_date: '1992-05-14',
    guardian_name: 'María Mendoza de Pérez',
    guardian_phone: '+591 718 11223',
    enrollments: [
      {
        id: 'enr-juan-002',
        student_id: 'est-001',
        program_id: 'prog-mae-adm',
        program_name: 'Maestría en Administración de Empresas (MBA)',
        campus_id: 'camp-1',
        campus_name: 'La Paz Central',
        modality_id: 'mod-1',
        modality_name: 'Semi-presencial',
        academic_period_id: 'period-2026-1',
        gestion: '2026-I',
        enrollment_code: 'MAT-2026-MAE-082',
        enrollment_date: '2026-03-10',
        current_stage_id: 'stage-doc-comp',
        current_stage_name: 'Documentación Completa',
        responsible_user_id: 'usr-carlos-mendoza',
        responsible_user_name: 'Dr. Carlos Mendoza',
        status: 'En Riesgo',
        started_at: '2026-03-15',
        completed_at: null,
        gpa: 10.4,
        last_interaction_date: 'Hace 18 días',
        next_action: 'Entrevista de tutoría psicopedagógica urgente',
        is_active: true,
      },
      {
        id: 'enr-juan-001',
        student_id: 'est-001',
        program_id: 'prog-dip-edu',
        program_name: 'Diplomado en Educación Superior',
        campus_id: 'camp-virtual',
        campus_name: 'Santa Cruz Central',
        modality_id: 'mod-virtual',
        modality_name: 'Virtual',
        academic_period_id: 'period-2024-2',
        gestion: '2024-II',
        enrollment_code: 'DIP-2024-EDU-401',
        enrollment_date: '2024-08-15',
        current_stage_id: 'stage-finalizado',
        current_stage_name: 'Graduado / Finalizado',
        responsible_user_id: 'usr-laura-benitez',
        responsible_user_name: 'Lic. Laura Benítez',
        status: 'Graduado',
        started_at: '2024-08-20',
        completed_at: '2024-12-20',
        gpa: 17.8,
        last_interaction_date: '15/12/2024',
        next_action: 'Ninguna (Programa Culminado)',
        is_active: false,
      }
    ]
  },
  {
    id: 'est-002',
    student_code: '2025-10923',
    fullName: 'Carla Sofía Gómez',
    dni: '7210948-CB',
    email: 'carla.gomez@siao.test',
    phone: '+591 723 45678',
    address: 'Av. Arce, Edificio Tobía, La Paz',
    birth_date: '2001-11-22',
    guardian_name: 'Roberto Gómez Silva',
    guardian_phone: '+591 722 99887',
    enrollments: [
      {
        id: 'enr-carla-001',
        student_id: 'est-002',
        program_id: 'prog-ing-sys',
        program_name: 'Diplomado en Educación Superior',
        campus_id: 'camp-norte',
        campus_name: 'La Paz Sucursal',
        modality_id: 'mod-semi',
        modality_name: 'Semi-presencial',
        academic_period_id: 'period-2026-1',
        gestion: '2026-I',
        enrollment_code: 'MAT-2026-SYS-192',
        enrollment_date: '2025-03-15',
        current_stage_id: 'stage-observado',
        current_stage_name: 'Con Observaciones Financieras',
        responsible_user_id: 'usr-roberto-silva',
        responsible_user_name: 'Ing. Roberto Silva',
        status: 'En Riesgo',
        started_at: '2025-03-20',
        completed_at: null,
        gpa: 9.8,
        last_interaction_date: 'Hace 21 días',
        next_action: 'Regularización de 3 cuotas en mora y cita psicopedagógica',
        is_active: true,
      }
    ]
  },
  {
    id: 'est-003',
    student_code: '2025-11204',
    fullName: 'Mateo Alejandro Vargas',
    dni: '4890123-SC',
    email: 'mateo.vargas@siao.test',
    phone: '+591 734 56789',
    address: 'Av. 6 de Marzo N° 120, El Alto',
    birth_date: '1999-02-10',
    enrollments: [
      {
        id: 'enr-mateo-001',
        student_id: 'est-003',
        program_id: 'prog-der',
        program_name: 'Diplomado en Finanzas Corporativas',
        campus_id: 'camp-sur',
        campus_name: 'El Alto',
        modality_id: 'mod-presencial',
        modality_name: 'Presencial',
        academic_period_id: 'period-2026-1',
        gestion: '2026-I',
        enrollment_code: 'MAT-2026-DER-011',
        enrollment_date: '2025-08-10',
        current_stage_id: 'stage-regular',
        current_stage_name: 'Estudiante Regular',
        responsible_user_id: 'usr-carlos-mendoza',
        responsible_user_name: 'Dr. Carlos Mendoza',
        status: 'En Riesgo',
        started_at: '2025-08-15',
        completed_at: null,
        gpa: 11.2,
        last_interaction_date: 'Hace 16 días',
        next_action: 'Compromiso de asistencia y pago de cuota 02',
        is_active: true,
      }
    ]
  },
  {
    id: 'est-004',
    student_code: '2026-90412',
    fullName: 'Lucía Fernanda Quispe',
    dni: '7344810-OR',
    email: 'lucia.quispe@siao.test',
    phone: '+591 745 67890',
    address: 'Calle San Martín N° 450, Santa Cruz de la Sierra',
    birth_date: '2003-07-04',
    enrollments: [
      {
        id: 'enr-lucia-001',
        student_id: 'est-004',
        program_id: 'prog-med-hum',
        program_name: 'Diplomado en Derecho Administrativo',
        campus_id: 'camp-central',
        campus_name: 'La Paz Central',
        modality_id: 'mod-presencial',
        modality_name: 'Presencial',
        academic_period_id: 'period-2026-1',
        gestion: '2026-I',
        enrollment_code: 'MAT-2026-MED-004',
        enrollment_date: '2026-02-01',
        current_stage_id: 'stage-admitido',
        current_stage_name: 'Admitido con Expediente Completo',
        responsible_user_id: 'usr-carlos-mendoza',
        responsible_user_name: 'Lic. Carlos Mendoza',
        status: 'Activo',
        started_at: '2026-03-01',
        completed_at: null,
        gpa: 16.5,
        last_interaction_date: 'Hace 2 días',
        next_action: 'Programación de primer módulo',
        is_active: true,
      }
    ]
  }
];

// Document Submissions DB (keyed by enrollment_id)
export const DOCUMENT_SUBMISSIONS_DATABASE: Record<string, DocumentSubmission[]> = {
  // Juan Pérez - Maestría en Administración (2026-I)
  'enr-juan-002': [
    { id: 'doc-s1', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-1', document_name: 'CI_JuanPerez_Vigente.pdf', file_size: '1.2 MB', status: 'Conforme', submission_date: '12/03/2026', review_date: '14/03/2026', reviewed_by: 'Lic. Admisiones', review_notes: 'CI verificado en SEGIP.' },
    { id: 'doc-s2', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-2', document_name: 'Diploma_Academico_Licenciatura.pdf', file_size: '2.4 MB', status: 'Conforme', submission_date: '12/03/2026', review_date: '14/03/2026', reviewed_by: 'Secretaría General ESAM', review_notes: 'Diploma verificado.' },
    { id: 'doc-s3', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-3', document_name: 'Titulo_Provision_Nacional_Licenciatura.pdf', file_size: '2.1 MB', status: 'Conforme', submission_date: '13/03/2026', review_date: '15/03/2026', reviewed_by: 'Coordinación Posgrado', review_notes: 'TPN verificado.' },
    { id: 'doc-s4', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-4', document_name: 'Formulario_Inscripcion_Posgrado.pdf', file_size: '1.1 MB', status: 'Observado', submission_date: '13/03/2026', review_date: '16/03/2026', reviewed_by: 'Comité Académico', review_notes: 'Falta firma del postulante al final del formulario.' },
    { id: 'doc-s5', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-5', document_name: 'Comprobante_Pago_Matricula.pdf', file_size: '890 KB', status: 'Corregido', submission_date: '17/03/2026', review_date: '18/03/2026', reviewed_by: 'Caja ESAM', review_notes: 'Pago validado.' },
    { id: 'doc-s6', student_id: 'est-001', enrollment_id: 'enr-juan-002', program_requirement_id: 'req-6', document_name: 'Fotografia_Digital_4x4.jpg', file_size: '450 KB', status: 'En revisión', submission_date: '20/03/2026', review_notes: 'En proceso de validación de fondo plomo.' },
  ],
};

// Enrollment Risk Predictions DB (keyed by enrollment_id)
export const ENROLLMENT_RISK_DATABASE: Record<string, EnrollmentRiskPrediction> = {
  'enr-juan-002': {
    id: 'risk-p1',
    student_id: 'est-001',
    enrollment_id: 'enr-juan-002',
    program_id: 'prog-mae-adm',
    score: 68,
    risk_level: 'Alto',
    calculated_at: '2026-07-28 12:00',
    algorithm_version: 'v2.1 SIAO Engine',
    factors: [
      { factor: 'Promedio general por debajo de 11.0 (GPA 10.4)', points: 25, category: 'Académico' },
      { factor: 'Sin interacción en plataforma por 18 días', points: 20, category: 'Asistencia' },
      { factor: 'Tutoría psicopedagógica vencida', points: 15, category: 'Tutorías' },
      { factor: '1 cuota en mora (Bs 1,200.00)', points: 8, category: 'Financiero' },
    ],
    recommendation: 'Asignar sesión urgente de nivelación académica y acuerdo de pago de cuota antes del 05 de Agosto.'
  },
  'enr-juan-001': {
    id: 'risk-p2',
    student_id: 'est-001',
    enrollment_id: 'enr-juan-001',
    program_id: 'prog-dip-edu',
    score: 5,
    risk_level: 'Bajo',
    calculated_at: '2024-12-20 18:00',
    algorithm_version: 'v1.0 SIAO Engine',
    factors: [],
    recommendation: 'Estudiante graduado con honores. Sin riesgo de deserción.'
  },
  'enr-carla-001': {
    id: 'risk-p3',
    student_id: 'est-002',
    enrollment_id: 'enr-carla-001',
    program_id: 'prog-ing-sys',
    score: 82,
    risk_level: 'Crítico',
    calculated_at: '2026-07-28 12:00',
    algorithm_version: 'v2.1 SIAO Engine',
    factors: [
      { factor: 'Bajo rendimiento (GPA 9.8)', points: 25, category: 'Académico' },
      { factor: '3 cuotas vencidas (Deuda Bs 2,100)', points: 25, category: 'Financiero' },
      { factor: 'Inactividad en aula por 21 días', points: 20, category: 'Asistencia' },
      { factor: '2 tutorías no asistidas', points: 12, category: 'Tutorías' }
    ],
    recommendation: 'Convocatoria a sesión de retención con Dirección Académica y Bienestar Estudiantil.'
  }
};

// Financial Quotas DB (keyed by enrollment_id)
export const FINANCIAL_QUOTAS_DATABASE: Record<string, StudentFinancialQuota[]> = {
  'enr-juan-002': [
    { id: 'fq-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', quota_number: 'Cuota 01 (Marzo)', due_date: '31/03/2026', amount: 1200, status: 'Pagado', payment_date: '28/03/2026', receipt_code: 'REC-2026-901' },
    { id: 'fq-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', quota_number: 'Cuota 02 (Abril)', due_date: '30/04/2026', amount: 1200, status: 'Pagado', payment_date: '02/05/2026', receipt_code: 'REC-2026-1402' },
    { id: 'fq-3', student_id: 'est-001', enrollment_id: 'enr-juan-002', quota_number: 'Cuota 03 (Mayo)', due_date: '31/05/2026', amount: 1200, status: 'Vencido' },
    { id: 'fq-4', student_id: 'est-001', enrollment_id: 'enr-juan-002', quota_number: 'Cuota 04 (Junio)', due_date: '30/06/2026', amount: 1200, status: 'Pendiente' },
  ],
  'enr-juan-001': [
    { id: 'fq-5', student_id: 'est-001', enrollment_id: 'enr-juan-001', quota_number: 'Cuota Única Diplomado', due_date: '15/08/2024', amount: 1800, status: 'Pagado', payment_date: '15/08/2024', receipt_code: 'REC-2024-881' },
  ]
};

// Academic Courses DB (keyed by enrollment_id)
export const ACADEMIC_COURSES_DATABASE: Record<string, StudentAcademicCourseItem[]> = {
  'enr-juan-002': [
    { id: 'ac-1', enrollment_id: 'enr-juan-002', course_code: 'MAE-101', course_name: 'Gerencia Estratégica & Liderazgo', credits: 4, professor: 'Dr. Fernando Thorne', partial_grade: 11, attendance_percentage: 80, status: 'En Curso' },
    { id: 'ac-2', enrollment_id: 'enr-juan-002', course_code: 'MAE-102', course_name: 'Análisis Financiero Corporativo', credits: 4, professor: 'Mg. Patricia Vance', partial_grade: 9, attendance_percentage: 65, status: 'Desaprobado' },
    { id: 'ac-3', enrollment_id: 'enr-juan-002', course_code: 'MAE-103', course_name: 'Marketing & Transformación Digital', credits: 3, professor: 'Ing. Carlos Ruiz', partial_grade: 12, attendance_percentage: 85, status: 'En Curso' },
  ],
  'enr-juan-001': [
    { id: 'ac-4', enrollment_id: 'enr-juan-001', course_code: 'DIP-01', course_name: 'Metodologías Activas de Aprendizaje', credits: 5, professor: 'Dra. Rosa Paredes', partial_grade: 18, final_grade: 18, attendance_percentage: 100, status: 'Aprobado' },
    { id: 'ac-5', enrollment_id: 'enr-juan-001', course_code: 'DIP-02', course_name: 'Evaluación Formativa y EdTech', credits: 5, professor: 'Mg. Jorge Benavides', partial_grade: 17, final_grade: 17, attendance_percentage: 95, status: 'Aprobado' },
  ]
};

// Interactions DB (keyed by enrollment_id)
export const INTERACTIONS_DATABASE: Record<string, StudentInteraction[]> = {
  'enr-juan-002': [
    { id: 'int-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', type: 'Llamada', description: 'Se contactó al estudiante para informarle sobre la cuota vencida de Mayo.', user_name: 'Lic. María Torres', created_at: '10/07/2026 10:30', outcome: 'Estudiante indicó que pagará el 02 de Agosto.' },
    { id: 'int-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', type: 'Correo', description: 'Envío de recordatorio de tutoría de nivelación en Análisis Financiero.', user_name: 'Coordinación Posgrado', created_at: '05/07/2026 15:00', outcome: 'Sin respuesta del alumno.' },
  ],
  'enr-juan-001': [
    { id: 'int-3', student_id: 'est-001', enrollment_id: 'enr-juan-001', type: 'Atención Ventanilla', description: 'Entrega de certificado y diploma de diplomado.', user_name: 'Ventanilla La Paz', created_at: '20/12/2024 11:00', outcome: 'Conforme. Documento entregado.' }
  ]
};

// Tutoring Sessions DB (keyed by enrollment_id)
export const TUTORINGS_DATABASE: Record<string, StudentTutoringSession[]> = {
  'enr-juan-002': [
    { id: 'tut-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', tutor_name: 'Dra. Rosa Paredes', course_name: 'Refuerzo Análisis Financiero', scheduled_at: '22/07/2026 16:00', status: 'Pendiente', notes: 'Reprogramada por inasistencia del alumno.' },
    { id: 'tut-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', tutor_name: 'Mg. Carlos Silva', course_name: 'Metodología de Investigación', scheduled_at: '10/06/2026 15:00', status: 'Completada', notes: 'Orientación para el plan de tesis.' },
  ]
};

// Commitments DB (keyed by enrollment_id)
export const COMMITMENTS_DATABASE: Record<string, StudentCommitment[]> = {
  'enr-juan-002': [
    { id: 'com-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', type: 'Financiero', description: 'Compromiso de regularizar la Cuota 03 de la Maestría', target_date: '02/08/2026', status: 'Vigente', agreed_by: 'Juan Pérez Mendoza' },
    { id: 'com-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', type: 'Académico', description: 'Asistencia obligatoria al 100% de clases de remediación', target_date: '15/08/2026', status: 'Vigente', agreed_by: 'Dr. Carlos Mendoza' }
  ]
};

// Tasks DB (keyed by enrollment_id)
export const TASKS_DATABASE: Record<string, StudentTaskItem[]> = {
  'enr-juan-002': [
    { id: 'tsk-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', title: 'Verificar entrega de Ensayo Motivacional firmado', assigned_to: 'Lic. Admisiones', due_date: '30/07/2026', priority: 'Alta', status: 'En Proceso' },
    { id: 'tsk-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', title: 'Seguimiento telefónico por inactividad en portal', assigned_to: 'Lic. María Torres', due_date: '01/08/2026', priority: 'Media', status: 'Pendiente' },
  ]
};

// Alerts DB (keyed by enrollment_id)
export const ALERTS_DATABASE: Record<string, StudentAlertItem[]> = {
  'enr-juan-002': [
    { id: 'alt-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', title: 'Alerta de Riesgo Alto por Bajo Promedio (10.4) e Inactividad', severity: 'Alta', created_at: '2026-07-28 10:00', status: 'Activa' },
  ]
};

// Timeline DB (keyed by enrollment_id)
export const TIMELINE_DATABASE: Record<string, StudentTimelineEventItem[]> = {
  'enr-juan-002': [
    { id: 'time-1', enrollment_id: 'enr-juan-002', date: '10/03/2026', title: 'Inscripción Registrada', description: 'Ingreso de expediente para la Maestría en Administración.', category: 'Matrícula', actor: 'Postulante' },
    { id: 'time-2', enrollment_id: 'enr-juan-002', date: '14/03/2026', title: 'CI y Título Verificados', description: 'Documentos validados por Secretaría General.', category: 'Documento', actor: 'Admisiones' },
    { id: 'time-3', enrollment_id: 'enr-juan-002', date: '28/03/2026', title: 'Pago Cuota 01 Realizado', description: 'Cancelación de primera pensión.', category: 'Pago', actor: 'Finanzas' },
    { id: 'time-4', enrollment_id: 'enr-juan-002', date: '28/07/2026', title: 'Generación de Alerta de Riesgo', description: 'Algoritmo detectó nota 09 y 18 días de inactividad.', category: 'Alerta', actor: 'SIAO Engine' },
  ],
  'enr-juan-001': [
    { id: 'time-5', enrollment_id: 'enr-juan-001', date: '15/08/2024', title: 'Matrícula en Diplomado', description: 'Registro en el programa de Docencia.', category: 'Matrícula', actor: 'Postulante' },
    { id: 'time-6', enrollment_id: 'enr-juan-001', date: '20/12/2024', title: 'Emisión de Certificado de Graduación', description: 'Aprobación exitosa del diplomado con promedio 17.8.', category: 'Académico', actor: 'Dirección Académica' },
  ]
};

// Audit Logs DB (keyed by student_id)
export const AUDIT_DATABASE: Record<string, StudentAuditLogItem[]> = {
  'est-001': [
    { id: 'aud-1', student_id: 'est-001', enrollment_id: 'enr-juan-002', action: 'Consulta de Expediente 360°', user_name: 'Dr. Carlos Mendoza', user_role: 'Coordinación Académica', ip_address: '190.235.12.4', timestamp: '2026-07-29 08:30:12', details: 'Acceso a la pestaña de Seguimiento Financiero.' },
    { id: 'aud-2', student_id: 'est-001', enrollment_id: 'enr-juan-002', action: 'Observación de Documento Ensayo', user_name: 'Lic. María Torres', user_role: 'Admisiones', ip_address: '190.235.12.9', timestamp: '2026-03-16 11:20:00', details: 'Marcar Ensayo Motivacional como Observado por falta de firma.' },
  ]
};
