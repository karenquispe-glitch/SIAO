<?php

namespace App\Http\Controllers\Coordinacion;

use App\Http\Controllers\Controller;
use App\Services\Coordinacion\CoordinacionAcademicaService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CoordinacionController extends Controller
{
    private function auth(Request $r): array{return $r->attributes->get('siao_auth');}
    private function user(Request $r): int{return (int)$this->auth($r)['id_externo'];}
    private function sede(Request $r): int{return (int)($this->auth($r)['user']['active_sede'] ?? 0);}

    public function inicio(Request $r,CoordinacionAcademicaService $s){return response()->json($s->inicio($this->sede($r)));}
    public function programas(Request $r,CoordinacionAcademicaService $s){return response()->json($s->programasModulos($this->sede($r)));}
    public function solicitarUsuario(Request $r,CoordinacionAcademicaService $s){$d=$r->validate([
        'id_programa_externo'=>['required','integer'],'id_modulo_externo'=>['required','integer'],'id_docente_externo'=>['nullable','integer'],
        'docente_nombre'=>['nullable','string','max:180'],'docente_correo'=>['nullable','email','max:180'],'plataforma'=>['nullable','string','max:80'],'observacion'=>['nullable','string','max:1500'],
    ]);return response()->json(['message'=>'Solicitud enviada a Sistemas.','solicitud'=>$s->solicitarUsuarioDocente($this->user($r),$d)],201);}
    public function entregarUsuario(Request $r,int $id,CoordinacionAcademicaService $s){return response()->json(['message'=>'Credenciales marcadas como enviadas al docente.','solicitud'=>$s->marcarUsuarioEntregado($this->user($r),$id)]);}
    public function control(Request $r,CoordinacionAcademicaService $s){return response()->json($s->control($this->sede($r)));}
    public function guardarControl(Request $r,int $idModulo,CoordinacionAcademicaService $s){$d=$r->validate([
        'estado_ejecucion'=>['required',Rule::in(['PROGRAMADO','EN_CURSO','PAUSADO','FINALIZADO'])],
        'clases_planificadas'=>['nullable','integer','min:0','max:999'],'clases_realizadas'=>['required','integer','min:0','max:999'],
        'notas_estado'=>['required',Rule::in(['NO_APLICA','PENDIENTE','COMPLETO'])],
        'grabaciones_estado'=>['required',Rule::in(['NO_APLICA','PENDIENTE','COMPLETO'])],
        'formularios_estado'=>['required',Rule::in(['NO_APLICA','PENDIENTE','COMPLETO'])],
        'observacion'=>['nullable','string','max:2500'],
    ]);return response()->json(['message'=>'Control académico actualizado.','control'=>$s->guardarControl($this->user($r),$idModulo,$d)]);}
    public function incidencias(Request $r,CoordinacionAcademicaService $s){return response()->json($s->incidencias($this->sede($r)));}
    public function crearIncidencia(Request $r,CoordinacionAcademicaService $s){$d=$r->validate([
        'id_programa_externo'=>['required','integer'],'id_modulo_externo'=>['nullable','integer'],'tipo'=>['required','string','max:100'],
        'descripcion'=>['required','string','max:3000'],'severidad'=>['required',Rule::in(['BAJA','MEDIA','ALTA','CRITICA'])],
    ]);return response()->json(['message'=>'Incidencia registrada.','incidencia'=>$s->crearIncidencia($this->user($r),$d)],201);}
    public function actualizarIncidencia(Request $r,int $id,CoordinacionAcademicaService $s){$d=$r->validate([
        'estado'=>['nullable',Rule::in(['ABIERTA','EN_GESTION','DERIVADA','RESUELTA'])],'area_destino'=>['nullable','string','max:60'],
        'responsable_usuario_externo'=>['nullable','integer'],'solucion'=>['nullable','string','max:3000'],
    ]);return response()->json(['message'=>'Incidencia actualizada.','incidencia'=>$s->actualizarIncidencia($this->user($r),$id,$d)]);}
    public function alertas(Request $r,CoordinacionAcademicaService $s){return response()->json($s->alertas($this->sede($r)));}
}
