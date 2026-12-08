<?php

namespace App\Http\Middleware;

use App\Services\Auth\AuthService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiTokenAuth
{
    public function __construct(private AuthService $auth) {}

    public function handle(Request $request, Closure $next): Response
    {
        $context = $this->auth->resolverToken($request->bearerToken());

        if (!$context) {
            return response()->json(['message' => 'Sesión no válida o expirada.'], 401);
        }

        $request->attributes->set('siao_auth', $context);
        return $next($request);
    }
}
