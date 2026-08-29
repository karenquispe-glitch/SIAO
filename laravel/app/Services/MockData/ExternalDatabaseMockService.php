<?php

namespace App\Services\MockData;

class ExternalDatabaseMockService
{
    public function getStatus(): array
    {
        return [
            'is_connected' => false,
            'mode' => 'SIMULATED_MOCK_MODE',
            'siao_use_mock_data' => true,
            'source_system' => 'ERP Institucional ESAM (Mock)',
            'message' => 'SIAO operando con servicios Mock. Sin conexión real obligatoria a base externa.',
        ];
    }
}
