import type { RoleCode } from '../../shared/types/database';

export type MenuItem = { label: string; path: string };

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
    { label: 'Inicio', path: '/admin/inicio' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Usuarios y accesos', path: '/admin/usuarios' },
    { label: 'Roles', path: '/admin/roles' },
    { label: 'Programas y requisitos', path: '/admin/programas-requisitos' },
    { label: 'Solicitudes de credenciales', path: '/admin/credenciales' },
    { label: 'Reglas automáticas', path: '/admin/reglas' },
    { label: 'Base de conocimiento', path: '/admin/base-conocimiento' },
    { label: 'Integraciones', path: '/admin/integraciones' },
    { label: 'Auditoría', path: '/admin/auditoria' },
    { label: 'Configuración', path: '/admin/configuracion' },
  ],
  MARKETING: [
    { label: 'Inicio', path: '/marketing/inicio' },
    { label: 'Mis Inscripciones', path: '/marketing/inscripciones' },
    { label: 'Registrar inscripción', path: '/marketing/registrar-inscripcion' },
    { label: 'Documentación', path: '/marketing/documentacion' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Resultados de Admisiones', path: '/marketing/resultados-admisiones' },
    { label: 'Mis Resultados', path: '/marketing/resultados' },
  ],
  ADMISIONES: [
    { label: 'Inicio', path: '/admisiones/inicio' },
    { label: 'Revisión de Inscripciones', path: '/admisiones/revision' },
    { label: 'Expediente 360°', path: '/admisiones/expediente' },
    { label: 'Documentos', path: '/admisiones/documentos' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Alertas', path: '/admisiones/alertas' },
  ],
  GERENCIA: [
    { label: 'Inicio Ejecutivo', path: '/gerencia/inicio' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Indicadores', path: '/gerencia/indicadores' },
    { label: 'Cuellos de Botella', path: '/gerencia/cuellos-botella' },
    { label: 'Alertas Estratégicas', path: '/gerencia/alertas' },
    { label: 'Riesgos', path: '/gerencia/riesgos' },
  ],
  COORDINACION: [
    { label: 'Inicio Académico', path: '/coordinacion/inicio' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Programas y Módulos', path: '/coordinacion/programas-modulos' },
    { label: 'Radar de Programas', path: '/coordinacion/radar' },
    { label: 'Control Académico', path: '/coordinacion/control' },
    { label: 'Incidencias', path: '/coordinacion/incidencias' },
    { label: 'Alertas', path: '/coordinacion/alertas' },
  ],
  CONTABILIDAD: [
    { label: 'Inicio Financiero', path: '/contabilidad/inicio' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Estado Financiero', path: '/contabilidad/estado' },
    { label: 'Alertas Financieras', path: '/contabilidad/alertas' },
    { label: 'Casos por Revisar', path: '/contabilidad/casos' },
    { label: 'Riesgo Financiero', path: '/contabilidad/riesgo' },
  ],
  SISTEMAS: [
    { label: 'Inicio Soporte', path: '/sistemas/inicio' },
    { label: 'Seguimientos', path: '/seguimientos' },
    { label: 'Accesos y credenciales', path: '/sistemas/credenciales' },
  ],
  ESTUDIANTE: [
    { label: 'Inicio', path: '/portal/inicio' },
    { label: 'Mi Inscripción', path: '/portal/inscripcion' },
    { label: 'Mis Documentos', path: '/portal/documentos' },
    { label: 'Mis Accesos', path: '/portal/accesos' },
    { label: 'Avisos', path: '/portal/avisos' },
  ],
};
