-- ============================================================================
-- SIAO - RESTAURACION COMPLETA RECONSTRUIDA
-- Fecha de reconstruccion: 2026-11-28
-- Base objetivo: SIAO_DEMO (PostgreSQL)
--
-- IMPORTANTE:
-- 1) Ejecutar conectado a la base SIAO_DEMO.
-- 2) ESTE SCRIPT ELIMINA Y RECREA los esquemas "siao" y "externo".
-- 3) Reconstruye la base demo y aplica los parches conocidos hasta la ultima
--    version generada: autenticacion, Marketing, Seguimientos/Sistemas y Admin.
-- ============================================================================

BEGIN;

-- ==================== 00 BASE DEMO ====================
DROP SCHEMA IF EXISTS siao CASCADE;
DROP SCHEMA IF EXISTS externo CASCADE;
CREATE SCHEMA externo;
CREATE SCHEMA siao;

CREATE TABLE externo.sedes (
  id_sede BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  ciudad VARCHAR(120),
  activa BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE externo.usuarios (
  id_usuario BIGSERIAL PRIMARY KEY,
  nombre_completo VARCHAR(160) NOT NULL,
  correo VARCHAR(160) UNIQUE NOT NULL,
  cargo VARCHAR(120),
  id_sede BIGINT REFERENCES externo.sedes(id_sede),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE externo.programas (
  id_programa BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  tipo VARCHAR(50) NOT NULL,
  modalidad VARCHAR(50) NOT NULL DEFAULT 'Virtual',
  id_sede BIGINT REFERENCES externo.sedes(id_sede),
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE externo.estudiantes (
  id_estudiante BIGSERIAL PRIMARY KEY,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  ci VARCHAR(40),
  correo VARCHAR(160),
  telefono VARCHAR(40)
);

CREATE TABLE externo.inscripciones (
  id_inscripcion BIGSERIAL PRIMARY KEY,
  id_estudiante BIGINT NOT NULL REFERENCES externo.estudiantes(id_estudiante),
  id_programa BIGINT NOT NULL REFERENCES externo.programas(id_programa),
  id_sede BIGINT NOT NULL REFERENCES externo.sedes(id_sede),
  fecha_inscripcion DATE NOT NULL,
  estado VARCHAR(40) NOT NULL
);

CREATE TABLE externo.pagos_resumen (
  id_pago_resumen BIGSERIAL PRIMARY KEY,
  id_inscripcion BIGINT UNIQUE NOT NULL REFERENCES externo.inscripciones(id_inscripcion),
  total_programa NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_pagado NUMERIC(12,2) NOT NULL DEFAULT 0,
  saldo NUMERIC(12,2) NOT NULL DEFAULT 0,
  estado VARCHAR(40) NOT NULL,
  proximo_vencimiento DATE
);

CREATE TABLE externo.modulos (
  id_modulo BIGSERIAL PRIMARY KEY,
  id_programa BIGINT NOT NULL REFERENCES externo.programas(id_programa),
  nombre VARCHAR(180) NOT NULL,
  fecha_inicio DATE,
  fecha_fin DATE,
  estado VARCHAR(40) NOT NULL DEFAULT 'PROGRAMADO'
);

CREATE TABLE siao.roles (
  id_rol BIGSERIAL PRIMARY KEY,
  codigo VARCHAR(60) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE siao.accesos_siao (
  id_acceso BIGSERIAL PRIMARY KEY,
  id_usuario_externo BIGINT NOT NULL,
  id_rol BIGINT NOT NULL REFERENCES siao.roles(id_rol),
  es_principal BOOLEAN NOT NULL DEFAULT FALSE,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(id_usuario_externo,id_rol)
);

CREATE TABLE siao.catalogo_requisitos (
  id_requisito BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(180) NOT NULL,
  descripcion TEXT,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE siao.requisitos_programa (
  id_requisito_programa BIGSERIAL PRIMARY KEY,
  id_programa_externo BIGINT NOT NULL,
  id_requisito BIGINT NOT NULL REFERENCES siao.catalogo_requisitos(id_requisito),
  obligatorio BOOLEAN NOT NULL DEFAULT TRUE,
  requiere_archivo BOOLEAN NOT NULL DEFAULT TRUE,
  formatos_permitidos VARCHAR(120) DEFAULT 'PDF,JPG,PNG',
  instrucciones TEXT,
  requiere_revision BOOLEAN NOT NULL DEFAULT TRUE,
  orden INTEGER NOT NULL DEFAULT 1,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE(id_programa_externo,id_requisito)
);

CREATE TABLE siao.gestion_inscripciones (
  id_gestion BIGSERIAL PRIMARY KEY,
  id_inscripcion_externa BIGINT UNIQUE NOT NULL,
  id_usuario_marketing_externo BIGINT,
  prioridad VARCHAR(30) NOT NULL DEFAULT 'NORMAL',
  estado_operativo VARCHAR(40) NOT NULL DEFAULT 'NUEVA',
  fecha_ultima_actualizacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE siao.documentos (
  id_documento BIGSERIAL PRIMARY KEY,
  id_inscripcion_externa BIGINT NOT NULL,
  id_requisito_programa BIGINT NOT NULL REFERENCES siao.requisitos_programa(id_requisito_programa),
  estado VARCHAR(40) NOT NULL DEFAULT 'FALTANTE',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(id_inscripcion_externa,id_requisito_programa)
);

CREATE TABLE siao.versiones_documento (
  id_version BIGSERIAL PRIMARY KEY,
  id_documento BIGINT NOT NULL REFERENCES siao.documentos(id_documento) ON DELETE CASCADE,
  numero_version INTEGER NOT NULL,
  nombre_archivo VARCHAR(255) NOT NULL,
  ruta_archivo TEXT,
  mime_type VARCHAR(100),
  cargado_por_usuario_externo BIGINT,
  cargado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(id_documento,numero_version)
);

CREATE TABLE siao.revisiones_documento (
  id_revision BIGSERIAL PRIMARY KEY,
  id_version BIGINT NOT NULL REFERENCES siao.versiones_documento(id_version) ON DELETE CASCADE,
  resultado VARCHAR(30) NOT NULL,
  observacion TEXT,
  revisado_por_usuario_externo BIGINT NOT NULL,
  revisado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE siao.solicitudes_credenciales (
  id_solicitud BIGSERIAL PRIMARY KEY,
  id_inscripcion_externa BIGINT UNIQUE NOT NULL,
  solicitado_por_usuario_externo BIGINT NOT NULL,
  fecha_solicitud TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  atendido_por_usuario_externo BIGINT,
  fecha_envio TIMESTAMPTZ,
  observacion TEXT
);

CREATE TABLE siao.alertas (
  id_alerta BIGSERIAL PRIMARY KEY,
  tipo VARCHAR(80) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  detalle TEXT,
  severidad VARCHAR(20) NOT NULL DEFAULT 'MEDIA',
  id_inscripcion_externa BIGINT,
  id_programa_externo BIGINT,
  estado VARCHAR(20) NOT NULL DEFAULT 'ACTIVA',
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resuelta_en TIMESTAMPTZ
);

CREATE TABLE siao.incidencias_academicas (
  id_incidencia BIGSERIAL PRIMARY KEY,
  id_programa_externo BIGINT NOT NULL,
  id_modulo_externo BIGINT,
  tipo VARCHAR(100) NOT NULL,
  descripcion TEXT NOT NULL,
  severidad VARCHAR(20) NOT NULL DEFAULT 'MEDIA',
  estado VARCHAR(30) NOT NULL DEFAULT 'ABIERTA',
  responsable_usuario_externo BIGINT,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resuelta_en TIMESTAMPTZ
);

CREATE TABLE siao.radar_programas (
  id_sugerencia BIGSERIAL PRIMARY KEY,
  nombre_sugerido VARCHAR(220) NOT NULL,
  area VARCHAR(120),
  tipo_programa VARCHAR(60),
  tendencia VARCHAR(30) NOT NULL DEFAULT 'ESTABLE',
  demanda_estimada SMALLINT,
  competencia_estimada SMALLINT,
  afinidad_institucional SMALLINT,
  oportunidad SMALLINT,
  justificacion TEXT,
  fuentes_resumen TEXT,
  estado VARCHAR(30) NOT NULL DEFAULT 'SUGERIDO',
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE siao.casos_financieros (
  id_caso BIGSERIAL PRIMARY KEY,
  id_inscripcion_externa BIGINT NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  descripcion TEXT,
  prioridad VARCHAR(20) NOT NULL DEFAULT 'MEDIA',
  estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  responsable_usuario_externo BIGINT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resuelto_en TIMESTAMPTZ
);

CREATE TABLE siao.notificaciones (
  id_notificacion BIGSERIAL PRIMARY KEY,
  destinatario_tipo VARCHAR(20) NOT NULL,
  destinatario_id_externo BIGINT NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  mensaje TEXT NOT NULL,
  leida BOOLEAN NOT NULL DEFAULT FALSE,
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE siao.auditoria (
  id_auditoria BIGSERIAL PRIMARY KEY,
  id_usuario_externo BIGINT,
  rol VARCHAR(80),
  accion VARCHAR(120) NOT NULL,
  modulo VARCHAR(120),
  entidad VARCHAR(120),
  entidad_id VARCHAR(120),
  detalle JSONB,
  ip VARCHAR(64),
  creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO externo.sedes(nombre,ciudad) VALUES ('Sede La Paz','La Paz');
INSERT INTO externo.usuarios(nombre_completo,correo,cargo,id_sede) VALUES
('Administrador SIAO','admin@siao.demo','Administrador',1),
('María Fernández','marketing@siao.demo','Marketing',1),
('Carlos Quispe','admisiones@siao.demo','Admisiones',1),
('Ana Rojas','gerencia@siao.demo','Gerencia',1),
('Luis Mamani','coordinacion@siao.demo','Coordinación Académica',1),
('Patricia Flores','contabilidad@siao.demo','Contabilidad',1);

INSERT INTO externo.programas(nombre,tipo,modalidad,id_sede) VALUES
('Maestría en Administración de Empresas','Maestría','Virtual',1),
('Diplomado en Inteligencia Artificial Aplicada','Diplomado','Virtual',1),
('Maestría en Derecho Empresarial','Maestría','Virtual',1),
('Diplomado en Gestión Tributaria','Diplomado','Virtual',1),
('Curso de Ciberseguridad y Auditoría Digital','Curso','Virtual',1);

INSERT INTO externo.estudiantes(nombres,apellidos,ci,correo,telefono) VALUES
('Juan','Pérez','1001001','juan.perez@example.com','70100001'),
('María','Flores','1001002','maria.flores@example.com','70100002'),
('Carlos','Vargas','1001003','carlos.vargas@example.com','70100003'),
('Ana','López','1001004','ana.lopez@example.com','70100004'),
('Pedro','Rojas','1001005','pedro.rojas@example.com','70100005'),
('Sofía','Quispe','1001006','sofia.quispe@example.com','70100006'),
('José','Mamani','1001007','jose.mamani@example.com','70100007'),
('Carla','Condori','1001008','carla.condori@example.com','70100008'),
('Diego','Flores','1001009','diego.flores@example.com','70100009'),
('Lucía','Rojas','1001010','lucia.rojas@example.com','70100010'),
('Miguel','Choque','1001011','miguel.choque@example.com','70100011'),
('Paola','Vega','1001012','paola.vega@example.com','70100012');

INSERT INTO externo.inscripciones(id_estudiante,id_programa,id_sede,fecha_inscripcion,estado) VALUES
(1,1,1,'2026-11-01','INSCRITO'),(2,2,1,'2026-11-02','INSCRITO'),(3,3,1,'2026-11-03','INSCRITO'),
(4,4,1,'2026-11-04','INSCRITO'),(5,1,1,'2026-11-05','INSCRITO'),(6,2,1,'2026-11-05','INSCRITO'),
(7,3,1,'2026-11-06','INSCRITO'),(8,4,1,'2026-11-06','INSCRITO'),(9,5,1,'2026-11-07','INSCRITO'),
(10,1,1,'2026-11-07','INSCRITO'),(11,2,1,'2026-11-08','INSCRITO'),(12,5,1,'2026-11-08','INSCRITO');

INSERT INTO externo.pagos_resumen(id_inscripcion,total_programa,total_pagado,saldo,estado,proximo_vencimiento) VALUES
(1,10000,10000,0,'COMPLETO',NULL),(2,5000,5000,0,'COMPLETO',NULL),(3,12000,6000,6000,'PARCIAL','2026-11-15'),
(4,4500,4500,0,'COMPLETO',NULL),(5,10000,10000,0,'COMPLETO',NULL),(6,5000,5000,0,'COMPLETO',NULL),
(7,12000,3000,9000,'VENCIDO','2026-11-01'),(8,4500,2000,2500,'PARCIAL','2026-11-20'),(9,1800,1800,0,'COMPLETO',NULL),
(10,10000,10000,0,'COMPLETO',NULL),(11,5000,2500,2500,'PARCIAL','2026-11-18'),(12,1800,1800,0,'COMPLETO',NULL);

INSERT INTO externo.modulos(id_programa,nombre,fecha_inicio,fecha_fin,estado) VALUES
(1,'Gestión Estratégica','2026-11-12','2026-12-05','PROGRAMADO'),
(2,'Fundamentos de IA Generativa','2026-11-11','2026-11-25','PROGRAMADO'),
(3,'Derecho Societario','2026-11-18','2026-12-10','PROGRAMADO'),
(4,'Fiscalidad Empresarial','2026-11-14','2026-11-30','PROGRAMADO'),
(5,'Seguridad Ofensiva','2026-11-16','2026-11-28','PROGRAMADO');

INSERT INTO siao.roles(codigo,nombre,descripcion) VALUES
('ADMIN','Administrador','Administración general'),('MARKETING','Marketing','Gestión posterior a la inscripción'),
('ADMISIONES','Admisiones','Revisión de expedientes'),('GERENCIA','Gerencia','Análisis ejecutivo'),
('COORDINACION','Coordinación Académica','Control académico y radar'),('CONTABILIDAD','Contabilidad','Casos financieros'),
('ESTUDIANTE','Portal Estudiante','Consulta del proceso');

INSERT INTO siao.accesos_siao(id_usuario_externo,id_rol,es_principal) VALUES
(1,1,TRUE),(2,2,TRUE),(3,3,TRUE),(4,4,TRUE),(5,5,TRUE),(6,6,TRUE);

INSERT INTO siao.catalogo_requisitos(nombre,descripcion) VALUES
('Cédula de identidad','Copia legible'),('Título profesional','Copia digital del título'),('Curriculum Vitae','CV actualizado'),
('Fotografía','Fotografía tipo documento'),('Diploma académico','Diploma académico'),('Formulario de inscripción','Formulario firmado'),
('Certificado de nacimiento','Certificado vigente'),('Carta de motivación','Cuando corresponda');

INSERT INTO siao.requisitos_programa(id_programa_externo,id_requisito,obligatorio,requiere_archivo,formatos_permitidos,instrucciones,orden)
SELECT p.id_programa,r.id_requisito,TRUE,TRUE,'PDF,JPG,PNG','Cargar un archivo legible y completo.',r.id_requisito
FROM externo.programas p JOIN siao.catalogo_requisitos r ON r.id_requisito IN (1,2,3,6);

INSERT INTO siao.requisitos_programa(id_programa_externo,id_requisito,obligatorio,requiere_archivo,formatos_permitidos,instrucciones,orden)
SELECT p.id_programa,4,FALSE,TRUE,'JPG,PNG','Fotografía reciente.',5 FROM externo.programas p;

INSERT INTO siao.gestion_inscripciones(id_inscripcion_externa,id_usuario_marketing_externo,prioridad,estado_operativo) VALUES
(1,2,'NORMAL','COMPLETA'),(2,2,'ALTA','OBSERVADA'),(3,2,'ALTA','DOCUMENTACION'),(4,2,'NORMAL','EN_REVISION'),
(5,2,'NORMAL','COMPLETA'),(6,2,'NORMAL','COMPLETA'),(7,2,'CRITICA','DOCUMENTACION'),(8,2,'NORMAL','DOCUMENTACION'),
(9,2,'ALTA','OBSERVADA'),(10,2,'NORMAL','EN_REVISION'),(11,2,'NORMAL','DOCUMENTACION'),(12,2,'NORMAL','COMPLETA');

INSERT INTO siao.documentos(id_inscripcion_externa,id_requisito_programa,estado)
SELECT 1,rp.id_requisito_programa,'VALIDADO' FROM siao.requisitos_programa rp WHERE rp.id_programa_externo=1 AND rp.obligatorio=TRUE;
INSERT INTO siao.documentos(id_inscripcion_externa,id_requisito_programa,estado)
SELECT 2,rp.id_requisito_programa,CASE WHEN rp.id_requisito=2 THEN 'OBSERVADO' ELSE 'VALIDADO' END FROM siao.requisitos_programa rp WHERE rp.id_programa_externo=2 AND rp.obligatorio=TRUE;
INSERT INTO siao.documentos(id_inscripcion_externa,id_requisito_programa,estado)
SELECT 4,rp.id_requisito_programa,'PENDIENTE_REVISION' FROM siao.requisitos_programa rp WHERE rp.id_programa_externo=4 AND rp.obligatorio=TRUE;

INSERT INTO siao.versiones_documento(id_documento,numero_version,nombre_archivo,ruta_archivo,mime_type,cargado_por_usuario_externo)
SELECT d.id_documento,1,'documento_'||d.id_documento||'_v1.pdf','/demo/documentos/documento_'||d.id_documento||'_v1.pdf','application/pdf',2 FROM siao.documentos d;

INSERT INTO siao.revisiones_documento(id_version,resultado,observacion,revisado_por_usuario_externo)
SELECT v.id_version,CASE WHEN d.estado='OBSERVADO' THEN 'OBSERVADO' ELSE 'VALIDADO' END,
CASE WHEN d.estado='OBSERVADO' THEN 'El archivo no es legible. Cargar una nueva versión.' ELSE NULL END,3
FROM siao.versiones_documento v JOIN siao.documentos d ON d.id_documento=v.id_documento WHERE d.estado IN ('VALIDADO','OBSERVADO');

INSERT INTO siao.solicitudes_credenciales(id_inscripcion_externa,solicitado_por_usuario_externo,estado,atendido_por_usuario_externo,fecha_envio,observacion) VALUES
(5,2,'PENDIENTE',NULL,NULL,'Solicitud generada por Marketing'),
(6,2,'ENVIADO',1,NOW()-INTERVAL '1 day','Accesos enviados al estudiante');

INSERT INTO siao.alertas(tipo,titulo,detalle,severidad,id_inscripcion_externa,id_programa_externo) VALUES
('DOCUMENTO_OBSERVADO','Documento observado','Existe un documento pendiente de corrección.','ALTA',2,2),
('EXPEDIENTE_INCOMPLETO','Expediente incompleto','Faltan requisitos obligatorios.','ALTA',3,3),
('PAGO_VENCIDO','Pago vencido','El estudiante presenta saldo vencido.','CRITICA',7,3),
('REVISION_PENDIENTE','Revisión pendiente','Documentación lista para revisión.','MEDIA',4,4),
('CREDENCIAL_PENDIENTE','Solicitud de accesos pendiente','La solicitud aún no fue atendida.','MEDIA',5,1);

INSERT INTO siao.incidencias_academicas(id_programa_externo,id_modulo_externo,tipo,descripcion,severidad,estado,responsable_usuario_externo) VALUES
(2,2,'HABILITACION','Módulo próximo a iniciar; verificar accesos del docente.','ALTA','ABIERTA',5),
(1,1,'RESPALDO','Pendiente confirmar material de inicio de módulo.','MEDIA','EN_GESTION',5),
(4,4,'HORARIO','Verificar publicación del horario actualizado.','MEDIA','ABIERTA',5);

INSERT INTO siao.radar_programas(nombre_sugerido,area,tipo_programa,tendencia,demanda_estimada,competencia_estimada,afinidad_institucional,oportunidad,justificacion,fuentes_resumen,estado) VALUES
('Diplomado en IA Aplicada a Recursos Humanos','IA','Diplomado','CRECIENDO',88,55,92,86,'Adopción creciente y afinidad con la oferta institucional.','Datos simulados para demo.','INVESTIGAR'),
('Diplomado en Ciberseguridad para Empresas','Tecnología','Diplomado','CRECIENDO',84,62,86,82,'Demanda creciente por gestión de riesgos.','Datos simulados para demo.','SUGERIDO'),
('Especialidad en Analítica de Datos para Negocios','Datos y Gestión','Especialidad','CRECIENDO',80,58,90,83,'Afinidad con administración y transformación digital.','Datos simulados para demo.','PRESENTAR_GERENCIA');

INSERT INTO siao.casos_financieros(id_inscripcion_externa,tipo,descripcion,prioridad,estado,responsable_usuario_externo) VALUES
(7,'CUOTAS_VENCIDAS','Presenta saldo vencido y requiere revisión.','CRITICA','PENDIENTE',6),
(3,'SALDO_PENDIENTE','Inscripción activa con saldo pendiente.','ALTA','REVISADO',6),
(11,'PROXIMO_VENCIMIENTO','Próximo vencimiento dentro de la semana.','MEDIA','PENDIENTE',6);

INSERT INTO siao.notificaciones(destinatario_tipo,destinatario_id_externo,titulo,mensaje) VALUES
('USUARIO',2,'Documento observado','María Flores tiene un documento observado.'),
('USUARIO',1,'Solicitud de credenciales','Existe una nueva solicitud de envío de accesos.'),
('ESTUDIANTE',2,'Documento observado','Tu título profesional debe cargarse nuevamente.'),
('ESTUDIANTE',6,'Accesos enviados','Tus accesos fueron enviados correctamente.');

CREATE VIEW siao.v_inscripciones_resumen AS
SELECT i.id_inscripcion,e.nombres||' '||e.apellidos AS estudiante,p.nombre AS programa,i.fecha_inscripcion,i.estado AS estado_inscripcion,
COALESCE(pr.estado,'PENDIENTE') AS estado_pago,COALESCE(g.estado_operativo,'NUEVA') AS estado_operativo,
COALESCE(g.prioridad,'NORMAL') AS prioridad,COALESCE(sc.estado,'NO_SOLICITADO') AS estado_credenciales
FROM externo.inscripciones i
JOIN externo.estudiantes e ON e.id_estudiante=i.id_estudiante
JOIN externo.programas p ON p.id_programa=i.id_programa
LEFT JOIN externo.pagos_resumen pr ON pr.id_inscripcion=i.id_inscripcion
LEFT JOIN siao.gestion_inscripciones g ON g.id_inscripcion_externa=i.id_inscripcion
LEFT JOIN siao.solicitudes_credenciales sc ON sc.id_inscripcion_externa=i.id_inscripcion;

CREATE VIEW siao.v_estado_documental AS
SELECT i.id_inscripcion,
COUNT(rp.id_requisito_programa) FILTER (WHERE rp.obligatorio) AS requisitos_obligatorios,
COUNT(d.id_documento) FILTER (WHERE d.estado='VALIDADO') AS validados,
COUNT(d.id_documento) FILTER (WHERE d.estado='OBSERVADO') AS observados,
COUNT(d.id_documento) FILTER (WHERE d.estado='PENDIENTE_REVISION') AS pendientes_revision,
COUNT(rp.id_requisito_programa) FILTER (WHERE rp.obligatorio AND (d.id_documento IS NULL OR d.estado='FALTANTE')) AS faltantes
FROM externo.inscripciones i
JOIN siao.requisitos_programa rp ON rp.id_programa_externo=i.id_programa AND rp.activo
LEFT JOIN siao.documentos d ON d.id_inscripcion_externa=i.id_inscripcion AND d.id_requisito_programa=rp.id_requisito_programa
GROUP BY i.id_inscripcion;

-- ==================== 01 AUTENTICACION CORREGIDA ====================
-- ============================================================
-- SIAO - PATCH AUTENTICACION CORREGIDO
-- Ejecutar sobre la base SIAO_DEMO
-- Contraseña demo para todos los accesos: Demo123!
-- ============================================================

CREATE TABLE IF NOT EXISTS siao.credenciales_acceso (
    id_credencial BIGSERIAL PRIMARY KEY,
    tipo_usuario VARCHAR(20) NOT NULL
        CHECK (tipo_usuario IN ('USUARIO','ESTUDIANTE')),
    id_externo BIGINT NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acceso TIMESTAMPTZ,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tipo_usuario, id_externo)
);

CREATE TABLE IF NOT EXISTS siao.sesiones_api (
    id_sesion BIGSERIAL PRIMARY KEY,
    id_credencial BIGINT NOT NULL
        REFERENCES siao.credenciales_acceso(id_credencial)
        ON DELETE CASCADE,
    token_hash CHAR(64) UNIQUE NOT NULL,
    expira_en TIMESTAMPTZ NOT NULL,
    creada_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ultima_actividad TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sesiones_api_token_hash
    ON siao.sesiones_api(token_hash);

CREATE INDEX IF NOT EXISTS idx_sesiones_api_expira_en
    ON siao.sesiones_api(expira_en);

-- Hash bcrypt válido para: Demo123!
INSERT INTO siao.credenciales_acceso
(tipo_usuario, id_externo, password_hash, activo)
VALUES
('USUARIO',1,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('USUARIO',2,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('USUARIO',3,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('USUARIO',4,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('USUARIO',5,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('USUARIO',6,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE),
('ESTUDIANTE',1,'$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',TRUE)
ON CONFLICT (tipo_usuario,id_externo)
DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    activo = TRUE,
    actualizado_en = NOW();

DELETE FROM siao.sesiones_api
WHERE expira_en < NOW();

-- Verificación
SELECT
    tipo_usuario,
    id_externo,
    activo
FROM siao.credenciales_acceso
ORDER BY tipo_usuario, id_externo;

-- ==================== 02 MARKETING + DOCUMENTOS ====================
-- ============================================================
-- SIAO - PATCH MARKETING: REGISTRO + PROCEDENCIA/CANAL + DOCUMENTOS
-- Ejecutar UNA VEZ sobre SIAO_DEMO
-- ============================================================

CREATE TABLE IF NOT EXISTS siao.registros_marketing (
    id_registro BIGSERIAL PRIMARY KEY,
    id_estudiante_externo BIGINT,
    id_inscripcion_externa BIGINT UNIQUE,
    id_programa_externo BIGINT NOT NULL,
    id_sede_externa BIGINT NOT NULL,
    id_usuario_marketing_externo BIGINT NOT NULL,
    nombres VARCHAR(100),
    apellidos VARCHAR(120),
    ci VARCHAR(40),
    correo VARCHAR(160),
    telefono VARCHAR(40),
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE,
    procedencia VARCHAR(80) NOT NULL,
    canal VARCHAR(80) NOT NULL,
    observacion_inicial TEXT,
    estado_vinculacion VARCHAR(20) NOT NULL DEFAULT 'PROVISIONAL'
        CHECK (estado_vinculacion IN ('PROVISIONAL','VINCULADA')),
    estado_documental VARCHAR(30) NOT NULL DEFAULT 'DOCUMENTACION'
        CHECK (estado_documental IN ('DOCUMENTACION','EN_REVISION','OBSERVADA','COMPLETA')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_registros_marketing_usuario
    ON siao.registros_marketing(id_usuario_marketing_externo);
CREATE INDEX IF NOT EXISTS idx_registros_marketing_programa
    ON siao.registros_marketing(id_programa_externo);
CREATE INDEX IF NOT EXISTS idx_registros_marketing_ci
    ON siao.registros_marketing(ci);
CREATE INDEX IF NOT EXISTS idx_registros_marketing_correo
    ON siao.registros_marketing(LOWER(correo));
CREATE INDEX IF NOT EXISTS idx_registros_marketing_telefono
    ON siao.registros_marketing(telefono);

-- Sincroniza las inscripciones demo ya asignadas a Marketing para que tengan procedencia/canal.
INSERT INTO siao.registros_marketing (
    id_estudiante_externo,
    id_inscripcion_externa,
    id_programa_externo,
    id_sede_externa,
    id_usuario_marketing_externo,
    fecha_registro,
    procedencia,
    canal,
    estado_vinculacion,
    estado_documental
)
SELECT
    i.id_estudiante,
    i.id_inscripcion,
    i.id_programa,
    i.id_sede,
    g.id_usuario_marketing_externo,
    i.fecha_inscripcion,
    CASE (i.id_inscripcion % 5)
        WHEN 0 THEN 'Referido'
        WHEN 1 THEN 'Campaña digital'
        WHEN 2 THEN 'Contacto directo'
        WHEN 3 THEN 'Evento/Feria'
        ELSE 'Formulario web'
    END,
    CASE (i.id_inscripcion % 6)
        WHEN 0 THEN 'WhatsApp'
        WHEN 1 THEN 'Facebook'
        WHEN 2 THEN 'Instagram'
        WHEN 3 THEN 'Presencial'
        WHEN 4 THEN 'Web'
        ELSE 'Llamada'
    END,
    'VINCULADA',
    CASE g.estado_operativo
        WHEN 'EN_REVISION' THEN 'EN_REVISION'
        WHEN 'OBSERVADA' THEN 'OBSERVADA'
        WHEN 'COMPLETA' THEN 'COMPLETA'
        ELSE 'DOCUMENTACION'
    END
FROM externo.inscripciones i
JOIN siao.gestion_inscripciones g
  ON g.id_inscripcion_externa = i.id_inscripcion
ON CONFLICT (id_inscripcion_externa) DO NOTHING;

-- Permite que un documento pertenezca a una inscripción externa o a un registro provisional de Marketing.
ALTER TABLE siao.documentos
    ADD COLUMN IF NOT EXISTS id_registro_marketing BIGINT;

ALTER TABLE siao.documentos
    DROP CONSTRAINT IF EXISTS documentos_id_inscripcion_externa_id_requisito_programa_key;

ALTER TABLE siao.documentos
    ALTER COLUMN id_inscripcion_externa DROP NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'documentos_registro_marketing_fk'
    ) THEN
        ALTER TABLE siao.documentos
            ADD CONSTRAINT documentos_registro_marketing_fk
            FOREIGN KEY (id_registro_marketing)
            REFERENCES siao.registros_marketing(id_registro)
            ON DELETE CASCADE;
    END IF;
END $$;

ALTER TABLE siao.documentos
    DROP CONSTRAINT IF EXISTS documentos_origen_check;

ALTER TABLE siao.documentos
    ADD CONSTRAINT documentos_origen_check CHECK (
        (id_inscripcion_externa IS NOT NULL AND id_registro_marketing IS NULL)
        OR
        (id_inscripcion_externa IS NULL AND id_registro_marketing IS NOT NULL)
    );

CREATE UNIQUE INDEX IF NOT EXISTS uq_documentos_externa_requisito
    ON siao.documentos(id_inscripcion_externa, id_requisito_programa)
    WHERE id_inscripcion_externa IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_documentos_marketing_requisito
    ON siao.documentos(id_registro_marketing, id_requisito_programa)
    WHERE id_registro_marketing IS NOT NULL;

ALTER TABLE siao.alertas
    ADD COLUMN IF NOT EXISTS id_registro_marketing BIGINT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'alertas_registro_marketing_fk'
    ) THEN
        ALTER TABLE siao.alertas
            ADD CONSTRAINT alertas_registro_marketing_fk
            FOREIGN KEY (id_registro_marketing)
            REFERENCES siao.registros_marketing(id_registro)
            ON DELETE CASCADE;
    END IF;
END $$;

-- Verificación rápida
SELECT
    id_registro,
    id_inscripcion_externa,
    id_programa_externo,
    id_usuario_marketing_externo,
    procedencia,
    canal,
    estado_vinculacion,
    estado_documental
FROM siao.registros_marketing
ORDER BY id_registro;

-- ==================== 03 SEGUIMIENTOS + SISTEMAS ====================
-- ============================================================
-- SIAO - SISTEMAS / SOPORTE + SEGUIMIENTOS TRANSVERSALES
-- Ejecutar UNA VEZ sobre SIAO_DEMO.
-- Idempotente: puede volver a ejecutarse si fuera necesario.
-- Usuario demo: sistemas@siao.demo / Demo123!
-- ============================================================

-- 1) Rol operativo Sistemas / Soporte
INSERT INTO siao.roles(codigo,nombre,descripcion,activo)
VALUES ('SISTEMAS','Sistemas / Soporte','Soporte operativo, accesos, credenciales e incidencias técnicas',TRUE)
ON CONFLICT (codigo) DO UPDATE
SET nombre=EXCLUDED.nombre,
    descripcion=EXCLUDED.descripcion,
    activo=TRUE;

-- 2) Usuario demo de Sistemas dentro del esquema externo simulado.
INSERT INTO externo.usuarios(nombre_completo,correo,cargo,id_sede,activo)
VALUES ('Soporte Sistemas','sistemas@siao.demo','Sistemas / Soporte',1,TRUE)
ON CONFLICT (correo) DO UPDATE
SET nombre_completo=EXCLUDED.nombre_completo,
    cargo=EXCLUDED.cargo,
    activo=TRUE;

-- 3) Acceso de rol + credencial demo.
DO $$
DECLARE
    v_usuario BIGINT;
    v_rol BIGINT;
BEGIN
    SELECT id_usuario INTO v_usuario
    FROM externo.usuarios
    WHERE correo='sistemas@siao.demo';

    SELECT id_rol INTO v_rol
    FROM siao.roles
    WHERE codigo='SISTEMAS';

    INSERT INTO siao.accesos_siao(id_usuario_externo,id_rol,es_principal,activo)
    VALUES (v_usuario,v_rol,TRUE,TRUE)
    ON CONFLICT (id_usuario_externo,id_rol)
    DO UPDATE SET es_principal=TRUE, activo=TRUE;

    INSERT INTO siao.credenciales_acceso(tipo_usuario,id_externo,password_hash,activo)
    VALUES (
        'USUARIO',
        v_usuario,
        '$2y$12$YaRiv5WDcemPK48Y2/II5eXTnEkWvz7C2MCk8yE9ThaqFCoKyXPNq',
        TRUE
    )
    ON CONFLICT (tipo_usuario,id_externo)
    DO UPDATE SET
        password_hash=EXCLUDED.password_hash,
        activo=TRUE,
        actualizado_en=NOW();
END $$;

-- 4) Caso principal. Una persona puede tener varios casos.
CREATE TABLE IF NOT EXISTS siao.seguimiento_casos (
    id_caso BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(30) UNIQUE,
    id_inscripcion_externa BIGINT,
    id_registro_marketing BIGINT,
    asunto VARCHAR(220) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'ABIERTO'
        CHECK (estado IN ('ABIERTO','EN_PROCESO','DERIVADO','RESUELTO','CANCELADO')),
    prioridad VARCHAR(20) NOT NULL DEFAULT 'NORMAL'
        CHECK (prioridad IN ('NORMAL','ALTA','CRITICA')),
    area_actual VARCHAR(60) NOT NULL,
    responsable_actual_externo BIGINT,
    creado_por_usuario_externo BIGINT NOT NULL,
    proxima_fecha TIMESTAMPTZ,
    ultima_actividad_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cerrado_en TIMESTAMPTZ,
    CONSTRAINT seguimiento_persona_ref CHECK (
        (id_inscripcion_externa IS NOT NULL AND id_registro_marketing IS NULL)
        OR
        (id_inscripcion_externa IS NULL AND id_registro_marketing IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS idx_seguimiento_casos_area_estado
    ON siao.seguimiento_casos(area_actual,estado);
CREATE INDEX IF NOT EXISTS idx_seguimiento_casos_responsable
    ON siao.seguimiento_casos(responsable_actual_externo);
CREATE INDEX IF NOT EXISTS idx_seguimiento_casos_inscripcion
    ON siao.seguimiento_casos(id_inscripcion_externa);
CREATE INDEX IF NOT EXISTS idx_seguimiento_casos_registro
    ON siao.seguimiento_casos(id_registro_marketing);
CREATE INDEX IF NOT EXISTS idx_seguimiento_casos_proxima
    ON siao.seguimiento_casos(proxima_fecha);

-- 5) Cada acción se conserva. No se sobreescribe el historial anterior.
CREATE TABLE IF NOT EXISTS siao.seguimiento_movimientos (
    id_movimiento BIGSERIAL PRIMARY KEY,
    id_caso BIGINT NOT NULL REFERENCES siao.seguimiento_casos(id_caso) ON DELETE CASCADE,
    id_usuario_externo BIGINT NOT NULL,
    area_codigo VARCHAR(60) NOT NULL,
    canal VARCHAR(60),
    observacion TEXT NOT NULL,
    accion VARCHAR(30) NOT NULL
        CHECK (accion IN ('CREAR','CONTINUAR','DERIVAR','RESOLVER','REABRIR','CANCELAR')),
    area_destino VARCHAR(60),
    responsable_destino_externo BIGINT,
    proxima_fecha TIMESTAMPTZ,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seguimiento_movimientos_caso
    ON siao.seguimiento_movimientos(id_caso,creado_en);
CREATE INDEX IF NOT EXISTS idx_seguimiento_movimientos_usuario
    ON siao.seguimiento_movimientos(id_usuario_externo);
CREATE INDEX IF NOT EXISTS idx_seguimiento_movimientos_area
    ON siao.seguimiento_movimientos(area_codigo);

-- 6) Umbrales iniciales para detectar demora. Luego Admin podrá parametrizarlos.
CREATE TABLE IF NOT EXISTS siao.seguimiento_configuracion (
    id_config SMALLINT PRIMARY KEY DEFAULT 1,
    alerta_media_minutos INTEGER NOT NULL DEFAULT 120,
    alerta_alta_minutos INTEGER NOT NULL DEFAULT 240,
    alerta_critica_minutos INTEGER NOT NULL DEFAULT 480,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO siao.seguimiento_configuracion(
    id_config,alerta_media_minutos,alerta_alta_minutos,alerta_critica_minutos
)
VALUES (1,120,240,480)
ON CONFLICT (id_config) DO NOTHING;

-- Verificación rápida
SELECT r.codigo,r.nombre,u.nombre_completo,u.correo
FROM siao.roles r
JOIN siao.accesos_siao a ON a.id_rol=r.id_rol AND a.activo=TRUE
JOIN externo.usuarios u ON u.id_usuario=a.id_usuario_externo
WHERE r.codigo='SISTEMAS';

-- ==================== 04 ADMINISTRADOR CENTRAL ====================
-- ============================================================
-- SIAO - ADMINISTRADOR CENTRAL
-- Ejecutar UNA VEZ sobre SIAO_DEMO.
-- Idempotente: puede volver a ejecutarse sin borrar datos.
-- ============================================================

CREATE TABLE IF NOT EXISTS siao.base_conocimiento (
    id_articulo BIGSERIAL PRIMARY KEY,
    titulo VARCHAR(220) NOT NULL,
    categoria VARCHAR(100) NOT NULL DEFAULT 'General',
    contenido TEXT NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_por_usuario_externo BIGINT,
    actualizado_por_usuario_externo BIGINT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_base_conocimiento_categoria
    ON siao.base_conocimiento(categoria, activo);

CREATE TABLE IF NOT EXISTS siao.configuracion_sistema (
    clave VARCHAR(100) PRIMARY KEY,
    valor TEXT,
    descripcion TEXT,
    editable BOOLEAN NOT NULL DEFAULT TRUE,
    actualizado_por_usuario_externo BIGINT,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO siao.configuracion_sistema(clave,valor,descripcion,editable)
VALUES
('nombre_sistema','SIAO','Nombre corto mostrado para identificar el sistema',TRUE),
('institucion','ESAM','Institución propietaria del sistema',TRUE),
('sede_demo','Sede La Paz','Sede utilizada en el entorno demostrativo',TRUE),
('modo_entorno','DEMO','Entorno actual. La base institucional está simulada mediante el esquema externo.',FALSE)
ON CONFLICT (clave) DO NOTHING;

INSERT INTO siao.base_conocimiento(titulo,categoria,contenido,creado_por_usuario_externo,actualizado_por_usuario_externo)
SELECT 'Flujo de documentación','Operación','Marketing carga y corrige documentos; Admisiones revisa, valida u observa; el resultado vuelve a Marketing.',1,1
WHERE NOT EXISTS (
    SELECT 1 FROM siao.base_conocimiento WHERE titulo='Flujo de documentación'
);

INSERT INTO siao.base_conocimiento(titulo,categoria,contenido,creado_por_usuario_externo,actualizado_por_usuario_externo)
SELECT 'Flujo de credenciales','Operación','Marketing solicita accesos cuando corresponde. Sistemas o Administrador Central atienden la solicitud y registran el envío.',1,1
WHERE NOT EXISTS (
    SELECT 1 FROM siao.base_conocimiento WHERE titulo='Flujo de credenciales'
);

INSERT INTO siao.base_conocimiento(titulo,categoria,contenido,creado_por_usuario_externo,actualizado_por_usuario_externo)
SELECT 'Seguimientos transversales','Soporte','Cada caso conserva todas las intervenciones por usuario y área. Puede continuar, derivarse o resolverse sin perder historial.',1,1
WHERE NOT EXISTS (
    SELECT 1 FROM siao.base_conocimiento WHERE titulo='Seguimientos transversales'
);

SELECT 'PATCH_ADMIN_CENTRAL_OK' AS resultado;

-- ==================== AJUSTES FINALES CONOCIDOS ====================
-- El caso de Pedro Rojas se dejo PENDIENTE para demostrar el flujo
-- Marketing -> Administrador/Sistemas -> Credenciales enviadas.
UPDATE siao.solicitudes_credenciales
SET estado = 'PENDIENTE',
    atendido_por_usuario_externo = NULL,
    fecha_envio = NULL
WHERE id_inscripcion_externa = 5;

COMMIT;

-- ==================== VERIFICACION ====================
SELECT 'SIAO_RESTAURADO_OK' AS estado,
       (SELECT COUNT(*) FROM externo.usuarios) AS usuarios_internos,
       (SELECT COUNT(*) FROM siao.roles WHERE activo = TRUE) AS roles_activos,
       (SELECT COUNT(*) FROM externo.inscripciones) AS inscripciones_demo,
       (SELECT COUNT(*) FROM siao.registros_marketing) AS registros_marketing,
       (SELECT COUNT(*) FROM siao.solicitudes_credenciales WHERE estado = 'PENDIENTE') AS credenciales_pendientes;

SELECT u.correo, r.codigo AS rol, a.activo
FROM externo.usuarios u
JOIN siao.accesos_siao a ON a.id_usuario_externo = u.id_usuario
JOIN siao.roles r ON r.id_rol = a.id_rol
ORDER BY u.id_usuario, r.codigo;
