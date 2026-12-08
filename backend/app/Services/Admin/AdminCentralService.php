<?php

namespace App\Services\Admin;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Throwable;

class AdminCentralService
{
    public function resumen(): array
    {
        return [
            'usuarios_habilitados' => DB::table('siao.credenciales_acceso')
                ->where('tipo_usuario', 'USUARIO')->where('activo', true)->count(),
            'roles_activos' => DB::table('siao.roles')->where('activo', true)->count(),
            'programas_activos' => DB::table('externo.programas')->where('activo', true)->count(),
            'credenciales_pendientes' => DB::table('siao.solicitudes_credenciales')
                ->whereRaw('UPPER(estado) = ?', ['PENDIENTE'])->count(),
            'alertas_activas' => DB::table('siao.alertas')->where('estado', 'ACTIVA')->count(),
            'seguimientos_abiertos' => DB::table('siao.seguimiento_casos')
                ->whereIn('estado', ['ABIERTO','EN_PROCESO','DERIVADO'])->count(),
            'auditoria_hoy' => DB::table('siao.auditoria')->whereDate('creada_en', now()->toDateString())->count(),
            'articulos_activos' => DB::table('siao.base_conocimiento')->where('activo', true)->count(),
        ];
    }

    public function usuarios(): array
    {
        $users = DB::table('externo.usuarios as u')
            ->leftJoin('siao.credenciales_acceso as c', function ($join) {
                $join->on('c.id_externo', '=', 'u.id_usuario')
                    ->where('c.tipo_usuario', '=', 'USUARIO');
            })
            ->leftJoin('externo.sedes as s', 's.id_sede', '=', 'u.id_sede')
            ->select(
                'u.id_usuario', 'u.nombre_completo', 'u.correo', 'u.cargo',
                'u.activo as activo_externo', 's.nombre as sede',
                DB::raw('COALESCE(c.activo, FALSE) as acceso_siao')
            )
            ->orderBy('u.nombre_completo')
            ->get();

        return $users->map(function ($user) {
            $roles = DB::table('siao.accesos_siao as a')
                ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
                ->where('a.id_usuario_externo', $user->id_usuario)
                ->select('r.id_rol', 'r.codigo', 'r.nombre', 'r.activo as rol_activo', 'a.activo as asignacion_activa', 'a.es_principal')
                ->orderByDesc('a.es_principal')->orderBy('r.nombre')->get();

            return [
                'id_usuario' => (int) $user->id_usuario,
                'nombre' => $user->nombre_completo,
                'correo' => $user->correo,
                'cargo' => $user->cargo,
                'sede' => $user->sede,
                'activo_externo' => (bool) $user->activo_externo,
                'acceso_siao' => (bool) $user->acceso_siao,
                'roles' => $roles,
            ];
        })->values()->all();
    }

    public function cambiarAccesoUsuario(int $usuarioId, bool $activo, int $actorId): array
    {
        if ($usuarioId === $actorId && !$activo) {
            throw ValidationException::withMessages(['usuario' => 'No puedes desactivar tu propio acceso mientras administras el sistema.']);
        }

        $credencial = DB::table('siao.credenciales_acceso')
            ->where('tipo_usuario', 'USUARIO')->where('id_externo', $usuarioId)->first();

        if (!$credencial) {
            throw ValidationException::withMessages(['usuario' => 'El usuario todavía no tiene credencial de acceso SIAO.']);
        }

        DB::table('siao.credenciales_acceso')
            ->where('id_credencial', $credencial->id_credencial)
            ->update(['activo' => $activo, 'actualizado_en' => now()]);

        $this->auditar($actorId, 'CAMBIAR_ACCESO_USUARIO', 'ADMIN', 'usuario', (string) $usuarioId, ['activo' => $activo]);

        return ['message' => $activo ? 'Acceso SIAO activado.' : 'Acceso SIAO desactivado.'];
    }

