<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\ProjectRequest;
use App\Http\Resources\AdminProjectResource;
use App\Http\Resources\ProjectImageResource;
use App\Models\Project;
use App\Models\Technology;
use App\Support\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class ProjectController extends ApiController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'in:all,published,draft'],
            'category' => ['nullable', 'string', 'max:100'],
            'featured' => ['nullable', 'boolean'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Project::query()->with(['technologies', 'images']);

        $query->when(
            ! empty($filters['search']),
            function ($q) use ($filters) {
                $term = '%'.addcslashes($filters['search'], '%_\\').'%';
                $q->where(function ($searchQuery) use ($term) {
                    $searchQuery->where('title', 'like', $term)
                        ->orWhere('slug', 'like', $term)
                        ->orWhere('excerpt', 'like', $term);
                });
            }
        );

        $query->when(
            ($filters['status'] ?? 'all') === 'published',
            fn ($q) => $q->where('is_published', true)
        );

        $query->when(
            ($filters['status'] ?? 'all') === 'draft',
            fn ($q) => $q->where('is_published', false)
        );

        $query->when(
            ! empty($filters['category']),
            fn ($q) => $q->where('category', $filters['category'])
        );

        $query->when(
            ! empty($filters['featured']),
            fn ($q) => $q->where('is_featured', true)
        );

        $perPage = (int) ($filters['per_page'] ?? 15);

        $projects = $query
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return AdminProjectResource::collection($projects)
            ->additional(['message' => 'Projets récupérés.']);
    }

    public function store(ProjectRequest $request): JsonResponse
    {
        $data = $this->prepareData($request, null);

        $data['is_published'] = $request->boolean('is_published');
        $data['is_featured'] = $request->boolean('is_featured');
        $data['published_at'] = $data['is_published'] ? now() : null;
        $data['sort_order'] = $request->filled('sort_order') ? (int) $request->input('sort_order') : 0;

        if ($request->hasFile('cover')) {
            $data['cover_image'] = $request->file('cover')->store('projects/covers', 'public');
        }

        $project = Project::query()->create($data);

        if ($request->exists('technologies') || $request->boolean('technologies_present')) {
            $this->syncTechnologies($project, (array) $request->input('technologies', []));
        }

        $project->load(['technologies', 'images']);

        return $this->success(
            AdminProjectResource::make($project)->resolve(),
            'Projet créé.',
            201
        );
    }

    public function show(Project $project): JsonResponse
    {
        $project->load(['technologies', 'images']);

        return $this->success(
            AdminProjectResource::make($project)->resolve(),
            'Projet récupéré.'
        );
    }

    public function update(ProjectRequest $request, Project $project): JsonResponse
    {
        $data = $this->prepareData($request, $project);

        $isPublished = $request->has('is_published')
            ? $request->boolean('is_published')
            : $project->is_published;
        $isFeatured = $request->has('is_featured')
            ? $request->boolean('is_featured')
            : $project->is_featured;

        $data['is_published'] = $isPublished;
        $data['is_featured'] = $isFeatured;

        if ($isPublished) {
            $data['published_at'] = $project->published_at ?? now();
        } else {
            $data['published_at'] = null;
        }

        if ($request->has('sort_order')) {
            $data['sort_order'] = $request->filled('sort_order') ? (int) $request->input('sort_order') : 0;
        }

        // Cover image handling (store new first, then delete the previous one).
        if ($request->hasFile('cover')) {
            $newPath = $request->file('cover')->store('projects/covers', 'public');
            $oldPath = $project->cover_image;
            $data['cover_image'] = $newPath;
            if ($oldPath) {
                Media::delete($oldPath);
            }
        } elseif ($request->boolean('remove_cover')) {
            if ($project->cover_image) {
                Media::delete($project->cover_image);
            }
            $data['cover_image'] = null;
        }

        $project->fill($data);
        $project->save();

        if ($request->exists('technologies') || $request->boolean('technologies_present')) {
            $this->syncTechnologies($project, (array) $request->input('technologies', []));
        }

        $project->load(['technologies', 'images']);

        return $this->success(
            AdminProjectResource::make($project->fresh(['technologies', 'images']))->resolve(),
            'Projet mis à jour.'
        );
    }

    public function destroy(Project $project): JsonResponse
    {
        foreach ($project->images as $image) {
            Media::delete($image->image_path);
        }

        if ($project->cover_image) {
            Media::delete($project->cover_image);
        }

        $project->images()->delete();
        $project->technologies()->detach();
        $project->delete();

        return $this->success(null, 'Projet supprimé.');
    }

    public function publish(Request $request, Project $project): JsonResponse
    {
        $request->validate(['is_published' => ['nullable', 'boolean']]);

        $isPublished = $request->has('is_published')
            ? $request->boolean('is_published')
            : ! $project->is_published;

        $project->is_published = $isPublished;
        $project->published_at = $isPublished ? ($project->published_at ?? now()) : null;
        $project->save();

        $project->load(['technologies', 'images']);

        return $this->success(
            AdminProjectResource::make($project)->resolve(),
            $isPublished ? 'Projet publié.' : 'Projet dépublié.'
        );
    }

    public function feature(Request $request, Project $project): JsonResponse
    {
        $request->validate(['is_featured' => ['nullable', 'boolean']]);

        $project->is_featured = $request->has('is_featured')
            ? $request->boolean('is_featured')
            : ! $project->is_featured;
        $project->save();

        $project->load(['technologies', 'images']);

        return $this->success(
            AdminProjectResource::make($project)->resolve(),
            $project->is_featured ? 'Projet mis en avant.' : 'Projet retiré des mises en avant.'
        );
    }

    public function storeImage(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999999'],
        ]);

        $path = $request->file('image')->store('projects/gallery', 'public');

        $image = $project->images()->create([
            'image_path' => $path,
            'alt_text' => $validated['alt_text'] ?? null,
            'sort_order' => (int) ($validated['sort_order'] ?? 0),
        ]);

        return $this->success(
            ProjectImageResource::make($image)->resolve(),
            'Image ajoutée à la galerie.',
            201
        );
    }

    public function destroyImage(Project $project, int $image): JsonResponse
    {
        $projectImage = $project->images()->findOrFail($image);

        Media::delete($projectImage->image_path);
        $projectImage->delete();

        return $this->success(null, 'Image supprimée de la galerie.');
    }

    /**
     * Common validation-derived attributes for store and update.
     *
     * @return array<string, mixed>
     */
    private function prepareData(ProjectRequest $request, ?Project $project): array
    {
        $validated = $request->validated();

        unset($validated['cover'], $validated['remove_cover'], $validated['technologies']);

        $requestedSlug = trim((string) ($validated['slug'] ?? ''));
        unset($validated['slug']);

        $data = [
            'title' => $validated['title'],
            'excerpt' => $validated['excerpt'],
            'description' => $validated['description'],
            'category' => $validated['category'] ?? null,
            'demo_url' => $validated['demo_url'] ?? null,
            'repository_url' => $validated['repository_url'] ?? null,
            'project_date' => $validated['project_date'] ?? null,
            'meta_title' => $validated['meta_title'] ?? null,
            'meta_description' => $validated['meta_description'] ?? null,
        ];

        if ($requestedSlug !== '') {
            $data['slug'] = $requestedSlug;
        } elseif ($project === null || ! $project->slug) {
            $data['slug'] = $this->uniqueSlug(Str::slug($validated['title']) ?: 'projet', $project?->id);
        } else {
            // Keep the existing slug when the field is left empty on update.
            $data['slug'] = $project->slug;
        }

        return $data;
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = $base;
        $suffix = 2;

        while (
            Project::withTrashed()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    /**
     * @param  array<int, mixed>  $names
     */
    private function syncTechnologies(Project $project, array $names): void
    {
        $ids = collect($names)
            ->map(fn ($name) => trim((string) $name))
            ->filter()
            ->unique()
            ->map(function (string $name): ?int {
                $slug = Str::slug($name);
                if ($slug === '') {
                    return null;
                }

                $technology = Technology::query()->firstOrCreate(
                    ['slug' => $slug],
                    ['name' => $name]
                );

                return $technology->id;
            })
            ->filter()
            ->unique()
            ->values()
            ->all();

        $project->technologies()->sync($ids);
    }
}
