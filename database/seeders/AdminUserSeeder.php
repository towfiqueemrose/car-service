<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        if (! Role::query()->where('slug', Role::SUPER_ADMIN)->exists()) {
            $this->call(RbacSeeder::class);
        }

        $email = env('ADMIN_EMAIL', 'admin@gmail.com');
        $password = env('ADMIN_PASSWORD', 'password');

        $admin = User::query()->updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Carvice Admin',
                'phone' => '01712345678',
                'is_admin' => true,
                'email_verified_at' => now(),
                'password' => Hash::make($password),
            ],
        );

        $superAdmin = Role::query()->where('slug', Role::SUPER_ADMIN)->firstOrFail();

        $admin->roles()->syncWithoutDetaching([$superAdmin->id]);
    }
}
