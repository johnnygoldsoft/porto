<?php

namespace App\Models;

use App\Support\Media;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'json',
        ];
    }

    public static function getValue(string $key, mixed $default = null): mixed
    {
        $setting = static::query()->where('key', $key)->first();

        return $setting?->value ?? $default;
    }

    public static function setValue(string $key, mixed $value): static
    {
        return static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }

    /**
     * @return array<string, mixed>
     */
    public static function allAsArray(): array
    {
        return static::query()
            ->orderBy('id')
            ->get()
            ->mapWithKeys(fn (SiteSetting $setting) => [$setting->key => $setting->value])
            ->all();
    }

    /**
     * Settings safe to expose publicly, with resolved media URLs.
     *
     * @return array<string, mixed>
     */
    public static function publicSettings(): array
    {
        $settings = static::allAsArray();

        $settings['logo_url'] = Media::url(is_string($settings['logo_path'] ?? null) ? $settings['logo_path'] : null);
        $settings['favicon_url'] = Media::url(is_string($settings['favicon_path'] ?? null) ? $settings['favicon_path'] : null);

        return $settings;
    }
}
