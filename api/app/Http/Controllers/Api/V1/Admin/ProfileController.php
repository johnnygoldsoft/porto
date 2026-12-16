<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Admin\UpdateProfileRequest;
use App\Http\Resources\ProfileResource;
use App\Models\Profile;
use App\Support\Media;
use Illuminate\Http\JsonResponse;

class ProfileController extends ApiController
{
    public function show(): JsonResponse
    {
        $profile = Profile::query()->first();

        return $this->success(
            $profile ? ProfileResource::make($profile)->resolve() : null,
            'Profil récupéré.'
        );
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $profile = Profile::query()->firstOrNew([]);

        $data = $request->safe()->except(['avatar', 'cv', 'remove_avatar', 'remove_cv']);

        // Avatar
        if ($request->hasFile('avatar')) {
            $newPath = $request->file('avatar')->store('avatars', 'public');
            if ($profile->avatar_path) {
                Media::delete($profile->avatar_path);
            }
            $data['avatar_path'] = $newPath;
        } elseif ($request->boolean('remove_avatar')) {
            if ($profile->avatar_path) {
                Media::delete($profile->avatar_path);
            }
            $data['avatar_path'] = null;
        }

        // CV
        if ($request->hasFile('cv')) {
            $newPath = $request->file('cv')->store('cv', 'public');
            if ($profile->cv_path) {
                Media::delete($profile->cv_path);
            }
            $data['cv_path'] = $newPath;
        } elseif ($request->boolean('remove_cv')) {
            if ($profile->cv_path) {
                Media::delete($profile->cv_path);
            }
            $data['cv_path'] = null;
        }

        $profile->fill($data);
        $profile->save();

        return $this->success(
            ProfileResource::make($profile->fresh())->resolve(),
            'Profil mis à jour.'
        );
    }
}
