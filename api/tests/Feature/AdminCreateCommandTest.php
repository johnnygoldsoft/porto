<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminCreateCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_command_creates_an_admin_account_with_interactive_password(): void
    {
        $this->artisan('admin:create', [
            '--name' => 'Johnny Admin',
            '--email' => 'admin@example.com',
        ])
            ->expectsQuestion('Mot de passe (10 caractères minimum)', 'mot-de-passe-solide')
            ->expectsQuestion('Confirmer le mot de passe', 'mot-de-passe-solide')
            ->assertSuccessful()
            ->expectsOutput('Compte administrateur prêt : admin@example.com');

        $user = User::query()->where('email', 'admin@example.com')->firstOrFail();

        $this->assertSame('Johnny Admin', $user->name);
        $this->assertSame('admin', $user->role);
        $this->assertTrue(Hash::check('mot-de-passe-solide', $user->password));
        $this->assertNotNull($user->email_verified_at);
    }

    public function test_command_updates_an_existing_admin_password(): void
    {
        User::factory()->create([
            'email' => 'admin@example.com',
            'role' => 'admin',
            'password' => 'ancien-mot-de-passe',
        ]);

        $this->artisan('admin:create', [
            '--name' => 'Johnny Admin',
            '--email' => 'admin@example.com',
        ])
            ->expectsQuestion('Mot de passe (10 caractères minimum)', 'nouveau-mot-de-passe')
            ->expectsQuestion('Confirmer le mot de passe', 'nouveau-mot-de-passe')
            ->assertSuccessful();

        $this->assertDatabaseCount('users', 1);
        $this->assertTrue(Hash::check('nouveau-mot-de-passe', User::query()->firstOrFail()->password));
    }

    public function test_command_rejects_short_password(): void
    {
        $this->artisan('admin:create', [
            '--name' => 'Johnny Admin',
            '--email' => 'admin@example.com',
        ])
            ->expectsQuestion('Mot de passe (10 caractères minimum)', 'court')
            ->assertFailed()
            ->expectsOutput('Le mot de passe doit contenir au moins 10 caractères.');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_command_rejects_mismatched_password_confirmation(): void
    {
        $this->artisan('admin:create', [
            '--name' => 'Johnny Admin',
            '--email' => 'admin@example.com',
        ])
            ->expectsQuestion('Mot de passe (10 caractères minimum)', 'mot-de-passe-solide')
            ->expectsQuestion('Confirmer le mot de passe', 'autre-mot-de-passe')
            ->assertFailed()
            ->expectsOutput('Les deux mots de passe ne correspondent pas.');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_command_validates_name_and_email(): void
    {
        $this->artisan('admin:create', [
            '--name' => '',
            '--email' => 'pas-un-email',
        ])->assertFailed();

        $this->assertDatabaseCount('users', 0);
    }

    public function test_command_refuses_non_interactive_execution_without_explicit_password(): void
    {
        $this->artisan('admin:create', [
            '--name' => 'Johnny Admin',
            '--email' => 'admin@example.com',
            '--no-interaction' => true,
        ])
            ->assertFailed()
            ->expectsOutput("Le mot de passe doit être saisi de manière interactive (aucun mot de passe par défaut n'est autorisé).");

        $this->assertDatabaseCount('users', 0);
    }
}
