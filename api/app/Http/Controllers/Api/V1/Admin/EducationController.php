<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\EducationRequest;
use App\Http\Resources\EducationResource;
use App\Models\Education;
use App\Support\Media;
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

    public function store(EducationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $data = [
            'type' => $validated['type'],
            'title' => $validated['title'],
            'institution' => $validated['institution'] ?? null,
            'description' => $validated['description'] ?? null,
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'sort_order' => $request->filled('sort_order') ? (int) $validated['sort_order'] : 0,
        ];

        if ($request->hasFile('document')) {
            $data['document_path'] = $request->file('document')->store('educations/documents', 'public');
        }

        $education = Education::query()->create($data);

        return $this->success(
            EducationResource::make($education)->resolve(),
            'Formation / certification créée.',
            201
        );
    }

    public function show(Education $education): JsonResponse
    {
        return $this->success(
            EducationResource::make($education)->resolve(),
            'Formation / certification récupérée.'
        );
    }

    public function update(EducationRequest $request, Education $education): JsonResponse
    {
        $validated = $request->validated();

        $data = [
            'type' => $validated['type'],
            'title' => $validated['title'],
            'institution' => $validated['institution'] ?? null,
            'description' => $validated['description'] ?? null,
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
        ];

        if ($request->has('sort_order')) {
            $data['sort_order'] = $request->filled('sort_order') ? (int) $validated['sort_order'] : 0;
        }

        if ($request->hasFile('document')) {
            $newPath = $request->file('document')->store('educations/documents', 'public');
            if ($education->document_path) {
                Media::delete($education->document_path);
            }
            $data['document_path'] = $newPath;
        } elseif ($request->boolean('remove_document')) {
            if ($education->document_path) {
                Media::delete($education->document_path);
            }
            $data['document_path'] = null;
        }

        $education->update($data);

        return $this->success(
            EducationResource::make($education->fresh())->resolve(),
            'Formation / certification mise à jour.'
        );
    }

    public function destroy(Education $education): JsonResponse
    {
        if ($education->document_path) {
            Media::delete($education->document_path);
        }

        $education->delete();

        return $this->success(null, 'Formation / certification supprimée.');
    }
}
