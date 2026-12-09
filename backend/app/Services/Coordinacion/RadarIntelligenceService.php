<?php

namespace App\Services\Coordinacion;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class RadarIntelligenceService
{
    public function conversaciones(int $usuarioId): array{return DB::table('siao.radar_conversaciones')->where('creado_por_usuario_externo',$usuarioId)->orderByDesc('actualizado_en')->get()->map(fn($r)=>(array)$r)->all();}
    public function mensajes(int $usuarioId,int $id): array{$this->assertOwner($usuarioId,$id);return DB::table('siao.radar_mensajes')->where('id_conversacion',$id)->orderBy('id_mensaje')->get()->map(function($r){$a=(array)$r;$a['fuentes']=json_decode($r->fuentes??'[]',true)?:[];return $a;})->all();}

    public function conversar(int $usuarioId,string $mensaje,?int $conversationId=null): array
    {
        $mensaje=trim($mensaje);if($mensaje==='')throw new RuntimeException('Escribe una consulta para el Radar IA.');
        $conversationId=$conversationId?:$this->crearConversacion($usuarioId,$mensaje);$this->assertOwner($usuarioId,$conversationId);
        DB::table('siao.radar_mensajes')->insert(['id_conversacion'=>$conversationId,'rol'=>'USUARIO','contenido'=>$mensaje,'fuentes'=>json_encode([]),'creado_en'=>now()]);
        $programas=DB::table('externo.programas')->where('activo',true)->orderBy('nombre')->pluck('nombre')->all();
        $propuestas=DB::table('siao.radar_programas')->whereNotIn('estado',['DESCARTADO'])->orderByDesc('creado_en')->limit(20)->pluck('nombre_sugerido')->all();
        $history=DB::table('siao.radar_mensajes')->where('id_conversacion',$conversationId)->orderByDesc('id_mensaje')->limit(8)->get()->reverse()->map(fn($r)=>($r->rol==='USUARIO'?'Usuario: ':'Radar IA: ').$r->contenido)->implode("\n\n");
        $sources=$this->searchWeb($mensaje);
        if(!$this->aiConfigured()){$answer='El Radar está listo para investigar, pero falta configurar la clave del modelo gratuito en el backend. Puedes seguir guardando propuestas manualmente.';if($sources)$answer.=' La búsqueda web sí encontró '.count($sources).' fuentes para esta consulta.';$mode=$sources?'WEB_SIN_IA':'SIN_IA';}
        else{try{$answer=$this->askProvider($mensaje,$history,$programas,$propuestas,$sources);$mode=$sources?'IA_WEB':'IA_SIN_WEB';}catch(Throwable $e){$answer='No pude completar el análisis en este momento: '.$e->getMessage().' Puedes reintentar o guardar la idea para analizarla después.';$mode='ERROR_IA';}}
        DB::table('siao.radar_mensajes')->insert(['id_conversacion'=>$conversationId,'rol'=>'ASISTENTE','contenido'=>$answer,'fuentes'=>json_encode(array_map(fn($s)=>['url'=>$s['url'],'title'=>$s['title']],$sources),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES),'creado_en'=>now()]);
        DB::table('siao.radar_conversaciones')->where('id_conversacion',$conversationId)->update(['actualizado_en'=>now()]);
        return ['id_conversacion'=>$conversationId,'answer'=>$answer,'sources'=>array_map(fn($s)=>['url'=>$s['url'],'title'=>$s['title']],$sources),'mode'=>$mode];
    }

    private function searchWeb(string $message): array
    {
        $key=trim((string)config('services.tavily.key',''));if($key==='')return [];
        try{$response=Http::withToken($key)->acceptJson()->asJson()->timeout((int)config('services.tavily.timeout',25))->post((string)config('services.tavily.endpoint'),[
            'query'=>$message.' oferta académica universidades posgrado diplomado maestría tendencias Bolivia Latinoamérica','search_depth'=>'basic','max_results'=>(int)config('services.tavily.max_results',6),'include_answer'=>false,'include_raw_content'=>false,
        ]);if(!$response->successful())return [];return collect($response->json('results',[]))->map(fn($r)=>['url'=>(string)($r['url']??''),'title'=>(string)($r['title']??($r['url']??'Fuente')),'content'=>mb_substr((string)($r['content']??''),0,1800)])->filter(fn($r)=>$r['url']!=='')->values()->all();}catch(Throwable){return [];}
    }

