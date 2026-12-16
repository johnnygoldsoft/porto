<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\ServiceRequest;
use App\Http\Resources\AdminServiceResource;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class ServiceController extends ApiController
{
    public function index(): JsonResponse
    {
        $services = Service::query()->ordered()->get();

        return $this->success(
            AdminServiceResource::collection($services)->resolve(),
            'Services récupérés.'
        );
    }

    public function store(ServiceRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $slug = trim((string) ($validated['slug'] ?? ''));

        $service = Service::query()->create([
            'title' => $validated['title'],
            'slug' => $slug !== '' ? $slug : $this->uniqueSlug(Str::slug($validated['title']) ?: 'service'),
            'description' => $validated['description'],
            'icon' => $validated['icon'] ?? null,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : true,
            'sort_order' => $request->filled('sort_order') ? (int) $validated['sort_order'] : 0,
        ]);

        return $this->success(
            AdminServiceResource::make($service)->resolve(),
            'Service créé.',
            201
        );
    }

    public function show(Service $service): JsonResponse
    {
        return $this->success(
            AdminServiceResource::make($service)->resolve(),
            'Service récupéré.'
        );
    }

    public function update(ServiceRequest $request, Service $service): JsonResponse
    {
        $validated = $request->validated();

        $data = [
            'title' => $validated['title'],
            'description' => $validated['description'],
            'icon' => $validated['icon'] ?? null,
        ];

        $slug = trim((string) ($validated['slug'] ?? ''));
        if ($slug !== '') {
            $data['slug'] = $slug;
        }

        if ($request->has('is_active')) {
            $data['is_active'] = $request->boolean('is_active');
        }

        if ($request->has('sort_order')) {
            $data['sort_order'] = $request->filled('sort_order') ? (int) $validated['sort_order'] : 0;
        }

        $service->update($data);

        return $this->success(
            AdminServiceResource::make($service->fresh())->resolve(),
            'Service mis à jour.'
        );
    }

    public function destroy(Service $service): JsonResponse
    {
        $service->delete();

        return $this->success(null, 'Service supprimé.');
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = $base;
        $suffix = 2;

        while (
            Service::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }
}
