<?php

namespace App\Services\Automation;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AutomaticRuleService
{
    public const CODES = ['SEGUIMIENTO_VENCIDO','DOCUMENTO_OBSERVADO','CREDENCIAL_PENDIENTE','EXPEDIENTE_DETENIDO'];

    public function reglas(): array
    {
        return DB::table('siao.reglas_automaticas')
            ->whereIn('codigo', self::CODES)
            ->orderByRaw("CASE codigo WHEN 'SEGUIMIENTO_VENCIDO' THEN 1 WHEN 'DOCUMENTO_OBSERVADO' THEN 2 WHEN 'CREDENCIAL_PENDIENTE' THEN 3 ELSE 4 END")
            ->get()->map(fn ($r) => (array) $r)->all();
    }

    public function actualizar(array $reglas, int $actorId): array
    {
        $permitidos = array_flip(self::CODES);
        DB::transaction(function () use ($reglas, $actorId, $permitidos) {
            foreach ($reglas as $r) {
                $codigo = strtoupper((string) ($r['codigo'] ?? ''));
                if (!isset($permitidos[$codigo])) continue;
                $aviso = max(0, (int) ($r['aviso_minutos'] ?? 0));
                $alta = isset($r['alta_minutos']) && $r['alta_minutos'] !== '' && $r['alta_minutos'] !== null ? (int) $r['alta_minutos'] : null;
                $critica = isset($r['critica_minutos']) && $r['critica_minutos'] !== '' && $r['critica_minutos'] !== null ? (int) $r['critica_minutos'] : null;
                if ($alta !== null && $alta <= $aviso) throw ValidationException::withMessages(['reglas' => "{$codigo}: el escalamiento ALTO debe ser posterior al primer aviso."]);
                if ($critica !== null && ($critica <= $aviso || ($alta !== null && $critica <= $alta))) throw ValidationException::withMessages(['reglas' => "{$codigo}: el escalamiento CRÍTICO debe ser posterior a los umbrales anteriores."]);
                DB::table('siao.reglas_automaticas')->where('codigo', $codigo)->update([
                    'activo'=>(bool)($r['activo'] ?? true),'aviso_minutos'=>$aviso,'alta_minutos'=>$alta,'critica_minutos'=>$critica,
                    'actualizado_por_usuario_externo'=>$actorId,'actualizado_en'=>now(),
                ]);
            }
            DB::table('siao.auditoria')->insert([
                'id_usuario_externo'=>$actorId,'rol'=>'ADMIN','accion'=>'ACTUALIZAR_REGLAS_AUTOMATICAS','modulo'=>'Reglas automáticas',
                'entidad'=>'reglas_automaticas','detalle'=>json_encode(['reglas'=>array_column($reglas,'codigo')],JSON_UNESCAPED_UNICODE),'creada_en'=>now(),
            ]);
        });
        return ['message'=>'Reglas automáticas actualizadas.'];
    }

    public function ejecutar(?int $actorId = null, string $origen = 'SCHEDULER'): array
    {
        $config = collect($this->reglas())->keyBy('codigo');
        $resumen=['seguimientos'=>0,'documentos'=>0,'credenciales'=>0,'expedientes'=>0,'alertas_creadas'=>0,'alertas_actualizadas'=>0,'alertas_resueltas'=>0];
        DB::transaction(function () use ($config,&$resumen,$actorId,$origen) {
            $this->procesarOResolver($config,'SEGUIMIENTO_VENCIDO','seguimientos',fn($r)=>$this->procesarSeguimientos($r,$resumen),$resumen);
            $this->procesarOResolver($config,'DOCUMENTO_OBSERVADO','documentos',fn($r)=>$this->procesarDocumentos($r,$resumen),$resumen);
            $this->procesarOResolver($config,'CREDENCIAL_PENDIENTE','credenciales',fn($r)=>$this->procesarCredenciales($r,$resumen),$resumen);
            $this->procesarOResolver($config,'EXPEDIENTE_DETENIDO','expedientes',fn($r)=>$this->procesarExpedientes($r,$resumen),$resumen);
            foreach(self::CODES as $codigo) DB::table('siao.reglas_automaticas')->where('codigo',$codigo)->update(['ultima_ejecucion_en'=>now()]);
            DB::table('siao.auditoria')->insert([
                'id_usuario_externo'=>$actorId,'rol'=>$actorId?'ADMIN':'SISTEMA','accion'=>'EJECUTAR_REGLAS_AUTOMATICAS','modulo'=>'Reglas automáticas',
                'entidad'=>'motor_reglas','detalle'=>json_encode(['origen'=>$origen,'resumen'=>$resumen],JSON_UNESCAPED_UNICODE),'creada_en'=>now(),
            ]);
        });
        return $resumen;
    }

