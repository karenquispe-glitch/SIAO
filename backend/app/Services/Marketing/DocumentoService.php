<?php

namespace App\Services\Marketing;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class DocumentoService
{
    public function porRegistro(string $origen, int $id, int $usuarioId): array
    {
        $ctx = $this->contexto($origen, $id, $usuarioId);
        $columna = $ctx['origen'] === 'EXTERNA' ? 'id_inscripcion_externa' : 'id_registro_marketing';
        $valor = $ctx['origen'] === 'EXTERNA' ? $ctx['id_inscripcion_externa'] : $ctx['id_registro'];

        $sql = <<<SQL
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
JOIN siao.catalogo_requisitos cr
  ON cr.id_requisito = rp.id_requisito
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
SQL;

        return array_map(fn ($row) => (array) $row, DB::select($sql, [$valor, $ctx['id_programa_externo']]));
    }

    public function subir(
        string $origen,
        int $id,
        int $requisitoProgramaId,
        int $usuarioId,
        UploadedFile $archivo
    ): array {
        $ctx = $this->contexto($origen, $id, $usuarioId);

        $requisito = DB::table('siao.requisitos_programa')
            ->where('id_requisito_programa', $requisitoProgramaId)
            ->where('id_programa_externo', $ctx['id_programa_externo'])
            ->where('activo', true)
            ->first();

        if (!$requisito || !$requisito->requiere_archivo) {
            throw ValidationException::withMessages([
                'archivo' => 'El requisito no permite carga de archivo.',
            ]);
        }

        $extension = strtoupper($archivo->getClientOriginalExtension());
        if ($extension === 'JPEG') {
            $extension = 'JPG';
        }
        $permitidos = array_values(array_filter(array_map(
            fn ($v) => strtoupper(trim($v)),
            explode(',', (string) $requisito->formatos_permitidos)
        )));

        if ($permitidos && !in_array($extension, $permitidos, true)) {
            throw ValidationException::withMessages([
                'archivo' => 'Formato no permitido. Permitidos: '.implode(', ', $permitidos),
            ]);
        }

        if ($archivo->getSize() > 10 * 1024 * 1024) {
            throw ValidationException::withMessages([
                'archivo' => 'El archivo no debe superar 10 MB.',
            ]);
        }

        $documento = $this->buscarDocumento($ctx, $requisitoProgramaId);

        if (!$documento) {
            $payload = [
                'id_inscripcion_externa' => $ctx['origen'] === 'EXTERNA' ? $ctx['id_inscripcion_externa'] : null,
                'id_registro_marketing' => $ctx['origen'] === 'PROVISIONAL' ? $ctx['id_registro'] : null,
                'id_requisito_programa' => $requisitoProgramaId,
                'estado' => 'CARGADO',
                'creado_en' => now(),
            ];

            $documentoId = DB::table('siao.documentos')->insertGetId($payload, 'id_documento');
        } else {
            $documentoId = (int) $documento->id_documento;
            DB::table('siao.documentos')
                ->where('id_documento', $documentoId)
                ->update(['estado' => 'CARGADO']);
        }

        $ultimaVersion = (int) DB::table('siao.versiones_documento')
            ->where('id_documento', $documentoId)
            ->max('numero_version');
        $numeroVersion = $ultimaVersion + 1;

        $nombreOriginal = $archivo->getClientOriginalName();
        $nombreSeguro = now()->format('YmdHis').'-'.$documentoId.'-'.$numeroVersion.'-'.preg_replace('/[^A-Za-z0-9._-]/', '_', $nombreOriginal);
        $ruta = $archivo->storeAs(
            'siao/documentos/'.strtolower($ctx['origen']).'/'.$id,
            $nombreSeguro,
            'local'
        );

        DB::table('siao.versiones_documento')->insert([
            'id_documento' => $documentoId,
            'numero_version' => $numeroVersion,
            'nombre_archivo' => $nombreOriginal,
            'ruta_archivo' => $ruta,
            'mime_type' => $archivo->getMimeType(),
            'cargado_por_usuario_externo' => $usuarioId,
            'cargado_en' => now(),
        ]);

        $this->actualizarEstadoPadre($ctx, 'DOCUMENTACION');

        return $this->porRegistro($origen, $id, $usuarioId);
    }

