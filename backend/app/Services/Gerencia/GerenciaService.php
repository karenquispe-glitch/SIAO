<?php

namespace App\Services\Gerencia;

use Illuminate\Support\Facades\DB;

class GerenciaService
{
    public function resumen(): array
    {
        $inscripcionesActivas = DB::table('externo.inscripciones')
            ->whereIn('estado', ['INSCRITO', 'ACTIVO'])
            ->count();

        $expedientesCompletos = DB::table('siao.gestion_inscripciones')
            ->whereIn('estado_operativo', ['COMPLETA', 'CERRADA'])
            ->count();

        $pendientesRevision = DB::table('siao.gestion_inscripciones')
            ->where('estado_operativo', 'EN_REVISION')
            ->count();

        $documentacionObservada = DB::table('siao.documentos')
            ->where('estado', 'OBSERVADO')
            ->distinct()
            ->count('id_inscripcion_externa');

        // Compatibilidad con estados de versiones anteriores y posibles espacios/minúsculas.
        $credencialesPendientes = DB::table('siao.solicitudes_credenciales')
            ->whereIn(DB::raw('UPPER(TRIM(estado))'), ['PENDIENTE', 'SOLICITADO', 'SOLICITADA'])
            ->count();

        $alertasCriticas = DB::table('siao.alertas')
            ->where('estado', 'ACTIVA')
            ->where('severidad', 'CRITICA')
            ->count();

        $incidenciasAcademicas = DB::table('siao.incidencias_academicas')
            ->whereIn('estado', ['ABIERTA', 'EN_GESTION'])
            ->count();

        $casosFinancieros = DB::table('siao.casos_financieros')
            ->whereIn('estado', ['PENDIENTE', 'REVISADO', 'DERIVADO'])
            ->count();

        $documentacionEnProceso = DB::table('siao.gestion_inscripciones')
            ->whereIn('estado_operativo', ['DOCUMENTACION', 'OBSERVADA'])
            ->count();

        $atencion = [];
        if ($pendientesRevision > 0) {
            $atencion[] = [
                'nivel' => 'ALTA',
                'titulo' => 'Expedientes pendientes de revisión',
                'detalle' => "$pendientesRevision expediente(s) requieren revisión de Admisiones.",
                'ruta' => '/gerencia/cuellos-botella',
            ];
        }
        if ($documentacionObservada > 0) {
            $atencion[] = [
                'nivel' => 'ALTA',
                'titulo' => 'Documentación observada',
                'detalle' => "$documentacionObservada inscripción(es) tienen documentos observados.",
                'ruta' => '/gerencia/cuellos-botella',
            ];
        }
        if ($credencialesPendientes > 0) {
            $atencion[] = [
                'nivel' => 'MEDIA',
                'titulo' => 'Credenciales pendientes',
                'detalle' => "$credencialesPendientes solicitud(es) aún no fueron atendidas.",
                'ruta' => '/gerencia/alertas',
            ];
        }
        if ($casosFinancieros > 0) {
            $atencion[] = [
                'nivel' => 'ALTA',
                'titulo' => 'Casos financieros por revisar',
                'detalle' => "$casosFinancieros caso(s) requieren seguimiento del área financiera.",
                'ruta' => '/gerencia/riesgos',
            ];
        }

        return [
            'indicadores' => [
                'inscripciones_activas' => $inscripcionesActivas,
                'expedientes_completos' => $expedientesCompletos,
                'pendientes_revision' => $pendientesRevision,
                'documentacion_observada' => $documentacionObservada,
                'credenciales_pendientes' => $credencialesPendientes,
                'alertas_criticas' => $alertasCriticas,
            ],
            'atencion' => $atencion,
            'areas' => [
                [
                    'area' => 'Admisiones',
                    'cantidad' => $pendientesRevision + $documentacionObservada,
                    'detalle' => ($pendientesRevision + $documentacionObservada).' caso(s) por atender',
                    'estado' => $this->estadoArea($pendientesRevision + $documentacionObservada),
                ],
                [
                    'area' => 'Marketing',
                    'cantidad' => $documentacionEnProceso,
                    'detalle' => $documentacionEnProceso.' expediente(s) con documentación por completar o corregir',
                    'estado' => $this->estadoArea($documentacionEnProceso),
                ],
                [
                    'area' => 'Académico',
                    'cantidad' => $incidenciasAcademicas,
                    'detalle' => $incidenciasAcademicas.' incidencia(s) abierta(s) o en gestión',
                    'estado' => $this->estadoArea($incidenciasAcademicas),
                ],
                [
                    'area' => 'Financiero',
                    'cantidad' => $casosFinancieros,
                    'detalle' => $casosFinancieros.' caso(s) financieros por revisar',
                    'estado' => $this->estadoArea($casosFinancieros),
                ],
            ],
        ];
    }

