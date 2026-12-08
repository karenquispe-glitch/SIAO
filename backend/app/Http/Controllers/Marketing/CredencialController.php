<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Services\Shared\CredencialService;
use Illuminate\Http\Request;

class CredencialController extends Controller
{
    public function store(int $id, Request $request, CredencialService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->solicitar($id, (int) $auth['id_externo']));
    }
}
