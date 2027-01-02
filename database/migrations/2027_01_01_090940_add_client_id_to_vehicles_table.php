<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->foreignId('client_id')->nullable()->after('user_id')->constrained('clients')->cascadeOnDelete();
        });

        $vehicles = DB::table('vehicles')->whereNotNull('user_id')->get();

        foreach ($vehicles as $vehicle) {
            $user = DB::table('users')->where('id', $vehicle->user_id)->first();
            if ($user === null || $user->is_admin) {
                continue;
            }
            $client = DB::table('clients')->where('email', $user->email)->first();
            if ($client !== null) {
                DB::table('vehicles')->where('id', $vehicle->id)->update(['client_id' => $client->id]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropConstrainedForeignId('client_id');
        });
    }
};
