<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with the portfolio initial content.
     *
     * No administrator account is created here: use `php artisan admin:create`
     * to create the first administrator with a chosen password.
     */
    public function run(): void
    {
        $this->call([
            ProfileSeeder::class,
            ExperienceSeeder::class,
            EducationSeeder::class,
            SkillSeeder::class,
            ServiceSeeder::class,
            SiteSettingSeeder::class,
        ]);
    }
}
