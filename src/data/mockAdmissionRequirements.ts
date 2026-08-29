export interface AdmissionRequirementCatalogItem {
  id: string;
  nombre: string;
  descripción: string;
  categoría: 'Documentos personales' | 'Formación académica' | 'Información profesional' | 'Admisión' | 'Pagos';
  tipo: string;
  requiere_archivo_por_defecto: boolean;
  requiere_revision_por_defecto: boolean;
  formatos_permitidos: string[];
  estado: 'Activo' | 'Inactivo';
}

export interface ProgramAdmissionRequirement {
  id: string;
  program_external_id: string;
  admission_requirement_id: string;
  nombre: string;
  categoría: 'Documentos personales' | 'Formación académica' | 'Información profesional' | 'Admisión' | 'Pagos';
  is_required: boolean; // Obligatorio (true) u Opcional (false)
  requires_file: boolean;
  requires_review: boolean;
  allowed_formats: string[];
  max_file_size: string; // ej. "5MB"
  applicant_instructions: string;
  deadline: string; // ej. "Durante el proceso de admisión"
  display_order: number;
  is_active: boolean;
}

export const INITIAL_REQUIREMENT_CATALOG: AdmissionRequirementCatalogItem[] = [
  // Documentos personales
  {
    id: 'req-cat-1',
    nombre: 'Documento de identidad vigente',
    descripción: 'Cédula de identidad (CI) o documento oficial de identificación vigente.',
    categoría: 'Documentos personales',
    tipo: 'Identificación',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG', 'PNG'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-2',
    nombre: 'Certificado de nacimiento',
    descripción: 'Certificado de nacimiento original o fotocopia legalizada.',
    categoría: 'Documentos personales',
    tipo: 'Registro Civil',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG', 'PNG'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-3',
    nombre: 'Fotografía actual',
    descripción: 'Fotografía digital 4x4 cm fondo blanco reciente.',
    categoría: 'Documentos personales',
    tipo: 'Imagen',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: false,
    formatos_permitidos: ['JPG', 'PNG'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-4',
    nombre: 'Pasaporte para estudiantes extranjeros',
    descripción: 'Copia legible del pasaporte con visa estudiantil o residencia.',
    categoría: 'Documentos personales',
    tipo: 'Internacional',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG'],
    estado: 'Activo',
  },

  // Formación académica
  {
    id: 'req-cat-5',
    nombre: 'Título profesional',
    descripción: 'Título en provisión nacional o licenciatura legalizada.',
    categoría: 'Formación académica',
    tipo: 'Grado Académico',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-6',
    nombre: 'Diploma académico',
    descripción: 'Diploma universitario de egreso o título de grado.',
    categoría: 'Formación académica',
    tipo: 'Grado Académico',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-7',
    nombre: 'Certificado de notas',
    descripción: 'Historial de calificaciones legalizado de la carrera universitaria.',
    categoría: 'Formación académica',
    tipo: 'Historial Académico',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-8',
    nombre: 'Provisión nacional',
    descripción: 'Título en Provisión Nacional emitido por el Ministerio o Universidad.',
    categoría: 'Formación académica',
    tipo: 'Documento Legal',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-9',
    nombre: 'Resolución de homologación',
    descripción: 'Resolución o convalidación de estudios realizados en el extranjero.',
    categoría: 'Formación académica',
    tipo: 'Trámite Especial',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-10',
    nombre: 'Certificado de egreso',
    descripción: 'Certificado oficial de conclusión de estudios universitarios.',
    categoría: 'Formación académica',
    tipo: 'Certificado',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },

  // Información profesional
  {
    id: 'req-cat-11',
    nombre: 'Currículum vitae',
    descripción: 'Hoja de vida resumida no documentada o documentada.',
    categoría: 'Información profesional',
    tipo: 'Experiencia',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: false,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-12',
    nombre: 'Certificados de experiencia laboral',
    descripción: 'Acreditación laboral o certificados de trabajo que avalen trayectoria.',
    categoría: 'Información profesional',
    tipo: 'Experiencia',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-13',
    nombre: 'Carta de recomendación',
    descripción: 'Carta firmada por un referente académico o profesional.',
    categoría: 'Información profesional',
    tipo: 'Referencia',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: false,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-14',
    nombre: 'Certificado de trabajo',
    descripción: 'Constancia laboral emitida por la empresa o institución actual.',
    categoría: 'Información profesional',
    tipo: 'Laboral',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },

  // Admisión
  {
    id: 'req-cat-15',
    nombre: 'Formulario de postulación',
    descripción: 'Formulario oficial de inscripción debidamente completado.',
    categoría: 'Admisión',
    tipo: 'Solicitud',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-16',
    nombre: 'Carta de motivación',
    descripción: 'Breve exposición de motivos y metas para cursar el programa.',
    categoría: 'Admisión',
    tipo: 'Redacción',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-17',
    nombre: 'Entrevista de admisión',
    descripción: 'Evaluación y entrevista presencial o virtual con la dirección de programa.',
    categoría: 'Admisión',
    tipo: 'Entrevista',
    requiere_archivo_por_defecto: false,
    requiere_revision_por_defecto: true,
    formatos_permitidos: [],
    estado: 'Activo',
  },
  {
    id: 'req-cat-18',
    nombre: 'Carta de compromiso',
    descripción: 'Aceptación de reglamentos, horarios y dedicación al programa.',
    categoría: 'Admisión',
    tipo: 'Acuerdo',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-19',
    nombre: 'Declaración jurada',
    descripción: 'Declaración jurada de veracidad de la documentación presentada.',
    categoría: 'Admisión',
    tipo: 'Declaración',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF'],
    estado: 'Activo',
  },

  // Pagos
  {
    id: 'req-cat-20',
    nombre: 'Comprobante de inscripción',
    descripción: 'Voucher o transferencia del pago de derecho de postulación/inscripción.',
    categoría: 'Pagos',
    tipo: 'Financiero',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG', 'PNG'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-21',
    nombre: 'Comprobante de matrícula',
    descripción: 'Comprobante bancario o recibo oficial de matrícula inicial.',
    categoría: 'Pagos',
    tipo: 'Financiero',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG', 'PNG'],
    estado: 'Activo',
  },
  {
    id: 'req-cat-22',
    nombre: 'Comprobante de primera cuota',
    descripción: 'Pago de la primera cuota o compromiso de plan de pagos.',
    categoría: 'Pagos',
    tipo: 'Financiero',
    requiere_archivo_por_defecto: true,
    requiere_revision_por_defecto: true,
    formatos_permitidos: ['PDF', 'JPG', 'PNG'],
    estado: 'Activo',
  },
];

// Pre-configured requirements for mock programs
const INITIAL_PROGRAM_REQUIREMENTS: Record<string, ProgramAdmissionRequirement[]> = {
  'EXT-PROG-MBA-001': [
    {
      id: 'p-req-1',
      program_external_id: 'EXT-PROG-MBA-001',
      admission_requirement_id: 'req-cat-1',
      nombre: 'Documento de identidad vigente',
      categoría: 'Documentos personales',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF', 'JPG', 'PNG'],
      max_file_size: '5MB',
      applicant_instructions: 'Subir fotocopia legible del carnet de identidad firmado por ambos lados.',
      deadline: 'Durante el proceso de admisión',
      display_order: 1,
      is_active: true,
    },
    {
      id: 'p-req-2',
      program_external_id: 'EXT-PROG-MBA-001',
      admission_requirement_id: 'req-cat-5',
      nombre: 'Título profesional',
      categoría: 'Formación académica',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF'],
      max_file_size: '10MB',
      applicant_instructions: 'Adjuntar título en provisión nacional fotocopia legalizada.',
      deadline: 'Durante el proceso de admisión',
      display_order: 2,
      is_active: true,
    },
    {
      id: 'p-req-3',
      program_external_id: 'EXT-PROG-MBA-001',
      admission_requirement_id: 'req-cat-11',
      nombre: 'Currículum vitae',
      categoría: 'Información profesional',
      is_required: true,
      requires_file: true,
      requires_review: false,
      allowed_formats: ['PDF'],
      max_file_size: '5MB',
      applicant_instructions: 'Incluir experiencia laboral mínima de 2 años en áreas de gestión o dirección.',
      deadline: 'Durante el proceso de admisión',
      display_order: 3,
      is_active: true,
    },
    {
      id: 'p-req-4',
      program_external_id: 'EXT-PROG-MBA-001',
      admission_requirement_id: 'req-cat-17',
      nombre: 'Entrevista de admisión',
      categoría: 'Admisión',
      is_required: true,
      requires_file: false,
      requires_review: true,
      allowed_formats: [],
      max_file_size: '0MB',
      applicant_instructions: 'Coordinar horario con la jefatura de admisiones para la entrevista virtual.',
      deadline: 'Durante el proceso de admisión',
      display_order: 4,
      is_active: true,
    },
    {
      id: 'p-req-5',
      program_external_id: 'EXT-PROG-MBA-001',
      admission_requirement_id: 'req-cat-20',
      nombre: 'Comprobante de inscripción',
      categoría: 'Pagos',
      is_required: false,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF', 'JPG'],
      max_file_size: '5MB',
      applicant_instructions: 'Adjuntar comprobante bancario del pago inicial de postulación.',
      deadline: 'Durante el proceso de admisión',
      display_order: 5,
      is_active: true,
    },
  ],
};

const STORAGE_CATALOG_KEY = 'siao_admission_catalog_v2';
const STORAGE_PROGRAM_REQ_KEY = 'siao_program_requirements_v2';

// Utility functions for catalog and program requirements

export function getAdmissionRequirementCatalog(): AdmissionRequirementCatalogItem[] {
  try {
    const local = localStorage.getItem(STORAGE_CATALOG_KEY);
    if (local) return JSON.parse(local);
  } catch (err) {
    console.error('Error reading catalog from localStorage:', err);
  }
  return INITIAL_REQUIREMENT_CATALOG;
}

export function saveAdmissionRequirementCatalog(catalog: AdmissionRequirementCatalogItem[]) {
  try {
    localStorage.setItem(STORAGE_CATALOG_KEY, JSON.stringify(catalog));
  } catch (err) {
    console.error('Error saving catalog:', err);
  }
}

export function getProgramRequirements(programId: string): ProgramAdmissionRequirement[] {
  try {
    const local = localStorage.getItem(STORAGE_PROGRAM_REQ_KEY);
    if (local) {
      const parsed: Record<string, ProgramAdmissionRequirement[]> = JSON.parse(local);
      if (parsed[programId]) {
        return parsed[programId].sort((a, b) => a.display_order - b.display_order);
      }
    }
  } catch (err) {
    console.error('Error reading program requirements from localStorage:', err);
  }

  // Return initial mock or default setup for new programs
  if (INITIAL_PROGRAM_REQUIREMENTS[programId]) {
    return INITIAL_PROGRAM_REQUIREMENTS[programId];
  }

  // Default fallback for any other program
  const catalog = getAdmissionRequirementCatalog();
  const defaultReqs: ProgramAdmissionRequirement[] = [
    {
      id: `p-req-${programId}-1`,
      program_external_id: programId,
      admission_requirement_id: 'req-cat-1',
      nombre: 'Documento de identidad vigente',
      categoría: 'Documentos personales',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF', 'JPG', 'PNG'],
      max_file_size: '5MB',
      applicant_instructions: 'Adjuntar documento de identidad escaneado legible por ambos lados.',
      deadline: 'Durante el proceso de admisión',
      display_order: 1,
      is_active: true,
    },
    {
      id: `p-req-${programId}-2`,
      program_external_id: programId,
      admission_requirement_id: 'req-cat-5',
      nombre: 'Título profesional',
      categoría: 'Formación académica',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF'],
      max_file_size: '10MB',
      applicant_instructions: 'Adjuntar título profesional legalizado en PDF.',
      deadline: 'Durante el proceso de admisión',
      display_order: 2,
      is_active: true,
    },
    {
      id: `p-req-${programId}-3`,
      program_external_id: programId,
      admission_requirement_id: 'req-cat-15',
      nombre: 'Formulario de postulación',
      categoría: 'Admisión',
      is_required: true,
      requires_file: true,
      requires_review: true,
      allowed_formats: ['PDF'],
      max_file_size: '5MB',
      applicant_instructions: 'Llenar y firmar el formulario oficial de inscripción.',
      deadline: 'Durante el proceso de admisión',
      display_order: 3,
      is_active: true,
    },
  ];

  return defaultReqs;
}

export function saveAllProgramRequirements(data: Record<string, ProgramAdmissionRequirement[]>) {
  try {
    localStorage.setItem(STORAGE_PROGRAM_REQ_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Error saving program requirements:', err);
  }
}

export function assignRequirementsToProgram(
  programId: string,
  catalogRequirementIds: string[]
): ProgramAdmissionRequirement[] {
  const currentReqs = getProgramRequirements(programId);
  const catalog = getAdmissionRequirementCatalog();

  const existingCatalogIds = new Set(currentReqs.map((r) => r.admission_requirement_id));
  const maxOrder = currentReqs.length > 0 ? Math.max(...currentReqs.map((r) => r.display_order)) : 0;

  let addedCount = 0;
  const newReqs = [...currentReqs];

  catalogRequirementIds.forEach((catId) => {
    if (!existingCatalogIds.has(catId)) {
      const catItem = catalog.find((c) => c.id === catId);
      if (catItem) {
        addedCount++;
        newReqs.push({
          id: `p-req-${programId}-${Date.now()}-${addedCount}`,
          program_external_id: programId,
          admission_requirement_id: catItem.id,
          nombre: catItem.nombre,
          categoría: catItem.categoría,
          is_required: true,
          requires_file: catItem.requiere_archivo_por_defecto,
          requires_review: catItem.requiere_revision_por_defecto,
          allowed_formats: catItem.formatos_permitidos.length > 0 ? catItem.formatos_permitidos : ['PDF'],
          max_file_size: '5MB',
          applicant_instructions: catItem.descripción,
          deadline: 'Durante el proceso de admisión',
          display_order: maxOrder + addedCount,
          is_active: true,
        });
      }
    }
  });

  // Re-index display order
  const reIndexed = newReqs.map((req, idx) => ({ ...req, display_order: idx + 1 }));

  // Save back
  const allReqs = getAllProgramRequirementsStore();
  allReqs[programId] = reIndexed;
  saveAllProgramRequirements(allReqs);

  return reIndexed;
}

export function updateProgramRequirement(
  programId: string,
  requirementId: string,
  configuration: Partial<ProgramAdmissionRequirement>
): ProgramAdmissionRequirement[] {
  const currentReqs = getProgramRequirements(programId);
  const updated = currentReqs.map((r) => {
    if (r.id === requirementId) {
      return { ...r, ...configuration };
    }
    return r;
  });

  const allReqs = getAllProgramRequirementsStore();
  allReqs[programId] = updated;
  saveAllProgramRequirements(allReqs);

  return updated;
}

export function removeRequirementFromProgram(
  programId: string,
  requirementId: string
): ProgramAdmissionRequirement[] {
  const currentReqs = getProgramRequirements(programId);
  const filtered = currentReqs
    .filter((r) => r.id !== requirementId)
    .map((r, idx) => ({ ...r, display_order: idx + 1 }));

  const allReqs = getAllProgramRequirementsStore();
  allReqs[programId] = filtered;
  saveAllProgramRequirements(allReqs);

  return filtered;
}

export function reorderProgramRequirement(
  programId: string,
  requirementId: string,
  direction: 'up' | 'down'
): ProgramAdmissionRequirement[] {
  const currentReqs = getProgramRequirements(programId);
  const index = currentReqs.findIndex((r) => r.id === requirementId);
  if (index === -1) return currentReqs;

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= currentReqs.length) return currentReqs;

  const copy = [...currentReqs];
  const temp = copy[index];
  copy[index] = copy[targetIndex];
  copy[targetIndex] = temp;

  const reIndexed = copy.map((r, idx) => ({ ...r, display_order: idx + 1 }));

  const allReqs = getAllProgramRequirementsStore();
  allReqs[programId] = reIndexed;
  saveAllProgramRequirements(allReqs);

  return reIndexed;
}

export function createSpecialRequirement(
  programId: string,
  data: {
    nombre: string;
    descripción: string;
    categoría: 'Documentos personales' | 'Formación académica' | 'Información profesional' | 'Admisión' | 'Pagos';
    tipo: string;
    is_required: boolean;
    requires_file: boolean;
    requires_review: boolean;
    allowed_formats: string[];
    max_file_size: string;
    applicant_instructions: string;
  }
): { newCatalogItem: AdmissionRequirementCatalogItem; newProgramReq: ProgramAdmissionRequirement } {
  const catalog = getAdmissionRequirementCatalog();
  const newCatId = `req-spec-${Date.now()}`;

  const newCatalogItem: AdmissionRequirementCatalogItem = {
    id: newCatId,
    nombre: data.nombre,
    descripción: data.descripción,
    categoría: data.categoría,
    tipo: data.tipo || 'Especial',
    requiere_archivo_por_defecto: data.requires_file,
    requiere_revision_por_defecto: data.requires_review,
    formatos_permitidos: data.allowed_formats.length > 0 ? data.allowed_formats : ['PDF'],
    estado: 'Activo',
  };

  catalog.push(newCatalogItem);
  saveAdmissionRequirementCatalog(catalog);

  const currentReqs = getProgramRequirements(programId);
  const maxOrder = currentReqs.length > 0 ? Math.max(...currentReqs.map((r) => r.display_order)) : 0;

  const newProgramReq: ProgramAdmissionRequirement = {
    id: `p-req-${programId}-${Date.now()}`,
    program_external_id: programId,
    admission_requirement_id: newCatId,
    nombre: data.nombre,
    categoría: data.categoría,
    is_required: data.is_required,
    requires_file: data.requires_file,
    requires_review: data.requires_review,
    allowed_formats: data.allowed_formats.length > 0 ? data.allowed_formats : ['PDF'],
    max_file_size: data.max_file_size || '5MB',
    applicant_instructions: data.applicant_instructions || data.descripción,
    deadline: 'Durante el proceso de admisión',
    display_order: maxOrder + 1,
    is_active: true,
  };

  currentReqs.push(newProgramReq);
  const reIndexed = currentReqs.map((r, idx) => ({ ...r, display_order: idx + 1 }));

  const allReqs = getAllProgramRequirementsStore();
  allReqs[programId] = reIndexed;
  saveAllProgramRequirements(allReqs);

  return { newCatalogItem, newProgramReq };
}

function getAllProgramRequirementsStore(): Record<string, ProgramAdmissionRequirement[]> {
  try {
    const local = localStorage.getItem(STORAGE_PROGRAM_REQ_KEY);
    if (local) return JSON.parse(local);
  } catch (err) {
    console.error('Error parsing store:', err);
  }
  return { ...INITIAL_PROGRAM_REQUIREMENTS };
}
