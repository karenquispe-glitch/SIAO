<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (!$user || !$user->hasRole($role)) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Acceso denegado. No posee el rol requerido.'], 403);
            }
            abort(403, 'Acceso denegado. No posee el rol requerido para acceder a esta vista.');
        }

        return $next($request);
    }
}
