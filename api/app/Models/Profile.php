<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    protected $fillable = [
        'user_id',
        'full_name',
        'professional_name',
        'brand_name',
        'headline',
        'short_bio',
        'biography',
        'location',
        'timezone',
        'email_public',
        'phone_public',
        'availability',
        'avatar_path',
        'cv_path',
        'github_url',
        'linkedin_url',
        'website_url',
        'seo_title',
        'seo_description',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
