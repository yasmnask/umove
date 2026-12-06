<?php

namespace App\Http\Controllers\Profile;

use App\Http\Controllers\Controller;
use App\Models\ProfessionalProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProfessionalProfileController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'service_category_id' => ['nullable', 'integer', 'exists:service_categories,id'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $query = trim((string) ($data['q'] ?? ''));
        $categoryId = $data['service_category_id'] ?? null;
        $perPage = (int) ($data['per_page'] ?? 12);

        $profiles = ProfessionalProfile::query()
            ->where('is_sample', false)
            ->whereHas('user', fn ($user) => $user
                ->where('role', User::ROLE_FREELANCER)
                ->where('status', User::STATUS_ACTIVE))
            ->when($query !== '', function ($builder) use ($query): void {
                $like = '%'.$query.'%';

                $builder->where(function ($search) use ($like): void {
                    $search
                        ->where('title', 'like', $like)
                        ->orWhere('handle', 'like', $like)
                        ->orWhere('location', 'like', $like)
                        ->orWhere('bio', 'like', $like)
                        ->orWhereHas('user', fn ($user) => $user->where('name', 'like', $like))
                        ->orWhereHas('services', fn ($service) => $service
                            ->where('active', true)
                            ->where('title', 'like', $like));
                });
            })
            ->when($categoryId !== null, fn ($builder) => $builder->whereHas('services', fn ($service) => $service
                ->where('active', true)
                ->where('service_category_id', $categoryId)))
            ->with([
                'user',
                'services' => fn ($services) => $services
                    ->where('active', true)
                    ->with('category')
                    ->orderBy('sort_order')
                    ->orderBy('id'),
            ])
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'professionals' => $profiles->getCollection()
                ->map(fn (ProfessionalProfile $profile) => $this->directoryPayload($profile))
                ->values(),
            'meta' => [
                'current_page' => $profiles->currentPage(),
                'last_page' => $profiles->lastPage(),
                'per_page' => $profiles->perPage(),
                'total' => $profiles->total(),
            ],
        ]);
    }

    public function showOwn(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->professionalProfile()->first();

        return response()->json([
            'profile' => $profile ? $this->payload($profile, true) : null,
            'user' => ['name' => $user->name],
        ]);
    }

    public function updateOwn(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->professionalProfile()->first();

        if ($request->has('name')) {
            $request->merge(['name' => trim((string) $request->input('name'))]);
        }

        if ($request->has('handle')) {
            $handle = trim((string) $request->input('handle'));
            $handle = ltrim($handle, '@');
            $request->merge(['handle' => $handle === '' ? null : $handle]);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'handle' => [
                'sometimes',
                'nullable',
                'string',
                'max:50',
                'regex:/^[A-Za-z0-9._-]+$/',
                Rule::unique('professional_profiles', 'handle')->ignore($profile?->id ?? 0),
            ],
            'title' => ['sometimes', 'nullable', 'string', 'max:120'],
            'location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'experience' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'skills' => ['sometimes', 'nullable', 'array', 'max:30'],
            'skills.*' => ['string', 'max:80'],
            'services' => ['sometimes', 'array', 'max:30'],
            'services.*.id' => ['sometimes', 'nullable', 'integer'],
            'services.*.service_category_id' => ['required', 'integer', 'exists:service_categories,id'],
            'services.*.title' => ['required', 'string', 'max:150'],
            'services.*.description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'services.*.skills' => ['sometimes', 'nullable', 'array', 'max:20'],
            'services.*.skills.*' => ['string', 'max:80'],
            'services.*.active' => ['sometimes', 'boolean'],
            'portfolios' => ['sometimes', 'array', 'max:30'],
            'portfolios.*.id' => ['sometimes', 'nullable', 'integer'],
            'portfolios.*.title' => ['required', 'string', 'max:150'],
            'portfolios.*.description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'portfolios.*.url' => ['sometimes', 'nullable', 'url', 'max:2048'],
        ], [
            'name.required' => 'Nama wajib diisi.',
            'handle.regex' => 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
            'handle.unique' => 'Username sudah digunakan.',
            'services.*.service_category_id.required' => 'Kategori layanan wajib dipilih.',
            'services.*.service_category_id.exists' => 'Kategori layanan tidak ditemukan.',
            'services.*.title.required' => 'Judul layanan wajib diisi.',
            'portfolios.*.title.required' => 'Judul portofolio wajib diisi.',
            'portfolios.*.url.url' => 'Tautan portofolio harus berupa URL yang valid.',
        ]);

        $data = $this->normalizeNullable($data, ['handle', 'title', 'location', 'bio', 'experience']);

        $profile = DB::transaction(function () use ($user, $profile, $data): ProfessionalProfile {
            if (array_key_exists('name', $data)) {
                $user->update(['name' => $data['name']]);
            }

            $profileData = [];

            foreach (['handle', 'title', 'location', 'bio', 'experience'] as $field) {
                if (array_key_exists($field, $data)) {
                    $profileData[$field] = $data[$field];
                }
            }

            if (array_key_exists('skills', $data)) {
                $profileData['skills'] = array_values($data['skills'] ?? []);
            }

            if ($profile) {
                $profile->update($profileData);
            } else {
                $profile = $user->professionalProfile()->create($profileData);
            }

            if (array_key_exists('services', $data)) {
                $this->syncServices($profile, $data['services'] ?? []);
            }

            if (array_key_exists('portfolios', $data)) {
                $this->syncPortfolios($profile, $data['portfolios'] ?? []);
            }

            return $profile;
        });

        $profile->refresh();

        return response()->json([
            'message' => 'Profil profesional disimpan.',
            'profile' => $this->payload($profile, true),
            'user' => ['name' => $user->fresh()->name],
        ]);
    }

    public function showPublic(ProfessionalProfile $professionalProfile): JsonResponse
    {
        $professionalProfile->loadMissing('user');

        if ($professionalProfile->user?->status !== User::STATUS_ACTIVE) {
            abort(404);
        }

        return response()->json([
            'profile' => $this->payload($professionalProfile, false),
        ]);
    }

    /**
     * @param  array<int, array<string, mixed>>  $services
     */
    private function syncServices(ProfessionalProfile $profile, array $services): void
    {
        $existing = $profile->services()->get()->keyBy('id');
        $keptIds = [];

        foreach ($services as $index => $item) {
            $id = $item['id'] ?? null;
            $attributes = [
                'service_category_id' => (int) $item['service_category_id'],
                'title' => trim((string) $item['title']),
                'description' => $this->nullableString($item['description'] ?? null),
                'skills' => array_values($item['skills'] ?? []),
                'active' => $item['active'] ?? true,
                'sort_order' => $index,
            ];

            if ($id !== null) {
                $service = $existing->get((int) $id);

                if (! $service) {
                    throw ValidationException::withMessages([
                        "services.{$index}.id" => ['Layanan tidak ditemukan pada profil ini.'],
                    ]);
                }

                $service->update($attributes);
                $keptIds[] = $service->id;

                continue;
            }

            $service = $profile->services()->create($attributes);
            $keptIds[] = $service->id;
        }

        if ($keptIds === []) {
            $profile->services()->delete();

            return;
        }

        $profile->services()->whereNotIn('id', $keptIds)->delete();
    }

    /**
     * @param  array<int, array<string, mixed>>  $portfolios
     */
    private function syncPortfolios(ProfessionalProfile $profile, array $portfolios): void
    {
        $existing = $profile->portfolios()->get()->keyBy('id');
        $keptIds = [];

        foreach ($portfolios as $index => $item) {
            $id = $item['id'] ?? null;
            $attributes = [
                'title' => trim((string) $item['title']),
                'description' => $this->nullableString($item['description'] ?? null),
                'url' => $this->nullableString($item['url'] ?? null),
                'sort_order' => $index,
            ];

            if ($id !== null) {
                $portfolio = $existing->get((int) $id);

                if (! $portfolio) {
                    throw ValidationException::withMessages([
                        "portfolios.{$index}.id" => ['Portofolio tidak ditemukan pada profil ini.'],
                    ]);
                }

                $portfolio->update($attributes);
                $keptIds[] = $portfolio->id;

                continue;
            }

            $portfolio = $profile->portfolios()->create($attributes);
            $keptIds[] = $portfolio->id;
        }

        if ($keptIds === []) {
            $profile->portfolios()->delete();

            return;
        }

        $profile->portfolios()->whereNotIn('id', $keptIds)->delete();
    }

    private function nullableString(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $value = trim($value);

        return $value === '' ? null : $value;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, string>  $fields
     * @return array<string, mixed>
     */
    private function normalizeNullable(array $data, array $fields): array
    {
        foreach ($fields as $field) {
            if (array_key_exists($field, $data) && is_string($data[$field])) {
                $data[$field] = trim($data[$field]);

                if ($data[$field] === '') {
                    $data[$field] = null;
                }
            }
        }

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function directoryPayload(ProfessionalProfile $profile): array
    {
        return [
            'id' => $profile->id,
            'user_id' => $profile->user_id,
            'name' => $profile->user?->name,
            'handle' => $profile->handle,
            'title' => $profile->title,
            'location' => $profile->location,
            'bio' => $profile->bio,
            'skills' => $profile->skills ?? [],
            'is_sample' => $profile->is_sample,
            'services' => $profile->services
                ->map(fn ($service) => [
                    'id' => $service->id,
                    'service_category_id' => $service->service_category_id,
                    'category' => $service->category ? [
                        'id' => $service->category->id,
                        'slug' => $service->category->slug,
                        'name' => $service->category->name,
                    ] : null,
                    'title' => $service->title,
                    'skills' => $service->skills ?? [],
                ])
                ->values(),
            'created_at' => $profile->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(ProfessionalProfile $profile, bool $own): array
    {
        $profile->loadMissing('user');

        $services = $profile->services()
            ->when(! $own, fn ($query) => $query->where('active', true))
            ->with('category')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($service) => [
                'id' => $service->id,
                'service_category_id' => $service->service_category_id,
                'category' => $service->category ? [
                    'id' => $service->category->id,
                    'slug' => $service->category->slug,
                    'name' => $service->category->name,
                ] : null,
                'title' => $service->title,
                'description' => $service->description,
                'skills' => $service->skills ?? [],
                'active' => $service->active,
                'sort_order' => $service->sort_order,
            ])
            ->values();

        $portfolios = $profile->portfolios()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn ($portfolio) => [
                'id' => $portfolio->id,
                'title' => $portfolio->title,
                'description' => $portfolio->description,
                'url' => $portfolio->url,
                'sort_order' => $portfolio->sort_order,
            ])
            ->values();

        return [
            'id' => $profile->id,
            'user_id' => $profile->user_id,
            'name' => $profile->user?->name,
            'handle' => $profile->handle,
            'title' => $profile->title,
            'location' => $profile->location,
            'bio' => $profile->bio,
            'experience' => $profile->experience,
            'skills' => $profile->skills ?? [],
            'is_sample' => $profile->is_sample,
            'services' => $services,
            'portfolios' => $portfolios,
            'created_at' => $profile->created_at?->toIso8601String(),
            'updated_at' => $profile->updated_at?->toIso8601String(),
        ];
    }
}
