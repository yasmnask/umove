<?php

namespace Tests\Feature;

use App\Models\BusinessProfile;
use App\Models\Post;
use App\Models\ProfessionalProfile;
use App\Models\ServiceCategory;
use App\Models\User;
use Database\Seeders\ServiceCategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PostApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_post_endpoints_require_authentication(): void
    {
        foreach ([
            '/api/posts',
            '/api/posts/1',
            '/api/professionals',
        ] as $uri) {
            $this->getJson($uri)->assertUnauthorized();
        }

        $this->postJson('/api/posts', [])->assertUnauthorized();
        $this->putJson('/api/posts/1', [])->assertUnauthorized();
        $this->deleteJson('/api/posts/1')->assertUnauthorized();
    }

    public function test_umkm_can_create_need_post_with_derived_category_and_clean_skills(): void
    {
        $category = $this->category('branding');

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        BusinessProfile::create([
            'user_id' => $umkm->id,
            'business_name' => 'Kopi Lereng',
            'location' => 'Bandung',
        ]);

        Sanctum::actingAs($umkm);

        $response = $this->postJson('/api/posts', [
            'type' => Post::TYPE_NEED,
            'title' => 'Butuh desain logo',
            'body' => 'Kami membutuhkan logo untuk kedai kopi lokal.',
            'service_category_id' => $category->id,
            'skills' => ['Branding', ' Desain Logo ', 'desain logo', '', 'Copywriting'],
            'budget' => 'Rp1.000.000',
            'deadline' => '30 hari',
            'mode' => Post::MODE_REMOTE,
        ]);

        $response->assertCreated()
            ->assertJsonPath('post.category', 'Branding')
            ->assertJsonPath('post.service_category.name', 'Branding')
            ->assertJsonPath('post.author.name', $umkm->name)
            ->assertJsonPath('post.author.location', 'Bandung')
            ->assertJsonPath('post.author.headline', 'Kopi Lereng')
            ->assertJsonPath('post.can_manage', true)
            ->assertJsonCount(2, 'post.skills')
            ->assertJsonPath('post.skills.0', 'Desain Logo')
            ->assertJsonPath('post.skills.1', 'Copywriting');

        $this->assertDatabaseHas('posts', [
            'user_id' => $umkm->id,
            'type' => Post::TYPE_NEED,
            'category' => 'Branding',
            'service_category_id' => $category->id,
        ]);
    }

    public function test_freelancer_can_create_service_and_role_types_are_restricted(): void
    {
        $category = $this->category('desain');

        $freelancer = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);
        ProfessionalProfile::create([
            'user_id' => $freelancer->id,
            'handle' => 'budidesign',
            'title' => 'Graphic Designer',
            'location' => 'Jakarta',
        ]);

        Sanctum::actingAs($freelancer);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_SERVICE,
            'title' => 'Jasa desain identitas visual',
            'body' => 'Membantu UMKM membangun identitas visual yang konsisten.',
            'service_category_id' => $category->id,
            'skills' => ['Logo', 'Brand Guidelines'],
        ])->assertCreated()
            ->assertJsonPath('post.author.handle', 'budidesign')
            ->assertJsonPath('post.author.headline', 'Graphic Designer')
            ->assertJsonPath('post.author.location', 'Jakarta');

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_NEED,
            'title' => 'Tidak boleh',
            'body' => 'Freelancer tidak boleh membuat kebutuhan.',
            'service_category_id' => $category->id,
        ])->assertUnprocessable()->assertJsonValidationErrors('type');

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        Sanctum::actingAs($umkm);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_SERVICE,
            'title' => 'Tidak boleh',
            'body' => 'UMKM tidak boleh membuat layanan.',
            'service_category_id' => $category->id,
        ])->assertUnprocessable()->assertJsonValidationErrors('type');
    }

    public function test_need_and_service_require_an_active_category(): void
    {
        $category = $this->category('branding');
        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        Sanctum::actingAs($umkm);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_NEED,
            'title' => 'Butuh bantuan',
            'body' => 'Butuh bantuan branding.',
        ])->assertUnprocessable()->assertJsonValidationErrors('service_category_id');

        $category->update(['active' => false]);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_NEED,
            'title' => 'Butuh bantuan',
            'body' => 'Butuh bantuan branding.',
            'service_category_id' => $category->id,
        ])->assertUnprocessable()->assertJsonValidationErrors('service_category_id');
    }

    public function test_post_validation_limits_are_enforced(): void
    {
        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        Sanctum::actingAs($umkm);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_INFO,
            'mode' => 'dari-rumah',
            'skills' => array_fill(0, 21, 'Skill'),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'body', 'mode', 'skills']);

        $this->postJson('/api/posts', [
            'type' => Post::TYPE_INFO,
            'title' => 'Judul',
            'body' => 'Isi',
            'skills' => [str_repeat('a', 51)],
        ])->assertUnprocessable()->assertJsonValidationErrors('skills.0');
    }

    public function test_feed_supports_search_type_category_and_pagination(): void
    {
        $branding = $this->category('branding');
        $desain = $this->category('desain');

        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        BusinessProfile::create([
            'user_id' => $umkm->id,
            'business_name' => 'Kopi Lereng',
        ]);

        $freelancer = User::factory()->create([
            'name' => 'Budi Santoso',
            'role' => User::ROLE_FREELANCER,
        ]);
        ProfessionalProfile::create([
            'user_id' => $freelancer->id,
            'title' => 'Graphic Designer',
        ]);

        Post::factory()->create([
            'user_id' => $umkm->id,
            'type' => Post::TYPE_NEED,
            'title' => 'Butuh logo kedai',
            'body' => 'Mencari desainer logo.',
            'category' => $branding->name,
            'service_category_id' => $branding->id,
        ]);
        Post::factory()->create([
            'user_id' => $umkm->id,
            'type' => Post::TYPE_INFO,
            'title' => 'Tips promosi',
            'body' => 'Bagikan tips promosi untuk UMKM.',
        ]);
        Post::factory()->create([
            'user_id' => $freelancer->id,
            'type' => Post::TYPE_SERVICE,
            'title' => 'Jasa desain',
            'body' => 'Menerima proyek desain.',
            'category' => $desain->name,
            'service_category_id' => $desain->id,
        ]);

        Sanctum::actingAs($umkm);

        $this->getJson('/api/posts?q=logo')
            ->assertOk()
            ->assertJsonCount(1, 'posts')
            ->assertJsonPath('posts.0.title', 'Butuh logo kedai');

        $this->getJson('/api/posts?q=Kopi')
            ->assertOk()
            ->assertJsonCount(2, 'posts');

        $this->getJson('/api/posts?type=service')
            ->assertOk()
            ->assertJsonCount(1, 'posts')
            ->assertJsonPath('posts.0.title', 'Jasa desain');

        $this->getJson("/api/posts?service_category_id={$branding->id}")
            ->assertOk()
            ->assertJsonCount(1, 'posts')
            ->assertJsonPath('posts.0.title', 'Butuh logo kedai');

        $this->getJson('/api/posts?per_page=2')
            ->assertOk()
            ->assertJsonCount(2, 'posts')
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonPath('meta.total', 3);
    }

    public function test_owner_can_update_and_delete_post_but_other_users_cannot(): void
    {
        $branding = $this->category('branding');
        $desain = $this->category('desain');

        $owner = User::factory()->create(['role' => User::ROLE_UMKM]);
        $other = User::factory()->create(['role' => User::ROLE_UMKM]);
        $post = Post::factory()->create([
            'user_id' => $owner->id,
            'type' => Post::TYPE_NEED,
            'title' => 'Butuh logo',
            'body' => 'Butuh logo untuk usaha.',
            'category' => $branding->name,
            'service_category_id' => $branding->id,
            'skills' => ['Desain'],
        ]);

        Sanctum::actingAs($other);

        $this->putJson("/api/posts/{$post->id}", ['title' => 'Diubah orang lain'])
            ->assertForbidden();

        $this->deleteJson("/api/posts/{$post->id}")->assertForbidden();

        Sanctum::actingAs($owner);

        $this->putJson("/api/posts/{$post->id}", [
            'title' => 'Butuh desain logo',
            'service_category_id' => $desain->id,
            'skills' => ['Desain', 'Logo', 'desain'],
        ])->assertOk()
            ->assertJsonPath('post.title', 'Butuh desain logo')
            ->assertJsonPath('post.category', 'Desain')
            ->assertJsonPath('post.service_category.name', 'Desain')
            ->assertJsonCount(1, 'post.skills')
            ->assertJsonPath('post.skills.0', 'Logo');

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'category' => 'Desain',
            'service_category_id' => $desain->id,
        ]);

        $this->deleteJson("/api/posts/{$post->id}")->assertOk();
        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    public function test_show_returns_a_single_post(): void
    {
        $umkm = User::factory()->create(['role' => User::ROLE_UMKM]);
        $post = Post::factory()->create([
            'user_id' => $umkm->id,
            'type' => Post::TYPE_INFO,
            'title' => 'Info usaha',
            'body' => 'Informasi untuk jaringan.',
        ]);

        Sanctum::actingAs($umkm);

        $this->getJson("/api/posts/{$post->id}")
            ->assertOk()
            ->assertJsonPath('post.id', $post->id)
            ->assertJsonPath('post.title', 'Info usaha')
            ->assertJsonPath('post.can_manage', true);
    }

    private function category(string $slug): ServiceCategory
    {
        $this->seed(ServiceCategorySeeder::class);

        return ServiceCategory::query()->where('slug', $slug)->firstOrFail();
    }
}
