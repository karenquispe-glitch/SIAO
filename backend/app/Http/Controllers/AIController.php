<?php
namespace App\Http\Controllers; use App\Services\AI\AssistantService; use Illuminate\Http\Request; class AIController extends Controller{public function assistant(Request $r,AssistantService $s){return response()->json($s->answer((string)$r->input('message',''),(array)$r->input('context',[])));}}
