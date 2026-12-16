<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\ProjectDetailResource;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends ApiController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'category' => ['nullable', 'string', 'max:100'],
            'technology' => ['nullable', 'string', 'max:100'],
            'featured' => ['nullable', 'boolean'],
            'search' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Project::query()->published()->with('technologies');

        $query->when(
            ! empty($filters['category']),
            fn ($q) => $q->where('category', $filters['category'])
        );

        $query->when(
            ! empty($filters['technology']),
            fn ($q) => $q->whereHas(
                'technologies',
                fn ($technologyQuery) => $technologyQuery->where('slug', $filters['technology'])
            )
        );

        $query->when(
            ! empty($filters['featured']),
            fn ($q) => $q->featured()
        );

        $query->when(
            ! empty($filters['search']),
            function ($q) use ($filters) {
                $term = '%'.addcslashes($filters['search'], '%_\\').'%';

                $q->where(function ($searchQuery) use ($term) {
                    $searchQuery->where('title', 'like', $term)
                        ->orWhere('excerpt', 'like', $term);
                });
            }
        );

        $perPage = (int) ($filters['per_page'] ?? 9);

        $projects = $query->ordered()->paginate($perPage)->withQueryString();

        return ProjectResource::collection($projects)
            ->additional(['message' => 'Projets récupérés.']);
    }

    public function show(string $slug): JsonResponse
    {
        $project = Project::query()
            ->published()
            ->where('slug', $slug)
            ->with(['technologies', 'images'])
            ->firstOrFail();

        return $this->success(
            ProjectDetailResource::make($project)->resolve(),
            'Projet récupéré.'
        );
    }
}
