<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const SPA_REFERER = 'http://127.0.0.1:5173';

    protected $seed = true;

    /**
     * @return array<string, string>
     */
    private function spaHeaders(): array
    {
        return ['Referer' => self::SPA_REFERER, 'Origin' => self::SPA_REFERER];
    }

    private function createAdmin(string $email = 'admin@example.com', string $password = 'secret-password-123'): User
    {
        return User::factory()->create([
            'name' => 'Admin Test',
            'email' => $email,
            'role' => 'admin',
            'password' => $password,
        ]);
    }

    public function test_csrf_cookie_endpoint_is_available(): void
    {
        $this->withHeaders($this->spaHeaders())
            ->get('/sanctum/csrf-cookie')
            ->assertNoContent()
            ->assertCookie('XSRF-TOKEN');
    }

    public function test_admin_can_login_check_session_and_logout_with_stateful_cookies(): void
    {
        $admin = $this->createAdmin();

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/v1/login', [
                'email' => 'admin@example.com',
                'password' => 'secret-password-123',
            ])
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@example.com')
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonMissingPath('data.password');

        $this->assertAuthenticatedAs($admin, 'web');

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/v1/user')
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@example.com');

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.experiences', 5);

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/v1/logout')
            ->assertOk()
            ->assertJsonPath('data', null);

        $this->assertGuest('web');

        // Simulate a fresh HTTP request: guards must not keep the previous user cached.
        Auth::forgetGuards();

        $this->withHeaders($this->spaHeaders())
            ->getJson('/api/v1/user')
            ->assertUnauthorized();
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        $this->createAdmin();

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/v1/login', [
                'email' => 'admin@example.com',
                'password' => 'mauvais-mot-de-passe',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $this->assertGuest('web');
    }

    public function test_login_validates_email_and_password_presence(): void
    {
        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/v1/login', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_attempts_are_rate_limited(): void
    {
        $this->createAdmin();

        for ($i = 0; $i < 5; $i++) {
            $this->withHeaders($this->spaHeaders())
                ->postJson('/api/v1/login', [
                    'email' => 'admin@example.com',
                    'password' => 'mauvais-mot-de-passe',
                ])
                ->assertStatus(422);
        }

        $this->withHeaders($this->spaHeaders())
            ->postJson('/api/v1/login', [
                'email' => 'admin@example.com',
                'password' => 'mauvais-mot-de-passe',
            ])
            ->assertStatus(429)
            ->assertJsonPath('message', 'Trop de tentatives. Veuillez réessayer dans quelques instants.');
    }

    public function test_authenticated_non_admin_user_is_forbidden_from_admin_routes(): void
    {
        $user = User::factory()->create([
            'email' => 'simple@example.com',
            'role' => 'user',
            'password' => 'secret-password-123',
        ]);

        $this->actingAs($user, 'web')
            ->withHeaders($this->spaHeaders())
            ->getJson('/api/v1/admin/dashboard')
            ->assertForbidden();

        $this->actingAs($user, 'web')
            ->withHeaders($this->spaHeaders())
            ->getJson('/api/v1/admin/projects')
            ->assertForbidden();
    }

    public function test_guest_cannot_access_any_admin_endpoint(): void
    {
        $endpoints = [
            ['GET', '/api/v1/admin/dashboard'],
            ['GET', '/api/v1/admin/profile'],
            ['PUT', '/api/v1/admin/profile'],
            ['GET', '/api/v1/admin/projects'],
            ['POST', '/api/v1/admin/projects'],
            ['GET', '/api/v1/admin/projects/1'],
            ['PUT', '/api/v1/admin/projects/1'],
            ['DELETE', '/api/v1/admin/projects/1'],
            ['PATCH', '/api/v1/admin/projects/1/publish'],
            ['PATCH', '/api/v1/admin/projects/1/feature'],
            ['POST', '/api/v1/admin/projects/1/images'],
            ['DELETE', '/api/v1/admin/projects/1/images/1'],
            ['GET', '/api/v1/admin/skills'],
            ['POST', '/api/v1/admin/skills'],
            ['PUT', '/api/v1/admin/skills/1'],
            ['DELETE', '/api/v1/admin/skills/1'],
            ['GET', '/api/v1/admin/experiences'],
            ['POST', '/api/v1/admin/experiences'],
            ['PUT', '/api/v1/admin/experiences/1'],
            ['DELETE', '/api/v1/admin/experiences/1'],
            ['GET', '/api/v1/admin/educations'],
            ['POST', '/api/v1/admin/educations'],
            ['PUT', '/api/v1/admin/educations/1'],
            ['DELETE', '/api/v1/admin/educations/1'],
            ['GET', '/api/v1/admin/services'],
            ['POST', '/api/v1/admin/services'],
            ['PUT', '/api/v1/admin/services/1'],
            ['DELETE', '/api/v1/admin/services/1'],
            ['GET', '/api/v1/admin/messages'],
            ['GET', '/api/v1/admin/messages/1'],
            ['PATCH', '/api/v1/admin/messages/1/read'],
            ['PATCH', '/api/v1/admin/messages/1/archive'],
            ['DELETE', '/api/v1/admin/messages/1'],
            ['GET', '/api/v1/admin/settings'],
            ['PUT', '/api/v1/admin/settings'],
            ['GET', '/api/v1/admin/technologies'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $response = $this->json($method, $uri);

            $this->assertSame(
                401,
                $response->status(),
                "Expected 401 for {$method} {$uri}, got {$response->status()}."
            );
        }
    }

    public function test_cors_preflight_allows_configured_frontend_origin_with_credentials(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://127.0.0.1:5173',
            'Access-Control-Request-Method' => 'POST',
        ])->options('/api/v1/login');

        $response->assertNoContent();
        $response->assertHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:5173');
        $response->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_cors_does_not_allow_unknown_origin(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'https://evil.example.com',
            'Access-Control-Request-Method' => 'POST',
        ])->options('/api/v1/login');

        $response->assertHeaderMissing('Access-Control-Allow-Origin');
    }
}
