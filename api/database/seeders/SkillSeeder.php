<?php

namespace Database\Seeders;

use App\Models\Skill;
use Illuminate\Database\Seeder;

class SkillSeeder extends Seeder
{
    public function run(): void
    {
        $skills = [
            // Web & Mobile
            ['name' => 'Flutter 3', 'category' => 'Web & Mobile', 'sort_order' => 1],
            ['name' => 'Next.js', 'category' => 'Web & Mobile', 'sort_order' => 2],
            ['name' => 'WordPress', 'category' => 'Web & Mobile', 'sort_order' => 3],
            ['name' => 'Elementor', 'category' => 'Web & Mobile', 'sort_order' => 4],

            // Backend
            ['name' => 'Laravel', 'category' => 'Backend', 'sort_order' => 10],
            ['name' => 'PHP', 'category' => 'Backend', 'sort_order' => 11],

            // Frontend
            ['name' => 'React', 'category' => 'Frontend', 'sort_order' => 20],

            // Bases de données & Cloud
            ['name' => 'Firebase', 'category' => 'Bases de données & Cloud', 'sort_order' => 30],
            ['name' => 'MongoDB', 'category' => 'Bases de données & Cloud', 'sort_order' => 31],

            // UI/UX & Multimédia
            ['name' => 'UI/UX', 'category' => 'UI/UX & Multimédia', 'sort_order' => 40],
            ['name' => 'Figma', 'category' => 'UI/UX & Multimédia', 'sort_order' => 41],
            ['name' => 'Photoshop', 'category' => 'UI/UX & Multimédia', 'sort_order' => 42],
            ['name' => 'Canva', 'category' => 'UI/UX & Multimédia', 'sort_order' => 43],
            ['name' => "Conception d'affiches", 'category' => 'UI/UX & Multimédia', 'sort_order' => 44],
            ['name' => 'Premiere Pro', 'category' => 'UI/UX & Multimédia', 'sort_order' => 45],
            ['name' => 'VN', 'category' => 'UI/UX & Multimédia', 'sort_order' => 46],
            ['name' => 'Blender', 'category' => 'UI/UX & Multimédia', 'sort_order' => 47],

            // Réseaux & Systèmes
            ['name' => 'Installation réseau', 'category' => 'Réseaux & Systèmes', 'sort_order' => 50],
            ['name' => 'Maintenance informatique', 'category' => 'Réseaux & Systèmes', 'sort_order' => 51],
            ['name' => 'Cybersécurité', 'category' => 'Réseaux & Systèmes', 'sort_order' => 52],
            ['name' => 'Administration système', 'category' => 'Réseaux & Systèmes', 'sort_order' => 53],

            // Outils
            ['name' => 'Word', 'category' => 'Outils', 'sort_order' => 60],
            ['name' => 'Excel', 'category' => 'Outils', 'sort_order' => 61],
            ['name' => 'PowerPoint', 'category' => 'Outils', 'sort_order' => 62],
            ['name' => 'VS Code', 'category' => 'Outils', 'sort_order' => 63],
            ['name' => 'Git', 'category' => 'Outils', 'sort_order' => 64],
        ];

        foreach ($skills as $skill) {
            Skill::query()->updateOrCreate(
                ['name' => $skill['name']],
                [
                    'category' => $skill['category'],
                    'icon' => null,
                    'proficiency' => null,
                    'is_active' => true,
                    'sort_order' => $skill['sort_order'],
                ]
            );
        }
    }
}
