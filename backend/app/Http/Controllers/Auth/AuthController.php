<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\Auth\AuthService;
use Illuminate\Http\Request;
use RuntimeException;

class AuthController extends Controller
{
    public function login(Request $request, AuthService $auth)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        try {
            return response()->json($auth->login($data['email'], $data['password']));
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 401);
        }
    }

    public function me(Request $request)
    {
        $context = $request->attributes->get('siao_auth');
        return response()->json(['user' => $context['user']]);
    }

    public function logout(Request $request, AuthService $auth)
    {
        $auth->logout($request->bearerToken());
        return response()->json(['ok' => true]);
    }
}
