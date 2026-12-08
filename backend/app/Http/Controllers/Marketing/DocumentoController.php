<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Services\Marketing\DocumentoService;
use Illuminate\Http\Request;

class DocumentoController extends Controller
{
    public function index(string $origen, int $id, Request $request, DocumentoService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->porRegistro($origen, $id, (int) $auth['id_externo']));
    }

    public function upload(string $origen, int $id, int $requisitoId, Request $request, DocumentoService $service)
    {
        $request->validate([
            'archivo' => ['required', 'file', 'max:10240'],
        ]);

        $auth = $request->attributes->get('siao_auth');

        return response()->json($service->subir(
            $origen,
            $id,
            $requisitoId,
            (int) $auth['id_externo'],
            $request->file('archivo')
        ));
    }

    public function enviarRevision(string $origen, int $id, Request $request, DocumentoService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->enviarRevision($origen, $id, (int) $auth['id_externo']));
    }
}
