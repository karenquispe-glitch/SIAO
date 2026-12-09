import { api } from '../../../shared/services/api';

export interface ResumenSistemas { credenciales_pendientes:number; casos_soporte_abiertos:number; casos_demorados:number; resueltos_hoy:number; }
export interface CredencialSistemas {
  id_solicitud:number; id_inscripcion_externa?:number|null; id_registro_marketing?:number|null;
  estudiante:string; programa:string; fecha_solicitud:string; estado:string; fecha_envio?:string|null; fecha_rechazo?:string|null;
  motivo_rechazo?:string|null; solicitado_por?:string|null; atendido_por?:string|null; origen?:string;
  estado_documental?:string; estado_pago?:string; estado_vinculacion?:string;
}
export const getResumenSistemas=()=>api<ResumenSistemas>('/sistemas/resumen');
export const getCredencialesSistemas=()=>api<CredencialSistemas[]>('/sistemas/credenciales');
export const enviarCredencialSistemas=(id:number)=>api(`/sistemas/credenciales/${id}/enviar`,{method:'POST'});
export const rechazarCredencialSistemas=(id:number,motivo:string)=>api(`/sistemas/credenciales/${id}/rechazar`,{method:'POST',body:JSON.stringify({motivo})});
