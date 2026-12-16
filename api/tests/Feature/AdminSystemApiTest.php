<?php

namespace Tests\Feature;

use App\Models\ContactMessage;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminSystemApiTest extends TestCase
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

    private function makeMessage(array $attributes = []): ContactMessage
    {
        return ContactMessage::query()->create(array_merge([
            'name' => 'Client Test',
            'email' => 'client@example.com',
            'subject' => 'Demande d\'information',
            'message' => 'Bonjour, je souhaite obtenir plus d\'informations sur vos services.',
            'is_read' => false,
        ], $attributes));
    }

    // ------------------------------------------------------------------
    // Dashboard
    // ------------------------------------------------------------------

    public function test_dashboard_returns_real_indicators(): void
    {
        Project::query()->create([
            'title' => 'Projet publié', 'slug' => 'projet-publie', 'excerpt' => 'Résumé', 'description' => 'Description',
            'is_published' => true, 'published_at' => now(),
        ]);
        Project::query()->create([
            'title' => 'Projet brouillon', 'slug' => 'projet-brouillon', 'excerpt' => 'Résumé', 'description' => 'Description',
            'is_published' => false,
        ]);

        $this->makeMessage(['is_read' => false]);
        $this->makeMessage(['is_read' => true, 'read_at' => now(), 'archived_at' => now()]);

        $this->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.projects.total', 2)
            ->assertJsonPath('data.projects.published', 1)
            ->assertJsonPath('data.projects.drafts', 1)
            ->assertJsonPath('data.experiences', 5)
            ->assertJsonPath('data.educations', 5)
            ->assertJsonPath('data.skills.total', 26)
            ->assertJsonPath('data.skills.active', 26)
            ->assertJsonPath('data.services.total', 5)
            ->assertJsonPath('data.services.active', 5)
            ->assertJsonPath('data.messages.total', 2)
            ->assertJsonPath('data.messages.unread', 1)
            ->assertJsonPath('data.messages.archived', 1)
            ->assertJsonCount(2, 'data.recent_messages')
            ->assertJsonCount(2, 'data.recent_projects');
    }

    // ------------------------------------------------------------------
    // Messages
    // ------------------------------------------------------------------

    public function test_messages_index_filters_search_and_pagination(): void
    {
        $unreadRecent = $this->makeMessage([
            'name' => 'Awa',
            'email' => 'awa@example.com',
            'subject' => 'Demande de devis site web',
            'message' => 'Je voudrais un devis pour un site vitrine.',
            'is_read' => false,
        ]);

        $readRecent = $this->makeMessage([
            'name' => 'Koffi',
            'email' => 'koffi@example.com',
            'subject' => 'Application mobile Flutter',
            'message' => 'Nous avons besoin d\'une application mobile.',
            'is_read' => true,
            'read_at' => now(),
        ]);

        $archived = $this->makeMessage([
            'name' => 'Ancien client',
            'email' => 'ancien@example.com',
            'subject' => 'Message archivé',
            'message' => 'Ce message est archivé.',
            'is_read' => true,
            'read_at' => now(),
            'archived_at' => now(),
        ]);

        $oldUnread = $this->makeMessage([
            'name' => 'Mensah',
            'email' => 'mensah@example.com',
            'subject' => 'Ancienne demande de devis',
            'message' => 'Une demande plus ancienne.',
            'is_read' => false,
        ]);
        $oldUnread->forceFill(['created_at' => now()->subDays(10)])->save();

        // Default: everything except archived
        $this->getJson('/api/v1/admin/messages')
            ->assertOk()
            ->assertJsonPath('meta.total', 3)
            ->assertJsonCount(3, 'data');

        // Unread / read (archived excluded)
        $this->getJson('/api/v1/admin/messages?status=unread')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/messages?status=read')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $readRecent->id);

        // Archived only
        $this->getJson('/api/v1/admin/messages?status=archived')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $archived->id);

        // Search in subject / message
        $this->getJson('/api/v1/admin/messages?search=devis')
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/messages?search=Flutter')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $readRecent->id);

        // Date filters
        $this->getJson('/api/v1/admin/messages?date_from='.now()->subDays(2)->toDateString())
            ->assertOk()
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/v1/admin/messages?date_to='.now()->subDays(5)->toDateString())
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.id', $oldUnread->id);

        // Pagination
        $this->getJson('/api/v1/admin/messages?per_page=2')
            ->assertOk()
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonCount(2, 'data');

        // Validation
        $this->getJson('/api/v1/admin/messages?status=invalide')->assertStatus(422);
        $this->getJson('/api/v1/admin/messages?date_from=2026-12-10&date_to=2026-12-01')->assertStatus(422);
    }

    public function test_message_show_mark_read_archive_and_delete(): void
    {
        $message = $this->makeMessage();

        $this->getJson("/api/v1/admin/messages/{$message->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $message->id)
            ->assertJsonPath('data.subject', 'Demande d\'information')
            ->assertJsonPath('data.is_read', false);

        // Mark as read
        $this->patchJson("/api/v1/admin/messages/{$message->id}/read")
            ->assertOk()
            ->assertJsonPath('data.is_read', true);

        $message->refresh();
        $this->assertTrue($message->is_read);
        $this->assertNotNull($message->read_at);

        // Mark as unread
        $this->patchJson("/api/v1/admin/messages/{$message->id}/read", ['is_read' => false])
            ->assertOk()
            ->assertJsonPath('data.is_read', false);

        $message->refresh();
        $this->assertFalse($message->is_read);
        $this->assertNull($message->read_at);

        // Archive
        $this->patchJson("/api/v1/admin/messages/{$message->id}/archive")
            ->assertOk();
        $this->assertNotNull($message->fresh()->archived_at);

        // Unarchive
        $this->patchJson("/api/v1/admin/messages/{$message->id}/archive", ['archived' => false])
            ->assertOk();
        $this->assertNull($message->fresh()->archived_at);

        // Delete
        $this->deleteJson("/api/v1/admin/messages/{$message->id}")->assertOk();
        $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);

        $this->getJson("/api/v1/admin/messages/{$message->id}")
            ->assertNotFound()
            ->assertJsonPath('message', 'Ressource introuvable.');
    }

    // ------------------------------------------------------------------
    // Settings
    // ------------------------------------------------------------------

    public function test_settings_can_be_read_and_updated(): void
    {
        $this->getJson('/api/v1/admin/settings')
            ->assertOk()
            ->assertJsonPath('data.site_name', 'JohnnyGoldSoft')
            ->assertJsonPath('data.accent_color', '#3730a3')
            ->assertJsonPath('data.sections_enabled.about', true)
            ->assertJsonPath('data.sections_enabled.projects', true)
            ->assertJsonPath('data.logo_url', null)
            ->assertJsonPath('data.favicon_url', null);

        $this->putJson('/api/v1/admin/settings', [
            'site_name' => 'Johnny Gold Portfolio',
            'accent_color' => '#0ea5e9',
            'seo_global_title' => 'Nouveau titre global',
            'seo_global_description' => 'Nouvelle description globale.',
            'footer_text' => 'Nouveau pied de page.',
            'sections_enabled' => ['projects' => false],
            'collaboration_terms' => ['warranty' => 'Garantie 60 jours.'],
        ])
            ->assertOk()
            ->assertJsonPath('data.site_name', 'Johnny Gold Portfolio')
            ->assertJsonPath('data.accent_color', '#0ea5e9')
            ->assertJsonPath('data.seo_global_title', 'Nouveau titre global')
            ->assertJsonPath('data.footer_text', 'Nouveau pied de page.')
            ->assertJsonPath('data.sections_enabled.about', true)
            ->assertJsonPath('data.sections_enabled.projects', false)
            ->assertJsonPath('data.collaboration_terms.warranty', 'Garantie 60 jours.')
            ->assertJsonPath('data.collaboration_terms.delays', '1 à 3 semaines pour un design UI/UX ou un site vitrine ; 3 à 8 semaines pour une application mobile Flutter ou un SaaS Next.js/Laravel.');

        $this->assertSame('Johnny Gold Portfolio', SiteSetting::getValue('site_name'));
        $this->assertFalse(SiteSetting::getValue('sections_enabled')['projects']);
        $this->assertTrue(SiteSetting::getValue('sections_enabled')['about']);
        $this->assertSame('Garantie 60 jours.', SiteSetting::getValue('collaboration_terms')['warranty']);

        // Public portfolio exposes updated settings
        $this->getJson('/api/v1/portfolio')
            ->assertOk()
            ->assertJsonPath('data.settings.site_name', 'Johnny Gold Portfolio')
            ->assertJsonPath('data.settings.sections_enabled.projects', false);
    }

    public function test_settings_validation_rejects_invalid_values(): void
    {
        $this->putJson('/api/v1/admin/settings', [
            'accent_color' => 'bleu',
            'site_name' => '',
            'sections_enabled' => ['about' => 'pas-un-booleen'],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['accent_color', 'site_name', 'sections_enabled.about']);
    }

    public function test_settings_logo_and_favicon_upload_replace_and_remove(): void
    {
        // Upload logo + favicon
        $this->post('/api/v1/admin/settings', [
            '_method' => 'PUT',
            'logo' => UploadedFile::fake()->image('logo.png', 200, 200),
            'favicon' => UploadedFile::fake()->image('favicon.png', 64, 64),
        ])
            ->assertOk()
            ->assertJsonPath('data.logo_url', fn ($url) => is_string($url) && str_contains($url, '/storage/settings/'))
            ->assertJsonPath('data.favicon_url', fn ($url) => is_string($url) && str_contains($url, '/storage/settings/'));

        $oldLogo = SiteSetting::getValue('logo_path');
        $oldFavicon = SiteSetting::getValue('favicon_path');
        $this->assertNotNull($oldLogo);
        $this->assertNotNull($oldFavicon);
        Storage::disk('public')->assertExists($oldLogo);
        Storage::disk('public')->assertExists($oldFavicon);

        // Replace logo, keep favicon
        $this->post('/api/v1/admin/settings', [
            '_method' => 'PUT',
            'logo' => UploadedFile::fake()->image('logo2.webp', 180, 180),
        ])->assertOk();

        $newLogo = SiteSetting::getValue('logo_path');
        $this->assertNotSame($oldLogo, $newLogo);
        Storage::disk('public')->assertMissing($oldLogo);
        Storage::disk('public')->assertExists($newLogo);
        $this->assertSame($oldFavicon, SiteSetting::getValue('favicon_path'));
        Storage::disk('public')->assertExists($oldFavicon);

        // Invalid logo type
        $this->post('/api/v1/admin/settings', [
            '_method' => 'PUT',
            'logo' => UploadedFile::fake()->create('logo.exe', 10, 'application/x-msdownload'),
        ])->assertStatus(422)->assertJsonValidationErrors(['logo']);

        // Remove both
        $this->post('/api/v1/admin/settings', [
            '_method' => 'PUT',
            'remove_logo' => '1',
            'remove_favicon' => '1',
        ])
            ->assertOk()
            ->assertJsonPath('data.logo_url', null)
            ->assertJsonPath('data.favicon_url', null);

        Storage::disk('public')->assertMissing($newLogo);
        Storage::disk('public')->assertMissing($oldFavicon);
        $this->assertNull(SiteSetting::getValue('logo_path'));
        $this->assertNull(SiteSetting::getValue('favicon_path'));
    }

    public function test_admin_can_list_technologies(): void
    {
        $this->postJson('/api/v1/admin/projects', [
            'title' => 'Projet avec technologies',
            'slug' => 'projet-tech',
            'excerpt' => 'Résumé.',
            'description' => 'Description.',
            'technologies' => ['Laravel', 'Flutter 3', 'Laravel'],
        ])->assertCreated();

        $this->getJson('/api/v1/admin/technologies')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $names = collect($this->getJson('/api/v1/admin/technologies')->json('data'))->pluck('name')->sort()->values()->all();
        $this->assertSame(['Flutter 3', 'Laravel'], $names);
    }
}
