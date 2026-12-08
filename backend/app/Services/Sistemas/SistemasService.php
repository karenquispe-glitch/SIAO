<?php

namespace App\Services\Sistemas;

use App\Services\Shared\CredencialService;
use Illuminate\Support\Facades\DB;

class SistemasService
{
    public function resumen(): array
    {
        $pendientes = DB::table('siao.solicitudes_credenciales')
            ->whereRaw("UPPER(estado) IN ('PENDIENTE','SOLICITADO','SOLICITADA')")
            ->count();

        $casos = DB::table('siao.seguimiento_casos')
            ->where('area_actual', 'SISTEMAS')
            ->whereIn('estado', ['ABIERTO','EN_PROCESO','DERIVADO']);

        $resueltosHoy = DB::table('siao.seguimiento_casos')
            ->where('estado', 'RESUELTO')
            ->whereDate('cerrado_en', now()->toDateString())
            ->count();

        $config = DB::table('siao.seguimiento_configuracion')->where('id_config', 1)->first();
        $minutos = (int) ($config->alerta_media_minutos ?? 120);
        $demorados = (clone $casos)->where('ultima_actividad_en', '<=', now()->subMinutes($minutos))->count();

        return [
            'credenciales_pendientes' => $pendientes,
            'casos_soporte_abiertos' => (clone $casos)->count(),
            'casos_demorados' => $demorados,
            'resueltos_hoy' => $resueltosHoy,
        ];
    }

    public function credenciales(CredencialService $service): array
    {
        return collect($service->pendientes())->map(fn ($row) => (array) $row)->all();
    }
}
