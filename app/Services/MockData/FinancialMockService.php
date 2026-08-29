<?php

namespace App\Services\MockData;

class FinancialMockService
{
    public function getFinancialMetricsForCampus(string $campusId): array
    {
        return [
            'sede_id' => $campusId,
            'collection_rate' => $campusId === 'SED-SCZ' ? 88.2 : 85.0,
            'total_overdue_amount_bob' => $campusId === 'SED-SCZ' ? 142000.00 : 98500.00,
            'students_in_mora_count' => $campusId === 'SED-SCZ' ? 34 : 22,
        ];
    }
}