    private function procesarOResolver($config,string $codigo,string $clave,callable $fn,array &$resumen): void
    {
        $regla=$config->get($codigo);
        if ($regla && ($regla['activo'] ?? false)) $resumen[$clave]=$fn($regla);
        else $this->resolverTodas($codigo,$resumen);
    }

    private function procesarSeguimientos(array $regla,array &$resumen): int
    {
        $rows=DB::table('siao.seguimiento_casos as c')
            ->leftJoin('externo.inscripciones as i','i.id_inscripcion','=','c.id_inscripcion_externa')
            ->leftJoin('siao.registros_marketing as rm','rm.id_registro','=','c.id_registro_marketing')
            ->leftJoin('externo.usuarios as u','u.id_usuario','=','c.responsable_actual_externo')
            ->whereIn('c.estado',['ABIERTO','EN_PROCESO','DERIVADO'])->whereNotNull('c.proxima_fecha')
            ->where('c.proxima_fecha','<=',now()->subMinutes((int)$regla['aviso_minutos']))
            ->get(['c.id_caso','c.codigo','c.area_actual','c.responsable_actual_externo','c.proxima_fecha','c.id_inscripcion_externa','c.id_registro_marketing','u.nombre_completo as responsable',DB::raw('COALESCE(i.id_programa,rm.id_programa_externo) as id_programa_externo')]);
        $activos=[];
        foreach($rows as $r){
            $activos[]=(string)$r->id_caso;$min=$this->minutosDesde($r->proxima_fecha);$etapa=$this->etapa($min,$regla);
            $titulo='Seguimiento vencido: '.($r->codigo ?: '#'.$r->id_caso);
            $detalle="La próxima acción venció hace {$this->duracion($min)}. Área actual: {$r->area_actual}.".($r->responsable?" Responsable: {$r->responsable}.":'');
            $this->registrarAlerta($regla,'SEGUIMIENTO',(string)$r->id_caso,$etapa,$titulo,$detalle,$r->id_inscripcion_externa?:(null),$r->id_registro_marketing?:(null),$r->id_programa_externo?:(null),$r->responsable_actual_externo?:(null),(string)$r->area_actual,$resumen);
        }
        $this->resolverAusentes('SEGUIMIENTO_VENCIDO',$activos,$resumen);return count($rows);
    }

    private function procesarDocumentos(array $regla,array &$resumen): int
    {
        $rows=DB::select(<<<'SQL'
SELECT d.id_documento,d.id_inscripcion_externa,d.id_registro_marketing,
       COALESCE(i.id_programa,rm.id_programa_externo) AS id_programa_externo,
       rm.id_usuario_marketing_externo,cr.nombre AS requisito,
       COALESCE(MAX(rv.revisado_en) FILTER (WHERE rv.resultado='OBSERVADO'),d.creado_en) AS observado_desde
FROM siao.documentos d
JOIN siao.requisitos_programa rp ON rp.id_requisito_programa=d.id_requisito_programa
JOIN siao.catalogo_requisitos cr ON cr.id_requisito=rp.id_requisito
LEFT JOIN externo.inscripciones i ON i.id_inscripcion=d.id_inscripcion_externa
LEFT JOIN siao.registros_marketing rm ON rm.id_registro=d.id_registro_marketing
LEFT JOIN siao.versiones_documento vd ON vd.id_documento=d.id_documento
LEFT JOIN siao.revisiones_documento rv ON rv.id_version=vd.id_version
WHERE d.estado='OBSERVADO'
GROUP BY d.id_documento,d.id_inscripcion_externa,d.id_registro_marketing,i.id_programa,rm.id_programa_externo,rm.id_usuario_marketing_externo,cr.nombre,d.creado_en
SQL);
        foreach($rows as $r){if(!$r->id_usuario_marketing_externo && $r->id_inscripcion_externa){$rm=DB::table('siao.registros_marketing')->where('id_inscripcion_externa',$r->id_inscripcion_externa)->first();if($rm){$r->id_usuario_marketing_externo=$rm->id_usuario_marketing_externo;$r->id_programa_externo=$r->id_programa_externo?:$rm->id_programa_externo;}}}
        $activos=[];$n=0;
        foreach($rows as $r){$min=$this->minutosDesde($r->observado_desde);if($min<(int)$regla['aviso_minutos'])continue;$n++;$activos[]=(string)$r->id_documento;$etapa=$this->etapa($min,$regla);
            $this->registrarAlerta($regla,'DOCUMENTO',(string)$r->id_documento,$etapa,'Documento observado sin corrección',"El requisito «{$r->requisito}» continúa observado desde hace {$this->duracion($min)}.",$r->id_inscripcion_externa?:(null),$r->id_registro_marketing?:(null),$r->id_programa_externo?:(null),$r->id_usuario_marketing_externo?:(null),'MARKETING',$resumen);}
        $this->resolverAusentes('DOCUMENTO_OBSERVADO',$activos,$resumen);return $n;
    }

