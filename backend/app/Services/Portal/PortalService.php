<?php

namespace App\Services\Portal;

use App\Services\Shared\CredencialService;
use App\Services\Shared\InscripcionQueryService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class PortalService
{
    public function __construct(private InscripcionQueryService $query, private CredencialService $credenciales){}

    public function estudiante(int $estudianteId): array
    {
        $ins=$this->inscripcionActual($estudianteId);
        if(!$ins) return ['inscripcion'=>null,'documentacion'=>null,'documentos'=>[],'pago'=>null,'comprobantes'=>[],'accesos'=>null,'avisos'=>[]];
        return [
            'inscripcion'=>$this->query->resumenBase()->where('v.id_inscripcion',$ins->id_inscripcion)->first(),
            'documentacion'=>DB::table('siao.v_estado_documental')->where('id_inscripcion',$ins->id_inscripcion)->first(),
            'documentos'=>$this->query->detalleDocumental($ins->id_inscripcion),
            'pago'=>DB::table('externo.pagos_resumen')->where('id_inscripcion',$ins->id_inscripcion)->first(),
            'comprobantes'=>$this->comprobantes($estudianteId),
            'accesos'=>$this->credenciales->deInscripcion((int)$ins->id_inscripcion),
            'avisos'=>DB::table('siao.notificaciones')->where('destinatario_tipo','ESTUDIANTE')->where('destinatario_id_externo',$estudianteId)->orderByDesc('creada_en')->get(),
        ];
    }

    public function subirDocumento(int $estudianteId, int $requisitoId, UploadedFile $archivo): array
    {
        $ins=$this->inscripcionActual($estudianteId); abort_if(!$ins,404,'No existe una inscripción activa.');
        $req=DB::table('siao.requisitos_programa')->where('id_requisito_programa',$requisitoId)->where('id_programa_externo',$ins->id_programa)->where('activo',true)->first();
        if(!$req || !$req->requiere_archivo) throw ValidationException::withMessages(['archivo'=>'El requisito no admite archivo.']);
        $ext=strtoupper($archivo->getClientOriginalExtension()); if($ext==='JPEG')$ext='JPG';
        $permitidos=array_values(array_filter(array_map(fn($v)=>strtoupper(trim($v)),explode(',',(string)$req->formatos_permitidos))));
        if($permitidos && !in_array($ext,$permitidos,true)) throw ValidationException::withMessages(['archivo'=>'Formato no permitido. Permitidos: '.implode(', ',$permitidos)]);
        if($archivo->getSize()>10*1024*1024) throw ValidationException::withMessages(['archivo'=>'El archivo no debe superar 10 MB.']);

        DB::transaction(function() use($ins,$requisitoId,$archivo,$estudianteId){
            $doc=DB::table('siao.documentos')->where('id_inscripcion_externa',$ins->id_inscripcion)->where('id_requisito_programa',$requisitoId)->first();
            if(!$doc){
                $docId=DB::table('siao.documentos')->insertGetId(['id_inscripcion_externa'=>$ins->id_inscripcion,'id_requisito_programa'=>$requisitoId,'estado'=>'CARGADO','creado_en'=>now()],'id_documento');
            } else { $docId=(int)$doc->id_documento; DB::table('siao.documentos')->where('id_documento',$docId)->update(['estado'=>'CARGADO']); }
            $version=(int)DB::table('siao.versiones_documento')->where('id_documento',$docId)->max('numero_version')+1;
            $safe=now()->format('YmdHis').'-est-'.$estudianteId.'-'.$docId.'-'.$version.'-'.preg_replace('/[^A-Za-z0-9._-]/','_',$archivo->getClientOriginalName());
            $ruta=$archivo->storeAs('siao/documentos/estudiante/'.$estudianteId,$safe,'local');
            DB::table('siao.versiones_documento')->insert(['id_documento'=>$docId,'numero_version'=>$version,'nombre_archivo'=>$archivo->getClientOriginalName(),'ruta_archivo'=>$ruta,'mime_type'=>$archivo->getMimeType(),'cargado_por_usuario_externo'=>null,'cargado_en'=>now()]);
        });
        return ['message'=>'Documento cargado. Puedes enviarlo a revisión cuando completes los requisitos.'];
    }

    public function enviarDocumentosRevision(int $estudianteId): array
    {
        $ins=$this->inscripcionActual($estudianteId); abort_if(!$ins,404,'No existe una inscripción activa.');
        $docs=$this->query->detalleDocumental($ins->id_inscripcion); $faltan=[];
        foreach($docs as $d) if($d->obligatorio && $d->requiere_archivo && in_array($d->estado,['FALTANTE','OBSERVADO'],true)) $faltan[]=$d->requisito;
        if($faltan) throw ValidationException::withMessages(['documentacion'=>'Falta completar/corregir: '.implode(', ',$faltan)]);
        DB::table('siao.documentos')->where('id_inscripcion_externa',$ins->id_inscripcion)->where('estado','CARGADO')->update(['estado'=>'PENDIENTE_REVISION']);
        $exists=DB::table('siao.alertas')->where('tipo','REVISION_PENDIENTE')->where('id_inscripcion_externa',$ins->id_inscripcion)->where('estado','ACTIVA')->exists();
        if(!$exists) DB::table('siao.alertas')->insert(['tipo'=>'REVISION_PENDIENTE','titulo'=>'Documentación enviada por estudiante','detalle'=>'El estudiante completó documentos y solicita revisión de Admisiones.','severidad'=>'MEDIA','id_inscripcion_externa'=>$ins->id_inscripcion,'id_programa_externo'=>$ins->id_programa,'estado'=>'ACTIVA','creada_en'=>now()]);
        return ['message'=>'Documentación enviada a Admisiones para revisión.'];
    }

    public function archivoDocumento(int $estudianteId,int $versionId): object
    {
        $ins=$this->inscripcionActual($estudianteId); abort_if(!$ins,404,'Inscripción no encontrada.');
        $v=DB::table('siao.versiones_documento as v')->join('siao.documentos as d','d.id_documento','=','v.id_documento')->where('v.id_version',$versionId)->where('d.id_inscripcion_externa',$ins->id_inscripcion)->select('v.*')->first();
        abort_if(!$v,404,'Documento no encontrado.'); return $v;
    }

    public function subirComprobante(int $estudianteId, UploadedFile $archivo, ?float $monto, ?string $fechaPago, ?string $referencia, ?string $observacion): array
    {
        $ins=$this->inscripcionActual($estudianteId); abort_if(!$ins,404,'No existe una inscripción activa.');
        $ext=strtoupper($archivo->getClientOriginalExtension()); if($ext==='JPEG')$ext='JPG';
        if(!in_array($ext,['PDF','JPG','PNG'],true)) throw ValidationException::withMessages(['archivo'=>'El comprobante debe ser PDF, JPG o PNG.']);
        if($archivo->getSize()>10*1024*1024) throw ValidationException::withMessages(['archivo'=>'El archivo no debe superar 10 MB.']);
        $version=(int)DB::table('siao.comprobantes_pago')->where('id_inscripcion_externa',$ins->id_inscripcion)->max('numero_version')+1;
        $safe=now()->format('YmdHis').'-pago-'.$estudianteId.'-'.$version.'-'.preg_replace('/[^A-Za-z0-9._-]/','_',$archivo->getClientOriginalName());
        $ruta=$archivo->storeAs('siao/comprobantes/'.$estudianteId,$safe,'local');
        DB::table('siao.comprobantes_pago')->insert(['id_inscripcion_externa'=>$ins->id_inscripcion,'numero_version'=>$version,'monto'=>$monto,'fecha_pago'=>$fechaPago,'referencia'=>$referencia,'observacion_estudiante'=>$observacion,'nombre_archivo'=>$archivo->getClientOriginalName(),'ruta_archivo'=>$ruta,'mime_type'=>$archivo->getMimeType(),'estado'=>'EN_REVISION','cargado_por_estudiante_externo'=>$estudianteId,'cargado_en'=>now()]);
        return ['message'=>'Comprobante enviado a Contabilidad para revisión.'];
    }

    public function comprobantes(int $estudianteId): array
    {
        $ins=$this->inscripcionActual($estudianteId); if(!$ins)return [];
        return array_map(fn($r)=>(array)$r,DB::select("SELECT c.*, u.nombre_completo revisado_por FROM siao.comprobantes_pago c LEFT JOIN externo.usuarios u ON u.id_usuario=c.revisado_por_usuario_externo WHERE c.id_inscripcion_externa=? ORDER BY c.numero_version DESC",[$ins->id_inscripcion]));
    }

    public function archivoComprobante(int $estudianteId,int $id): object
    {
        $ins=$this->inscripcionActual($estudianteId); abort_if(!$ins,404,'Inscripción no encontrada.');
        $c=DB::table('siao.comprobantes_pago')->where('id_comprobante',$id)->where('id_inscripcion_externa',$ins->id_inscripcion)->first(); abort_if(!$c,404,'Comprobante no encontrado.'); return $c;
    }

    private function inscripcionActual(int $estudianteId): ?object
    {
        return DB::table('externo.inscripciones')->where('id_estudiante',$estudianteId)->orderByDesc('fecha_inscripcion')->orderByDesc('id_inscripcion')->first();
    }
}
