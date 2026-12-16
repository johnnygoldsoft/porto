<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\SkillRequest;
use App\Http\Resources\AdminSkillResource;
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
            ->ordered()
            ->when(
                ! empty($filters['category']),
                fn ($q) => $q->where('category', $filters['category'])
            )
            ->get();

        return $this->success(
            AdminSkillResource::collection($skills)->resolve(),
            'Compétences récupérées.'
        );
    }

    public function store(SkillRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $skill = Skill::query()->create([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'icon' => $validated['icon'] ?? null,
            'proficiency' => $validated['proficiency'] ?? null,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
            'sort_order' => $request->filled('sort_order') ? (int) $validated['sort_order'] : 0,
        ]);

        return $this->success(
            AdminSkillResource::make($skill)->resolve(),
            'Compétence créée.',
            201
        );
    }

    public function show(Skill $skill): JsonResponse
    {
        return $this->success(
            AdminSkillResource::make($skill)->resolve(),
            'Compétence récupérée.'
        );
    }

    public function update(SkillRequest $request, Skill $skill): JsonResponse
    {
        $validated = $request->validated();

        $data = [
            'name' => $validated['name'],
            'category' => $validated['category'],
            'icon' => $validated['icon'] ?? null,
            'proficiency' => $validated['proficiency'] ?? null,
        ];

        if ($request->has('is_active')) {
            $data['is_active'] = $request->boolean('is_active');
        }

        if ($request->has('sort_order')) {
            $data['sort_order'] = $request->filled('sort_order') ? (int) $validated['sort_order'] : 0;
        }

        $skill->update($data);

        return $this->success(
            AdminSkillResource::make($skill->fresh())->resolve(),
            'Compétence mise à jour.'
        );
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $skill->delete();

        return $this->success(null, 'Compétence supprimée.');
    }
}
