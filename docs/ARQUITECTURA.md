# Arquitectura SIAO

- Frontend: React + TypeScript + Vite.
- Backend: Laravel 12 / PHP >= 8.2.
- Base: PostgreSQL.
- `externo`: simulación de BD institucional de solo lectura.
- `siao`: información operativa propia del sistema.
- Flujo: React -> API Laravel -> servicios -> PostgreSQL.
- Menús, rutas y permisos separados por rol.
