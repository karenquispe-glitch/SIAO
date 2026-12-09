<?php

namespace App\Services\Shared;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CredencialService
{
    public function solicitar(string $origen, int $id, int $usuarioId): object
    {
        return DB::transaction(function () use ($origen, $id, $usuarioId) {
            $ctx = $this->contextoMarketing($origen, $id, $usuarioId);

            $pendiente = $this->querySolicitudesDelContexto($ctx)
                ->whereRaw("UPPER(estado) = 'PENDIENTE'")
                ->orderByDesc('fecha_solicitud')
                ->first();

            if ($pendiente) {
                return $pendiente;
            }

            $enviada = $this->querySolicitudesDelContexto($ctx)
                ->whereRaw("UPPER(estado) = 'ENVIADO'")
                ->orderByDesc('fecha_solicitud')
                ->first();

            if ($enviada) {
                throw ValidationException::withMessages([
                    'credenciales' => 'Los accesos de este registro ya fueron marcados como enviados.',
                ]);
            }

            $payload = [
                'id_inscripcion_externa' => $ctx['id_inscripcion_externa'],
                'id_registro_marketing' => $ctx['origen'] === 'PROVISIONAL' ? $ctx['id_registro'] : null,
                'solicitado_por_usuario_externo' => $usuarioId,
                'estado' => 'PENDIENTE',
                'fecha_solicitud' => now(),
                'atendido_por_usuario_externo' => null,
                'fecha_envio' => null,
                'fecha_rechazo' => null,
                'motivo_rechazo' => null,
                'observacion' => 'Solicitud generada por Marketing sin bloqueo previo por documentación, pago o vinculación institucional.',
            ];

            $idSolicitud = DB::table('siao.solicitudes_credenciales')->insertGetId($payload, 'id_solicitud');

            if ($ctx['id_estudiante_externo']) {
                DB::table('siao.notificaciones')->insert([
                    'destinatario_tipo' => 'ESTUDIANTE',
                    'destinatario_id_externo' => $ctx['id_estudiante_externo'],
                    'titulo' => 'Solicitud de accesos registrada',
                    'mensaje' => 'Tu solicitud de accesos para '.$ctx['programa'].' fue registrada y está pendiente de revisión.',
                    'leida' => false,
                    'creada_en' => now(),
                ]);
            }

            return DB::table('siao.solicitudes_credenciales')->where('id_solicitud', $idSolicitud)->first();
        });
    }

    public function pendientes()
    {
        return DB::select(<<<'SQL'
SELECT
    s.*,
    COALESCE(i.id_estudiante, rm.id_estudiante_externo) AS id_estudiante,
    TRIM(COALESCE(e.nombres || ' ' || e.apellidos, rm.nombres || ' ' || rm.apellidos)) AS estudiante,
    p.nombre AS programa,
    COALESCE(i.estado, 'PROVISIONAL') AS estado_inscripcion,
    CASE WHEN s.id_inscripcion_externa IS NOT NULL THEN 'EXTERNA' ELSE 'PROVISIONAL' END AS origen,
    COALESCE(g.estado_operativo, rm.estado_documental, 'DOCUMENTACION') AS estado_documental,
    COALESCE(pr.estado, 'NO_DISPONIBLE') AS estado_pago,
    COALESCE(rm.estado_vinculacion, CASE WHEN i.id_inscripcion IS NOT NULL THEN 'VINCULADA' ELSE 'PROVISIONAL' END) AS estado_vinculacion,
    us.nombre_completo AS solicitado_por,
    ua.nombre_completo AS atendido_por
FROM siao.solicitudes_credenciales s
LEFT JOIN externo.inscripciones i
       ON i.id_inscripcion = s.id_inscripcion_externa
LEFT JOIN siao.registros_marketing rm
       ON rm.id_registro = s.id_registro_marketing
       OR (s.id_registro_marketing IS NULL AND rm.id_inscripcion_externa = s.id_inscripcion_externa)
LEFT JOIN externo.estudiantes e
       ON e.id_estudiante = COALESCE(i.id_estudiante, rm.id_estudiante_externo)
JOIN externo.programas p
     ON p.id_programa = COALESCE(i.id_programa, rm.id_programa_externo)
LEFT JOIN siao.gestion_inscripciones g
       ON g.id_inscripcion_externa = s.id_inscripcion_externa
LEFT JOIN externo.pagos_resumen pr
       ON pr.id_inscripcion = s.id_inscripcion_externa
LEFT JOIN externo.usuarios us
       ON us.id_usuario = s.solicitado_por_usuario_externo
LEFT JOIN externo.usuarios ua
       ON ua.id_usuario = s.atendido_por_usuario_externo
ORDER BY
    CASE UPPER(s.estado)
        WHEN 'PENDIENTE' THEN 0
        WHEN 'RECHAZADA' THEN 1
        WHEN 'ENVIADO' THEN 2
        ELSE 3
    END,
    s.fecha_solicitud DESC
SQL);
    }

