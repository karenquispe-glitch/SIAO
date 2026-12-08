<?php

use App\Http\Controllers\Sistemas\SistemasController;
use Illuminate\Support\Facades\Route;

Route::prefix('sistemas')->middleware(['siao.auth','siao.role:SISTEMAS'])->group(function () {
    Route::get('/resumen', [SistemasController::class, 'resumen']);
    Route::get('/credenciales', [SistemasController::class, 'credenciales']);
    Route::post('/credenciales/{id}/enviar', [SistemasController::class, 'enviarCredencial']);
});