    private function procesarCredenciales(array $regla,array &$resumen): int
    {
        $rows=DB::select(<<<'SQL'
SELECT s.id_solicitud,s.id_inscripcion_externa,s.id_registro_marketing,s.fecha_solicitud,
       COALESCE(i.id_programa,rm.id_programa_externo) AS id_programa
FROM siao.solicitudes_credenciales s
LEFT JOIN externo.inscripciones i ON i.id_inscripcion=s.id_inscripcion_externa
LEFT JOIN siao.registros_marketing rm ON rm.id_registro=s.id_registro_marketing
WHERE UPPER(s.estado)='PENDIENTE'
  AND s.fecha_solicitud <= ?
SQL, [now()->subMinutes((int)$regla['aviso_minutos'])]);$activos=[];
        foreach($rows as $r){$activos[]=(string)$r->id_solicitud;$min=$this->minutosDesde($r->fecha_solicitud);$etapa=$this->etapa($min,$regla);
            $this->registrarAlerta($regla,'SOLICITUD_CREDENCIAL',(string)$r->id_solicitud,$etapa,'Solicitud de credenciales pendiente',"La solicitud de accesos lleva {$this->duracion($min)} sin ser atendida.",$r->id_inscripcion_externa?:(null),$r->id_registro_marketing?:(null),(int)$r->id_programa,null,'SISTEMAS',$resumen);}
        $this->resolverAusentes('CREDENCIAL_PENDIENTE',$activos,$resumen);return count($rows);
    }

    private function procesarExpedientes(array $regla,array &$resumen): int
    {
        $rows=DB::table('siao.gestion_inscripciones as g')->join('externo.inscripciones as i','i.id_inscripcion','=','g.id_inscripcion_externa')
            ->whereIn('g.estado_operativo',['NUEVA','DOCUMENTACION','OBSERVADA','EN_REVISION'])->where('g.fecha_ultima_actualizacion','<=',now()->subMinutes((int)$regla['aviso_minutos']))
            ->get(['g.id_gestion','g.id_inscripcion_externa','g.id_usuario_marketing_externo','g.estado_operativo','g.fecha_ultima_actualizacion','i.id_programa']);$activos=[];
        foreach($rows as $r){$activos[]=(string)$r->id_gestion;$min=$this->minutosDesde($r->fecha_ultima_actualizacion);$etapa=$this->etapa($min,$regla);
            $this->registrarAlerta($regla,'EXPEDIENTE',(string)$r->id_gestion,$etapa,'Expediente sin movimiento',"El expediente permanece en estado {$r->estado_operativo} sin cambios desde hace {$this->duracion($min)}.",(int)$r->id_inscripcion_externa,null,(int)$r->id_programa,$r->id_usuario_marketing_externo?:(null),'ADMISIONES',$resumen);}
        $this->resolverAusentes('EXPEDIENTE_DETENIDO',$activos,$resumen);return count($rows);
    }

