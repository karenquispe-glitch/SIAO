<?php

namespace App\Services\MockData;

class ProgramMockService
{
    protected array $mockPrograms = [
        [
            'external_program_id' => 'PROG-MBA-SCZ',
            'external_sede_id' => 'SED-SCZ',
            'code' => 'MBA-SCZ-2026',
            'name' => 'Maestría en Administración de Empresas (Santa Cruz)',
            'modality' => 'Presencial',
            'level' => 'Maestría',
            'status' => 'Oficial Activo',
            'sede_name' => 'Santa Cruz Central',
        ],
        [
            'external_program_id' => 'PROG-FIN-SCZ',
            'external_sede_id' => 'SED-SCZ',
            'code' => 'FIN-SCZ-2026',
            'name' => 'Maestría en Finanzas Corporativas (Santa Cruz)',
            'modality' => 'Semi-presencial',
            'level' => 'Maestría',
            'status' => 'Oficial Activo',
            'sede_name' => 'Santa Cruz Central',
        ],
        [
            'external_program_id' => 'PROG-DOC-LPZ',
            'external_sede_id' => 'SED-LPZ-C',
            'code' => 'DOC-LPZ-2026',
            'name' => 'Diplomado en Docencia Universitaria (La Paz)',
            'modality' => 'Virtual',
            'level' => 'Diplomado',
            'status' => 'Oficial Activo',
            'sede_name' => 'La Paz Central',
        ],
        [
            'external_program_id' => 'PROG-GUB-LPZ',
            'external_sede_id' => 'SED-LPZ-C',
            'code' => 'GUB-LPZ-2026',
            'name' => 'Maestría en Gestión Pública (La Paz)',
            'modality' => 'Presencial',
            'level' => 'Maestría',
            'status' => 'Oficial Activo',
            'sede_name' => 'La Paz Central',
        ],
    ];

    public function getProgramsForCampus(string $campusId): array
    {
        return array_values(array_filter($this->mockPrograms, function ($prog) use ($campusId) {
            return $prog['external_sede_id'] === $campusId;
        }));
    }
}
