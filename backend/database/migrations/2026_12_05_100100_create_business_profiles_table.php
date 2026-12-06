<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('business_name');
            $table->string('owner_name')->nullable();
            $table->string('category')->nullable();
            $table->unsignedSmallInteger('established_year')->nullable();
            $table->string('location')->nullable();
            $table->string('employee_count')->nullable();
            $table->text('description')->nullable();
            $table->string('main_product')->nullable();
            $table->string('target_customers')->nullable();
            $table->string('sales_area')->nullable();
            $table->unsignedSmallInteger('product_count')->nullable();
            $table->json('products')->nullable();
            $table->json('digital_channels')->nullable();
            $table->json('legalities')->nullable();
            $table->json('goals')->nullable();
            $table->text('target_statement')->nullable();
            $table->string('logo_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_profiles');
    }
};
