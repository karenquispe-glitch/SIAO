<?php

namespace App\Services\Coordinacion;

use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class CoordinacionAcademicaService
{
    public function inicio(int $sedeId): array
    {
        $programas = DB::table('externo.programas')->where('id_sede', $sedeId)->where('activo', true)->count();
        $enCurso = DB::table('externo.modulos as m')->join('externo.programas as p','p.id_programa','=','m.id_programa')
            ->where('p.id_sede',$sedeId)->where('p.activo',true)
            ->whereDate('m.fecha_inicio','<=',now()->toDateString())->whereDate('m.fecha_fin','>=',now()->toDateString())->count();
        $proximos = DB::table('externo.modulos as m')->join('externo.programas as p','p.id_programa','=','m.id_programa')
            ->where('p.id_sede',$sedeId)->where('p.activo',true)
            ->whereBetween('m.fecha_inicio',[now()->toDateString(),now()->addDays(7)->toDateString()])->count();
        $usuariosPendientes = DB::table('siao.solicitudes_usuarios_docentes')->whereIn('estado',['PENDIENTE','CREADO','ENVIADO_COORDINACION'])->count();
        $incidencias = DB::table('siao.incidencias_academicas')->whereNotIn('estado',['RESUELTA','CERRADA'])->count();
        $alertas = $this->alertas($sedeId);

        return [
            'metricas'=>[
                'programas_vigentes'=>$programas,
                'modulos_en_curso'=>$enCurso,
                'modulos_proximos'=>$proximos,
                'usuarios_docentes_pendientes'=>$usuariosPendientes,
                'incidencias_abiertas'=>$incidencias,
                'alertas_criticas'=>collect($alertas)->where('severidad','CRITICA')->count(),
            ],
            'atencion_hoy'=>array_slice($alertas,0,8),
        ];
    }

    public function programasModulos(int $sedeId): array
    {
        $rows = DB::select(<<<'SQL'
SELECT p.id_programa,p.nombre AS programa,p.tipo,p.modalidad,p.activo,
       COALESCE(p.estado, CASE WHEN p.activo THEN 'VIGENTE' ELSE 'BAJA' END) AS estado_programa,
       m.id_modulo,m.nombre AS modulo,m.fecha_inicio,m.fecha_fin,m.estado AS estado_modulo,
       d.id_docente,d.nombre_completo AS docente,d.correo AS docente_correo,
       sud.id_solicitud,sud.estado AS estado_usuario_docente,sud.plataforma,sud.usuario_acceso,
       sud.solicitado_en,sud.creado_en AS usuario_creado_en,sud.entregado_en,sud.mensaje_coordinacion,sud.mensaje_sistemas
FROM externo.programas p
LEFT JOIN externo.modulos m ON m.id_programa=p.id_programa
LEFT JOIN LATERAL (
    SELECT ad.id_docente FROM externo.asignaciones_docentes ad
    WHERE ad.id_modulo=m.id_modulo AND ad.estado<>'BAJA'
    ORDER BY ad.id_asignacion DESC LIMIT 1
) adx ON TRUE
LEFT JOIN externo.docentes d ON d.id_docente=adx.id_docente
LEFT JOIN LATERAL (
    SELECT s.* FROM siao.solicitudes_usuarios_docentes s
    WHERE s.id_modulo_externo=m.id_modulo
      AND (s.id_docente_externo=d.id_docente OR (s.id_docente_externo IS NULL AND LOWER(s.docente_nombre)=LOWER(d.nombre_completo)))
    ORDER BY s.id_solicitud DESC LIMIT 1
) sud ON TRUE
WHERE p.id_sede=?
ORDER BY p.activo DESC,p.nombre,m.fecha_inicio NULLS LAST,m.id_modulo
SQL, [$sedeId]);

        return collect($rows)->groupBy('id_programa')->map(function ($items) {
            $first=$items->first();
            return [
                'id_programa'=>(int)$first->id_programa,'programa'=>$first->programa,'tipo'=>$first->tipo,
                'modalidad'=>$first->modalidad,'activo'=>(bool)$first->activo,'estado_programa'=>$first->estado_programa,
                'modulos'=>$items->filter(fn($r)=>$r->id_modulo!==null)->map(fn($r)=>[
                    'id_modulo'=>(int)$r->id_modulo,'modulo'=>$r->modulo,'fecha_inicio'=>$r->fecha_inicio,'fecha_fin'=>$r->fecha_fin,
                    'estado_modulo'=>$this->estadoModulo($r->fecha_inicio,$r->fecha_fin,$r->estado_modulo),
                    'id_docente'=>$r->id_docente ? (int)$r->id_docente : null,'docente'=>$r->docente,'docente_correo'=>$r->docente_correo,
                    'id_solicitud'=>$r->id_solicitud ? (int)$r->id_solicitud : null,
                    'estado_usuario_docente'=>$r->estado_usuario_docente ?: ($r->id_docente ? 'SIN_SOLICITAR' : 'SIN_DOCENTE'),
                    'plataforma'=>$r->plataforma,'usuario_acceso'=>$r->usuario_acceso,
                    'solicitado_en'=>$r->solicitado_en,'usuario_creado_en'=>$r->usuario_creado_en,'entregado_en'=>$r->entregado_en,
                    'mensaje_coordinacion'=>$r->mensaje_coordinacion,'mensaje_sistemas'=>$r->mensaje_sistemas,
                ])->values()->all(),
            ];
        })->values()->all();
    }

    public function solicitarUsuarioDocente(int $usuarioId, array $data): array
    {
        $modulo = DB::table('externo.modulos as m')->join('externo.programas as p','p.id_programa','=','m.id_programa')
            ->where('m.id_modulo',$data['id_modulo_externo'])->where('p.id_programa',$data['id_programa_externo'])->first();
        if (!$modulo) throw ValidationException::withMessages(['id_modulo_externo'=>'El módulo no pertenece al programa indicado.']);

        $docente = null;
        if (!empty($data['id_docente_externo'])) $docente=DB::table('externo.docentes')->where('id_docente',$data['id_docente_externo'])->first();
        $nombre = trim((string)($docente->nombre_completo ?? $data['docente_nombre'] ?? ''));
        $correo = trim((string)($docente->correo ?? $data['docente_correo'] ?? '')) ?: null;
        if ($nombre==='') throw ValidationException::withMessages(['docente_nombre'=>'El módulo necesita un docente para solicitar usuario.']);

        $duplicado=DB::table('siao.solicitudes_usuarios_docentes')->where('id_modulo_externo',$data['id_modulo_externo'])
            ->whereIn('estado',['PENDIENTE','CREADO','ENVIADO_COORDINACION','CREDENCIALES_ENVIADAS','ENTREGADO'])->exists();
        if ($duplicado) throw ValidationException::withMessages(['solicitud'=>'Ya existe una solicitud o usuario vigente para este módulo/docente.']);

        $id=DB::transaction(function() use($usuarioId,$data,$docente,$nombre,$correo){
            $id=DB::table('siao.solicitudes_usuarios_docentes')->insertGetId([
                'id_programa_externo'=>$data['id_programa_externo'],'id_modulo_externo'=>$data['id_modulo_externo'],
                'id_docente_externo'=>$docente->id_docente ?? null,'docente_nombre'=>$nombre,'docente_correo'=>$correo,
                'plataforma'=>$data['plataforma'] ?? 'Moodle','estado'=>'PENDIENTE','solicitado_por_usuario_externo'=>$usuarioId,
                'solicitado_en'=>now(),'mensaje_coordinacion'=>$data['observacion'] ?? null,'actualizado_en'=>now(),
            ],'id_solicitud');
            DB::table('siao.historial_usuarios_docentes')->insert(['id_solicitud'=>$id,'accion'=>'SOLICITADO','detalle'=>$data['observacion'] ?? 'Solicitud enviada a Sistemas.','id_usuario_externo'=>$usuarioId]);
            return $id;
        });
        return (array)DB::table('siao.solicitudes_usuarios_docentes')->where('id_solicitud',$id)->first();
    }

    public function marcarUsuarioEntregado(int $usuarioId, int $idSolicitud): array
    {
        $sol=DB::table('siao.solicitudes_usuarios_docentes')->where('id_solicitud',$idSolicitud)->first();
        if(!$sol) throw ValidationException::withMessages(['solicitud'=>'Solicitud no encontrada.']);
        if(!in_array($sol->estado,['CREADO','ENVIADO_COORDINACION'],true)) throw ValidationException::withMessages(['solicitud'=>'Sistemas todavía no ha enviado un usuario listo para entregar.']);
        DB::transaction(function() use($usuarioId,$idSolicitud){
            DB::table('siao.solicitudes_usuarios_docentes')->where('id_solicitud',$idSolicitud)->update(['estado'=>'CREDENCIALES_ENVIADAS','entregado_por_usuario_externo'=>$usuarioId,'entregado_en'=>now(),'actualizado_en'=>now()]);
            DB::table('siao.historial_usuarios_docentes')->insert(['id_solicitud'=>$idSolicitud,'accion'=>'CREDENCIALES_ENVIADAS_DOCENTE','detalle'=>'Coordinación confirmó que las credenciales fueron enviadas al docente.','id_usuario_externo'=>$usuarioId]);
        });
        return (array)DB::table('siao.solicitudes_usuarios_docentes')->where('id_solicitud',$idSolicitud)->first();
    }

    public function control(int $sedeId): array
    {
        return array_map(fn($r)=>(array)$r,DB::select(<<<'SQL'
SELECT c.id_control,m.id_modulo,m.nombre AS modulo,m.fecha_inicio,m.fecha_fin,p.id_programa,p.nombre AS programa,
       c.estado_ejecucion,c.clases_planificadas,c.clases_realizadas,c.notas_estado,c.grabaciones_estado,c.formularios_estado,
       c.observacion,c.actualizado_en
FROM externo.modulos m
JOIN externo.programas p ON p.id_programa=m.id_programa
LEFT JOIN siao.control_academico_modulos c ON c.id_modulo_externo=m.id_modulo
WHERE p.id_sede=? AND p.activo=TRUE
ORDER BY m.fecha_inicio DESC NULLS LAST,p.nombre
SQL,[$sedeId]));
    }

    public function guardarControl(int $usuarioId, int $idModulo, array $data): array
    {
        if(!DB::table('externo.modulos')->where('id_modulo',$idModulo)->exists()) throw ValidationException::withMessages(['modulo'=>'Módulo no encontrado.']);
        DB::table('siao.control_academico_modulos')->updateOrInsert(['id_modulo_externo'=>$idModulo],[
            'estado_ejecucion'=>$data['estado_ejecucion'],'clases_planificadas'=>$data['clases_planificadas'] ?? null,
            'clases_realizadas'=>$data['clases_realizadas'] ?? 0,'notas_estado'=>$data['notas_estado'],
            'grabaciones_estado'=>$data['grabaciones_estado'],'formularios_estado'=>$data['formularios_estado'],
            'observacion'=>$data['observacion'] ?? null,'actualizado_por_usuario_externo'=>$usuarioId,'actualizado_en'=>now(),
        ]);
        return (array)DB::table('siao.control_academico_modulos')->where('id_modulo_externo',$idModulo)->first();
    }

    public function incidencias(int $sedeId): array
    {
        return array_map(fn($r)=>(array)$r,DB::select(<<<'SQL'
SELECT i.*,p.nombre AS programa,m.nombre AS modulo,u.nombre_completo AS responsable
FROM siao.incidencias_academicas i
JOIN externo.programas p ON p.id_programa=i.id_programa_externo
LEFT JOIN externo.modulos m ON m.id_modulo=i.id_modulo_externo
LEFT JOIN externo.usuarios u ON u.id_usuario=i.responsable_usuario_externo
WHERE p.id_sede=?
ORDER BY CASE WHEN i.estado IN ('RESUELTA','CERRADA') THEN 1 ELSE 0 END,i.creada_en DESC
SQL,[$sedeId]));
    }

    public function crearIncidencia(int $usuarioId, array $data): array
    {
        $id=DB::table('siao.incidencias_academicas')->insertGetId([
            'id_programa_externo'=>$data['id_programa_externo'],'id_modulo_externo'=>$data['id_modulo_externo'] ?? null,
            'tipo'=>$data['tipo'],'descripcion'=>$data['descripcion'],'severidad'=>$data['severidad'],'estado'=>'ABIERTA',
            'responsable_usuario_externo'=>$usuarioId,'creada_por_usuario_externo'=>$usuarioId,'area_destino'=>'COORDINACION',
            'creada_en'=>now(),'actualizada_en'=>now(),
        ],'id_incidencia');
        return (array)DB::table('siao.incidencias_academicas')->where('id_incidencia',$id)->first();
    }

    public function actualizarIncidencia(int $usuarioId, int $id, array $data): array
    {
        $inc=DB::table('siao.incidencias_academicas')->where('id_incidencia',$id)->first();
        if(!$inc) throw ValidationException::withMessages(['incidencia'=>'Incidencia no encontrada.']);
        $update=['actualizada_en'=>now()];
        if(isset($data['estado'])) $update['estado']=$data['estado'];
        if(isset($data['area_destino'])) $update['area_destino']=$data['area_destino'];
        if(array_key_exists('responsable_usuario_externo',$data)) $update['responsable_usuario_externo']=$data['responsable_usuario_externo'];
        if(($data['estado'] ?? null)==='RESUELTA'){
            if(trim((string)($data['solucion'] ?? ''))==='') throw ValidationException::withMessages(['solucion'=>'Escribe la solución antes de resolver.']);
            $update['solucion']=$data['solucion'];$update['resuelta_por_usuario_externo']=$usuarioId;$update['resuelta_en']=now();
        }
        DB::table('siao.incidencias_academicas')->where('id_incidencia',$id)->update($update);
        return (array)DB::table('siao.incidencias_academicas')->where('id_incidencia',$id)->first();
    }

    public function alertas(int $sedeId): array
    {
        $alertas=[];$hoy=now()->startOfDay();
        $modulos=DB::select(<<<'SQL'
SELECT m.id_modulo,m.nombre AS modulo,m.fecha_inicio,m.fecha_fin,p.id_programa,p.nombre AS programa,
       d.id_docente,d.nombre_completo AS docente,
       sud.estado AS estado_usuario
FROM externo.modulos m JOIN externo.programas p ON p.id_programa=m.id_programa
LEFT JOIN LATERAL (SELECT ad.id_docente FROM externo.asignaciones_docentes ad WHERE ad.id_modulo=m.id_modulo AND ad.estado<>'BAJA' ORDER BY ad.id_asignacion DESC LIMIT 1) adx ON TRUE
LEFT JOIN externo.docentes d ON d.id_docente=adx.id_docente
LEFT JOIN LATERAL (SELECT s.estado FROM siao.solicitudes_usuarios_docentes s WHERE s.id_modulo_externo=m.id_modulo ORDER BY s.id_solicitud DESC LIMIT 1) sud ON TRUE
WHERE p.id_sede=? AND p.activo=TRUE AND m.fecha_inicio BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days'
ORDER BY m.fecha_inicio
SQL,[$sedeId]);
        foreach($modulos as $m){
            $dias=(int)$hoy->diffInDays(Carbon::parse($m->fecha_inicio)->startOfDay(),false);
            $estadoUsuario=$m->estado_usuario ?? '';
            $credencialesEnviadas=in_array($estadoUsuario,['CREDENCIALES_ENVIADAS','ENTREGADO'],true);
            $accesoListo=in_array($estadoUsuario,['CREADO','ENVIADO_COORDINACION'],true);

            if(!$m->id_docente){
                $sev=$dias<=1?'CRITICA':'ALTA';
                $detalle=$dias===0?'El módulo inicia hoy y todavía no tiene docente asignado.':($dias===1?'El módulo inicia mañana y todavía no tiene docente asignado.':"Inicia en {$dias} día(s) y todavía no tiene docente asignado.");
                $alertas[]=$this->alerta('DOCENTE_FALTANTE',$sev,"{$m->programa} · {$m->modulo}",$detalle,$m->id_programa,$m->id_modulo);
                continue;
            }

            if($credencialesEnviadas) continue;

            if($dias===0){
                $detalle=$accesoListo
                    ? "URGENTE: el módulo inicia hoy. Las credenciales de {$m->docente} están listas, pero Coordinación todavía no confirmó que fueron enviadas al docente."
                    : "URGENTE: el módulo inicia hoy y las credenciales de {$m->docente} aún no figuran como enviadas al docente.";
                $alertas[]=$this->alerta('CREDENCIALES_DOCENTE_HOY','CRITICA',"{$m->programa} · {$m->modulo}",$detalle,$m->id_programa,$m->id_modulo);
            } elseif($dias===1){
                $detalle=$accesoListo
                    ? "El módulo inicia mañana. Envíe las credenciales a {$m->docente} y luego marque «Credenciales enviadas»."
                    : "El módulo inicia mañana y las credenciales de {$m->docente} todavía no están listas para envío.";
                $alertas[]=$this->alerta('CREDENCIALES_DOCENTE_MANANA','ALTA',"{$m->programa} · {$m->modulo}",$detalle,$m->id_programa,$m->id_modulo);
            } elseif(!$accesoListo){
                $alertas[]=$this->alerta('USUARIO_DOCENTE','ALTA',"{$m->programa} · {$m->modulo}","{$m->docente} está asignado y el módulo inicia en {$dias} día(s), pero sus accesos aún no están listos.",$m->id_programa,$m->id_modulo);
            }
        }
        $incs=DB::select("SELECT i.id_incidencia,i.creada_en,i.severidad,p.id_programa,p.nombre programa,i.descripcion FROM siao.incidencias_academicas i JOIN externo.programas p ON p.id_programa=i.id_programa_externo WHERE p.id_sede=? AND i.estado NOT IN ('RESUELTA','CERRADA') AND i.creada_en < NOW()-INTERVAL '48 hours'",[$sedeId]);
        foreach($incs as $i) $alertas[]=$this->alerta('INCIDENCIA_ATRASADA',$i->severidad==='CRITICA'?'CRITICA':'ALTA',$i->programa,'Incidencia abierta por más de 48 horas: '.$i->descripcion,$i->id_programa,null);
        usort($alertas,fn($a,$b)=>$this->peso($b['severidad'])<=>$this->peso($a['severidad']));
        return $alertas;
    }

    private function alerta(string $tipo,string $severidad,string $titulo,string $detalle,int $programa,?int $modulo): array{return compact('tipo','severidad','titulo','detalle','programa','modulo');}
    private function peso(string $s): int{return ['CRITICA'=>4,'ALTA'=>3,'MEDIA'=>2,'BAJA'=>1][$s]??0;}
    private function estadoModulo($inicio,$fin,$estado): string
    {
        if(!$inicio) return $estado ?: 'SIN_FECHA';
        $h=now()->startOfDay();$i=Carbon::parse($inicio)->startOfDay();$f=$fin?Carbon::parse($fin)->endOfDay():null;
        if($f && $f->lt($h)) return 'FINALIZADO';
        if($i->lte($h) && (!$f || $f->gte($h))) return 'EN_CURSO';
        if($i->gt($h) && $i->diffInDays($h)<=7) return 'PROXIMO';
        return $estado ?: 'PROGRAMADO';
    }
}
