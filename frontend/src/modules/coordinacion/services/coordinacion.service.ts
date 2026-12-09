import {api} from '../../../shared/services/api';

export type AlertaAcademica={tipo:string;severidad:string;titulo:string;detalle:string;programa:number;modulo?:number|null};
export type InicioAcademico={metricas:{programas_vigentes:number;modulos_en_curso:number;modulos_proximos:number;usuarios_docentes_pendientes:number;incidencias_abiertas:number;alertas_criticas:number};atencion_hoy:AlertaAcademica[]};
export type ModuloAcademico={id_modulo:number;modulo:string;fecha_inicio?:string;fecha_fin?:string;estado_modulo:string;id_docente?:number|null;docente?:string|null;docente_correo?:string|null;id_solicitud?:number|null;estado_usuario_docente:string;plataforma?:string|null;usuario_acceso?:string|null;solicitado_en?:string|null;usuario_creado_en?:string|null;entregado_en?:string|null;mensaje_coordinacion?:string|null;mensaje_sistemas?:string|null};
export type ProgramaAcademico={id_programa:number;programa:string;tipo:string;modalidad:string;activo:boolean;estado_programa:string;modulos:ModuloAcademico[]};
export type ControlAcademico={id_control?:number|null;id_modulo:number;modulo:string;fecha_inicio?:string;fecha_fin?:string;id_programa:number;programa:string;estado_ejecucion?:string|null;clases_planificadas?:number|null;clases_realizadas?:number|null;notas_estado?:string|null;grabaciones_estado?:string|null;formularios_estado?:string|null;observacion?:string|null;actualizado_en?:string|null};
export type IncidenciaAcademica={id_incidencia:number;id_programa_externo:number;id_modulo_externo?:number|null;tipo:string;descripcion:string;severidad:string;estado:string;area_destino?:string;programa:string;modulo?:string|null;responsable?:string|null;creada_en:string;solucion?:string|null};
export type RadarPrograma={id_sugerencia:number;nombre_sugerido:string;area?:string;tipo_programa?:string;tendencia:string;demanda_estimada?:number;competencia_estimada?:number;afinidad_institucional?:number;oportunidad?:number;justificacion?:string;fuentes_resumen?:string;estado:string;id_conversacion?:number|null};
export type RadarFuente={url:string;title:string};
export type RadarMensaje={id_mensaje:number;id_conversacion:number;rol:'USUARIO'|'ASISTENTE';contenido:string;fuentes:RadarFuente[];creado_en:string};
export type RadarConversacion={id_conversacion:number;titulo:string;estado:string;creado_en:string;actualizado_en:string};

export const getInicio=()=>api<InicioAcademico>('/coordinacion/inicio');
export const getProgramasModulos=()=>api<ProgramaAcademico[]>('/coordinacion/programas-modulos');
export const solicitarUsuarioDocente=(body:Record<string,unknown>)=>api<{message:string}>('/coordinacion/usuarios-docentes/solicitar',{method:'POST',body:JSON.stringify(body)});
export const marcarUsuarioEntregado=(id:number)=>api<{message:string}>(`/coordinacion/usuarios-docentes/${id}/entregado`,{method:'POST'});
export const getControl=()=>api<ControlAcademico[]>('/coordinacion/control');
export const saveControl=(id:number,body:Record<string,unknown>)=>api<{message:string}>(`/coordinacion/control/${id}`,{method:'PUT',body:JSON.stringify(body)});
export const getIncidencias=()=>api<IncidenciaAcademica[]>('/coordinacion/incidencias');
export const createIncidencia=(body:Record<string,unknown>)=>api<{message:string}>('/coordinacion/incidencias',{method:'POST',body:JSON.stringify(body)});
export const updateIncidencia=(id:number,body:Record<string,unknown>)=>api<{message:string}>(`/coordinacion/incidencias/${id}`,{method:'PUT',body:JSON.stringify(body)});
export const getAlertas=()=>api<AlertaAcademica[]>('/coordinacion/alertas');
export const getRadar=()=>api<RadarPrograma[]>('/coordinacion/radar');
export const saveRadar=(body:Record<string,unknown>)=>api<{message:string;propuesta:RadarPrograma}>('/coordinacion/radar',{method:'POST',body:JSON.stringify(body)});
export const updateRadarEstado=(id:number,estado:string)=>api<RadarPrograma>(`/coordinacion/radar/${id}/estado`,{method:'PUT',body:JSON.stringify({estado})});
export const getRadarConversaciones=()=>api<RadarConversacion[]>('/coordinacion/radar-ia/conversaciones');
export const getRadarMensajes=(id:number)=>api<RadarMensaje[]>(`/coordinacion/radar-ia/conversaciones/${id}`);
export const chatRadar=(message:string,id_conversacion?:number|null)=>api<{id_conversacion:number;answer:string;sources:RadarFuente[];mode:string}>('/coordinacion/radar-ia/chat',{method:'POST',body:JSON.stringify({message,id_conversacion})});
