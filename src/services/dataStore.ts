// Centralized Store for SIAO persistent demo data (LocalStorage backed)

export interface TutorshipHistoryItem {
  date: string;
  action: string;
  actor: string;
  details: string;
}

export interface TutorshipResultData {
  effective_date: string;
  attendance: 'Asistió' | 'No asistió' | 'Justificó';
  outcome: 'Superado' | 'Requiere nueva tutoría' | 'Derivado a nivelación' | 'Derivado a recuperatorio' | 'En seguimiento';
  summary: string;
  commitments: string;
  recommendations: string;
  next_followup_date?: string;
  evidence_ref?: string;
}

export interface TutorshipRecord {
  id: string; // e.g., TUT-2026-0001
  participant_name: string;
  participant_code: string;
  student_id?: string;
  enrollment_id?: string;
  campus: string; // Sede: "La Paz Central", "La Paz Sucursal", "El Alto", "Santa Cruz Central"
  program_type: string; // "Maestría", "Diplomado", "Especialidad", "Doctorado"
  program_name: string;
  gestion: string; // "2026-I", etc.
  version: string; // "Versión I", "Versión II", etc.
  module_name: string;
  attention_type: 'Tutoría académica' | 'Nivelación' | 'Recuperatorio' | 'Asesoría' | 'Seguimiento especial';
  reason: string;
  tutor_name: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string; // HH:mm
  modality: 'Virtual' | 'Presencial';
  meet_link?: string;
  classroom?: string;
  priority: 'Baja' | 'Media' | 'Alta' | 'Urgente';
  notes?: string;
  registered_by: string;
  status: 'Programada' | 'Confirmada' | 'En proceso' | 'Completada' | 'Reprogramada' | 'No asistió' | 'Cancelada' | 'Requiere seguimiento';
  history: TutorshipHistoryItem[];
  result?: TutorshipResultData;
  cancellation_reason?: string;
  reprogram_reason?: string;
  previous_date?: string;
  previous_time?: string;
}

export interface ProgramItem {
  id: string;
  name: string;
  code: string;
  level: string;
  students_count: number;
  status: 'Activo' | 'Inactivo';
  campus_assigned: string;
}

export interface CampusItem {
  id: string;
  name: string;
  city: string;
  capacity: string;
  status: 'Operativa' | 'Mantenimiento' | 'Inactiva';
  classrooms_count: number;
}

export interface ProspectItem {
  id: string;
  name: string;
  program: string;
  channel: string;
  agent: string;
  status: 'Nuevo' | 'En Contacto' | 'Calificado' | 'Entrevista Programada' | 'Inscrito' | 'Desestimado';
  last_contact: string;
  phone?: string;
  email?: string;
}

export interface RuleTriggerItem {
  id: string;
  name: string;
  description?: string;
  module: string;
  conditionSummary: string;
  actionSummary: string;
  action?: string; // Optional field for backward compatibility
  conditionDetails?: {
    type: string;
    value?: number | string;
    days?: number;
  };
  actionDetails?: {
    type: string;
    assignedTo?: string;
    channel?: string;
    template?: string;
    isSensitive?: boolean;
  };
  scope: string; // e.g., "ESAM Santa Cruz"
  responsible: string;
  priority: 'Alta' | 'Media' | 'Baja';
  frequency: string; // e.g., 'En tiempo real', 'Diaria (08:00)'
  status: 'Activo' | 'Inactivo' | 'Borrador' | 'Con errores' | 'Archivado';
  createdDate: string;
  lastRun: string;
  lastRunResult: string;
  totalRuns: number;
  errorCount: number;
  isSensitive?: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  assigned_to: string;
  due_date: string;
  priority: 'Alta' | 'Media' | 'Baja';
  status: 'Pendiente' | 'En Proceso' | 'Completada';
  area: string;
  student_name?: string;
}

export interface PaymentCommitmentItem {
  id: string;
  student_name: string;
  program: string;
  installment: string;
  debt_amount: string;
  commitment_date: string;
  status: 'Vigente' | 'Cumplido' | 'Incumplido';
}

export interface CampaignItem {
  id: string;
  name: string;
  budget: string;
  leads: number;
  cpl: string;
  status: 'En Emisión' | 'Pausada' | 'Completada';
}

// Keys for LocalStorage
const KEYS = {
  TUTORINGS: 'siao_tutorings_v2',
  PROGRAMS: 'siao_programs_v2',
  CAMPUSES: 'siao_campuses_v2',
  PROSPECTS: 'siao_prospects_v2',
  RULES: 'siao_rules_v2',
  TASKS: 'siao_tasks_v2',
  COMMITMENTS: 'siao_commitments_v2',
  CAMPAIGNS: 'siao_campaigns_v2',
  TIMELINE: 'siao_timeline_v2',
  NOTIFICATIONS: 'siao_notifications_v2',
  KB_DOCS: 'siao_kb_docs_v2',
  INTEGRATIONS: 'siao_integrations_v2',
};

export interface AIProvider {
  id: string;
  name: string;
  providerType: 'Gemini' | 'OpenAI' | 'Claude';
  status: 'Activo' | 'Inactivo' | 'En evaluación';
  isPrincipal: boolean;
  isAlternative: boolean;
  preferredModel: string;
  priority: number;
  lastConnection: string;
  credentialStatus: 'Credencial configurada' | 'Credencial no configurada';
  enabledFunctions: string[];
}

export interface IncidentRecord {
  id: string;
  date: string;
  title: string;
  detail: string;
  status: 'Resuelto' | 'Pendiente' | 'En revisión';
  recommendation: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  categoryType: 'Datos institucionales' | 'Comunicación' | 'Inteligencia artificial' | 'Productividad' | 'Otros';
  description: string;
  usage: string;
  status: 'Operativa' | 'Con advertencia' | 'No disponible' | 'No configurada' | 'En mantenimiento';
  scope: 'Global' | 'Institucional' | 'Específica de una sede';
  accessType?: string;
  lastConnection: string;
  lastSync?: string;
  lastResult?: string;
  warningDetail?: string;
  incidents: IncidentRecord[];
  
  // Specific metadata
  recordsProcessed?: number;
  entitiesCovered?: string[];
  
  // AI Specific
  aiConfig?: {
    principalProvider: string;
    alternativeProvider: string;
    kbActive: boolean;
    humanConfirmationRequired: boolean;
    lastSuccessfulRequest: string;
    providers: AIProvider[];
  };

  // Communication Specific
  commConfig?: {
    channel: string;
    lastSent: string;
    successfulCount: number;
    recentErrorsCount: number;
  };
}

export interface KBDocumentVersion {
  version: number;
  uploadedAt: string;
  uploadedBy: string;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  content?: string;
  status: 'Activo' | 'En revisión' | 'Inactivo' | 'Archivado';
  notes?: string;
}

export interface KBDocument {
  id: string;
  title: string;
  description: string;
  category: 'General' | 'Admisiones' | 'Académico' | 'Contabilidad' | 'Administración' | 'Marketing' | 'Tecnología' | 'Atención al estudiante';
  type: 'Reglamento' | 'Manual' | 'Procedimiento' | 'Guía' | 'Política' | 'Instructivo' | 'Preguntas frecuentes' | 'Otro';
  responsibleArea: 'Admisiones' | 'Coordinación Académica' | 'Contabilidad / Finanzas' | 'Administración' | 'Atención al estudiante' | 'Sistemas' | 'Dirección General';
  scope: 'General' | 'ESAM Santa Cruz' | 'Sede específica' | 'Área específica' | 'Rol específico';
  scopeDetails?: string;
  currentVersion: number;
  status: 'Activo' | 'En revisión' | 'Inactivo' | 'Archivado';
  updatedAt: string;
  createdAt: string;
  availableForSIAO: boolean;
  internalObservation?: string;
  entryType: 'archivo' | 'texto';
  content?: string;
  fileInfo?: {
    name: string;
    size: string;
    type: string;
  };
  versions: KBDocumentVersion[];
}

