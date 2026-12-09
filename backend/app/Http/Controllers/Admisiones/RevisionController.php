<?php

namespace App\Http\Controllers\Admisiones;

use App\Http\Controllers\Controller;
use App\Services\Admisiones\RevisionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class RevisionController extends Controller
{
    public function index(RevisionService $s) { return response()->json($s->bandeja()); }
    public function resumen(RevisionService $s) { return response()->json($s->resumen()); }
    public function documentos(RevisionService $s) { return response()->json($s->documentos()); }
    public function alertas(RevisionService $s) { return response()->json($s->alertas()); }
    public function expedienteRegistro(int $id, RevisionService $s) { return response()->json($s->expedienteRegistro($id)); }


    public function archivo(int $id, Request $request, RevisionService $s)
    {
        $version = $s->archivoVersion($id);
        $disk = Storage::disk('local');

        if (!$disk->exists($version->ruta_archivo)) {
            return response()->json(['message' => 'El archivo físico no fue encontrado en el almacenamiento.'], 404);
        }

        $path = $disk->path($version->ruta_archivo);
        $nombre = $version->nombre_archivo ?: ('documento-'.$version->id_version);
        $mime = $version->mime_type ?: ($disk->mimeType($version->ruta_archivo) ?: 'application/octet-stream');

        if ($request->boolean('download')) {
            return response()->download($path, $nombre, ['Content-Type' => $mime]);
        }

        return response()->file($path, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'inline; filename="'.str_replace('"', '', $nombre).'"',
        ]);
    }

    public function revisar(int $id, Request $r, RevisionService $s)
    {
        $data = $r->validate([
            'resultado' => 'required|in:VALIDADO,OBSERVADO',
            'usuario_id' => 'required|integer',
            'observacion' => 'nullable|string|max:1000',
        ]);

        if ($data['resultado'] === 'OBSERVADO' && empty(trim((string) ($data['observacion'] ?? '')))) {
            return response()->json(['message' => 'Debes indicar el motivo de la observación.'], 422);
        }

        $permiso = $data['resultado'] === 'VALIDADO'
            ? 'admisiones.documentos.validar'
            : 'admisiones.documentos.observar';
        $auth = $r->attributes->get('siao_auth');
        $activeRole = strtoupper((string) ($r->header('X-SIAO-Role') ?: 'ADMISIONES'));
        $permitido = DB::table('siao.rol_permisos as rp')
            ->join('siao.roles as rol','rol.id_rol','=','rp.id_rol')
            ->join('siao.permisos as p','p.id_permiso','=','rp.id_permiso')
            ->where('rol.codigo',$activeRole)->where('p.codigo',$permiso)
            ->where('rp.activo',true)->where('p.activo',true)->where('rol.activo',true)->exists();
        if (!$auth || !$permitido) {
            return response()->json(['message' => 'Tu rol no tiene permiso para esta revisión.'], 403);
        }

        return response()->json($s->revisar($id, $data['resultado'], $data['usuario_id'], $data['observacion'] ?? null));
    }
}
