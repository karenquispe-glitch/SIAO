<?php

namespace App\Services\MockData;

class AdmissionsMockService
{
    protected array $mockApplicants = [
        [
            'id' => 'POST-101',
            'fullName' => 'Gabriel Alarcón (SCZ)',
            'sede_id' => 'SED-SCZ',
            'sede_name' => 'Santa Cruz Central',
            'program' => 'Maestría en Administración de Empresas',
            'stage' => 'Entrevista Programada',
            'channel' => 'Facebook Ads',
            'registeredAt' => '2026-07-20',
        ],
        [
            'id' => 'POST-102',
            'fullName' => 'Mariana Aguilera (SCZ)',
            'sede_id' => 'SED-SCZ',
            'sede_name' => 'Santa Cruz Central',
            'program' => 'Maestría en Finanzas Corporativas',
            'stage' => 'Documentación Pendiente',
            'channel' => 'WhatsApp Directo',
            'registeredAt' => '2026-07-22',
        ],
        [
            'id' => 'POST-201',
            'fullName' => 'Rodrigo Quisbert (LPZ)',
            'sede_id' => 'SED-LPZ-C',
            'sede_name' => 'La Paz Central',
            'program' => 'Maestría en Gestión Pública',
            'stage' => 'Inscrito y Matriculado',
            'channel' => 'Feria Universitaria',
            'registeredAt' => '2026-07-18',
        ],
    ];

    public function getApplicantsForCampus(string $campusId): array
    {
        return array_values(array_filter($this->mockApplicants, function ($app) use ($campusId) {
            return $app['sede_id'] === $campusId;
        }));
    }
}
