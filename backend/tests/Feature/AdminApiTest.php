<?php

namespace Tests\Feature;

use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\AssessmentSeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_endpoints_require_authentication(): void
    {
        foreach ([
            '/api/admin/overview',
            '/api/admin/users',
            '/api/admin/service-categories',
            '/api/admin/assessment',
            '/api/admin/recommendations',
        ] as $uri) {
            $this->getJson($uri)->assertUnauthorized();
        }
    }

    public function test_non_admin_cannot_access_admin_endpoints(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_UMKM]));

        $this->getJson('/api/admin/overview')->assertForbidden();
    }

    public function test_overview_returns_platform_counts(): void
    {
        $this->seed(DatabaseSeeder::class);
        User::factory()->create(['role' => User::ROLE_UMKM]);
        User::factory()->create(['role' => User::ROLE_FREELANCER]);

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->getJson('/api/admin/overview')
            ->assertOk()
            ->assertJsonPath('users.total', 4)
            ->assertJsonPath('users.admin', 2)
            ->assertJsonPath('users.umkm', 1)
            ->assertJsonPath('users.freelancer', 1)
            ->assertJsonPath('indicators.total', 28)
            ->assertJsonPath('indicators.needs_validation', 28)
            ->assertJsonPath('indicators.validated', 0)
            ->assertJsonPath('dimensions.total', 7)
            ->assertJsonPath('dimensions.without_indicators', 1)
            ->assertJsonPath('rules.total', 0)
            ->assertJsonPath('rules.validated_enabled', 0)
            ->assertJsonPath('categories.total', 9)
            ->assertJsonPath('assessments.total', 0);
    }

    public function test_admin_can_list_and_filter_users(): void
    {
        $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
        User::factory()->create(['name' => 'Rina Pratiwi', 'role' => User::ROLE_UMKM]);
        User::factory()->create(['name' => 'Budi Santoso', 'role' => User::ROLE_FREELANCER]);

        Sanctum::actingAs($admin);

        $this->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonCount(3, 'users');

        $this->getJson('/api/admin/users?role=umkm')
            ->assertOk()
            ->assertJsonCount(1, 'users')
            ->assertJsonPath('users.0.name', 'Rina Pratiwi');

        $this->getJson('/api/admin/users?q=Budi')
            ->assertOk()
            ->assertJsonCount(1, 'users')
            ->assertJsonPath('users.0.name', 'Budi Santoso');
    }

    public function test_admin_can_create_umkm_user(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->postJson('/api/admin/users', [
            'name' => 'Rina Pratiwi',
            'email' => 'rina@example.test',
            'password' => 'password123',
            'role' => User::ROLE_UMKM,
        ])->assertCreated()
            ->assertJsonPath('user.role', User::ROLE_UMKM)
            ->assertJsonPath('user.status', User::STATUS_ACTIVE)
            ->assertJsonMissingPath('user.password');

        $user = User::where('email', 'rina@example.test')->firstOrFail();

        $this->assertTrue(Hash::check('password123', $user->password));
    }

    public function test_admin_cannot_create_admin_user(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->postJson('/api/admin/users', [
            'name' => 'Admin Baru',
            'email' => 'admin-baru@example.test',
            'password' => 'password123',
            'role' => User::ROLE_ADMIN,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('role');

        $this->assertDatabaseMissing('users', ['email' => 'admin-baru@example.test']);
    }

    public function test_admin_can_update_user_and_revoke_tokens_on_deactivation(): void
    {
        $user = User::factory()->create(['role' => User::ROLE_UMKM]);
        $user->createToken('auth-token');

        $this->assertDatabaseCount('personal_access_tokens', 1);

        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->patchJson("/api/admin/users/{$user->id}", [
            'name' => 'Nama Baru',
            'status' => User::STATUS_INACTIVE,
        ])->assertOk()
            ->assertJsonPath('user.name', 'Nama Baru')
            ->assertJsonPath('user.status', User::STATUS_INACTIVE);

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_account_cannot_be_updated(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $otherAdmin = User::factory()->create(['role' => User::ROLE_ADMIN]);

        $this->patchJson("/api/admin/users/{$otherAdmin->id}", [
            'name' => 'Diubah',
        ])->assertForbidden();

        $this->assertDatabaseHas('users', [
            'id' => $otherAdmin->id,
            'name' => $otherAdmin->name,
        ]);
    }

    public function test_admin_can_list_categories_with_usage(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $category = ServiceCategory::create([
            'slug' => 'desain',
            'name' => 'Desain',
            'active' => true,
            'sort_order' => 1,
        ]);

        DB::table('posts')->insert([
            'user_id' => User::factory()->create()->id,
            'type' => 'need',
            'title' => 'Butuh desain logo',
            'body' => 'Deskripsi',
            'service_category_id' => $category->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->getJson('/api/admin/service-categories')
            ->assertOk()
            ->assertJsonCount(1, 'categories')
            ->assertJsonPath('categories.0.slug', 'desain')
            ->assertJsonPath('categories.0.usage.posts', 1);
    }

    public function test_admin_can_create_update_and_delete_unused_category(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $created = $this->postJson('/api/admin/service-categories', [
            'name' => 'Fotografi Produk',
        ])->assertCreated()
            ->assertJsonPath('category.slug', 'fotografi-produk')
            ->assertJsonPath('category.active', true);

        $id = $created->json('category.id');

        $this->patchJson("/api/admin/service-categories/{$id}", [
            'name' => 'Fotografi Produk',
            'active' => false,
        ])->assertOk()
            ->assertJsonPath('category.active', false);

        $this->deleteJson("/api/admin/service-categories/{$id}")
            ->assertOk();

        $this->assertDatabaseMissing('service_categories', ['id' => $id]);
    }

    public function test_category_delete_is_blocked_when_used(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));
        $category = ServiceCategory::create([
            'slug' => 'desain',
            'name' => 'Desain',
            'active' => true,
            'sort_order' => 1,
        ]);

        DB::table('posts')->insert([
            'user_id' => $user->id,
            'type' => 'need',
            'title' => 'Butuh desain logo',
            'body' => 'Deskripsi',
            'service_category_id' => $category->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->deleteJson("/api/admin/service-categories/{$category->id}")
            ->assertConflict();

        $this->assertDatabaseHas('service_categories', ['id' => $category->id]);
    }

    public function test_assessment_endpoint_returns_baseline_dimensions(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $response = $this->getJson('/api/admin/assessment')
            ->assertOk()
            ->assertJsonPath('meta.baseline', true)
            ->assertJsonPath('meta.keuangan_empty', true)
            ->assertJsonCount(7, 'dimensions');

        $this->assertSame(28, collect($response->json('dimensions'))->sum('indicators_count'));
    }

    public function test_recommendations_endpoint_is_empty_and_explains_reason(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->getJson('/api/admin/recommendations')
            ->assertOk()
            ->assertJsonCount(0, 'rules')
            ->assertJsonPath('meta.message', 'Belum ada aturan rekomendasi tervalidasi.')
            ->assertJsonStructure(['rules', 'meta' => ['message', 'reason']]);
    }
}
