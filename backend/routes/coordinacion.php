<?php
use App\Http\Controllers\Coordinacion\RadarController;
use Illuminate\Support\Facades\Route;
Route::prefix('coordinacion')->middleware(['siao.auth','siao.role:COORDINACION'])->group(function(){
 Route::get('/radar',[RadarController::class,'index'])->middleware('siao.permission:coordinacion.radar.ver');
});
