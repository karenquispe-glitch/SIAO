<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Services\Shared\CredencialService;
use Illuminate\Http\Request;

class CredencialController extends Controller
{
    public function store(string $origen, int $id, Request $request, CredencialService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->solicitar($origen, $id, (int) $auth['id_externo']));
    }

    // Compatibilidad con la ruta anterior para inscripciones oficiales.
    public function storeExterna(int $id, Request $request, CredencialService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->solicitar('EXTERNA', $id, (int) $auth['id_externo']));
    }
}