    public function enviarRevision(string $origen, int $id, int $usuarioId): array
    {
        $ctx = $this->contexto($origen, $id, $usuarioId);
        $documentos = $this->porRegistro($origen, $id, $usuarioId);

        $faltantes = [];
        foreach ($documentos as $doc) {
            if (
                !empty($doc['obligatorio']) &&
                !empty($doc['requiere_archivo']) &&
                in_array($doc['estado'], ['FALTANTE', 'OBSERVADO'], true)
            ) {
                $faltantes[] = $doc['requisito'];
            }
        }

        if ($faltantes) {
            throw ValidationException::withMessages([
                'documentacion' => 'No se puede enviar. Falta completar/corregir: '.implode(', ', $faltantes),
            ]);
        }

        $query = DB::table('siao.documentos')
            ->whereIn('estado', ['CARGADO']);
        if ($ctx['origen'] === 'EXTERNA') {
            $query->where('id_inscripcion_externa', $ctx['id_inscripcion_externa']);
        } else {
            $query->where('id_registro_marketing', $ctx['id_registro']);
        }
        $query->update(['estado' => 'PENDIENTE_REVISION']);

        $this->actualizarEstadoPadre($ctx, 'EN_REVISION');

        $alerta = DB::table('siao.alertas')
            ->where('tipo', 'REVISION_PENDIENTE')
            ->where('estado', 'ACTIVA')
            ->where(function ($q) use ($ctx) {
                if ($ctx['origen'] === 'EXTERNA') {
                    $q->where('id_inscripcion_externa', $ctx['id_inscripcion_externa']);
                } else {
                    $q->where('id_registro_marketing', $ctx['id_registro']);
                }
            })
            ->exists();

        if (!$alerta) {
            DB::table('siao.alertas')->insert([
                'tipo' => 'REVISION_PENDIENTE',
                'titulo' => 'Documentación enviada a Admisiones',
                'detalle' => 'Marketing completó la documentación y solicita revisión.',
                'severidad' => 'MEDIA',
                'id_inscripcion_externa' => $ctx['origen'] === 'EXTERNA' ? $ctx['id_inscripcion_externa'] : null,
                'id_registro_marketing' => $ctx['origen'] === 'PROVISIONAL' ? $ctx['id_registro'] : null,
                'id_programa_externo' => $ctx['id_programa_externo'],
                'estado' => 'ACTIVA',
                'creada_en' => now(),
            ]);
        }

        return [
            'message' => 'Documentación enviada a Admisiones para revisión.',
            'estado' => 'EN_REVISION',
        ];
    }

    private function contexto(string $origen, int $id, int $usuarioId): array
    {
        $origen = strtoupper($origen);

        $q = DB::table('siao.registros_marketing')
            ->where('id_usuario_marketing_externo', $usuarioId);

        if ($origen === 'EXTERNA') {
            $registro = $q->where('id_inscripcion_externa', $id)->first();
        } elseif ($origen === 'PROVISIONAL') {
            $registro = $q->where('id_registro', $id)->whereNull('id_inscripcion_externa')->first();
        } else {
            throw ValidationException::withMessages(['origen' => 'Origen no válido.']);
        }

        if (!$registro) {
            throw ValidationException::withMessages([
                'registro' => 'No tienes acceso al registro solicitado.',
            ]);
        }

        return [
            'origen' => $origen,
            'id_registro' => (int) $registro->id_registro,
            'id_inscripcion_externa' => $registro->id_inscripcion_externa ? (int) $registro->id_inscripcion_externa : null,
            'id_programa_externo' => (int) $registro->id_programa_externo,
        ];
    }

    private function buscarDocumento(array $ctx, int $requisitoProgramaId): ?object
    {
        $q = DB::table('siao.documentos')
            ->where('id_requisito_programa', $requisitoProgramaId);

        if ($ctx['origen'] === 'EXTERNA') {
            $q->where('id_inscripcion_externa', $ctx['id_inscripcion_externa']);
        } else {
            $q->where('id_registro_marketing', $ctx['id_registro']);
        }

        return $q->first();
    }

    private function actualizarEstadoPadre(array $ctx, string $estado): void
    {
        DB::table('siao.registros_marketing')
            ->where('id_registro', $ctx['id_registro'])
            ->update([
                'estado_documental' => $estado,
                'actualizado_en' => now(),
            ]);

        if ($ctx['origen'] === 'EXTERNA') {
            DB::table('siao.gestion_inscripciones')
                ->where('id_inscripcion_externa', $ctx['id_inscripcion_externa'])
                ->update([
                    'estado_operativo' => $estado,
                    'fecha_ultima_actualizacion' => now(),
                ]);
        }
    }
}
