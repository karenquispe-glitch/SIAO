<?php
namespace App\Services\Shared;
use Illuminate\Support\Facades\DB;
class InscripcionQueryService {
    public function resumenBase(){
        return DB::table('siao.v_inscripciones_resumen as v')
            ->leftJoin('siao.v_estado_documental as d','d.id_inscripcion','=','v.id_inscripcion')
            ->select('v.*','d.requisitos_obligatorios','d.validados','d.observados','d.pendientes_revision','d.faltantes');
    }
    public function detalleDocumental(int $inscripcionId){
        return DB::table('externo.inscripciones as i')
          ->join('siao.requisitos_programa as rp',function($j){$j->on('rp.id_programa_externo','=','i.id_programa')->where('rp.activo',true);})
          ->join('siao.catalogo_requisitos as cr','cr.id_requisito','=','rp.id_requisito')
          ->leftJoin('siao.documentos as d',function($j){$j->on('d.id_inscripcion_externa','=','i.id_inscripcion')->on('d.id_requisito_programa','=','rp.id_requisito_programa');})
          ->leftJoinSub(DB::table('siao.versiones_documento')->selectRaw('DISTINCT ON (id_documento) id_documento,id_version,numero_version,nombre_archivo,cargado_en')->orderBy('id_documento')->orderByDesc('numero_version'),'v','v.id_documento','=','d.id_documento')
          ->leftJoinSub(DB::table('siao.revisiones_documento')->selectRaw('DISTINCT ON (id_version) id_version,resultado,observacion,revisado_en')->orderBy('id_version')->orderByDesc('revisado_en'),'rv','rv.id_version','=','v.id_version')
          ->where('i.id_inscripcion',$inscripcionId)
          ->orderBy('rp.orden')
          ->select('rp.id_requisito_programa','cr.nombre as requisito','rp.obligatorio','rp.requiere_archivo','rp.formatos_permitidos','rp.instrucciones','rp.requiere_revision','d.id_documento',DB::raw("COALESCE(d.estado,'FALTANTE') as estado"),'v.id_version','v.numero_version','v.nombre_archivo','rv.observacion')->get();
    }
}
