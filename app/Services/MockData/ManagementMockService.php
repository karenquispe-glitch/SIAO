<?php

namespace App\Services\MockData;

class ManagementMockService
{
    public function getExecutiveKpisForCampus(string $campusId): array
    {
        return [
            'sede_id' => $campusId,
            'total_active_students' => $campusId === 'SED-SCZ' ? 2450 : 1820,
            'retention_rate' => $campusId === 'SED-SCZ' ? '94.2%' : '92.8%',
            'high_risk_cases' => $campusId === 'SED-SCZ' ? 38 : 24,
            'satisfaction_score' => '4.8 / 5.0',
        ];
    }
}
