<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('siao:status', function () {
    $this->info('SIAO backend operativo.');
})->purpose('Verifica que el backend SIAO cargue correctamente.');
