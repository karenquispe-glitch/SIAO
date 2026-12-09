<?php

use App\Http\Controllers\Coordinacion\CoordinacionController;
use App\Http\Controllers\Coordinacion\RadarController;
use Illuminate\Support\Facades\Route;

Route::prefix('coordinacion')->middleware(['siao.auth', 'siao.role:COORDINACION'])->group(function () {
    Route::get('/inicio', [CoordinacionController::class, 'inicio']);
    Route::get('/programas-modulos', [CoordinacionController::class, 'programas']);
    Route::post('/usuarios-docentes/solicitar', [CoordinacionController::class, 'solicitarUsuario']);
    Route::post('/usuarios-docentes/{id}/entregado', [CoordinacionController::class, 'entregarUsuario']);
    Route::get('/control', [CoordinacionController::class, 'control']);
    Route::put('/control/{idModulo}', [CoordinacionController::class, 'guardarControl']);
    Route::get('/incidencias', [CoordinacionController::class, 'incidencias']);
    Route::post('/incidencias', [CoordinacionController::class, 'crearIncidencia']);
    Route::put('/incidencias/{id}', [CoordinacionController::class, 'actualizarIncidencia']);
    Route::get('/alertas', [CoordinacionController::class, 'alertas']);

    Route::get('/radar', [RadarController::class, 'index']);
    Route::post('/radar', [RadarController::class, 'store']);
    Route::put('/radar/{id}/estado', [RadarController::class, 'estado']);
    Route::get('/radar-ia/conversaciones', [RadarController::class, 'conversaciones']);
    Route::get('/radar-ia/conversaciones/{id}', [RadarController::class, 'mensajes']);
    Route::post('/radar-ia/chat', [RadarController::class, 'chat']);
});
