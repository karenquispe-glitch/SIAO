import { api } from '../../../shared/services/api';

export interface ResumenSistemas {
  credenciales_pendientes: number;
  casos_soporte_abiertos: number;
  casos_demorados: number;
  resueltos_hoy: number;
}

export interface CredencialSistemas {
  id_solicitud: number;
  id_inscripcion_externa: number;
  estudiante: string;
  programa: string;
  fecha_solicitud: string;
  estado: string;
  fecha_envio?: string | null;
}

export const getResumenSistemas = () => api<ResumenSistemas>('/sistemas/resumen');
export const getCredencialesSistemas = () => api<CredencialSistemas[]>('/sistemas/credenciales');
export const enviarCredencialSistemas = (id: number) => api(`/sistemas/credenciales/${id}/enviar`, { method:'POST' });
