<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 40)->unique();
            $table->string('name');
            $table->string('phone', 30);
            $table->string('email')->nullable();
            $table->string('car');
            $table->string('vehicle_type', 20)->default('sedan');
            $table->string('service_slug', 190)->nullable();
            $table->date('preferred_date');
            $table->string('slot', 80);
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('pending')->index();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
