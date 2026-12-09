<?php

namespace App\Http\Controllers\Contabilidad;

use App\Http\Controllers\Controller;
use App\Services\Contabilidad\FinancieroService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CasoController extends Controller
{
    public function inicio(FinancieroService $s){ return response()->json($s->inicio()); }
    public function estado(FinancieroService $s){ return response()->json($s->estadoFinanciero()); }
    public function casos(FinancieroService $s){ return response()->json($s->casos()); }
    public function alertas(FinancieroService $s){ return response()->json($s->alertas()); }
    public function riesgos(FinancieroService $s){ return response()->json($s->riesgos()); }
    public function comprobantes(FinancieroService $s){ return response()->json($s->comprobantes()); }

    public function archivoComprobante(int $id, Request $request, FinancieroService $s)
    {
        $c=$s->comprobanteArchivo($id); $disk=Storage::disk('local');
        if(!$disk->exists($c->ruta_archivo)) return response()->json(['message'=>'Archivo no encontrado.'],404);
        $path=$disk->path($c->ruta_archivo); $mime=$c->mime_type ?: ($disk->mimeType($c->ruta_archivo) ?: 'application/octet-stream');
        if($request->boolean('download')) return response()->download($path,$c->nombre_archivo,['Content-Type'=>$mime]);
        return response()->file($path,['Content-Type'=>$mime,'Content-Disposition'=>'inline; filename="'.str_replace('"','',$c->nombre_archivo).'"']);
    }

    public function revisarComprobante(int $id, Request $request, FinancieroService $s)
    {
        $data=$request->validate(['resultado'=>'required|in:VALIDADO,OBSERVADO','motivo'=>'nullable|string|max:1000']);
        $auth=$request->attributes->get('siao_auth');
        return response()->json($s->revisarComprobante($id,(int)$auth['id_externo'],$data['resultado'],$data['motivo']??null));
    }

    public function actualizarCaso(int $id, Request $request, FinancieroService $s)
    {
        $data=$request->validate(['estado'=>'required|in:PENDIENTE,EN_REVISION,REVISADO,RESUELTO']);
        $auth=$request->attributes->get('siao_auth');
        return response()->json($s->actualizarCaso($id,(int)$auth['id_externo'],$data['estado']));
    }
}
