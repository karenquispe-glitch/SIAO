<?php

namespace App\Services\Seguimientos;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SeguimientoService
{
    private const AREAS_OPERATIVAS = [
        'ADMIN', 'MARKETING', 'ADMISIONES', 'COORDINACION', 'CONTABILIDAD', 'SISTEMAS',
    ];

    public function personas(string $q = ''): array
    {
        $q = trim($q);
        $like = '%'.mb_strtolower($q).'%';

        $externas = DB::table('externo.inscripciones as i')
            ->join('externo.estudiantes as e', 'e.id_estudiante', '=', 'i.id_estudiante')
            ->join('externo.programas as p', 'p.id_programa', '=', 'i.id_programa')
            ->when($q !== '', function ($query) use ($like) {
                $query->where(function ($w) use ($like) {
                    $w->whereRaw("LOWER(e.nombres || ' ' || e.apellidos) LIKE ?", [$like])
                      ->orWhereRaw('LOWER(COALESCE(e.ci,\'\')) LIKE ?', [$like])
                      ->orWhereRaw('LOWER(COALESCE(e.correo,\'\')) LIKE ?', [$like]);
                });
            })
            ->orderByDesc('i.fecha_inscripcion')
            ->limit(40)
            ->get([
                'i.id_inscripcion',
                DB::raw('NULL::BIGINT as id_registro_marketing'),
                DB::raw("'EXTERNA'::VARCHAR as origen"),
                DB::raw("TRIM(e.nombres || ' ' || e.apellidos) as persona"),
                'e.ci', 'e.correo', 'e.telefono',
                'p.nombre as programa',
            ]);

        $provisionales = DB::table('siao.registros_marketing as rm')
            ->join('externo.programas as p', 'p.id_programa', '=', 'rm.id_programa_externo')
            ->whereNull('rm.id_inscripcion_externa')
            ->when($q !== '', function ($query) use ($like) {
                $query->where(function ($w) use ($like) {
                    $w->whereRaw("LOWER(rm.nombres || ' ' || rm.apellidos) LIKE ?", [$like])
                      ->orWhereRaw('LOWER(COALESCE(rm.ci,\'\')) LIKE ?', [$like])
                      ->orWhereRaw('LOWER(COALESCE(rm.correo,\'\')) LIKE ?', [$like]);
                });
            })
            ->orderByDesc('rm.fecha_registro')
            ->limit(40)
            ->get([
                DB::raw('NULL::BIGINT as id_inscripcion'),
                'rm.id_registro as id_registro_marketing',
                DB::raw("'PROVISIONAL'::VARCHAR as origen"),
                DB::raw("TRIM(rm.nombres || ' ' || rm.apellidos) as persona"),
                'rm.ci', 'rm.correo', 'rm.telefono',
                'p.nombre as programa',
            ]);

        return $externas->concat($provisionales)->values()->all();
    }

    public function responsables(string $area): array
    {
        $area = $this->normalizarArea($area);
        if (!in_array($area, self::AREAS_OPERATIVAS, true)) {
            return [];
        }

        return DB::table('externo.usuarios as u')
            ->join('siao.accesos_siao as a', 'a.id_usuario_externo', '=', 'u.id_usuario')
            ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
            ->where('u.activo', true)
            ->where('a.activo', true)
            ->where('r.activo', true)
            ->where('r.codigo', $area)
            ->orderBy('u.nombre_completo')
            ->get(['u.id_usuario as id', 'u.nombre_completo as nombre', 'u.cargo'])
            ->all();
    }