// INITIAL SEED DATA
const SEED_TUTORINGS: TutorshipRecord[] = [
  {
    id: 'TUT-2026-0001',
    participant_name: 'Juan Pérez Mendoza',
    participant_code: 'EST-2026-001',
    student_id: 'est-001',
    enrollment_id: 'enr-juan-002',
    campus: 'La Paz Central',
    program_type: 'Maestría',
    program_name: 'Maestría en Administración de Empresas (MBA)',
    gestion: '2026-I',
    version: 'Versión II',
    module_name: 'Análisis Financiero Avanzado',
    attention_type: 'Nivelación',
    reason: 'Refuerzo de conceptos financieros por bajo rendimiento en parcial (09/20)',
    tutor_name: 'Dra. Rosa Paredes',
    date: '2026-07-30',
    start_time: '15:00',
    end_time: '16:00',
    modality: 'Virtual',
    meet_link: 'https://meet.google.com/siao-tut-001',
    priority: 'Alta',
    notes: 'Prioridad alta derivada de alerta de riesgo de deserción SIAO',
    registered_by: 'Coordinación Académica',
    status: 'Programada',
    history: [
      { date: '2026-07-28 10:00', action: 'Creación', actor: 'Coordinación Académica', details: 'Tutoría programada por alerta de riesgo' }
    ]
  },
  {
    id: 'TUT-2026-0002',
    participant_name: 'Ana María Gómez',
    participant_code: 'EST-2026-002',
    student_id: 'est-002',
    enrollment_id: 'enr-002',
    campus: 'El Alto',
    program_type: 'Diplomado',
    program_name: 'Diplomado en Docencia Universitaria & EdTech',
    gestion: '2026-I',
    version: 'Versión I',
    module_name: 'Diseño Curricular',
    attention_type: 'Tutoría académica',
    reason: 'Aclaración de dudas para el trabajo final del módulo',
    tutor_name: 'Prof. Mario Vargas',
    date: '2026-07-31',
    start_time: '14:30',
    end_time: '15:30',
    modality: 'Presencial',
    classroom: 'Aula 302 - Bloque B',
    priority: 'Media',
    notes: 'Reunión presencial acordada',
    registered_by: 'Lic. María Torres',
    status: 'Confirmada',
    history: [
      { date: '2026-07-27 11:30', action: 'Creación', actor: 'Lic. María Torres', details: 'Programación regular de tutoría' }
    ]
  },
  {
    id: 'TUT-2026-0003',
    participant_name: 'Gabriel Castillo',
    participant_code: 'EST-2026-003',
    student_id: 'est-003',
    enrollment_id: 'enr-003',
    campus: 'Santa Cruz Central',
    program_type: 'Maestría',
    program_name: 'Maestría en Finanzas Corporativas',
    gestion: '2026-I',
    version: 'Versión I',
    module_name: 'Evaluación de Proyectos',
    attention_type: 'Asesoría',
    reason: 'Orientación para metodología de tesis',
    tutor_name: 'Mg. Carlos Silva',
    date: '2026-07-25',
    start_time: '10:00',
    end_time: '11:00',
    modality: 'Virtual',
    meet_link: 'https://meet.google.com/siao-tut-003',
    priority: 'Baja',
    notes: 'Sesión completada exitosamente',
    registered_by: 'Coordinación Posgrado',
    status: 'Completada',
    history: [
      { date: '2026-07-20 09:00', action: 'Creación', actor: 'Coordinación Posgrado', details: 'Programación inicial' },
      { date: '2026-07-25 11:00', action: 'Resultado registrado', actor: 'Mg. Carlos Silva', details: 'Asistió. Resultado: Superado' }
    ],
    result: {
      effective_date: '2026-07-25',
      attendance: 'Asistió',
      outcome: 'Superado',
      summary: 'Se revisó la estructura del capítulo 2 de la tesis.',
      commitments: 'Entregar primer borrador antes del 10 de Agosto.',
      recommendations: 'Profundizar en la evaluación de riesgo VAN/TIR.'
    }
  }
];

const SEED_PROGRAMS: ProgramItem[] = [
  { id: 'prog-1', name: 'Maestría en Administración de Empresas (MBA)', code: 'MBA-PG', level: 'Posgrado', students_count: 140, status: 'Activo', campus_assigned: 'La Paz Central' },
  { id: 'prog-2', name: 'Diplomado en Docencia Universitaria & EdTech', code: 'DOC-PG', level: 'Posgrado', students_count: 220, status: 'Activo', campus_assigned: 'El Alto' },
  { id: 'prog-3', name: 'Maestría en Finanzas Corporativas', code: 'FIN-PG', level: 'Posgrado', students_count: 110, status: 'Activo', campus_assigned: 'Santa Cruz Central' },
  { id: 'prog-4', name: 'Diplomado en Marketing Digital & E-commerce', code: 'MKT-PG', level: 'Posgrado', students_count: 180, status: 'Activo', campus_assigned: 'La Paz Sucursal' },
  { id: 'prog-5', name: 'Maestría en Gestión Pública & Gobernanza', code: 'GUP-PG', level: 'Posgrado', students_count: 95, status: 'Activo', campus_assigned: 'La Paz Central' },
];

const SEED_CAMPUSES: CampusItem[] = [
  { id: 'camp-1', name: 'La Paz Central - Av. 6 de Agosto', city: 'La Paz', capacity: '1,500 Alumnos', status: 'Operativa', classrooms_count: 18 },
  { id: 'camp-2', name: 'La Paz Sucursal - Zona Sur Calacoto', city: 'La Paz', capacity: '800 Alumnos', status: 'Operativa', classrooms_count: 10 },
  { id: 'camp-3', name: 'El Alto - Av. Satélite', city: 'El Alto', capacity: '1,200 Alumnos', status: 'Operativa', classrooms_count: 14 },
  { id: 'camp-4', name: 'Santa Cruz Central - Equipetrol', city: 'Santa Cruz', capacity: '1,000 Alumnos', status: 'Operativa', classrooms_count: 12 },
];

const SEED_PROSPECTS: ProspectItem[] = [
  { id: 'prosp-1', name: 'Jorge Luis Ramos', program: 'Maestría en Administración de Empresas (MBA)', channel: 'Meta Ads', agent: 'Carlos Mendoza', status: 'Calificado', last_contact: 'Hoy 10:15', phone: '77218392', email: 'jorge.ramos@gmail.com' },
  { id: 'prosp-2', name: 'María Alejandra Silva', program: 'Diplomado en Docencia Universitaria', channel: 'Google Search', agent: 'Laura Benítez', status: 'En Contacto', last_contact: 'Ayer 16:30', phone: '71549201', email: 'maria.silva@hotmail.com' },
  { id: 'prosp-3', name: 'Diego Fernando Torres', program: 'Maestría en Finanzas Corporativas', channel: 'Feria Educativa', agent: 'Carlos Mendoza', status: 'Nuevo', last_contact: 'Hoy 08:45', phone: '68920134', email: 'diego.torres@yahoo.es' },
  { id: 'prosp-4', name: 'Lucía Fernández', program: 'Diplomado en Marketing Digital', channel: 'Recomendado', agent: 'Laura Benítez', status: 'Entrevista Programada', last_contact: '26/07/2026', phone: '78839201', email: 'lucia.f@gmail.com' },
];

