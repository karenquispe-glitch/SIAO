<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'app' => 'SIAO API',
    'status' => 'ok',
]));
