<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\ServiceCategory;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PostController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $data = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', Rule::in($this->allTypes())],
            'service_category_id' => ['nullable', 'integer', 'exists:service_categories,id'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        $query = trim((string) ($data['q'] ?? ''));
        $type = $data['type'] ?? null;
        $categoryId = $data['service_category_id'] ?? null;
        $perPage = (int) ($data['per_page'] ?? 12);

        $posts = Post::query()
            ->with(['user.businessProfile', 'user.professionalProfile', 'serviceCategory'])
            ->when($query !== '', function (Builder $builder) use ($query): void {
                $like = '%'.$query.'%';

                $builder->where(function (Builder $search) use ($like): void {
                    $search
                        ->where('title', 'like', $like)
                        ->orWhere('body', 'like', $like)
                        ->orWhereHas('user', fn (Builder $user) => $user->where('name', 'like', $like))
                        ->orWhereHas('user.businessProfile', fn (Builder $business) => $business->where('business_name', 'like', $like))
                        ->orWhereHas('user.professionalProfile', fn (Builder $professional) => $professional
                            ->where('title', 'like', $like)
                            ->orWhere('handle', 'like', $like))
                        ->orWhereHas('serviceCategory', fn (Builder $category) => $category->where('name', 'like', $like));
                });
            })
            ->when($type !== null, fn (Builder $builder) => $builder->where('type', $type))
            ->when($categoryId !== null, fn (Builder $builder) => $builder->where('service_category_id', $categoryId))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'posts' => $posts->getCollection()
                ->map(fn (Post $post) => $this->payload($post, $request->user()))
                ->values(),
            'meta' => $this->meta($posts),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->filterEmptySkills($request);

        $user = $request->user();
        $type = (string) $request->input('type', '');

        $data = $request->validate([
            'type' => ['required', Rule::in($this->allowedTypesFor($user))],
            'title' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string', 'max:5000'],
            'service_category_id' => [
                Rule::requiredIf(in_array($type, [Post::TYPE_NEED, Post::TYPE_SERVICE], true)),
                'nullable',
                'integer',
                Rule::exists('service_categories', 'id')->where('active', true),
            ],
            'budget' => ['nullable', 'string', 'max:100'],
            'deadline' => ['nullable', 'string', 'max:100'],
            'mode' => ['nullable', Rule::in($this->modes())],
            'skills' => ['nullable', 'array', 'max:20'],
            'skills.*' => ['string', 'max:50'],
        ], $this->messages());

        $category = $this->resolveCategory($data['service_category_id'] ?? null);

        $post = $user->posts()->create([
            'type' => $data['type'],
            'title' => trim($data['title']),
            'body' => trim($data['body']),
            'category' => $category?->name,
            'service_category_id' => $category?->id,
            'skills' => $this->normalizeSkills($data['skills'] ?? [], $category?->name),
            'budget' => $this->nullableString($data['budget'] ?? null),
            'deadline' => $this->nullableString($data['deadline'] ?? null),
            'mode' => $this->nullableString($data['mode'] ?? null),
        ]);

        $post->load(['user.businessProfile', 'user.professionalProfile', 'serviceCategory']);

        return response()->json([
            'message' => 'Postingan berhasil dibuat.',
            'post' => $this->payload($post, $user),
        ], 201);
    }

    public function show(Request $request, Post $post): JsonResponse
    {
        $post->load(['user.businessProfile', 'user.professionalProfile', 'serviceCategory']);

        return response()->json([
            'post' => $this->payload($post, $request->user()),
        ]);
    }

    public function update(Request $request, Post $post): JsonResponse
    {
        $this->filterEmptySkills($request);

        $user = $request->user();

        if ($post->user_id !== $user->id) {
            abort(403, 'Anda hanya dapat mengubah postingan milik sendiri.');
        }

        $type = (string) $request->input('type', $post->type);
        $requiresCategory = in_array($type, [Post::TYPE_NEED, Post::TYPE_SERVICE], true)
            && (! $request->has('service_category_id') ? $post->service_category_id === null : true);

        $data = $request->validate([
            'type' => ['sometimes', 'required', Rule::in($this->allowedTypesFor($user))],
            'title' => ['sometimes', 'required', 'string', 'max:120'],
            'body' => ['sometimes', 'required', 'string', 'max:5000'],
            'service_category_id' => [
                Rule::requiredIf($requiresCategory),
                'nullable',
                'integer',
                Rule::exists('service_categories', 'id')->where('active', true),
            ],
            'budget' => ['nullable', 'string', 'max:100'],
            'deadline' => ['nullable', 'string', 'max:100'],
            'mode' => ['nullable', Rule::in($this->modes())],
            'skills' => ['nullable', 'array', 'max:20'],
            'skills.*' => ['string', 'max:50'],
        ], $this->messages());

        $category = $this->resolveCategory(
            array_key_exists('service_category_id', $data)
                ? $data['service_category_id']
                : $post->service_category_id
        );

        $attributes = [];

        foreach (['type', 'title', 'body', 'budget', 'deadline', 'mode'] as $field) {
            if (array_key_exists($field, $data)) {
                $attributes[$field] = in_array($field, ['title', 'body'], true)
                    ? trim($data[$field])
                    : $this->nullableString($data[$field]);
            }
        }

        if (array_key_exists('service_category_id', $data) || array_key_exists('skills', $data) || array_key_exists('type', $data)) {
            $attributes['service_category_id'] = $category?->id;
            $attributes['category'] = $category?->name;
            $attributes['skills'] = $this->normalizeSkills(
                array_key_exists('skills', $data) ? ($data['skills'] ?? []) : ($post->skills ?? []),
                $category?->name
            );
        }

        $post->update($attributes);
        $post->refresh()->load(['user.businessProfile', 'user.professionalProfile', 'serviceCategory']);

        return response()->json([
            'message' => 'Postingan berhasil diperbarui.',
            'post' => $this->payload($post, $user),
        ]);
    }

    public function destroy(Request $request, Post $post): JsonResponse
    {
        if ($post->user_id !== $request->user()->id) {
            abort(403, 'Anda hanya dapat menghapus postingan milik sendiri.');
        }

        $post->delete();

        return response()->json([
            'message' => 'Postingan berhasil dihapus.',
        ]);
    }

    /**
     * @return array<int, string>
     */
    private function allTypes(): array
    {
        return [Post::TYPE_INFO, Post::TYPE_PROMO, Post::TYPE_NEED, Post::TYPE_SERVICE];
    }

    /**
     * @return array<int, string>
     */
    private function allowedTypesFor(User $user): array
    {
        if ($user->role === User::ROLE_FREELANCER) {
            return [Post::TYPE_INFO, Post::TYPE_SERVICE];
        }

        if ($user->role === User::ROLE_UMKM) {
            return [Post::TYPE_INFO, Post::TYPE_PROMO, Post::TYPE_NEED];
        }

        return [];
    }

    /**
     * @return array<int, string>
     */
    private function modes(): array
    {
        return [Post::MODE_REMOTE, Post::MODE_ONSITE, Post::MODE_HYBRID];
    }

    /**
     * @return array<string, string>
     */
    private function messages(): array
    {
        return [
            'type.required' => 'Jenis postingan wajib dipilih.',
            'type.in' => 'Jenis postingan tidak sesuai dengan peran akun.',
            'title.required' => 'Judul postingan wajib diisi.',
            'title.max' => 'Judul postingan maksimal 120 karakter.',
            'body.required' => 'Deskripsi postingan wajib diisi.',
            'body.max' => 'Deskripsi postingan maksimal 5000 karakter.',
            'service_category_id.required' => 'Kategori layanan wajib dipilih untuk kebutuhan atau layanan.',
            'service_category_id.exists' => 'Kategori layanan tidak ditemukan atau sudah tidak aktif.',
            'mode.in' => 'Mode kerja tidak valid.',
            'skills.max' => 'Maksimal 20 keahlian.',
            'skills.*.max' => 'Setiap keahlian maksimal 50 karakter.',
        ];
    }

    private function resolveCategory(mixed $categoryId): ?ServiceCategory
    {
        if ($categoryId === null || $categoryId === '') {
            return null;
        }

        return ServiceCategory::query()->find((int) $categoryId);
    }

    private function filterEmptySkills(Request $request): void
    {
        $skills = $request->input('skills');

        if (! is_array($skills)) {
            return;
        }

        $request->merge([
            'skills' => array_values(array_filter(
                $skills,
                fn ($skill) => $skill !== null && (! is_string($skill) || trim($skill) !== '')
            )),
        ]);
    }

    /**
     * @param  array<int, mixed>  $skills
     * @return array<int, string>
     */
    private function normalizeSkills(array $skills, ?string $categoryName): array
    {
        $normalized = [];
        $categoryKey = $categoryName === null ? null : mb_strtolower(trim($categoryName));

        foreach ($skills as $skill) {
            if (! is_string($skill)) {
                continue;
            }

            $value = trim($skill);

            if ($value === '') {
                continue;
            }

            $key = mb_strtolower($value);

            if ($categoryKey !== null && $key === $categoryKey) {
                continue;
            }

            if (array_key_exists($key, $normalized)) {
                continue;
            }

            $normalized[$key] = $value;
        }

        return array_values($normalized);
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
     * @return array<string, mixed>
     */
    private function payload(Post $post, User $viewer): array
    {
        $post->loadMissing(['user.businessProfile', 'user.professionalProfile', 'serviceCategory']);

        $author = $post->user;
        $professional = $author?->professionalProfile;
        $business = $author?->businessProfile;

        return [
            'id' => $post->id,
            'type' => $post->type,
            'title' => $post->title,
            'body' => $post->body,
            'category' => $post->category,
            'service_category_id' => $post->service_category_id,
            'skills' => $post->skills ?? [],
            'budget' => $post->budget,
            'deadline' => $post->deadline,
            'mode' => $post->mode,
            'author' => [
                'id' => $author?->id,
                'name' => $author?->name,
                'role' => $author?->role,
                'profile_id' => $professional?->id ?? $business?->id,
                'headline' => $professional?->title ?? $business?->business_name,
                'handle' => $professional?->handle,
                'location' => $professional?->location ?? $business?->location,
                'avatar_path' => $author?->avatar_path,
            ],
            'service_category' => $post->serviceCategory ? [
                'id' => $post->serviceCategory->id,
                'slug' => $post->serviceCategory->slug,
                'name' => $post->serviceCategory->name,
            ] : null,
            'can_manage' => $viewer->id === $post->user_id,
            'created_at' => $post->created_at?->toIso8601String(),
            'updated_at' => $post->updated_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, int>
     */
    private function meta(LengthAwarePaginator $paginator): array
    {
        return [
            'current_page' => $paginator->currentPage(),
            'last_page' => $paginator->lastPage(),
            'per_page' => $paginator->perPage(),
            'total' => $paginator->total(),
        ];
    }
}
