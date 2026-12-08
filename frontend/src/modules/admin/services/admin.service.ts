import { api } from '../../../shared/services/api';
import type { RequisitoPrograma, SolicitudCredencial } from '../../../shared/types/database';

export interface AdminResumen {
  usuarios_habilitados:number; roles_activos:number; programas_activos:number;
  credenciales_pendientes:number; alertas_activas:number; seguimientos_abiertos:number;
  auditoria_hoy:number; articulos_activos:number;
}
export interface AdminRoleAssignment { id_rol:number; codigo:string; nombre:string; rol_activo:boolean; asignacion_activa:boolean; es_principal:boolean; }
export interface AdminUsuario { id_usuario:number; nombre:string; correo:string; cargo?:string; sede?:string; activo_externo:boolean; acceso_siao:boolean; roles:AdminRoleAssignment[]; }
export interface AdminRol { id_rol:number; codigo:string; nombre:string; descripcion?:string; activo:boolean; usuarios_activos:number; }
export interface AdminPrograma { id_programa:number; nombre:string; tipo:string; modalidad:string; activo:boolean; sede?:string; requisitos:number; }
export interface CatalogoRequisito { id_requisito:number; nombre:string; descripcion?:string; activo:boolean; }
export interface ReglasSeguimiento { id_config:number; alerta_media_minutos:number; alerta_alta_minutos:number; alerta_critica_minutos:number; actualizado_en?:string; }
export interface ArticuloConocimiento { id_articulo:number; titulo:string; categoria:string; contenido:string; activo:boolean; actualizado_por?:string; creado_en:string; actualizado_en:string; }
export interface IntegracionEstado { codigo:string; nombre:string; estado:string; detalle:string; solo_lectura:boolean; }
export interface AuditoriaRow { id_auditoria:number; usuario?:string; id_usuario_externo?:number; rol?:string; accion:string; modulo?:string; entidad?:string; entidad_id?:string; detalle?:unknown; ip?:string; creada_en:string; }
export interface ConfigItem { clave:string; valor:string; descripcion?:string; editable:boolean; actualizado_en?:string; }

export const getResumenAdmin=()=>api<AdminResumen>('/admin/resumen');
export const getUsuariosAdmin=()=>api<AdminUsuario[]>('/admin/usuarios');
export const cambiarAccesoUsuario=(id:number,activo:boolean)=>api<{message:string}>(`/admin/usuarios/${id}/acceso`,{method:'PATCH',body:JSON.stringify({activo})});
export const cambiarRolUsuario=(id:number,codigo:string,activo:boolean)=>api<{message:string}>(`/admin/usuarios/${id}/roles/${codigo}`,{method:'PATCH',body:JSON.stringify({activo})});

export const getRolesAdmin=()=>api<AdminRol[]>('/admin/roles');
export const cambiarEstadoRol=(id:number,activo:boolean)=>api<{message:string}>(`/admin/roles/${id}`,{method:'PATCH',body:JSON.stringify({activo})});

export const getProgramasAdmin=()=>api<AdminPrograma[]>('/admin/programas');
export const getCatalogoRequisitos=()=>api<CatalogoRequisito[]>('/admin/catalogo-requisitos');
export const getRequisitosPrograma=(id:number)=>api<RequisitoPrograma[]>(`/admin/programas/${id}/requisitos`);
export const agregarRequisitoPrograma=(id:number,data:Record<string,unknown>)=>api<{message:string}>(`/admin/programas/${id}/requisitos`,{method:'POST',body:JSON.stringify(data)});
export const actualizarRequisitoPrograma=(id:number,data:Record<string,unknown>)=>api<{message:string}>(`/admin/requisitos-programa/${id}`,{method:'PATCH',body:JSON.stringify(data)});

export const getSolicitudes=()=>api<SolicitudCredencial[]>('/admin/credenciales');
export const marcarEnviada=(id:number)=>api(`/admin/credenciales/${id}/enviar`,{method:'POST'});

export const getReglas=()=>api<ReglasSeguimiento>('/admin/reglas');
export const guardarReglas=(data:ReglasSeguimiento)=>api<{message:string}>('/admin/reglas',{method:'PUT',body:JSON.stringify(data)});

export const getArticulos=()=>api<ArticuloConocimiento[]>('/admin/base-conocimiento');
export const crearArticulo=(data:{titulo:string;categoria:string;contenido:string})=>api<{message:string;id_articulo:number}>('/admin/base-conocimiento',{method:'POST',body:JSON.stringify(data)});
export const actualizarArticulo=(id:number,data:Partial<Pick<ArticuloConocimiento,'titulo'|'categoria'|'contenido'|'activo'>>)=>api<{message:string}>(`/admin/base-conocimiento/${id}`,{method:'PATCH',body:JSON.stringify(data)});

export const getIntegraciones=()=>api<IntegracionEstado[]>('/admin/integraciones');
export const probarIntegracion=(codigo:string)=>api<IntegracionEstado>(`/admin/integraciones/${codigo}/probar`,{method:'POST'});

export const getAuditoria=(limit=200)=>api<AuditoriaRow[]>(`/admin/auditoria?limit=${limit}`);
export const getConfiguracion=()=>api<ConfigItem[]>('/admin/configuracion');
export const guardarConfiguracion=(items:Array<{clave:string;valor:string}>)=>api<{message:string}>('/admin/configuracion',{method:'PUT',body:JSON.stringify({items})});