const SEED_RULES: RuleTriggerItem[] = [
  {
    id: 'rule-1',
    name: 'Notificación por Mora Financiera (> 15 días)',
    description: 'Genera avisos automáticos y alertas internas cuando los compromisos de pago registran mora prolongada.',
    module: 'Contabilidad',
    conditionSummary: 'Un estudiante tenga una mora financiera superior a 15 días.',
    actionSummary: 'Generar una alerta y enviar una notificación automática al estudiante.',
    conditionDetails: { type: 'mora_financiera', days: 15 },
    actionDetails: { type: 'notificacion_alerta', channel: 'Correo e Interno', assignedTo: 'Área Contable / Finanzas' },
    scope: 'ESAM Santa Cruz',
    responsible: 'Área Contable / Finanzas',
    priority: 'Alta',
    frequency: 'Diaria (08:00)',
    status: 'Activo',
    createdDate: '15/01/2026',
    lastRun: 'Hoy, 08:00',
    lastRunResult: '12 alertas generadas',
    totalRuns: 142,
    errorCount: 0,
    isSensitive: false,
  },
  {
    id: 'rule-2',
    name: 'Derivación de postulante a asesor comercial',
    description: 'Distribuye equitativamente las nuevas solicitudes de información entre los asesores asignados a la sede.',
    module: 'Admisiones',
    conditionSummary: 'Se registre un nuevo postulante sin un asesor comercial asignado.',
    actionSummary: 'Asignar equitativamente al postulante entre los asesores de admisiones.',
    conditionDetails: { type: 'postulante_sin_seguimiento' },
    actionDetails: { type: 'asignar_responsable', assignedTo: 'Asesores de Admisiones' },
    scope: 'ESAM Santa Cruz',
    responsible: 'Coordinación de Admisiones',
    priority: 'Media',
    frequency: 'En tiempo real',
    status: 'Activo',
    createdDate: '20/02/2026',
    lastRun: 'Hoy, 09:30',
    lastRunResult: '5 postulantes asignados',
    totalRuns: 310,
    errorCount: 0,
    isSensitive: false,
  },
  {
    id: 'rule-3',
    name: 'Detección de riesgo académico',
    description: 'Detecta promedios parciales críticos y programa solicitudes automáticas de nivelación o tutoría.',
    module: 'Coordinación',
    conditionSummary: 'El promedio acumulado de un estudiante sea inferior a 11.5 puntos.',
    actionSummary: 'Generar una alerta y derivar el caso a tutoría académica.',
    conditionDetails: { type: 'promedio_bajo', value: 11.5 },
    actionDetails: { type: 'crear_tarea', assignedTo: 'Coordinación Académica' },
    scope: 'ESAM Santa Cruz',
    responsible: 'Coordinación Académica',
    priority: 'Alta',
    frequency: 'Diaria (18:00)',
    status: 'Activo',
    createdDate: '01/03/2026',
    lastRun: 'Ayer, 18:00',
    lastRunResult: '3 casos derivados a tutoría',
    totalRuns: 88,
    errorCount: 0,
    isSensitive: false,
  },
  {
    id: 'rule-4',
    name: 'Bloqueo por documento vencido',
    description: 'Restringe trámites o certificados oficiales cuando el estudiante acumula documentos vencidos.',
    module: 'Documentación',
    conditionSummary: 'Un estudiante presente documentos de expediente vencidos por más de 30 días.',
    actionSummary: 'Inhabilitar temporalmente la emisión de certificados y avance de trámites oficiales.',
    conditionDetails: { type: 'documento_vencido', days: 30 },
    actionDetails: { type: 'bloquear_expediente', isSensitive: true },
    scope: 'ESAM Santa Cruz',
    responsible: 'Secretaría General / Registro',
    priority: 'Alta',
    frequency: 'Semanal (Lunes 07:00)',
    status: 'Inactivo',
    createdDate: '10/04/2026',
    lastRun: '28/07/2026',
    lastRunResult: '0 registros afectados (Regla inactiva)',
    totalRuns: 45,
    errorCount: 0,
    isSensitive: true,
  },
];

const SEED_TASKS: TaskItem[] = [
  { id: 'tsk-101', title: 'Seguimiento a tutoría programada TUT-2026-0001', assigned_to: 'Coordinación Académica', due_date: '30/07/2026', priority: 'Alta', status: 'En Proceso', area: 'Coordinación Académica', student_name: 'Juan Pérez Mendoza' },
  { id: 'tsk-102', title: 'Verificar comprobante de pago de Cuota 03', assigned_to: 'Lic. María Torres', due_date: '02/08/2026', priority: 'Media', status: 'Pendiente', area: 'Finanzas', student_name: 'Juan Pérez Mendoza' },
  { id: 'tsk-103', title: 'Llamada de confirmación a postulante de MBA', assigned_to: 'Carlos Mendoza', due_date: '31/07/2026', priority: 'Baja', status: 'Completada', area: 'Admisiones', student_name: 'Jorge Luis Ramos' },
];

const SEED_COMMITMENTS: PaymentCommitmentItem[] = [
  { id: 'com-101', student_name: 'Lucía Fernández', program: 'MBA Exec', installment: 'Cuota 03 (Junio)', debt_amount: 'Bs 1,200.00', commitment_date: '05/08/2026', status: 'Vigente' },
  { id: 'com-102', student_name: 'Roberto Carlos Díaz', program: 'Finanzas Corporativas', installment: 'Cuota 02 (Mayo)', debt_amount: 'Bs 1,440.00', commitment_date: '01/08/2026', status: 'Incumplido' },
  { id: 'com-103', student_name: 'Camila Torres', program: 'Docencia Universitaria', installment: 'Cuota 03 (Junio)', debt_amount: 'Bs 1,200.00', commitment_date: '12/08/2026', status: 'Vigente' },
];

const SEED_CAMPAIGNS: CampaignItem[] = [
  { id: 'camp-201', name: 'Campaña Admisión 2026-I Meta Ads (FB/IG)', budget: 'Bs 25,000', leads: 420, cpl: 'Bs 18.20', status: 'En Emisión' },
  { id: 'camp-202', name: 'Search Ads Palabras Clave MBA & Finanzas', budget: 'Bs 18,000', leads: 310, cpl: 'Bs 21.50', status: 'En Emisión' },
  { id: 'camp-203', name: 'BTL Ferias Empresariales La Paz & Santa Cruz', budget: 'Bs 12,000', leads: 180, cpl: 'Bs 24.10', status: 'Completada' },
  { id: 'camp-204', name: 'Campaña Retargeting Prospectos Inactivos', budget: 'Bs 6,000', leads: 95, cpl: 'Bs 14.80', status: 'En Emisión' },
];