    public function listar(array $auth, string $area, array $filtros = []): array
    {
        $area = $this->autorizarArea($auth, $area, true);
        $usuarioId = (int) $auth['id_externo'];
        $global = in_array($area, ['ADMIN', 'GERENCIA'], true);

        $query = DB::table('siao.seguimiento_casos as c')
            ->leftJoin('externo.usuarios as u', 'u.id_usuario', '=', 'c.responsable_actual_externo')
            ->leftJoin('siao.registros_marketing as rm', 'rm.id_registro', '=', 'c.id_registro_marketing')
            ->leftJoin('externo.inscripciones as i', 'i.id_inscripcion', '=', 'c.id_inscripcion_externa')
            ->leftJoin('externo.estudiantes as e', 'e.id_estudiante', '=', 'i.id_estudiante')
            ->leftJoin('externo.programas as pe', 'pe.id_programa', '=', 'i.id_programa')
            ->leftJoin('externo.programas as pr', 'pr.id_programa', '=', 'rm.id_programa_externo')
            ->select([
                'c.*',
                'u.nombre_completo as responsable_actual',
                DB::raw("CASE WHEN c.id_inscripcion_externa IS NOT NULL THEN TRIM(e.nombres || ' ' || e.apellidos) ELSE TRIM(rm.nombres || ' ' || rm.apellidos) END AS persona"),
                DB::raw('COALESCE(pe.nombre, pr.nombre) AS programa'),
            ]);

        if (!$global) {
            $query->where(function ($w) use ($area, $usuarioId) {
                $w->where('c.area_actual', $area)
                  ->orWhere('c.creado_por_usuario_externo', $usuarioId)
                  ->orWhereExists(function ($sub) use ($area, $usuarioId) {
                      $sub->select(DB::raw(1))
                          ->from('siao.seguimiento_movimientos as sm')
                          ->whereColumn('sm.id_caso', 'c.id_caso')
                          ->where(function ($m) use ($area, $usuarioId) {
                              $m->where('sm.area_codigo', $area)
                                ->orWhere('sm.id_usuario_externo', $usuarioId)
                                ->orWhere('sm.area_destino', $area);
                          });
                  });
            });
        }

        if (!empty($filtros['estado'])) {
            $query->where('c.estado', strtoupper($filtros['estado']));
        }
        if (!empty($filtros['area_actual'])) {
            $query->where('c.area_actual', strtoupper($filtros['area_actual']));
        }
        if (!empty($filtros['q'])) {
            $like = '%'.mb_strtolower(trim($filtros['q'])).'%';
            $query->where(function ($w) use ($like) {
                $w->whereRaw('LOWER(c.codigo) LIKE ?', [$like])
                  ->orWhereRaw('LOWER(c.asunto) LIKE ?', [$like])
                  ->orWhereRaw("LOWER(CASE WHEN c.id_inscripcion_externa IS NOT NULL THEN TRIM(e.nombres || ' ' || e.apellidos) ELSE TRIM(rm.nombres || ' ' || rm.apellidos) END) LIKE ?", [$like]);
            });
        }

        $config = $this->config();
        return $query->orderByRaw("CASE WHEN c.estado IN ('ABIERTO','EN_PROCESO','DERIVADO') THEN 0 ELSE 1 END")
            ->orderByDesc('c.ultima_actividad_en')
            ->limit(250)
            ->get()
            ->map(fn ($row) => $this->enriquecerCaso((array) $row, $config))
            ->values()->all();
    }

    public function detalle(array $auth, string $area, int $idCaso): array
    {
        $area = $this->autorizarArea($auth, $area, true);
        $casos = $this->listar($auth, $area, []);
        $caso = collect($casos)->firstWhere('id_caso', $idCaso);
        if (!$caso) {
            throw ValidationException::withMessages(['caso' => 'No tienes acceso a este seguimiento.']);
        }

        $movimientos = DB::table('siao.seguimiento_movimientos as m')
            ->leftJoin('externo.usuarios as u', 'u.id_usuario', '=', 'm.id_usuario_externo')
            ->leftJoin('externo.usuarios as ud', 'ud.id_usuario', '=', 'm.responsable_destino_externo')
            ->where('m.id_caso', $idCaso)
            ->orderBy('m.creado_en')
            ->get([
                'm.id_movimiento','m.id_usuario_externo','u.nombre_completo as usuario',
                'm.area_codigo','m.canal','m.observacion','m.accion','m.area_destino',
                'm.responsable_destino_externo','ud.nombre_completo as responsable_destino',
                'm.proxima_fecha','m.creado_en',
            ])->all();

        return ['caso' => $caso, 'movimientos' => $movimientos];
    }

