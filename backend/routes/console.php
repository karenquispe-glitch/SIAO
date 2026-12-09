<?php

use App\Services\Automation\AutomaticRuleService;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('siao:status', function () {
    $this->info('SIAO backend operativo.');
})->purpose('Verifica que el backend SIAO cargue correctamente.');

Artisan::command('siao:procesar-reglas', function () {
    $resumen = app(AutomaticRuleService::class)->ejecutar(null, 'SCHEDULER');
    $this->info('Reglas automáticas procesadas.');
    $this->line(json_encode($resumen, JSON_UNESCAPED_UNICODE));
})->purpose('Procesa alertas y escalamiento de las reglas automáticas de SIAO.');

Schedule::command('siao:procesar-reglas')->everyFifteenMinutes()->withoutOverlapping();
