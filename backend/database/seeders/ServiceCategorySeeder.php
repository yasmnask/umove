<?php

namespace Database\Seeders;

use App\Models\ServiceCategory;
use Illuminate\Database\Seeder;

class ServiceCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['slug' => 'branding', 'name' => 'Branding'],
            ['slug' => 'desain', 'name' => 'Desain'],
            ['slug' => 'marketing', 'name' => 'Marketing'],
            ['slug' => 'media-sosial', 'name' => 'Media Sosial'],
            ['slug' => 'website-teknologi', 'name' => 'Website & Teknologi'],
            ['slug' => 'fotografi-video', 'name' => 'Fotografi & Video'],
            ['slug' => 'data', 'name' => 'Data'],
            ['slug' => 'bisnis', 'name' => 'Bisnis'],
            ['slug' => 'legalitas', 'name' => 'Legalitas'],
        ];

        foreach ($categories as $index => $category) {
            ServiceCategory::updateOrCreate(
                ['slug' => $category['slug']],
                [
                    'name' => $category['name'],
                    'active' => true,
                    'sort_order' => $index,
                ],
            );
        }
    }
}
