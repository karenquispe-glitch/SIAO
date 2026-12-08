<?php
namespace App\Services\Admin;
use Illuminate\Support\Facades\DB;
class RequisitoService{public function porPrograma(int $id){return DB::table('siao.requisitos_programa as rp')->join('siao.catalogo_requisitos as cr','cr.id_requisito','=','rp.id_requisito')->where('rp.id_programa_externo',$id)->select('rp.*','cr.nombre','cr.descripcion')->orderBy('rp.orden')->get();}}
