<?php
namespace App\Http\Controllers\Coordinacion; use App\Http\Controllers\Controller; use App\Services\Coordinacion\RadarService; class RadarController extends Controller{public function index(RadarService $s){return response()->json($s->listar());}}
