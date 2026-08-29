<?php

namespace App\Services\MockData;

class AcademicMockService
{
    public function getAcademicRecordsForCampus(string $campusId): array
    {
        return [
            'sede_id' => $campusId,
            'active_modules_count' => $campusId === 'SED-SCZ' ? 12 : 8,
            'average_attendance_percentage' => $campusId === 'SED-SCZ' ? 89.4 : 91.2,
            'tutoring_sessions_completed' => $campusId === 'SED-SCZ' ? 45 : 28,
        ];
    }
}
