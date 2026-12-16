<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\SkillResource;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkillController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'category' => ['nullable', 'string', 'max:100'],
        ]);

        $skills = Skill::query()
            ->active()
            ->ordered()
            ->when(
                ! empty($filters['category']),
                fn ($q) => $q->where('category', $filters['category'])
            )
            ->get();

        return $this->success(
            SkillResource::collection($skills)->resolve(),
            'Compétences récupérées.'
        );
    }
}
