import { api } from '../../../shared/services/api';
import type { RequisitoPrograma, SolicitudCredencial } from '../../../shared/types/database';

export interface AdminResumen {
  usuarios_habilitados:number; roles_activos:number; programas_activos:number;
  credenciales_pendientes:number; alertas_activas:number; seguimientos_abiertos:number;
  auditoria_hoy:number; articulos_activos:number;
}
export interface AdminRoleAssignment { id_rol:number; codigo:string; nombre:string; rol_activo:boolean; asignacion_activa:boolean; es_principal:boolean; }
export interface AdminUsuario { id_usuario:number; nombre:string; correo:string; cargo?:string; sede?:string; activo_externo:boolean; acceso_siao:boolean; tiene_credencial:boolean; roles:AdminRoleAssignment[]; }
export interface AdminEstudiante { id_estudiante:number; nombre:string; ci?:string; correo?:string; telefono?:string; acceso_portal:boolean; tiene_credencial:boolean; }
export interface AdminRol { id_rol:number; codigo:string; nombre:string; descripcion?:string; activo:boolean; usuarios_activos:number; }
export interface AdminPermiso { id_permiso:number; codigo:string; modulo:string; nombre:string; descripcion?:string; asignado:boolean; }
export interface AdminPrograma { id_programa:number; nombre:string; tipo:string; modalidad:string; activo:boolean; sede?:string; requisitos:number; id_plantilla?:number|null; plantilla?:string|null; }
export interface CatalogoRequisito { id_requisito:number; nombre:string; descripcion?:string; activo:boolean; }
export interface ReglaAutomatica { codigo:string; nombre:string; descripcion?:string; activo:boolean; aviso_minutos:number; alta_minutos:number|null; critica_minutos:number|null; actualizado_en?:string; ultima_ejecucion_en?:string|null; }
export interface ArticuloConocimiento { id_articulo:number; titulo:string; categoria:string; contenido:string; palabras_clave?:string; roles_visibles:string[]; activo:boolean; actualizado_por?:string; creado_en:string; actualizado_en:string; }
export interface IntegracionEstado { codigo:string; nombre:string; estado:string; detalle:string; solo_lectura:boolean; metadatos?:Record<string,string|number|boolean|null>; }
export interface AuditoriaRow { id_auditoria:number; usuario?:string; id_usuario_externo?:number; rol?:string; accion:string; modulo?:string; entidad?:string; entidad_id?:string; detalle?:unknown; ip?:string; creada_en:string; }
export interface ConfigItem { clave:string; valor:string; descripcion?:string; editable:boolean; actualizado_en?:string; }

export const getResumenAdmin=()=>api<AdminResumen>('/admin/resumen');
export const getUsuariosAdmin=()=>api<AdminUsuario[]>('/admin/usuarios');
export const habilitarAccesoUsuario=(id:number,password:string)=>api<{message:string}>(`/admin/usuarios/${id}/habilitar`,{method:'POST',body:JSON.stringify({password})});
export const cambiarAccesoUsuario=(id:number,activo:boolean)=>api<{message:string}>(`/admin/usuarios/${id}/acceso`,{method:'PATCH',body:JSON.stringify({activo})});
export const cambiarRolUsuario=(id:number,codigo:string,activo:boolean)=>api<{message:string}>(`/admin/usuarios/${id}/roles/${codigo}`,{method:'PATCH',body:JSON.stringify({activo})});
export const establecerRolPrincipal=(id:number,codigo:string)=>api<{message:string}>(`/admin/usuarios/${id}/rol-principal/${codigo}`,{method:'PATCH'});

export const getEstudiantesAdmin=()=>api<AdminEstudiante[]>('/admin/estudiantes');
export const habilitarEstudiante=(id:number,password:string)=>api<{message:string}>(`/admin/estudiantes/${id}/habilitar`,{method:'POST',body:JSON.stringify({password})});
export const cambiarAccesoEstudiante=(id:number,activo:boolean)=>api<{message:string}>(`/admin/estudiantes/${id}/acceso`,{method:'PATCH',body:JSON.stringify({activo})});

export const getRolesAdmin=()=>api<AdminRol[]>('/admin/roles');
export const cambiarEstadoRol=(id:number,activo:boolean)=>api<{message:string}>(`/admin/roles/${id}`,{method:'PATCH',body:JSON.stringify({activo})});
export const getPermisosRol=(id:number)=>api<AdminPermiso[]>(`/admin/roles/${id}/permisos`);
export const guardarPermisosRol=(id:number,permisos:string[])=>api<{message:string}>(`/admin/roles/${id}/permisos`,{method:'PUT',body:JSON.stringify({permisos})});

export const getProgramasAdmin=()=>api<AdminPrograma[]>('/admin/programas');
export const getCatalogoRequisitos=()=>api<CatalogoRequisito[]>('/admin/catalogo-requisitos');
export const getRequisitosPrograma=(id:number)=>api<RequisitoPrograma[]>(`/admin/programas/${id}/requisitos`);
export const agregarRequisitoPrograma=(id:number,data:Record<string,unknown>)=>api<{message:string}>(`/admin/programas/${id}/requisitos`,{method:'POST',body:JSON.stringify(data)});
export const actualizarRequisitoPrograma=(id:number,data:Record<string,unknown>)=>api<{message:string}>(`/admin/requisitos-programa/${id}`,{method:'PATCH',body:JSON.stringify(data)});

