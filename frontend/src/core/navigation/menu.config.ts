import type { RoleCode } from '../../shared/types/database';

export type MenuItem = { label: string; path: string; permission?: string };

export const roleLabels: Record<RoleCode, string> = {
  ADMIN: 'Administrador Central',
  MARKETING: 'Marketing',
  ADMISIONES: 'Admisiones',
  GERENCIA: 'Gerencia',
  COORDINACION: 'Coordinación Académica',
  CONTABILIDAD: 'Contabilidad',
  SISTEMAS: 'Sistemas / Soporte',
  ESTUDIANTE: 'Portal Estudiante',
};

export const menus: Record<RoleCode, MenuItem[]> = {
  ADMIN: [
    { label: 'Inicio', path: '/admin/inicio', permission: 'admin.inicio.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Usuarios y accesos', path: '/admin/usuarios', permission: 'usuarios.ver' },
    { label: 'Roles y permisos', path: '/admin/roles', permission: 'roles.ver' },
    { label: 'Requisitos documentales', path: '/admin/programas-requisitos', permission: 'programas.ver' },
    { label: 'Solicitudes de credenciales', path: '/admin/credenciales', permission: 'credenciales.ver' },
    { label: 'Reglas automáticas', path: '/admin/reglas', permission: 'reglas.ver' },
    { label: 'Base de conocimiento', path: '/admin/base-conocimiento', permission: 'base_conocimiento.ver' },
    { label: 'Integraciones', path: '/admin/integraciones', permission: 'integraciones.ver' },
    { label: 'Auditoría', path: '/admin/auditoria', permission: 'auditoria.ver' },
    { label: 'Configuración', path: '/admin/configuracion', permission: 'configuracion.ver' },
  ],
  MARKETING: [
    { label: 'Inicio', path: '/marketing/inicio', permission: 'marketing.inicio.ver' },
    { label: 'Mis Inscripciones', path: '/marketing/inscripciones', permission: 'marketing.inscripciones.ver' },
    { label: 'Registrar inscripción', path: '/marketing/registrar-inscripcion', permission: 'marketing.inscripciones.registrar' },
    { label: 'Documentación', path: '/marketing/documentacion', permission: 'marketing.documentos.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Resultados de Admisiones', path: '/marketing/resultados-admisiones', permission: 'marketing.resultados.ver' },
    { label: 'Mis Resultados', path: '/marketing/resultados', permission: 'marketing.resultados.ver' },
  ],
  ADMISIONES: [
    { label: 'Inicio', path: '/admisiones/inicio', permission: 'admisiones.inicio.ver' },
    { label: 'Revisión de Inscripciones', path: '/admisiones/revision', permission: 'admisiones.revision.ver' },
    { label: 'Expediente 360°', path: '/admisiones/expediente', permission: 'admisiones.expediente.ver' },
    { label: 'Documentos', path: '/admisiones/documentos', permission: 'admisiones.documentos.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Alertas', path: '/admisiones/alertas', permission: 'admisiones.alertas.ver' },
  ],
  GERENCIA: [
    { label: 'Inicio Ejecutivo', path: '/gerencia/inicio', permission: 'gerencia.inicio.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Indicadores', path: '/gerencia/indicadores', permission: 'gerencia.indicadores.ver' },
    { label: 'Cuellos de Botella', path: '/gerencia/cuellos-botella', permission: 'gerencia.cuellos.ver' },
    { label: 'Alertas Estratégicas', path: '/gerencia/alertas', permission: 'gerencia.alertas.ver' },
    { label: 'Riesgos', path: '/gerencia/riesgos', permission: 'gerencia.riesgos.ver' },
  ],
  COORDINACION: [
    { label: 'Inicio Académico', path: '/coordinacion/inicio', permission: 'coordinacion.inicio.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Programas y Módulos', path: '/coordinacion/programas-modulos', permission: 'coordinacion.programas.ver' },
    { label: 'Radar de Programas', path: '/coordinacion/radar', permission: 'coordinacion.radar.ver' },
    { label: 'Control Académico', path: '/coordinacion/control', permission: 'coordinacion.control.ver' },
    { label: 'Incidencias', path: '/coordinacion/incidencias', permission: 'coordinacion.incidencias.ver' },
    { label: 'Alertas', path: '/coordinacion/alertas', permission: 'coordinacion.alertas.ver' },
  ],
  CONTABILIDAD: [
    { label: 'Inicio Financiero', path: '/contabilidad/inicio', permission: 'contabilidad.inicio.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Estado Financiero', path: '/contabilidad/estado', permission: 'contabilidad.estado.ver' },
    { label: 'Alertas Financieras', path: '/contabilidad/alertas', permission: 'contabilidad.alertas.ver' },
    { label: 'Casos por Revisar', path: '/contabilidad/casos', permission: 'contabilidad.casos.ver' },
    { label: 'Riesgo Financiero', path: '/contabilidad/riesgo', permission: 'contabilidad.riesgo.ver' },
  ],
  SISTEMAS: [
    { label: 'Inicio Soporte', path: '/sistemas/inicio', permission: 'sistemas.inicio.ver' },
    { label: 'Seguimientos', path: '/seguimientos', permission: 'seguimientos.ver' },
    { label: 'Accesos y credenciales', path: '/sistemas/credenciales', permission: 'sistemas.credenciales.ver' },
  ],
  ESTUDIANTE: [
    { label: 'Inicio', path: '/portal/inicio', permission: 'portal.inicio.ver' },
    { label: 'Mi Inscripción', path: '/portal/inscripcion', permission: 'portal.inscripcion.ver' },
    { label: 'Mis Documentos', path: '/portal/documentos', permission: 'portal.documentos.ver' },
    { label: 'Mis Accesos', path: '/portal/accesos', permission: 'portal.accesos.ver' },
    { label: 'Avisos', path: '/portal/avisos', permission: 'portal.avisos.ver' },
  ],
};
