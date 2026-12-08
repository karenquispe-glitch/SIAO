# Estructura limpia del proyecto

```text
SIAO_ULTIMA_VERSION_LIMPIA/
├── backend/          # Proyecto Laravel 12 completo (sin vendor)
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── public/
│   ├── resources/
│   ├── routes/
│   ├── storage/
│   ├── tests/
│   ├── artisan
│   ├── composer.json
│   └── .env.example
├── frontend/         # React + TypeScript + Vite (sin node_modules)
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── database/
│   ├── SIAO_DEMO_RESTAURACION_COMPLETA.sql
│   └── VERIFICACION_RAPIDA.sql
├── docs/
├── README.md
└── INICIAR_SIAO.bat
```

No contiene overlays ni parches históricos. `vendor/` y `node_modules/` se generan con Composer/NPM y por eso no se incluyen en Git.
