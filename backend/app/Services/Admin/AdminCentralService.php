<?php

namespace App\Services\Admin;

use App\Services\AI\AssistantService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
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
                'tiene_credencial' => DB::table('siao.credenciales_acceso')->where('tipo_usuario','USUARIO')->where('id_externo',$user->id_usuario)->exists(),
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
        if ($rol->codigo === 'ESTUDIANTE') {
            throw ValidationException::withMessages(['rol' => 'El rol ESTUDIANTE se gestiona desde el Portal de estudiantes, no se asigna a usuarios internos.']);
        }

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

        $eraPrincipal = (bool) ($actual->es_principal ?? false);
        if ($actual) {
            DB::table('siao.accesos_siao')->where('id_acceso', $actual->id_acceso)->update(['activo' => $activo]);
        } else {
            $tieneOtroActivo = DB::table('siao.accesos_siao')->where('id_usuario_externo', $usuarioId)->where('activo', true)->exists();
            DB::table('siao.accesos_siao')->insert([
                'id_usuario_externo' => $usuarioId,
                'id_rol' => $rol->id_rol,
                'es_principal' => !$tieneOtroActivo,
                'activo' => $activo,
                'creado_en' => now(),
            ]);
        }

        if (!$activo && $eraPrincipal) {
            $nuevo = DB::table('siao.accesos_siao')
                ->where('id_usuario_externo', $usuarioId)
                ->where('activo', true)
                ->orderBy('id_acceso')
                ->first();
            if ($nuevo) {
                DB::table('siao.accesos_siao')->where('id_acceso', $nuevo->id_acceso)->update(['es_principal' => true]);
            }
        }

        $this->auditar($actorId, 'CAMBIAR_ROL_USUARIO', 'ADMIN', 'usuario', (string) $usuarioId, [
            'rol' => $rol->codigo, 'activo' => $activo,
        ]);

        return ['message' => $activo ? 'Rol habilitado para el usuario.' : 'Rol retirado del usuario.'];
    }

    public function roles(): array
    {
        $rows = DB::table('siao.roles as r')
            ->leftJoin('siao.accesos_siao as a', function ($join) {
                $join->on('a.id_rol', '=', 'r.id_rol')->where('a.activo', '=', true);
            })
            ->select('r.id_rol', 'r.codigo', 'r.nombre', 'r.descripcion', 'r.activo', DB::raw('COUNT(a.id_acceso) as usuarios_activos'))
            ->groupBy('r.id_rol', 'r.codigo', 'r.nombre', 'r.descripcion', 'r.activo')
            ->orderBy('r.nombre')->get();

        $estudiantesActivos = DB::table('siao.credenciales_acceso')
            ->where('tipo_usuario', 'ESTUDIANTE')->where('activo', true)->count();

        return $rows->map(function ($r) use ($estudiantesActivos) {
            $row = (array) $r;
            if ($r->codigo === 'ESTUDIANTE') $row['usuarios_activos'] = $estudiantesActivos;
            return $row;
        })->all();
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



    public function habilitarAccesoUsuario(int $usuarioId, string $password, int $actorId): array
    {
        $usuario = DB::table('externo.usuarios')->where('id_usuario', $usuarioId)->where('activo', true)->first();
        if (!$usuario) abort(404, 'Usuario institucional no encontrado o inactivo.');

        DB::table('siao.credenciales_acceso')->updateOrInsert(
            ['tipo_usuario' => 'USUARIO', 'id_externo' => $usuarioId],
            [
                'password_hash' => Hash::make($password),
                'activo' => true,
                'actualizado_en' => now(),
            ]
        );

        $this->auditar($actorId, 'HABILITAR_ACCESO_USUARIO', 'ADMIN', 'usuario', (string) $usuarioId);
        return ['message' => 'Acceso SIAO habilitado.'];
    }

    public function establecerRolPrincipal(int $usuarioId, string $codigoRol, int $actorId): array
    {
        $rol = DB::table('siao.roles')->where('codigo', strtoupper($codigoRol))->where('activo', true)->first();
        if (!$rol || $rol->codigo === 'ESTUDIANTE') abort(404, 'Rol interno no encontrado.');

        $asignacion = DB::table('siao.accesos_siao')
            ->where('id_usuario_externo', $usuarioId)
            ->where('id_rol', $rol->id_rol)
            ->where('activo', true)
            ->first();
        if (!$asignacion) {
            throw ValidationException::withMessages(['rol' => 'Primero debes asignar el rol al usuario.']);
        }

        DB::transaction(function () use ($usuarioId, $rol) {
            DB::table('siao.accesos_siao')->where('id_usuario_externo', $usuarioId)->update(['es_principal' => false]);
            DB::table('siao.accesos_siao')->where('id_usuario_externo', $usuarioId)->where('id_rol', $rol->id_rol)->update(['es_principal' => true]);
        });

        $this->auditar($actorId, 'CAMBIAR_ROL_PRINCIPAL', 'ADMIN', 'usuario', (string) $usuarioId, ['rol' => $rol->codigo]);
        return ['message' => 'Rol principal actualizado.'];
    }

    public function permisosRol(int $rolId): array
    {
        $rol = DB::table('siao.roles')->where('id_rol', $rolId)->first();
        if (!$rol) abort(404, 'Rol no encontrado.');

        $modulos = $rol->codigo === 'ADMIN'
            ? null
            : [$rol->codigo, ...($rol->codigo === 'ESTUDIANTE' ? [] : ['SEGUIMIENTOS'])];

        $query = DB::table('siao.permisos as p')
            ->leftJoin('siao.rol_permisos as rp', function ($join) use ($rolId) {
                $join->on('rp.id_permiso', '=', 'p.id_permiso')->where('rp.id_rol', '=', $rolId);
            })
            ->where('p.activo', true);
        if ($modulos !== null) $query->whereIn('p.modulo', $modulos);

        return $query
            ->select('p.id_permiso','p.codigo','p.modulo','p.nombre','p.descripcion',DB::raw('COALESCE(rp.activo,FALSE) as asignado'))
            ->orderBy('p.modulo')->orderBy('p.nombre')
            ->get()->map(fn ($p) => [
                'id_permiso' => (int) $p->id_permiso,
                'codigo' => $p->codigo,
                'modulo' => $p->modulo,
                'nombre' => $p->nombre,
                'descripcion' => $p->descripcion,
                'asignado' => (bool) $p->asignado,
            ])->all();
    }

    public function actualizarPermisosRol(int $rolId, array $codigos, int $actorId): array
    {
        $rol = DB::table('siao.roles')->where('id_rol', $rolId)->first();
        if (!$rol) abort(404, 'Rol no encontrado.');
        if ($rol->codigo === 'ADMIN') {
            throw ValidationException::withMessages(['rol' => 'Los permisos del Administrador Central están protegidos y siempre permanecen completos.']);
        }

        $modulos = [$rol->codigo, ...($rol->codigo === 'ESTUDIANTE' ? [] : ['SEGUIMIENTOS'])];
        $permisos = DB::table('siao.permisos')->where('activo', true)->whereIn('modulo', $modulos)->get(['id_permiso','codigo']);
        $permitidos = collect($codigos)->map(fn ($c) => (string) $c)->unique()->values();

        DB::transaction(function () use ($rolId, $permisos, $permitidos) {
            foreach ($permisos as $p) {
                DB::table('siao.rol_permisos')->updateOrInsert(
                    ['id_rol' => $rolId, 'id_permiso' => $p->id_permiso],
                    ['activo' => $permitidos->contains($p->codigo), 'actualizado_en' => now()]
                );
            }
        });

        $this->auditar($actorId, 'ACTUALIZAR_PERMISOS_ROL', 'ADMIN', 'rol', (string) $rolId, ['rol' => $rol->codigo, 'permisos' => $permitidos->all()]);
        return ['message' => 'Permisos del rol actualizados.'];
    }

    public function estudiantes(): array
    {
        return DB::table('externo.estudiantes as e')
            ->leftJoin('siao.credenciales_acceso as c', function ($join) {
                $join->on('c.id_externo', '=', 'e.id_estudiante')->where('c.tipo_usuario', '=', 'ESTUDIANTE');
            })
            ->select('e.id_estudiante','e.nombres','e.apellidos','e.ci','e.correo','e.telefono',
                DB::raw('COALESCE(c.activo,FALSE) as acceso_portal'),
                DB::raw('CASE WHEN c.id_credencial IS NULL THEN FALSE ELSE TRUE END as tiene_credencial'))
            ->orderBy('e.apellidos')->orderBy('e.nombres')->get()
            ->map(fn ($e) => [
                'id_estudiante' => (int) $e->id_estudiante,
                'nombre' => trim($e->nombres.' '.$e->apellidos),
                'ci' => $e->ci,
                'correo' => $e->correo,
                'telefono' => $e->telefono,
                'acceso_portal' => (bool) $e->acceso_portal,
                'tiene_credencial' => (bool) $e->tiene_credencial,
            ])->all();
    }

    public function habilitarEstudiante(int $estudianteId, string $password, int $actorId): array
    {
        if (!DB::table('externo.estudiantes')->where('id_estudiante', $estudianteId)->exists()) abort(404, 'Estudiante no encontrado.');
        DB::table('siao.credenciales_acceso')->updateOrInsert(
            ['tipo_usuario' => 'ESTUDIANTE', 'id_externo' => $estudianteId],
            ['password_hash' => Hash::make($password), 'activo' => true, 'actualizado_en' => now()]
        );
        $this->auditar($actorId, 'HABILITAR_PORTAL_ESTUDIANTE', 'ADMIN', 'estudiante', (string) $estudianteId);
        return ['message' => 'Acceso al Portal Estudiante habilitado.'];
    }

    public function cambiarAccesoEstudiante(int $estudianteId, bool $activo, int $actorId): array
    {
        $cred = DB::table('siao.credenciales_acceso')->where('tipo_usuario','ESTUDIANTE')->where('id_externo',$estudianteId)->first();
        if (!$cred) throw ValidationException::withMessages(['estudiante' => 'El estudiante todavía no tiene credencial. Habilítalo primero.']);
        DB::table('siao.credenciales_acceso')->where('id_credencial',$cred->id_credencial)->update(['activo'=>$activo,'actualizado_en'=>now()]);
        $this->auditar($actorId, 'CAMBIAR_ACCESO_ESTUDIANTE', 'ADMIN', 'estudiante', (string) $estudianteId, ['activo'=>$activo]);
        return ['message' => $activo ? 'Portal habilitado.' : 'Portal deshabilitado.'];
    }

    public function programas(): array
    {
        return DB::table('externo.programas as p')
            ->leftJoin('externo.sedes as s', 's.id_sede', '=', 'p.id_sede')
            ->leftJoin('siao.requisitos_programa as rp', function ($join) {
                $join->on('rp.id_programa_externo', '=', 'p.id_programa')->where('rp.activo', '=', true);
            })
            ->leftJoin('siao.programa_plantilla_requisitos as pp', function ($join) {
                $join->on('pp.id_programa_externo', '=', 'p.id_programa')->where('pp.activo', '=', true);
            })
            ->leftJoin('siao.plantillas_requisitos as pr', 'pr.id_plantilla', '=', 'pp.id_plantilla')
            ->select(
                'p.id_programa', 'p.nombre', 'p.tipo', 'p.modalidad', 'p.activo', 's.nombre as sede',
                'pr.id_plantilla', 'pr.nombre as plantilla',
                DB::raw('COUNT(rp.id_requisito_programa) as requisitos')
            )
            ->groupBy('p.id_programa', 'p.nombre', 'p.tipo', 'p.modalidad', 'p.activo', 's.nombre', 'pr.id_plantilla', 'pr.nombre')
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

    public function crearCatalogoRequisito(array $data, int $actorId): array
    {
        $id = DB::table('siao.catalogo_requisitos')->insertGetId([
            'nombre' => trim($data['nombre']),
            'descripcion' => $data['descripcion'] ?? null,
            'activo' => true,
        ], 'id_requisito');
        $this->auditar($actorId, 'CREAR_REQUISITO_CATALOGO', 'ADMIN', 'catalogo_requisito', (string) $id, ['nombre' => $data['nombre']]);
        return ['message' => 'Documento agregado al catálogo.', 'id_requisito' => (int) $id];
    }

    public function actualizarCatalogoRequisito(int $id, array $data, int $actorId): array
    {
        if (!DB::table('siao.catalogo_requisitos')->where('id_requisito', $id)->exists()) abort(404, 'Documento del catálogo no encontrado.');
        $update = [];
        foreach (['nombre','descripcion','activo'] as $key) if (array_key_exists($key, $data)) $update[$key] = $data[$key];
        if ($update) DB::table('siao.catalogo_requisitos')->where('id_requisito', $id)->update($update);
        $this->auditar($actorId, 'ACTUALIZAR_REQUISITO_CATALOGO', 'ADMIN', 'catalogo_requisito', (string) $id, $update);
        return ['message' => 'Catálogo actualizado.'];
    }

    public function plantillasRequisitos(): array
    {
        return DB::table('siao.plantillas_requisitos as p')
            ->leftJoin('siao.plantilla_requisitos_detalle as d', function ($join) {
                $join->on('d.id_plantilla', '=', 'p.id_plantilla')->where('d.activo', '=', true);
            })
            ->leftJoin('siao.programa_plantilla_requisitos as pp', function ($join) {
                $join->on('pp.id_plantilla', '=', 'p.id_plantilla')->where('pp.activo', '=', true);
            })
            ->select('p.id_plantilla','p.nombre','p.descripcion','p.activo','p.creado_en','p.actualizado_en',
                DB::raw('COUNT(DISTINCT d.id_detalle) as requisitos'),
                DB::raw('COUNT(DISTINCT pp.id_programa_externo) as programas'))
            ->groupBy('p.id_plantilla','p.nombre','p.descripcion','p.activo','p.creado_en','p.actualizado_en')
            ->orderByDesc('p.activo')->orderBy('p.nombre')->get()->map(fn($r)=>(array)$r)->all();
    }

    public function detallePlantillaRequisitos(int $id): array
    {
        $plantilla = DB::table('siao.plantillas_requisitos')->where('id_plantilla',$id)->first();
        if (!$plantilla) abort(404, 'Plantilla no encontrada.');
        $requisitos = DB::table('siao.plantilla_requisitos_detalle as d')
            ->join('siao.catalogo_requisitos as c','c.id_requisito','=','d.id_requisito')
            ->where('d.id_plantilla',$id)->where('d.activo',true)
            ->select('d.*','c.nombre','c.descripcion')->orderBy('d.orden')->orderBy('c.nombre')->get()->map(fn($r)=>(array)$r)->all();
        $programas = DB::table('siao.programa_plantilla_requisitos')->where('id_plantilla',$id)->where('activo',true)
            ->pluck('id_programa_externo')->map(fn($v)=>(int)$v)->values()->all();
        return ['plantilla'=>(array)$plantilla,'requisitos'=>$requisitos,'programas'=>$programas];
    }

    public function crearPlantillaRequisitos(array $data, int $actorId): array
    {
        return DB::transaction(function () use ($data,$actorId) {
            $id = DB::table('siao.plantillas_requisitos')->insertGetId([
                'nombre'=>trim($data['nombre']), 'descripcion'=>$data['descripcion'] ?? null,
                'activo'=>true, 'creado_por_externo'=>$actorId, 'creado_en'=>now(), 'actualizado_en'=>now(),
            ], 'id_plantilla');
            $this->guardarDetallePlantilla((int)$id, $data['requisitos'] ?? []);
            $this->auditar($actorId,'CREAR_PLANTILLA_REQUISITOS','ADMIN','plantilla_requisitos',(string)$id,['nombre'=>$data['nombre']]);
            return ['message'=>'Plantilla creada.','id_plantilla'=>(int)$id];
        });
    }

    public function actualizarPlantillaRequisitos(int $id, array $data, int $actorId): array
    {
        if (!DB::table('siao.plantillas_requisitos')->where('id_plantilla',$id)->exists()) abort(404,'Plantilla no encontrada.');
        return DB::transaction(function () use ($id,$data,$actorId) {
            $update=['actualizado_en'=>now()];
            foreach (['nombre','descripcion','activo'] as $key) if (array_key_exists($key,$data)) $update[$key]=$data[$key];
            DB::table('siao.plantillas_requisitos')->where('id_plantilla',$id)->update($update);
            if (array_key_exists('requisitos',$data)) $this->guardarDetallePlantilla($id,$data['requisitos']);
            if (($data['sincronizar_programas'] ?? false) === true) {
                $programas=DB::table('siao.programa_plantilla_requisitos')->where('id_plantilla',$id)->where('activo',true)->pluck('id_programa_externo');
                foreach ($programas as $programaId) $this->sincronizarPlantillaPrograma($id,(int)$programaId);
            }
            $this->auditar($actorId,'ACTUALIZAR_PLANTILLA_REQUISITOS','ADMIN','plantilla_requisitos',(string)$id,['sincronizar_programas'=>(bool)($data['sincronizar_programas'] ?? false)]);
            return ['message'=>'Plantilla actualizada.'];
        });
    }

    public function duplicarPlantillaRequisitos(int $id, string $nombre, int $actorId): array
    {
        $origen=$this->detallePlantillaRequisitos($id);
        $reqs=array_map(fn($r)=>[
            'id_requisito'=>(int)$r['id_requisito'],'obligatorio'=>(bool)$r['obligatorio'],'critico'=>(bool)$r['critico'],
            'requiere_archivo'=>(bool)$r['requiere_archivo'],'formatos_permitidos'=>$r['formatos_permitidos'],
            'instrucciones'=>$r['instrucciones'],'requiere_revision'=>(bool)$r['requiere_revision'],'orden'=>(int)$r['orden'],
        ],$origen['requisitos']);
        return $this->crearPlantillaRequisitos(['nombre'=>$nombre,'descripcion'=>$origen['plantilla']['descripcion'] ?? null,'requisitos'=>$reqs],$actorId);
    }

    public function asignarPlantillaRequisitos(int $id, array $programas, int $actorId): array
    {
        $plantilla=DB::table('siao.plantillas_requisitos')->where('id_plantilla',$id)->where('activo',true)->first();
        if (!$plantilla) abort(404,'Plantilla activa no encontrada.');
        if (!DB::table('siao.plantilla_requisitos_detalle')->where('id_plantilla',$id)->where('activo',true)->exists()) {
            throw ValidationException::withMessages(['plantilla'=>'La plantilla debe tener al menos un requisito antes de asignarla.']);
        }
        return DB::transaction(function () use ($id,$programas,$actorId) {
            foreach (array_unique(array_map('intval',$programas)) as $programaId) {
                if (!DB::table('externo.programas')->where('id_programa',$programaId)->exists()) continue;
                DB::table('siao.programa_plantilla_requisitos')->where('id_programa_externo',$programaId)->where('activo',true)->update(['activo'=>false,'actualizado_en'=>now()]);
                DB::table('siao.programa_plantilla_requisitos')->updateOrInsert(
                    ['id_programa_externo'=>$programaId,'id_plantilla'=>$id],
                    ['activo'=>true,'asignado_por_externo'=>$actorId,'asignado_en'=>now(),'actualizado_en'=>now()]
                );
                $this->sincronizarPlantillaPrograma($id,$programaId);
            }
            $this->auditar($actorId,'ASIGNAR_PLANTILLA_PROGRAMAS','ADMIN','plantilla_requisitos',(string)$id,['programas'=>$programas]);
            return ['message'=>'Plantilla asignada y requisitos sincronizados.'];
        });
    }

    public function desasignarPlantillaPrograma(int $id, int $programaId, int $actorId): array
    {
        DB::table('siao.programa_plantilla_requisitos')->where('id_plantilla',$id)->where('id_programa_externo',$programaId)->update(['activo'=>false,'actualizado_en'=>now()]);
        $this->auditar($actorId,'DESASIGNAR_PLANTILLA_PROGRAMA','ADMIN','plantilla_requisitos',(string)$id,['programa'=>$programaId]);
        return ['message'=>'Plantilla desasignada. El programa conserva la última configuración sincronizada.'];
    }

    private function guardarDetallePlantilla(int $plantillaId, array $requisitos): void
    {
        DB::table('siao.plantilla_requisitos_detalle')->where('id_plantilla',$plantillaId)->update(['activo'=>false]);
        foreach ($requisitos as $i=>$r) {
            $idRequisito=(int)$r['id_requisito'];
            if (!DB::table('siao.catalogo_requisitos')->where('id_requisito',$idRequisito)->exists()) continue;
            DB::table('siao.plantilla_requisitos_detalle')->updateOrInsert(
                ['id_plantilla'=>$plantillaId,'id_requisito'=>$idRequisito],
                ['obligatorio'=>(bool)($r['obligatorio'] ?? true),'critico'=>(bool)($r['critico'] ?? false),
                 'requiere_archivo'=>(bool)($r['requiere_archivo'] ?? true),'formatos_permitidos'=>$r['formatos_permitidos'] ?? 'PDF,JPG,PNG',
                 'instrucciones'=>$r['instrucciones'] ?? null,'requiere_revision'=>(bool)($r['requiere_revision'] ?? true),
                 'orden'=>(int)($r['orden'] ?? ($i+1)),'activo'=>true]
            );
        }
    }

    private function sincronizarPlantillaPrograma(int $plantillaId, int $programaId): void
    {
        $detalles=DB::table('siao.plantilla_requisitos_detalle')->where('id_plantilla',$plantillaId)->where('activo',true)->orderBy('orden')->get();
        DB::table('siao.requisitos_programa')->where('id_programa_externo',$programaId)->update(['activo'=>false]);
        foreach ($detalles as $d) {
            DB::table('siao.requisitos_programa')->updateOrInsert(
                ['id_programa_externo'=>$programaId,'id_requisito'=>$d->id_requisito],
                ['obligatorio'=>(bool)$d->obligatorio,'critico'=>(bool)$d->critico,'requiere_archivo'=>(bool)$d->requiere_archivo,
                 'formatos_permitidos'=>$d->formatos_permitidos,'instrucciones'=>$d->instrucciones,'requiere_revision'=>(bool)$d->requiere_revision,
                 'orden'=>(int)$d->orden,'activo'=>true,'id_plantilla_origen'=>$plantillaId]
            );
        }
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
            ->orderByDesc('b.activo')->orderBy('b.categoria')->orderBy('b.titulo')->get()
            ->map(function ($r) {
                $row = (array) $r;
                $row['roles_visibles'] = json_decode((string) ($row['roles_visibles'] ?? '[]'), true) ?: [];
                return $row;
            })->all();
    }

    public function crearArticulo(array $data, int $actorId): array
    {
        $id = DB::table('siao.base_conocimiento')->insertGetId([
            'titulo' => trim($data['titulo']),
            'categoria' => trim($data['categoria'] ?? 'General'),
            'contenido' => trim($data['contenido']),
            'palabras_clave' => trim((string) ($data['palabras_clave'] ?? '')),
            'roles_visibles' => json_encode(array_values($data['roles_visibles'] ?? ['TODOS'])),
            'activo' => (bool) ($data['activo'] ?? true),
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
        foreach (['titulo','categoria','contenido','palabras_clave','activo'] as $key) {
            if (array_key_exists($key, $data)) $update[$key] = $data[$key];
        }
        if (array_key_exists('roles_visibles', $data)) $update['roles_visibles'] = json_encode(array_values($data['roles_visibles']));
        DB::table('siao.base_conocimiento')->where('id_articulo', $id)->update($update);
        $this->auditar($actorId, 'ACTUALIZAR_ARTICULO', 'ADMIN', 'base_conocimiento', (string) $id, $update);
        return ['message' => 'Artículo actualizado.'];
    }

    public function integraciones(): array
    {
        return [
            $this->estadoBaseInstitucional(false),
            $this->estadoDocumentos(false),
            app(AssistantService::class)->integrationStatus(false),
        ];
    }

    public function probarIntegracion(string $codigo): array
    {
        $codigo = strtoupper($codigo);
        return match ($codigo) {
            'BD_INSTITUCIONAL' => $this->estadoBaseInstitucional(true),
            'DOCUMENTOS' => $this->estadoDocumentos(true),
            'IA_ASISTENTE' => app(AssistantService::class)->integrationStatus(true),
            default => abort(404, 'Integración no reconocida.'),
        };
    }

    private function estadoBaseInstitucional(bool $probe): array
    {
        try {
            $usuarios = DB::table('externo.usuarios')->count();
            $estudiantes = DB::table('externo.estudiantes')->count();
            $programas = DB::table('externo.programas')->where('activo', true)->count();
            return [
                'codigo'=>'BD_INSTITUCIONAL','nombre'=>'Base institucional','estado'=>'CONECTADA',
                'detalle'=>$probe ? 'Consulta real completada correctamente sobre el origen institucional de demostración.' : 'Origen institucional disponible en modo de solo lectura.',
                'solo_lectura'=>true,
                'metadatos'=>['usuarios'=>$usuarios,'estudiantes'=>$estudiantes,'programas_activos'=>$programas,'origen'=>'esquema externo (demo)'],
            ];
        } catch (Throwable $e) {
            return ['codigo'=>'BD_INSTITUCIONAL','nombre'=>'Base institucional','estado'=>'ERROR','detalle'=>'No se pudo consultar el origen externo: '.$e->getMessage(),'solo_lectura'=>true,'metadatos'=>[]];
        }
    }

    private function estadoDocumentos(bool $probe): array
    {
        try {
            if (!Storage::disk('local')->exists('documentos')) Storage::disk('local')->makeDirectory('documentos');
            if ($probe) {
                $path = 'integraciones/siao_test_'.uniqid().'.txt';
                Storage::disk('local')->put($path, 'SIAO_STORAGE_OK');
                $ok = Storage::disk('local')->get($path) === 'SIAO_STORAGE_OK';
                Storage::disk('local')->delete($path);
                if (!$ok) throw new \RuntimeException('La lectura de comprobación no coincidió con la escritura.');
            }
            return [
                'codigo'=>'DOCUMENTOS','nombre'=>'Almacenamiento documental','estado'=>'CONECTADO',
                'detalle'=>$probe ? 'Prueba real de escritura, lectura y eliminación completada correctamente.' : 'Almacenamiento local de SIAO disponible para documentos.',
                'solo_lectura'=>false,
                'metadatos'=>['proveedor'=>'Local SIAO','disco'=>'local','ruta_logica'=>'storage/app/private/documentos'],
            ];
        } catch (Throwable $e) {
            return ['codigo'=>'DOCUMENTOS','nombre'=>'Almacenamiento documental','estado'=>'ERROR','detalle'=>'Falló la prueba del almacenamiento: '.$e->getMessage(),'solo_lectura'=>false,'metadatos'=>[]];
        }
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
