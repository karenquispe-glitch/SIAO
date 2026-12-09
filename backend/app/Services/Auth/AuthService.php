<?php

namespace App\Services\Auth;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class AuthService
{
    public function login(string $email, string $password): array
    {
        $email = mb_strtolower(trim($email));

        $usuario = DB::table('externo.usuarios')
            ->whereRaw('LOWER(correo) = ?', [$email])
            ->where('activo', true)
            ->first();

        if ($usuario) {
            $credencial = $this->credencial('USUARIO', (int) $usuario->id_usuario);
            if ($credencial && Hash::check($password, $credencial->password_hash)) {
                return $this->crearSesion($credencial, $this->contextoUsuario($usuario));
            }
        }

        $estudiante = DB::table('externo.estudiantes')
            ->whereRaw('LOWER(correo) = ?', [$email])
            ->first();

        if ($estudiante) {
            $credencial = $this->credencial('ESTUDIANTE', (int) $estudiante->id_estudiante);
            if ($credencial && Hash::check($password, $credencial->password_hash)) {
                return $this->crearSesion($credencial, $this->contextoEstudiante($estudiante));
            }
        }

        throw new RuntimeException('Credenciales incorrectas o acceso no habilitado.');
    }

    public function resolverToken(?string $token): ?array
    {
        if (!$token) return null;

        $hash = hash('sha256', $token);
        $sesion = DB::table('siao.sesiones_api as s')
            ->join('siao.credenciales_acceso as c', 'c.id_credencial', '=', 's.id_credencial')
            ->where('s.token_hash', $hash)
            ->where('s.expira_en', '>', now())
            ->where('c.activo', true)
            ->select('s.id_sesion', 's.id_credencial', 'c.tipo_usuario', 'c.id_externo')
            ->first();

        if (!$sesion) return null;

        DB::table('siao.sesiones_api')
            ->where('id_sesion', $sesion->id_sesion)
            ->update(['ultima_actividad' => now()]);

        if ($sesion->tipo_usuario === 'USUARIO') {
            $usuario = DB::table('externo.usuarios')
                ->where('id_usuario', $sesion->id_externo)
                ->where('activo', true)
                ->first();

            if (!$usuario) return null;

            return [
                'id_sesion' => (int) $sesion->id_sesion,
                'id_credencial' => (int) $sesion->id_credencial,
                'tipo_usuario' => 'USUARIO',
                'id_externo' => (int) $sesion->id_externo,
                'user' => $this->contextoUsuario($usuario),
            ];
        }

        $estudiante = DB::table('externo.estudiantes')
            ->where('id_estudiante', $sesion->id_externo)
            ->first();

        if (!$estudiante) return null;

        return [
            'id_sesion' => (int) $sesion->id_sesion,
            'id_credencial' => (int) $sesion->id_credencial,
            'tipo_usuario' => 'ESTUDIANTE',
            'id_externo' => (int) $sesion->id_externo,
            'user' => $this->contextoEstudiante($estudiante),
        ];
    }

    public function logout(?string $token): void
    {
        if (!$token) return;
        DB::table('siao.sesiones_api')->where('token_hash', hash('sha256', $token))->delete();
    }

    private function credencial(string $tipo, int $idExterno): ?object
    {
        return DB::table('siao.credenciales_acceso')
            ->where('tipo_usuario', $tipo)
            ->where('id_externo', $idExterno)
            ->where('activo', true)
            ->first();
    }

    private function crearSesion(object $credencial, array $user): array
    {
        DB::table('siao.sesiones_api')->where('expira_en', '<', now())->delete();

        $token = Str::random(80);
        DB::table('siao.sesiones_api')->insert([
            'id_credencial' => $credencial->id_credencial,
            'token_hash' => hash('sha256', $token),
            'expira_en' => now()->addHours(12),
            'creada_en' => now(),
            'ultima_actividad' => now(),
        ]);

        DB::table('siao.credenciales_acceso')
            ->where('id_credencial', $credencial->id_credencial)
            ->update(['ultimo_acceso' => now(), 'actualizado_en' => now()]);

        return ['token' => $token, 'user' => $user];
    }

    private function permisosRol(int $rolId): array
    {
        return DB::table('siao.rol_permisos as rp')
            ->join('siao.permisos as p', 'p.id_permiso', '=', 'rp.id_permiso')
            ->where('rp.id_rol', $rolId)
            ->where('rp.activo', true)
            ->where('p.activo', true)
            ->orderBy('p.codigo')
            ->pluck('p.codigo')
            ->values()->all();
    }

    private function contextoUsuario(object $usuario): array
    {
        $roles = DB::table('siao.accesos_siao as a')
            ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
            ->where('a.id_usuario_externo', $usuario->id_usuario)
            ->where('a.activo', true)
            ->where('r.activo', true)
            ->where('r.codigo', '<>', 'ESTUDIANTE')
            ->orderByDesc('a.es_principal')
            ->orderBy('r.nombre')
            ->get(['r.id_rol', 'r.codigo as code', 'r.nombre as name', 'a.es_principal as is_primary'])
            ->map(fn ($r) => [
                'code' => $r->code,
                'name' => $r->name,
                'is_primary' => (bool) $r->is_primary,
                'permissions' => $this->permisosRol((int) $r->id_rol),
            ])->values()->all();

        if (!$roles) {
            throw new RuntimeException('El usuario no tiene roles habilitados en SIAO.');
        }

        $sede = DB::table('externo.sedes')
            ->where('id_sede', $usuario->id_sede)
            ->where('activa', true)
            ->first();

        $sedes = $sede ? [[
            'id' => (int) $sede->id_sede,
            'name' => $sede->nombre,
        ]] : [];

        return [
            'id_externo' => (int) $usuario->id_usuario,
            'tipo' => 'USUARIO',
            'nombre' => $usuario->nombre_completo,
            'correo' => $usuario->correo,
            'cargo' => $usuario->cargo,
            'roles' => $roles,
            'sedes' => $sedes,
            'active_role' => $roles[0]['code'],
            'active_sede' => $sedes[0]['id'] ?? null,
        ];
    }

    private function contextoEstudiante(object $estudiante): array
    {
        $inscripcion = DB::table('externo.inscripciones as i')
            ->join('externo.sedes as s', 's.id_sede', '=', 'i.id_sede')
            ->where('i.id_estudiante', $estudiante->id_estudiante)
            ->orderByDesc('i.fecha_inscripcion')
            ->select('i.id_sede', 's.nombre as sede_nombre')
            ->first();

        $sedes = $inscripcion ? [[
            'id' => (int) $inscripcion->id_sede,
            'name' => $inscripcion->sede_nombre,
        ]] : [];

        $rol = DB::table('siao.roles')->where('codigo', 'ESTUDIANTE')->first();
        $permissions = $rol ? $this->permisosRol((int) $rol->id_rol) : [];

        return [
            'id_externo' => (int) $estudiante->id_estudiante,
            'tipo' => 'ESTUDIANTE',
            'nombre' => trim($estudiante->nombres.' '.$estudiante->apellidos),
            'correo' => $estudiante->correo,
            'cargo' => 'Estudiante/Postulante',
            'roles' => [[
                'code' => 'ESTUDIANTE',
                'name' => 'Portal Estudiante',
                'is_primary' => true,
                'permissions' => $permissions,
            ]],
            'sedes' => $sedes,
            'active_role' => 'ESTUDIANTE',
            'active_sede' => $sedes[0]['id'] ?? null,
        ];
    }
}
