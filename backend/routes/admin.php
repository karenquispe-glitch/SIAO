<?php

use App\Http\Controllers\Admin\AdminCentralController;
use App\Http\Controllers\Admin\CredencialController;
use App\Http\Controllers\Admin\RequisitoController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')->middleware(['siao.auth', 'siao.role:ADMIN'])->group(function () {
    Route::get('/resumen', [AdminCentralController::class, 'resumen'])->middleware('siao.permission:admin.inicio.ver');

    Route::get('/usuarios', [AdminCentralController::class, 'usuarios'])->middleware('siao.permission:usuarios.ver');
    Route::post('/usuarios/{id}/habilitar', [AdminCentralController::class, 'habilitarAccesoUsuario'])->middleware('siao.permission:usuarios.gestionar_acceso');
    Route::patch('/usuarios/{id}/acceso', [AdminCentralController::class, 'cambiarAcceso'])->middleware('siao.permission:usuarios.gestionar_acceso');
    Route::patch('/usuarios/{id}/roles/{codigo}', [AdminCentralController::class, 'cambiarRolUsuario'])->middleware('siao.permission:usuarios.asignar_roles');
    Route::patch('/usuarios/{id}/rol-principal/{codigo}', [AdminCentralController::class, 'establecerRolPrincipal'])->middleware('siao.permission:usuarios.asignar_roles');

    Route::get('/estudiantes', [AdminCentralController::class, 'estudiantes'])->middleware('siao.permission:estudiantes.gestionar_acceso');
    Route::post('/estudiantes/{id}/habilitar', [AdminCentralController::class, 'habilitarEstudiante'])->middleware('siao.permission:estudiantes.gestionar_acceso');
    Route::patch('/estudiantes/{id}/acceso', [AdminCentralController::class, 'cambiarAccesoEstudiante'])->middleware('siao.permission:estudiantes.gestionar_acceso');

    Route::get('/roles', [AdminCentralController::class, 'roles'])->middleware('siao.permission:roles.ver');
    Route::get('/roles/{id}/permisos', [AdminCentralController::class, 'permisosRol'])->middleware('siao.permission:roles.ver');
    Route::put('/roles/{id}/permisos', [AdminCentralController::class, 'guardarPermisosRol'])->middleware('siao.permission:roles.configurar_permisos');
    Route::patch('/roles/{id}', [AdminCentralController::class, 'cambiarEstadoRol'])->middleware('siao.permission:roles.configurar_permisos');

    Route::get('/programas', [AdminCentralController::class, 'programas'])->middleware('siao.permission:programas.ver');
    Route::get('/catalogo-requisitos', [AdminCentralController::class, 'catalogoRequisitos'])->middleware('siao.permission:requisitos.gestionar');
    Route::post('/catalogo-requisitos', [AdminCentralController::class, 'crearCatalogoRequisito'])->middleware('siao.permission:requisitos.gestionar');
    Route::patch('/catalogo-requisitos/{id}', [AdminCentralController::class, 'actualizarCatalogoRequisito'])->middleware('siao.permission:requisitos.gestionar');

    Route::get('/plantillas-requisitos', [AdminCentralController::class, 'plantillasRequisitos'])->middleware('siao.permission:programas.ver');
    Route::get('/plantillas-requisitos/{id}', [AdminCentralController::class, 'detallePlantillaRequisitos'])->middleware('siao.permission:programas.ver');
    Route::post('/plantillas-requisitos', [AdminCentralController::class, 'crearPlantillaRequisitos'])->middleware('siao.permission:requisitos.gestionar');
    Route::put('/plantillas-requisitos/{id}', [AdminCentralController::class, 'actualizarPlantillaRequisitos'])->middleware('siao.permission:requisitos.gestionar');
    Route::post('/plantillas-requisitos/{id}/duplicar', [AdminCentralController::class, 'duplicarPlantillaRequisitos'])->middleware('siao.permission:requisitos.gestionar');
    Route::post('/plantillas-requisitos/{id}/asignar', [AdminCentralController::class, 'asignarPlantillaRequisitos'])->middleware('siao.permission:requisitos.gestionar');
    Route::delete('/plantillas-requisitos/{id}/programas/{programa}', [AdminCentralController::class, 'desasignarPlantillaPrograma'])->middleware('siao.permission:requisitos.gestionar');
    Route::get('/programas/{id}/requisitos', [RequisitoController::class, 'index'])->middleware('siao.permission:programas.ver');
    Route::post('/programas/{id}/requisitos', [AdminCentralController::class, 'agregarRequisito'])->middleware('siao.permission:requisitos.gestionar');
    Route::patch('/requisitos-programa/{id}', [AdminCentralController::class, 'actualizarRequisito'])->middleware('siao.permission:requisitos.gestionar');

    Route::get('/credenciales', [CredencialController::class, 'index'])->middleware('siao.permission:credenciales.ver');
    Route::post('/credenciales/{id}/enviar', [CredencialController::class, 'enviar'])->middleware('siao.permission:credenciales.enviar');
    Route::post('/credenciales/{id}/rechazar', [CredencialController::class, 'rechazar'])->middleware('siao.permission:credenciales.enviar');

    Route::get('/reglas', [AdminCentralController::class, 'reglas'])->middleware('siao.permission:reglas.ver');
    Route::put('/reglas', [AdminCentralController::class, 'guardarReglas'])->middleware('siao.permission:reglas.editar');
    Route::post('/reglas/ejecutar', [AdminCentralController::class, 'ejecutarReglas'])->middleware('siao.permission:reglas.editar');

    Route::get('/base-conocimiento', [AdminCentralController::class, 'articulos'])->middleware('siao.permission:base_conocimiento.ver');
    Route::post('/base-conocimiento', [AdminCentralController::class, 'crearArticulo'])->middleware('siao.permission:base_conocimiento.editar');
    Route::patch('/base-conocimiento/{id}', [AdminCentralController::class, 'actualizarArticulo'])->middleware('siao.permission:base_conocimiento.editar');

    Route::get('/integraciones', [AdminCentralController::class, 'integraciones'])->middleware('siao.permission:integraciones.ver');
    Route::post('/integraciones/{codigo}/probar', [AdminCentralController::class, 'probarIntegracion'])->middleware('siao.permission:integraciones.probar');

    Route::get('/auditoria', [AdminCentralController::class, 'auditoria'])->middleware('siao.permission:auditoria.ver');

    Route::get('/configuracion', [AdminCentralController::class, 'configuracion'])->middleware('siao.permission:configuracion.ver');
    Route::put('/configuracion', [AdminCentralController::class, 'guardarConfiguracion'])->middleware('siao.permission:configuracion.editar');
});
