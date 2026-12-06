<?php

namespace App\Http\Controllers\Profile;

use App\Http\Controllers\Controller;
use App\Models\BusinessProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BusinessProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $profile = $request->user()->businessProfile()->first();

        return response()->json([
            'profile' => $profile ? $this->payload($profile) : null,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->businessProfile()->first();

        if ($request->has('business_name')) {
            $request->merge(['business_name' => trim((string) $request->input('business_name'))]);
        }

        $data = $request->validate([
            'business_name' => [$profile ? 'sometimes' : 'required', 'string', 'max:120'],
            'owner_name' => ['sometimes', 'nullable', 'string', 'max:100'],
            'category' => ['sometimes', 'nullable', 'string', 'max:80'],
            'established_year' => ['sometimes', 'nullable', 'integer', 'between:1900,'.(now()->year + 1)],
            'location' => ['sometimes', 'nullable', 'string', 'max:150'],
            'employee_count' => ['sometimes', 'nullable', 'string', 'max:50'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'main_product' => ['sometimes', 'nullable', 'string', 'max:150'],
            'target_customers' => ['sometimes', 'nullable', 'string', 'max:150'],
            'sales_area' => ['sometimes', 'nullable', 'string', 'max:100'],
            'product_count' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:100000'],
            'products' => ['sometimes', 'nullable', 'array', 'max:50'],
            'products.*.name' => ['required', 'string', 'max:120'],
            'products.*.price' => ['sometimes', 'nullable', 'string', 'max:50'],
            'products.*.category' => ['sometimes', 'nullable', 'string', 'max:80'],
            'products.*.status' => ['sometimes', 'nullable', 'string', 'max:50'],
            'digital_channels' => ['sometimes', 'nullable', 'array', 'max:20'],
            'digital_channels.*.name' => ['required', 'string', 'max:80'],
            'digital_channels.*.status' => ['sometimes', 'nullable', 'string', 'max:50'],
            'legalities' => ['sometimes', 'nullable', 'array', 'max:20'],
            'legalities.*.name' => ['required', 'string', 'max:80'],
            'legalities.*.status' => ['sometimes', 'nullable', 'string', 'max:50'],
            'goals' => ['sometimes', 'nullable', 'array', 'max:20'],
            'goals.*' => ['string', 'max:120'],
            'target_statement' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'logo_path' => ['sometimes', 'nullable', 'string', 'max:255'],
        ], [
            'business_name.required' => 'Nama usaha wajib diisi.',
            'business_name.max' => 'Nama usaha maksimal 120 karakter.',
            'established_year.integer' => 'Tahun usaha harus berupa angka.',
            'established_year.between' => 'Tahun usaha tidak valid.',
            'products.*.name.required' => 'Nama produk wajib diisi.',
            'digital_channels.*.name.required' => 'Nama kanal digital wajib diisi.',
            'legalities.*.name.required' => 'Nama legalitas wajib diisi.',
        ]);

        $data = $this->normalizeNullable($data, [
            'owner_name',
            'category',
            'location',
            'employee_count',
            'description',
            'main_product',
            'target_customers',
            'sales_area',
            'target_statement',
            'logo_path',
        ]);

        foreach (['products', 'digital_channels', 'legalities', 'goals'] as $field) {
            if (array_key_exists($field, $data) && $data[$field] === null) {
                $data[$field] = [];
            }
        }

        $profile = DB::transaction(function () use ($user, $profile, $data): BusinessProfile {
            if ($profile) {
                $profile->update($data);

                return $profile->fresh();
            }

            return $user->businessProfile()->create(array_merge([
                'products' => [],
                'digital_channels' => [],
                'legalities' => [],
                'goals' => [],
            ], $data));
        });

        return response()->json([
            'message' => 'Profil usaha disimpan.',
            'profile' => $this->payload($profile),
        ]);
    }

    public function showPublic(BusinessProfile $businessProfile): JsonResponse
    {
        $businessProfile->loadMissing('user');

        if ($businessProfile->user?->status !== User::STATUS_ACTIVE) {
            abort(404);
        }

        return response()->json([
            'profile' => $this->payload($businessProfile),
        ]);
    }

    /**
     * @param array<string, mixed> $data
     * @param array<int, string> $fields
     * @return array<string, mixed>
     */
    private function normalizeNullable(array $data, array $fields): array
    {
        foreach ($fields as $field) {
            if (array_key_exists($field, $data) && $data[$field] === '') {
                $data[$field] = null;
            }
        }

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(BusinessProfile $profile): array
    {
        return [
            'id' => $profile->id,
            'user_id' => $profile->user_id,
            'business_name' => $profile->business_name,
            'owner_name' => $profile->owner_name,
            'category' => $profile->category,
            'established_year' => $profile->established_year,
            'location' => $profile->location,
            'employee_count' => $profile->employee_count,
            'description' => $profile->description,
            'main_product' => $profile->main_product,
            'target_customers' => $profile->target_customers,
            'sales_area' => $profile->sales_area,
            'product_count' => $profile->product_count,
            'products' => $profile->products ?? [],
            'digital_channels' => $profile->digital_channels ?? [],
            'legalities' => $profile->legalities ?? [],
            'goals' => $profile->goals ?? [],
            'target_statement' => $profile->target_statement,
            'logo_path' => $profile->logo_path,
            'created_at' => $profile->created_at?->toIso8601String(),
            'updated_at' => $profile->updated_at?->toIso8601String(),
        ];
    }
}
