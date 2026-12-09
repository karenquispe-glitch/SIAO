<?php

use App\Http\Controllers\Contabilidad\CasoController;
use Illuminate\Support\Facades\Route;

Route::prefix('contabilidad')->middleware(['siao.auth','siao.role:CONTABILIDAD'])->group(function(){
    Route::get('/inicio',[CasoController::class,'inicio']);
    Route::get('/estado',[CasoController::class,'estado']);
    Route::get('/casos',[CasoController::class,'casos']);
    Route::put('/casos/{id}',[CasoController::class,'actualizarCaso']);
    Route::get('/alertas',[CasoController::class,'alertas']);
    Route::get('/riesgos',[CasoController::class,'riesgos']);
    Route::get('/comprobantes',[CasoController::class,'comprobantes']);
    Route::get('/comprobantes/{id}/archivo',[CasoController::class,'archivoComprobante']);
    Route::post('/comprobantes/{id}/revisar',[CasoController::class,'revisarComprobante']);
});
