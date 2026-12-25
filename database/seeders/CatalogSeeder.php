<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Service;
use App\Support\ProductCatalog;
use App\Support\ServiceCatalog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedProducts();
        $this->seedServices();
    }

    private function seedProducts(): void
    {
        $soldCounts = [
            'mobil-1-5w30-engine-oil-4l' => 120,
            'ceramic-brake-pad-set-front' => 86,
            'agm-car-battery-70ah' => 42,
            'cabin-air-filter-pm25' => 64,
            'iridium-spark-plug-set-4' => 35,
            'frameless-wiper-blade-pair' => 51,
        ];

        $products = ProductCatalog::all();

        foreach ($products as $product) {
            $categoryName = $product['category']['en'];

            $category = Category::query()->firstOrCreate(
                ['type' => 'product', 'slug' => Str::slug($categoryName)],
                [
                    'name_bn' => $product['category']['bn'],
                    'name_en' => $categoryName,
                    'sort_order' => Category::query()->where('type', 'product')->count(),
                ],
            );

            $brand = Brand::query()->firstOrCreate(
                ['slug' => Str::slug($product['brand'])],
                ['name' => $product['brand']],
            );

            Product::query()->updateOrCreate(
                ['slug' => $product['slug']],
                [
                    'category_id' => $category->id,
                    'brand_id' => $brand->id,
                    'sku' => $product['sku'],
                    'name' => $product['name'],
                    'price' => $product['price'],
                    'discount_price' => $product['discountPrice'],
                    'vat_note' => $product['vatNote'],
                    'stock_status' => $product['stockStatus'],
                    'stock_count' => $product['stockCount'],
                    'short_description' => $product['shortDescription'],
                    'images' => $product['images'],
                    'highlights' => $product['highlights'],
                    'description' => $product['description'],
                    'specs' => $product['specs'],
                    'warranty' => $product['warranty'],
                    'returns' => $product['returns'],
                    'fulfillment' => $product['fulfillment'],
                    'rating_average' => $product['rating']['average'],
                    'rating_count' => $product['rating']['count'],
                    'reviews' => $product['reviews'],
                    'related_slugs' => $product['relatedSlugs'],
                    'frequently_bought' => $product['frequentlyBought'],
                    'meta_title' => $product['metaTitle'],
                    'meta_description' => $product['metaDescription'],
                    'fitment_available' => isset($product['fulfillment']['fitting']),
                    'sold_count' => $soldCounts[$product['slug']] ?? 0,
                    'is_active' => true,
                ],
            );
        }
    }

    private function seedServices(): void
    {
        $icons = [
            'full-synthetic-engine-oil-change' => 'oil',
            'engine-diagnostics-repair' => 'diagnostics',
            'brake-suspension-service' => 'brake',
            'ac-repair' => 'gear',
            'wheel-alignment' => 'tire',
            'car-wash-detailing' => 'sparkle',
            'tyre-battery-electricals' => 'bolt',
            'timing-belt-transmission' => 'gear',
        ];

        $order = 0;

        foreach (ServiceCatalog::all() as $service) {
            $categoryName = $service['category']['en'];

            $category = Category::query()->firstOrCreate(
                ['type' => 'service', 'slug' => Str::slug($categoryName)],
                [
                    'name_bn' => $service['category']['bn'],
                    'name_en' => $categoryName,
                    'sort_order' => Category::query()->where('type', 'service')->count(),
                ],
            );

            Service::query()->updateOrCreate(
                ['slug' => $service['slug']],
                [
                    'category_id' => $category->id,
                    'title' => $service['title'],
                    'short_description' => $service['shortDescription'],
                    'banner_image' => $service['bannerImage'],
                    'banner_alt' => $service['bannerAlt'],
                    'estimated_time' => $service['estimatedTime'],
                    'warranty' => $service['warranty'],
                    'price_from' => $service['priceFrom'],
                    'rating_average' => $service['rating']['average'],
                    'rating_count' => $service['rating']['count'],
                    'included_items' => $service['includedItems'],
                    'pricing_by_vehicle' => $service['pricingByVehicle'],
                    'process_steps' => $service['processSteps'],
                    'brands' => $service['brands'],
                    'warranty_policy' => $service['warrantyPolicy'],
                    'faqs' => $service['faqs'],
                    'reviews' => $service['reviews'],
                    'related_slugs' => $service['relatedSlugs'],
                    'meta_title' => $service['metaTitle'],
                    'meta_description' => $service['metaDescription'],
                    'icon' => $icons[$service['slug']] ?? 'wrench',
                    'is_active' => true,
                    'sort_order' => $order++,
                ],
            );
        }
    }
}
