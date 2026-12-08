SELECT current_database() AS base_actual;
SELECT COUNT(*) AS usuarios FROM externo.usuarios;
SELECT COUNT(*) AS programas FROM externo.programas;
SELECT COUNT(*) AS inscripciones FROM externo.inscripciones;
SELECT COUNT(*) AS roles FROM siao.roles;
SELECT COUNT(*) AS credenciales_acceso FROM siao.credenciales_acceso;
SELECT COUNT(*) AS registros_marketing FROM siao.registros_marketing;
SELECT COUNT(*) AS casos_seguimiento FROM siao.seguimiento_casos;
SELECT COUNT(*) AS articulos_base_conocimiento FROM siao.base_conocimiento;
SELECT id_solicitud,id_inscripcion_externa,estado,fecha_solicitud,fecha_envio
FROM siao.solicitudes_credenciales ORDER BY id_solicitud;
