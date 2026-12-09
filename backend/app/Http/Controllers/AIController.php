<?php

namespace App\Http\Controllers;

use App\Services\AI\AssistantService;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function assistant(Request $request, AssistantService $service)
    {
        $data = $request->validate([
            'message' => ['required','string','max:4000'],
            'context' => ['nullable','array'],
            'context.role' => ['nullable','string','max:40'],
            'context.screen' => ['nullable','string','max:180'],
            'context.sedeId' => ['nullable','integer'],
            'context.recordId' => ['nullable','integer'],
        ]);

        return response()->json($service->answer(
            $data['message'],
            (array) ($data['context'] ?? []),
            (array) $request->attributes->get('siao_auth', [])
        ));
    }
}
