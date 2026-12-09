<?php
use App\Http\Controllers\Admisiones\RevisionController;
use Illuminate\Support\Facades\Route;
Route::prefix('admisiones')->middleware(['siao.auth','siao.role:ADMISIONES'])->group(function(){
 Route::get('/revision',[RevisionController::class,'index'])->middleware('siao.permission:admisiones.revision.ver');
 Route::get('/resumen',[RevisionController::class,'resumen'])->middleware('siao.permission:admisiones.inicio.ver');
 Route::get('/documentos',[RevisionController::class,'documentos'])->middleware('siao.permission:admisiones.documentos.ver');
 Route::get('/alertas',[RevisionController::class,'alertas'])->middleware('siao.permission:admisiones.alertas.ver');
 Route::get('/expedientes/registro/{id}',[RevisionController::class,'expedienteRegistro'])->middleware('siao.permission:admisiones.expediente.ver');
 Route::get('/documentos/versiones/{id}/archivo',[RevisionController::class,'archivo'])->middleware('siao.permission:admisiones.documentos.descargar');
 Route::post('/documentos/{id}/revisar',[RevisionController::class,'revisar']);
});
