<?php

use App\Http\Controllers\Gerencia\GerenciaController;
use Illuminate\Support\Facades\Route;

Route::prefix('gerencia')->middleware(['siao.auth', 'siao.role:GERENCIA'])->group(function () {
    Route::get('/resumen', [GerenciaController::class, 'resumen']);
    Route::get('/indicadores', [GerenciaController::class, 'indicadores']);
    Route::get('/cuellos-botella', [GerenciaController::class, 'cuellos']);
    Route::get('/alertas', [GerenciaController::class, 'alertas']);
    Route::get('/riesgos', [GerenciaController::class, 'riesgos']);
});
