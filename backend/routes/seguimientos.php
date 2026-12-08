<?php

use App\Http\Controllers\Seguimientos\SeguimientoController;
use Illuminate\Support\Facades\Route;

Route::prefix('seguimientos')->middleware('siao.auth')->group(function () {
    Route::get('/personas', [SeguimientoController::class, 'personas']);
    Route::get('/responsables', [SeguimientoController::class, 'responsables']);
    Route::get('/resumen', [SeguimientoController::class, 'resumen']);
    Route::get('/', [SeguimientoController::class, 'index']);
    Route::post('/', [SeguimientoController::class, 'store']);
    Route::get('/{id}', [SeguimientoController::class, 'show']);
    Route::post('/{id}/continuar', [SeguimientoController::class, 'continuar']);
    Route::post('/{id}/derivar', [SeguimientoController::class, 'derivar']);
    Route::post('/{id}/resolver', [SeguimientoController::class, 'resolver']);
});
