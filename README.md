# SIAO - Sistema Integrado Académico Operacional

## Requisitos y Arquitectura Laravel MVC

El sistema SIAO ha sido estructurado en una arquitectura **Modelo-Vista-Controlador (MVC) en PHP / Laravel** con autenticación por roles, permisos granulares, registro de auditoría en base de datos PostgreSQL, middleware de acceso y vistas responsivas.

---

## 🔑 Usuarios de Demostración & Credenciales

Contraseña única para entornos de desarrollo/demo: **`Siao2026!`**

| Rol | Correo Electrónico | Dashboard / Redirección Inicial |
|---|---|---|
| **Administrador** | `admin@siao.test` | `/administracion/dashboard` |
| **Gerencia** | `gerencia@siao.test` | `/gerencia/dashboard` |
| **Admisiones** | `admisiones@siao.test` | `/admisiones/dashboard` |
| **Marketing** | `marketing@siao.test` | `/marketing/dashboard` |
| **Coordinación Académica** | `academico@siao.test` | `/academico/dashboard` |
| **Contabilidad** | `contabilidad@siao.test` | `/financiero/dashboard` |
| **Estudiante** | `estudiante@siao.test` | `/portal-estudiante` |
| **Multi-Rol** | `multirole@siao.test` | *Muestra selector de perfil autorizado (Admin + Gerencia)* |

> ⚠️ **ATENCIÓN DE SEGURIDAD**: La contraseña de demostración `Siao2026!` debe ser cambiada obligatoriamente al desplegar a producción.

---

## ⚙️ Estructura del Código Laravel

- `laravel/app/Models/User.php`: Modelo principal con métodos `hasRole`, `hasAnyRole`, `hasPermission`, `hasAnyPermission` y relaciones Eloquent.
- `laravel/app/Models/Role.php` y `Permission.php`: Modelos de autorización.
- `laravel/app/Models/Audit.php`: Registro de auditoría de accesos.
- `laravel/app/Http/Controllers/Auth/AuthenticatedSessionController.php`: Controlador de login con límite de intentos fallidos, bloqueo temporal, regeneración de sesión y registro de auditoría.
- `laravel/app/Http/Controllers/DashboardRedirectController.php`: Redireccionamiento dinámico según rol asignado.
- `laravel/app/Http/Middleware/EnsureActiveUser.php`, `EnsureRole.php`, `EnsurePermission.php`: Capa de seguridad backend middleware.
- `laravel/routes/web.php` y `auth.php`: Enrutamiento protegido.
- `laravel/database/migrations/`: Migraciones de tablas `users`, `roles`, `permissions`, `role_user`, `permission_role`, `audits`.
- `laravel/database/seeders/DatabaseSeeder.php`: Población de datos con los 7 roles predeterminados, permisos y usuarios de prueba.

---

## 🚀 Despliegue en Servidor PHP/Laravel

1. Clonar el repositorio y acceder a la carpeta `laravel`.
2. Instalar dependencias PHP: `composer install`.
3. Copiar configuración: `cp .env.example .env`.
4. Generar clave de aplicación: `php artisan key:generate`.
5. Ejecutar migraciones y seeders: `php artisan migrate:fresh --seed`.
6. Compilar recursos con Vite: `npm run build`.
7. Iniciar servidor: `php artisan serve`.