    private function askProvider(string $message,string $history,array $programas,array $propuestas,array $sources): string
    {
        $web=collect($sources)->map(fn($s)=>"FUENTE: {$s['title']}\nURL: {$s['url']}\nCONTENIDO: {$s['content']}")->implode("\n\n---\n\n");
        $system="Eres Radar IA de SIAO/ESAM, especialista en inteligencia de mercado para educación de posgrado en Bolivia y Latinoamérica. Conversa con Coordinación Académica y sugiere diplomados, maestrías, especialidades, cursos o charlas. No crees programas oficiales ni afirmes que una propuesta está aprobada. Diferencia evidencia de sugerencias y evita duplicar la oferta vigente. Cuando propongas un programa incluye nombre, público objetivo, diferenciador y módulos/temas sugeridos. Si hay FUENTES WEB, basa las afirmaciones de mercado en ellas y menciona el nombre de la fuente; no inventes fuentes.\nPROGRAMAS VIGENTES ESAM: ".implode(' | ',$programas)."\nPROPUESTAS REGISTRADAS: ".implode(' | ',$propuestas)."\nHISTORIAL:\n{$history}\n\nFUENTES WEB RECUPERADAS:\n".($web?:'No se configuró búsqueda web o no hubo resultados.');
        if($this->provider()==='openrouter'){
            $response=Http::withToken(trim((string)config('services.openrouter.key','')))->acceptJson()->asJson()->timeout((int)config('services.openrouter.timeout',45))->withHeaders(['HTTP-Referer'=>config('app.url'),'X-Title'=>'SIAO ESAM Radar'])->post((string)config('services.openrouter.endpoint'),['model'=>$this->model(),'messages'=>[['role'=>'system','content'=>$system],['role'=>'user','content'=>$message]],'max_tokens'=>1100,'temperature'=>0.25]);
            if(!$response->successful())throw new RuntimeException($response->json('error.message')?:'OpenRouter rechazó la consulta.');$text=trim((string)$response->json('choices.0.message.content',''));if($text==='')throw new RuntimeException('La IA respondió sin texto utilizable.');return $text;
        }
        $response=Http::withToken(trim((string)config('services.openai.key','')))->acceptJson()->asJson()->timeout((int)config('services.openai.radar_timeout',55))->post('https://api.openai.com/v1/responses',['model'=>(string)config('services.openai.radar_model'),'instructions'=>$system,'input'=>$message,'max_output_tokens'=>1100,'store'=>false]);
        if(!$response->successful())throw new RuntimeException($response->json('error.message')?:'El proveedor rechazó la consulta.');$parts=[];foreach(($response->json('output')??[])as$item){if(($item['type']??'')!=='message')continue;foreach(($item['content']??[])as$content)if(($content['type']??'')==='output_text')$parts[]=(string)($content['text']??'');}$text=trim(implode("\n",$parts));if($text==='')throw new RuntimeException('La IA respondió sin texto utilizable.');return $text;
    }
    private function provider(): string{$p=strtolower(trim((string)config('services.ai.provider','openrouter')));return in_array($p,['openrouter','openai'],true)?$p:'openrouter';}
    private function aiConfigured(): bool{return $this->provider()==='openrouter'?trim((string)config('services.openrouter.key',''))!=='':trim((string)config('services.openai.key',''))!=='';}
    private function model(): string{return $this->provider()==='openrouter'?(trim((string)config('services.openrouter.model','openrouter/free'))?:'openrouter/free'):(trim((string)config('services.openai.radar_model','gpt-6.2-astra'))?:'gpt-6.2-astra');}
    private function crearConversacion(int $usuarioId,string $message): int{return DB::table('siao.radar_conversaciones')->insertGetId(['titulo'=>mb_substr($message,0,170),'creado_por_usuario_externo'=>$usuarioId,'estado'=>'ACTIVA','creado_en'=>now(),'actualizado_en'=>now()],'id_conversacion');}
    private function assertOwner(int $usuarioId,int $id): void{if(!DB::table('siao.radar_conversaciones')->where('id_conversacion',$id)->where('creado_por_usuario_externo',$usuarioId)->exists())throw new RuntimeException('Conversación del Radar no encontrada.');}
}
