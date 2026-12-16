<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\ServiceResource;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class ServiceController extends ApiController
{
    public function index(): JsonResponse
    {
        $services = Service::query()->active()->ordered()->get();

        return $this->success(
            ServiceResource::collection($services)->resolve(),
            'Services récupérés.'
        );
    }
}
