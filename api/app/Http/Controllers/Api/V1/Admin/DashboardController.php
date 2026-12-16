<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\AdminProjectResource;
use App\Http\Resources\MessageResource;
use App\Models\ContactMessage;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;

class DashboardController extends ApiController
{
    public function index(): JsonResponse
    {
        return $this->success([
            'projects' => [
                'total' => Project::query()->count(),
                'published' => Project::query()->published()->count(),
                'drafts' => Project::query()->where('is_published', false)->count(),
            ],
            'experiences' => Experience::query()->count(),
            'educations' => Education::query()->count(),
            'skills' => [
                'total' => Skill::query()->count(),
                'active' => Skill::query()->active()->count(),
            ],
            'services' => [
                'total' => Service::query()->count(),
                'active' => Service::query()->active()->count(),
            ],
            'messages' => [
                'total' => ContactMessage::query()->count(),
                'unread' => ContactMessage::query()->where('is_read', false)->whereNull('archived_at')->count(),
                'archived' => ContactMessage::query()->whereNotNull('archived_at')->count(),
            ],
            'recent_messages' => MessageResource::collection(
                ContactMessage::query()->latest()->limit(5)->get()
            )->resolve(),
            'recent_projects' => AdminProjectResource::collection(
                Project::query()->with('technologies')->latest()->limit(5)->get()
            )->resolve(),
        ], 'Tableau de bord récupéré.');
    }
}
