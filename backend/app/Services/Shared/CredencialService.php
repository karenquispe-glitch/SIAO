<?php
namespace App\Services\Shared;
use Illuminate\Support\Facades\DB;
class CredencialService{
 public function solicitar(int $inscripcionId,int $usuarioId){return DB::transaction(function()use($inscripcionId,$usuarioId){$exists=DB::table('siao.solicitudes_credenciales')->where('id_inscripcion_externa',$inscripcionId)->first();if($exists)return $exists; $id=DB::table('siao.solicitudes_credenciales')->insertGetId(['id_inscripcion_externa'=>$inscripcionId,'solicitado_por_usuario_externo'=>$usuarioId,'estado'=>'PENDIENTE','fecha_solicitud'=>now()],'id_solicitud');return DB::table('siao.solicitudes_credenciales')->where('id_solicitud',$id)->first();});}
 public function pendientes(){return DB::table('siao.solicitudes_credenciales as s')->join('externo.inscripciones as i','i.id_inscripcion','=','s.id_inscripcion_externa')->join('externo.estudiantes as e','e.id_estudiante','=','i.id_estudiante')->join('externo.programas as p','p.id_programa','=','i.id_programa')->select('s.*',DB::raw("e.nombres||' '||e.apellidos as estudiante"),'p.nombre as programa')->orderByDesc('s.fecha_solicitud')->get();}
 public function marcarEnviado(int $solicitudId,int $usuarioId){DB::table('siao.solicitudes_credenciales')->where('id_solicitud',$solicitudId)->update(['estado'=>'ENVIADO','atendido_por_usuario_externo'=>$usuarioId,'fecha_envio'=>now()]);return DB::table('siao.solicitudes_credenciales')->where('id_solicitud',$solicitudId)->first();}
}
