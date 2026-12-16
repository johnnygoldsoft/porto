<?php

namespace App\Http\Resources;

use App\Models\Project;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Project */
class AdminProjectResource extends JsonResource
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
            'description' => $this->description,
            'category' => $this->category,
            'cover_image_url' => Media::url($this->cover_image),
            'gallery' => ProjectImageResource::collection($this->whenLoaded('images')),
            'project_date' => $this->project_date,
            'is_featured' => $this->is_featured,
            'is_published' => $this->is_published,
            'sort_order' => $this->sort_order,
            'demo_url' => $this->demo_url,
            'repository_url' => $this->repository_url,
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'technologies' => TechnologyResource::collection($this->whenLoaded('technologies')),
            'published_at' => $this->published_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
