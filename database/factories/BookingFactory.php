<?php

namespace Database\Factories;

use App\Models\Booking;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Booking>
 */
class BookingFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference' => Booking::nextReference(),
            'name' => fake()->name(),
            'phone' => '017'.fake()->numerify('########'),
            'email' => fake()->safeEmail(),
            'car' => 'Toyota Corolla 2018',
            'vehicle_type' => 'sedan',
            'service_slug' => 'full-synthetic-engine-oil-change',
            'preferred_date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => null,
            'status' => 'pending',
            'admin_notes' => null,
        ];
    }
}
