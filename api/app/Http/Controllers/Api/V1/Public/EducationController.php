<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\EducationResource;
use App\Models\Education;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EducationController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'type' => ['nullable', 'in:education,certification'],
        ]);

        $educations = Education::query()
            ->ordered()
            ->when(
                ! empty($filters['type']),
                fn ($q) => $q->where('type', $filters['type'])
            )
            ->get();

        return $this->success(
            EducationResource::collection($educations)->resolve(),
            'Formations et certifications récupérées.'
        );
    }
}
