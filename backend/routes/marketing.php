<?php
use App\Http\Controllers\Marketing\CredencialController;
use App\Http\Controllers\Marketing\DocumentoController;
use App\Http\Controllers\Marketing\InscripcionController;
use Illuminate\Support\Facades\Route;
Route::prefix('marketing')->middleware(['siao.auth','siao.role:MARKETING'])->group(function(){
 Route::get('/catalogos',[InscripcionController::class,'catalogos'])->middleware('siao.permission:marketing.inscripciones.registrar');
 Route::get('/inscripciones',[InscripcionController::class,'index'])->middleware('siao.permission:marketing.inscripciones.ver');
 Route::post('/inscripciones',[InscripcionController::class,'store'])->middleware('siao.permission:marketing.inscripciones.registrar');
 Route::get('/resultados',[InscripcionController::class,'resultados'])->middleware('siao.permission:marketing.resultados.ver');
 Route::get('/registros/{origen}/{id}/documentos',[DocumentoController::class,'index'])->middleware('siao.permission:marketing.documentos.ver');
 Route::post('/registros/{origen}/{id}/documentos/{requisitoId}',[DocumentoController::class,'upload'])->middleware('siao.permission:marketing.documentos.subir');
 Route::post('/registros/{origen}/{id}/enviar-revision',[DocumentoController::class,'enviarRevision'])->middleware('siao.permission:marketing.documentos.enviar_revision');
 Route::post('/registros/{origen}/{id}/credenciales',[CredencialController::class,'store'])->middleware('siao.permission:credenciales.solicitar');
 Route::post('/inscripciones/{id}/credenciales',[CredencialController::class,'storeExterna'])->middleware('siao.permission:credenciales.solicitar');
});
