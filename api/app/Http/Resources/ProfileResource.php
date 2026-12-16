<?php

namespace App\Http\Resources;

use App\Models\Profile;
use App\Support\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Profile */
class ProfileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'full_name' => $this->full_name,
            'professional_name' => $this->professional_name,
            'brand_name' => $this->brand_name,
            'headline' => $this->headline,
            'short_bio' => $this->short_bio,
            'biography' => $this->biography,
            'location' => $this->location,
            'timezone' => $this->timezone,
            'email_public' => $this->email_public,
            'phone_public' => $this->phone_public,
            'availability' => $this->availability,
            'avatar_url' => Media::url($this->avatar_path),
            'cv_url' => Media::url($this->cv_path),
            'github_url' => $this->github_url,
            'linkedin_url' => $this->linkedin_url,
            'website_url' => $this->website_url,
            'seo_title' => $this->seo_title,
            'seo_description' => $this->seo_description,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
