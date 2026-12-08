<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Services\Portal\PortalService;
use Illuminate\Http\Request;

class PortalController extends Controller
{
    public function me(Request $request, PortalService $service)
    {
        $auth = $request->attributes->get('siao_auth');
        return response()->json($service->estudiante((int) $auth['id_externo']));
    }
}
