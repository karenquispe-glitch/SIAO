<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\ResetPasswordController;
use App\Http\Controllers\DashboardRedirectController;

Route::get('/', function () {
    return redirect()->route('login');
});

require __DIR__.'/auth.php';

Route::middleware(['auth', 'active.user'])->group(function () {
    Route::get('/dashboard', DashboardRedirectController::class)->name('dashboard');

    // Administrador Routes
    Route::middleware('role:administrador')->group(function () {
        Route::get('/administracion/dashboard', function () {
            return view('dashboards.admin');
        })->name('admin.dashboard');

        Route::get('/administracion/usuarios', function () {
            return view('admin.users');
        });

        Route::get('/administracion/roles', function () {
            return view('admin.roles');
        });

        Route::get('/administracion/auditoria', function () {
            return view('admin.audits');
        });
    });

    // Gerencia Routes
    Route::middleware(['role:gerencia', 'permission:gerencia.dashboard.ver'])->group(function () {
        Route::get('/gerencia/dashboard', function () {
            return view('dashboards.gerencia');
        })->name('gerencia.dashboard');
    });

    // Admisiones Routes
    Route::middleware('role:admisiones')->group(function () {
        Route::get('/admisiones/dashboard', function () {
            return view('dashboards.admisiones');
        })->name('admisiones.dashboard');
    });

    // Marketing Routes
    Route::middleware('role:marketing')->group(function () {
        Route::get('/marketing/dashboard', function () {
            return view('dashboards.marketing');
        })->name('marketing.dashboard');
    });

    // Coordinación Académica Routes
    Route::middleware('role:coordinacion_academica')->group(function () {
        Route::get('/academico/dashboard', function () {
            return view('dashboards.academico');
        })->name('academico.dashboard');
    });

    // Contabilidad Routes
    Route::middleware('role:contabilidad')->group(function () {
        Route::get('/financiero/dashboard', function () {
            return view('dashboards.financiero');
        })->name('financiero.dashboard');
    });

    // Estudiante Routes
    Route::middleware('role:estudiante')->group(function () {
        Route::get('/portal-estudiante', function () {
            return view('portal.estudiante');
        })->name('estudiante.portal');
    });
});