    public function marcarEnviado(int $solicitudId, int $usuarioId): object
    {
        return DB::transaction(function () use ($solicitudId, $usuarioId) {
            $solicitud = $this->detalleSolicitud($solicitudId);

            if (!$solicitud) {
                throw ValidationException::withMessages(['solicitud' => 'La solicitud de credenciales no existe.']);
            }

            $estado = mb_strtoupper((string) $solicitud->estado);
            if ($estado === 'ENVIADO') {
                return DB::table('siao.solicitudes_credenciales')->where('id_solicitud', $solicitudId)->first();
            }
            if ($estado !== 'PENDIENTE') {
                throw ValidationException::withMessages(['solicitud' => 'Solo una solicitud pendiente puede marcarse como enviada.']);
            }

            DB::table('siao.solicitudes_credenciales')
                ->where('id_solicitud', $solicitudId)
                ->update([
                    'estado' => 'ENVIADO',
                    'atendido_por_usuario_externo' => $usuarioId,
                    'fecha_envio' => now(),
                    'fecha_rechazo' => null,
                    'motivo_rechazo' => null,
                ]);

            if ($solicitud->id_estudiante) {
                DB::table('siao.notificaciones')->insert([
                    'destinatario_tipo' => 'ESTUDIANTE',
                    'destinatario_id_externo' => $solicitud->id_estudiante,
                    'titulo' => 'Accesos enviados',
                    'mensaje' => 'Tus accesos para '.$solicitud->programa.' fueron marcados como enviados. Si tienes problemas para ingresar, solicita soporte.',
                    'leida' => false,
                    'creada_en' => now(),
                ]);
            }

            return DB::table('siao.solicitudes_credenciales')->where('id_solicitud', $solicitudId)->first();
        });
    }

    public function rechazar(int $solicitudId, int $usuarioId, string $motivo): object
    {
        return DB::transaction(function () use ($solicitudId, $usuarioId, $motivo) {
            $motivo = trim($motivo);
            if ($motivo === '') {
                throw ValidationException::withMessages(['motivo' => 'Debes indicar el motivo del rechazo.']);
            }

            $solicitud = $this->detalleSolicitud($solicitudId);
            if (!$solicitud) {
                throw ValidationException::withMessages(['solicitud' => 'La solicitud de credenciales no existe.']);
            }
            if (mb_strtoupper((string) $solicitud->estado) !== 'PENDIENTE') {
                throw ValidationException::withMessages(['solicitud' => 'Solo una solicitud pendiente puede rechazarse.']);
            }

            DB::table('siao.solicitudes_credenciales')
                ->where('id_solicitud', $solicitudId)
                ->update([
                    'estado' => 'RECHAZADA',
                    'atendido_por_usuario_externo' => $usuarioId,
                    'fecha_rechazo' => now(),
                    'fecha_envio' => null,
                    'motivo_rechazo' => $motivo,
                    'observacion' => $motivo,
                ]);

            if ($solicitud->id_estudiante) {
                DB::table('siao.notificaciones')->insert([
                    'destinatario_tipo' => 'ESTUDIANTE',
                    'destinatario_id_externo' => $solicitud->id_estudiante,
                    'titulo' => 'Solicitud de accesos observada',
                    'mensaje' => 'La solicitud de accesos para '.$solicitud->programa.' requiere corrección: '.$motivo,
                    'leida' => false,
                    'creada_en' => now(),
                ]);
            }

            return DB::table('siao.solicitudes_credenciales')->where('id_solicitud', $solicitudId)->first();
        });
    }