export const getSolicitudes=()=>api<SolicitudCredencial[]>('/admin/credenciales');
export const marcarEnviada=(id:number)=>api(`/admin/credenciales/${id}/enviar`,{method:'POST'});
export const rechazarSolicitudCredencial=(id:number,motivo:string)=>api(`/admin/credenciales/${id}/rechazar`,{method:'POST',body:JSON.stringify({motivo})});
export const getReglas=()=>api<ReglaAutomatica[]>('/admin/reglas');
export const guardarReglas=(reglas:ReglaAutomatica[])=>api<{message:string}>('/admin/reglas',{method:'PUT',body:JSON.stringify({reglas})});
export const ejecutarReglas=()=>api<{message:string;resumen:Record<string,number>}>('/admin/reglas/ejecutar',{method:'POST'});
export const getArticulos=()=>api<ArticuloConocimiento[]>('/admin/base-conocimiento');
export const crearArticulo=(data:{titulo:string;categoria:string;contenido:string;palabras_clave?:string;roles_visibles?:string[];activo?:boolean})=>api<{message:string;id_articulo:number}>('/admin/base-conocimiento',{method:'POST',body:JSON.stringify(data)});
export const actualizarArticulo=(id:number,data:Partial<Pick<ArticuloConocimiento,'titulo'|'categoria'|'contenido'|'palabras_clave'|'roles_visibles'|'activo'>>)=>api<{message:string}>(`/admin/base-conocimiento/${id}`,{method:'PATCH',body:JSON.stringify(data)});
export const getIntegraciones=()=>api<IntegracionEstado[]>('/admin/integraciones');
export const probarIntegracion=(codigo:string)=>api<IntegracionEstado>(`/admin/integraciones/${codigo}/probar`,{method:'POST'});
export const getAuditoria=(limit=200)=>api<AuditoriaRow[]>(`/admin/auditoria?limit=${limit}`);
export const getConfiguracion=()=>api<ConfigItem[]>('/admin/configuracion');
export const guardarConfiguracion=(items:Array<{clave:string;valor:string}>)=>api<{message:string}>('/admin/configuracion',{method:'PUT',body:JSON.stringify({items})});

export interface PlantillaRequisitoResumen { id_plantilla:number; nombre:string; descripcion?:string; activo:boolean; requisitos:number; programas:number; creado_en?:string; actualizado_en?:string; }
export interface PlantillaRequisitoDetalle { id_detalle?:number; id_plantilla?:number; id_requisito:number; nombre?:string; descripcion?:string; obligatorio:boolean; critico:boolean; requiere_archivo:boolean; formatos_permitidos:string; instrucciones?:string; requiere_revision:boolean; orden:number; activo?:boolean; }
export interface PlantillaRequisitoData { plantilla:{id_plantilla:number;nombre:string;descripcion?:string;activo:boolean}; requisitos:PlantillaRequisitoDetalle[]; programas:number[]; }
export interface PlantillaPayload { nombre:string; descripcion?:string; activo?:boolean; sincronizar_programas?:boolean; requisitos:PlantillaRequisitoDetalle[]; }

export const crearCatalogoRequisito=(data:{nombre:string;descripcion?:string})=>api<{message:string;id_requisito:number}>('/admin/catalogo-requisitos',{method:'POST',body:JSON.stringify(data)});
export const actualizarCatalogoRequisito=(id:number,data:Partial<{nombre:string;descripcion:string;activo:boolean}>)=>api<{message:string}>(`/admin/catalogo-requisitos/${id}`,{method:'PATCH',body:JSON.stringify(data)});
export const getPlantillasRequisitos=()=>api<PlantillaRequisitoResumen[]>('/admin/plantillas-requisitos');
export const getPlantillaRequisitos=(id:number)=>api<PlantillaRequisitoData>(`/admin/plantillas-requisitos/${id}`);
export const crearPlantillaRequisitos=(data:PlantillaPayload)=>api<{message:string;id_plantilla:number}>('/admin/plantillas-requisitos',{method:'POST',body:JSON.stringify(data)});
export const actualizarPlantillaRequisitos=(id:number,data:PlantillaPayload)=>api<{message:string}>(`/admin/plantillas-requisitos/${id}`,{method:'PUT',body:JSON.stringify(data)});
export const duplicarPlantillaRequisitos=(id:number,nombre:string)=>api<{message:string;id_plantilla:number}>(`/admin/plantillas-requisitos/${id}/duplicar`,{method:'POST',body:JSON.stringify({nombre})});
export const asignarPlantillaRequisitos=(id:number,programas:number[])=>api<{message:string}>(`/admin/plantillas-requisitos/${id}/asignar`,{method:'POST',body:JSON.stringify({programas})});
export const desasignarPlantillaPrograma=(id:number,programa:number)=>api<{message:string}>(`/admin/plantillas-requisitos/${id}/programas/${programa}`,{method:'DELETE'});