    private function registrarAlerta(array $regla,string $entidadTipo,string $entidadId,string $etapa,string $titulo,string $detalle,?int $idInscripcion,?int $idRegistro,?int $idPrograma,?int $responsable,string $area,array &$resumen): void
    {
        $codigo=(string)$regla['codigo'];$control=DB::table('siao.alertas_automaticas')->where('codigo_regla',$codigo)->where('entidad_tipo',$entidadTipo)->where('entidad_id',$entidadId)->first();$anterior=$control?->etapa;
        if(!$control){$idAlerta=DB::table('siao.alertas')->insertGetId(['tipo'=>'AUTO_'.$codigo,'titulo'=>$titulo,'detalle'=>$detalle,'severidad'=>$etapa,'id_inscripcion_externa'=>$idInscripcion,'id_registro_marketing'=>$idRegistro,'id_programa_externo'=>$idPrograma,'estado'=>'ACTIVA','creada_en'=>now()],'id_alerta');
            DB::table('siao.alertas_automaticas')->insert(['codigo_regla'=>$codigo,'entidad_tipo'=>$entidadTipo,'entidad_id'=>$entidadId,'id_alerta'=>$idAlerta,'etapa'=>$etapa,'ultima_notificacion_etapa'=>null,'actualizado_en'=>now()]);$control=DB::table('siao.alertas_automaticas')->where('id_alerta',$idAlerta)->first();$resumen['alertas_creadas']++;}
        else{DB::table('siao.alertas')->where('id_alerta',$control->id_alerta)->update(['titulo'=>$titulo,'detalle'=>$detalle,'severidad'=>$etapa,'id_inscripcion_externa'=>$idInscripcion,'id_registro_marketing'=>$idRegistro,'id_programa_externo'=>$idPrograma,'estado'=>'ACTIVA','resuelta_en'=>null]);DB::table('siao.alertas_automaticas')->where('id_control',$control->id_control)->update(['etapa'=>$etapa,'actualizado_en'=>now()]);if($anterior!==$etapa)$resumen['alertas_actualizadas']++;}
        if(($control?->ultima_notificacion_etapa)!==$etapa){$this->notificarEtapa($codigo,$etapa,$titulo,$detalle,$responsable,$area);DB::table('siao.alertas_automaticas')->where('codigo_regla',$codigo)->where('entidad_tipo',$entidadTipo)->where('entidad_id',$entidadId)->update(['ultima_notificacion_etapa'=>$etapa,'actualizado_en'=>now()]);}
    }

    private function notificarEtapa(string $codigo,string $etapa,string $titulo,string $detalle,?int $responsable,string $area): void
    {
        $dest=[];if($etapa==='MEDIA'){if($responsable)$dest[]=$responsable;else $dest=$this->usuariosArea($area);}elseif($etapa==='ALTA'){$dest=$this->usuariosArea($area);if($responsable)$dest[]=$responsable;}elseif($etapa==='CRITICA'){$dest=array_merge($this->usuariosArea($area),$this->usuariosArea('GERENCIA'));if($responsable)$dest[]=$responsable;}
        if($codigo==='CREDENCIAL_PENDIENTE')$dest=array_merge($dest,$this->usuariosArea('SISTEMAS'),$this->usuariosArea('ADMIN'));
        if($codigo==='DOCUMENTO_OBSERVADO')$dest=array_merge($dest,$this->usuariosArea('MARKETING'));
        if($codigo==='EXPEDIENTE_DETENIDO'&&in_array($etapa,['ALTA','CRITICA'],true))$dest=array_merge($dest,$this->usuariosArea('ADMISIONES'));
        foreach(array_values(array_unique(array_filter($dest))) as $id)DB::table('siao.notificaciones')->insert(['destinatario_tipo'=>'USUARIO','destinatario_id_externo'=>$id,'titulo'=>"[{$etapa}] {$titulo}",'mensaje'=>$detalle,'leida'=>false,'creada_en'=>now()]);
    }

    private function usuariosArea(string $rol): array
    {return DB::table('siao.accesos_siao as a')->join('siao.roles as r','r.id_rol','=','a.id_rol')->join('externo.usuarios as u','u.id_usuario','=','a.id_usuario_externo')->where('r.codigo',strtoupper($rol))->where('r.activo',true)->where('a.activo',true)->where('u.activo',true)->pluck('u.id_usuario')->map(fn($v)=>(int)$v)->all();}
    private function etapa(int $min,array $r): string{if(!empty($r['critica_minutos'])&&$min>=(int)$r['critica_minutos'])return 'CRITICA';if(!empty($r['alta_minutos'])&&$min>=(int)$r['alta_minutos'])return 'ALTA';return 'MEDIA';}
    private function minutosDesde($fecha): int{return max(0,(int)Carbon::parse($fecha)->diffInMinutes(now()));}
    private function resolverAusentes(string $codigo,array $activos,array &$resumen): void{$q=DB::table('siao.alertas_automaticas')->where('codigo_regla',$codigo);if($activos)$q->whereNotIn('entidad_id',$activos);foreach($q->get() as $c){$n=DB::table('siao.alertas')->where('id_alerta',$c->id_alerta)->where('estado','ACTIVA')->update(['estado'=>'RESUELTA','resuelta_en'=>now()]);if($n)$resumen['alertas_resueltas']++;DB::table('siao.alertas_automaticas')->where('id_control',$c->id_control)->update(['etapa'=>'RESUELTA','ultima_notificacion_etapa'=>null,'actualizado_en'=>now()]);}}
    private function resolverTodas(string $codigo,array &$resumen): void{$this->resolverAusentes($codigo,[],$resumen);}
    private function duracion(int $min): string{if($min>=1440)return round($min/1440,1).' día(s)';if($min>=60)return round($min/60,1).' hora(s)';return $min.' minuto(s)';}
}
