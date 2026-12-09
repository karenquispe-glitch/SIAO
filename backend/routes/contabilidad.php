<?php
use App\Http\Controllers\Contabilidad\CasoController;
use Illuminate\Support\Facades\Route;
Route::prefix('contabilidad')->middleware(['siao.auth','siao.role:CONTABILIDAD'])->group(function(){
 Route::get('/casos',[CasoController::class,'index'])->middleware('siao.permission:contabilidad.casos.ver');
});
