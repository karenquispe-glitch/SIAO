<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Services\Marketing\InscripcionService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class InscripcionController extends Controller
{
    public function index(Request $request, InscripcionService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->delUsuario((int) $auth['id_externo']));
    }

    public function catalogos(Request $request, InscripcionService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        $sedeId = (int) ($auth['user']['active_sede'] ?? 0);
        return response()->json($service->catalogos($sedeId));
    }

    public function store(Request $request, InscripcionService $service)
    {
        $data = $request->validate([
            'nombres' => ['required', 'string', 'max:100'],
            'apellidos' => ['required', 'string', 'max:120'],
            'ci' => ['nullable', 'string', 'max:40'],
            'correo' => ['nullable', 'email', 'max:160'],
            'telefono' => ['required', 'string', 'max:40'],
            'id_programa_externo' => ['required', 'integer'],
            'fecha_registro' => ['required', 'date'],
            'procedencia' => ['required', Rule::in(InscripcionService::PROCEDENCIAS)],
            'canal' => ['required', Rule::in(InscripcionService::CANALES)],
            'observacion_inicial' => ['nullable', 'string', 'max:2000'],
        ]);

        $auth = $request->attributes->get('siao_auth');
        $sedeId = (int) ($auth['user']['active_sede'] ?? 0);

        $registro = $service->crear((int) $auth['id_externo'], $sedeId, $data);

        return response()->json([
            'message' => 'Inscripción registrada en SIAO.',
            'registro' => $registro,
        ], 201);
    }

    public function resultados(Request $request, InscripcionService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->resultados((int) $auth['id_externo']));
    }
}
