<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->foreignId('client_id')->nullable()->after('user_id')->constrained('clients')->nullOnDelete();
        });

        // Backfill client_id from users where applicable.
        $bookings = DB::table('bookings')->whereNotNull('user_id')->get();

        foreach ($bookings as $booking) {
            $user = DB::table('users')->where('id', $booking->user_id)->first();

            if ($user === null || $user->is_admin) {
                continue;
            }

            $client = DB::table('clients')->where('email', $user->email)->first();

            if ($client !== null) {
                DB::table('bookings')->where('id', $booking->id)->update(['client_id' => $client->id]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropConstrainedForeignId('client_id');
        });
    }
};
