<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_cards', function (Blueprint $table) {
            $table->id();
            $table->string('job_card_id', 40)->unique();
            $table->string('customer_name');
            $table->string('phone', 30);
            $table->string('registration', 60);
            $table->string('vehicle_brand');
            $table->string('vehicle_model');
            $table->unsignedSmallInteger('vehicle_year')->nullable();
            $table->string('status', 30)->default('checked_in')->index();
            $table->json('stage_timestamps')->nullable();
            $table->timestamp('check_in_at')->nullable();
            $table->timestamp('eta')->nullable();
            $table->timestamp('status_updated_at')->nullable();
            $table->json('advisor_name');
            $table->json('advisor_role');
            $table->string('advisor_phone', 30)->nullable();
            $table->string('estimate_id', 60)->nullable()->index();
            $table->json('tasks')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_cards');
    }
};
