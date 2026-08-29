<?php

namespace App\Http\Controllers\Admissions;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentController extends Controller
{
    /**
     * GET /admisiones/estudiantes
     * Listado general de estudiantes con filtros y búsqueda.
     */
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Student::class);

        return Inertia::render('Admissions/Students/Index', [
            'filters' => $request->all('search', 'program_id', 'campus_id', 'modality_id', 'status'),
        ]);
    }

    /**
     * GET /admisiones/estudiantes/{student}
     * Resumen general del estudiante seleccionado.
     */
    public function show(string $studentId): Response
    {
        return Inertia::render('Admissions/Students/Show', [
            'studentId' => $studentId,
        ]);
    }
}
