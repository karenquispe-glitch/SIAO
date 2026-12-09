<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class AssistantService
{
    public function answer(string $message, array $context, array $auth): array
    {
        $message=trim($message); if($message==='') throw new RuntimeException('Escribe una consulta para el Asistente SIAO.');
        $role=$this->resolveRole($context,$auth); $screen=mb_substr((string)($context['screen']??''),0,180); $articles=$this->findKnowledge($message,$role);
        if(!$this->configured()) return $this->knowledgeFallback($message,$role,$articles);
        $knowledge=collect($articles)->map(fn($a)=>"ARTÍCULO: {$a['titulo']}\nCATEGORÍA: {$a['categoria']}\nCONTENIDO: {$a['contenido']}")->implode("\n\n---\n\n") ?: 'No se encontraron artículos relevantes de la Base de conocimiento para esta consulta.';
        $instructions="Eres el Asistente SIAO de ESAM. Responde en español, claro y breve. Usa únicamente contexto autorizado y la Base de conocimiento. No inventes estados de estudiantes, pagos, documentos, credenciales, fechas, políticas ni procedimientos. Si falta información, indícalo y deriva al área responsable. No reveles información interna que no corresponda al rol.\nRol activo: {$role}\nPantalla: {$screen}\n\nBASE DE CONOCIMIENTO AUTORIZADA:\n{$knowledge}";
        try{
            $answer=$this->callModel($instructions,$message,500);
            return ['answer'=>$answer,'mode'=>'IA','model'=>$this->model(),'provider'=>$this->provider(),'sources'=>array_map(fn($a)=>['id'=>$a['id_articulo'],'titulo'=>$a['titulo'],'categoria'=>$a['categoria']],$articles)];
        }catch(Throwable $e){$fallback=$this->knowledgeFallback($message,$role,$articles);$fallback['mode']='BASE_CONOCIMIENTO_FALLBACK';$fallback['warning']='La IA no respondió: '.$e->getMessage();return $fallback;}
    }

    public function integrationStatus(bool $probe=false): array
    {
        $provider=$this->provider();
        if(!$this->configured()) return ['codigo'=>'IA_ASISTENTE','nombre'=>'Asistente IA','estado'=>'NO_CONFIGURADA','detalle'=>$provider==='openrouter'?'El asistente funciona con la Base de conocimiento. Falta OPENROUTER_API_KEY para habilitar el modelo gratuito.':'El asistente funciona con la Base de conocimiento. Falta la clave del proveedor configurado.','solo_lectura'=>false,'metadatos'=>['proveedor'=>$provider,'modo'=>'Base de conocimiento','modelo'=>$this->model()]];
        if(!$probe) return ['codigo'=>'IA_ASISTENTE','nombre'=>'Asistente IA','estado'=>'CONFIGURADA','detalle'=>'La clave está configurada en el backend. Usa “Probar conexión” para validar una respuesta real.','solo_lectura'=>false,'metadatos'=>['proveedor'=>$provider,'modo'=>'IA + Base de conocimiento','modelo'=>$this->model()]];
        try{$answer=$this->callModel('Responde exactamente SIAO_OK.','Prueba de conexión.',32);return ['codigo'=>'IA_ASISTENTE','nombre'=>'Asistente IA','estado'=>'CONECTADA','detalle'=>'El proveedor respondió correctamente desde Laravel.','solo_lectura'=>false,'metadatos'=>['proveedor'=>$provider,'modelo'=>$this->model(),'respuesta'=>mb_substr($answer,0,80)]];}
        catch(Throwable $e){return ['codigo'=>'IA_ASISTENTE','nombre'=>'Asistente IA','estado'=>'ERROR','detalle'=>'No se pudo contactar al proveedor: '.$e->getMessage(),'solo_lectura'=>false,'metadatos'=>['proveedor'=>$provider,'modelo'=>$this->model()]];}
    }

    private function callModel(string $system,string $user,int $maxTokens): string
    {
        if($this->provider()==='openrouter'){
            $response=Http::withToken(trim((string)config('services.openrouter.key','')))->acceptJson()->asJson()->timeout((int)config('services.openrouter.timeout',45))->withHeaders(['HTTP-Referer'=>config('app.url'),'X-Title'=>'SIAO ESAM'])->post((string)config('services.openrouter.endpoint'),[
                'model'=>$this->model(),'messages'=>[['role'=>'system','content'=>$system],['role'=>'user','content'=>$user]],'max_tokens'=>$maxTokens,'temperature'=>0.2,
            ]);
            if(!$response->successful()) throw new RuntimeException($response->json('error.message') ?: 'OpenRouter rechazó la solicitud.');
            $text=trim((string)$response->json('choices.0.message.content','')); if($text==='') throw new RuntimeException('El modelo respondió sin texto utilizable.'); return $text;
        }
        $response=Http::withToken(trim((string)config('services.openai.key','')))->acceptJson()->asJson()->timeout((int)config('services.openai.timeout',35))->post('https://api.openai.com/v1/responses',['model'=>$this->model(),'instructions'=>$system,'input'=>$user,'max_output_tokens'=>$maxTokens,'store'=>false]);
        if(!$response->successful()) throw new RuntimeException($response->json('error.message') ?: 'El proveedor rechazó la solicitud.');
        $parts=[];foreach(($response->json('output')??[]) as $item){if(($item['type']??null)!=='message')continue;foreach(($item['content']??[]) as $content)if(($content['type']??null)==='output_text'&&isset($content['text']))$parts[]=$content['text'];}
        $text=trim(implode("\n",$parts));if($text==='')throw new RuntimeException('El modelo respondió sin texto utilizable.');return $text;
    }
    private function provider(): string{$p=strtolower(trim((string)config('services.ai.provider','openrouter')));return in_array($p,['openrouter','openai'],true)?$p:'openrouter';}
    private function configured(): bool{return $this->provider()==='openrouter'?trim((string)config('services.openrouter.key',''))!=='':trim((string)config('services.openai.key',''))!=='';}
    private function model(): string{return $this->provider()==='openrouter'?(trim((string)config('services.openrouter.model','openrouter/free'))?:'openrouter/free'):(trim((string)config('services.openai.model','gpt-6-luna'))?:'gpt-6-luna');}
    private function resolveRole(array $context,array $auth): string{if(($auth['tipo_usuario']??null)==='ESTUDIANTE')return 'ESTUDIANTE';$requested=strtoupper((string)($context['role']??''));$roles=collect($auth['user']['roles']??[])->pluck('code')->map(fn($r)=>strtoupper((string)$r))->all();if($requested&&in_array($requested,$roles,true))return $requested;return strtoupper((string)($auth['user']['active_role']??($roles[0]??'')));}
    private function findKnowledge(string $message,string $role): array{$rows=DB::table('siao.base_conocimiento')->where('activo',true)->orderByDesc('actualizado_en')->limit(100)->get();$terms=collect(preg_split('/[^\\pL\\pN]+/u',mb_strtolower($message))?:[])->filter(fn($t)=>mb_strlen($t)>=4)->unique()->values()->all();$scored=[];foreach($rows as $row){$visible=$this->decodeRoles($row->roles_visibles??null);if(!in_array('TODOS',$visible,true)&&!in_array($role,$visible,true))continue;$haystack=mb_strtolower(implode(' ',[$row->titulo??'',$row->categoria??'',$row->palabras_clave??'',$row->contenido??'']));$score=0;foreach($terms as $term){if(str_contains(mb_strtolower((string)($row->titulo??'')),$term))$score+=5;if(str_contains(mb_strtolower((string)($row->palabras_clave??'')),$term))$score+=4;if(str_contains(mb_strtolower((string)($row->categoria??'')),$term))$score+=2;if(str_contains($haystack,$term))$score+=1;}if($score>0||count($terms)===0)$scored[]=['score'=>$score]+(array)$row;}usort($scored,fn($a,$b)=>$b['score']<=>$a['score']);return array_slice($scored,0,6);}
    private function decodeRoles(mixed $value): array{if(is_array($value))return array_map('strtoupper',$value);$decoded=json_decode((string)$value,true);return is_array($decoded)?array_map(fn($r)=>strtoupper((string)$r),$decoded):['TODOS'];}
    private function knowledgeFallback(string $message,string $role,array $articles): array{if(!$articles)return ['answer'=>'No encontré una respuesta autorizada en la Base de conocimiento para esta consulta. Puedes derivarla al área responsable o pedir soporte.','mode'=>'BASE_CONOCIMIENTO','model'=>null,'sources'=>[]];$selected=array_slice($articles,0,2);return ['answer'=>implode("\n\n",array_map(fn($a)=>$a['titulo'].': '.$a['contenido'],$selected)),'mode'=>'BASE_CONOCIMIENTO','model'=>null,'sources'=>array_map(fn($a)=>['id'=>$a['id_articulo'],'titulo'=>$a['titulo'],'categoria'=>$a['categoria']],$selected)];}
}
