<?php
namespace App\Services\Coordinacion; use Illuminate\Support\Facades\DB; class RadarService{public function listar(){return DB::table('siao.radar_programas')->orderByDesc('oportunidad')->get();}}
