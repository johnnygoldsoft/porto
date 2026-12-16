<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'site_name' => 'JohnnyGoldSoft',
            'accent_color' => '#3730a3',
            'seo_global_title' => 'JohnnyGoldSoft — Portfolio de Jean-Claude SASSOU (Johnny Gold)',
            'seo_global_description' => 'Développeur Full-Stack (Laravel, React, Next.js), Mobile (Flutter), UI/UX Designer et Technicien Réseaux à Lomé, Togo.',
            'sections_enabled' => [
                'about' => true,
                'skills' => true,
                'experiences' => true,
                'educations' => true,
                'projects' => true,
                'services' => true,
                'contact' => true,
            ],
            'collaboration_terms' => [
                'delays' => '1 à 3 semaines pour un design UI/UX ou un site vitrine ; 3 à 8 semaines pour une application mobile Flutter ou un SaaS Next.js/Laravel.',
                'delivery' => 'Code source, maquettes Figma et bases de données remis au client à la livraison.',
                'warranty' => '30 jours de garantie et support technique post-livraison inclus.',
                'payment' => 'Acompte de 30 à 40 % au démarrage, jalons validés, solde à la livraison (virement bancaire, Wise, PayPal ou transfert sécurisé).',
            ],
            'footer_text' => 'JohnnyGoldSoft — Conçu avec rigueur à Lomé, Togo.',
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::setValue($key, $value);
        }
    }
}
