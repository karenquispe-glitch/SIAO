<?php

namespace App\Http\Controllers\Gerencia;

use App\Http\Controllers\Controller;
use App\Services\Gerencia\GerenciaService;
use Illuminate\Http\Request;

class GerenciaController extends Controller
{
    public function resumen(GerenciaService $service)
    {
        return response()->json($service->resumen());
    }

    public function indicadores(Request $request, GerenciaService $service)
    {
        return response()->json($service->indicadores([
            'programa' => $request->query('programa'),
            'desde' => $request->query('desde'),
            'hasta' => $request->query('hasta'),
        ]));
    }

    public function cuellos(GerenciaService $service)
    {
        return response()->json($service->cuellos());
    }

    public function alertas(GerenciaService $service)
    {
        return response()->json($service->alertas());
    }

    public function riesgos(GerenciaService $service)
    {
        return response()->json($service->riesgos());
    }
}
