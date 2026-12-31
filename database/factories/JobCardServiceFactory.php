<?php

namespace Database\Factories;

use App\Models\JobCard;
use App\Models\JobCardService;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<JobCardService>
 */
class JobCardServiceFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->words(2, true);

        return [
            'job_card_id' => JobCard::factory(),
            'service_id' => null,
            'name' => ['bn' => $title, 'en' => $title],
            'price' => fake()->numberBetween(500, 5000),
            'vehicle_type' => 'sedan',
        ];
    }
}
