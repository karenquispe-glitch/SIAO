<?php

namespace App\Services\MockData;

class CampusMockService
{
    protected array $mockSedes = [
        [
            'external_sede_id' => 'SED-SCZ',
            'code' => 'SCZ-01',
            'name' => 'Santa Cruz Central',
            'city' => 'Santa Cruz de la Sierra',
            'status' => 'Activa',
            'capacity' => 2500,
            'classrooms_count' => 24,
            'source_system' => 'ERP Institucional ESAM (Simulado)',
        ],
        [
            'external_sede_id' => 'SED-LPZ-C',
            'code' => 'LPZ-01',
            'name' => 'La Paz Central',
            'city' => 'La Paz',
            'status' => 'Activa',
            'capacity' => 1800,
            'classrooms_count' => 18,
            'source_system' => 'ERP Institucional ESAM (Simulado)',
        ],
    ];

    public function getAllSedes(): array
    {
        return $this->mockSedes;
    }

    public function getSedeById(string $sedeId): ?array
    {
        foreach ($this->mockSedes as $sede) {
            if ($sede['external_sede_id'] === $sedeId) {
                return $sede;
            }
        }
        return null;
    }

    public function getAuthorizedSedesForUser(array $userAssignedSedes): array
    {
        return array_values(array_filter($this->mockSedes, function ($s) use ($userAssignedSedes) {
            return in_array($s['external_sede_id'], $userAssignedSedes, true);
        }));
    }
}
