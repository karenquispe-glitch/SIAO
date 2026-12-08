<?php

use App\Http\Controllers\AIController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'ok' => true,
    'app' => 'SIAO',
    'database' => config('database.default'),
]));

require __DIR__.'/auth.php';
require __DIR__.'/admin.php';
require __DIR__.'/marketing.php';
require __DIR__.'/admisiones.php';
require __DIR__.'/gerencia.php';
require __DIR__.'/coordinacion.php';
require __DIR__.'/contabilidad.php';
require __DIR__.'/portal.php';
require __DIR__.'/seguimientos.php';
require __DIR__.'/sistemas.php';

Route::post('/ai/assistant', [AIController::class, 'assistant'])
    ->middleware('siao.auth');
