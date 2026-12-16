<?php

namespace Database\Seeders;

use App\Models\Experience;
use Illuminate\Database\Seeder;

class ExperienceSeeder extends Seeder
{
    public function run(): void
    {
        $experiences = [
            [
                'position' => 'Co-fondateur et Gérant',
                'organization' => 'SETUP DIGITAL SERVICES',
                'location' => null,
                'contract_type' => 'Entrepreneuriat',
                'description' => null,
                'start_date' => '2025-11-01',
                'end_date' => null,
                'is_current' => true,
                'sort_order' => 1,
            ],
            [
                'position' => 'Consultant IT & Support Technique',
                'organization' => 'Centre de Développement des enfants et Jeunes Jéhovah Jireh',
                'location' => null,
                'contract_type' => 'Indépendant',
                'description' => null,
                'start_date' => '2020-09-01',
                'end_date' => null,
                'is_current' => true,
                'sort_order' => 2,
            ],
            [
                'position' => 'Développeur Web & Administrateur Système',
                'organization' => 'NAUTICAL AMARIO LTD',
                'location' => null,
                'contract_type' => 'Freelance',
                'description' => null,
                'start_date' => '2020-09-01',
                'end_date' => null,
                'is_current' => true,
                'sort_order' => 3,
            ],
            [
                'position' => 'Développeur web et mobile / Technicien en informatique et réseaux',
                'organization' => 'JIREH SOLUX',
                'location' => null,
                'contract_type' => 'Temps plein',
                'description' => null,
                'start_date' => '2022-07-01',
                'end_date' => '2023-07-31',
                'is_current' => false,
                'sort_order' => 4,
            ],
            [
                'position' => 'Stagiaire au service de la communication',
                'organization' => 'COMPASSION TOGO',
                'location' => null,
                'contract_type' => 'Stage',
                'description' => null,
                'start_date' => '2021-01-01',
                'end_date' => '2021-04-30',
                'is_current' => false,
                'sort_order' => 5,
            ],
        ];

        foreach ($experiences as $experience) {
            Experience::query()->updateOrCreate(
                [
                    'organization' => $experience['organization'],
                    'position' => $experience['position'],
                ],
                $experience
            );
        }
    }
}
