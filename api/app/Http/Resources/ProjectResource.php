<?php

namespace App\Http\Resources;

use App\Models\Project;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Project */
class ProjectResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'category' => $this->category,
            'cover_image_url' => Media::url($this->cover_image),
            'project_date' => $this->project_date,
            'is_featured' => $this->is_featured,
            'demo_url' => $this->demo_url,
            'repository_url' => $this->repository_url,
            'technologies' => TechnologyResource::collection($this->whenLoaded('technologies')),
            'published_at' => $this->published_at?->toISOString(),
        ];
    }
}
