<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropColumn(['rating_average', 'rating_count', 'reviews']);
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->decimal('rating_average', 2, 1)->default(0);
            $table->unsignedInteger('rating_count')->default(0);
            $table->json('reviews')->nullable();
        });
    }
};
