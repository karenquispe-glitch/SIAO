<?php

namespace App\Http\Controllers\Sistemas;

use App\Http\Controllers\Controller;
use App\Services\Shared\CredencialService;
use App\Services\Sistemas\SistemasService;
use Illuminate\Http\Request;

class SistemasController extends Controller
{
    public function resumen(SistemasService $service)
    {
        return response()->json($service->resumen());
    }

    public function credenciales(SistemasService $service, CredencialService $credenciales)
    {
        return response()->json($service->credenciales($credenciales));
    }

    public function enviarCredencial(int $id, Request $request, CredencialService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->marcarEnviado($id, (int) $auth['id_externo']));
    }

    public function rechazarCredencial(int $id, Request $request, CredencialService $service)
    {
        $data = $request->validate(['motivo' => ['required', 'string', 'max:1000']]);
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->rechazar($id, (int) $auth['id_externo'], $data['motivo']));
    }
}
