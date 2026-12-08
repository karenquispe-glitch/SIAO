<?php

use App\Http\Controllers\Admisiones\RevisionController;
use Illuminate\Support\Facades\Route;

Route::prefix('admisiones')->middleware(['siao.auth', 'siao.role:ADMISIONES'])->group(function () {
    Route::get('/revision', [RevisionController::class, 'index']);
    Route::get('/resumen', [RevisionController::class, 'resumen']);
    Route::get('/documentos', [RevisionController::class, 'documentos']);
    Route::get('/alertas', [RevisionController::class, 'alertas']);
    Route::get('/expedientes/registro/{id}', [RevisionController::class, 'expedienteRegistro']);
    Route::get('/documentos/versiones/{id}/archivo', [RevisionController::class, 'archivo']);
    Route::post('/documentos/{id}/revisar', [RevisionController::class, 'revisar']);
});
