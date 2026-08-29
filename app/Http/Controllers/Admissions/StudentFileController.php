<?php

namespace App\Http\Controllers\Admissions;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentFileController extends Controller
{
    /**
     * GET /admisiones/estudiantes/{student}/expediente/{enrollment?}
     * Expediente 360° unificado de un estudiante para la inscripción elegida.
     */
    public function show(Request $request, string $studentId, ?string $enrollmentId = null): Response
    {
        // Verificar permisos de acceso a Expediente 360°
        if (!$request->user() || !$request->user()->can('admissions.student_files.view')) {
            abort(403, 'No tiene permisos para consultar Expedientes 360°.');
        }

        return Inertia::render('Admissions/StudentFiles/Show', [
            'studentId' => $studentId,
            'enrollmentId' => $enrollmentId,
        ]);
    }
}
