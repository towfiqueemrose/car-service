<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Service;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->unique()->words(3, true);
        $loc = fn (string $value): array => ['bn' => $value, 'en' => $value];

        return [
            'category_id' => Category::factory()->service(),
            'slug' => Str::slug($title),
            'title' => $loc($title),
            'short_description' => $loc('Short service description'),
            'banner_image' => '/images/service-oil.jpg',
            'banner_alt' => $loc($title),
            'estimated_time' => $loc('45–60 mins'),
            'warranty' => $loc('30 day warranty'),
            'price_from' => 3500,
            'rating_average' => 4.8,
            'rating_count' => 24,
            'included_items' => [
                ['title' => $loc('Included item'), 'description' => $loc('Included item description')],
            ],
            'pricing_by_vehicle' => [
                ['id' => 'sedan', 'label' => $loc('Sedan'), 'examples' => $loc('Corolla'), 'price' => 3500],
                ['id' => 'suv', 'label' => $loc('SUV'), 'examples' => $loc('Harrier'), 'price' => 4300],
                ['id' => 'microbus', 'label' => $loc('Microbus'), 'examples' => $loc('Hiace'), 'price' => 5000],
            ],
            'process_steps' => [
                ['title' => $loc('Booking'), 'text' => $loc('Book a slot')],
            ],
            'brands' => ['Mobil 1'],
            'warranty_policy' => ['title' => $loc('Warranty'), 'points' => [$loc('Covers workmanship')]],
            'faqs' => [
                ['q' => $loc('How long does it take?'), 'a' => $loc('About an hour.')],
            ],
            'reviews' => [],
            'related_slugs' => [],
            'meta_title' => $loc($title),
            'meta_description' => $loc('Service meta description'),
            'icon' => 'wrench',
            'is_active' => true,
            'sort_order' => 0,
        ];
    }
}
