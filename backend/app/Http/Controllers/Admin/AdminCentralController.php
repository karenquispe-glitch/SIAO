<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\AdminCentralService;
use Illuminate\Http\Request;

class AdminCentralController extends Controller
{
    private function actor(Request $request): int
    {
        $auth = $request->attributes->get('siao_auth');
        return (int) ($auth['id_externo'] ?? 0);
    }

    public function resumen(AdminCentralService $s) { return response()->json($s->resumen()); }
    public function usuarios(AdminCentralService $s) { return response()->json($s->usuarios()); }

    public function cambiarAcceso(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['activo' => ['required','boolean']]);
        return response()->json($s->cambiarAccesoUsuario($id, (bool) $data['activo'], $this->actor($request)));
    }

    public function cambiarRolUsuario(int $id, string $codigo, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['activo' => ['required','boolean']]);
        return response()->json($s->asignarRol($id, $codigo, (bool) $data['activo'], $this->actor($request)));
    }

    public function roles(AdminCentralService $s) { return response()->json($s->roles()); }

    public function cambiarEstadoRol(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['activo' => ['required','boolean']]);
        return response()->json($s->cambiarEstadoRol($id, (bool) $data['activo'], $this->actor($request)));
    }

    public function programas(AdminCentralService $s) { return response()->json($s->programas()); }
    public function catalogoRequisitos(AdminCentralService $s) { return response()->json($s->catalogoRequisitos()); }

    public function agregarRequisito(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'id_requisito' => ['required','integer'],
            'obligatorio' => ['nullable','boolean'],
            'requiere_archivo' => ['nullable','boolean'],
            'formatos_permitidos' => ['nullable','string','max:120'],
            'instrucciones' => ['nullable','string','max:2000'],
            'requiere_revision' => ['nullable','boolean'],
            'orden' => ['nullable','integer','min:1','max:999'],
        ]);
        return response()->json($s->agregarRequisitoPrograma($id, $data, $this->actor($request)));
    }

    public function actualizarRequisito(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'obligatorio' => ['sometimes','boolean'],
            'requiere_archivo' => ['sometimes','boolean'],
            'formatos_permitidos' => ['sometimes','nullable','string','max:120'],
            'instrucciones' => ['sometimes','nullable','string','max:2000'],
            'requiere_revision' => ['sometimes','boolean'],
            'orden' => ['sometimes','integer','min:1','max:999'],
            'activo' => ['sometimes','boolean'],
        ]);
        return response()->json($s->actualizarRequisitoPrograma($id, $data, $this->actor($request)));
    }

    public function reglas(AdminCentralService $s) { return response()->json($s->reglas()); }

    public function guardarReglas(Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'alerta_media_minutos' => ['required','integer','min:1'],
            'alerta_alta_minutos' => ['required','integer','min:1'],
            'alerta_critica_minutos' => ['required','integer','min:1'],
        ]);
        return response()->json($s->actualizarReglas($data, $this->actor($request)));
    }

    public function articulos(AdminCentralService $s) { return response()->json($s->articulos()); }

    public function crearArticulo(Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'titulo' => ['required','string','max:220'],
            'categoria' => ['required','string','max:100'],
            'contenido' => ['required','string','max:20000'],
        ]);
        return response()->json($s->crearArticulo($data, $this->actor($request)), 201);
    }

    public function actualizarArticulo(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'titulo' => ['sometimes','required','string','max:220'],
            'categoria' => ['sometimes','required','string','max:100'],
            'contenido' => ['sometimes','required','string','max:20000'],
            'activo' => ['sometimes','boolean'],
        ]);
        return response()->json($s->actualizarArticulo($id, $data, $this->actor($request)));
    }

    public function integraciones(AdminCentralService $s) { return response()->json($s->integraciones()); }
    public function probarIntegracion(string $codigo, AdminCentralService $s) { return response()->json($s->probarIntegracion($codigo)); }

    public function auditoria(Request $request, AdminCentralService $s)
    {
        return response()->json($s->auditoria((int) $request->query('limit', 200)));
    }

    public function configuracion(AdminCentralService $s) { return response()->json($s->configuracion()); }

    public function guardarConfiguracion(Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'items' => ['required','array'],
            'items.*.clave' => ['required','string','max:100'],
            'items.*.valor' => ['nullable','string','max:5000'],
        ]);
        return response()->json($s->actualizarConfiguracion($data['items'], $this->actor($request)));
    }
}