const SEED_KB_DOCS: KBDocument[] = [
  {
    id: 'kb-doc-1',
    title: 'Reglamento de Admisiones',
    description: 'Normativa oficial para el proceso de postulación, evaluación de requisitos y admisión de estudiantes a programas de posgrado.',
    category: 'Admisiones',
    type: 'Reglamento',
    responsibleArea: 'Admisiones',
    scope: 'General',
    scopeDetails: 'Aplicable a todas las sedes institucionales',
    currentVersion: 2,
    status: 'Activo',
    createdAt: '10/01/2025',
    updatedAt: '15/01/2026',
    availableForSIAO: true,
    internalObservation: 'Aprobado por Consejo Universitario. Incluye actualización de homologaciones.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Reglamento_Admisiones_2026_v2.pdf',
      size: '2.4 MB',
      type: 'PDF'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '10/01/2025 09:30',
        uploadedBy: 'Lic. Mariana Siles (Admisiones)',
        fileName: 'Reglamento_Admisiones_2025_v1.pdf',
        fileSize: '2.1 MB',
        fileType: 'PDF',
        status: 'Archivado',
        notes: 'Versión inicial de admisiones 2025.'
      },
      {
        version: 2,
        uploadedAt: '15/01/2026 11:00',
        uploadedBy: 'Dr. Roberto Vargas (Dirección)',
        fileName: 'Reglamento_Admisiones_2026_v2.pdf',
        fileSize: '2.4 MB',
        fileType: 'PDF',
        status: 'Activo',
        notes: 'Ajuste de ponderación de postulaciones y convalidación de titulaciones.'
      }
    ]
  },
  {
    id: 'kb-doc-2',
    title: 'Manual de Inscripciones',
    description: 'Guía operativa paso a paso para la formalización de la inscripción y matriculación en la sede Santa Cruz.',
    category: 'Admisiones',
    type: 'Manual',
    responsibleArea: 'Admisiones',
    scope: 'ESAM Santa Cruz',
    scopeDetails: 'Exclusivo para la sede ESAM Santa Cruz',
    currentVersion: 1,
    status: 'Activo',
    createdAt: '01/02/2026',
    updatedAt: '01/02/2026',
    availableForSIAO: true,
    internalObservation: 'Instructivo de ventanilla y registro digital en sede Santa Cruz.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Manual_Inscripciones_SantaCruz_v1.pdf',
      size: '1.8 MB',
      type: 'PDF'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '01/02/2026 08:30',
        uploadedBy: 'Lic. Claudia Roca (Sede Santa Cruz)',
        fileName: 'Manual_Inscripciones_SantaCruz_v1.pdf',
        fileSize: '1.8 MB',
        fileType: 'PDF',
        status: 'Activo',
        notes: 'Versión inicial aprobada para la sede Santa Cruz.'
      }
    ]
  },
  {
    id: 'kb-doc-3',
    title: 'Guía de Tutorías',
    description: 'Lineamientos para la programación, atención y seguimiento de tutorías académicas de nivelación y asesoramiento de tesis.',
    category: 'Académico',
    type: 'Guía',
    responsibleArea: 'Coordinación Académica',
    scope: 'General',
    scopeDetails: 'Aplica a docentes, tutores y coordinadores académicos',
    currentVersion: 3,
    status: 'Activo',
    createdAt: '15/03/2024',
    updatedAt: '20/01/2026',
    availableForSIAO: true,
    internalObservation: 'Incluye protocolo de integración con el módulo de Tutorías SIAO.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Guia_Tutorias_Academicas_v3.docx',
      size: '950 KB',
      type: 'DOCX'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '15/03/2024 10:00',
        uploadedBy: 'Coordinación Académica',
        fileName: 'Guia_Tutorias_2024_v1.docx',
        fileSize: '800 KB',
        fileType: 'DOCX',
        status: 'Archivado',
        notes: 'Versión de lanzamiento presencial.'
      },
      {
        version: 2,
        uploadedAt: '10/02/2025 14:15',
        uploadedBy: 'Coordinación Académica',
        fileName: 'Guia_Tutorias_2025_v2.docx',
        fileSize: '900 KB',
        fileType: 'DOCX',
        status: 'Archivado',
        notes: 'Adición de modalidades virtuales y enlaces Meet.'
      },
      {
        version: 3,
        uploadedAt: '20/01/2026 16:45',
        uploadedBy: 'Dr. Fernando Paz (Académico)',
        fileName: 'Guia_Tutorias_Academicas_v3.docx',
        fileSize: '950 KB',
        fileType: 'DOCX',
        status: 'Activo',
        notes: 'Integración completa con alertas de riesgo académico SIAO.'
      }
    ]
  },
  {
    id: 'kb-doc-4',
    title: 'Procedimiento de Cobranza',
    description: 'Flujo operativo para la gestión de morosidad, recordatorios de cuotas e inhabilitación temporal de certificados.',
    category: 'Contabilidad',
    type: 'Procedimiento',
    responsibleArea: 'Contabilidad / Finanzas',
    scope: 'ESAM Santa Cruz',
    scopeDetails: 'Unidad Financiera ESAM Santa Cruz',
    currentVersion: 1,
    status: 'En revisión',
    createdAt: '28/01/2026',
    updatedAt: '28/01/2026',
    availableForSIAO: false,
    internalObservation: 'Pendiente de visto bueno por Auditoría Financiera antes de activar en el Asistente SIAO.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Procedimiento_Cobranza_Mora_v1.pdf',
      size: '1.2 MB',
      type: 'PDF'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '28/01/2026 11:20',
        uploadedBy: 'Lic. Javier Torrez (Finanzas)',
        fileName: 'Procedimiento_Cobranza_Mora_v1.pdf',
        fileSize: '1.2 MB',
        fileType: 'PDF',
        status: 'En revisión',
        notes: 'Borrador en evaluación por el equipo contable.'
      }
    ]
  },
  {
    id: 'kb-doc-5',
    title: 'Preguntas Frecuentes de Estudiantes',
    description: 'Respuestas estandarizadas sobre horarios, certificados, modalidades de pago y soporte académico.',
    category: 'Atención al estudiante',
    type: 'Preguntas frecuentes',
    responsibleArea: 'Atención al estudiante',
    scope: 'General',
    scopeDetails: 'Atención directa al participante y público en general',
    currentVersion: 1,
    status: 'Activo',
    createdAt: '05/01/2026',
    updatedAt: '05/01/2026',
    availableForSIAO: true,
    internalObservation: 'Base de conocimiento de texto directo para respuestas inmediatas del Asistente SIAO.',
    entryType: 'texto',
    content: 'P: ¿Cuáles son las formas de pago de colegiatura?\nR: Transferencia bancaria, depósito en cuenta institucional o pago digital en la plataforma SIAO.\n\nP: ¿Cómo solicito un certificado de notas?\nR: Ingresa al módulo de solicitudes en línea o dirígete a la ventanilla de Atención al Estudiante habiendo verificado el cumplimiento de tus obligaciones académicas y financieras.\n\nP: ¿Cuál es el canal oficial de soporte técnico?\nR: Puedes escribir al correo soporte@esam.edu.bo o utilizar la mesa de ayuda en el sistema SIAO.',
    versions: [
      {
        version: 1,
        uploadedAt: '05/01/2026 10:00',
        uploadedBy: 'Mesa de Atención al Estudiante',
        content: 'P: ¿Cuáles son las formas de pago de colegiatura?\nR: Transferencia bancaria, depósito en cuenta institucional o pago digital en la plataforma SIAO...',
        status: 'Activo',
        notes: 'Compilación inicial de preguntas frecuentes.'
      }
    ]
  },
  {
    id: 'kb-doc-6',
    title: 'Manual de Procedimientos de Sistemas y Accesos',
    description: 'Protocolo institucional para asignación de cuentas, resguardo de contraseñas e inicio de sesión.',
    category: 'Tecnología',
    type: 'Manual',
    responsibleArea: 'Sistemas',
    scope: 'General',
    scopeDetails: 'Personal administrativo e informático',
    currentVersion: 1,
    status: 'Inactivo',
    createdAt: '12/11/2025',
    updatedAt: '12/11/2025',
    availableForSIAO: false,
    internalObservation: 'Desactivado temporalmente durante el mantenimiento de servidores.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Manual_Sistemas_Accesos_2025.pdf',
      size: '3.1 MB',
      type: 'PDF'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '12/11/2025 09:00',
        uploadedBy: 'Ing. Marco Justiniano (Sistemas)',
        fileName: 'Manual_Sistemas_Accesos_2025.pdf',
        fileSize: '3.1 MB',
        fileType: 'PDF',
        status: 'Inactivo',
        notes: 'Documento inactivo para revisión de protocolos de seguridad.'
      }
    ]
  },
  {
    id: 'kb-doc-7',
    title: 'Política de Descuentos y Convenios (Gestión Anterior)',
    description: 'Criterios de otorgamiento de Becas Institucionales y descuentos por convenios corporativos vigentes hasta 2024.',
    category: 'Administración',
    type: 'Política',
    responsibleArea: 'Dirección General',
    scope: 'General',
    scopeDetails: 'Gestión académica histórica',
    currentVersion: 2,
    status: 'Archivado',
    createdAt: '01/01/2024',
    updatedAt: '31/12/2024',
    availableForSIAO: false,
    internalObservation: 'Reemplazado por el nuevo Reglamento de Becas 2025-2026. Se conserva únicamente como historial.',
    entryType: 'archivo',
    fileInfo: {
      name: 'Politica_Descuentos_2024_Archivado.pdf',
      size: '1.5 MB',
      type: 'PDF'
    },
    versions: [
      {
        version: 1,
        uploadedAt: '01/01/2024 08:00',
        uploadedBy: 'Dirección General',
        fileName: 'Politica_Descuentos_2024_v1.pdf',
        fileSize: '1.4 MB',
        fileType: 'PDF',
        status: 'Archivado',
        notes: 'Versión 2024.'
      },
      {
        version: 2,
        uploadedAt: '01/07/2024 14:00',
        uploadedBy: 'Dirección General',
        fileName: 'Politica_Descuentos_2024_Archivado.pdf',
        fileSize: '1.5 MB',
        fileType: 'PDF',
        status: 'Archivado',
        notes: 'Cierre de gestión y archivado definitivo.'
      }
    ]
  }
];

