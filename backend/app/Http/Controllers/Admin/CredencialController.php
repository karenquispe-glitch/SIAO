<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Shared\CredencialService;
use Illuminate\Http\Request;

class CredencialController extends Controller
{
    public function index(CredencialService $service)
    {
        return response()->json($service->pendientes());
    }

    public function enviar(int $id, Request $request, CredencialService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->marcarEnviado($id, (int) $auth['id_externo']));
    }

    public function rechazar(int $id, Request $request, CredencialService $service)
    {
        $data = $request->validate(['motivo' => ['required', 'string', 'max:1000']]);
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->rechazar($id, (int) $auth['id_externo'], $data['motivo']));
    }
}