    public function deInscripcion(int $inscripcionId): ?object
    {
        return DB::selectOne(<<<'SQL'
SELECT s.*, u.nombre_completo AS atendido_por
FROM siao.solicitudes_credenciales s
LEFT JOIN externo.usuarios u ON u.id_usuario = s.atendido_por_usuario_externo
LEFT JOIN siao.registros_marketing rm ON rm.id_registro = s.id_registro_marketing
WHERE s.id_inscripcion_externa = ?
   OR (s.id_registro_marketing IS NOT NULL AND rm.id_inscripcion_externa = ?)
ORDER BY s.fecha_solicitud DESC, s.id_solicitud DESC
LIMIT 1
SQL, [$inscripcionId, $inscripcionId]);
    }

    private function contextoMarketing(string $origen, int $id, int $usuarioId): array
    {
        $origen = mb_strtoupper(trim($origen));
        $q = DB::table('siao.registros_marketing as rm')
            ->leftJoin('externo.inscripciones as i', 'i.id_inscripcion', '=', 'rm.id_inscripcion_externa')
            ->leftJoin('externo.estudiantes as e', 'e.id_estudiante', '=', 'rm.id_estudiante_externo')
            ->join('externo.programas as p', 'p.id_programa', '=', 'rm.id_programa_externo')
            ->where('rm.id_usuario_marketing_externo', $usuarioId);

        if ($origen === 'EXTERNA') {
            $q->where('rm.id_inscripcion_externa', $id);
        } elseif ($origen === 'PROVISIONAL') {
            $q->where('rm.id_registro', $id);
        } else {
            throw ValidationException::withMessages(['origen' => 'Origen de registro no válido.']);
        }

        $registro = $q->select(
            'rm.*',
            'i.id_estudiante as estudiante_inscripcion',
            'p.nombre as programa'
        )->first();

        if (!$registro) {
            throw ValidationException::withMessages(['registro' => 'No tienes acceso al registro solicitado.']);
        }

        return [
            'origen' => $registro->id_inscripcion_externa ? 'EXTERNA' : 'PROVISIONAL',
            'id_registro' => (int) $registro->id_registro,
            'id_inscripcion_externa' => $registro->id_inscripcion_externa ? (int) $registro->id_inscripcion_externa : null,
            'id_estudiante_externo' => $registro->estudiante_inscripcion ?: ($registro->id_estudiante_externo ?: null),
            'id_programa_externo' => (int) $registro->id_programa_externo,
            'programa' => (string) $registro->programa,
        ];
    }

    private function querySolicitudesDelContexto(array $ctx)
    {
        $q = DB::table('siao.solicitudes_credenciales');
        if ($ctx['id_inscripcion_externa']) {
            return $q->where(function ($sub) use ($ctx) {
                $sub->where('id_inscripcion_externa', $ctx['id_inscripcion_externa'])
                    ->orWhere('id_registro_marketing', $ctx['id_registro']);
            });
        }
        return $q->where('id_registro_marketing', $ctx['id_registro']);
    }

    private function detalleSolicitud(int $solicitudId): ?object
    {
        return DB::selectOne(<<<'SQL'
SELECT
    s.*,
    COALESCE(i.id_estudiante, rm.id_estudiante_externo) AS id_estudiante,
    p.nombre AS programa
FROM siao.solicitudes_credenciales s
LEFT JOIN externo.inscripciones i ON i.id_inscripcion = s.id_inscripcion_externa
LEFT JOIN siao.registros_marketing rm
       ON rm.id_registro = s.id_registro_marketing
       OR (s.id_registro_marketing IS NULL AND rm.id_inscripcion_externa = s.id_inscripcion_externa)
JOIN externo.programas p ON p.id_programa = COALESCE(i.id_programa, rm.id_programa_externo)
WHERE s.id_solicitud = ?
LIMIT 1
SQL, [$solicitudId]);
    }
}
