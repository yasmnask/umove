<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20)->index();
            $table->string('title');
            $table->text('body');
            $table->string('category')->nullable();
            $table->foreignId('service_category_id')->nullable()->constrained('service_categories')->nullOnDelete();
            $table->foreignId('professional_service_id')->nullable()->constrained('professional_services')->nullOnDelete();
            $table->json('skills')->nullable();
            $table->string('budget')->nullable();
            $table->string('deadline')->nullable();
            $table->string('mode', 20)->nullable();
            $table->string('image_path')->nullable();
            $table->string('meta')->nullable();
            $table->timestamps();
            $table->index(['type', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