    public function asignarRol(int $usuarioId, string $codigoRol, bool $activo, int $actorId): array
    {
        $rol = DB::table('siao.roles')->where('codigo', strtoupper($codigoRol))->first();
        if (!$rol) abort(404, 'Rol no encontrado.');

        if ($rol->codigo === 'ADMIN' && !$activo) {
            $otrosAdmins = DB::table('siao.accesos_siao as a')
                ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
                ->where('r.codigo', 'ADMIN')->where('a.activo', true)
                ->where('a.id_usuario_externo', '<>', $usuarioId)->count();
            if ($otrosAdmins < 1) {
                throw ValidationException::withMessages(['rol' => 'No se puede quitar el último Administrador Central activo.']);
            }
        }

        $actual = DB::table('siao.accesos_siao')
            ->where('id_usuario_externo', $usuarioId)->where('id_rol', $rol->id_rol)->first();

        if ($actual) {
            DB::table('siao.accesos_siao')->where('id_acceso', $actual->id_acceso)->update(['activo' => $activo]);
        } else {
            DB::table('siao.accesos_siao')->insert([
                'id_usuario_externo' => $usuarioId,
                'id_rol' => $rol->id_rol,
                'es_principal' => false,
                'activo' => $activo,
                'creado_en' => now(),
            ]);
        }

        $this->auditar($actorId, 'CAMBIAR_ROL_USUARIO', 'ADMIN', 'usuario', (string) $usuarioId, [
            'rol' => $rol->codigo, 'activo' => $activo,
        ]);

        return ['message' => $activo ? 'Rol habilitado para el usuario.' : 'Rol retirado del usuario.'];
    }

    public function roles(): array
    {
        return DB::table('siao.roles as r')
            ->leftJoin('siao.accesos_siao as a', function ($join) {
                $join->on('a.id_rol', '=', 'r.id_rol')->where('a.activo', '=', true);
            })
            ->select('r.id_rol', 'r.codigo', 'r.nombre', 'r.descripcion', 'r.activo', DB::raw('COUNT(a.id_acceso) as usuarios_activos'))
            ->groupBy('r.id_rol', 'r.codigo', 'r.nombre', 'r.descripcion', 'r.activo')
            ->orderBy('r.nombre')->get()->map(fn ($r) => (array) $r)->all();
    }

    public function cambiarEstadoRol(int $rolId, bool $activo, int $actorId): array
    {
        $rol = DB::table('siao.roles')->where('id_rol', $rolId)->first();
        if (!$rol) abort(404, 'Rol no encontrado.');
        if ($rol->codigo === 'ADMIN' && !$activo) {
            throw ValidationException::withMessages(['rol' => 'El rol Administrador Central no puede desactivarse desde la aplicación.']);
        }

        DB::table('siao.roles')->where('id_rol', $rolId)->update(['activo' => $activo]);
        $this->auditar($actorId, 'CAMBIAR_ESTADO_ROL', 'ADMIN', 'rol', (string) $rolId, ['codigo' => $rol->codigo, 'activo' => $activo]);
        return ['message' => 'Estado del rol actualizado.'];
    }

    public function programas(): array
    {
        return DB::table('externo.programas as p')
            ->leftJoin('externo.sedes as s', 's.id_sede', '=', 'p.id_sede')
            ->leftJoin('siao.requisitos_programa as rp', function ($join) {
                $join->on('rp.id_programa_externo', '=', 'p.id_programa')->where('rp.activo', '=', true);
            })
            ->select('p.id_programa', 'p.nombre', 'p.tipo', 'p.modalidad', 'p.activo', 's.nombre as sede', DB::raw('COUNT(rp.id_requisito_programa) as requisitos'))
            ->groupBy('p.id_programa', 'p.nombre', 'p.tipo', 'p.modalidad', 'p.activo', 's.nombre')
            ->orderBy('p.nombre')->get()->map(fn ($r) => (array) $r)->all();
    }

    public function catalogoRequisitos(): array
    {
        return DB::table('siao.catalogo_requisitos')->orderBy('nombre')->get()->map(fn ($r) => (array) $r)->all();
    }

    public function agregarRequisitoPrograma(int $programaId, array $data, int $actorId): array
    {
        if (!DB::table('externo.programas')->where('id_programa', $programaId)->exists()) abort(404, 'Programa no encontrado.');

        $idRequisito = (int) $data['id_requisito'];
        if (!DB::table('siao.catalogo_requisitos')->where('id_requisito', $idRequisito)->exists()) abort(404, 'Requisito no encontrado.');

        DB::table('siao.requisitos_programa')->updateOrInsert(
            ['id_programa_externo' => $programaId, 'id_requisito' => $idRequisito],
            [
                'obligatorio' => (bool) ($data['obligatorio'] ?? true),
                'requiere_archivo' => (bool) ($data['requiere_archivo'] ?? true),
                'formatos_permitidos' => $data['formatos_permitidos'] ?? 'PDF,JPG,PNG',
                'instrucciones' => $data['instrucciones'] ?? null,
                'requiere_revision' => (bool) ($data['requiere_revision'] ?? true),
                'orden' => (int) ($data['orden'] ?? 1),
                'activo' => true,
            ]
        );

        $this->auditar($actorId, 'ASIGNAR_REQUISITO_PROGRAMA', 'ADMIN', 'programa', (string) $programaId, ['id_requisito' => $idRequisito]);
        return ['message' => 'Requisito asignado al programa.'];
    }

