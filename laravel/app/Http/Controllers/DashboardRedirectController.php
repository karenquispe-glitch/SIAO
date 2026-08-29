<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class DashboardRedirectController extends Controller
{
    public function __invoke(User $user)
    {
        $primaryRole = $user->primaryRole();

        if (!$primaryRole) {
            return '/login';
        }

        return match ($primaryRole->code) {
            'administrador' => '/administracion/dashboard',
            'gerencia' => '/gerencia/dashboard',
            'admisiones' => '/admisiones/dashboard',
            'marketing' => '/marketing/dashboard',
            'coordinacion_academica' => '/academico/dashboard',
            'contabilidad' => '/financiero/dashboard',
            'estudiante' => '/portal-estudiante',
            default => '/login',
        };
    }
}
