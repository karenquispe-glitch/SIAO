<?php
use App\Http\Controllers\Gerencia\GerenciaController;
use Illuminate\Support\Facades\Route;
Route::prefix('gerencia')->middleware(['siao.auth','siao.role:GERENCIA'])->group(function(){
 Route::get('/resumen',[GerenciaController::class,'resumen'])->middleware('siao.permission:gerencia.inicio.ver');
 Route::get('/indicadores',[GerenciaController::class,'indicadores'])->middleware('siao.permission:gerencia.indicadores.ver');
 Route::get('/cuellos-botella',[GerenciaController::class,'cuellos'])->middleware('siao.permission:gerencia.cuellos.ver');
 Route::get('/alertas',[GerenciaController::class,'alertas'])->middleware('siao.permission:gerencia.alertas.ver');
 Route::get('/riesgos',[GerenciaController::class,'riesgos'])->middleware('siao.permission:gerencia.riesgos.ver');
});
