<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\ExperienceRequest;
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

    public function store(ExperienceRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $isCurrent = $request->boolean('is_current');

        $experience = Experience::query()->create([
            'position' => $validated['position'],
            'organization' => $validated['organization'],
            'location' => $validated['location'] ?? null,
            'contract_type' => $validated['contract_type'] ?? null,
            'description' => $validated['description'] ?? null,
            'start_date' => $validated['start_date'],
            'end_date' => $isCurrent ? null : ($validated['end_date'] ?? null),
            'is_current' => $isCurrent,
            'sort_order' => $request->filled('sort_order') ? (int) $validated['sort_order'] : 0,
        ]);

        return $this->success(
            ExperienceResource::make($experience)->resolve(),
            'Expérience créée.',
            201
        );
    }

    public function show(Experience $experience): JsonResponse
    {
        return $this->success(
            ExperienceResource::make($experience)->resolve(),
            'Expérience récupérée.'
        );
    }

    public function update(ExperienceRequest $request, Experience $experience): JsonResponse
    {
        $validated = $request->validated();

        $isCurrent = $request->has('is_current') ? $request->boolean('is_current') : $experience->is_current;

        $data = [
            'position' => $validated['position'],
            'organization' => $validated['organization'],
            'location' => $validated['location'] ?? null,
            'contract_type' => $validated['contract_type'] ?? null,
            'description' => $validated['description'] ?? null,
            'start_date' => $validated['start_date'],
            'end_date' => $isCurrent ? null : ($validated['end_date'] ?? null),
            'is_current' => $isCurrent,
        ];

        if ($request->has('sort_order')) {
            $data['sort_order'] = $request->filled('sort_order') ? (int) $validated['sort_order'] : 0;
        }

        $experience->update($data);

        return $this->success(
            ExperienceResource::make($experience->fresh())->resolve(),
            'Expérience mise à jour.'
        );
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return $this->success(null, 'Expérience supprimée.');
    }
}
