<?php

namespace App\Services\MockData;

class StudentMockService
{
    protected array $mockStudents = [
        [
            'id' => 'STU-1001',
            'code' => 'EST-SCZ-001',
            'fullName' => 'Mateo Quispe Paredes',
            'documentNumber' => '8492019-SCZ',
            'campus' => 'Santa Cruz Central',
            'sede_id' => 'SED-SCZ',
            'program' => 'Maestría en Administración de Empresas',
            'modality' => 'Presencial',
            'gpa' => 88.5,
            'riskScore' => 15,
            'riskLevel' => 'Bajo',
            'financialStatus' => 'Al día',
            'status' => 'Activo Regular',
        ],
        [
            'id' => 'STU-1002',
            'code' => 'EST-SCZ-002',
            'fullName' => 'Sofia Justiniano Vaca',
            'documentNumber' => '9102834-SCZ',
            'campus' => 'Santa Cruz Central',
            'sede_id' => 'SED-SCZ',
            'program' => 'Maestría en Finanzas Corporativas',
            'modality' => 'Semi-presencial',
            'gpa' => 62.0,
            'riskScore' => 68,
            'riskLevel' => 'Alto',
            'financialStatus' => 'Mora 30 días',
            'status' => 'En Riesgo Académico',
        ],
        [
            'id' => 'STU-2001',
            'code' => 'EST-LPZ-001',
            'fullName' => 'Alejandro Mamani Choque',
            'documentNumber' => '6712901-LPZ',
            'campus' => 'La Paz Central',
            'sede_id' => 'SED-LPZ-C',
            'program' => 'Maestría en Gestión Pública',
            'modality' => 'Presencial',
            'gpa' => 91.0,
            'riskScore' => 10,
            'riskLevel' => 'Bajo',
            'financialStatus' => 'Al día',
            'status' => 'Activo Regular',
        ],
        [
            'id' => 'STU-2002',
            'code' => 'EST-LPZ-002',
            'fullName' => 'Lucía Condori Flores',
            'documentNumber' => '7829102-LPZ',
            'campus' => 'La Paz Central',
            'sede_id' => 'SED-LPZ-C',
            'program' => 'Diplomado en Docencia Universitaria',
            'modality' => 'Virtual',
            'gpa' => 54.0,
            'riskScore' => 82,
            'riskLevel' => 'Crítico',
            'financialStatus' => 'Mora 60 días',
            'status' => 'En Riesgo Crítico',
        ],
    ];

    public function getStudentsForCampus(string $campusId): array
    {
        return array_values(array_filter($this->mockStudents, function ($student) use ($campusId) {
            return $student['sede_id'] === $campusId;
        }));
    }

    public function getStudentById(string $studentId, string $activeCampusId): ?array
    {
        foreach ($this->mockStudents as $student) {
            if ($student['id'] === $studentId) {
                // Strict Campus Security Check
                if ($student['sede_id'] !== $activeCampusId) {
                    return null; // Denied access cross-campus
                }
                return $student;
            }
        }
        return null;
    }
}
