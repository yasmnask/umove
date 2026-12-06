<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AssessmentDimension;
use App\Models\AssessmentIndicator;
use App\Models\ServiceCategory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminOverviewController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $usersByRole = User::query()
            ->select('role', DB::raw('count(*) as total'))
            ->groupBy('role')
            ->pluck('total', 'role');

        $indicatorsTotal = AssessmentIndicator::count();
        $indicatorsNeedsValidation = AssessmentIndicator::where('validation_status', 'needs-validation')->count();
        $indicatorsValidated = AssessmentIndicator::where('validation_status', 'validated')->count();

        $rulesTotal = DB::table('recommendation_rules')->count();
        $rulesValidatedEnabled = DB::table('recommendation_rules')
            ->where('enabled', true)
            ->where('validation_status', 'validated')
            ->count();

        return response()->json([
            'users' => [
                'total' => User::count(),
                'umkm' => (int) ($usersByRole[User::ROLE_UMKM] ?? 0),
                'freelancer' => (int) ($usersByRole[User::ROLE_FREELANCER] ?? 0),
                'admin' => (int) ($usersByRole[User::ROLE_ADMIN] ?? 0),
            ],
            'indicators' => [
                'total' => $indicatorsTotal,
                'needs_validation' => $indicatorsNeedsValidation,
                'validated' => $indicatorsValidated,
            ],
            'dimensions' => [
                'total' => AssessmentDimension::count(),
                'without_indicators' => AssessmentDimension::doesntHave('indicators')->count(),
            ],
            'rules' => [
                'total' => $rulesTotal,
                'validated_enabled' => $rulesValidatedEnabled,
            ],
            'categories' => [
                'total' => ServiceCategory::count(),
                'active' => ServiceCategory::where('active', true)->count(),
            ],
            'assessments' => [
                'total' => DB::table('assessments')->count(),
            ],
        ]);
    }
}
