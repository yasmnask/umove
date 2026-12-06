<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assessment_dimension_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('assessment_dimension_id')->constrained('assessment_dimensions')->restrictOnDelete();
            $table->unsignedInteger('score')->nullable();
            $table->unsignedInteger('answered')->default(0);
            $table->unsignedInteger('total')->default(0);
            $table->text('validation_note')->nullable();
            $table->timestamps();
            $table->unique(['assessment_id', 'assessment_dimension_id'], 'assessment_dimension_scores_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assessment_dimension_scores');
    }
};