    public function crear(array $auth, string $area, array $data): array
    {
        $area = $this->autorizarArea($auth, $area, false);
        if ($area === 'GERENCIA') {
            throw ValidationException::withMessages(['area' => 'Gerencia consulta los seguimientos en modo lectura.']);
        }
        $usuarioId = (int) $auth['id_externo'];

        $idInscripcion = $data['origen'] === 'EXTERNA' ? (int) $data['id_referencia'] : null;
        $idRegistro = $data['origen'] === 'PROVISIONAL' ? (int) $data['id_referencia'] : null;
        $this->validarPersona($data['origen'], (int) $data['id_referencia']);

        $id = DB::transaction(function () use ($data, $area, $usuarioId, $idInscripcion, $idRegistro) {
            $idCaso = DB::table('siao.seguimiento_casos')->insertGetId([
                'id_inscripcion_externa' => $idInscripcion,
                'id_registro_marketing' => $idRegistro,
                'asunto' => trim($data['asunto']),
                'estado' => 'EN_PROCESO',
                'prioridad' => $data['prioridad'] ?? 'NORMAL',
                'area_actual' => $area,
                'responsable_actual_externo' => $usuarioId,
                'creado_por_usuario_externo' => $usuarioId,
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'ultima_actividad_en' => now(),
                'creado_en' => now(),
                'actualizado_en' => now(),
            ], 'id_caso');

            DB::table('siao.seguimiento_casos')->where('id_caso', $idCaso)->update([
                'codigo' => 'SG-'.str_pad((string) $idCaso, 6, '0', STR_PAD_LEFT),
            ]);

            DB::table('siao.seguimiento_movimientos')->insert([
                'id_caso' => $idCaso,
                'id_usuario_externo' => $usuarioId,
                'area_codigo' => $area,
                'canal' => $data['canal'] ?? null,
                'observacion' => trim($data['observacion']),
                'accion' => 'CREAR',
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'creado_en' => now(),
            ]);

            $this->auditar($usuarioId, $area, 'CREAR_SEGUIMIENTO', $idCaso, $data);
            return $idCaso;
        });

        return $this->detalle($auth, $area, $id);
    }

    public function continuar(array $auth, string $area, int $idCaso, array $data): array
    {
        $area = $this->autorizarArea($auth, $area, false);
        $caso = $this->casoEditable($auth, $area, $idCaso);
        $usuarioId = (int) $auth['id_externo'];

        DB::transaction(function () use ($idCaso, $data, $area, $usuarioId) {
            DB::table('siao.seguimiento_movimientos')->insert([
                'id_caso' => $idCaso,
                'id_usuario_externo' => $usuarioId,
                'area_codigo' => $area,
                'canal' => $data['canal'] ?? null,
                'observacion' => trim($data['observacion']),
                'accion' => 'CONTINUAR',
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'creado_en' => now(),
            ]);
            DB::table('siao.seguimiento_casos')->where('id_caso', $idCaso)->update([
                'estado' => 'EN_PROCESO',
                'responsable_actual_externo' => $usuarioId,
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'ultima_actividad_en' => now(),
                'actualizado_en' => now(),
            ]);
            $this->auditar($usuarioId, $area, 'CONTINUAR_SEGUIMIENTO', $idCaso, $data);
        });

        return $this->detalle($auth, $area, $idCaso);
    }

    public function derivar(array $auth, string $area, int $idCaso, array $data): array
    {
        $area = $this->autorizarArea($auth, $area, false);
        $this->casoEditable($auth, $area, $idCaso);
        $usuarioId = (int) $auth['id_externo'];
        $destino = $this->normalizarArea($data['area_destino']);
        if (!in_array($destino, self::AREAS_OPERATIVAS, true)) {
            throw ValidationException::withMessages(['area_destino' => 'Área destino no válida.']);
        }

        $responsable = !empty($data['responsable_destino_externo'])
            ? (int) $data['responsable_destino_externo']
            : $this->primerResponsable($destino);

        DB::transaction(function () use ($idCaso, $data, $area, $usuarioId, $destino, $responsable) {
            DB::table('siao.seguimiento_movimientos')->insert([
                'id_caso' => $idCaso,
                'id_usuario_externo' => $usuarioId,
                'area_codigo' => $area,
                'canal' => $data['canal'] ?? null,
                'observacion' => trim($data['observacion']),
                'accion' => 'DERIVAR',
                'area_destino' => $destino,
                'responsable_destino_externo' => $responsable,
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'creado_en' => now(),
            ]);
            DB::table('siao.seguimiento_casos')->where('id_caso', $idCaso)->update([
                'estado' => 'DERIVADO',
                'area_actual' => $destino,
                'responsable_actual_externo' => $responsable,
                'proxima_fecha' => $data['proxima_fecha'] ?? null,
                'ultima_actividad_en' => now(),
                'actualizado_en' => now(),
            ]);
            $this->auditar($usuarioId, $area, 'DERIVAR_SEGUIMIENTO', $idCaso, [
                ...$data, 'area_destino' => $destino, 'responsable_destino_externo' => $responsable,
            ]);
        });

        return $this->detalle($auth, $area, $idCaso);
    }

