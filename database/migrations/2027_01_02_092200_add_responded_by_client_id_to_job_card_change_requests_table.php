<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('job_card_change_requests', function (Blueprint $table): void {
            $table->foreignId('responded_by_client_id')
                ->nullable()
                ->after('responded_by')
                ->constrained('clients')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('job_card_change_requests', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('responded_by_client_id');
        });
    }
};
