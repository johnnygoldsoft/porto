<?php

namespace Database\Seeders;

use App\Models\Education;
use Illuminate\Database\Seeder;

class EducationSeeder extends Seeder
{
    public function run(): void
    {
        $educations = [
            [
                'type' => 'education',
                'title' => "Fin Parcours Licence en Informatique (Option Développement d'application)",
                'institution' => 'Université Haute Étude des Sciences et Technologie',
                'description' => null,
                'start_date' => '2022',
                'end_date' => '2025',
                'sort_order' => 1,
            ],
            [
                'type' => 'education',
                'title' => 'Formation Modulaire Maintenance et Réseau',
                'institution' => 'IFCC (Institut de Formation Centrale Communication)',
                'description' => null,
                'start_date' => '2019',
                'end_date' => '2020',
                'sort_order' => 2,
            ],
            [
                'type' => 'education',
                'title' => 'Baccalauréat Série Littéraire',
                'institution' => 'Lycée Lomé Cité',
                'description' => null,
                'start_date' => '2018',
                'end_date' => '2019',
                'sort_order' => 3,
            ],
            [
                'type' => 'certification',
                'title' => 'Introduction to Cybersecurity',
                'institution' => null,
                'description' => null,
                'start_date' => null,
                'end_date' => null,
                'sort_order' => 4,
            ],
            [
                'type' => 'certification',
                'title' => 'Notions de base sur les réseaux',
                'institution' => null,
                'description' => null,
                'start_date' => null,
                'end_date' => null,
                'sort_order' => 5,
            ],
        ];

        foreach ($educations as $education) {
            Education::query()->updateOrCreate(
                [
                    'type' => $education['type'],
                    'title' => $education['title'],
                ],
                $education
            );
        }
    }
}