    public function indicadores(array $filtros = []): array
    {
        $inscripciones = DB::table('externo.inscripciones as i')
            ->join('externo.programas as p', 'p.id_programa', '=', 'i.id_programa')
            ->leftJoin('siao.gestion_inscripciones as g', 'g.id_inscripcion_externa', '=', 'i.id_inscripcion');

        if (!empty($filtros['programa'])) {
            $inscripciones->where('i.id_programa', $filtros['programa']);
        }
        if (!empty($filtros['desde'])) {
            $inscripciones->whereDate('i.fecha_inscripcion', '>=', $filtros['desde']);
        }
        if (!empty($filtros['hasta'])) {
            $inscripciones->whereDate('i.fecha_inscripcion', '<=', $filtros['hasta']);
        }

        $porPrograma = (clone $inscripciones)
            ->select(
                'p.id_programa',
                'p.nombre as programa',
                DB::raw('COUNT(i.id_inscripcion) as inscripciones'),
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo IN ('COMPLETA','CERRADA')) as completas"),
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo = 'OBSERVADA') as observadas"),
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo = 'EN_REVISION') as en_revision")
            )
            ->groupBy('p.id_programa', 'p.nombre')
            ->orderByDesc('inscripciones')
            ->get();

        $estadosDocumentales = DB::table('siao.gestion_inscripciones')
            ->select('estado_operativo as estado', DB::raw('COUNT(*) as total'))
            ->groupBy('estado_operativo')
            ->orderBy('estado_operativo')
            ->get();

        $credenciales = DB::table('siao.solicitudes_credenciales')
            ->select('estado', DB::raw('COUNT(*) as total'))
            ->groupBy('estado')
            ->get();

        $finanzas = DB::table('externo.pagos_resumen')
            ->select('estado', DB::raw('COUNT(*) as total'), DB::raw('SUM(saldo) as saldo_total'))
            ->groupBy('estado')
            ->get();

        return [
            'por_programa' => $porPrograma,
            'estados_documentales' => $estadosDocumentales,
            'credenciales' => $credenciales,
            'finanzas' => $finanzas,
        ];
    }

    public function cuellos(): array
    {
        $observados = DB::table('siao.documentos')->where('estado', 'OBSERVADO')->count();
        $revision = DB::table('siao.gestion_inscripciones')->where('estado_operativo', 'EN_REVISION')->count();
        $credenciales = DB::table('siao.solicitudes_credenciales')->where('estado', 'PENDIENTE')->count();
        $academico = DB::table('siao.incidencias_academicas')->whereIn('estado', ['ABIERTA', 'EN_GESTION'])->count();
        $financiero = DB::table('siao.casos_financieros')->whereIn('estado', ['PENDIENTE', 'REVISADO', 'DERIVADO'])->count();

        $requisitosObservados = DB::table('siao.documentos as d')
            ->join('siao.requisitos_programa as rp', 'rp.id_requisito_programa', '=', 'd.id_requisito_programa')
            ->join('siao.catalogo_requisitos as cr', 'cr.id_requisito', '=', 'rp.id_requisito')
            ->where('d.estado', 'OBSERVADO')
            ->select('cr.nombre', DB::raw('COUNT(*) as total'))
            ->groupBy('cr.nombre')
            ->orderByDesc('total')
            ->limit(5)
            ->get();

        return [
            ['tipo' => 'DOCUMENTACION', 'titulo' => 'Documentos observados', 'cantidad' => $observados, 'severidad' => $this->severidad($observados), 'detalle' => 'Requieren corrección y una nueva revisión.'],
            ['tipo' => 'ADMISIONES', 'titulo' => 'Expedientes esperando revisión', 'cantidad' => $revision, 'severidad' => $this->severidad($revision), 'detalle' => 'Documentación enviada y todavía no resuelta.'],
            ['tipo' => 'CREDENCIALES', 'titulo' => 'Solicitudes de credenciales pendientes', 'cantidad' => $credenciales, 'severidad' => $this->severidad($credenciales), 'detalle' => 'Solicitudes realizadas y aún no marcadas como enviadas.'],
            ['tipo' => 'ACADEMICO', 'titulo' => 'Incidencias académicas abiertas', 'cantidad' => $academico, 'severidad' => $this->severidad($academico), 'detalle' => 'Situaciones académicas que continúan abiertas o en gestión.'],
            ['tipo' => 'FINANCIERO', 'titulo' => 'Casos financieros por resolver', 'cantidad' => $financiero, 'severidad' => $this->severidad($financiero), 'detalle' => 'Casos financieros que aún no fueron cerrados.'],
            ['tipo' => 'PATRON_DOCUMENTAL', 'titulo' => 'Requisitos más observados', 'cantidad' => $requisitosObservados->sum('total'), 'severidad' => $this->severidad((int) $requisitosObservados->sum('total')), 'detalle' => 'Permite identificar requisitos que generan correcciones repetidas.', 'items' => $requisitosObservados],
        ];
    }

    public function alertas(): array
    {
        return DB::table('siao.alertas as a')
            ->leftJoin('externo.inscripciones as i', 'i.id_inscripcion', '=', 'a.id_inscripcion_externa')
            ->leftJoin('externo.estudiantes as e', 'e.id_estudiante', '=', 'i.id_estudiante')
            ->leftJoin('externo.programas as p', 'p.id_programa', '=', 'a.id_programa_externo')
            ->where('a.estado', 'ACTIVA')
            ->select(
                'a.id_alerta',
                'a.tipo',
                'a.titulo',
                'a.detalle',
                'a.severidad',
                'a.estado',
                'a.creada_en',
                DB::raw("TRIM(COALESCE(e.nombres,'') || ' ' || COALESCE(e.apellidos,'')) as estudiante"),
                'p.nombre as programa'
            )
            ->orderByRaw("CASE a.severidad WHEN 'CRITICA' THEN 1 WHEN 'ALTA' THEN 2 WHEN 'MEDIA' THEN 3 ELSE 4 END")
            ->orderByDesc('a.creada_en')
            ->get()
            ->toArray();
    }

    public function riesgos(): array
    {
        $financieros = DB::table('externo.pagos_resumen as pr')
            ->join('externo.inscripciones as i', 'i.id_inscripcion', '=', 'pr.id_inscripcion')
            ->join('externo.estudiantes as e', 'e.id_estudiante', '=', 'i.id_estudiante')
            ->join('externo.programas as p', 'p.id_programa', '=', 'i.id_programa')
            ->whereIn('pr.estado', ['VENCIDO', 'PARCIAL'])
            ->select(
                'i.id_inscripcion',
                DB::raw("e.nombres || ' ' || e.apellidos as sujeto"),
                'p.nombre as programa',
                'pr.estado as condicion',
                'pr.saldo',
                'pr.proximo_vencimiento'
            )
            ->get()
            ->map(function ($row) {
                return [
                    'tipo' => 'FINANCIERO',
                    'nivel' => $row->condicion === 'VENCIDO' ? 'ALTO' : 'MEDIO',
                    'sujeto' => $row->sujeto,
                    'programa' => $row->programa,
                    'motivos' => [
                        'Estado de pago: '.$row->condicion,
                        'Saldo pendiente: Bs '.number_format((float) $row->saldo, 2),
                        $row->proximo_vencimiento ? 'Vencimiento: '.$row->proximo_vencimiento : 'Sin próximo vencimiento registrado',
                    ],
                ];
            });

        $operativos = DB::table('externo.programas as p')
            ->join('externo.inscripciones as i', 'i.id_programa', '=', 'p.id_programa')
            ->join('siao.gestion_inscripciones as g', 'g.id_inscripcion_externa', '=', 'i.id_inscripcion')
            ->whereIn('g.estado_operativo', ['DOCUMENTACION', 'OBSERVADA', 'EN_REVISION'])
            ->select(
                'p.nombre as programa',
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo = 'OBSERVADA') as observados"),
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo = 'EN_REVISION') as revision"),
                DB::raw("COUNT(*) FILTER (WHERE g.estado_operativo = 'DOCUMENTACION') as incompletos"),
                DB::raw('COUNT(*) as total')
            )
            ->groupBy('p.nombre')
            ->havingRaw('COUNT(*) > 0')
            ->get()
            ->map(function ($row) {
                return [
                    'tipo' => 'OPERATIVO',
                    'nivel' => $row->total >= 3 ? 'ALTO' : 'MEDIO',
                    'sujeto' => $row->programa,
                    'programa' => $row->programa,
                    'motivos' => [
                        $row->observados.' expediente(s) observados',
                        $row->revision.' esperando revisión',
                        $row->incompletos.' con documentación incompleta',
                    ],
                ];
            });

        return $financieros->concat($operativos)->values()->toArray();
    }

    private function estadoArea(int $pendientes): string
    {
        if ($pendientes === 0) return 'NORMAL';
        if ($pendientes <= 2) return 'ATENCION';
        return 'REVISAR';
    }

    private function severidad(int $cantidad): string
    {
        if ($cantidad === 0) return 'BAJA';
        if ($cantidad <= 2) return 'MEDIA';
        if ($cantidad <= 5) return 'ALTA';
        return 'CRITICA';
    }
}
