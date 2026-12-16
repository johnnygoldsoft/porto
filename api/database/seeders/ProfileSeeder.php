<?php

namespace Database\Seeders;

use App\Models\Profile;
use Illuminate\Database\Seeder;

class ProfileSeeder extends Seeder
{
    public function run(): void
    {
        Profile::query()->updateOrCreate(
            ['id' => 1],
            [
                'full_name' => 'Jean-Claude SASSOU',
                'professional_name' => 'Johnny Gold',
                'brand_name' => 'JohnnyGoldSoft',
                'headline' => 'Technicien Informatique et Réseau · Développeur Web et Mobile · Ingénieur Full-Stack & UI/UX',
                'short_bio' => "Spécialiste en technologies numériques, je conçois des applications mobiles Flutter et des plateformes web modernes (Next.js, React, Laravel, WordPress), tout en assurant l'installation réseau, l'administration système et la maintenance informatique avec rigueur et sensibilité UI/UX.",
                'biography' => "Spécialiste en technologies numériques avec plusieurs années d'expérience dans le domaine de l'informatique et du digital.\n\nDomaines d'intervention :\n- Conception et développement d'applications mobiles réactives avec Flutter pour iOS et Android.\n- Développement de plateformes web modernes avec Next.js, React, Laravel et WordPress.\n- Installation de réseaux, administration système et maintenance d'équipements informatiques.\n- Rigueur d'ingénierie logicielle, sécurité des projets et sensibilité ergonomique UI/UX.\n\nLangues : Français (courant), Anglais (élémentaire).\nCentres d'intérêt : gaming, anime, lecture.",
                'location' => 'Abobokomé, Lomé — Togo',
                'timezone' => 'GMT / UTC+0',
                'email_public' => 'johnnygoldsoft@gmail.com',
                'phone_public' => '+228 79 79 64 60',
                'availability' => 'Disponible pour projets freelance et opportunités CDI.',
                'github_url' => 'https://github.com/johnnygoldsoft',
                'linkedin_url' => 'https://www.linkedin.com/in/jean-claude-sassou/',
                'website_url' => 'https://johnnygoldsoft.github.io',
                'seo_title' => 'Johnny Gold (Jean-Claude SASSOU) — Développeur Full-Stack, Mobile & Réseaux | JohnnyGoldSoft',
                'seo_description' => 'Portfolio de Jean-Claude SASSOU (Johnny Gold / JohnnyGoldSoft), développeur web et mobile (Flutter, React, Next.js, Laravel), UI/UX designer et technicien informatique et réseau basé à Lomé, Togo.',
            ]
        );
    }
}
