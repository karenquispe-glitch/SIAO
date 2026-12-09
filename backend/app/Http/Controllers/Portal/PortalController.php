<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Services\Portal\PortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PortalController extends Controller
{
    private function estudianteId(Request $r): int { $a=$r->attributes->get('siao_auth'); return (int)$a['id_externo']; }
    public function me(Request $r,PortalService $s){return response()->json($s->estudiante($this->estudianteId($r)));}
    public function subirDocumento(int $requisitoId,Request $r,PortalService $s){$r->validate(['archivo'=>'required|file|max:10240']);return response()->json($s->subirDocumento($this->estudianteId($r),$requisitoId,$r->file('archivo')));}
    public function enviarRevision(Request $r,PortalService $s){return response()->json($s->enviarDocumentosRevision($this->estudianteId($r)));}
    public function subirComprobante(Request $r,PortalService $s){$d=$r->validate(['archivo'=>'required|file|max:10240','monto'=>'nullable|numeric|min:0','fecha_pago'=>'nullable|date','referencia'=>'nullable|string|max:120','observacion'=>'nullable|string|max:500']);return response()->json($s->subirComprobante($this->estudianteId($r),$r->file('archivo'),isset($d['monto'])?(float)$d['monto']:null,$d['fecha_pago']??null,$d['referencia']??null,$d['observacion']??null));}

    public function archivoDocumento(int $id,Request $r,PortalService $s){return $this->archivo($s->archivoDocumento($this->estudianteId($r),$id),$r);}
    public function archivoComprobante(int $id,Request $r,PortalService $s){return $this->archivo($s->archivoComprobante($this->estudianteId($r),$id),$r);}
    private function archivo(object $v,Request $r){$disk=Storage::disk('local');if(!$disk->exists($v->ruta_archivo))return response()->json(['message'=>'Archivo no encontrado.'],404);$path=$disk->path($v->ruta_archivo);$mime=$v->mime_type?:($disk->mimeType($v->ruta_archivo)?:'application/octet-stream');$name=$v->nombre_archivo?:'archivo';if($r->boolean('download'))return response()->download($path,$name,['Content-Type'=>$mime]);return response()->file($path,['Content-Type'=>$mime,'Content-Disposition'=>'inline; filename="'.str_replace('"','',$name).'"']);}
}
