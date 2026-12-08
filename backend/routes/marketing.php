<?php

use App\Http\Controllers\Marketing\CredencialController;
use App\Http\Controllers\Marketing\DocumentoController;
use App\Http\Controllers\Marketing\InscripcionController;
use Illuminate\Support\Facades\Route;

Route::prefix('marketing')->middleware(['siao.auth', 'siao.role:MARKETING'])->group(function () {
    Route::get('/catalogos', [InscripcionController::class, 'catalogos']);
    Route::get('/inscripciones', [InscripcionController::class, 'index']);
    Route::post('/inscripciones', [InscripcionController::class, 'store']);
    Route::get('/resultados', [InscripcionController::class, 'resultados']);

    Route::get('/registros/{origen}/{id}/documentos', [DocumentoController::class, 'index']);
    Route::post('/registros/{origen}/{id}/documentos/{requisitoId}', [DocumentoController::class, 'upload']);
    Route::post('/registros/{origen}/{id}/enviar-revision', [DocumentoController::class, 'enviarRevision']);

    // Se conserva la ruta de credenciales para inscripciones oficiales.
    Route::post('/inscripciones/{id}/credenciales', [CredencialController::class, 'store']);
});
