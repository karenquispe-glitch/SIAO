<?php

use App\Http\Controllers\Portal\PortalController;
use Illuminate\Support\Facades\Route;

Route::prefix('portal')->middleware(['siao.auth','siao.role:ESTUDIANTE'])->group(function(){
    Route::get('/me',[PortalController::class,'me']);
    Route::post('/documentos/enviar-revision',[PortalController::class,'enviarRevision']);
    Route::post('/documentos/{requisitoId}',[PortalController::class,'subirDocumento']);
    Route::get('/documentos/archivo/{id}',[PortalController::class,'archivoDocumento']);
    Route::post('/comprobantes',[PortalController::class,'subirComprobante']);
    Route::get('/comprobantes/{id}/archivo',[PortalController::class,'archivoComprobante']);
});
