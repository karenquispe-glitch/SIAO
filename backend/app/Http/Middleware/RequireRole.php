<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class RequireRole
{
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $context = $request->attributes->get('siao_auth');
        if (!$context) return response()->json(['message' => 'No autenticado.'], 401);

        $role = strtoupper($role);
        $headerRole = strtoupper((string) $request->header('X-SIAO-Role'));

        if ($context['tipo_usuario'] === 'ESTUDIANTE') {
            if ($role !== 'ESTUDIANTE') return response()->json(['message' => 'No autorizado para este módulo.'], 403);
            return $next($request);
        }

        $tieneRol = DB::table('siao.accesos_siao as a')
            ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
            ->where('a.id_usuario_externo', $context['id_externo'])
            ->where('a.activo', true)
            ->where('r.activo', true)
            ->where('r.codigo', $role)
            ->exists();

        if (!$tieneRol) return response()->json(['message' => 'No autorizado para este módulo.'], 403);

        // Si el frontend informó un rol activo, debe coincidir con el módulo usado.
        if ($headerRole && $headerRole !== $role) {
            return response()->json(['message' => 'Cambia al rol correspondiente antes de usar este módulo.'], 403);
        }

        return $next($request);
    }
}
