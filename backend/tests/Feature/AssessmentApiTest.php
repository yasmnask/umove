<?php

namespace Tests\Feature;

use App\Models\Assessment;
use App\Models\AssessmentIndicator;
use App\Models\User;
use Database\Seeders\AssessmentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AssessmentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_assessment_endpoints_require_authentication(): void
    {
        foreach ([
            ['get', '/api/assessment/indicators'],
            ['get', '/api/assessments/current'],
            ['post', '/api/assessments'],
            ['get', '/api/assessments/1'],
            ['patch', '/api/assessments/1/answers'],
            ['post', '/api/assessments/1/submit'],
        ] as [$method, $uri]) {
            $this->{$method.'Json'}($uri)->assertUnauthorized();
        }
    }

    public function test_freelancer_and_admin_cannot_access_umkm_assessment(): void
    {
        foreach ([User::ROLE_FREELANCER, User::ROLE_ADMIN] as $role) {
            Sanctum::actingAs(User::factory()->create(['role' => $role]));

            $this->getJson('/api/assessment/indicators')->assertForbidden();
            $this->getJson('/api/assessments/current')->assertForbidden();
            $this->postJson('/api/assessments')->assertForbidden();
        }
    }

    public function test_indicators_endpoint_returns_seven_dimensions_and_baseline_indicators(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());

        $response = $this->getJson('/api/assessment/indicators')
            ->assertOk()
            ->assertJsonPath('meta.baseline', true)
            ->assertJsonPath('meta.total_dimensions', 7)
            ->assertJsonPath('meta.total_indicators', 28)
            ->assertJsonCount(7, 'dimensions');

        $dimensions = collect($response->json('dimensions'));
        $keuangan = $dimensions->firstWhere('slug', 'keuangan');

        $this->assertSame(0, $keuangan['indicators_count'] ?? count($keuangan['indicators']));
        $this->assertSame(28, $dimensions->sum(fn (array $dimension) => count($dimension['indicators'])));
        $this->assertSame('needs-validation', $dimensions->flatMap(fn (array $dimension) => $dimension['indicators'])->first()['validation_status']);
    }

    public function test_umkm_can_create_assessment_draft_and_resume_same_draft(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());

        $first = $this->postJson('/api/assessments')
            ->assertCreated()
            ->assertJsonPath('assessment.status', Assessment::STATUS_DRAFT)
            ->assertJsonPath('progress.answered', 0)
            ->assertJsonPath('progress.required', 28);

        $second = $this->postJson('/api/assessments')
            ->assertOk()
            ->assertJsonPath('assessment.id', $first->json('assessment.id'));

        $this->assertSame($first->json('assessment.id'), $second->json('assessment.id'));
        $this->assertDatabaseCount('assessments', 1);
    }

    public function test_current_assessment_returns_null_when_none_exists(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());

        $this->getJson('/api/assessments/current')
            ->assertOk()
            ->assertJsonPath('assessment', null)
            ->assertJsonPath('progress.answered', 0);
    }

    public function test_umkm_can_save_and_retrieve_answers(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());
        $assessmentId = $this->postJson('/api/assessments')->json('assessment.id');

        $single = AssessmentIndicator::where('type', 'single')->firstOrFail();
        $multiple = AssessmentIndicator::where('type', 'multiple')->firstOrFail();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [
                ['indicator_id' => $single->id, 'answer' => $single->options[0]],
                ['indicator_id' => $multiple->id, 'answer' => [$multiple->options[0], $multiple->options[1]]],
            ],
        ])->assertOk()
            ->assertJsonPath('progress.answered', 2)
            ->assertJsonCount(2, 'assessment.answers');

        $this->assertDatabaseCount('assessment_answers', 2);

        $this->getJson("/api/assessments/{$assessmentId}")
            ->assertOk()
            ->assertJsonFragment(['indicator_id' => $single->id, 'answer' => $single->options[0]])
            ->assertJsonFragment(['indicator_id' => $multiple->id, 'answer' => [$multiple->options[0], $multiple->options[1]]]);
    }

    public function test_saving_answer_upserts_and_null_clears_answer(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());
        $assessmentId = $this->postJson('/api/assessments')->json('assessment.id');
        $indicator = AssessmentIndicator::where('type', 'single')->firstOrFail();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", ['answers' => []])
            ->assertOk()
            ->assertJsonPath('progress.answered', 0);

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $indicator->id, 'answer' => $indicator->options[0]]],
        ])->assertOk();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $indicator->id, 'answer' => $indicator->options[1]]],
        ])->assertOk()
            ->assertJsonCount(1, 'assessment.answers')
            ->assertJsonFragment(['indicator_id' => $indicator->id, 'answer' => $indicator->options[1]]);

        $this->assertDatabaseCount('assessment_answers', 1);

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $indicator->id, 'answer' => null]],
        ])->assertOk()
            ->assertJsonCount(0, 'assessment.answers')
            ->assertJsonPath('progress.answered', 0);

        $this->assertDatabaseCount('assessment_answers', 0);
    }

    public function test_answer_validation_rejects_invalid_values_and_unknown_indicators(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());
        $assessmentId = $this->postJson('/api/assessments')->json('assessment.id');
        $single = AssessmentIndicator::where('type', 'single')->firstOrFail();
        $multiple = AssessmentIndicator::where('type', 'multiple')->firstOrFail();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $single->id, 'answer' => 'Pilihan tidak ada']],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('answers.0.answer');

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $multiple->id, 'answer' => $multiple->options[0]]],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('answers.0.answer');

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => 999999, 'answer' => 'Apa saja']],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('answers.0.indicator_id');

        $this->assertDatabaseCount('assessment_answers', 0);
    }

    public function test_umkm_cannot_access_another_users_assessment(): void
    {
        $this->seed(AssessmentSeeder::class);
        $owner = $this->umkm();
        $other = $this->umkm();
        $assessment = Assessment::create(['user_id' => $owner->id, 'status' => Assessment::STATUS_DRAFT]);

        Sanctum::actingAs($other);

        $this->getJson("/api/assessments/{$assessment->id}")->assertForbidden();
        $this->patchJson("/api/assessments/{$assessment->id}/answers", ['answers' => []])->assertForbidden();
        $this->postJson("/api/assessments/{$assessment->id}/submit")->assertForbidden();
    }

    public function test_submit_requires_all_required_answers(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());
        $assessmentId = $this->postJson('/api/assessments')->json('assessment.id');
        $indicator = AssessmentIndicator::where('type', 'single')->firstOrFail();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $indicator->id, 'answer' => $indicator->options[0]]],
        ])->assertOk();

        $this->postJson("/api/assessments/{$assessmentId}/submit")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('answers');

        $this->assertDatabaseHas('assessments', [
            'id' => $assessmentId,
            'status' => Assessment::STATUS_DRAFT,
            'submitted_at' => null,
        ]);
    }

    public function test_submit_marks_assessment_submitted_and_prevents_further_edits(): void
    {
        $this->seed(AssessmentSeeder::class);
        Sanctum::actingAs($this->umkm());
        $assessmentId = $this->postJson('/api/assessments')->json('assessment.id');

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => $this->allIndicatorAnswers(),
        ])->assertOk()
            ->assertJsonPath('progress.answered', 28);

        $this->postJson("/api/assessments/{$assessmentId}/submit")
            ->assertOk()
            ->assertJsonPath('assessment.status', Assessment::STATUS_SUBMITTED)
            ->assertJsonPath('assessment.submitted_at', fn ($value) => $value !== null);

        $indicator = AssessmentIndicator::where('type', 'single')->firstOrFail();

        $this->patchJson("/api/assessments/{$assessmentId}/answers", [
            'answers' => [['indicator_id' => $indicator->id, 'answer' => $indicator->options[0]]],
        ])->assertConflict();

        $this->postJson('/api/assessments')
            ->assertCreated()
            ->assertJsonPath('assessment.status', Assessment::STATUS_DRAFT);

        $this->assertDatabaseCount('assessments', 2);
    }

    private function umkm(): User
    {
        return User::factory()->create(['role' => User::ROLE_UMKM, 'status' => User::STATUS_ACTIVE]);
    }

    /**
     * @return array<int, array{indicator_id: int, answer: string|array<int, string>}>
     */
    private function allIndicatorAnswers(): array
    {
        return AssessmentIndicator::query()
            ->orderBy('id')
            ->get()
            ->map(fn (AssessmentIndicator $indicator) => [
                'indicator_id' => $indicator->id,
                'answer' => $indicator->type === 'multiple' ? [$indicator->options[0]] : $indicator->options[0],
            ])
            ->all();
    }
}