    public function actualizarRequisitoPrograma(int $id, array $data, int $actorId): array
    {
        $actual = DB::table('siao.requisitos_programa')->where('id_requisito_programa', $id)->first();
        if (!$actual) abort(404, 'Requisito del programa no encontrado.');

        $permitidos = ['obligatorio','requiere_archivo','formatos_permitidos','instrucciones','requiere_revision','orden','activo'];
        $update = [];
        foreach ($permitidos as $key) {
            if (array_key_exists($key, $data)) $update[$key] = $data[$key];
        }
        if ($update) DB::table('siao.requisitos_programa')->where('id_requisito_programa', $id)->update($update);

        $this->auditar($actorId, 'ACTUALIZAR_REQUISITO_PROGRAMA', 'ADMIN', 'requisito_programa', (string) $id, $update);
        return ['message' => 'Requisito actualizado.'];
    }

    public function reglas(): array
    {
        $r = DB::table('siao.seguimiento_configuracion')->where('id_config', 1)->first();
        return $r ? (array) $r : [
            'id_config' => 1,
            'alerta_media_minutos' => 120,
            'alerta_alta_minutos' => 240,
            'alerta_critica_minutos' => 480,
        ];
    }

    public function actualizarReglas(array $data, int $actorId): array
    {
        $media = (int) $data['alerta_media_minutos'];
        $alta = (int) $data['alerta_alta_minutos'];
        $critica = (int) $data['alerta_critica_minutos'];
        if (!($media < $alta && $alta < $critica)) {
            throw ValidationException::withMessages(['reglas' => 'Los umbrales deben cumplir: MEDIA < ALTA < CRÍTICA.']);
        }

        DB::table('siao.seguimiento_configuracion')->updateOrInsert(
            ['id_config' => 1],
            [
                'alerta_media_minutos' => $media,
                'alerta_alta_minutos' => $alta,
                'alerta_critica_minutos' => $critica,
                'actualizado_en' => now(),
            ]
        );
        $this->auditar($actorId, 'ACTUALIZAR_REGLAS_SEGUIMIENTO', 'ADMIN', 'seguimiento_configuracion', '1', compact('media','alta','critica'));
        return ['message' => 'Reglas automáticas actualizadas.'];
    }

    public function articulos(): array
    {
        return DB::table('siao.base_conocimiento as b')
            ->leftJoin('externo.usuarios as u', 'u.id_usuario', '=', 'b.actualizado_por_usuario_externo')
            ->select('b.*', 'u.nombre_completo as actualizado_por')
            ->orderByDesc('b.activo')->orderBy('b.categoria')->orderBy('b.titulo')->get()->map(fn ($r) => (array) $r)->all();
    }

    public function crearArticulo(array $data, int $actorId): array
    {
        $id = DB::table('siao.base_conocimiento')->insertGetId([
            'titulo' => trim($data['titulo']),
            'categoria' => trim($data['categoria'] ?? 'General'),
            'contenido' => trim($data['contenido']),
            'activo' => true,
            'creado_por_usuario_externo' => $actorId,
            'actualizado_por_usuario_externo' => $actorId,
            'creado_en' => now(),
            'actualizado_en' => now(),
        ], 'id_articulo');
        $this->auditar($actorId, 'CREAR_ARTICULO', 'ADMIN', 'base_conocimiento', (string) $id, ['titulo' => $data['titulo']]);
        return ['message' => 'Artículo creado.', 'id_articulo' => $id];
    }

    public function actualizarArticulo(int $id, array $data, int $actorId): array
    {
        if (!DB::table('siao.base_conocimiento')->where('id_articulo', $id)->exists()) abort(404, 'Artículo no encontrado.');
        $update = ['actualizado_por_usuario_externo' => $actorId, 'actualizado_en' => now()];
        foreach (['titulo','categoria','contenido','activo'] as $key) {
            if (array_key_exists($key, $data)) $update[$key] = $data[$key];
        }
        DB::table('siao.base_conocimiento')->where('id_articulo', $id)->update($update);
        $this->auditar($actorId, 'ACTUALIZAR_ARTICULO', 'ADMIN', 'base_conocimiento', (string) $id, $update);
        return ['message' => 'Artículo actualizado.'];
    }