// DATA STORE CLASS WITH EVENT EMITTER FOR REACT SUBSCRIPTION
class SiaoDataStore {
  private listeners: Array<() => void> = [];

  constructor() {
    this.initLocalStorage();
  }

  private initLocalStorage() {
    if (!localStorage.getItem(KEYS.TUTORINGS)) {
      localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(SEED_TUTORINGS));
    }
    if (!localStorage.getItem(KEYS.PROGRAMS)) {
      localStorage.setItem(KEYS.PROGRAMS, JSON.stringify(SEED_PROGRAMS));
    }
    if (!localStorage.getItem(KEYS.CAMPUSES)) {
      localStorage.setItem(KEYS.CAMPUSES, JSON.stringify(SEED_CAMPUSES));
    }
    if (!localStorage.getItem(KEYS.PROSPECTS)) {
      localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(SEED_PROSPECTS));
    }
    if (!localStorage.getItem(KEYS.RULES)) {
      localStorage.setItem(KEYS.RULES, JSON.stringify(SEED_RULES));
    }
    if (!localStorage.getItem(KEYS.TASKS)) {
      localStorage.setItem(KEYS.TASKS, JSON.stringify(SEED_TASKS));
    }
    if (!localStorage.getItem(KEYS.COMMITMENTS)) {
      localStorage.setItem(KEYS.COMMITMENTS, JSON.stringify(SEED_COMMITMENTS));
    }
    if (!localStorage.getItem(KEYS.CAMPAIGNS)) {
      localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(SEED_CAMPAIGNS));
    }
    if (!localStorage.getItem(KEYS.KB_DOCS)) {
      localStorage.setItem(KEYS.KB_DOCS, JSON.stringify(SEED_KB_DOCS));
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  // RESET ALL DATA DEMO
  public resetDemoData() {
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(SEED_TUTORINGS));
    localStorage.setItem(KEYS.PROGRAMS, JSON.stringify(SEED_PROGRAMS));
    localStorage.setItem(KEYS.CAMPUSES, JSON.stringify(SEED_CAMPUSES));
    localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(SEED_PROSPECTS));
    localStorage.setItem(KEYS.RULES, JSON.stringify(SEED_RULES));
    localStorage.setItem(KEYS.TASKS, JSON.stringify(SEED_TASKS));
    localStorage.setItem(KEYS.COMMITMENTS, JSON.stringify(SEED_COMMITMENTS));
    localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(SEED_CAMPAIGNS));
    this.notify();
  }

  // --- TUTORINGS CRUD & ACTIONS ---
  public getTutorings(): TutorshipRecord[] {
    try {
      const data = localStorage.getItem(KEYS.TUTORINGS);
      return data ? JSON.parse(data) : SEED_TUTORINGS;
    } catch (e) {
      return SEED_TUTORINGS;
    }
  }

  public getTutorshipById(id: string): TutorshipRecord | undefined {
    return this.getTutorings().find(t => t.id === id);
  }

  public checkTutorshipOverlap(tutorName: string, participantName: string, date: string, startTime: string, endTime: string, currentId?: string): { tutorOverlap: boolean; participantOverlap: boolean } {
    const all = this.getTutorings();
    let tutorOverlap = false;
    let participantOverlap = false;

    for (const t of all) {
      if (currentId && t.id === currentId) continue;
      if (t.status === 'Cancelada') continue;
      if (t.date === date) {
        // Check time overlap: (start1 < end2 && end1 > start2)
        if (startTime < t.end_time && endTime > t.start_time) {
          const normTutor = String(t.tutor_name ?? '').trim().toLowerCase();
          const normInputTutor = String(tutorName ?? '').trim().toLowerCase();
          const normPart = String(t.participant_name ?? '').trim().toLowerCase();
          const normInputPart = String(participantName ?? '').trim().toLowerCase();

          if (normTutor && normTutor === normInputTutor) {
            tutorOverlap = true;
          }
          if (normPart && normPart === normInputPart) {
            participantOverlap = true;
          }
        }
      }
    }
    return { tutorOverlap, participantOverlap };
  }

  public createTutorship(tutorshipData: Omit<TutorshipRecord, 'id' | 'history' | 'status'> & { status?: TutorshipRecord['status'] }): TutorshipRecord {
    const tutorings = this.getTutorings();
    const nextNum = tutorings.length + 1;
    const formattedNum = String(nextNum).padStart(4, '0');
    const newId = `TUT-2026-${formattedNum}`;
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const newTutorship: TutorshipRecord = {
      ...tutorshipData,
      id: newId,
      status: tutorshipData.status || 'Programada',
      history: [
        {
          date: nowStr,
          action: 'Creación',
          actor: tutorshipData.registered_by || 'Coordinación Académica',
          details: `Tutoría programada para ${tutorshipData.participant_name} sobre ${tutorshipData.module_name} (${tutorshipData.attention_type}).`
        }
      ]
    };

    tutorings.unshift(newTutorship);
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(tutorings));

    // Also create related task for Coordinación Académica
    this.createTask({
      title: `Seguimiento a tutoría ${newId}: ${tutorshipData.participant_name}`,
      assigned_to: 'Coordinación Académica',
      due_date: tutorshipData.date,
      priority: tutorshipData.priority === 'Urgente' || tutorshipData.priority === 'Alta' ? 'Alta' : 'Media',
      status: 'Pendiente',
      area: 'Coordinación Académica',
      student_name: tutorshipData.participant_name
    });

    this.notify();
    return newTutorship;
  }

  public updateTutorship(id: string, updatedFields: Partial<TutorshipRecord>, actor: string = 'Coordinación Académica'): TutorshipRecord | null {
    const tutorings = this.getTutorings();
    const idx = tutorings.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const existing = tutorings[idx];
    const newHistoryItem: TutorshipHistoryItem = {
      date: nowStr,
      action: 'Edición',
      actor,
      details: 'Información general de la tutoría actualizada.'
    };

    const updated: TutorshipRecord = {
      ...existing,
      ...updatedFields,
      history: [...(existing.history || []), newHistoryItem]
    };

    tutorings[idx] = updated;
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(tutorings));
    this.notify();
    return updated;
  }

  public reprogramTutorship(id: string, newDate: string, newStartTime: string, newEndTime: string, reason: string, actor: string = 'Coordinación Académica'): TutorshipRecord | null {
    const tutorings = this.getTutorings();
    const idx = tutorings.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const existing = tutorings[idx];
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const historyItem: TutorshipHistoryItem = {
      date: nowStr,
      action: 'Reprogramación',
      actor,
      details: `Reprogramada de ${existing.date} (${existing.start_time}-${existing.end_time}) a ${newDate} (${newStartTime}-${newEndTime}). Motivo: ${reason}`
    };

    const updated: TutorshipRecord = {
      ...existing,
      previous_date: existing.date,
      previous_time: `${existing.start_time} - ${existing.end_time}`,
      date: newDate,
      start_time: newStartTime,
      end_time: newEndTime,
      reprogram_reason: reason,
      status: 'Reprogramada',
      history: [...(existing.history || []), historyItem]
    };

    tutorings[idx] = updated;
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(tutorings));
    this.notify();
    return updated;
  }

  public recordTutorshipResult(id: string, resultData: TutorshipResultData, actor: string = 'Docente / Tutor'): TutorshipRecord | null {
    const tutorings = this.getTutorings();
    const idx = tutorings.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const existing = tutorings[idx];
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let newStatus: TutorshipRecord['status'] = 'Completada';
    if (resultData.attendance === 'No asistió') {
      newStatus = 'No asistió';
    } else if (resultData.outcome === 'Requiere nueva tutoría' || resultData.outcome === 'En seguimiento') {
      newStatus = 'Requiere seguimiento';
    }

    const historyItem: TutorshipHistoryItem = {
      date: nowStr,
      action: 'Resultado Registrado',
      actor,
      details: `Asistencia: ${resultData.attendance}. Resultado: ${resultData.outcome}. Observaciones: ${resultData.summary}`
    };

    const updated: TutorshipRecord = {
      ...existing,
      status: newStatus,
      result: resultData,
      history: [...(existing.history || []), historyItem]
    };

    tutorings[idx] = updated;
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(tutorings));

    // Create follow up task if needed
    if (resultData.next_followup_date || resultData.outcome === 'Requiere nueva tutoría' || resultData.outcome === 'Derivado a nivelación') {
      this.createTask({
        title: `Tutoría de seguimiento recomendada para ${existing.participant_name} (${resultData.outcome})`,
        assigned_to: actor,
        due_date: resultData.next_followup_date || existing.date,
        priority: 'Alta',
        status: 'Pendiente',
        area: 'Coordinación Académica',
        student_name: existing.participant_name
      });
    }

    this.notify();
    return updated;
  }

  public cancelTutorship(id: string, reason: string, actor: string = 'Coordinación Académica'): TutorshipRecord | null {
    const tutorings = this.getTutorings();
    const idx = tutorings.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const existing = tutorings[idx];
    const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16);

    const historyItem: TutorshipHistoryItem = {
      date: nowStr,
      action: 'Cancelación',
      actor,
      details: `Tutoría cancelada. Motivo obligatorio: ${reason}`
    };

    const updated: TutorshipRecord = {
      ...existing,
      status: 'Cancelada',
      cancellation_reason: reason,
      history: [...(existing.history || []), historyItem]
    };

    tutorings[idx] = updated;
    localStorage.setItem(KEYS.TUTORINGS, JSON.stringify(tutorings));
    this.notify();
    return updated;
  }

  // --- PROGRAM CRUD ---
  public getPrograms(): ProgramItem[] {
    try {
      const data = localStorage.getItem(KEYS.PROGRAMS);
      return data ? JSON.parse(data) : SEED_PROGRAMS;
    } catch (e) {
      return SEED_PROGRAMS;
    }
  }

  public createProgram(prog: Omit<ProgramItem, 'id'>): ProgramItem {
    const list = this.getPrograms();
    const newProg: ProgramItem = {
      ...prog,
      id: `prog-${Date.now()}`
    };
    list.unshift(newProg);
    localStorage.setItem(KEYS.PROGRAMS, JSON.stringify(list));
    this.notify();
    return newProg;
  }

  public updateProgram(id: string, updated: Partial<ProgramItem>) {
    const list = this.getPrograms();
    const idx = list.findIndex(p => p.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updated };
      localStorage.setItem(KEYS.PROGRAMS, JSON.stringify(list));
      this.notify();
    }
  }

  // --- CAMPUS CRUD ---
  public getCampuses(): CampusItem[] {
    try {
      const data = localStorage.getItem(KEYS.CAMPUSES);
      return data ? JSON.parse(data) : SEED_CAMPUSES;
    } catch (e) {
      return SEED_CAMPUSES;
    }
  }

  public createCampus(camp: Omit<CampusItem, 'id'>): CampusItem {
    const list = this.getCampuses();
    const newCamp: CampusItem = {
      ...camp,
      id: `camp-${Date.now()}`
    };
    list.unshift(newCamp);
    localStorage.setItem(KEYS.CAMPUSES, JSON.stringify(list));
    this.notify();
    return newCamp;
  }

  public updateCampus(id: string, updated: Partial<CampusItem>) {
    const list = this.getCampuses();
    const idx = list.findIndex(c => c.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updated };
      localStorage.setItem(KEYS.CAMPUSES, JSON.stringify(list));
      this.notify();
    }
  }

  // --- PROSPECT CRUD ---
  public getProspects(): ProspectItem[] {
    try {
      const data = localStorage.getItem(KEYS.PROSPECTS);
      return data ? JSON.parse(data) : SEED_PROSPECTS;
    } catch (e) {
      return SEED_PROSPECTS;
    }
  }

  public createProspect(prosp: Omit<ProspectItem, 'id'>): ProspectItem {
    const list = this.getProspects();
    const newProsp: ProspectItem = {
      ...prosp,
      id: `prosp-${Date.now()}`
    };
    list.unshift(newProsp);
    localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(list));
    this.notify();
    return newProsp;
  }

  public updateProspectStatus(id: string, status: ProspectItem['status']) {
    const list = this.getProspects();
    const idx = list.findIndex(p => p.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      list[idx].last_contact = 'Ahora mismo';
      localStorage.setItem(KEYS.PROSPECTS, JSON.stringify(list));
      this.notify();
    }
  }

  // --- RULES CRUD ---
  public getRules(): RuleTriggerItem[] {
    try {
      const data = localStorage.getItem(KEYS.RULES);
      return data ? JSON.parse(data) : SEED_RULES;
    } catch (e) {
      return SEED_RULES;
    }
  }

  public toggleRuleStatus(id: string) {
    const list = this.getRules();
    const idx = list.findIndex(r => r.id === id);
    if (idx !== -1) {
      list[idx].status = list[idx].status === 'Activo' ? 'Inactivo' : 'Activo';
      localStorage.setItem(KEYS.RULES, JSON.stringify(list));
      this.notify();
    }
  }

  public setRuleStatus(id: string, newStatus: RuleTriggerItem['status']) {
    const list = this.getRules();
    const idx = list.findIndex(r => r.id === id);
    if (idx !== -1) {
      list[idx].status = newStatus;
      localStorage.setItem(KEYS.RULES, JSON.stringify(list));
      this.notify();
    }
  }

  public createRule(rule: Omit<RuleTriggerItem, 'id'>): RuleTriggerItem {
    const list = this.getRules();
    const newRule: RuleTriggerItem = {
      ...rule,
      id: `rule-${Date.now()}`
    };
    list.unshift(newRule);
    localStorage.setItem(KEYS.RULES, JSON.stringify(list));
    this.notify();
    return newRule;
  }

  public updateRule(id: string, updated: Partial<RuleTriggerItem>) {
    const list = this.getRules();
    const idx = list.findIndex(r => r.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updated };
      localStorage.setItem(KEYS.RULES, JSON.stringify(list));
      this.notify();
    }
  }

  public archiveRule(id: string) {
    this.setRuleStatus(id, 'Archivado');
  }

  public duplicateRule(id: string): RuleTriggerItem | null {
    const list = this.getRules();
    const existing = list.find(r => r.id === id);
    if (!existing) return null;

    const copy: RuleTriggerItem = {
      ...existing,
      id: `rule-${Date.now()}`,
      name: `${existing.name} (Copia)`,
      status: 'Borrador',
      createdDate: new Date().toLocaleDateString('es-ES'),
      lastRun: 'Sin ejecuciones aún',
      lastRunResult: 'Sin resultados',
      totalRuns: 0,
      errorCount: 0,
    };

    list.unshift(copy);
    localStorage.setItem(KEYS.RULES, JSON.stringify(list));
    this.notify();
    return copy;
  }

  // --- TASKS CRUD ---
  public getTasks(): TaskItem[] {
    try {
      const data = localStorage.getItem(KEYS.TASKS);
      return data ? JSON.parse(data) : SEED_TASKS;
    } catch (e) {
      return SEED_TASKS;
    }
  }

  public createTask(task: Omit<TaskItem, 'id'>): TaskItem {
    const list = this.getTasks();
    const newTask: TaskItem = {
      ...task,
      id: `tsk-${Date.now()}`
    };
    list.unshift(newTask);
    localStorage.setItem(KEYS.TASKS, JSON.stringify(list));
    this.notify();
    return newTask;
  }

  public updateTaskStatus(id: string, status: TaskItem['status']) {
    const list = this.getTasks();
    const idx = list.findIndex(t => t.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      localStorage.setItem(KEYS.TASKS, JSON.stringify(list));
      this.notify();
    }
  }

  // --- COMMITMENTS CRUD ---
  public getCommitments(): PaymentCommitmentItem[] {
    try {
      const data = localStorage.getItem(KEYS.COMMITMENTS);
      return data ? JSON.parse(data) : SEED_COMMITMENTS;
    } catch (e) {
      return SEED_COMMITMENTS;
    }
  }

  public createCommitment(com: Omit<PaymentCommitmentItem, 'id'>): PaymentCommitmentItem {
    const list = this.getCommitments();
    const newCom: PaymentCommitmentItem = {
      ...com,
      id: `com-${Date.now()}`
    };
    list.unshift(newCom);
    localStorage.setItem(KEYS.COMMITMENTS, JSON.stringify(list));
    this.notify();
    return newCom;
  }

  // --- CAMPAIGNS CRUD ---
  public getCampaigns(): CampaignItem[] {
    try {
      const data = localStorage.getItem(KEYS.CAMPAIGNS);
      return data ? JSON.parse(data) : SEED_CAMPAIGNS;
    } catch (e) {
      return SEED_CAMPAIGNS;
    }
  }

  public createCampaign(camp: Omit<CampaignItem, 'id'>): CampaignItem {
    const list = this.getCampaigns();
    const newCamp: CampaignItem = {
      ...camp,
      id: `camp-${Date.now()}`
    };
    list.unshift(newCamp);
    localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(list));
    this.notify();
    return newCamp;
  }

  public toggleCampaignStatus(id: string) {
    const list = this.getCampaigns();
    const idx = list.findIndex(c => c.id === id);
    if (idx !== -1) {
      list[idx].status = list[idx].status === 'En Emisión' ? 'Pausada' : 'En Emisión';
      localStorage.setItem(KEYS.CAMPAIGNS, JSON.stringify(list));
      this.notify();
    }
  }

  // --- KNOWLEDGE BASE CRUD ---
  public getKBDocuments(): KBDocument[] {
    try {
      const data = localStorage.getItem(KEYS.KB_DOCS);
      return data ? JSON.parse(data) : SEED_KB_DOCS;
    } catch (e) {
      return SEED_KB_DOCS;
    }
  }

  public createKBDocument(doc: Omit<KBDocument, 'id' | 'currentVersion' | 'versions' | 'createdAt' | 'updatedAt'> & { initialVersionNotes?: string }): KBDocument {
    const list = this.getKBDocuments();
    const nowStr = new Date().toLocaleDateString('es-ES');
    const nowTimeStr = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });

    const newVersion: KBDocumentVersion = {
      version: 1,
      uploadedAt: nowTimeStr,
      uploadedBy: 'Administrador SIAO',
      fileName: doc.fileInfo?.name,
      fileSize: doc.fileInfo?.size,
      fileType: doc.fileInfo?.type,
      content: doc.content,
      status: doc.status,
      notes: doc.initialVersionNotes || 'Versión inicial registrada en el sistema.'
    };

    const newDoc: KBDocument = {
      ...doc,
      id: `kb-doc-${Date.now()}`,
      currentVersion: 1,
      createdAt: nowStr,
      updatedAt: nowStr,
      versions: [newVersion]
    };

    list.unshift(newDoc);
    localStorage.setItem(KEYS.KB_DOCS, JSON.stringify(list));
    this.notify();
    return newDoc;
  }

  public addKBDocumentVersion(
    id: string,
    versionData: {
      notes: string;
      uploadedBy?: string;
      newFile?: { name: string; size: string; type: string };
      newContent?: string;
      status?: 'Activo' | 'En revisión' | 'Inactivo' | 'Archivado';
    }
  ): KBDocument | null {
    const list = this.getKBDocuments();
    const idx = list.findIndex(d => d.id === id);
    if (idx === -1) return null;

    const doc = list[idx];
    const nextVer = doc.currentVersion + 1;
    const nowStr = new Date().toLocaleDateString('es-ES');
    const nowTimeStr = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
    const targetStatus = versionData.status || 'Activo';

    if (targetStatus === 'Activo') {
      doc.versions = doc.versions.map(v => ({
        ...v,
        status: v.status === 'Activo' ? 'Archivado' : v.status
      }));
    }

    const newVersion: KBDocumentVersion = {
      version: nextVer,
      uploadedAt: nowTimeStr,
      uploadedBy: versionData.uploadedBy || 'Administrador SIAO',
      fileName: versionData.newFile?.name || doc.fileInfo?.name,
      fileSize: versionData.newFile?.size || doc.fileInfo?.size,
      fileType: versionData.newFile?.type || doc.fileInfo?.type,
      content: versionData.newContent || doc.content,
      status: targetStatus,
      notes: versionData.notes
    };

    doc.versions.push(newVersion);
    doc.currentVersion = nextVer;
    doc.updatedAt = nowStr;
    doc.status = targetStatus;

    if (versionData.newFile) {
      doc.fileInfo = versionData.newFile;
    }
    if (versionData.newContent) {
      doc.content = versionData.newContent;
    }

    list[idx] = doc;
    localStorage.setItem(KEYS.KB_DOCS, JSON.stringify(list));
    this.notify();
    return doc;
  }

  public setKBDocumentStatus(id: string, status: 'Activo' | 'En revisión' | 'Inactivo' | 'Archivado') {
    const list = this.getKBDocuments();
    const idx = list.findIndex(d => d.id === id);
    if (idx !== -1) {
      list[idx].status = status;
      list[idx].updatedAt = new Date().toLocaleDateString('es-ES');

      const latestVerIdx = list[idx].versions.findIndex(v => v.version === list[idx].currentVersion);
      if (latestVerIdx !== -1) {
        list[idx].versions[latestVerIdx].status = status;
      }

      localStorage.setItem(KEYS.KB_DOCS, JSON.stringify(list));
      this.notify();
    }
  }

  public toggleKBDocumentSIAO(id: string) {
    const list = this.getKBDocuments();
    const idx = list.findIndex(d => d.id === id);
    if (idx !== -1) {
      list[idx].availableForSIAO = !list[idx].availableForSIAO;
      list[idx].updatedAt = new Date().toLocaleDateString('es-ES');
      localStorage.setItem(KEYS.KB_DOCS, JSON.stringify(list));
      this.notify();
    }
  }

  public archiveKBDocument(id: string) {
    this.setKBDocumentStatus(id, 'Archivado');
  }

  // --- INTEGRATIONS MANAGEMENT ---
  public getIntegrations(): IntegrationItem[] {
    const raw = localStorage.getItem(KEYS.INTEGRATIONS);
    if (!raw) {
      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(DEFAULT_INTEGRATIONS));
      return DEFAULT_INTEGRATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return DEFAULT_INTEGRATIONS;
    }
  }

  public updateIntegration(item: IntegrationItem) {
    const list = this.getIntegrations();
    const idx = list.findIndex(i => i.id === item.id);
    if (idx !== -1) {
      list[idx] = item;
      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(list));
      this.notify();
    }
  }

  public testIntegrationConnection(id: string): { success: boolean; message: string; responseTimeMs: number } {
    const list = this.getIntegrations();
    const idx = list.findIndex(i => i.id === id);
    const timeNow = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    
    if (idx !== -1) {
      list[idx].lastConnection = `Hoy, ${timeNow}`;
      if (list[idx].status === 'No configurada') {
        localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(list));
        this.notify();
        return {
          success: false,
          message: `Prueba de conexión fallida: La integración ${list[idx].name} no tiene credenciales configuradas.`,
          responseTimeMs: 0
        };
      }
      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(list));
      this.notify();
      return {
        success: true,
        message: `Conexión con ${list[idx].name} probada exitosamente. Respuesta correcta del servicio.`,
        responseTimeMs: Math.floor(Math.random() * 80) + 80
      };
    }
    return { success: false, message: 'Integración no encontrada', responseTimeMs: 0 };
  }

  public syncIntegrationNow(id: string): { success: boolean; message: string; recordsProcessed?: number } {
    const list = this.getIntegrations();
    const idx = list.findIndex(i => i.id === id);
    const dateNow = new Date().toLocaleDateString('es-ES');
    const timeNow = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    if (idx !== -1) {
      const item = list[idx];
      item.lastConnection = `Hoy, ${timeNow}`;
      item.lastSync = `${dateNow}, ${timeNow}`;

      if (id === 'INT-001') {
        const count = 14820 + Math.floor(Math.random() * 15);
        item.recordsProcessed = count;
        item.lastResult = `${count.toLocaleString()} registros procesados correctamente.`;
        item.status = 'Operativa';
        item.warningDetail = undefined;
      } else {
        item.lastResult = `Sincronización forzada completada con éxito a las ${timeNow}.`;
      }

      list[idx] = item;
      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(list));
      this.notify();
      return {
        success: true,
        message: `Sincronización con ${item.name} ejecutada correctamente.`,
        recordsProcessed: item.recordsProcessed
      };
    }
    return { success: false, message: 'Integración no encontrada' };
  }

  public updateAIProviders(providersList: AIProvider[]) {
    const list = this.getIntegrations();
    const idx = list.findIndex(i => i.id === 'INT-004');
    if (idx !== -1 && list[idx].aiConfig) {
      const principal = providersList.find(p => p.isPrincipal);
      const alternative = providersList.find(p => p.isAlternative);

      list[idx].aiConfig!.providers = providersList;
      if (principal) list[idx].aiConfig!.principalProvider = principal.name;
      if (alternative) list[idx].aiConfig!.alternativeProvider = alternative.name;

      localStorage.setItem(KEYS.INTEGRATIONS, JSON.stringify(list));
      this.notify();
    }
  }
}

