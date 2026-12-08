<?php

use App\Http\Controllers\Admin\AdminCentralController;
use App\Http\Controllers\Admin\CredencialController;
use App\Http\Controllers\Admin\RequisitoController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->middleware(['siao.auth', 'siao.role:ADMIN'])->group(function () {
    Route::get('/resumen', [AdminCentralController::class, 'resumen']);

    Route::get('/usuarios', [AdminCentralController::class, 'usuarios']);
    Route::patch('/usuarios/{id}/acceso', [AdminCentralController::class, 'cambiarAcceso']);
    Route::patch('/usuarios/{id}/roles/{codigo}', [AdminCentralController::class, 'cambiarRolUsuario']);

    Route::get('/roles', [AdminCentralController::class, 'roles']);
    Route::patch('/roles/{id}', [AdminCentralController::class, 'cambiarEstadoRol']);

    Route::get('/programas', [AdminCentralController::class, 'programas']);
    Route::get('/catalogo-requisitos', [AdminCentralController::class, 'catalogoRequisitos']);
    Route::get('/programas/{id}/requisitos', [RequisitoController::class, 'index']);
    Route::post('/programas/{id}/requisitos', [AdminCentralController::class, 'agregarRequisito']);
    Route::patch('/requisitos-programa/{id}', [AdminCentralController::class, 'actualizarRequisito']);

    Route::get('/credenciales', [CredencialController::class, 'index']);
    Route::post('/credenciales/{id}/enviar', [CredencialController::class, 'enviar']);

    Route::get('/reglas', [AdminCentralController::class, 'reglas']);
    Route::put('/reglas', [AdminCentralController::class, 'guardarReglas']);

    Route::get('/base-conocimiento', [AdminCentralController::class, 'articulos']);
    Route::post('/base-conocimiento', [AdminCentralController::class, 'crearArticulo']);
    Route::patch('/base-conocimiento/{id}', [AdminCentralController::class, 'actualizarArticulo']);

    Route::get('/integraciones', [AdminCentralController::class, 'integraciones']);
    Route::post('/integraciones/{codigo}/probar', [AdminCentralController::class, 'probarIntegracion']);

    Route::get('/auditoria', [AdminCentralController::class, 'auditoria']);

    Route::get('/configuracion', [AdminCentralController::class, 'configuracion']);
    Route::put('/configuracion', [AdminCentralController::class, 'guardarConfiguracion']);
});
