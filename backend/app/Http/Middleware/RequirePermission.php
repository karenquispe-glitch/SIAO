<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class RequirePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $context = $request->attributes->get('siao_auth');

        if (!$context) {
            return response()->json(['message' => 'No autenticado.'], 401);
        }

        $user = $context['user'] ?? [];
        $activeRole = strtoupper((string) ($request->header('X-SIAO-Role') ?: ($user['active_role'] ?? '')));

        if ($context['tipo_usuario'] === 'ESTUDIANTE') {
            $activeRole = 'ESTUDIANTE';
        }

        if (!$activeRole) {
            return response()->json(['message' => 'No se pudo determinar el rol activo.'], 403);
        }

        $roleAssigned = collect($user['roles'] ?? [])->contains(fn ($r) => ($r['code'] ?? null) === $activeRole);
        if (!$roleAssigned) {
            return response()->json(['message' => 'El rol activo no está asignado al usuario.'], 403);
        }

        $allowed = DB::table('siao.rol_permisos as rp')
            ->join('siao.roles as r', 'r.id_rol', '=', 'rp.id_rol')
            ->join('siao.permisos as p', 'p.id_permiso', '=', 'rp.id_permiso')
            ->where('r.codigo', $activeRole)
            ->where('r.activo', true)
            ->where('p.codigo', $permission)
            ->where('p.activo', true)
            ->where('rp.activo', true)
            ->exists();

        if (!$allowed) {
            return response()->json([
                'message' => 'El rol activo no tiene permiso para realizar esta acción.',
                'permission' => $permission,
            ], 403);
        }

        $request->attributes->set('siao_active_role', $activeRole);
        return $next($request);
    }
}
