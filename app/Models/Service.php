<?php

namespace App\Models;

use Database\Factories\ServiceFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Service extends Model
{
    /** @use HasFactory<ServiceFactory> */
    use HasFactory;

    protected $fillable = [
        'category_id',
        'slug',
        'title',
        'short_description',
        'banner_image',
        'banner_alt',
        'estimated_time',
        'warranty',
        'price_from',
        'rating_average',
        'rating_count',
        'included_items',
        'pricing_by_vehicle',
        'process_steps',
        'brands',
        'warranty_policy',
        'faqs',
        'reviews',
        'related_slugs',
        'meta_title',
        'meta_description',
        'icon',
        'is_active',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'title' => 'array',
            'short_description' => 'array',
            'banner_alt' => 'array',
            'estimated_time' => 'array',
            'warranty' => 'array',
            'price_from' => 'integer',
            'rating_average' => 'float',
            'rating_count' => 'integer',
            'included_items' => 'array',
            'pricing_by_vehicle' => 'array',
            'process_steps' => 'array',
            'brands' => 'array',
            'warranty_policy' => 'array',
            'faqs' => 'array',
            'reviews' => 'array',
            'related_slugs' => 'array',
            'meta_title' => 'array',
            'meta_description' => 'array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * @return array{bn: string, en: string}
     */
    public function localizedCategory(): array
    {
        return [
            'bn' => $this->category?->name_bn ?? '',
            'en' => $this->category?->name_en ?? '',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $this->localizedCategory(),
            'priceFrom' => $this->price_from,
            'estimatedTime' => $this->estimated_time,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => $this->banner_alt,
            'pricingByVehicle' => $this->pricing_by_vehicle ?? [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toListing(): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $this->localizedCategory(),
            'shortDescription' => $this->short_description,
            'estimatedTime' => $this->estimated_time,
            'priceFrom' => $this->price_from,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => $this->banner_alt,
            'icon' => $this->icon ?: 'wrench',
            'features' => array_map(
                fn (array $item): array => $item['title'] ?? ['bn' => '', 'en' => ''],
                $this->included_items ?? [],
            ),
            'rating' => [
                'average' => $this->rating_average,
                'count' => $this->rating_count,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toDetail(): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $this->localizedCategory(),
            'shortDescription' => $this->short_description,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => $this->banner_alt,
            'estimatedTime' => $this->estimated_time,
            'warranty' => $this->warranty,
            'priceFrom' => $this->price_from,
            'rating' => [
                'average' => $this->rating_average,
                'count' => $this->rating_count,
            ],
            'includedItems' => $this->included_items ?? [],
            'pricingByVehicle' => $this->pricing_by_vehicle ?? [],
            'processSteps' => $this->process_steps ?? [],
            'brands' => $this->brands ?? [],
            'warrantyPolicy' => $this->warranty_policy ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'faqs' => $this->faqs ?? [],
            'reviews' => $this->reviews ?? [],
            'relatedSlugs' => $this->related_slugs ?? [],
            'metaTitle' => $this->meta_title ?? ['bn' => '', 'en' => ''],
            'metaDescription' => $this->meta_description ?? ['bn' => '', 'en' => ''],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toRelated(): array
    {
        return [
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $this->localizedCategory(),
            'shortDescription' => $this->short_description,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => $this->banner_alt,
            'priceFrom' => $this->price_from,
            'estimatedTime' => $this->estimated_time,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'categoryId' => $this->category_id,
            'title' => $this->title,
            'shortDescription' => $this->short_description,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => $this->banner_alt,
            'estimatedTime' => $this->estimated_time,
            'warranty' => $this->warranty ?? ['bn' => '', 'en' => ''],
            'priceFrom' => $this->price_from,
            'ratingAverage' => $this->rating_average,
            'ratingCount' => $this->rating_count,
            'includedItems' => $this->included_items ?? [],
            'pricingByVehicle' => $this->pricing_by_vehicle ?? [],
            'processSteps' => $this->process_steps ?? [],
            'brands' => $this->brands ?? [],
            'warrantyPolicy' => $this->warranty_policy ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'faqs' => $this->faqs ?? [],
            'reviews' => $this->reviews ?? [],
            'relatedSlugs' => $this->related_slugs ?? [],
            'metaTitle' => $this->meta_title ?? ['bn' => '', 'en' => ''],
            'metaDescription' => $this->meta_description ?? ['bn' => '', 'en' => ''],
            'icon' => $this->icon,
            'isActive' => $this->is_active,
            'sortOrder' => $this->sort_order,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminSummary(): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $this->localizedCategory(),
            'priceFrom' => $this->price_from,
            'estimatedTime' => $this->estimated_time,
            'bannerImage' => $this->banner_image,
            'isActive' => $this->is_active,
            'sortOrder' => $this->sort_order,
        ];
    }
}
