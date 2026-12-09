<?php
use App\Http\Controllers\Portal\PortalController;
use Illuminate\Support\Facades\Route;
Route::prefix('portal')->middleware(['siao.auth','siao.role:ESTUDIANTE'])->group(function(){
 Route::get('/me',[PortalController::class,'me'])->middleware('siao.permission:portal.inicio.ver');
});
