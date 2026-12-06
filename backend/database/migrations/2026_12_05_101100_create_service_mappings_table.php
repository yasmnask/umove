<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service_mappings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_indicator_id')->constrained('assessment_indicators')->cascadeOnDelete();
            $table->string('answer_value')->nullable();
            $table->foreignId('service_category_id')->constrained('service_categories')->restrictOnDelete();
            $table->text('note')->nullable();
            $table->boolean('enabled')->default(false)->index();
            $table->string('validation_status', 20)->default('draft')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_mappings');
    }
};