    public function resolver(array $auth, string $area, int $idCaso, array $data): array
    {
        $area = $this->autorizarArea($auth, $area, false);
        $this->casoEditable($auth, $area, $idCaso);
        $usuarioId = (int) $auth['id_externo'];

        DB::transaction(function () use ($idCaso, $data, $area, $usuarioId) {
            DB::table('siao.seguimiento_movimientos')->insert([
                'id_caso' => $idCaso,
                'id_usuario_externo' => $usuarioId,
                'area_codigo' => $area,
                'canal' => $data['canal'] ?? null,
                'observacion' => trim($data['observacion']),
                'accion' => 'RESOLVER',
                'creado_en' => now(),
            ]);
            DB::table('siao.seguimiento_casos')->where('id_caso', $idCaso)->update([
                'estado' => 'RESUELTO',
                'responsable_actual_externo' => $usuarioId,
                'proxima_fecha' => null,
                'ultima_actividad_en' => now(),
                'actualizado_en' => now(),
                'cerrado_en' => now(),
            ]);
            $this->auditar($usuarioId, $area, 'RESOLVER_SEGUIMIENTO', $idCaso, $data);
        });

        return $this->detalle($auth, $area, $idCaso);
    }

    public function resumen(array $auth, string $area): array
    {
        $area = $this->autorizarArea($auth, $area, true);
        $casos = collect($this->listar($auth, $area, []));
        $abiertos = $casos->whereIn('estado', ['ABIERTO','EN_PROCESO','DERIVADO']);

        $porArea = $abiertos->groupBy('area_actual')->map(function ($items, $key) {
            return [
                'area' => $key,
                'abiertos' => $items->count(),
                'demorados' => $items->whereIn('demora_nivel', ['MEDIA','ALTA','CRITICA'])->count(),
                'criticos' => $items->where('demora_nivel', 'CRITICA')->count(),
                'promedio_minutos_sin_actividad' => (int) round($items->avg('minutos_sin_actividad') ?? 0),
            ];
        })->values()->all();

        return [
            'abiertos' => $abiertos->count(),
            'vencidos' => $abiertos->filter(fn ($c) => !empty($c['seguimiento_vencido']))->count(),
            'demorados' => $abiertos->whereIn('demora_nivel', ['MEDIA','ALTA','CRITICA'])->count(),
            'criticos' => $abiertos->where('demora_nivel', 'CRITICA')->count(),
            'resueltos_hoy' => $casos->filter(fn ($c) => $c['estado'] === 'RESUELTO' && !empty($c['cerrado_en']) && str_starts_with((string) $c['cerrado_en'], now()->format('Y-m-d')))->count(),
            'por_area' => $porArea,
        ];
    }

    private function casoEditable(array $auth, string $area, int $idCaso): object
    {
        if ($area === 'GERENCIA') {
            throw ValidationException::withMessages(['caso' => 'Gerencia tiene acceso de solo lectura.']);
        }

        $caso = DB::table('siao.seguimiento_casos')->where('id_caso', $idCaso)->first();
        if (!$caso) {
            throw ValidationException::withMessages(['caso' => 'Caso no encontrado.']);
        }
        if (in_array($caso->estado, ['RESUELTO','CANCELADO'], true)) {
            throw ValidationException::withMessages(['caso' => 'El caso ya está cerrado.']);
        }
        if ($area !== 'ADMIN' && $caso->area_actual !== $area) {
            throw ValidationException::withMessages(['caso' => 'El caso está asignado actualmente a otra área.']);
        }
        return $caso;
    }

