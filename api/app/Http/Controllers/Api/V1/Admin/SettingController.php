<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\UpdateSettingsRequest;
use App\Models\SiteSetting;
use App\Support\Media;
use Illuminate\Http\JsonResponse;

class SettingController extends ApiController
{
    private const SECTION_KEYS = ['about', 'skills', 'experiences', 'educations', 'projects', 'services', 'contact'];

    private const TERM_KEYS = ['delays', 'delivery', 'warranty', 'payment'];

    public function show(): JsonResponse
    {
        return $this->success(
            SiteSetting::publicSettings(),
            'Paramètres récupérés.'
        );
    }

    public function update(UpdateSettingsRequest $request): JsonResponse
    {
        $validated = $request->validated();

        foreach (['site_name', 'accent_color', 'seo_global_title', 'seo_global_description', 'footer_text'] as $key) {
            if (array_key_exists($key, $validated)) {
                SiteSetting::setValue($key, $validated[$key]);
            }
        }

        if ($request->has('sections_enabled')) {
            $current = SiteSetting::getValue('sections_enabled', []);
            $current = is_array($current) ? $current : [];
            $incoming = (array) $request->input('sections_enabled', []);

            foreach (self::SECTION_KEYS as $key) {
                if (array_key_exists($key, $incoming)) {
                    $current[$key] = filter_var($incoming[$key], FILTER_VALIDATE_BOOLEAN);
                }
            }

            SiteSetting::setValue('sections_enabled', $current);
        }

        if ($request->has('collaboration_terms')) {
            $current = SiteSetting::getValue('collaboration_terms', []);
            $current = is_array($current) ? $current : [];
            $incoming = (array) $request->input('collaboration_terms', []);

            foreach (self::TERM_KEYS as $key) {
                if (array_key_exists($key, $incoming)) {
                    $current[$key] = $incoming[$key];
                }
            }

            SiteSetting::setValue('collaboration_terms', $current);
        }

        // Logo
        if ($request->hasFile('logo')) {
            $newPath = $request->file('logo')->store('settings', 'public');
            $oldPath = SiteSetting::getValue('logo_path');
            if (is_string($oldPath)) {
                Media::delete($oldPath);
            }
            SiteSetting::setValue('logo_path', $newPath);
        } elseif ($request->boolean('remove_logo')) {
            $oldPath = SiteSetting::getValue('logo_path');
            if (is_string($oldPath)) {
                Media::delete($oldPath);
            }
            SiteSetting::setValue('logo_path', null);
        }

        // Favicon
        if ($request->hasFile('favicon')) {
            $newPath = $request->file('favicon')->store('settings', 'public');
            $oldPath = SiteSetting::getValue('favicon_path');
            if (is_string($oldPath)) {
                Media::delete($oldPath);
            }
            SiteSetting::setValue('favicon_path', $newPath);
        } elseif ($request->boolean('remove_favicon')) {
            $oldPath = SiteSetting::getValue('favicon_path');
            if (is_string($oldPath)) {
                Media::delete($oldPath);
            }
            SiteSetting::setValue('favicon_path', null);
        }

        return $this->success(
            SiteSetting::publicSettings(),
            'Paramètres enregistrés.'
        );
    }
}
