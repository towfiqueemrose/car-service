<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('slug', 190)->unique();
            $table->json('title');
            $table->json('short_description');
            $table->string('banner_image')->nullable();
            $table->json('banner_alt');
            $table->json('estimated_time');
            $table->json('warranty')->nullable();
            $table->unsignedInteger('price_from');
            $table->decimal('rating_average', 2, 1)->default(0);
            $table->unsignedInteger('rating_count')->default(0);
            $table->json('included_items');
            $table->json('pricing_by_vehicle');
            $table->json('process_steps')->nullable();
            $table->json('brands')->nullable();
            $table->json('warranty_policy')->nullable();
            $table->json('faqs')->nullable();
            $table->json('reviews')->nullable();
            $table->json('related_slugs')->nullable();
            $table->json('meta_title');
            $table->json('meta_description');
            $table->string('icon', 40)->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
