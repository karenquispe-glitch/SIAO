# SIAO — Sistema Inteligente de Asistencia Operativa

Versión consolidada y limpia del proyecto SIAO (ESAM).

## Estructura

- `backend/`: Laravel 12 API.
- `frontend/`: React + TypeScript + Vite.
- `database/`: restauración completa de PostgreSQL (`SIAO_DEMO`).
- `docs/`: documentación técnica y estado funcional.

## Arranque rápido

1. Crear la base PostgreSQL `SIAO_DEMO`.
2. Ejecutar `database/SIAO_DEMO_RESTAURACION_COMPLETA.sql`.
3. Backend:
   - `cd backend`
   - `composer install`
   - `copy .env.example .env` (Windows)
   - configurar PostgreSQL en `.env`
   - `php artisan key:generate`
   - `php artisan optimize:clear`
   - `php artisan storage:link`
   - `php artisan serve`
4. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
5. Abrir `http://localhost:5173`.

## Credenciales demo

Contraseña demo: `Demo123!`

- Administrador: `admin@siao.demo`
- Marketing: `marketing@siao.demo`
- Admisiones: `admisiones@siao.demo`
- Gerencia: `gerencia@siao.demo`
- Coordinación: `coordinacion@siao.demo`
- Contabilidad: `contabilidad@siao.demo`
- Sistemas / Soporte: `sistemas@siao.demo`
- Estudiante: `juan.perez@example.com`
