<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;

class ExperienceController extends ApiController
{
    public function index(): JsonResponse
    {
        $experiences = Experience::query()->ordered()->get();

        return $this->success(
            ExperienceResource::collection($experiences)->resolve(),
            'Expériences récupérées.'
        );
    }
}
