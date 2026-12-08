<?php
namespace App\Http\Controllers\Contabilidad; use App\Http\Controllers\Controller; use App\Services\Contabilidad\FinancieroService; class CasoController extends Controller{public function index(FinancieroService $s){return response()->json($s->casos());}}
