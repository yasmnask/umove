<?php

use App\Http\Controllers\Admin\AdminAssessmentController;
use App\Http\Controllers\Admin\AdminOverviewController;
use App\Http\Controllers\Admin\AdminRecommendationController;
use App\Http\Controllers\Admin\AdminServiceCategoryController;
use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\Profile\BusinessProfileController;
use App\Http\Controllers\Profile\ProfessionalProfileController;
use App\Http\Controllers\ServiceCategoryController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

Route::get('/professionals/{professionalProfile}', [ProfessionalProfileController::class, 'showPublic']);
Route::get('/businesses/{businessProfile}', [BusinessProfileController::class, 'showPublic']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/service-categories', [ServiceCategoryController::class, 'index']);
});

Route::middleware(['auth:sanctum', 'role:umkm,freelancer'])->group(function () {
    Route::get('/professionals', [ProfessionalProfileController::class, 'index']);
    Route::get('/posts', [PostController::class, 'index']);
    Route::post('/posts', [PostController::class, 'store']);
    Route::get('/posts/{post}', [PostController::class, 'show']);
    Route::put('/posts/{post}', [PostController::class, 'update']);
    Route::delete('/posts/{post}', [PostController::class, 'destroy']);
});

Route::middleware(['auth:sanctum', 'role:umkm'])->group(function () {
    Route::get('/profile/business', [BusinessProfileController::class, 'show']);
    Route::put('/profile/business', [BusinessProfileController::class, 'update']);
    Route::get('/assessment/indicators', [AssessmentController::class, 'indicators']);
    Route::get('/assessments/current', [AssessmentController::class, 'current']);
    Route::post('/assessments', [AssessmentController::class, 'store']);
    Route::get('/assessments/{assessment}', [AssessmentController::class, 'show']);
    Route::patch('/assessments/{assessment}/answers', [AssessmentController::class, 'saveAnswers']);
    Route::post('/assessments/{assessment}/submit', [AssessmentController::class, 'submit']);
});

Route::middleware(['auth:sanctum', 'role:freelancer'])->group(function () {
    Route::get('/profile/professional', [ProfessionalProfileController::class, 'showOwn']);
    Route::put('/profile/professional', [ProfessionalProfileController::class, 'updateOwn']);
});

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('/overview', AdminOverviewController::class);
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::post('/users', [AdminUserController::class, 'store']);
    Route::patch('/users/{user}', [AdminUserController::class, 'update']);
    Route::get('/service-categories', [AdminServiceCategoryController::class, 'index']);
    Route::post('/service-categories', [AdminServiceCategoryController::class, 'store']);
    Route::patch('/service-categories/{serviceCategory}', [AdminServiceCategoryController::class, 'update']);
    Route::delete('/service-categories/{serviceCategory}', [AdminServiceCategoryController::class, 'destroy']);
    Route::get('/assessment', AdminAssessmentController::class);
    Route::get('/recommendations', AdminRecommendationController::class);
});
