<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            [
                'title' => 'Développement Web',
                'slug' => 'developpement-web',
                'description' => 'Conception et développement de plateformes web modernes et réactives avec Next.js, React, Laravel et WordPress.',
                'icon' => 'Globe',
                'is_active' => true,
                'sort_order' => 1,
            ],
            [
                'title' => 'Développement Mobile',
                'slug' => 'developpement-mobile',
                'description' => "Conception et développement d'applications mobiles réactives avec Flutter pour iOS et Android.",
                'icon' => 'Smartphone',
                'is_active' => true,
                'sort_order' => 2,
            ],
            [
                'title' => "UI/UX & Conception d'interfaces",
                'slug' => 'ui-ux-design',
                'description' => "Conception d'interfaces claires et ergonomiques : maquettes Figma, prototypes, identité visuelle et supports multimédia.",
                'icon' => 'Palette',
                'is_active' => true,
                'sort_order' => 3,
            ],
            [
                'title' => 'Assistance informatique, réseaux & maintenance',
                'slug' => 'reseaux-maintenance',
                'description' => "Installation de réseaux, maintenance d'équipements informatiques et assistance technique aux utilisateurs.",
                'icon' => 'Network',
                'is_active' => true,
                'sort_order' => 4,
            ],
            [
                'title' => 'Administration système',
                'slug' => 'administration-systeme',
                'description' => "Administration de systèmes, sécurité des projets et bonnes pratiques d'ingénierie logicielle.",
                'icon' => 'Server',
                'is_active' => true,
                'sort_order' => 5,
            ],
        ];

        foreach ($services as $service) {
            Service::query()->updateOrCreate(
                ['slug' => $service['slug']],
                $service
            );
        }
    }
}
