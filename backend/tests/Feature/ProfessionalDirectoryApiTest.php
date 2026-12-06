<?php

namespace Tests\Feature;

use App\Models\ProfessionalProfile;
use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\ServiceCategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfessionalDirectoryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_directory_requires_authentication(): void
    {
        $this->getJson('/api/professionals')->assertUnauthorized();
    }

    public function test_directory_lists_only_active_real_freelancers_and_hides_inactive_services(): void
    {
        $category = $this->category('branding');

        $active = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);
        $activeProfile = ProfessionalProfile::create([
            'user_id' => $active->id,
            'handle' => 'budidesign',
            'title' => 'Graphic Designer',
            'location' => 'Jakarta',
            'bio' => 'Membantu UMKM membangun identitas visual.',
            'skills' => ['Branding', 'Logo'],
        ]);
        $activeProfile->services()->create([
            'service_category_id' => $category->id,
            'title' => 'Desain Logo',
            'active' => true,
        ]);
        $activeProfile->services()->create([
            'service_category_id' => $category->id,
            'title' => 'Layanan Nonaktif',
            'active' => false,
        ]);

        $sample = User::factory()->create(['role' => User::ROLE_FREELANCER]);
        ProfessionalProfile::create([
            'user_id' => $sample->id,
            'title' => 'Profil Contoh',
            'is_sample' => true,
        ]);

        $inactive = User::factory()->create([
            'role' => User::ROLE_FREELANCER,
            'status' => User::STATUS_INACTIVE,
        ]);
        ProfessionalProfile::create([
            'user_id' => $inactive->id,
            'title' => 'Freelancer Nonaktif',
        ]);

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        ProfessionalProfile::create([
            'user_id' => $umkm->id,
            'title' => 'Bukan Freelancer',
        ]);

        Sanctum::actingAs($umkm);

        $this->getJson('/api/professionals')
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('professionals.0.name', 'Budi Santoso')
            ->assertJsonPath('professionals.0.handle', 'budidesign')
            ->assertJsonPath('professionals.0.title', 'Graphic Designer')
            ->assertJsonPath('professionals.0.location', 'Jakarta')
            ->assertJsonCount(1, 'professionals.0.services')
            ->assertJsonPath('professionals.0.services.0.title', 'Desain Logo')
            ->assertJsonPath('professionals.0.services.0.category.name', 'Branding');
    }

    public function test_directory_searches_supported_fields_and_filters_by_category(): void
    {
        $branding = $this->category('branding');
        $desain = $this->category('desain');

        $first = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);
        $firstProfile = ProfessionalProfile::create([
            'user_id' => $first->id,
            'handle' => 'budidesign',
            'title' => 'Graphic Designer',
            'location' => 'Jakarta',
            'bio' => 'Spesialis identitas visual.',
        ]);
        $firstProfile->services()->create([
            'service_category_id' => $branding->id,
            'title' => 'Desain Logo',
            'active' => true,
        ]);

        $second = User::factory()->create([
            'name' => 'Siti Aminah',
            'role' => User::ROLE_FREELANCER,
        ]);
        $secondProfile = ProfessionalProfile::create([
            'user_id' => $second->id,
            'handle' => 'sitiaminah',
            'title' => 'Social Media Specialist',
            'location' => 'Bandung',
            'bio' => 'Membantu UMKM mengelola media sosial.',
        ]);
        $secondProfile->services()->create([
            'service_category_id' => $desain->id,
            'title' => 'Desain Feed',
            'active' => true,
        ]);

        $viewer = User::factory()->create(['role' => User::ROLE_UMKM]);
        Sanctum::actingAs($viewer);

        $this->getJson('/api/professionals?q=Budi')
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('professionals.0.name', 'Budi Santoso');

        $this->getJson('/api/professionals?q=Bandung')
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('professionals.0.name', 'Siti Aminah');

        $this->getJson('/api/professionals?q=Desain Logo')
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('professionals.0.name', 'Budi Santoso');

        $this->getJson("/api/professionals?service_category_id={$desain->id}")
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('professionals.0.name', 'Siti Aminah');

        $this->getJson('/api/professionals?per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'professionals')
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.total', 2);
    }

    private function category(string $slug): ServiceCategory
    {
        $this->seed(ServiceCategorySeeder::class);

        return ServiceCategory::query()->where('slug', $slug)->firstOrFail();
    }
}
