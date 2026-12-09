<?php

namespace App\Services\Admisiones;

use Illuminate\Support\Facades\DB;

class RevisionService
{
    public function bandeja(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT
    rm.id_registro AS id_registro_marketing,
    CASE WHEN rm.id_inscripcion_externa IS NULL THEN rm.id_registro ELSE rm.id_inscripcion_externa END AS id_inscripcion,
    CASE WHEN rm.id_inscripcion_externa IS NULL THEN 'PROVISIONAL' ELSE 'EXTERNA' END AS origen,
    TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
    p.nombre AS programa,
    rm.fecha_registro AS fecha_inscripcion,
    COALESCE(i.estado, 'PROVISIONAL') AS estado_inscripcion,
    COALESCE(g.prioridad, 'NORMAL') AS prioridad,
    rm.procedencia,
    rm.canal,
    rm.estado_documental AS estado_operativo,
    (
        SELECT COUNT(*)
        FROM siao.requisitos_programa rp
        WHERE rp.id_programa_externo = rm.id_programa_externo
          AND rp.activo = TRUE
          AND rp.obligatorio = TRUE
          AND rp.requiere_archivo = TRUE
    ) AS requisitos_obligatorios,
    (
        SELECT COUNT(*)
        FROM siao.documentos d
        WHERE d.estado = 'VALIDADO'
          AND ((rm.id_inscripcion_externa IS NOT NULL AND d.id_inscripcion_externa = rm.id_inscripcion_externa)
            OR (rm.id_inscripcion_externa IS NULL AND d.id_registro_marketing = rm.id_registro))
    ) AS validados,
    (
        SELECT COUNT(*)
        FROM siao.documentos d
        WHERE d.estado = 'OBSERVADO'
          AND ((rm.id_inscripcion_externa IS NOT NULL AND d.id_inscripcion_externa = rm.id_inscripcion_externa)
            OR (rm.id_inscripcion_externa IS NULL AND d.id_registro_marketing = rm.id_registro))
    ) AS observados,
    (
        SELECT COUNT(*)
        FROM siao.documentos d
        WHERE d.estado = 'PENDIENTE_REVISION'
          AND ((rm.id_inscripcion_externa IS NOT NULL AND d.id_inscripcion_externa = rm.id_inscripcion_externa)
            OR (rm.id_inscripcion_externa IS NULL AND d.id_registro_marketing = rm.id_registro))
    ) AS pendientes_revision,
    (
        SELECT COUNT(*)
        FROM siao.requisitos_programa rp
        WHERE rp.id_programa_externo = rm.id_programa_externo
          AND rp.activo = TRUE
          AND rp.obligatorio = TRUE
          AND rp.requiere_archivo = TRUE
          AND NOT EXISTS (
              SELECT 1
              FROM siao.documentos d
              WHERE d.id_requisito_programa = rp.id_requisito_programa
                AND d.estado <> 'FALTANTE'
                AND ((rm.id_inscripcion_externa IS NOT NULL AND d.id_inscripcion_externa = rm.id_inscripcion_externa)
                  OR (rm.id_inscripcion_externa IS NULL AND d.id_registro_marketing = rm.id_registro))
          )
    ) AS faltantes
FROM siao.registros_marketing rm
LEFT JOIN externo.inscripciones i ON i.id_inscripcion = rm.id_inscripcion_externa
LEFT JOIN externo.estudiantes e ON e.id_estudiante = COALESCE(i.id_estudiante, rm.id_estudiante_externo)
JOIN externo.programas p ON p.id_programa = rm.id_programa_externo
LEFT JOIN siao.gestion_inscripciones g ON g.id_inscripcion_externa = rm.id_inscripcion_externa
WHERE rm.estado_documental = 'EN_REVISION'
ORDER BY
    CASE COALESCE(g.prioridad, 'NORMAL') WHEN 'ALTA' THEN 1 WHEN 'MEDIA' THEN 2 ELSE 3 END,
    rm.fecha_registro ASC,
    rm.id_registro ASC
SQL);

