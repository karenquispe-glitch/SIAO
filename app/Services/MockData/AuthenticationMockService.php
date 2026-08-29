<?php

namespace App\Services\MockData;

class AuthenticationMockService
{
    protected array $mockUsers = [
        [
            'id' => 'u1',
            'external_user_id' => 'EXT-USR-001',
            'external_person_id' => 'PER-1001',
            'name' => 'Administrador SIAO',
            'email' => 'admin@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'administrador',
            'assigned_sedes' => ['SED-SCZ', 'SED-LPZ-C', 'SED-CONV-A'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u2',
            'external_user_id' => 'EXT-USR-002',
            'external_person_id' => 'PER-1002',
            'name' => 'Dra. Elena Ruiz (Gerencia)',
            'email' => 'gerencia@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'gerencia',
            'assigned_sedes' => ['SED-SCZ', 'SED-LPZ-C'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u3',
            'external_user_id' => 'EXT-USR-003',
            'external_person_id' => 'PER-1003',
            'name' => 'Lic. Carlos Mendoza (Admisiones)',
            'email' => 'admisiones@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'admisiones',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u4',
            'external_user_id' => 'EXT-USR-004',
            'external_person_id' => 'PER-1004',
            'name' => 'Lic. Laura Benítez (Marketing)',
            'email' => 'marketing@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'marketing',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u5',
            'external_user_id' => 'EXT-USR-005',
            'external_person_id' => 'PER-1005',
            'name' => 'Dr. Roberto Silva (Coordinación Académica)',
            'email' => 'academico@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'coordinacion_academica',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u6',
            'external_user_id' => 'EXT-USR-006',
            'external_person_id' => 'PER-1006',
            'name' => 'Mg. Ana Morales (Contabilidad)',
            'email' => 'contabilidad@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'contabilidad',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u7',
            'external_user_id' => 'EXT-USR-007',
            'external_person_id' => 'PER-1007',
            'name' => 'Mateo Quispe Paredes (Estudiante)',
            'email' => 'estudiante@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'estudiante',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u8',
            'external_user_id' => 'EXT-USR-008',
            'external_person_id' => 'PER-1008',
            'name' => 'Gabriel Alarcón (Postulante)',
            'email' => 'postulante@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'postulante',
            'assigned_sedes' => ['SED-SCZ'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
        [
            'id' => 'u9',
            'external_user_id' => 'EXT-USR-009',
            'external_person_id' => 'PER-1009',
            'name' => 'Usuario Multi-Rol SIAO',
            'email' => 'multirol@siao.test',
            'password' => 'Siao2026!',
            'status' => 'activo',
            'primary_role_code' => 'administrador',
            'assigned_sedes' => ['SED-SCZ', 'SED-LPZ-C'],
            'active_sede_id' => 'SED-SCZ',
            'active_sede_name' => 'ESAM Santa Cruz',
        ],
    ];

    public function login(string $email, string $password, ?string $requestedSede = null): array
    {
        foreach ($this->mockUsers as $user) {
            if (strtolower($user['email']) === strtolower($email)) {
                if ($password !== $user['password'] && $password !== 'Siao2026!') {
                    return [
                        'success' => false,
                        'message' => 'Credenciales inválidas en entorno de demostración.',
                    ];
                }

                $activeSede = $requestedSede ?? $user['active_sede_id'];
                if (!in_array($activeSede, $user['assigned_sedes'], true)) {
                    $activeSede = $user['assigned_sedes'][0];
                }

                return [
                    'success' => true,
                    'token' => 'mock-token-' . $user['id'] . '-' . time(),
                    'user' => array_merge($user, ['active_sede_id' => $activeSede]),
                    'demo_mode' => true,
                ];
            }
        }

        return [
            'success' => false,
            'message' => 'Usuario no encontrado en datos simulados.',
        ];
    }

    public function validateCampusAccess(array $user, string $targetCampusId): bool
    {
        return in_array($targetCampusId, $user['assigned_sedes'], true);
    }
}
