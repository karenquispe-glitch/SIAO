<?php
use App\Http\Controllers\Sistemas\SistemasController;
use Illuminate\Support\Facades\Route;
Route::prefix('sistemas')->middleware(['siao.auth','siao.role:SISTEMAS'])->group(function(){
 Route::get('/resumen',[SistemasController::class,'resumen'])->middleware('siao.permission:sistemas.inicio.ver');
 Route::get('/credenciales',[SistemasController::class,'credenciales'])->middleware('siao.permission:sistemas.credenciales.ver');
 Route::post('/credenciales/{id}/enviar',[SistemasController::class,'enviarCredencial'])->middleware('siao.permission:sistemas.credenciales.enviar');
 Route::post('/credenciales/{id}/rechazar',[SistemasController::class,'rechazarCredencial'])->middleware('siao.permission:sistemas.credenciales.enviar');
});
