<?php

namespace App\Services\Marketing;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InscripcionService
{
    public const PROCEDENCIAS = [
        'Campaña digital',
        'Contacto directo',
        'Referido',
        'Evento/Feria',
        'Formulario web',
        'Convenio',
        'Base de contactos',
        'Otro',
    ];

    public const CANALES = [
        'WhatsApp',
        'Facebook',
        'Instagram',
        'TikTok',
        'Web',
        'Llamada',
        'Presencial',
        'Otro',
    ];

    public function catalogos(int $sedeId): array
    {
        return [
            'programas' => DB::table('externo.programas')
                ->where('id_sede', $sedeId)
                ->where('activo', true)
                ->orderBy('nombre')
                ->get(['id_programa', 'nombre', 'tipo', 'modalidad']),
            'procedencias' => self::PROCEDENCIAS,
            'canales' => self::CANALES,
        ];
    }

    public function crear(int $usuarioId, int $sedeId, array $data): object
    {
        $programaExiste = DB::table('externo.programas')
            ->where('id_programa', $data['id_programa_externo'])
            ->where('id_sede', $sedeId)
            ->where('activo', true)
            ->exists();

        if (!$programaExiste) {
            throw ValidationException::withMessages([
                'id_programa_externo' => 'El programa no corresponde a la sede activa o está inactivo.',
            ]);
        }

        $estudianteExterno = DB::table('externo.estudiantes')
            ->where(function ($q) use ($data) {
                if (!empty($data['ci'])) {
                    $q->orWhere('ci', trim($data['ci']));
                }
                if (!empty($data['correo'])) {
                    $q->orWhereRaw('LOWER(correo) = ?', [mb_strtolower(trim($data['correo']))]);
                }
                if (!empty($data['telefono'])) {
                    $q->orWhere('telefono', trim($data['telefono']));
                }
            })
            ->first();

        if ($estudianteExterno) {
            $yaInscrito = DB::table('externo.inscripciones')
                ->where('id_estudiante', $estudianteExterno->id_estudiante)
                ->where('id_programa', $data['id_programa_externo'])
                ->whereNotIn('estado', ['RETIRADO'])
                ->exists();

            if ($yaInscrito) {
                throw ValidationException::withMessages([
                    'persona' => 'La persona ya tiene una inscripción oficial en este programa.',
                ]);
            }
        }

        $duplicado = DB::table('siao.registros_marketing')
            ->whereNull('id_inscripcion_externa')
            ->where('id_programa_externo', $data['id_programa_externo'])
            ->where(function ($q) use ($data, $estudianteExterno) {
                if ($estudianteExterno) {
                    $q->orWhere('id_estudiante_externo', $estudianteExterno->id_estudiante);
                }
                if (!empty($data['ci'])) {
                    $q->orWhere('ci', trim($data['ci']));
                }
                if (!empty($data['correo'])) {
                    $q->orWhereRaw('LOWER(correo) = ?', [mb_strtolower(trim($data['correo']))]);
                }
                if (!empty($data['telefono'])) {
                    $q->orWhere('telefono', trim($data['telefono']));
                }
            })
            ->exists();

        if ($duplicado) {
            throw ValidationException::withMessages([
                'persona' => 'Ya existe un registro provisional de esta persona para el programa seleccionado.',
            ]);
        }

        $id = DB::table('siao.registros_marketing')->insertGetId([
            'id_estudiante_externo' => $estudianteExterno?->id_estudiante,
            'id_inscripcion_externa' => null,
            'id_programa_externo' => $data['id_programa_externo'],
            'id_sede_externa' => $sedeId,
            'id_usuario_marketing_externo' => $usuarioId,
            'nombres' => trim($data['nombres']),
            'apellidos' => trim($data['apellidos']),
            'ci' => $data['ci'] ? trim($data['ci']) : null,
            'correo' => $data['correo'] ? mb_strtolower(trim($data['correo'])) : null,
            'telefono' => trim($data['telefono']),
            'fecha_registro' => $data['fecha_registro'],
            'procedencia' => $data['procedencia'],
            'canal' => $data['canal'],
            'observacion_inicial' => $data['observacion_inicial'] ?? null,
            'estado_vinculacion' => 'PROVISIONAL',
            'estado_documental' => 'DOCUMENTACION',
            'creado_en' => now(),
            'actualizado_en' => now(),
        ], 'id_registro');

        return DB::table('siao.registros_marketing')->where('id_registro', $id)->first();
    }

