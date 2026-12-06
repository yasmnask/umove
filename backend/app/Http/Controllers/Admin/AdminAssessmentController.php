<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AssessmentDimension;
use Illuminate\Http\JsonResponse;

class AdminAssessmentController extends Controller
{
    public function __invoke(): JsonResponse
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
                'indicators_count' => $dimension->indicators->count(),
                'indicators' => $dimension->indicators->map(fn ($indicator) => [
                    'id' => $indicator->id,
                    'slug' => $indicator->slug,
                    'question' => $indicator->question,
                    'type' => $indicator->type,
                    'options' => $indicator->options,
                    'validation_status' => $indicator->validation_status,
                ])->values(),
            ])
            ->values();

        return response()->json([
            'dimensions' => $dimensions,
            'meta' => [
                'baseline' => true,
                'message' => 'Indikator baseline hanya dapat dilihat. Perubahan, penambahan, atau penghapusan menunggu validasi.',
                'keuangan_empty' => $dimensions->contains(fn (array $dimension) => $dimension['slug'] === 'keuangan' && $dimension['indicators_count'] === 0),
            ],
        ]);
    }
}
