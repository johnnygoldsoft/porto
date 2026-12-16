<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\ProfileResource;
use App\Models\Profile;
use Illuminate\Http\JsonResponse;

class ProfileController extends ApiController
{
    public function show(): JsonResponse
    {
        $profile = Profile::query()->first();

        return $this->success(
            $profile ? ProfileResource::make($profile)->resolve() : null,
            'Profil récupéré.'
        );
    }
}
