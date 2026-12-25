<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->foreignId('brand_id')->constrained('brands')->restrictOnDelete();
            $table->string('slug', 190)->unique();
            $table->string('sku', 80)->unique();
            $table->json('name');
            $table->unsignedInteger('price');
            $table->unsignedInteger('discount_price')->nullable();
            $table->json('vat_note');
            $table->string('stock_status', 20)->default('in_stock');
            $table->unsignedInteger('stock_count')->default(0);
            $table->json('short_description');
            $table->json('images');
            $table->json('highlights');
            $table->json('description');
            $table->json('specs');
            $table->json('warranty');
            $table->json('returns');
            $table->json('fulfillment');
            $table->decimal('rating_average', 2, 1)->default(0);
            $table->unsignedInteger('rating_count')->default(0);
            $table->json('reviews')->nullable();
            $table->json('related_slugs')->nullable();
            $table->json('frequently_bought')->nullable();
            $table->json('meta_title');
            $table->json('meta_description');
            $table->boolean('fitment_available')->default(true);
            $table->unsignedInteger('sold_count')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
