import { api } from '../../../shared/services/api';
import type { RoleCode } from '../../../shared/types/database';

export type SeguimientoEstado = 'ABIERTO' | 'EN_PROCESO' | 'DERIVADO' | 'RESUELTO' | 'CANCELADO';
export type PrioridadSeguimiento = 'NORMAL' | 'ALTA' | 'CRITICA';

export interface PersonaSeguimiento {
  id_inscripcion: number | null;
  id_registro_marketing: number | null;
  origen: 'EXTERNA' | 'PROVISIONAL';
  persona: string;
  ci?: string | null;
  correo?: string | null;
  telefono?: string | null;
  programa: string;
}

export interface SeguimientoCaso {
  id_caso: number;
  codigo: string;
  id_inscripcion_externa?: number | null;
  id_registro_marketing?: number | null;
  asunto: string;
  estado: SeguimientoEstado;
  prioridad: PrioridadSeguimiento;
  area_actual: RoleCode | string;
  responsable_actual_externo?: number | null;
  responsable_actual?: string | null;
  creado_por_usuario_externo: number;
  proxima_fecha?: string | null;
  ultima_actividad_en: string;
  creado_en: string;
  actualizado_en: string;
  cerrado_en?: string | null;
  persona: string;
  programa: string;
  minutos_sin_actividad: number;
  demora_nivel: 'NORMAL' | 'MEDIA' | 'ALTA' | 'CRITICA';
  seguimiento_vencido: boolean;
}

export interface SeguimientoMovimiento {
  id_movimiento: number;
  id_usuario_externo: number;
  usuario: string;
  area_codigo: string;
  canal?: string | null;
  observacion: string;
  accion: 'CREAR' | 'CONTINUAR' | 'DERIVAR' | 'RESOLVER' | 'REABRIR' | 'CANCELAR';
  area_destino?: string | null;
  responsable_destino_externo?: number | null;
  responsable_destino?: string | null;
  proxima_fecha?: string | null;
  creado_en: string;
}

export interface SeguimientoDetalle {
  caso: SeguimientoCaso;
  movimientos: SeguimientoMovimiento[];
}

export interface ResumenSeguimientos {
  abiertos: number;
  vencidos: number;
  demorados: number;
  criticos: number;
  resueltos_hoy: number;
  por_area: Array<{
    area: string;
    abiertos: number;
    demorados: number;
    criticos: number;
    promedio_minutos_sin_actividad: number;
  }>;
}

export interface ResponsableSeguimiento {
  id: number;
  nombre: string;
  cargo?: string | null;
}

const qs = (params: Record<string, string | number | undefined | null>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value) !== '') search.set(key, String(value));
  });
  return search.toString();
};

export const getPersonasSeguimiento = (q = '') =>
  api<PersonaSeguimiento[]>(`/seguimientos/personas?${qs({ q })}`);

export const getResponsablesSeguimiento = (area: string) =>
  api<ResponsableSeguimiento[]>(`/seguimientos/responsables?${qs({ area })}`);

export const getSeguimientos = (area: RoleCode | string, filtros: { estado?: string; area_actual?: string; q?: string } = {}) =>
  api<SeguimientoCaso[]>(`/seguimientos?${qs({ area, ...filtros })}`);

export const getResumenSeguimientos = (area: RoleCode | string) =>
  api<ResumenSeguimientos>(`/seguimientos/resumen?${qs({ area })}`);

export const getSeguimiento = (id: number, area: RoleCode | string) =>
  api<SeguimientoDetalle>(`/seguimientos/${id}?${qs({ area })}`);

export const crearSeguimiento = (payload: {
  area: RoleCode | string;
  origen: 'EXTERNA' | 'PROVISIONAL';
  id_referencia: number;
  asunto: string;
  canal?: string;
  observacion: string;
  proxima_fecha?: string | null;
  prioridad?: PrioridadSeguimiento;
}) => api<SeguimientoDetalle>('/seguimientos', { method: 'POST', body: JSON.stringify(payload) });

export const continuarSeguimiento = (id: number, payload: {
  area: RoleCode | string;
  canal?: string;
  observacion: string;
  proxima_fecha?: string | null;
}) => api<SeguimientoDetalle>(`/seguimientos/${id}/continuar`, { method: 'POST', body: JSON.stringify(payload) });

export const derivarSeguimiento = (id: number, payload: {
  area: RoleCode | string;
  area_destino: string;
  responsable_destino_externo?: number | null;
  canal?: string;
  observacion: string;
  proxima_fecha?: string | null;
}) => api<SeguimientoDetalle>(`/seguimientos/${id}/derivar`, { method: 'POST', body: JSON.stringify(payload) });

export const resolverSeguimiento = (id: number, payload: {
  area: RoleCode | string;
  canal?: string;
  observacion: string;
}) => api<SeguimientoDetalle>(`/seguimientos/${id}/resolver`, { method: 'POST', body: JSON.stringify(payload) });
