<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('clients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('phone', 30)->nullable();
            $table->string('password');
            $table->timestamp('terms_accepted_at')->nullable();
            $table->timestamps();
        });

        // Backfill non-admin users into clients.
        $users = DB::table('users')
            ->where('is_admin', false)
            ->whereNotExists(function ($query): void {
                $query->select(DB::raw(1))
                    ->from('role_user')
                    ->whereColumn('role_user.user_id', 'users.id');
            })
            ->get();

        foreach ($users as $user) {
            DB::table('clients')->insert([
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'password' => $user->password,
                'terms_accepted_at' => $user->terms_accepted_at,
                'created_at' => $user->created_at,
                'updated_at' => $user->updated_at,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('clients');
    }
};
