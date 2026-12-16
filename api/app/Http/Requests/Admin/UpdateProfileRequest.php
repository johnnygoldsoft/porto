<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'professional_name' => ['required', 'string', 'max:255'],
            'brand_name' => ['required', 'string', 'max:255'],
            'headline' => ['required', 'string', 'max:255'],
            'short_bio' => ['required', 'string', 'max:1000'],
            'biography' => ['required', 'string', 'max:10000'],
            'location' => ['required', 'string', 'max:255'],
            'timezone' => ['required', 'string', 'max:100'],
            'email_public' => ['required', 'email', 'max:255'],
            'phone_public' => ['required', 'string', 'max:50'],
            'availability' => ['required', 'string', 'max:255'],
            'github_url' => ['nullable', 'url', 'max:255'],
            'linkedin_url' => ['nullable', 'url', 'max:255'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:1000'],
            'avatar' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'cv' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'],
            'remove_avatar' => ['nullable', 'boolean'],
            'remove_cv' => ['nullable', 'boolean'],
        ];
    }
}
