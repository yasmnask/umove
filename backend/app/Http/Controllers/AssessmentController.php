<?php

namespace App\Http\Controllers;

use App\Models\Assessment;
use App\Models\AssessmentDimension;
use App\Models\AssessmentIndicator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssessmentController extends Controller
{
    public function indicators(): JsonResponse
    {
        $dimensions = AssessmentDimension::query()
            ->with('indicators')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (AssessmentDimension $dimension) => [
                'id' => $dimension->id,
                'slug' => $dimension->slug,
                'label' => $dimension->label,
                'status' => $dimension->status,
                'sort_order' => $dimension->sort_order,
                'indicators' => $dimension->indicators->map(fn (AssessmentIndicator $indicator) => [
                    'id' => $indicator->id,
                    'slug' => $indicator->slug,
                    'question' => $indicator->question,
                    'type' => $indicator->type,
                    'options' => $indicator->options,
                    'required' => $indicator->required,
                    'validation_status' => $indicator->validation_status,
                    'sort_order' => $indicator->sort_order,
                ])->values(),
            ])
            ->values();

        return response()->json([
            'dimensions' => $dimensions,
            'meta' => [
                'baseline' => true,
                'total_dimensions' => $dimensions->count(),
                'total_indicators' => AssessmentIndicator::count(),
                'message' => 'Indikator assessment baseline ditampilkan apa adanya. Formula skor, prioritas, dan rekomendasi belum ditetapkan.',
            ],
        ]);
    }

    public function current(Request $request): JsonResponse
    {
        $assessment = Assessment::query()
            ->where('user_id', $request->user()->id)
            ->latest('id')
            ->first();

        return response()->json($this->sessionPayload($assessment));
    }

    public function store(Request $request): JsonResponse
    {
        $assessment = Assessment::query()
            ->where('user_id', $request->user()->id)
            ->where('status', Assessment::STATUS_DRAFT)
            ->latest('id')
            ->first();

        $created = false;

        if (! $assessment) {
            $assessment = Assessment::create([
                'user_id' => $request->user()->id,
                'status' => Assessment::STATUS_DRAFT,
            ]);
            $created = true;
        }

        return response()->json($this->sessionPayload($assessment), $created ? 201 : 200);
    }

    public function show(Request $request, Assessment $assessment): JsonResponse
    {
        $this->authorizeOwner($request, $assessment);

        return response()->json($this->sessionPayload($assessment));
    }

    public function saveAnswers(Request $request, Assessment $assessment): JsonResponse
    {
        $this->authorizeOwner($request, $assessment);

        if ($assessment->status !== Assessment::STATUS_DRAFT) {
            return response()->json([
                'message' => 'Jawaban assessment yang sudah dikirim tidak dapat diubah.',
            ], 409);
        }

        $data = $request->validate([
            'answers' => ['present', 'array'],
            'answers.*.indicator_id' => ['required', 'integer', 'distinct'],
            'answers.*.answer' => ['present', 'nullable'],
        ], [
            'answers.present' => 'Daftar jawaban wajib dikirim.',
            'answers.array' => 'Format jawaban tidak valid.',
            'answers.*.indicator_id.required' => 'Indikator jawaban wajib diisi.',
            'answers.*.indicator_id.integer' => 'Indikator jawaban tidak valid.',
            'answers.*.indicator_id.distinct' => 'Indikator jawaban tidak boleh duplikat.',
            'answers.*.answer.present' => 'Nilai jawaban wajib disertakan.',
        ]);

        $items = $data['answers'];
        $indicatorIds = collect($items)->pluck('indicator_id')->map(fn ($id) => (int) $id)->all();
        $indicators = AssessmentIndicator::query()->whereIn('id', $indicatorIds)->get()->keyBy('id');
        $errors = [];

        foreach ($items as $index => $item) {
            if (! $indicators->has((int) $item['indicator_id'])) {
                $errors["answers.{$index}.indicator_id"] = ['Indikator assessment tidak ditemukan.'];
            }
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        $normalized = [];

        foreach ($items as $index => $item) {
            $indicator = $indicators->get((int) $item['indicator_id']);

            $normalized[] = [
                'indicator' => $indicator,
                'answer' => $this->normalizeAnswer($indicator, $item['answer'] ?? null, $index),
            ];
        }

        DB::transaction(function () use ($assessment, $normalized): void {
            foreach ($normalized as $item) {
                if ($item['answer'] === null) {
                    $assessment->answers()
                        ->where('assessment_indicator_id', $item['indicator']->id)
                        ->delete();

                    continue;
                }

                $assessment->answers()->updateOrCreate(
                    ['assessment_indicator_id' => $item['indicator']->id],
                    ['answer' => $item['answer']],
                );
            }

            $assessment->touch();
        });

        return response()->json([
            'message' => 'Jawaban berhasil disimpan.',
            ...$this->sessionPayload($assessment->fresh()),
        ]);
    }

    public function submit(Request $request, Assessment $assessment): JsonResponse
    {
        $this->authorizeOwner($request, $assessment);

        if ($assessment->status !== Assessment::STATUS_DRAFT) {
            return response()->json([
                'message' => 'Assessment ini sudah dikirim.',
            ], 409);
        }

        $answers = $assessment->answers()->get()->keyBy('assessment_indicator_id');
        $requiredIndicators = AssessmentIndicator::query()->where('required', true)->get();
        $missing = $requiredIndicators->filter(fn (AssessmentIndicator $indicator) => ! $this->hasAnswer($answers->get($indicator->id)?->answer));

        if ($missing->isNotEmpty()) {
            throw ValidationException::withMessages([
                'answers' => ["Masih ada {$missing->count()} pertanyaan wajib yang belum dijawab."],
            ]);
        }

        $assessment->update([
            'status' => Assessment::STATUS_SUBMITTED,
            'submitted_at' => now(),
        ]);

        return response()->json([
            'message' => 'Assessment berhasil dikirim.',
            ...$this->sessionPayload($assessment->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function sessionPayload(?Assessment $assessment): array
    {
        $requiredCount = AssessmentIndicator::query()->where('required', true)->count();
        $scoreMeta = [
            'score_available' => false,
            'message' => 'Jawaban assessment tersimpan. Skor, prioritas, dan rekomendasi belum tersedia karena formula dan aturan belum disetujui.',
        ];

        if (! $assessment) {
            return [
                'assessment' => null,
                'progress' => [
                    'answered' => 0,
                    'required' => $requiredCount,
                ],
                'meta' => $scoreMeta,
            ];
        }

        $assessment->loadMissing('answers');
        $answeredCount = $assessment->answers
            ->filter(fn ($answer) => $this->hasAnswer($answer->answer))
            ->count();

        return [
            'assessment' => [
                'id' => $assessment->id,
                'status' => $assessment->status,
                'submitted_at' => $assessment->submitted_at?->toIso8601String(),
                'created_at' => $assessment->created_at?->toIso8601String(),
                'updated_at' => $assessment->updated_at?->toIso8601String(),
                'answers' => $assessment->answers->map(fn ($answer) => [
                    'indicator_id' => $answer->assessment_indicator_id,
                    'answer' => $answer->answer,
                ])->values(),
            ],
            'progress' => [
                'answered' => $answeredCount,
                'required' => $requiredCount,
            ],
            'meta' => $scoreMeta,
        ];
    }

    private function authorizeOwner(Request $request, Assessment $assessment): void
    {
        abort_unless((int) $assessment->user_id === (int) $request->user()->id, 403, 'Anda tidak memiliki akses ke assessment ini.');
    }

    private function normalizeAnswer(AssessmentIndicator $indicator, mixed $answer, int $index): string|array|null
    {
        if ($answer === null) {
            return null;
        }

        if ($indicator->type === 'multiple') {
            if (! is_array($answer)) {
                throw ValidationException::withMessages([
                    "answers.{$index}.answer" => ['Jawaban untuk indikator ini harus berupa daftar pilihan.'],
                ]);
            }

            $values = [];

            foreach ($answer as $value) {
                if (! is_string($value)) {
                    throw ValidationException::withMessages([
                        "answers.{$index}.answer" => ['Setiap pilihan jawaban harus berupa teks.'],
                    ]);
                }

                $value = trim($value);

                if ($value !== '') {
                    $values[] = $value;
                }
            }

            $values = array_values(array_unique($values));

            if ($values === []) {
                return null;
            }

            $invalid = array_diff($values, $indicator->options);

            if ($invalid !== []) {
                throw ValidationException::withMessages([
                    "answers.{$index}.answer" => ['Ada pilihan jawaban yang tidak tersedia pada indikator ini.'],
                ]);
            }

            return $values;
        }

        if (! is_string($answer)) {
            throw ValidationException::withMessages([
                "answers.{$index}.answer" => ['Jawaban untuk indikator ini harus berupa teks.'],
            ]);
        }

        $answer = trim($answer);

        if ($answer === '') {
            return null;
        }

        if (! in_array($answer, $indicator->options, true)) {
            throw ValidationException::withMessages([
                "answers.{$index}.answer" => ['Jawaban tidak tersedia pada indikator ini.'],
            ]);
        }

        return $answer;
    }

    private function hasAnswer(mixed $answer): bool
    {
        if ($answer === null) {
            return false;
        }

        if (is_string($answer)) {
            return trim($answer) !== '';
        }

        if (is_array($answer)) {
            return $answer !== [];
        }

        return true;
    }
}
