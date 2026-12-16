<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\TechnologyResource;
use App\Models\Technology;
use Illuminate\Http\JsonResponse;

class TechnologyController extends ApiController
{
    public function index(): JsonResponse
    {
        $technologies = Technology::query()->orderBy('name')->get();

        return $this->success(
            TechnologyResource::collection($technologies)->resolve(),
            'Technologies récupérées.'
        );
    }
}
