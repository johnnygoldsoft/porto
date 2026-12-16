<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\EducationResource;
use App\Http\Resources\ExperienceResource;
use App\Http\Resources\ProfileResource;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\SkillResource;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;

class PortfolioController extends ApiController
{
    /**
     * Return every public section in a single response, to build the home page
     * without multiplying network requests.
     */
    public function index(): JsonResponse
    {
        $profile = Profile::query()->first();

        return $this->success([
            'profile' => $profile ? ProfileResource::make($profile)->resolve() : null,
            'skills' => SkillResource::collection(
                Skill::query()->active()->ordered()->get()
            )->resolve(),
            'experiences' => ExperienceResource::collection(
                Experience::query()->ordered()->get()
            )->resolve(),
            'educations' => EducationResource::collection(
                Education::query()->ordered()->get()
            )->resolve(),
            'services' => ServiceResource::collection(
                Service::query()->active()->ordered()->get()
            )->resolve(),
            'projects' => ProjectResource::collection(
                Project::query()->published()->with('technologies')->ordered()->get()
            )->resolve(),
            'settings' => SiteSetting::publicSettings(),
        ], 'Portfolio récupéré.');
    }
}
