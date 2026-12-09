export type RoleCode = 'ADMIN'|'MARKETING'|'ADMISIONES'|'GERENCIA'|'COORDINACION'|'CONTABILIDAD'|'SISTEMAS'|'ESTUDIANTE';

export type OrigenRegistro = 'EXTERNA' | 'PROVISIONAL';

export interface InscripcionResumen {
  id_inscripcion: number;
  id_registro_marketing?: number;
  origen?: OrigenRegistro;
  estudiante: string;
  programa: string;
  id_programa_externo?: number;
  fecha_inscripcion: string;
  estado_inscripcion: string;
  estado_pago: string;
  estado_operativo: string;
  prioridad: string;
  estado_credenciales: string;
  procedencia?: string;
  canal?: string;
  estado_vinculacion?: string;
  observacion_inicial?: string;
  motivo_rechazo_credenciales?: string | null;
  fecha_rechazo_credenciales?: string | null;
  requisitos_obligatorios?: number;
  validados?: number;
  observados?: number;
  pendientes_revision?: number;
  faltantes?: number;
}

export interface RequisitoPrograma {
  id_requisito_programa: number;
  id_programa_externo: number;
  id_requisito: number;
  nombre: string;
  descripcion?: string;
  obligatorio: boolean;
  requiere_archivo: boolean;
  formatos_permitidos: string;
  instrucciones?: string;
  requiere_revision: boolean;
  orden: number;
  activo: boolean;
}

export interface DocumentoDetalle {
  id_documento?: number;
  id_requisito_programa: number;
  requisito: string;
  descripcion?: string;
  obligatorio: boolean;
  requiere_archivo?: boolean;
  formatos_permitidos?: string;
  instrucciones?: string;
  estado: string;
  id_version?: number;
  numero_version?: number;
  nombre_archivo?: string;
  cargado_en?: string;
  observacion?: string;
  ultimo_resultado_revision?: string;
  revisado_en?: string;
}

export interface SolicitudCredencial {
  id_solicitud: number;
  id_inscripcion_externa?: number | null;
  id_registro_marketing?: number | null;
  estudiante: string;
  programa: string;
  solicitado_por_usuario_externo: number;
  fecha_solicitud: string;
  estado: string;
  atendido_por_usuario_externo?: number;
  fecha_envio?: string | null;
  fecha_rechazo?: string | null;
  motivo_rechazo?: string | null;
  origen?: OrigenRegistro;
  estado_documental?: string;
  estado_pago?: string;
  estado_vinculacion?: string;
  observacion?: string;
  solicitado_por?: string;
  atendido_por?: string;
  estado_inscripcion?: string;
  id_estudiante?: number;
}

export interface RadarPrograma {
  id_sugerencia: number;
  nombre_sugerido: string;
  area?: string;
  tipo_programa?: string;
  tendencia: string;
  demanda_estimada?: number;
  competencia_estimada?: number;
  afinidad_institucional?: number;
  oportunidad?: number;
  justificacion?: string;
  estado: string;
}
