<?php

namespace Tests\Feature;

use App\Models\BusinessProfile;
use App\Models\ProfessionalProfile;
use App\Models\ProfessionalService;
use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\ServiceCategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_profile_endpoints_require_authentication(): void
    {
        foreach ([
            '/api/profile/business',
            '/api/profile/professional',
            '/api/service-categories',
        ] as $uri) {
            $this->getJson($uri)->assertUnauthorized();
        }

        $this->putJson('/api/profile/business', [])->assertUnauthorized();
        $this->putJson('/api/profile/professional', [])->assertUnauthorized();
    }

    public function test_public_profiles_are_accessible_without_authentication(): void
    {
        $this->seed(ServiceCategorySeeder::class);
        $category = ServiceCategory::query()->firstOrFail();

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        $business = BusinessProfile::create([
            'user_id' => $umkm->id,
            'business_name' => 'Batik Arunika',
            'location' => 'Solo',
        ]);

        $freelancer = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);
        $professional = ProfessionalProfile::create([
            'user_id' => $freelancer->id,
            'handle' => 'budidesign',
            'title' => 'Graphic Designer',
        ]);
        $professional->services()->create([
            'service_category_id' => $category->id,
            'title' => 'Desain Logo',
            'active' => true,
        ]);
        $professional->services()->create([
            'service_category_id' => $category->id,
            'title' => 'Layanan Nonaktif',
            'active' => false,
        ]);
        $professional->portfolios()->create([
            'title' => 'Proyek Kopi Lereng',
        ]);

        $this->getJson("/api/businesses/{$business->id}")
            ->assertOk()
            ->assertJsonPath('profile.business_name', 'Batik Arunika')
            ->assertJsonPath('profile.location', 'Solo');

        $this->getJson("/api/professionals/{$professional->id}")
            ->assertOk()
            ->assertJsonPath('profile.name', 'Budi Santoso')
            ->assertJsonPath('profile.handle', 'budidesign')
            ->assertJsonCount(1, 'profile.services')
            ->assertJsonPath('profile.services.0.title', 'Desain Logo')
            ->assertJsonCount(1, 'profile.portfolios');
    }

    public function test_umkm_can_create_and_update_business_profile(): void
    {
        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        Sanctum::actingAs($umkm);

        $this->getJson('/api/profile/business')
            ->assertOk()
            ->assertJsonPath('profile', null);

        $payload = [
            'business_name' => 'Kopi Lereng',
            'owner_name' => 'Rina Pratiwi',
            'category' => 'Makanan & Minuman',
            'established_year' => 2021,
            'location' => 'Bandung, Jawa Barat',
            'employee_count' => '2-5 orang',
            'description' => 'Kedai kopi dan minuman lokal.',
            'main_product' => 'Kopi dan minuman lokal',
            'target_customers' => 'Anak muda dan profesional',
            'sales_area' => 'Kota/Kabupaten',
            'product_count' => 2,
            'products' => [
                ['name' => 'Kopi Susu Gula Aren', 'price' => 'Rp18.000', 'category' => 'Minuman', 'status' => 'Aktif'],
            ],
            'digital_channels' => [
                ['name' => 'Instagram', 'status' => 'Aktif'],
            ],
            'legalities' => [
                ['name' => 'NIB', 'status' => 'Sudah memiliki'],
            ],
            'goals' => ['Meningkatkan penjualan', 'Memperkuat branding'],
            'target_statement' => 'Meningkatkan penjualan dan memperkuat branding.',
        ];

        $this->putJson('/api/profile/business', $payload)
            ->assertOk()
            ->assertJsonPath('profile.business_name', 'Kopi Lereng')
            ->assertJsonPath('profile.products.0.name', 'Kopi Susu Gula Aren')
            ->assertJsonPath('profile.digital_channels.0.status', 'Aktif')
            ->assertJsonPath('profile.goals.1', 'Memperkuat branding');

        $this->assertDatabaseHas('business_profiles', [
            'user_id' => $umkm->id,
            'business_name' => 'Kopi Lereng',
            'location' => 'Bandung, Jawa Barat',
        ]);

        $this->putJson('/api/profile/business', ['location' => 'Jakarta'])
            ->assertOk()
            ->assertJsonPath('profile.business_name', 'Kopi Lereng')
            ->assertJsonPath('profile.location', 'Jakarta');

        $this->assertDatabaseHas('business_profiles', [
            'user_id' => $umkm->id,
            'business_name' => 'Kopi Lereng',
            'location' => 'Jakarta',
        ]);
    }

    public function test_business_profile_requires_a_name_on_first_save(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_UMKM]));

        $this->putJson('/api/profile/business', ['location' => 'Bandung'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('business_name');
    }

    public function test_roles_are_restricted_to_their_own_profile(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_FREELANCER]));

        $this->getJson('/api/profile/business')->assertForbidden();
        $this->putJson('/api/profile/business', ['business_name' => 'Tidak boleh'])->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_UMKM]));

        $this->getJson('/api/profile/professional')->assertForbidden();
        $this->putJson('/api/profile/professional', ['title' => 'Tidak boleh'])->assertForbidden();
    }

    public function test_freelancer_can_create_profile_with_services_and_portfolios(): void
    {
        $this->seed(ServiceCategorySeeder::class);
        $category = ServiceCategory::query()->firstOrFail();

        $freelancer = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);

        Sanctum::actingAs($freelancer);

        $this->getJson('/api/profile/professional')
            ->assertOk()
            ->assertJsonPath('profile', null)
            ->assertJsonPath('user.name', 'Budi Santoso');

        $response = $this->putJson('/api/profile/professional', [
            'name' => 'Budi Santoso Baru',
            'handle' => '@budidesign',
            'title' => 'Graphic Designer',
            'location' => 'Jakarta',
            'bio' => 'Membantu UMKM membangun identitas visual.',
            'experience' => 'Lima tahun menangani proyek branding.',
            'skills' => ['Branding', 'Desain Logo'],
            'services' => [
                [
                    'service_category_id' => $category->id,
                    'title' => 'Desain Logo',
                    'description' => 'Logo untuk usaha kecil.',
                    'skills' => ['Logo', 'Branding'],
                    'active' => true,
                ],
                [
                    'service_category_id' => $category->id,
                    'title' => 'Brand Guidelines',
                    'description' => 'Panduan visual.',
                    'skills' => [],
                    'active' => false,
                ],
            ],
            'portfolios' => [
                [
                    'title' => 'Proyek Kopi Lereng',
                    'description' => 'Identitas visual kedai kopi.',
                    'url' => 'https://example.com/proyek',
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('profile.name', 'Budi Santoso Baru')
            ->assertJsonPath('profile.handle', 'budidesign')
            ->assertJsonCount(2, 'profile.services')
            ->assertJsonCount(1, 'profile.portfolios')
            ->assertJsonPath('user.name', 'Budi Santoso Baru');

        $this->assertDatabaseHas('users', [
            'id' => $freelancer->id,
            'name' => 'Budi Santoso Baru',
        ]);

        $profile = ProfessionalProfile::query()->where('user_id', $freelancer->id)->firstOrFail();

        $this->getJson("/api/professionals/{$profile->id}")
            ->assertOk()
            ->assertJsonCount(1, 'profile.services')
            ->assertJsonPath('profile.services.0.title', 'Desain Logo')
            ->assertJsonCount(1, 'profile.portfolios');
    }

    public function test_freelancer_update_syncs_services_and_portfolios(): void
    {
        $this->seed(ServiceCategorySeeder::class);
        $category = ServiceCategory::query()->firstOrFail();

        $freelancer = User::factory()->create(['role' => User::ROLE_FREELANCER]);
        Sanctum::actingAs($freelancer);

        $this->putJson('/api/profile/professional', [
            'name' => $freelancer->name,
            'services' => [
                ['service_category_id' => $category->id, 'title' => 'Layanan A', 'active' => true],
                ['service_category_id' => $category->id, 'title' => 'Layanan B', 'active' => true],
            ],
            'portfolios' => [
                ['title' => 'Portofolio A'],
            ],
        ])->assertOk();

        $profile = ProfessionalProfile::query()->where('user_id', $freelancer->id)->firstOrFail();
        $firstService = $profile->services()->orderBy('id')->firstOrFail();

        $this->putJson('/api/profile/professional', [
            'services' => [
                ['id' => $firstService->id, 'service_category_id' => $category->id, 'title' => 'Layanan A Diperbarui', 'active' => false],
            ],
            'portfolios' => [],
        ])->assertOk()
            ->assertJsonCount(1, 'profile.services')
            ->assertJsonPath('profile.services.0.title', 'Layanan A Diperbarui')
            ->assertJsonCount(0, 'profile.portfolios');

        $this->assertDatabaseMissing('professional_services', ['title' => 'Layanan B']);
        $this->assertDatabaseCount('portfolios', 0);
    }

    public function test_freelancer_cannot_use_another_profiles_service_id(): void
    {
        $this->seed(ServiceCategorySeeder::class);
        $category = ServiceCategory::query()->firstOrFail();

        $owner = User::factory()->create(['role' => User::ROLE_FREELANCER]);
        $other = User::factory()->create(['role' => User::ROLE_FREELANCER]);

        $otherProfile = ProfessionalProfile::create([
            'user_id' => $other->id,
            'title' => 'Desainer',
        ]);
        $otherService = ProfessionalService::create([
            'professional_profile_id' => $otherProfile->id,
            'service_category_id' => $category->id,
            'title' => 'Layanan Orang Lain',
        ]);

        Sanctum::actingAs($owner);

        $this->putJson('/api/profile/professional', [
            'services' => [
                ['id' => $otherService->id, 'service_category_id' => $category->id, 'title' => 'Dicuri'],
            ],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('services.0.id');
    }

    public function test_handle_must_be_unique(): void
    {
        $first = User::factory()->create(['role' => User::ROLE_FREELANCER]);
        ProfessionalProfile::create([
            'user_id' => $first->id,
            'handle' => 'budidesign',
        ]);

        $second = User::factory()->create(['role' => User::ROLE_FREELANCER]);
        Sanctum::actingAs($second);

        $this->putJson('/api/profile/professional', ['handle' => 'budidesign'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('handle');
    }

    public function test_public_professional_profile_is_hidden_for_inactive_users(): void
    {
        $inactive = User::factory()->create([
            'role' => User::ROLE_FREELANCER,
            'status' => User::STATUS_INACTIVE,
        ]);
        $profile = ProfessionalProfile::create([
            'user_id' => $inactive->id,
            'title' => 'Desainer',
        ]);

        $this->getJson("/api/professionals/{$profile->id}")->assertNotFound();
    }

    public function test_public_business_profile_is_hidden_for_inactive_users(): void
    {
        $inactive = User::factory()->create([
            'role' => User::ROLE_UMKM,
            'status' => User::STATUS_INACTIVE,
        ]);
        $profile = BusinessProfile::create([
            'user_id' => $inactive->id,
            'business_name' => 'Usaha Nonaktif',
        ]);

        $this->getJson("/api/businesses/{$profile->id}")->assertNotFound();
    }

    public function test_public_business_profile_and_service_categories(): void
    {
        $this->seed(ServiceCategorySeeder::class);

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        $business = BusinessProfile::create([
            'user_id' => $umkm->id,
            'business_name' => 'Batik Arunika',
            'location' => 'Solo',
        ]);

        $this->getJson("/api/businesses/{$business->id}")
            ->assertOk()
            ->assertJsonPath('profile.business_name', 'Batik Arunika')
            ->assertJsonPath('profile.location', 'Solo');

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_FREELANCER]));

        $this->getJson('/api/service-categories')
            ->assertOk()
            ->assertJsonCount(9, 'categories');

        ServiceCategory::query()->firstOrFail()->update(['active' => false]);

        $this->getJson('/api/service-categories')
            ->assertOk()
            ->assertJsonCount(8, 'categories');
    }
}
