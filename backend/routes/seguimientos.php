<?php
use App\Http\Controllers\Seguimientos\SeguimientoController;
use Illuminate\Support\Facades\Route;
Route::prefix('seguimientos')->middleware('siao.auth')->group(function(){
 Route::get('/personas',[SeguimientoController::class,'personas'])->middleware('siao.permission:seguimientos.ver');
 Route::get('/responsables',[SeguimientoController::class,'responsables'])->middleware('siao.permission:seguimientos.derivar');
 Route::get('/resumen',[SeguimientoController::class,'resumen'])->middleware('siao.permission:seguimientos.ver');
 Route::get('/',[SeguimientoController::class,'index'])->middleware('siao.permission:seguimientos.ver');
 Route::post('/',[SeguimientoController::class,'store'])->middleware('siao.permission:seguimientos.crear');
 Route::get('/{id}',[SeguimientoController::class,'show'])->middleware('siao.permission:seguimientos.ver');
 Route::post('/{id}/continuar',[SeguimientoController::class,'continuar'])->middleware('siao.permission:seguimientos.continuar');
 Route::post('/{id}/derivar',[SeguimientoController::class,'derivar'])->middleware('siao.permission:seguimientos.derivar');
 Route::post('/{id}/resolver',[SeguimientoController::class,'resolver'])->middleware('siao.permission:seguimientos.resolver');
});
