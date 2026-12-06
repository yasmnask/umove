<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_umkm_user_and_returns_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Rina Pratiwi',
            'email' => 'rina@example.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'umkm',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.role', 'umkm')
            ->assertJsonPath('user.status', 'active')
            ->assertJsonStructure(['message', 'token', 'user' => ['id', 'name', 'email', 'role', 'status']]);

        $this->assertDatabaseHas('users', [
            'email' => 'rina@example.test',
            'role' => 'umkm',
            'status' => 'active',
        ]);
    }

    public function test_register_rejects_admin_role(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Penyusup',
            'email' => 'admin-baru@example.test',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'admin',
        ])->assertStatus(422)->assertJsonValidationErrors('role');

        $this->assertDatabaseMissing('users', ['email' => 'admin-baru@example.test']);
    }

    public function test_login_returns_token_for_active_user(): void
    {
        $user = User::factory()->create([
            'email' => 'login@example.test',
            'password' => 'password123',
            'role' => 'freelancer',
            'status' => 'active',
        ]);

        $this->postJson('/api/login', [
            'email' => 'login@example.test',
            'password' => 'password123',
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.role', 'freelancer')
            ->assertJsonStructure(['message', 'token', 'user']);
    }

    public function test_login_rejects_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'salah@example.test',
            'password' => 'password123',
        ]);

        $this->postJson('/api/login', [
            'email' => 'salah@example.test',
            'password' => 'password-salah',
        ])->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_login_rejects_inactive_user(): void
    {
        User::factory()->create([
            'email' => 'nonaktif@example.test',
            'password' => 'password123',
            'status' => 'inactive',
        ]);

        $this->postJson('/api/login', [
            'email' => 'nonaktif@example.test',
            'password' => 'password123',
        ])->assertForbidden();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_login_issues_token_with_expiration(): void
    {
        User::factory()->create([
            'email' => 'expiry@example.test',
            'password' => 'password123',
            'status' => 'active',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'expiry@example.test',
            'password' => 'password123',
        ])->assertOk();

        $plainTextToken = $response->json('token');
        $token = PersonalAccessToken::query()->first();

        $this->assertNotNull($token);
        $this->assertGreaterThan(0, (int) config('sanctum.expiration'));

        $token->forceFill([
            'created_at' => now()->subMinutes((int) config('sanctum.expiration') + 1),
        ])->save();

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$plainTextToken)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_login_is_rate_limited_after_repeated_failures(): void
    {
        User::factory()->create([
            'email' => 'throttle@example.test',
            'password' => 'password123',
            'status' => 'active',
        ]);

        for ($attempt = 0; $attempt < 6; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'throttle@example.test',
                'password' => 'password-salah',
            ])->assertStatus(422);
        }

        $this->postJson('/api/login', [
            'email' => 'throttle@example.test',
            'password' => 'password-salah',
        ])->assertStatus(429);
    }

    public function test_me_requires_valid_token(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_me_returns_authenticated_user(): void
    {
        $user = User::factory()->create(['role' => 'umkm']);
        Sanctum::actingAs($user);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', $user->email);
    }

    public function test_logout_revokes_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('auth-token')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->getJson('/api/me')
            ->assertUnauthorized();
    }

    public function test_role_middleware_blocks_non_admin(): void
    {
        Route::middleware(['auth:sanctum', 'role:admin'])
            ->get('/api/test/admin-only', fn () => response()->json(['ok' => true]));

        $user = User::factory()->create(['role' => 'umkm']);
        Sanctum::actingAs($user);

        $this->getJson('/api/test/admin-only')->assertForbidden();
    }

    public function test_role_middleware_allows_admin(): void
    {
        Route::middleware(['auth:sanctum', 'role:admin'])
            ->get('/api/test/admin-only', fn () => response()->json(['ok' => true]));

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->getJson('/api/test/admin-only')->assertOk()->assertJsonPath('ok', true);
    }
}
