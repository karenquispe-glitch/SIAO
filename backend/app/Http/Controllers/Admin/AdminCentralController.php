<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\Admin\AdminCentralService;
use App\Services\Automation\AutomaticRuleService;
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



    public function habilitarAccesoUsuario(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['password' => ['required','string','min:8','max:200']]);
        return response()->json($s->habilitarAccesoUsuario($id, $data['password'], $this->actor($request)));
    }

    public function establecerRolPrincipal(int $id, string $codigo, Request $request, AdminCentralService $s)
    {
        return response()->json($s->establecerRolPrincipal($id, $codigo, $this->actor($request)));
    }

    public function permisosRol(int $id, AdminCentralService $s)
    {
        return response()->json($s->permisosRol($id));
    }

    public function guardarPermisosRol(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'permisos' => ['required','array'],
            'permisos.*' => ['string','max:140'],
        ]);
        return response()->json($s->actualizarPermisosRol($id, $data['permisos'], $this->actor($request)));
    }

    public function estudiantes(AdminCentralService $s)
    {
        return response()->json($s->estudiantes());
    }

    public function habilitarEstudiante(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['password' => ['required','string','min:8','max:200']]);
        return response()->json($s->habilitarEstudiante($id, $data['password'], $this->actor($request)));
    }

    public function cambiarAccesoEstudiante(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate(['activo' => ['required','boolean']]);
        return response()->json($s->cambiarAccesoEstudiante($id, (bool) $data['activo'], $this->actor($request)));
    }

    public function programas(AdminCentralService $s) { return response()->json($s->programas()); }
    public function catalogoRequisitos(AdminCentralService $s) { return response()->json($s->catalogoRequisitos()); }

    public function crearCatalogoRequisito(Request $request, AdminCentralService $s)
    {
        $data=$request->validate(['nombre'=>['required','string','max:180'],'descripcion'=>['nullable','string','max:2000']]);
        return response()->json($s->crearCatalogoRequisito($data,$this->actor($request)),201);
    }

    public function actualizarCatalogoRequisito(int $id, Request $request, AdminCentralService $s)
    {
        $data=$request->validate([
            'nombre'=>['sometimes','required','string','max:180'],
            'descripcion'=>['sometimes','nullable','string','max:2000'],
            'activo'=>['sometimes','boolean'],
        ]);
        return response()->json($s->actualizarCatalogoRequisito($id,$data,$this->actor($request)));
    }

    public function plantillasRequisitos(AdminCentralService $s) { return response()->json($s->plantillasRequisitos()); }
    public function detallePlantillaRequisitos(int $id, AdminCentralService $s) { return response()->json($s->detallePlantillaRequisitos($id)); }

    public function crearPlantillaRequisitos(Request $request, AdminCentralService $s)
    {
        $data=$this->validarPlantilla($request);
        return response()->json($s->crearPlantillaRequisitos($data,$this->actor($request)),201);
    }

    public function actualizarPlantillaRequisitos(int $id, Request $request, AdminCentralService $s)
    {
        $data=$this->validarPlantilla($request,true);
        return response()->json($s->actualizarPlantillaRequisitos($id,$data,$this->actor($request)));
    }

    public function duplicarPlantillaRequisitos(int $id, Request $request, AdminCentralService $s)
    {
        $data=$request->validate(['nombre'=>['required','string','max:180']]);
        return response()->json($s->duplicarPlantillaRequisitos($id,$data['nombre'],$this->actor($request)),201);
    }

    public function asignarPlantillaRequisitos(int $id, Request $request, AdminCentralService $s)
    {
        $data=$request->validate(['programas'=>['required','array','min:1'],'programas.*'=>['integer']]);
        return response()->json($s->asignarPlantillaRequisitos($id,$data['programas'],$this->actor($request)));
    }

    public function desasignarPlantillaPrograma(int $id, int $programa, Request $request, AdminCentralService $s)
    {
        return response()->json($s->desasignarPlantillaPrograma($id,$programa,$this->actor($request)));
    }

    private function validarPlantilla(Request $request, bool $update=false): array
    {
        $nameRule=$update ? ['sometimes','required','string','max:180'] : ['required','string','max:180'];
        return $request->validate([
            'nombre'=>$nameRule,
            'descripcion'=>['nullable','string','max:2000'],
            'activo'=>['sometimes','boolean'],
            'sincronizar_programas'=>['sometimes','boolean'],
            'requisitos'=>['sometimes','array'],
            'requisitos.*.id_requisito'=>['required','integer'],
            'requisitos.*.obligatorio'=>['sometimes','boolean'],
            'requisitos.*.critico'=>['sometimes','boolean'],
            'requisitos.*.requiere_archivo'=>['sometimes','boolean'],
            'requisitos.*.formatos_permitidos'=>['nullable','string','max:120'],
            'requisitos.*.instrucciones'=>['nullable','string','max:2000'],
            'requisitos.*.requiere_revision'=>['sometimes','boolean'],
            'requisitos.*.orden'=>['sometimes','integer','min:1','max:999'],
        ]);
    }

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

    public function reglas(AutomaticRuleService $s) { return response()->json($s->reglas()); }

    public function guardarReglas(Request $request, AutomaticRuleService $s)
    {
        $data = $request->validate([
            'reglas' => ['required','array','min:1'],
            'reglas.*.codigo' => ['required','string','max:60'],
            'reglas.*.activo' => ['required','boolean'],
            'reglas.*.aviso_minutos' => ['required','integer','min:0'],
            'reglas.*.alta_minutos' => ['nullable','integer','min:1'],
            'reglas.*.critica_minutos' => ['nullable','integer','min:1'],
        ]);
        return response()->json($s->actualizar($data['reglas'], $this->actor($request)));
    }

    public function ejecutarReglas(Request $request, AutomaticRuleService $s)
    {
        return response()->json([
            'message' => 'Motor de reglas ejecutado correctamente.',
            'resumen' => $s->ejecutar($this->actor($request), 'MANUAL_ADMIN'),
        ]);
    }

    public function articulos(AdminCentralService $s) { return response()->json($s->articulos()); }

    public function crearArticulo(Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'titulo' => ['required','string','max:220'],
            'categoria' => ['required','string','max:100'],
            'contenido' => ['required','string','max:20000'],
            'palabras_clave' => ['nullable','string','max:1000'],
            'roles_visibles' => ['nullable','array','min:1'],
            'roles_visibles.*' => ['string','max:40'],
            'activo' => ['nullable','boolean'],
        ]);
        return response()->json($s->crearArticulo($data, $this->actor($request)), 201);
    }

    public function actualizarArticulo(int $id, Request $request, AdminCentralService $s)
    {
        $data = $request->validate([
            'titulo' => ['sometimes','required','string','max:220'],
            'categoria' => ['sometimes','required','string','max:100'],
            'contenido' => ['sometimes','required','string','max:20000'],
            'palabras_clave' => ['sometimes','nullable','string','max:1000'],
            'roles_visibles' => ['sometimes','array','min:1'],
            'roles_visibles.*' => ['string','max:40'],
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
