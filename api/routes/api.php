<?php

use App\Http\Controllers\Api\V1\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\EducationController as AdminEducationController;
use App\Http\Controllers\Api\V1\Admin\ExperienceController as AdminExperienceController;
use App\Http\Controllers\Api\V1\Admin\MessageController as AdminMessageController;
use App\Http\Controllers\Api\V1\Admin\ProfileController as AdminProfileController;
use App\Http\Controllers\Api\V1\Admin\ProjectController as AdminProjectController;
use App\Http\Controllers\Api\V1\Admin\ServiceController as AdminServiceController;
use App\Http\Controllers\Api\V1\Admin\SettingController as AdminSettingController;
use App\Http\Controllers\Api\V1\Admin\SkillController as AdminSkillController;
use App\Http\Controllers\Api\V1\Admin\TechnologyController as AdminTechnologyController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Public\ContactController;
use App\Http\Controllers\Api\V1\Public\EducationController;
use App\Http\Controllers\Api\V1\Public\ExperienceController;
use App\Http\Controllers\Api\V1\Public\PortfolioController;
use App\Http\Controllers\Api\V1\Public\ProfileController;
use App\Http\Controllers\Api\V1\Public\ProjectController;
use App\Http\Controllers\Api\V1\Public\ServiceController;
use App\Http\Controllers\Api\V1\Public\SkillController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API v1 — Public routes + SPA authentication
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    // Public portfolio endpoints
    Route::get('/portfolio', [PortfolioController::class, 'index'])->name('portfolio');
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile');

    Route::get('/projects', [ProjectController::class, 'index'])->name('projects.index');
    Route::get('/projects/{slug}', [ProjectController::class, 'show'])->name('projects.show');

    Route::get('/skills', [SkillController::class, 'index'])->name('skills.index');
    Route::get('/experiences', [ExperienceController::class, 'index'])->name('experiences.index');
    Route::get('/educations', [EducationController::class, 'index'])->name('educations.index');
    Route::get('/services', [ServiceController::class, 'index'])->name('services.index');

    Route::post('/contact', [ContactController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('contact.store');

    // SPA authentication (Sanctum stateful cookies + CSRF)
    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:login')
        ->name('login');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/user', [AuthController::class, 'user'])->name('user');
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    });

    /*
    |----------------------------------------------------------------------
    | Administration — every route requires an authenticated admin account
    |----------------------------------------------------------------------
    */
    Route::prefix('admin')->name('admin.')->middleware(['auth:sanctum', 'can:access-admin'])->group(function (): void {
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::get('/profile', [AdminProfileController::class, 'show'])->name('profile.show');
        Route::put('/profile', [AdminProfileController::class, 'update'])->name('profile.update');

        // Projects + media
        Route::get('/projects', [AdminProjectController::class, 'index'])->name('projects.index');
        Route::post('/projects', [AdminProjectController::class, 'store'])->name('projects.store');
        Route::get('/projects/{project}', [AdminProjectController::class, 'show'])->name('projects.show');
        Route::put('/projects/{project}', [AdminProjectController::class, 'update'])->name('projects.update');
        Route::delete('/projects/{project}', [AdminProjectController::class, 'destroy'])->name('projects.destroy');
        Route::patch('/projects/{project}/publish', [AdminProjectController::class, 'publish'])->name('projects.publish');
        Route::patch('/projects/{project}/feature', [AdminProjectController::class, 'feature'])->name('projects.feature');
        Route::post('/projects/{project}/images', [AdminProjectController::class, 'storeImage'])->name('projects.images.store');
        Route::delete('/projects/{project}/images/{image}', [AdminProjectController::class, 'destroyImage'])
            ->whereNumber('image')
            ->name('projects.images.destroy');

        Route::apiResource('skills', AdminSkillController::class);
        Route::apiResource('experiences', AdminExperienceController::class);
        Route::apiResource('educations', AdminEducationController::class);
        Route::apiResource('services', AdminServiceController::class);

        Route::get('/technologies', [AdminTechnologyController::class, 'index'])->name('technologies.index');

        // Contact messages
        Route::get('/messages', [AdminMessageController::class, 'index'])->name('messages.index');
        Route::get('/messages/{message}', [AdminMessageController::class, 'show'])->name('messages.show');
        Route::patch('/messages/{message}/read', [AdminMessageController::class, 'markRead'])->name('messages.read');
        Route::patch('/messages/{message}/archive', [AdminMessageController::class, 'archive'])->name('messages.archive');
        Route::delete('/messages/{message}', [AdminMessageController::class, 'destroy'])->name('messages.destroy');

        // Site settings
        Route::get('/settings', [AdminSettingController::class, 'show'])->name('settings.show');
        Route::put('/settings', [AdminSettingController::class, 'update'])->name('settings.update');
    });
});