    public function integraciones(): array
    {
        return [
            $this->probarIntegracion('BD_INSTITUCIONAL'),
            $this->probarIntegracion('DOCUMENTOS'),
            $this->probarIntegracion('IA_ASISTENTE'),
        ];
    }

    public function probarIntegracion(string $codigo): array
    {
        $codigo = strtoupper($codigo);
        if ($codigo === 'BD_INSTITUCIONAL') {
            try {
                DB::table('externo.usuarios')->limit(1)->get();
                return [
                    'codigo' => $codigo,
                    'nombre' => 'Base institucional',
                    'estado' => 'CONECTADA',
                    'detalle' => 'Esquema externo disponible. En la demo representa la conexión institucional de solo lectura.',
                    'solo_lectura' => true,
                ];
            } catch (Throwable $e) {
                return ['codigo'=>$codigo,'nombre'=>'Base institucional','estado'=>'ERROR','detalle'=>'No se pudo consultar el origen externo.','solo_lectura'=>true];
            }
        }
        if ($codigo === 'DOCUMENTOS') {
            $ok = is_dir(storage_path('app')) && is_writable(storage_path('app'));
            return [
                'codigo' => $codigo,
                'nombre' => 'Almacenamiento documental',
                'estado' => $ok ? 'DISPONIBLE' : 'ERROR',
                'detalle' => $ok ? 'Laravel puede acceder al almacenamiento local de documentos.' : 'El almacenamiento no está disponible o no tiene permisos de escritura.',
                'solo_lectura' => false,
            ];
        }
        if ($codigo === 'IA_ASISTENTE') {
            $configured = (bool) (config('services.openai.key') ?: getenv('OPENAI_API_KEY'));
            return [
                'codigo' => $codigo,
                'nombre' => 'Asistente IA',
                'estado' => $configured ? 'CONFIGURADA' : 'NO_CONFIGURADA',
                'detalle' => $configured ? 'Existe una clave de proveedor configurada en el entorno.' : 'La interfaz está disponible, pero no se detectó una clave de proveedor en el entorno.',
                'solo_lectura' => false,
            ];
        }
        abort(404, 'Integración no reconocida.');
    }

    public function auditoria(int $limit = 200): array
    {
        return DB::table('siao.auditoria as a')
            ->leftJoin('externo.usuarios as u', 'u.id_usuario', '=', 'a.id_usuario_externo')
            ->select('a.*', 'u.nombre_completo as usuario')
            ->orderByDesc('a.creada_en')->limit(min(max($limit, 1), 500))
            ->get()->map(fn ($r) => (array) $r)->all();
    }

    public function configuracion(): array
    {
        return DB::table('siao.configuracion_sistema')->orderBy('clave')->get()->map(fn ($r) => (array) $r)->all();
    }

    public function actualizarConfiguracion(array $items, int $actorId): array
    {
        foreach ($items as $item) {
            $actual = DB::table('siao.configuracion_sistema')->where('clave', $item['clave'])->first();
            if (!$actual || !$actual->editable) continue;
            DB::table('siao.configuracion_sistema')->where('clave', $item['clave'])->update([
                'valor' => (string) ($item['valor'] ?? ''),
                'actualizado_por_usuario_externo' => $actorId,
                'actualizado_en' => now(),
            ]);
        }
        $this->auditar($actorId, 'ACTUALIZAR_CONFIGURACION', 'ADMIN', 'configuracion_sistema', 'global', ['claves' => array_column($items, 'clave')]);
        return ['message' => 'Configuración guardada.'];
    }

    private function auditar(int $actorId, string $accion, string $modulo, string $entidad, string $entidadId, array $detalle = []): void
    {
        DB::table('siao.auditoria')->insert([
            'id_usuario_externo' => $actorId,
            'rol' => 'ADMIN',
            'accion' => $accion,
            'modulo' => $modulo,
            'entidad' => $entidad,
            'entidad_id' => $entidadId,
            'detalle' => json_encode($detalle, JSON_UNESCAPED_UNICODE),
            'creada_en' => now(),
        ]);
    }
}
