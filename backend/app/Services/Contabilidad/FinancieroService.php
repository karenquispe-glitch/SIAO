<?php

namespace App\Services\Contabilidad;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class FinancieroService
{
    public function inicio(): array
    {
        $rows = $this->estadoFinanciero();
        $comprobantes = $this->comprobantes();
        $casos = $this->casos();
        $vencidos = count(array_filter($rows, fn($r) => strtoupper((string)$r['estado_pago']) === 'VENCIDO'));
        $saldo = array_sum(array_map(fn($r) => (float)($r['saldo'] ?? 0), $rows));

        return [
            'metricas' => [
                'inscripciones' => count($rows),
                'saldo_pendiente' => round($saldo, 2),
                'pagos_vencidos' => $vencidos,
                'comprobantes_revision' => count(array_filter($comprobantes, fn($r) => $r['estado'] === 'EN_REVISION')),
                'casos_pendientes' => count(array_filter($casos, fn($r) => !in_array($r['estado'], ['RESUELTO','CERRADO'], true))),
            ],
            'atencion' => array_slice($this->alertas(), 0, 8),
        ];
    }

    public function estadoFinanciero(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT i.id_inscripcion,
       e.id_estudiante,
       e.nombres||' '||e.apellidos AS estudiante,
       e.ci, e.correo,
       p.nombre AS programa,
       i.estado AS estado_inscripcion,
       COALESCE(pr.total_programa,0) AS total_programa,
       COALESCE(pr.total_pagado,0) AS total_pagado,
       COALESCE(pr.saldo,0) AS saldo,
       COALESCE(pr.estado,'SIN_DATOS') AS estado_pago,
       pr.proximo_vencimiento,
       cp.estado AS estado_comprobante,
       cp.cargado_en AS comprobante_cargado_en
FROM externo.inscripciones i
JOIN externo.estudiantes e ON e.id_estudiante=i.id_estudiante
JOIN externo.programas p ON p.id_programa=i.id_programa
LEFT JOIN externo.pagos_resumen pr ON pr.id_inscripcion=i.id_inscripcion
LEFT JOIN LATERAL (
    SELECT c.estado, c.cargado_en
    FROM siao.comprobantes_pago c
    WHERE c.id_inscripcion_externa=i.id_inscripcion
    ORDER BY c.numero_version DESC
    LIMIT 1
) cp ON TRUE
ORDER BY CASE COALESCE(pr.estado,'SIN_DATOS') WHEN 'VENCIDO' THEN 1 WHEN 'PARCIAL' THEN 2 WHEN 'COMPLETO' THEN 3 ELSE 4 END,
         COALESCE(pr.saldo,0) DESC, estudiante
SQL);
        return array_map(fn($r) => (array)$r, $rows);
    }

    public function comprobantes(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT c.*,
       e.nombres||' '||e.apellidos AS estudiante,
       e.ci,
       p.nombre AS programa,
       COALESCE(pr.estado,'SIN_DATOS') AS estado_pago_oficial,
       COALESCE(pr.saldo,0) AS saldo_oficial,
       u.nombre_completo AS revisado_por
FROM siao.comprobantes_pago c
JOIN externo.inscripciones i ON i.id_inscripcion=c.id_inscripcion_externa
JOIN externo.estudiantes e ON e.id_estudiante=i.id_estudiante
JOIN externo.programas p ON p.id_programa=i.id_programa
LEFT JOIN externo.pagos_resumen pr ON pr.id_inscripcion=i.id_inscripcion
LEFT JOIN externo.usuarios u ON u.id_usuario=c.revisado_por_usuario_externo
ORDER BY CASE c.estado WHEN 'EN_REVISION' THEN 1 WHEN 'OBSERVADO' THEN 2 ELSE 3 END, c.cargado_en DESC
SQL);
        return array_map(fn($r) => (array)$r, $rows);
    }

    public function comprobanteArchivo(int $id): object
    {
        $row = DB::table('siao.comprobantes_pago')->where('id_comprobante', $id)->first();
        abort_if(!$row, 404, 'Comprobante no encontrado.');
        return $row;
    }

    public function revisarComprobante(int $id, int $usuarioId, string $resultado, ?string $motivo): array
    {
        $resultado = strtoupper($resultado);
        if (!in_array($resultado, ['VALIDADO','OBSERVADO'], true)) {
            throw ValidationException::withMessages(['resultado' => 'Resultado no válido.']);
        }
        if ($resultado === 'OBSERVADO' && trim((string)$motivo) === '') {
            throw ValidationException::withMessages(['motivo' => 'Indique el motivo de la observación.']);
        }

        return DB::transaction(function () use ($id, $usuarioId, $resultado, $motivo) {
            $c = DB::table('siao.comprobantes_pago')->where('id_comprobante', $id)->lockForUpdate()->first();
            abort_if(!$c, 404, 'Comprobante no encontrado.');

            DB::table('siao.comprobantes_pago')->where('id_comprobante', $id)->update([
                'estado' => $resultado,
                'revisado_por_usuario_externo' => $usuarioId,
                'revisado_en' => now(),
                'motivo_observacion' => $resultado === 'OBSERVADO' ? trim((string)$motivo) : null,
            ]);

            $ins = DB::table('externo.inscripciones')->where('id_inscripcion', $c->id_inscripcion_externa)->first();
            if ($ins) {
                DB::table('siao.notificaciones')->insert([
                    'destinatario_tipo' => 'ESTUDIANTE',
                    'destinatario_id_externo' => $ins->id_estudiante,
                    'titulo' => $resultado === 'VALIDADO' ? 'Comprobante validado' : 'Comprobante observado',
                    'mensaje' => $resultado === 'VALIDADO'
                        ? 'Tu comprobante fue revisado y validado en SIAO. El estado financiero oficial se actualizará desde el sistema institucional cuando corresponda.'
                        : 'Tu comprobante requiere corrección: '.trim((string)$motivo),
                    'leida' => false,
                    'creada_en' => now(),
                ]);
            }

            return ['message' => $resultado === 'VALIDADO' ? 'Comprobante validado.' : 'Comprobante observado.', 'estado' => $resultado];
        });
    }

    public function casos(): array
    {
        $rows = DB::select(<<<'SQL'
SELECT c.*, e.nombres||' '||e.apellidos AS estudiante, p.nombre AS programa,
       COALESCE(pr.saldo,0) AS saldo, COALESCE(pr.estado,'SIN_DATOS') AS estado_pago,
       pr.proximo_vencimiento
FROM siao.casos_financieros c
JOIN externo.inscripciones i ON i.id_inscripcion=c.id_inscripcion_externa
JOIN externo.estudiantes e ON e.id_estudiante=i.id_estudiante
JOIN externo.programas p ON p.id_programa=i.id_programa
LEFT JOIN externo.pagos_resumen pr ON pr.id_inscripcion=i.id_inscripcion
ORDER BY CASE c.prioridad WHEN 'CRITICA' THEN 1 WHEN 'ALTA' THEN 2 WHEN 'MEDIA' THEN 3 ELSE 4 END, c.creado_en DESC
SQL);
        return array_map(fn($r) => (array)$r, $rows);
    }

    public function actualizarCaso(int $id, int $usuarioId, string $estado): array
    {
        $estado = strtoupper($estado);
        if (!in_array($estado, ['PENDIENTE','EN_REVISION','REVISADO','RESUELTO'], true)) {
            throw ValidationException::withMessages(['estado' => 'Estado no válido.']);
        }
        $updated = DB::table('siao.casos_financieros')->where('id_caso', $id)->update([
            'estado' => $estado,
            'responsable_usuario_externo' => $usuarioId,
            'resuelto_en' => $estado === 'RESUELTO' ? now() : null,
        ]);
        abort_if(!$updated && !DB::table('siao.casos_financieros')->where('id_caso',$id)->exists(), 404, 'Caso no encontrado.');
        return ['message' => 'Caso actualizado.', 'estado' => $estado];
    }

    public function alertas(): array
    {
        $alerts = [];
        foreach ($this->estadoFinanciero() as $r) {
            $estado = strtoupper((string)$r['estado_pago']);
            if ($estado === 'VENCIDO') {
                $alerts[] = ['tipo'=>'PAGO_VENCIDO','severidad'=>'CRITICA','estudiante'=>$r['estudiante'],'programa'=>$r['programa'],'detalle'=>'Saldo vencido: Bs '.number_format((float)$r['saldo'],2,'.',',').'','id_inscripcion'=>$r['id_inscripcion']];
            } elseif ($estado === 'PARCIAL') {
                $v = $r['proximo_vencimiento'] ? strtotime((string)$r['proximo_vencimiento']) : false;
                $sev = ($v && $v < strtotime('today')) ? 'ALTA' : 'MEDIA';
                $alerts[] = ['tipo'=>'SALDO_PENDIENTE','severidad'=>$sev,'estudiante'=>$r['estudiante'],'programa'=>$r['programa'],'detalle'=>'Saldo pendiente: Bs '.number_format((float)$r['saldo'],2,'.',',').'','id_inscripcion'=>$r['id_inscripcion']];
            }
        }
        foreach ($this->comprobantes() as $c) {
            if ($c['estado'] === 'EN_REVISION') {
                $alerts[] = ['tipo'=>'COMPROBANTE','severidad'=>'ALTA','estudiante'=>$c['estudiante'],'programa'=>$c['programa'],'detalle'=>'Comprobante pendiente de revisión.','id_inscripcion'=>$c['id_inscripcion_externa'],'id_comprobante'=>$c['id_comprobante']];
            }
        }
        $rank=['CRITICA'=>1,'ALTA'=>2,'MEDIA'=>3,'BAJA'=>4];
        usort($alerts, fn($a,$b)=>($rank[$a['severidad']]??9)<=>($rank[$b['severidad']]??9));
        return $alerts;
    }

    public function riesgos(): array
    {
        return array_values(array_map(function($r){
            $saldo=(float)$r['saldo']; $estado=strtoupper((string)$r['estado_pago']);
            $nivel=$estado==='VENCIDO'?'CRITICO':($saldo>0?'MEDIO':'BAJO');
            return [...$r,'nivel_riesgo'=>$nivel];
        }, $this->estadoFinanciero()));
    }
}
