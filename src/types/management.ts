/**
 * SIAO - Módulo de Gerencia y Dashboard Ejecutivo
 * TypeScript Types & Interfaces
 */

export type RiskLevel = 'Bajo' | 'Medio' | 'Alto' | 'Crítico';

export type ModalityType = 'Presencial' | 'Semi-presencial' | 'Virtual';

export type CampusType = 'La Paz Central' | 'La Paz Sucursal' | 'El Alto' | 'Santa Cruz Central';

export type AcademicProgramType = 
  | 'Maestría en Administración de Empresas (MBA)'
  | 'Diplomado en Educación Superior'
  | 'Diplomado en Finanzas Corporativas'
  | 'Diplomado en Derecho Administrativo'
  | 'Diplomado en Marketing Digital'
  | 'Maestría en Derecho Constitucional'
  | 'Curso de Especialización en Gestión Pública';

export type AdmissionStage = 
  | 'Prospectos registrados'
  | 'Prospectos contactados'
  | 'Prospectos interesados'
  | 'Postulantes'
  | 'Documentación completa'
  | 'Admitidos'
  | 'Inscritos';

export interface GlobalFilters {
  dateStart: string;
  dateEnd: string;
  gestion: string; // e.g., '2026-I', '2026-II'
  month: string;
  sede: string;
  programa: string;
  modalidad: string;
  area: string;
  responsable: string;
  estadoEstudiante: string;
  etapaProceso: string;
  nivelRiesgo: string;
  tipoAlerta: string;
  comparePeriod: boolean;
  comparedGestion?: string;
}

export interface KPICardData {
  id: string;
  name: string;
  value: number | string;
  unit?: string;
  previousValue: number | string;
  changePercentage: number;
  trend: 'up' | 'down' | 'neutral';
  isPositiveTrend: boolean; // Is 'up' good or bad for this metric?
  explanation: string;
  dataSource: string;
  lastCalculated: string;
  category: 'general' | 'admissions' | 'academic' | 'financial' | 'documental' | 'tasks' | 'alerts';
  recordCount: number;
}

export interface RiskFactor {
  factor: string;
  code: string;
  weight: number;
  studentCount: number;
  description: string;
  category: 'Académico' | 'Academico' | 'Asistencia' | 'Financiero' | 'Tutorías' | 'Tutorias' | 'Documental';
}

export interface StudentRecord {
  id: string;
  code: string;
  fullName: string;
  email: string;
  phone: string;
  program: AcademicProgramType;
  campus: CampusType;
  modality: ModalityType;
  gestion: string;
  status: 'Activo' | 'En Riesgo' | 'Egresado' | 'Retirado' | 'Inactivo';
  gpa: number; // 0 to 20
  riskScore: number; // 0 to 100
  riskLevel: RiskLevel;
  riskFactors: { factor: string; points: number }[];
  lastInteractionDaysAgo: number;
  unattendedTutorships: number;
  overdueInstallments: number;
  pendingDebtAmount: number;
  pendingDocumentsCount: number;
  assignedAdvisor: string;
  reviewStatus: 'Pendiente' | 'Revisado' | 'Intervención Programada' | 'En Seguimiento';
  reviewedBy?: string;
  actionTaken?: string;
  admissionDate: string;
}

export interface AdmissionFunnelStage {
  stage: AdmissionStage;
  order: number;
  count: number;
  conversionRate: number; // % that moved to this stage from previous
  overallRate: number; // % of total initial prospects
  droppedCount: number;
  avgTimeDays: number;
}

export interface ChannelConversion {
  channel: string;
  prospects: number;
  enrolled: number;
  conversionRate: number;
  avgTimeDays: number;
}

export interface ProgramConversion {
  program: string;
  prospects: number;
  applicants: number;
  admitted: number;
  enrolled: number;
  conversionRate: number;
}

export interface ProcessBottleneck {
  id: string;
  stageName: string;
  category: 'Admisiones' | 'Documental' | 'Académico' | 'Financiero';
  avgTimeDays: number;
  maxTimeDays: number;
  expectedMaxDays: number;
  totalCases: number;
  delayedCases: number;
  status: 'Normal' | 'En observación' | 'Demorada' | 'Crítica';
  responsibleArea: string;
  rootCause: string;
}

export interface StrategicAlert {
  id: string;
  title: string;
  description: string;
  severity: 'Crítica' | 'Alta' | 'Media' | 'Informativa' | 'Baja' | string;
  date: string;
  relatedKPI: string;
  rootCause: string;
  recommendation: string;
  assignedArea: string;
  status: 'Nueva' | 'Revisada' | 'En seguimiento' | 'Resuelta' | 'Activa' | 'En proceso' | string;
  moduleKey?: string;
  program?: string;
  currentValue?: string;
  previousValue?: string;
  variation?: string;
  affectedCasesCount?: number;
  possibleFactors?: string[];
  currentSituation?: string;
}

export interface ExecutiveReport {
  id: string;
  title: string;
  type: string;
  format: 'PDF' | 'Excel' | 'Imprimible' | string;
  period: string;
  gestion?: string;
  program?: string;
  modalidad?: string;
  generatedAt: string;
  generatedBy: string;
  filtersApplied: GlobalFilters;
  summary: string;
  keyInsights: string[];
  recommendations: string[];
  sectionsIncluded?: string[];
  kpiCount?: number;
  isAIAssisted: boolean;
  status: 'Generado' | 'Procesando' | 'Error' | 'Completado' | 'En Proceso' | string;
  downloadUrl?: string;
}

export interface AIAssistantResponse {
  answer: string;
  period: {
    start: string;
    end: string;
  };
  indicators?: {
    name: string;
    value: string | number;
    previous_value?: string | number;
    change?: string;
  }[];
  main_factors?: {
    factor: string;
    students: number;
  }[];
  proposed_actions?: {
    type: 'open_filtered_students' | 'create_management_report' | 'apply_filters' | 'show_chart' | 'open_kpi_detail' | 'open_module' | string;
    label: string;
    params?: any;
    requires_confirmation?: boolean;
  }[];
  warnings?: string[];
  dataSource: string;
  lastUpdated?: string;
}

export interface DropoutAlgorithmRule {
  id: string;
  code: string;
  name: string;
  description: string;
  points: number;
  category: string;
  enabled: boolean;
}
