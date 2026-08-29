<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Audit;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class AuthenticatedSessionController extends Controller
{
    public function create()
    {
        return view('auth.login');
    }

    public function store(Request $request)
    {
        $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $request->email)->first();

        // Audit logger helper
        $logAudit = function ($status, $reason = null) use ($request, $user) {
            Audit::create([
                'user_id' => $user?->id,
                'email' => $request->email,
                'action' => 'LOGIN',
                'module' => 'AUTENTICACION',
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'status' => $status,
                'reason' => $reason,
            ]);
        };

        if (!$user) {
            $logAudit('fallido', 'Usuario no registrado');
            throw ValidationException::withMessages([
                'email' => __('Las credenciales proporcionadas son incorrectas.'),
            ]);
        }

        // Check if user is locked
        if ($user->isLocked()) {
            $logAudit('fallido', 'Cuenta bloqueada temporalmente');
            throw ValidationException::withMessages([
                'email' => __('Su cuenta ha sido bloqueada por demasiados intentos fallidos. Intente más tarde.'),
            ]);
        }

        // Check if user is inactive
        if ($user->status !== 'activo') {
            $logAudit('fallido', 'Usuario inactivo o suspendido');
            throw ValidationException::withMessages([
                'email' => __('Su usuario se encuentra inactivo. Contacte al administrador del sistema.'),
            ]);
        }

        // Validate password
        if (!Hash::check($request->password, $user->password)) {
            $user->increment('failed_login_attempts');

            if ($user->failed_login_attempts >= 5) {
                $user->update([
                    'status' => 'bloqueado',
                    'locked_until' => Carbon::now()->addMinutes(15),
                ]);
                $logAudit('fallido', 'Cuenta bloqueada por alcanzar límite de 5 intentos fallidos');
                throw ValidationException::withMessages([
                    'email' => __('Ha superado el límite de 5 intentos fallidos. Su cuenta ha sido bloqueada temporalmente.'),
                ]);
            }

            $logAudit('fallido', 'Contraseña incorrecta');
            throw ValidationException::withMessages([
                'email' => __('Las credenciales proporcionadas son incorrectas.'),
            ]);
        }

        // Success Login
        $user->update([
            'failed_login_attempts' => 0,
            'locked_until' => null,
            'last_login_at' => Carbon::now(),
            'last_login_ip' => $request->ip(),
        ]);

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        $logAudit('exitoso', 'Inicio de sesión exitoso');

        return redirect()->intended(app(DashboardRedirectController::class)($user));
    }

    public function destroy(Request $request)
    {
        $user = Auth::user();

        if ($user) {
            Audit::create([
                'user_id' => $user->id,
                'email' => $user->email,
                'action' => 'LOGOUT',
                'module' => 'AUTENTICACION',
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
                'status' => 'exitoso',
                'reason' => 'Cierre de sesión voluntario',
            ]);
        }

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login');
    }
}