const DEFAULT_INTEGRATIONS: IntegrationItem[] = [
  {
    id: 'INT-001',
    name: 'Base Institucional Externa',
    categoryType: 'Datos institucionales',
    description: 'Conexión oficial de consulta con la base central de datos académicos, matriculación y estado de estudiantes.',
    usage: 'Consulta de datos oficiales (usuarios institucionales, estudiantes, sedes, programas, inscripciones, información académica y financiera).',
    status: 'Operativa',
    scope: 'Institucional',
    accessType: 'Solo consulta',
    lastConnection: 'Hoy, 10:14 AM',
    lastSync: 'Hoy, 04:00 AM',
    lastResult: '14,820 registros procesados correctamente sin errores.',
    recordsProcessed: 14820,
    entitiesCovered: [
      'usuarios institucionales',
      'estudiantes',
      'sedes',
      'programas',
      'inscripciones',
      'información académica disponible',
      'información financiera disponible'
    ],
    incidents: []
  },
  {
    id: 'INT-002',
    name: 'Correo Institucional',
    categoryType: 'Comunicación',
    description: 'Servicio oficial de correspondencia para el envío automático de notificaciones, recordatorios de pago y comunicados institucionales.',
    usage: 'Notificaciones, alertas y comunicaciones oficiales.',
    status: 'Operativa',
    scope: 'Global',
    accessType: 'Servidor SMTP / API Transaccional',
    lastConnection: 'Hoy, 09:58 AM',
    lastSync: 'En tiempo real',
    lastResult: '1,842 correos entregados exitosamente este mes.',
    commConfig: {
      channel: 'Servidor SMTP Institucional TLS (Puerto 587)',
      lastSent: 'Hoy, 09:45 AM',
      successfulCount: 1842,
      recentErrorsCount: 0
    },
    incidents: []
  },
  {
    id: 'INT-003',
    name: 'Servicio de Mensajería',
    categoryType: 'Comunicación',
    description: 'Canal de mensajería masiva para alertas urgentes mediante SMS o canales de mensajería instantánea.',
    usage: 'SMS u otros canales cuando estén disponibles.',
    status: 'No configurada',
    scope: 'Global',
    accessType: 'Gateway SMS / WhatsApp Business',
    lastConnection: 'Sin actividad registrada',
    lastSync: 'No configurado',
    lastResult: 'Pendiente de contratación y asignación de proveedor.',
    commConfig: {
      channel: 'Pendiente de asignación',
      lastSent: 'N/A',
      successfulCount: 0,
      recentErrorsCount: 0
    },
    incidents: []
  },
  {
    id: 'INT-004',
    name: 'Inteligencia Artificial',
    categoryType: 'Inteligencia artificial',
    description: 'Modelos de lenguaje y motores de inferencia que impulsan el Asistente SIAO para responder consultas y analizar reglas.',
    usage: 'Asistente SIAO.',
    status: 'Operativa',
    scope: 'Global',
    accessType: 'Inferencia y RAG Contextual',
    lastConnection: 'Hoy, 10:22 AM',
    lastSync: 'En tiempo real',
    lastResult: 'Inferencia ejecutada en 240ms. Contexto de Base de Conocimiento adjuntado correctamente.',
    aiConfig: {
      principalProvider: 'Gemini (Google AI Studio)',
      alternativeProvider: 'OpenAI (GPT-4o)',
      kbActive: true,
      humanConfirmationRequired: true,
      lastSuccessfulRequest: 'Hoy, 10:22 AM',
      providers: [
        {
          id: 'PROV-01',
          name: 'Gemini (Google AI Studio)',
          providerType: 'Gemini',
          status: 'Activo',
          isPrincipal: true,
          isAlternative: false,
          preferredModel: 'Gemini 1.5 Pro',
          priority: 1,
          lastConnection: 'Hoy, 10:22 AM',
          credentialStatus: 'Credencial configurada',
          enabledFunctions: ['Asistente de consultas', 'Resumen de reglamentos', 'Análisis de incidencias', 'Sugerencia de acciones']
        },
        {
          id: 'PROV-02',
          name: 'OpenAI (GPT-4o)',
          providerType: 'OpenAI',
          status: 'Activo',
          isPrincipal: false,
          isAlternative: true,
          preferredModel: 'GPT-4o',
          priority: 2,
          lastConnection: 'Ayer, 18:30 PM',
          credentialStatus: 'Credencial configurada',
          enabledFunctions: ['Respaldo de contingencia', 'Procesamiento de texto secundario']
        },
        {
          id: 'PROV-03',
          name: 'Claude (Anthropic)',
          providerType: 'Claude',
          status: 'Inactivo',
          isPrincipal: false,
          isAlternative: false,
          preferredModel: 'Claude 3.5 Sonnet',
          priority: 3,
          lastConnection: 'Sin conexión reciente',
          credentialStatus: 'Credencial no configurada',
          enabledFunctions: ['Evaluación cualitativa de respuestas']
        }
      ]
    },
    incidents: []
  },
  {
    id: 'INT-005',
    name: 'Google Workspace',
    categoryType: 'Productividad',
    description: 'Sincronización con herramientas colaborativas institucionales (Google Meet para tutorías, Google Drive para documentos).',
    usage: 'Servicios institucionales cuando corresponda.',
    status: 'Con advertencia',
    scope: 'Institucional',
    accessType: 'OAuth2 Scope / Service Account',
    lastConnection: 'Hace 3 días',
    lastSync: '07/08/2026, 04:00 AM',
    lastResult: 'Última sincronización incompleta. 18 registros no pudieron actualizarse por inconsistencia de documento de identidad.',
    warningDetail: 'Última sincronización incompleta. 18 registros no pudieron actualizarse por inconsistencia de documento de identidad.',
    incidents: [
      {
        id: 'INC-2026-01',
        date: '07/08/2026, 04:05 AM',
        title: 'Inconsistencia en 18 registros durante sincronización',
        detail: 'Durante la ejecución automática de sincronización, 18 fichas de estudiantes presentaron códigos inconsistentes en la asignación de cuentas Workspace.',
        status: 'Pendiente',
        recommendation: 'Revisar la coherencia del número de carnet y correo de los 18 estudiantes afectados en la Base Institucional Externa.'
      }
    ]
  }
];

export const dataStore = new SiaoDataStore();
