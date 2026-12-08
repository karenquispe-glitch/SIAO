<?php

namespace App\Http\Controllers\Seguimientos;

use App\Http\Controllers\Controller;
use App\Services\Seguimientos\SeguimientoService;
use Illuminate\Http\Request;

class SeguimientoController extends Controller
{
    private function auth(Request $request): array
    {
        return $request->attributes->get('siao_auth');
    }

    private function ensureInternal(Request $request): void
    {
        $auth = $this->auth($request);
        abort_if(($auth['tipo_usuario'] ?? null) !== 'USUARIO', 403, 'Seguimientos internos no disponibles para el portal estudiante.');
    }

    public function personas(Request $request, SeguimientoService $service)
    {
        $this->ensureInternal($request);
        return response()->json($service->personas((string) $request->query('q', '')));
    }

    public function responsables(Request $request, SeguimientoService $service)
    {
        $this->ensureInternal($request);
        $request->validate(['area' => ['required','string','max:60']]);
        return response()->json($service->responsables((string) $request->query('area')));
    }

    public function index(Request $request, SeguimientoService $service)
    {
        $data = $request->validate([
            'area' => ['required','string','max:60'],
            'estado' => ['nullable','string','max:30'],
            'area_actual' => ['nullable','string','max:60'],
            'q' => ['nullable','string','max:120'],
        ]);
        return response()->json($service->listar($this->auth($request), $data['area'], $data));
    }

    public function resumen(Request $request, SeguimientoService $service)
    {
        $request->validate(['area' => ['required','string','max:60']]);
        return response()->json($service->resumen($this->auth($request), (string) $request->query('area')));
    }

    public function show(int $id, Request $request, SeguimientoService $service)
    {
        $request->validate(['area' => ['required','string','max:60']]);
        return response()->json($service->detalle($this->auth($request), (string) $request->query('area'), $id));
    }

    public function store(Request $request, SeguimientoService $service)
    {
        $data = $request->validate([
            'area' => ['required','string','max:60'],
            'origen' => ['required','in:EXTERNA,PROVISIONAL'],
            'id_referencia' => ['required','integer','min:1'],
            'asunto' => ['required','string','max:220'],
            'canal' => ['nullable','string','max:60'],
            'observacion' => ['required','string','max:5000'],
            'proxima_fecha' => ['nullable','date'],
            'prioridad' => ['nullable','in:NORMAL,ALTA,CRITICA'],
        ]);
        return response()->json($service->crear($this->auth($request), $data['area'], $data), 201);
    }

    public function continuar(int $id, Request $request, SeguimientoService $service)
    {
        $data = $request->validate([
            'area' => ['required','string','max:60'],
            'canal' => ['nullable','string','max:60'],
            'observacion' => ['required','string','max:5000'],
            'proxima_fecha' => ['nullable','date'],
        ]);
        return response()->json($service->continuar($this->auth($request), $data['area'], $id, $data));
    }

    public function derivar(int $id, Request $request, SeguimientoService $service)
    {
        $data = $request->validate([
            'area' => ['required','string','max:60'],
            'area_destino' => ['required','string','max:60'],
            'responsable_destino_externo' => ['nullable','integer','min:1'],
            'canal' => ['nullable','string','max:60'],
            'observacion' => ['required','string','max:5000'],
            'proxima_fecha' => ['nullable','date'],
        ]);
        return response()->json($service->derivar($this->auth($request), $data['area'], $id, $data));
    }

    public function resolver(int $id, Request $request, SeguimientoService $service)
    {
        $data = $request->validate([
            'area' => ['required','string','max:60'],
            'canal' => ['nullable','string','max:60'],
            'observacion' => ['required','string','max:5000'],
        ]);
        return response()->json($service->resolver($this->auth($request), $data['area'], $id, $data));
    }
}