    private function validarPersona(string $origen, int $idReferencia): void
    {
        $ok = $origen === 'EXTERNA'
            ? DB::table('externo.inscripciones')->where('id_inscripcion', $idReferencia)->exists()
            : ($origen === 'PROVISIONAL'
                ? DB::table('siao.registros_marketing')->where('id_registro', $idReferencia)->exists()
                : false);

        if (!$ok) {
            throw ValidationException::withMessages(['persona' => 'La persona/inscripción seleccionada no existe.']);
        }
    }

    private function primerResponsable(string $area): ?int
    {
        $row = DB::table('externo.usuarios as u')
            ->join('siao.accesos_siao as a', 'a.id_usuario_externo', '=', 'u.id_usuario')
            ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
            ->where('u.activo', true)->where('a.activo', true)->where('r.activo', true)
            ->where('r.codigo', $area)
            ->orderByDesc('a.es_principal')->orderBy('u.id_usuario')
            ->value('u.id_usuario');
        return $row ? (int) $row : null;
    }

    private function autorizarArea(array $auth, string $area, bool $permitirGerencia): string
    {
        if (($auth['tipo_usuario'] ?? null) !== 'USUARIO') {
            throw ValidationException::withMessages(['area' => 'El portal estudiante no utiliza seguimiento interno.']);
        }
        $area = $this->normalizarArea($area);
        if (!$permitirGerencia && $area === 'GERENCIA') {
            throw ValidationException::withMessages(['area' => 'Gerencia tiene acceso de solo lectura.']);
        }

        $tiene = DB::table('siao.accesos_siao as a')
            ->join('siao.roles as r', 'r.id_rol', '=', 'a.id_rol')
            ->where('a.id_usuario_externo', $auth['id_externo'])
            ->where('a.activo', true)->where('r.activo', true)
            ->where('r.codigo', $area)->exists();

        if (!$tiene) {
            throw ValidationException::withMessages(['area' => 'No tienes ese rol habilitado.']);
        }
        return $area;
    }

    private function normalizarArea(string $area): string
    {
        return strtoupper(trim($area));
    }

    private function config(): object
    {
        return DB::table('siao.seguimiento_configuracion')->where('id_config', 1)->first()
            ?? (object) ['alerta_media_minutos'=>120,'alerta_alta_minutos'=>240,'alerta_critica_minutos'=>480];
    }

    private function enriquecerCaso(array $row, object $config): array
    {
        $abierto = in_array($row['estado'], ['ABIERTO','EN_PROCESO','DERIVADO'], true);
        $ultima = \Carbon\Carbon::parse($row['ultima_actividad_en']);
        $minutos = $abierto ? max(0, (int) $ultima->diffInMinutes(now())) : 0;
        $nivel = 'NORMAL';
        if ($abierto && $minutos >= (int) $config->alerta_critica_minutos) $nivel = 'CRITICA';
        elseif ($abierto && $minutos >= (int) $config->alerta_alta_minutos) $nivel = 'ALTA';
        elseif ($abierto && $minutos >= (int) $config->alerta_media_minutos) $nivel = 'MEDIA';

        $row['minutos_sin_actividad'] = $minutos;
        $row['demora_nivel'] = $nivel;
        $row['seguimiento_vencido'] = $abierto && !empty($row['proxima_fecha']) && \Carbon\Carbon::parse($row['proxima_fecha'])->isPast();
        return $row;
    }

    private function auditar(int $usuarioId, string $rol, string $accion, int $idCaso, array $detalle): void
    {
        DB::table('siao.auditoria')->insert([
            'id_usuario_externo' => $usuarioId,
            'rol' => $rol,
            'accion' => $accion,
            'modulo' => 'Seguimientos',
            'entidad' => 'seguimiento_casos',
            'entidad_id' => (string) $idCaso,
            'detalle' => json_encode($detalle, JSON_UNESCAPED_UNICODE),
            'creada_en' => now(),
        ]);
    }
}
