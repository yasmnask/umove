<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class AdminRecommendationController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'rules' => [],
            'meta' => [
                'message' => 'Belum ada aturan rekomendasi tervalidasi.',
                'reason' => 'Aturan, tindakan, dan pemetaan layanan belum diisi karena menunggu data dan validasi dari pemilik proyek. Tidak ada aturan yang dibuat otomatis.',
            ],
        ]);
    }
}