    public function delUsuario(int $usuarioId): array
    {
        $rows = DB::select(<<<'SQL'
SELECT
    rm.id_registro AS id_registro_marketing,
    CASE
        WHEN rm.id_inscripcion_externa IS NULL THEN rm.id_registro
        ELSE rm.id_inscripcion_externa
    END AS id_inscripcion,
    CASE
        WHEN rm.id_inscripcion_externa IS NULL THEN 'PROVISIONAL'
        ELSE 'EXTERNA'
    END AS origen,
    TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
    p.nombre AS programa,
    rm.id_programa_externo,
    rm.fecha_registro AS fecha_inscripcion,
    COALESCE(i.estado, 'PROVISIONAL') AS estado_inscripcion,
    COALESCE(pr.estado, 'NO_DISPONIBLE') AS estado_pago,
    CASE
        WHEN rm.id_inscripcion_externa IS NOT NULL THEN COALESCE(g.estado_operativo, rm.estado_documental)
        ELSE rm.estado_documental
    END AS estado_operativo,
    COALESCE(g.prioridad, 'NORMAL') AS prioridad,
    COALESCE(sc.estado, 'NO_SOLICITADO') AS estado_credenciales,
    sc.motivo_rechazo AS motivo_rechazo_credenciales,
    sc.fecha_rechazo AS fecha_rechazo_credenciales,
    rm.procedencia,
    rm.canal,
    rm.estado_vinculacion,
    rm.observacion_inicial
FROM siao.registros_marketing rm
LEFT JOIN externo.inscripciones i
    ON i.id_inscripcion = rm.id_inscripcion_externa
LEFT JOIN externo.estudiantes e
    ON e.id_estudiante = COALESCE(i.id_estudiante, rm.id_estudiante_externo)
JOIN externo.programas p
    ON p.id_programa = rm.id_programa_externo
LEFT JOIN externo.pagos_resumen pr
    ON pr.id_inscripcion = rm.id_inscripcion_externa
LEFT JOIN siao.gestion_inscripciones g
    ON g.id_inscripcion_externa = rm.id_inscripcion_externa
LEFT JOIN LATERAL (
    SELECT sc1.*
    FROM siao.solicitudes_credenciales sc1
    WHERE sc1.id_inscripcion_externa = rm.id_inscripcion_externa
       OR sc1.id_registro_marketing = rm.id_registro
    ORDER BY sc1.fecha_solicitud DESC, sc1.id_solicitud DESC
    LIMIT 1
) sc ON TRUE
WHERE rm.id_usuario_marketing_externo = ?
ORDER BY rm.fecha_registro DESC, rm.id_registro DESC
SQL, [$usuarioId]);

        return array_map(fn ($row) => (array) $row, $rows);
    }

    public function resultados(int $usuarioId): array
    {
        $q = DB::table('siao.registros_marketing')
            ->where('id_usuario_marketing_externo', $usuarioId);

        return [
            'inscripciones' => (clone $q)->count(),
            'completas' => (clone $q)->where('estado_documental', 'COMPLETA')->count(),
            'observadas' => (clone $q)->where('estado_documental', 'OBSERVADA')->count(),
            'en_revision' => (clone $q)->where('estado_documental', 'EN_REVISION')->count(),
            'documentacion' => (clone $q)->where('estado_documental', 'DOCUMENTACION')->count(),
        ];
    }
}
