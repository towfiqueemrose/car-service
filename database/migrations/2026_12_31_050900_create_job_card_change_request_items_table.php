<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('job_card_change_request_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')
                ->constrained('job_card_change_requests')
                ->cascadeOnDelete();
            $table->json('name');
            $table->unsignedInteger('price')->default(0);
            $table->foreignId('job_card_service_id')
                ->nullable()
                ->constrained('job_card_services')
                ->nullOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_card_change_request_items');
    }
};
