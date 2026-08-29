<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Role;
use App\Models\Permission;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Roles
        $rolesData = [
            ['name' => 'Administrador', 'code' => 'administrador', 'description' => 'Administración total del sistema, usuarios y roles'],
            ['name' => 'Gerencia', 'code' => 'gerencia', 'description' => 'Acceso a dashboards ejecutivos, reportes e indicadores'],
            ['name' => 'Admisiones', 'code' => 'admisiones', 'description' => 'Gestión de prospectos, postulantes e inscripciones'],
            ['name' => 'Marketing', 'code' => 'marketing', 'description' => 'Análisis de campañas, fuentes y conversión comercial'],
            ['name' => 'Coordinación Académica', 'code' => 'coordinacion_academica', 'description' => 'Seguimiento de estudiantes, tutorías y rendimiento'],
            ['name' => 'Contabilidad', 'code' => 'contabilidad', 'description' => 'Gestión financiera, estado de cuentas y cobranzas'],
            ['name' => 'Estudiante', 'code' => 'estudiante', 'description' => 'Portal de autoservicio académico y financiero personal'],
        ];

        $roles = [];
        foreach ($rolesData as $r) {
            $roles[$r['code']] = Role::create($r);
        }

        // 2. Create Permissions
        $permissionsData = [
            ['name' => 'Ver Usuarios', 'code' => 'usuarios.ver', 'module' => 'Administracion'],
            ['name' => 'Crear Usuarios', 'code' => 'usuarios.crear', 'module' => 'Administracion'],
            ['name' => 'Editar Usuarios', 'code' => 'usuarios.editar', 'module' => 'Administracion'],
            ['name' => 'Desactivar Usuarios', 'code' => 'usuarios.desactivar', 'module' => 'Administracion'],
            ['name' => 'Ver Roles', 'code' => 'roles.ver', 'module' => 'Administracion'],
            ['name' => 'Asignar Roles', 'code' => 'roles.asignar', 'module' => 'Administracion'],
            ['name' => 'Ver Estudiantes', 'code' => 'estudiantes.ver', 'module' => 'Academico'],
            ['name' => 'Crear Estudiantes', 'code' => 'estudiantes.crear', 'module' => 'Academico'],
            ['name' => 'Editar Estudiantes', 'code' => 'estudiantes.editar', 'module' => 'Academico'],
            ['name' => 'Ver Expedientes', 'code' => 'expedientes.ver', 'module' => 'Documentos'],
            ['name' => 'Editar Expedientes', 'code' => 'expedientes.editar', 'module' => 'Documentos'],
            ['name' => 'Ver Documentos', 'code' => 'documentos.ver', 'module' => 'Documentos'],
            ['name' => 'Cargar Documentos', 'code' => 'documentos.cargar', 'module' => 'Documentos'],
            ['name' => 'Revisar Documentos', 'code' => 'documentos.revisar', 'module' => 'Documentos'],
            ['name' => 'Aprobar Documentos', 'code' => 'documentos.aprobar', 'module' => 'Documentos'],
            ['name' => 'Observar Documentos', 'code' => 'documentos.observar', 'module' => 'Documentos'],
            ['name' => 'Ver Seguimiento Académico', 'code' => 'seguimiento_academico.ver', 'module' => 'Academico'],
            ['name' => 'Registrar Seguimiento Académico', 'code' => 'seguimiento_academico.registrar', 'module' => 'Academico'],
            ['name' => 'Ver Seguimiento Financiero', 'code' => 'seguimiento_financiero.ver', 'module' => 'Financiero'],
            ['name' => 'Registrar Seguimiento Financiero', 'code' => 'seguimiento_financiero.registrar', 'module' => 'Financiero'],
            ['name' => 'Ver Tareas', 'code' => 'tareas.ver', 'module' => 'Productividad'],
            ['name' => 'Crear Tareas', 'code' => 'tareas.crear', 'module' => 'Productividad'],
            ['name' => 'Asignar Tareas', 'code' => 'tareas.asignar', 'module' => 'Productividad'],
            ['name' => 'Completar Tareas', 'code' => 'tareas.completar', 'module' => 'Productividad'],
            ['name' => 'Ver Alertas', 'code' => 'alertas.ver', 'module' => 'Alertas'],
            ['name' => 'Resolver Alertas', 'code' => 'alertas.resolver', 'module' => 'Alertas'],
            ['name' => 'Ver Dashboard Gerencia', 'code' => 'gerencia.dashboard.ver', 'module' => 'Gerencia'],
            ['name' => 'Generar Reportes Gerenciales', 'code' => 'gerencia.reportes.generar', 'module' => 'Gerencia'],
            ['name' => 'Usar Asistente IA', 'code' => 'gerencia.asistente.usar', 'module' => 'Gerencia'],
            ['name' => 'Ver Auditoría', 'code' => 'auditoria.ver', 'module' => 'Administracion'],
        ];

        foreach ($permissionsData as $p) {
            Permission::create($p);
        }

        // Attach all permissions to Administrador role
        $roles['administrador']->permissions()->sync(Permission::all());

        // 3. Create Seed Users
        $tempPassword = Hash::make('Siao2026!');

        $users = [
            ['name' => 'Administrador SIAO', 'email' => 'admin@siao.test', 'role' => 'administrador'],
            ['name' => 'Dra. Elena Ruiz (Directora Executivia)', 'email' => 'gerencia@siao.test', 'role' => 'gerencia'],
            ['name' => 'Lic. Carlos Mendoza (Jefe Admisiones)', 'email' => 'admisiones@siao.test', 'role' => 'admisiones'],
            ['name' => 'Lic. Laura Benítez (Coordinadora Marketing)', 'email' => 'marketing@siao.test', 'role' => 'marketing'],
            ['name' => 'Dr. Roberto Silva (Coordinador Académico)', 'email' => 'academico@siao.test', 'role' => 'coordinacion_academica'],
            ['name' => 'Mg. Ana Morales (Jefa Contabilidad)', 'email' => 'contabilidad@siao.test', 'role' => 'contabilidad'],
            ['name' => 'Mateo Quispe Paredes (Estudiante)', 'email' => 'estudiante@siao.test', 'role' => 'estudiante'],
        ];

        foreach ($users as $u) {
            $user = User::create([
                'name' => $u['name'],
                'email' => $u['email'],
                'password' => $tempPassword,
                'status' => 'activo',
            ]);

            $user->roles()->attach($roles[$u['role']]->id, ['is_primary' => true]);
        }

        // Create Multi-role user for testing profile selector
        $multiUser = User::create([
            'name' => 'Mg. Patricia Vance (Supervisora General)',
            'email' => 'multirole@siao.test',
            'password' => $tempPassword,
            'status' => 'activo',
        ]);
        $multiUser->roles()->attach($roles['administrador']->id, ['is_primary' => true]);
        $multiUser->roles()->attach($roles['gerencia']->id, ['is_primary' => false]);
    }
}
