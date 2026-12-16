<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class CreateAdminCommand extends Command
{
    protected $signature = 'admin:create
                            {--name= : Nom de l\'administrateur}
                            {--email= : Adresse email de connexion}';

    protected $description = 'Créer (ou mettre à jour) le compte administrateur du portfolio';

    public function handle(): int
    {
        $name = $this->option('name') !== null ? $this->option('name') : $this->ask('Nom de l\'administrateur');
        $email = $this->option('email') !== null ? $this->option('email') : $this->ask('Adresse email');

        $validator = Validator::make(
            ['name' => $name, 'email' => $email],
            [
                'name' => ['required', 'string', 'max:255'],
                'email' => ['required', 'email', 'max:255'],
            ]
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        if (! $this->input->isInteractive()) {
            $this->error('Le mot de passe doit être saisi de manière interactive (aucun mot de passe par défaut n\'est autorisé).');

            return self::FAILURE;
        }

        $password = $this->secret('Mot de passe (10 caractères minimum)');

        if (! is_string($password) || strlen($password) < 10) {
            $this->error('Le mot de passe doit contenir au moins 10 caractères.');

            return self::FAILURE;
        }

        $confirmation = $this->secret('Confirmer le mot de passe');

        if ($password !== $confirmation) {
            $this->error('Les deux mots de passe ne correspondent pas.');

            return self::FAILURE;
        }

        $existing = User::query()->where('email', $email)->first();

        if ($existing) {
            $this->warn('Un compte existe déjà avec cet email : son mot de passe et son rôle vont être mis à jour.');
        }

        $user = User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'role' => 'admin',
            ]
        );

        if ($user->email_verified_at === null) {
            $user->forceFill(['email_verified_at' => now()])->save();
        }

        $this->info("Compte administrateur prêt : {$user->email}");

        return self::SUCCESS;
    }
}
