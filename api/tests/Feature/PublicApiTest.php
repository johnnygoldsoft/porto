<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\Technology;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicApiTest extends TestCase
{
    use RefreshDatabase;

    protected $seed = true;

    public function test_portfolio_endpoint_returns_all_public_sections(): void
    {
        $response = $this->getJson('/api/v1/portfolio');

        $response->assertOk()
            ->assertJsonPath('data.profile.full_name', 'Jean-Claude SASSOU')
            ->assertJsonPath('data.profile.professional_name', 'Johnny Gold')
            ->assertJsonPath('data.profile.brand_name', 'JohnnyGoldSoft')
            ->assertJsonPath('data.settings.site_name', 'JohnnyGoldSoft')
            ->assertJsonCount(26, 'data.skills')
            ->assertJsonCount(5, 'data.experiences')
            ->assertJsonCount(5, 'data.educations')
            ->assertJsonCount(5, 'data.services')
            ->assertJsonCount(0, 'data.projects')
            ->assertJsonStructure([
                'data' => [
                    'profile' => ['full_name', 'headline', 'short_bio', 'location', 'email_public', 'phone_public'],
                    'skills',
                    'experiences',
                    'educations',
                    'services',
                    'projects',
                    'settings' => ['site_name', 'accent_color', 'sections_enabled', 'collaboration_terms'],
                ],
                'message',
            ]);
    }

    public function test_profile_endpoint_returns_public_profile(): void
    {
        $this->getJson('/api/v1/profile')
            ->assertOk()
            ->assertJsonPath('data.full_name', 'Jean-Claude SASSOU')
            ->assertJsonPath('data.email_public', 'johnnygoldsoft@gmail.com')
            ->assertJsonMissingPath('data.user_id');
    }

    public function test_skills_endpoint_returns_only_active_skills_ordered(): void
    {
        Skill::query()->create([
            'name' => 'Compétence inactive',
            'category' => 'Outils',
            'is_active' => false,
            'sort_order' => 1,
        ]);

        $response = $this->getJson('/api/v1/skills')->assertOk();

        $response->assertJsonCount(26, 'data');
        $response->assertJsonPath('data.0.name', 'Flutter 3');
        $response->assertJsonPath('data.0.proficiency', null);

        $names = collect($response->json('data'))->pluck('name');
        $this->assertNotContains('Compétence inactive', $names);

        $this->getJson('/api/v1/skills?category=Backend')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Laravel');
    }

    public function test_experiences_endpoint_returns_ordered_experiences(): void
    {
        $response = $this->getJson('/api/v1/experiences')->assertOk();

        $response->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.organization', 'SETUP DIGITAL SERVICES')
            ->assertJsonPath('data.0.is_current', true)
            ->assertJsonPath('data.3.organization', 'JIREH SOLUX')
            ->assertJsonPath('data.3.is_current', false)
            ->assertJsonPath('data.3.end_date', '2023-07-31');
    }

    public function test_educations_endpoint_can_be_filtered_by_type(): void
    {
        $this->getJson('/api/v1/educations')
            ->assertOk()
            ->assertJsonCount(5, 'data');

        $this->getJson('/api/v1/educations?type=education')
            ->assertOk()
            ->assertJsonCount(3, 'data');

        $this->getJson('/api/v1/educations?type=certification')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.title', 'Introduction to Cybersecurity');

        $this->getJson('/api/v1/educations?type=invalid')->assertStatus(422);
    }

    public function test_services_endpoint_returns_only_active_services(): void
    {
        Service::query()->create([
            'title' => 'Service masqué',
            'slug' => 'service-masque',
            'description' => 'Ne doit pas apparaître.',
            'is_active' => false,
            'sort_order' => 6,
        ]);

        $this->getJson('/api/v1/services')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.slug', 'developpement-web');
    }

    public function test_published_projects_are_public_and_drafts_are_hidden(): void
    {
        $laravel = Technology::query()->create(['name' => 'Laravel', 'slug' => 'laravel']);
        $react = Technology::query()->create(['name' => 'React', 'slug' => 'react']);

        $published = Project::query()->create([
            'title' => 'Projet publié',
            'slug' => 'projet-publie',
            'excerpt' => 'Un projet visible.',
            'description' => 'Description complète du projet publié.',
            'category' => 'Web',
            'is_featured' => true,
            'is_published' => true,
            'published_at' => now(),
            'sort_order' => 1,
        ]);
        $published->technologies()->attach([$laravel->id, $react->id]);
        $published->images()->create([
            'image_path' => 'projects/gallery-1.jpg',
            'alt_text' => 'Aperçu du projet',
            'sort_order' => 1,
        ]);

        Project::query()->create([
            'title' => 'Projet brouillon',
            'slug' => 'projet-brouillon',
            'excerpt' => 'Ne doit pas être visible.',
            'description' => 'Brouillon.',
            'category' => 'Mobile',
            'is_featured' => true,
            'is_published' => false,
            'sort_order' => 2,
        ]);

        $this->getJson('/api/v1/projects')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'projet-publie')
            ->assertJsonPath('data.0.cover_image_url', null)
            ->assertJsonPath('data.0.technologies.0.slug', 'laravel')
            ->assertJsonMissingPath('data.0.description');

        $this->getJson('/api/v1/projects?category=Mobile')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/projects?category=Web')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/projects?technology=laravel')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/projects?technology=laravel&featured=1')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/projects?search=publié')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/projects?search=introuvable')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/projects/projet-publie')
            ->assertOk()
            ->assertJsonPath('data.title', 'Projet publié')
            ->assertJsonPath('data.description', 'Description complète du projet publié.')
            ->assertJsonCount(1, 'data.gallery')
            ->assertJsonPath('data.gallery.0.alt_text', 'Aperçu du projet')
            ->assertJsonPath('data.technologies.0.name', 'Laravel');

        $this->getJson('/api/v1/projects/projet-brouillon')
            ->assertNotFound()
            ->assertJsonPath('message', 'Ressource introuvable.');

        // Le projet publié apparaît dans le portfolio, pas le brouillon.
        $this->getJson('/api/v1/portfolio')
            ->assertOk()
            ->assertJsonCount(1, 'data.projects')
            ->assertJsonPath('data.projects.0.slug', 'projet-publie');
    }

    public function test_projects_endpoint_supports_pagination(): void
    {
        for ($i = 1; $i <= 12; $i++) {
            Project::query()->create([
                'title' => "Projet {$i}",
                'slug' => "projet-{$i}",
                'excerpt' => 'Résumé.',
                'description' => 'Description.',
                'is_published' => true,
                'published_at' => now(),
                'sort_order' => $i,
            ]);
        }

        $this->getJson('/api/v1/projects?per_page=5')
            ->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.total', 12)
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('meta.last_page', 3);

        $this->getJson('/api/v1/projects?per_page=5&page=3')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_contact_message_is_stored_and_confirmed(): void
    {
        $payload = [
            'name' => 'Client Test',
            'email' => 'client@example.com',
            'subject' => 'Demande de devis',
            'message' => 'Bonjour, je souhaite discuter de mon projet web.',
        ];

        $this->postJson('/api/v1/contact', $payload)
            ->assertCreated()
            ->assertJsonPath('data', null)
            ->assertJsonPath('message', 'Merci, votre message a bien été envoyé. Je vous répondrai dès que possible.');

        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Client Test',
            'email' => 'client@example.com',
            'subject' => 'Demande de devis',
            'is_read' => false,
        ]);
    }

    public function test_contact_honeypot_blocks_spam_silently(): void
    {
        $this->postJson('/api/v1/contact', [
            'name' => 'Bot',
            'email' => 'bot@example.com',
            'subject' => 'Spam',
            'message' => 'Achetez des liens, ceci est un message indésirable.',
            'website' => 'https://spam.example.com',
        ])->assertCreated();

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_contact_validation_returns_explicit_errors(): void
    {
        $this->postJson('/api/v1/contact', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'subject', 'message']);

        $this->postJson('/api/v1/contact', [
            'name' => 'A',
            'email' => 'pas-un-email',
            'subject' => 'x',
            'message' => 'court',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'email', 'subject', 'message']);

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_contact_endpoint_is_rate_limited(): void
    {
        $payload = [
            'name' => 'Client Test',
            'email' => 'client@example.com',
            'subject' => 'Demande',
            'message' => 'Un message suffisamment long pour être accepté.',
        ];

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/contact', $payload)->assertCreated();
        }

        $this->postJson('/api/v1/contact', $payload)->assertStatus(429);
    }

    public function test_unknown_api_route_returns_json_404(): void
    {
        $this->getJson('/api/v1/route-inconnue')
            ->assertNotFound()
            ->assertJsonStructure(['message']);
    }
}
