<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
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
            'site_name' => ['sometimes', 'required', 'string', 'max:100'],
            'accent_color' => ['sometimes', 'required', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'seo_global_title' => ['sometimes', 'required', 'string', 'max:255'],
            'seo_global_description' => ['sometimes', 'required', 'string', 'max:1000'],
            'sections_enabled' => ['sometimes', 'array'],
            'sections_enabled.about' => ['sometimes', 'boolean'],
            'sections_enabled.skills' => ['sometimes', 'boolean'],
            'sections_enabled.experiences' => ['sometimes', 'boolean'],
            'sections_enabled.educations' => ['sometimes', 'boolean'],
            'sections_enabled.projects' => ['sometimes', 'boolean'],
            'sections_enabled.services' => ['sometimes', 'boolean'],
            'sections_enabled.contact' => ['sometimes', 'boolean'],
            'collaboration_terms' => ['sometimes', 'array'],
            'collaboration_terms.delays' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'collaboration_terms.delivery' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'collaboration_terms.warranty' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'collaboration_terms.payment' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'footer_text' => ['sometimes', 'required', 'string', 'max:500'],
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimes:ico,png,svg,jpg,jpeg,webp', 'max:512'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_favicon' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'accent_color.regex' => 'La couleur d\'accent doit être au format hexadécimal (#RRGGBB).',
        ];
    }
}
