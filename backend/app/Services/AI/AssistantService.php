<?php
namespace App\Services\AI;
class AssistantService{public function answer(string $message,array $context):array{return ['answer'=>'Asistente SIAO preparado. La conexión con el proveedor de IA se implementará únicamente en App\Services\AI.','context'=>$context];}}
