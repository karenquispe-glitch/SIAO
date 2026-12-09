<?php
namespace App\Http\Controllers\Coordinacion;

use App\Http\Controllers\Controller;
use App\Services\Coordinacion\RadarService;
use App\Services\Coordinacion\RadarIntelligenceService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class RadarController extends Controller
{
    private function user(Request $r): int{return (int)$r->attributes->get('siao_auth')['id_externo'];}
    public function index(RadarService $s){return response()->json($s->listar());}
    public function store(Request $r,RadarService $s){$d=$r->validate([
        'nombre_sugerido'=>['required','string','max:220'],'area'=>['nullable','string','max:120'],'tipo_programa'=>['nullable','string','max:60'],
        'tendencia'=>['nullable','string','max:30'],'demanda_estimada'=>['nullable','integer','min:0','max:100'],'competencia_estimada'=>['nullable','integer','min:0','max:100'],
        'afinidad_institucional'=>['nullable','integer','min:0','max:100'],'oportunidad'=>['nullable','integer','min:0','max:100'],'justificacion'=>['nullable','string','max:4000'],
        'fuentes_resumen'=>['nullable','string','max:4000'],'id_conversacion'=>['nullable','integer'],
    ]);return response()->json(['message'=>'Propuesta guardada para evaluación.','propuesta'=>$s->guardar($this->user($r),$d)],201);}
    public function estado(Request $r,int $id,RadarService $s){$d=$r->validate(['estado'=>['required',Rule::in(['EN_ANALISIS','INVESTIGAR','PRESENTAR_GERENCIA','APROBADO_EVALUACION','DESCARTADO'])]]);return response()->json($s->cambiarEstado($id,$d['estado']));}
    public function conversaciones(Request $r,RadarIntelligenceService $s){return response()->json($s->conversaciones($this->user($r)));}
    public function mensajes(Request $r,int $id,RadarIntelligenceService $s){return response()->json($s->mensajes($this->user($r),$id));}
    public function chat(Request $r,RadarIntelligenceService $s){$d=$r->validate(['message'=>['required','string','max:6000'],'id_conversacion'=>['nullable','integer']]);return response()->json($s->conversar($this->user($r),$d['message'],$d['id_conversacion'] ?? null));}
}
