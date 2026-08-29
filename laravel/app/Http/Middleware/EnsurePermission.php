<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (!$user || !$user->hasPermission($permission)) {
            if ($request->expectsJson()) {
                return response()->json(['message' => 'Acceso denegado. Permiso insuficiente.'], 403);
            }
            abort(403, 'Acceso denegado. No cuenta con el permiso (' . $permission . ') para realizar esta acción.');
        }

        return $next($request);
    }
}
