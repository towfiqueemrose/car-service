<?php

namespace Database\Factories;

use App\Models\JobCard;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobCard>
 */
class JobCardFactory extends Factory
{
    public function definition(): array
    {
        $loc = fn (string $value): array => ['bn' => $value, 'en' => $value];

        return [
            'job_card_id' => 'JC-2026-'.fake()->unique()->numerify('####'),
            'customer_name' => fake()->name(),
            'phone' => '017'.fake()->numerify('########'),
            'registration' => 'DHAKA METRO-GA-11-'.fake()->numerify('####'),
            'vehicle_brand' => 'Toyota',
            'vehicle_model' => 'Corolla 2018',
            'vehicle_year' => 2018,
            'status' => 'inspection',
            'timestamps' => null,
            'check_in_at' => now()->subHour(),
            'eta' => now()->addHours(2),
            'status_updated_at' => now()->subMinutes(20),
            'advisor_name' => $loc('Nusrat Jahan'),
            'advisor_role' => $loc('Service Manager'),
            'advisor_phone' => '+8801712345678',
            'estimate_id' => null,
            'tasks' => [
                ['id' => 'oil-change', 'name' => $loc('Engine Oil Change'), 'status' => 'pending'],
            ],
            'notes' => null,
        ];
    }
}
