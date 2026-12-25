<?php

namespace Database\Factories;

use App\Models\ContactMessage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ContactMessage>
 */
class ContactMessageFactory extends Factory
{
    public function definition(): array
    {
        return [
            'reference' => ContactMessage::nextReference(),
            'name' => fake()->name(),
            'phone' => '017'.fake()->numerify('########'),
            'email' => fake()->safeEmail(),
            'car' => 'Honda Civic 2019',
            'service' => 'oil-change',
            'preferred_date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'message' => fake()->sentence(),
            'status' => 'new',
            'admin_notes' => null,
        ];
    }
}