        return array_map(fn ($row) => (array) $row, $rows);
    }

    public function expedienteRegistro(int $idRegistro): array
    {
        $registro = DB::table('siao.registros_marketing as rm')
            ->leftJoin('externo.inscripciones as i', 'i.id_inscripcion', '=', 'rm.id_inscripcion_externa')
            ->leftJoin('externo.estudiantes as e', function ($join) {
                $join->on('e.id_estudiante', '=', DB::raw('COALESCE(i.id_estudiante, rm.id_estudiante_externo)'));
            })
            ->join('externo.programas as p', 'p.id_programa', '=', 'rm.id_programa_externo')
            ->leftJoin('externo.pagos_resumen as pr', 'pr.id_inscripcion', '=', 'rm.id_inscripcion_externa')
            ->leftJoin('siao.gestion_inscripciones as g', 'g.id_inscripcion_externa', '=', 'rm.id_inscripcion_externa')
            ->where('rm.id_registro', $idRegistro)
            ->selectRaw("rm.id_registro AS id_registro_marketing,
                CASE WHEN rm.id_inscripcion_externa IS NULL THEN rm.id_registro ELSE rm.id_inscripcion_externa END AS id_inscripcion,
                CASE WHEN rm.id_inscripcion_externa IS NULL THEN 'PROVISIONAL' ELSE 'EXTERNA' END AS origen,
                TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
                p.nombre AS programa,
                rm.id_programa_externo,
                rm.fecha_registro AS fecha_inscripcion,
                COALESCE(i.estado, 'PROVISIONAL') AS estado_inscripcion,
                COALESCE(pr.estado, 'NO_DISPONIBLE') AS estado_pago,
                rm.estado_documental AS estado_operativo,
                COALESCE(g.prioridad, 'NORMAL') AS prioridad,
                rm.procedencia,
                rm.canal,
                rm.observacion_inicial")
            ->first();

        if (!$registro) {
            abort(404, 'Expediente no encontrado.');
        }

        $columna = $registro->origen === 'EXTERNA' ? 'id_inscripcion_externa' : 'id_registro_marketing';
        $valor = $registro->origen === 'EXTERNA' ? $registro->id_inscripcion : $registro->id_registro_marketing;

        $documentos = DB::select(<<<SQL
SELECT
    rp.id_requisito_programa,
    cr.nombre AS requisito,
    cr.descripcion,
    rp.obligatorio,
    rp.requiere_archivo,
    rp.formatos_permitidos,
    rp.instrucciones,
    d.id_documento,
    COALESCE(d.estado, 'FALTANTE') AS estado,
    vd.id_version,
    vd.numero_version,
    vd.nombre_archivo,
    vd.cargado_en,
    rv.observacion,
    rv.resultado AS ultimo_resultado_revision,
    rv.revisado_en
FROM siao.requisitos_programa rp
JOIN siao.catalogo_requisitos cr ON cr.id_requisito = rp.id_requisito
LEFT JOIN siao.documentos d
  ON d.id_requisito_programa = rp.id_requisito_programa
 AND d.{$columna} = ?
LEFT JOIN LATERAL (
    SELECT v.*
    FROM siao.versiones_documento v
    WHERE v.id_documento = d.id_documento
    ORDER BY v.numero_version DESC
    LIMIT 1
) vd ON TRUE
LEFT JOIN LATERAL (
    SELECT r.*
    FROM siao.revisiones_documento r
    WHERE r.id_version = vd.id_version
    ORDER BY r.revisado_en DESC
    LIMIT 1
) rv ON TRUE
WHERE rp.id_programa_externo = ?
  AND rp.activo = TRUE
ORDER BY rp.orden, cr.nombre
SQL, [$valor, $registro->id_programa_externo]);

        return [
            'inscripcion' => (array) $registro,
            'documentos' => array_map(fn ($row) => (array) $row, $documentos),
        ];
    }

    public function resumen(): array
    {
        $bandeja = $this->bandeja();
        $pendientes = count($bandeja);
        $docsPendientes = (int) DB::table('siao.documentos')->where('estado', 'PENDIENTE_REVISION')->count();
        $observados = (int) DB::table('siao.documentos')->where('estado', 'OBSERVADO')->count();
        $completos = (int) DB::table('siao.registros_marketing')->where('estado_documental', 'COMPLETA')->count();
        $alertas = (int) DB::table('siao.alertas')
            ->where('estado', 'ACTIVA')
            ->whereIn('tipo', ['REVISION_PENDIENTE', 'DOCUMENTO_OBSERVADO', 'EXPEDIENTE_INCOMPLETO', 'AUTO_EXPEDIENTE_DETENIDO'])
            ->count();

        return [
            'expedientes_pendientes' => $pendientes,
            'documentos_pendientes' => $docsPendientes,
            'documentos_observados' => $observados,
            'expedientes_completos' => $completos,
            'alertas_activas' => $alertas,
            'prioritarios' => array_values(array_filter($bandeja, fn ($row) => strtoupper((string) ($row['prioridad'] ?? '')) === 'ALTA')),
        ];
    }

    public function documentos(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT
    d.id_documento,
    d.estado,
    rm.id_registro AS id_registro_marketing,
    CASE WHEN rm.id_inscripcion_externa IS NULL THEN 'PROVISIONAL' ELSE 'EXTERNA' END AS origen,
    TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
    p.nombre AS programa,
    cr.nombre AS requisito,
    vd.id_version,
    vd.numero_version,
    vd.nombre_archivo,
    vd.cargado_en,
    rv.observacion,
    rv.revisado_en
FROM siao.documentos d
JOIN siao.registros_marketing rm
  ON (d.id_registro_marketing = rm.id_registro)
  OR (d.id_registro_marketing IS NULL AND d.id_inscripcion_externa = rm.id_inscripcion_externa)
LEFT JOIN externo.inscripciones i ON i.id_inscripcion = rm.id_inscripcion_externa
LEFT JOIN externo.estudiantes e ON e.id_estudiante = COALESCE(i.id_estudiante, rm.id_estudiante_externo)
JOIN externo.programas p ON p.id_programa = rm.id_programa_externo
JOIN siao.requisitos_programa rp ON rp.id_requisito_programa = d.id_requisito_programa
JOIN siao.catalogo_requisitos cr ON cr.id_requisito = rp.id_requisito
LEFT JOIN LATERAL (
    SELECT v.* FROM siao.versiones_documento v
    WHERE v.id_documento = d.id_documento
    ORDER BY v.numero_version DESC LIMIT 1
) vd ON TRUE
LEFT JOIN LATERAL (
    SELECT r.* FROM siao.revisiones_documento r
    WHERE r.id_version = vd.id_version
    ORDER BY r.revisado_en DESC LIMIT 1
) rv ON TRUE
WHERE d.estado IN ('PENDIENTE_REVISION', 'OBSERVADO', 'VALIDADO')
ORDER BY
    CASE d.estado WHEN 'PENDIENTE_REVISION' THEN 1 WHEN 'OBSERVADO' THEN 2 ELSE 3 END,
    vd.cargado_en DESC NULLS LAST
SQL);

        return array_map(fn ($row) => (array) $row, $rows);
    }

    public function alertas(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT
    a.id_alerta,
    a.tipo,
    a.titulo,
    a.detalle,
    a.severidad,
    a.estado,
    a.creada_en,
    rm.id_registro AS id_registro_marketing,
    TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
    p.nombre AS programa
FROM siao.alertas a
LEFT JOIN siao.registros_marketing rm
  ON a.id_registro_marketing = rm.id_registro
  OR (a.id_registro_marketing IS NULL AND a.id_inscripcion_externa = rm.id_inscripcion_externa)
LEFT JOIN externo.inscripciones i ON i.id_inscripcion = rm.id_inscripcion_externa
LEFT JOIN externo.estudiantes e ON e.id_estudiante = COALESCE(i.id_estudiante, rm.id_estudiante_externo)
LEFT JOIN externo.programas p ON p.id_programa = COALESCE(a.id_programa_externo, rm.id_programa_externo)
WHERE a.estado = 'ACTIVA'
  AND a.tipo IN ('REVISION_PENDIENTE', 'DOCUMENTO_OBSERVADO', 'EXPEDIENTE_INCOMPLETO', 'AUTO_EXPEDIENTE_DETENIDO')
ORDER BY
    CASE a.severidad WHEN 'CRITICA' THEN 1 WHEN 'ALTA' THEN 2 WHEN 'MEDIA' THEN 3 ELSE 4 END,
    a.creada_en DESC
SQL);

        return array_map(fn ($row) => (array) $row, $rows);
    }


    public function archivoVersion(int $versionId): object
    {
        $version = DB::table('siao.versiones_documento')
            ->where('id_version', $versionId)
            ->select('id_version', 'id_documento', 'nombre_archivo', 'ruta_archivo', 'mime_type')
            ->first();

        if (!$version) {
            abort(404, 'Versión de documento no encontrada.');
        }

        return $version;
    }

    public function revisar(int $versionId, string $resultado, int $usuarioId, ?string $observacion)
    {
        return DB::transaction(function () use ($versionId, $resultado, $usuarioId, $observacion) {
            $version = DB::table('siao.versiones_documento')->where('id_version', $versionId)->first();
            if (!$version) abort(404, 'Versión de documento no encontrada.');

            $documento = DB::table('siao.documentos')->where('id_documento', $version->id_documento)->first();
            if (!$documento) abort(404, 'Documento no encontrado.');

            $idRevision = DB::table('siao.revisiones_documento')->insertGetId([
                'id_version' => $versionId,
                'resultado' => $resultado,
                'observacion' => $resultado === 'OBSERVADO' ? $observacion : null,
                'revisado_por_usuario_externo' => $usuarioId,
                'revisado_en' => now(),
            ], 'id_revision');

            DB::table('siao.documentos')->where('id_documento', $documento->id_documento)->update(['estado' => $resultado]);

            $registro = $documento->id_inscripcion_externa
                ? DB::table('siao.registros_marketing')->where('id_inscripcion_externa', $documento->id_inscripcion_externa)->first()
                : DB::table('siao.registros_marketing')->where('id_registro', $documento->id_registro_marketing)->first();

            if ($registro) {
                $estado = $this->calcularEstadoRegistro($registro);
                DB::table('siao.registros_marketing')->where('id_registro', $registro->id_registro)->update([
                    'estado_documental' => $estado,
                    'actualizado_en' => now(),
                ]);

                if ($registro->id_inscripcion_externa) {
                    DB::table('siao.gestion_inscripciones')->where('id_inscripcion_externa', $registro->id_inscripcion_externa)->update([
                        'estado_operativo' => $estado,
                        'fecha_ultima_actualizacion' => now(),
                    ]);
                }

                if ($resultado === 'OBSERVADO') {
                    $existe = DB::table('siao.alertas')
                        ->where('tipo', 'DOCUMENTO_OBSERVADO')
                        ->where('estado', 'ACTIVA')
                        ->where(function ($q) use ($registro) {
                            if ($registro->id_inscripcion_externa) $q->where('id_inscripcion_externa', $registro->id_inscripcion_externa);
                            else $q->where('id_registro_marketing', $registro->id_registro);
                        })->exists();

                    if (!$existe) {
                        DB::table('siao.alertas')->insert([
                            'tipo' => 'DOCUMENTO_OBSERVADO',
                            'titulo' => 'Documento observado por Admisiones',
                            'detalle' => $observacion ?: 'El documento requiere corrección.',
                            'severidad' => 'ALTA',
                            'id_inscripcion_externa' => $registro->id_inscripcion_externa,
                            'id_registro_marketing' => $registro->id_inscripcion_externa ? null : $registro->id_registro,
                            'id_programa_externo' => $registro->id_programa_externo,
                            'estado' => 'ACTIVA',
                            'creada_en' => now(),
                        ]);
                    }
                }

                if ($estado === 'COMPLETA') {
                    DB::table('siao.alertas')
                        ->whereIn('tipo', ['REVISION_PENDIENTE', 'DOCUMENTO_OBSERVADO'])
                        ->where('estado', 'ACTIVA')
                        ->where(function ($q) use ($registro) {
                            if ($registro->id_inscripcion_externa) $q->where('id_inscripcion_externa', $registro->id_inscripcion_externa);
                            else $q->where('id_registro_marketing', $registro->id_registro);
                        })->update(['estado' => 'RESUELTA', 'resuelta_en' => now()]);
                }
            }

            return DB::table('siao.revisiones_documento')->where('id_revision', $idRevision)->first();
        });
    }

    private function calcularEstadoRegistro(object $registro): string
    {
        $docsQuery = DB::table('siao.documentos');
        if ($registro->id_inscripcion_externa) $docsQuery->where('id_inscripcion_externa', $registro->id_inscripcion_externa);
        else $docsQuery->where('id_registro_marketing', $registro->id_registro);

        if ((clone $docsQuery)->where('estado', 'OBSERVADO')->exists()) return 'OBSERVADA';

        $requisitos = DB::table('siao.requisitos_programa')
            ->where('id_programa_externo', $registro->id_programa_externo)
            ->where('activo', true)->where('obligatorio', true)->where('requiere_archivo', true)
            ->pluck('id_requisito_programa');

        foreach ($requisitos as $reqId) {
            $q = DB::table('siao.documentos')->where('id_requisito_programa', $reqId)->where('estado', 'VALIDADO');
            if ($registro->id_inscripcion_externa) $q->where('id_inscripcion_externa', $registro->id_inscripcion_externa);
            else $q->where('id_registro_marketing', $registro->id_registro);
            if (!$q->exists()) return 'EN_REVISION';
        }

        return 'COMPLETA';
    }
}
