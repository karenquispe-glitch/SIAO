<?php
namespace App\Services\Coordinacion;

use Illuminate\Support\Facades\DB;

class RadarService
{
    public function listar(): array
    {
        return DB::table('siao.radar_programas')->orderByDesc('oportunidad')->orderByDesc('creado_en')->get()->map(fn($r)=>(array)$r)->all();
    }

    public function guardar(int $usuarioId,array $data): array
    {
        $id=DB::table('siao.radar_programas')->insertGetId([
            'nombre_sugerido'=>$data['nombre_sugerido'],'area'=>$data['area'] ?? null,'tipo_programa'=>$data['tipo_programa'] ?? 'Diplomado',
            'tendencia'=>$data['tendencia'] ?? 'POR_ANALIZAR','demanda_estimada'=>$data['demanda_estimada'] ?? null,
            'competencia_estimada'=>$data['competencia_estimada'] ?? null,'afinidad_institucional'=>$data['afinidad_institucional'] ?? null,
            'oportunidad'=>$data['oportunidad'] ?? null,'justificacion'=>$data['justificacion'] ?? null,'fuentes_resumen'=>$data['fuentes_resumen'] ?? null,
            'estado'=>'EN_ANALISIS','creado_por_usuario_externo'=>$usuarioId,'id_conversacion'=>$data['id_conversacion'] ?? null,'creado_en'=>now(),'actualizado_en'=>now(),
        ],'id_sugerencia');
        return (array)DB::table('siao.radar_programas')->where('id_sugerencia',$id)->first();
    }

    public function cambiarEstado(int $id,string $estado): array
    {
        DB::table('siao.radar_programas')->where('id_sugerencia',$id)->update(['estado'=>$estado,'actualizado_en'=>now()]);
        return (array)DB::table('siao.radar_programas')->where('id_sugerencia',$id)->first();
    }
}
