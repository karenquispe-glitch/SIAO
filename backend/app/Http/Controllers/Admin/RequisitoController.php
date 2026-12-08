<?php
namespace App\Http\Controllers\Admin; use App\Http\Controllers\Controller; use App\Services\Admin\RequisitoService; class RequisitoController extends Controller{public function index(int $id,RequisitoService $s){return response()->json($s->porPrograma($id));}}
