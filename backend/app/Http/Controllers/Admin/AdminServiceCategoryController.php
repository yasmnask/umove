<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ServiceCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AdminServiceCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $serviceCounts = DB::table('professional_services')
            ->select('service_category_id', DB::raw('count(*) as total'))
            ->groupBy('service_category_id')
            ->pluck('total', 'service_category_id');

        $postCounts = DB::table('posts')
            ->whereNotNull('service_category_id')
            ->select('service_category_id', DB::raw('count(*) as total'))
            ->groupBy('service_category_id')
            ->pluck('total', 'service_category_id');

        $categories = ServiceCategory::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->map(fn (ServiceCategory $category) => $this->payload(
                $category,
                (int) ($serviceCounts[$category->id] ?? 0),
                (int) ($postCounts[$category->id] ?? 0),
            ))
            ->values();

        return response()->json(['categories' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'active' => ['sometimes', 'boolean'],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
        ]);

        $name = trim($data['name']);
        $slug = Str::slug($name);

        if ($slug === '') {
            throw ValidationException::withMessages([
                'name' => ['Nama kategori tidak valid.'],
            ]);
        }

        if (ServiceCategory::where('slug', $slug)->exists()) {
            throw ValidationException::withMessages([
                'name' => ['Kategori dengan nama serupa sudah ada.'],
            ]);
        }

        $category = ServiceCategory::create([
            'slug' => $slug,
            'name' => $name,
            'active' => $data['active'] ?? true,
            'sort_order' => ((int) ServiceCategory::max('sort_order')) + 1,
        ]);

        return response()->json([
            'message' => 'Kategori berhasil dibuat.',
            'category' => $this->payload($category, 0, 0),
        ], 201);
    }

    public function update(Request $request, ServiceCategory $serviceCategory): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:80'],
            'active' => ['sometimes', 'boolean'],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
        ]);

        if (isset($data['name'])) {
            $data['name'] = trim($data['name']);
        }

        $serviceCategory->update($data);

        return response()->json([
            'message' => 'Kategori diperbarui.',
            'category' => $this->payload($serviceCategory->fresh(), $this->serviceUsage($serviceCategory), $this->postUsage($serviceCategory)),
        ]);
    }

    public function destroy(ServiceCategory $serviceCategory): JsonResponse
    {
        $usage = [
            'professional_services' => $this->serviceUsage($serviceCategory),
            'posts' => $this->postUsage($serviceCategory),
            'collaboration_requests' => DB::table('collaboration_requests')->where('service_category_id', $serviceCategory->id)->count(),
            'service_mappings' => DB::table('service_mappings')->where('service_category_id', $serviceCategory->id)->count(),
            'recommendation_rules' => DB::table('recommendation_rules')->where('service_category_id', $serviceCategory->id)->count(),
        ];

        if (array_sum($usage) > 0) {
            return response()->json([
                'message' => 'Kategori masih digunakan. Nonaktifkan kategori ini atau pindahkan data terkait terlebih dahulu.',
            ], 409);
        }

        $serviceCategory->delete();

        return response()->json(['message' => 'Kategori dihapus.']);
    }

    private function serviceUsage(ServiceCategory $category): int
    {
        return DB::table('professional_services')->where('service_category_id', $category->id)->count();
    }

    private function postUsage(ServiceCategory $category): int
    {
        return DB::table('posts')->where('service_category_id', $category->id)->count();
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(ServiceCategory $category, int $serviceUsage, int $postUsage): array
    {
        return [
            'id' => $category->id,
            'slug' => $category->slug,
            'name' => $category->name,
            'active' => $category->active,
            'sort_order' => $category->sort_order,
            'usage' => [
                'professional_services' => $serviceUsage,
                'posts' => $postUsage,
            ],
        ];
    }
}
