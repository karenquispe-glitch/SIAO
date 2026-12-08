import { api } from '../../../shared/services/api';

export interface BandejaRevisionItem {
  id_registro_marketing: number;
  id_inscripcion: number;
  origen: 'EXTERNA' | 'PROVISIONAL';
  estudiante: string;
  programa: string;
  fecha_inscripcion: string;
  estado_inscripcion: string;
  prioridad: string;
  procedencia?: string;
  canal?: string;
  estado_operativo: string;
  requisitos_obligatorios: number;
  validados: number;
  observados: number;
  pendientes_revision: number;
  faltantes: number;
}

export interface DocumentoRevision {
  id_requisito_programa: number;
  requisito: string;
  descripcion?: string;
  obligatorio: boolean;
  requiere_archivo: boolean;
  formatos_permitidos?: string;
  instrucciones?: string;
  id_documento?: number;
  estado: string;
  id_version?: number;
  numero_version?: number;
  nombre_archivo?: string;
  cargado_en?: string;
  observacion?: string;
  ultimo_resultado_revision?: string;
  revisado_en?: string;
}

export interface ExpedienteAdmisiones {
  inscripcion: {
    id_registro_marketing: number;
    id_inscripcion: number;
    origen: string;
    estudiante: string;
    programa: string;
    id_programa_externo: number;
    fecha_inscripcion: string;
    estado_inscripcion: string;
    estado_pago: string;
    estado_operativo: string;
    prioridad: string;
    procedencia?: string;
    canal?: string;
    observacion_inicial?: string;
  };
  documentos: DocumentoRevision[];
}

export interface ResumenAdmisiones {
  expedientes_pendientes: number;
  documentos_pendientes: number;
  documentos_observados: number;
  expedientes_completos: number;
  alertas_activas: number;
  prioritarios: BandejaRevisionItem[];
}

export interface DocumentoGlobal {
  id_documento: number;
  estado: string;
  id_registro_marketing: number;
  origen: string;
  estudiante: string;
  programa: string;
  requisito: string;
  id_version?: number;
  numero_version?: number;
  nombre_archivo?: string;
  cargado_en?: string;
  observacion?: string;
  revisado_en?: string;
}

export interface AlertaAdmisiones {
  id_alerta: number;
  tipo: string;
  titulo: string;
  detalle?: string;
  severidad: string;
  estado: string;
  creada_en: string;
  id_registro_marketing?: number;
  estudiante?: string;
  programa?: string;
}

export const getBandejaRevision = () => api<BandejaRevisionItem[]>('/admisiones/revision');
export const getResumenAdmisiones = () => api<ResumenAdmisiones>('/admisiones/resumen');
export const getDocumentosAdmisiones = () => api<DocumentoGlobal[]>('/admisiones/documentos');
export const getAlertasAdmisiones = () => api<AlertaAdmisiones[]>('/admisiones/alertas');
export const getExpedienteRegistro = (idRegistro: number) => api<ExpedienteAdmisiones>(`/admisiones/expedientes/registro/${idRegistro}`);
export const revisarDocumento = (versionId: number, resultado: 'VALIDADO' | 'OBSERVADO', usuarioId: number, observacion = '') =>
  api(`/admisiones/documentos/${versionId}/revisar`, {
    method: 'POST',
    body: JSON.stringify({ resultado, usuario_id: usuarioId, observacion }),
  });


const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export async function obtenerArchivoDocumento(versionId: number, download = false): Promise<Blob> {
  const token = localStorage.getItem('siao_token');
  const response = await fetch(`${API_URL}/admisiones/documentos/versiones/${versionId}/archivo${download ? '?download=1' : ''}`, {
    headers: {
      Accept: '*/*',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return response.blob();
}

export async function verArchivoDocumento(versionId: number): Promise<void> {
  const popup = window.open('', '_blank');
  try {
    const blob = await obtenerArchivoDocumento(versionId, false);
    const url = URL.createObjectURL(blob);
    if (popup) popup.location.href = url;
    else window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (error) {
    if (popup) popup.close();
    throw error;
  }
}

export async function descargarArchivoDocumento(versionId: number, nombreArchivo: string): Promise<void> {
  const blob = await obtenerArchivoDocumento(versionId, true);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo || `documento-${versionId}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
