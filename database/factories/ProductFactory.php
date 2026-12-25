<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);
        $slug = Str::slug($name);
        $loc = fn (string $value): array => ['bn' => $value, 'en' => $value];

        return [
            'category_id' => Category::factory(),
            'brand_id' => Brand::factory(),
            'slug' => $slug,
            'sku' => strtoupper(Str::random(8)),
            'name' => $loc($name),
            'price' => 2500,
            'discount_price' => null,
            'vat_note' => $loc('Price includes VAT'),
            'stock_status' => 'in_stock',
            'stock_count' => 10,
            'short_description' => $loc('Short product description'),
            'images' => [['src' => '/images/products/placeholder/1.svg', 'alt' => $loc($name)]],
            'highlights' => [$loc('Highlight one'), $loc('Highlight two')],
            'description' => [$loc('First paragraph'), $loc('Second paragraph')],
            'specs' => [['label' => $loc('Brand'), 'value' => $loc('Carvice')]],
            'warranty' => ['title' => $loc('Warranty'), 'points' => [$loc('One year warranty')]],
            'returns' => ['title' => $loc('Returns'), 'points' => [$loc('7 day returns')]],
            'fulfillment' => [
                'delivery' => ['charge' => 60, 'eta' => $loc('1–2 working days'), 'note' => $loc('Free over ৳5,000')],
                'fitting' => ['charge' => 200, 'time' => $loc('20–30 mins'), 'note' => $loc('Book a slot first')],
            ],
            'rating_average' => 4.7,
            'rating_count' => 12,
            'reviews' => [],
            'related_slugs' => [],
            'frequently_bought' => [],
            'meta_title' => $loc($name),
            'meta_description' => $loc('Meta description'),
            'fitment_available' => true,
            'sold_count' => 20,
            'is_active' => true,
        ];
    }
}
