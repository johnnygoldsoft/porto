<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends ApiController
{
    /**
     * Log an administrator in using the SPA session (Sanctum stateful).
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        if (! Auth::guard('web')->attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['Identifiants incorrects.'],
            ]);
        }

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        /** @var User $user */
        $user = Auth::guard('web')->user();

        return $this->success(
            UserResource::make($user)->resolve(),
            'Connexion réussie.'
        );
    }

    /**
     * Log the current administrator out and invalidate the session.
     */
    public function logout(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return $this->success(null, 'Déconnexion réussie.');
    }

    /**
     * Return the currently authenticated administrator.
     */
    public function user(Request $request): JsonResponse
    {
        return $this->success(
            UserResource::make($request->user())->resolve(),
            'Utilisateur récupéré.'
        );
    }
}
