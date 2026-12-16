<?php

namespace Tests\Feature;

use App\Models\Education;
use App\Models\Profile;
use App\Models\Project;
use App\Models\ProjectImage;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminContentApiTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        $admin = User::factory()->create([
            'name' => 'Admin Test',
            'email' => 'admin@example.com',
            'role' => 'admin',
        ]);

        Sanctum::actingAs($admin);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function profilePayload(array $overrides = []): array
    {
        $profile = Profile::query()->firstOrFail();

        return array_merge([
            'full_name' => $profile->full_name,
            'professional_name' => $profile->professional_name,
            'brand_name' => $profile->brand_name,
            'headline' => $profile->headline,
            'short_bio' => $profile->short_bio,
            'biography' => $profile->biography,
            'location' => $profile->location,
            'timezone' => $profile->timezone,
            'email_public' => $profile->email_public,
            'phone_public' => $profile->phone_public,
            'availability' => $profile->availability,
            'github_url' => $profile->github_url,
            'linkedin_url' => $profile->linkedin_url,
            'website_url' => $profile->website_url,
            'seo_title' => $profile->seo_title,
            'seo_description' => $profile->seo_description,
        ], $overrides);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function projectPayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Site vitrine',
            'slug' => '',
            'excerpt' => 'Un site vitrine moderne et rapide.',
            'description' => "Description détaillée du projet.\n\nAvec plusieurs paragraphes.",
            'category' => 'Web',
            'demo_url' => 'https://example.com/demo',
            'repository_url' => 'https://github.com/johnnygoldsoft/site-vitrine',
            'project_date' => '2025',
            'is_featured' => false,
            'is_published' => true,
            'sort_order' => 1,
            'meta_title' => 'Site vitrine — JohnnyGoldSoft',
            'meta_description' => 'Description SEO du projet.',
            'technologies' => ['Laravel', 'React'],
        ], $overrides);
    }

    // ------------------------------------------------------------------
    // Profile
    // ------------------------------------------------------------------

    public function test_admin_can_update_profile(): void
    {
        $this->putJson('/api/v1/admin/profile', $this->profilePayload([
            'full_name' => 'Jean-Claude SASSOU Modifié',
            'headline' => 'Nouveau titre professionnel',
            'seo_title' => 'Nouveau titre SEO',
            'seo_description' => 'Nouvelle description SEO.',
        ]))
            ->assertOk()
            ->assertJsonPath('data.full_name', 'Jean-Claude SASSOU Modifié')
            ->assertJsonPath('data.headline', 'Nouveau titre professionnel')
            ->assertJsonPath('data.seo_title', 'Nouveau titre SEO');

        $this->assertDatabaseHas('profiles', [
            'id' => 1,
            'full_name' => 'Jean-Claude SASSOU Modifié',
            'seo_description' => 'Nouvelle description SEO.',
        ]);
    }

    public function test_profile_update_validates_fields(): void
    {
        $this->putJson('/api/v1/admin/profile', $this->profilePayload([
            'full_name' => '',
            'email_public' => 'pas-un-email',
            'github_url' => 'pas-une-url',
        ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['full_name', 'email_public', 'github_url']);
    }

    public function test_profile_avatar_and_cv_upload_replace_and_remove(): void
    {
        $payload = $this->profilePayload(['full_name' => 'Profil avec médias']);

        // Upload initial avatar + CV (multipart via method spoofing).
        $this->post('/api/v1/admin/profile', array_merge($payload, [
            '_method' => 'PUT',
            'avatar' => UploadedFile::fake()->image('avatar.jpg', 400, 400),
            'cv' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
        ]))
            ->assertOk()
            ->assertJsonPath('data.full_name', 'Profil avec médias');

        $profile = Profile::query()->firstOrFail();
        $oldAvatar = $profile->avatar_path;
        $oldCv = $profile->cv_path;

        $this->assertNotNull($oldAvatar);
        $this->assertNotNull($oldCv);
        Storage::disk('public')->assertExists($oldAvatar);
        Storage::disk('public')->assertExists($oldCv);

        // Replace avatar without touching CV: old avatar is deleted, CV kept.
        $this->post('/api/v1/admin/profile', array_merge($payload, [
            '_method' => 'PUT',
            'avatar' => UploadedFile::fake()->image('avatar2.png', 300, 300),
        ]))->assertOk();

        $profile->refresh();
        $newAvatar = $profile->avatar_path;

        $this->assertNotSame($oldAvatar, $newAvatar);
        Storage::disk('public')->assertMissing($oldAvatar);
        Storage::disk('public')->assertExists($newAvatar);
        $this->assertSame($oldCv, $profile->cv_path);
        Storage::disk('public')->assertExists($oldCv);

        // Remove both files.
        $this->post('/api/v1/admin/profile', array_merge($payload, [
            '_method' => 'PUT',
            'remove_avatar' => '1',
            'remove_cv' => '1',
        ]))->assertOk();

        $profile->refresh();
        $this->assertNull($profile->avatar_path);
        $this->assertNull($profile->cv_path);
        Storage::disk('public')->assertMissing($newAvatar);
        Storage::disk('public')->assertMissing($oldCv);
    }

    public function test_profile_rejects_invalid_avatar_and_cv_types(): void
    {
        $this->post('/api/v1/admin/profile', array_merge($this->profilePayload(), [
            '_method' => 'PUT',
            'avatar' => UploadedFile::fake()->create('avatar.txt', 10, 'text/plain'),
            'cv' => UploadedFile::fake()->image('cv.jpg', 100, 100),
        ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['avatar', 'cv']);
    }

    // ------------------------------------------------------------------
    // Projects
    // ------------------------------------------------------------------

    public function test_project_full_crud_publication_and_public_visibility(): void
    {
        // Create
        $response = $this->postJson('/api/v1/admin/projects', $this->projectPayload());

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Site vitrine')
            ->assertJsonPath('data.slug', 'site-vitrine')
            ->assertJsonPath('data.is_published', true)
            ->assertJsonPath('data.is_featured', false)
            ->assertJsonCount(2, 'data.technologies');

        $this->assertNotNull($response->json('data.published_at'));

        $projectId = $response->json('data.id');

        $this->assertDatabaseHas('projects', ['id' => $projectId, 'slug' => 'site-vitrine', 'is_published' => true]);
        $this->assertDatabaseCount('technologies', 2);

        // Public list shows the published project
        $this->getJson('/api/v1/projects')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'site-vitrine');

        // Update (unpublish) -> disappears from public API
        $this->putJson("/api/v1/admin/projects/{$projectId}", $this->projectPayload([
            'title' => 'Site vitrine rénové',
            'is_published' => false,
            'technologies' => ['Laravel'],
        ]))
            ->assertOk()
            ->assertJsonPath('data.title', 'Site vitrine rénové')
            ->assertJsonPath('data.slug', 'site-vitrine')
            ->assertJsonPath('data.is_published', false)
            ->assertJsonCount(1, 'data.technologies');

        $this->assertNull(Project::query()->findOrFail($projectId)->published_at);

        $this->getJson('/api/v1/projects')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/projects/site-vitrine')->assertNotFound();

        // Publish toggles
        $this->patchJson("/api/v1/admin/projects/{$projectId}/publish")
            ->assertOk()
            ->assertJsonPath('data.is_published', true);
        $this->assertNotNull(Project::query()->findOrFail($projectId)->published_at);

        $this->patchJson("/api/v1/admin/projects/{$projectId}/publish")
            ->assertOk()
            ->assertJsonPath('data.is_published', false);

        $this->patchJson("/api/v1/admin/projects/{$projectId}/publish", ['is_published' => true])
            ->assertOk()
            ->assertJsonPath('data.is_published', true);

        // Feature toggles
        $this->patchJson("/api/v1/admin/projects/{$projectId}/feature")
            ->assertOk()
            ->assertJsonPath('data.is_featured', true);

        $this->patchJson("/api/v1/admin/projects/{$projectId}/feature", ['is_featured' => false])
            ->assertOk()
            ->assertJsonPath('data.is_featured', false);

        $this->getJson('/api/v1/admin/projects/'.$projectId)
            ->assertOk()
            ->assertJsonPath('data.slug', 'site-vitrine');

        // Soft delete -> hidden everywhere
        $this->deleteJson("/api/v1/admin/projects/{$projectId}")->assertOk();

        $this->assertSoftDeleted('projects', ['id' => $projectId]);
        $this->getJson("/api/v1/admin/projects/{$projectId}")->assertNotFound();
        $this->getJson('/api/v1/projects/site-vitrine')->assertNotFound();
    }

    public function test_project_slug_generation_and_validation(): void
    {
        $first = $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Restaurant Le Bon Plat',
            'technologies' => [],
        ]))->assertCreated();

        $this->assertSame('restaurant-le-bon-plat', $first->json('data.slug'));

        $second = $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Restaurant Le Bon Plat',
            'technologies' => [],
        ]))->assertCreated();

        $this->assertSame('restaurant-le-bon-plat-2', $second->json('data.slug'));

        // Duplicate explicit slug
        $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'slug' => 'restaurant-le-bon-plat',
            'technologies' => [],
        ]))->assertStatus(422)->assertJsonValidationErrors(['slug']);

        // Invalid payload
        $this->postJson('/api/v1/admin/projects', [
            'title' => '',
            'excerpt' => '',
            'description' => '',
            'demo_url' => 'pas-une-url',
            'repository_url' => 'pas-une-url',
        ])->assertStatus(422)->assertJsonValidationErrors([
            'title', 'excerpt', 'description', 'demo_url', 'repository_url',
        ]);

        // Duplicate slug on update of another project
        $this->putJson('/api/v1/admin/projects/'.$second->json('data.id'), $this->projectPayload([
            'slug' => 'restaurant-le-bon-plat',
            'technologies' => [],
        ]))->assertStatus(422)->assertJsonValidationErrors(['slug']);

        // Custom slug on update
        $this->putJson('/api/v1/admin/projects/'.$second->json('data.id'), $this->projectPayload([
            'slug' => 'bon-plat-v2',
            'technologies' => [],
        ]))->assertOk()->assertJsonPath('data.slug', 'bon-plat-v2');

        // Empty slug on update keeps the current slug
        $this->putJson('/api/v1/admin/projects/'.$second->json('data.id'), $this->projectPayload([
            'slug' => '',
            'title' => 'Autre titre',
            'technologies' => [],
        ]))->assertOk()->assertJsonPath('data.slug', 'bon-plat-v2');
    }

    public function test_project_cover_gallery_upload_and_cleanup(): void
    {
        // Create with a cover image
        $created = $this->post('/api/v1/admin/projects', array_merge($this->projectPayload(), [
            'cover' => UploadedFile::fake()->image('cover.jpg', 800, 600),
        ]))->assertCreated();

        $projectId = $created->json('data.id');
        $this->assertNotNull($created->json('data.cover_image_url'));

        $project = Project::query()->findOrFail($projectId);
        $oldCover = $project->cover_image;
        $this->assertNotNull($oldCover);
        Storage::disk('public')->assertExists($oldCover);

        // Replace the cover
        $this->post("/api/v1/admin/projects/{$projectId}", array_merge($this->projectPayload(), [
            '_method' => 'PUT',
            'cover' => UploadedFile::fake()->image('new-cover.png', 640, 480),
        ]))->assertOk();

        $project->refresh();
        $newCover = $project->cover_image;
        $this->assertNotSame($oldCover, $newCover);
        Storage::disk('public')->assertMissing($oldCover);
        Storage::disk('public')->assertExists($newCover);

        // Remove the cover
        $this->post("/api/v1/admin/projects/{$projectId}", array_merge($this->projectPayload(), [
            '_method' => 'PUT',
            'remove_cover' => '1',
        ]))->assertOk();

        $project->refresh();
        $this->assertNull($project->cover_image);
        Storage::disk('public')->assertMissing($newCover);

        // Add gallery image
        $imageResponse = $this->post("/api/v1/admin/projects/{$projectId}/images", [
            'image' => UploadedFile::fake()->image('capture.png', 1280, 720),
            'alt_text' => 'Capture de la page d\'accueil',
            'sort_order' => 1,
        ])->assertCreated();

        $imageId = $imageResponse->json('data.id');
        $imagePath = ProjectImage::query()->findOrFail($imageId)->image_path;
        Storage::disk('public')->assertExists($imagePath);

        $this->getJson("/api/v1/admin/projects/{$projectId}")
            ->assertOk()
            ->assertJsonCount(1, 'data.gallery')
            ->assertJsonPath('data.gallery.0.alt_text', 'Capture de la page d\'accueil');

        // Invalid gallery upload
        $this->post("/api/v1/admin/projects/{$projectId}/images", [
            'image' => UploadedFile::fake()->create('document.pdf', 10, 'application/pdf'),
        ])->assertStatus(422)->assertJsonValidationErrors(['image']);

        // Add a second image, then delete project: all files must be removed
        $secondImage = $this->post("/api/v1/admin/projects/{$projectId}/images", [
            'image' => UploadedFile::fake()->image('capture2.jpg', 800, 600),
        ])->assertCreated();
        $secondPath = ProjectImage::query()->findOrFail($secondImage->json('data.id'))->image_path;

        // Attach a cover again so we check its deletion too
        $this->post("/api/v1/admin/projects/{$projectId}", array_merge($this->projectPayload(), [
            '_method' => 'PUT',
            'cover' => UploadedFile::fake()->image('cover-final.jpg', 800, 600),
        ]))->assertOk();
        $finalCover = Project::query()->findOrFail($projectId)->cover_image;

        // Delete gallery image from another project must 404
        $other = $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Autre projet',
            'slug' => 'autre-projet',
            'technologies' => [],
        ]))->assertCreated();

        $this->deleteJson("/api/v1/admin/projects/{$other->json('data.id')}/images/{$imageId}")
            ->assertNotFound();

        // Delete project
        $this->deleteJson("/api/v1/admin/projects/{$projectId}")->assertOk();

        Storage::disk('public')->assertMissing($imagePath);
        Storage::disk('public')->assertMissing($secondPath);
        Storage::disk('public')->assertMissing($finalCover);
        $this->assertDatabaseCount('project_images', 0);
    }

    public function test_admin_projects_index_supports_filters_and_pagination(): void
    {
        $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Alpha Web Publié', 'slug' => 'alpha-web', 'category' => 'Web', 'is_published' => true, 'is_featured' => true, 'technologies' => [],
        ]))->assertCreated();

        $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Beta Mobile Brouillon', 'slug' => 'beta-mobile', 'category' => 'Mobile', 'is_published' => false, 'is_featured' => false, 'technologies' => [],
        ]))->assertCreated();

        $this->postJson('/api/v1/admin/projects', $this->projectPayload([
            'title' => 'Gamma Web Brouillon', 'slug' => 'gamma-web', 'category' => 'Web', 'is_published' => false, 'is_featured' => false, 'technologies' => [],
        ]))->assertCreated();

        $this->getJson('/api/v1/admin/projects')
            ->assertOk()
            ->assertJsonPath('meta.total', 3)
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/admin/projects?status=published')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.slug', 'alpha-web');

        $this->getJson('/api/v1/admin/projects?status=draft')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/projects?category=Web')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/projects?featured=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.slug', 'alpha-web');

        $this->getJson('/api/v1/admin/projects?search=Mobile')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.slug', 'beta-mobile');

        $this->getJson('/api/v1/admin/projects?per_page=2')
            ->assertOk()
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/v1/admin/projects?status=invalide')->assertStatus(422);
    }

    // ------------------------------------------------------------------
    // Skills
    // ------------------------------------------------------------------

    public function test_skill_crud_and_public_visibility(): void
    {
        $this->getJson('/api/v1/admin/skills')
            ->assertOk()
            ->assertJsonCount(26, 'data');

        $this->postJson('/api/v1/admin/skills', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'category']);

        $created = $this->postJson('/api/v1/admin/skills', [
            'name' => 'Docker',
            'category' => 'Outils',
            'icon' => 'Container',
            'proficiency' => 'Intermédiaire',
            'is_active' => true,
            'sort_order' => 65,
        ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Docker')
            ->assertJsonPath('data.is_active', true)
            ->assertJsonPath('data.proficiency', 'Intermédiaire');

        $skillId = $created->json('data.id');

        $this->getJson('/api/v1/skills')->assertOk()->assertJsonCount(27, 'data');

        $this->putJson("/api/v1/admin/skills/{$skillId}", [
            'name' => 'Docker & Compose',
            'category' => 'Réseaux & Systèmes',
            'icon' => 'Container',
            'proficiency' => 'Avancé',
            'is_active' => false,
            'sort_order' => 5,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Docker & Compose')
            ->assertJsonPath('data.category', 'Réseaux & Systèmes')
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.sort_order', 5);

        $publicSkills = collect($this->getJson('/api/v1/skills')->assertOk()->assertJsonCount(26, 'data')->json('data'))->pluck('name');
        $this->assertNotContains('Docker & Compose', $publicSkills);

        $this->getJson("/api/v1/admin/skills/{$skillId}")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson("/api/v1/admin/skills/{$skillId}")->assertOk();
        $this->assertDatabaseMissing('skills', ['id' => $skillId]);
    }

    // ------------------------------------------------------------------
    // Experiences
    // ------------------------------------------------------------------

    public function test_experience_crud_and_validations(): void
    {
        $this->getJson('/api/v1/admin/experiences')
            ->assertOk()
            ->assertJsonCount(5, 'data');

        $this->postJson('/api/v1/admin/experiences', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['position', 'organization', 'start_date']);

        $created = $this->postJson('/api/v1/admin/experiences', [
            'position' => 'Développeur Full-Stack',
            'organization' => 'Entreprise Test',
            'location' => 'Lomé',
            'contract_type' => 'CDI',
            'description' => 'Développement d\'applications web.',
            'start_date' => '2024-01-15',
            'end_date' => '2026-01-01',
            'is_current' => true,
            'sort_order' => 0,
        ])
            ->assertCreated()
            ->assertJsonPath('data.position', 'Développeur Full-Stack')
            ->assertJsonPath('data.is_current', true)
            ->assertJsonPath('data.end_date', null)
            ->assertJsonPath('data.start_date', '2024-01-15');

        $experienceId = $created->json('data.id');
        $this->assertDatabaseHas('experiences', ['id' => $experienceId, 'end_date' => null, 'is_current' => true]);
        $this->assertDatabaseCount('experiences', 6);

        // End date before start date is rejected
        $this->putJson("/api/v1/admin/experiences/{$experienceId}", [
            'position' => 'Développeur Full-Stack',
            'organization' => 'Entreprise Test',
            'start_date' => '2024-01-15',
            'end_date' => '2023-01-01',
            'is_current' => false,
        ])->assertStatus(422)->assertJsonValidationErrors(['end_date']);

        // Update to a past position
        $this->putJson("/api/v1/admin/experiences/{$experienceId}", [
            'position' => 'Développeur Front-End',
            'organization' => 'Entreprise Test',
            'location' => 'Lomé',
            'contract_type' => 'CDD',
            'description' => 'Description mise à jour.',
            'start_date' => '2024-01-15',
            'end_date' => '2025-12-31',
            'is_current' => false,
            'sort_order' => 2,
        ])
            ->assertOk()
            ->assertJsonPath('data.position', 'Développeur Front-End')
            ->assertJsonPath('data.is_current', false)
            ->assertJsonPath('data.end_date', '2025-12-31')
            ->assertJsonPath('data.sort_order', 2);

        $this->getJson("/api/v1/admin/experiences/{$experienceId}")
            ->assertOk()
            ->assertJsonPath('data.organization', 'Entreprise Test');

        $this->deleteJson("/api/v1/admin/experiences/{$experienceId}")->assertOk();
        $this->assertDatabaseMissing('experiences', ['id' => $experienceId]);
        $this->assertDatabaseCount('experiences', 5);
    }

    // ------------------------------------------------------------------
    // Educations
    // ------------------------------------------------------------------

    public function test_education_crud_with_document_management(): void
    {
        $this->getJson('/api/v1/admin/educations')
            ->assertOk()
            ->assertJsonCount(5, 'data');

        $this->getJson('/api/v1/admin/educations?type=certification')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->postJson('/api/v1/admin/educations', ['type' => 'autre', 'title' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['type', 'title']);

        // Store with a document
        $created = $this->post('/api/v1/admin/educations', [
            'type' => 'certification',
            'title' => 'Certification Test',
            'institution' => 'Organisme Test',
            'description' => 'Description de la certification.',
            'start_date' => '2024',
            'end_date' => '2025',
            'sort_order' => 6,
            'document' => UploadedFile::fake()->create('certificat.pdf', 120, 'application/pdf'),
        ])->assertCreated();

        $educationId = $created->json('data.id');
        $this->assertNotNull($created->json('data.document_url'));

        $education = Education::query()->findOrFail($educationId);
        $oldDocument = $education->document_path;
        Storage::disk('public')->assertExists($oldDocument);

        // Replace document
        $this->post("/api/v1/admin/educations/{$educationId}", [
            '_method' => 'PUT',
            'type' => 'education',
            'title' => 'Diplôme Test',
            'institution' => 'Université Test',
            'description' => 'Description mise à jour.',
            'start_date' => '2022',
            'end_date' => '2025',
            'sort_order' => 3,
            'document' => UploadedFile::fake()->image('diplome.jpg', 600, 800),
        ])
            ->assertOk()
            ->assertJsonPath('data.type', 'education')
            ->assertJsonPath('data.title', 'Diplôme Test')
            ->assertJsonPath('data.sort_order', 3);

        $education->refresh();
        $newDocument = $education->document_path;
        $this->assertNotSame($oldDocument, $newDocument);
        Storage::disk('public')->assertMissing($oldDocument);
        Storage::disk('public')->assertExists($newDocument);

        // Remove document
        $this->post("/api/v1/admin/educations/{$educationId}", [
            '_method' => 'PUT',
            'type' => 'education',
            'title' => 'Diplôme Test',
            'institution' => 'Université Test',
            'start_date' => '2022',
            'end_date' => '2025',
            'remove_document' => '1',
        ])->assertOk();

        $education->refresh();
        $this->assertNull($education->document_path);
        Storage::disk('public')->assertMissing($newDocument);

        $this->getJson("/api/v1/admin/educations/{$educationId}")
            ->assertOk()
            ->assertJsonPath('data.title', 'Diplôme Test');

        $this->deleteJson("/api/v1/admin/educations/{$educationId}")->assertOk();
        $this->assertDatabaseMissing('educations', ['id' => $educationId]);
    }

    // ------------------------------------------------------------------
    // Services
    // ------------------------------------------------------------------

    public function test_service_crud_slug_generation_and_public_visibility(): void
    {
        $this->getJson('/api/v1/admin/services')
            ->assertOk()
            ->assertJsonCount(5, 'data');

        $this->postJson('/api/v1/admin/services', ['title' => '', 'description' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title', 'description']);

        $first = $this->postJson('/api/v1/admin/services', [
            'title' => 'Audit technique',
            'description' => 'Audit complet d\'une application ou d\'un réseau.',
            'icon' => 'ShieldCheck',
            'is_active' => true,
            'sort_order' => 6,
        ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'audit-technique')
            ->assertJsonPath('data.is_active', true);

        $firstId = $first->json('data.id');

        // Same title without slug -> unique suffix
        $second = $this->postJson('/api/v1/admin/services', [
            'title' => 'Audit technique',
            'description' => 'Second service avec le même titre.',
            'technologies' => [],
            'is_active' => true,
        ])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'audit-technique-2');

        // Duplicate explicit slug
        $this->postJson('/api/v1/admin/services', [
            'title' => 'Audit bis',
            'slug' => 'audit-technique',
            'description' => 'Slug déjà utilisé.',
        ])->assertStatus(422)->assertJsonValidationErrors(['slug']);

        // Public sees the active services (5 seeded + 2 new)
        $this->getJson('/api/v1/services')->assertOk()->assertJsonCount(7, 'data');

        // Update and deactivate -> hidden publicly
        $this->putJson("/api/v1/admin/services/{$firstId}", [
            'title' => 'Audit de sécurité',
            'slug' => 'audit-securite',
            'description' => 'Description mise à jour.',
            'icon' => 'ShieldCheck',
            'is_active' => false,
            'sort_order' => 2,
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Audit de sécurité')
            ->assertJsonPath('data.slug', 'audit-securite')
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.sort_order', 2);

        $publicNames = collect($this->getJson('/api/v1/services')->assertOk()->json('data'))->pluck('title');
        $this->assertNotContains('Audit de sécurité', $publicNames);
        $this->assertContains('Audit technique', $publicNames); // second service still active

        $this->getJson("/api/v1/admin/services/{$firstId}")
            ->assertOk()
            ->assertJsonPath('data.slug', 'audit-securite');

        $this->deleteJson("/api/v1/admin/services/{$firstId}")->assertOk();
        $this->assertDatabaseMissing('services', ['id' => $firstId]);

        $this->deleteJson('/api/v1/admin/services/'.$second->json('data.id'))->assertOk();
        $this->assertDatabaseCount('services', 5);
    }
}
