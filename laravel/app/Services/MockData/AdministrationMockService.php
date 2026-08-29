<?php

namespace App\Services\MockData;

class AdministrationMockService
{
    protected array $mockUsers = [
        [
            'id' => 'u1',
            'name' => 'Administrador SIAO Santa Cruz',
            'email' => 'admin.scz@siao.test',
            'role' => 'administrador',
            'sede_id' => 'SED-SCZ',
            'sede_name' => 'Santa Cruz Central',
            'status' => 'activo'
        ],
        [
            'id' => 'u1_lpz',
            'name' => 'Administrador SIAO La Paz',
            'email' => 'admin.lpz@siao.test',
            'role' => 'administrador',
            'sede_id' => 'SED-LPZ-C',
            'sede_name' => 'La Paz Central',
            'status' => 'activo'
        ],
        [
            'id' => 'u3',
            'name' => 'Lic. Carlos Mendoza',
            'email' => 'admisiones@siao.test',
            'role' => 'admisiones',
            'sede_id' => 'SED-SCZ',
            'sede_name' => 'Santa Cruz Central',
            'status' => 'activo'
        ],
        [
            'id' => 'u3_lpz',
            'name' => 'Lic. Pamela Vega',
            'email' => 'admisiones.lpz@siao.test',
            'role' => 'admisiones',
            'sede_id' => 'SED-LPZ-C',
            'sede_name' => 'La Paz Central',
            'status' => 'activo'
        ]
    ];

    public function getUsersForCampus(string $campusId): array
    {
        return array_values(array_filter($this->mockUsers, function ($user) use ($campusId) {
            return $user['sede_id'] === $campusId;
        }));
    }

    public function getAuditLogsForCampus(string $campusId): array
    {
        return [
            [
                'id' => 'aud-101',
                'user' => 'admin@siao.test',
                'action' => 'LOGIN',
                'sede_id' => $campusId,
                'timestamp' => date('Y-m-d H:i:s'),
                'details' => 'Acceso en modo demostración'
            ]
        ];
    }
}
