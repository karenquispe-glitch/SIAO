<?php

namespace App\Services\Portal;

use App\Services\Shared\CredencialService;
use App\Services\Shared\InscripcionQueryService;
use Illuminate\Support\Facades\DB;

class PortalService
{
    public function __construct(
        private InscripcionQueryService $query,
        private CredencialService $credenciales
    ) {}

    public function estudiante(int $estudianteId): array
    {
        $ins = DB::table('externo.inscripciones')
            ->where('id_estudiante', $estudianteId)
            ->orderByDesc('fecha_inscripcion')
            ->first();

        if (!$ins) {
            return [
                'inscripcion' => null,
                'documentacion' => null,
                'documentos' => [],
                'accesos' => null,
                'avisos' => [],
            ];
        }

        return [
            'inscripcion' => $this->query->resumenBase()->where('v.id_inscripcion', $ins->id_inscripcion)->first(),
            'documentacion' => DB::table('siao.v_estado_documental')->where('id_inscripcion', $ins->id_inscripcion)->first(),
            'documentos' => $this->query->detalleDocumental($ins->id_inscripcion),
            'accesos' => $this->credenciales->deInscripcion((int) $ins->id_inscripcion),
            'avisos' => DB::table('siao.notificaciones')
                ->where('destinatario_tipo', 'ESTUDIANTE')
                ->where('destinatario_id_externo', $estudianteId)
                ->orderByDesc('creada_en')
                ->get(),
        ];
    }
}
