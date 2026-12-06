<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assessment_indicators', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_dimension_id')->constrained('assessment_dimensions')->cascadeOnDelete();
            $table->string('slug')->unique();
            $table->text('question');
            $table->string('type', 20);
            $table->json('options');
            $table->boolean('required')->default(true);
            $table->string('validation_status', 30)->default('needs-validation')->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessment_indicators');
    }
};
