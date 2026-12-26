<?php

namespace App\Models;

use App\Support\Localized;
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
        return Localized::pair([
            'bn' => $this->category?->name_bn ?? '',
            'en' => $this->category?->name_en ?? '',
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveIncludedItems(bool $fallback): array
    {
        return array_map(function (array $item) use ($fallback): array {
            return [
                'title' => $fallback
                    ? Localized::pair($item['title'] ?? '')
                    : Localized::raw($item['title'] ?? ''),
                'description' => $fallback
                    ? Localized::pair($item['description'] ?? '')
                    : Localized::raw($item['description'] ?? ''),
            ];
        }, $this->included_items ?? []);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolvePricingRows(bool $fallback): array
    {
        return array_map(function (array $row) use ($fallback): array {
            return [
                'id' => (string) ($row['id'] ?? ''),
                'label' => $fallback
                    ? Localized::pair($row['label'] ?? '')
                    : Localized::raw($row['label'] ?? ''),
                'examples' => $fallback
                    ? Localized::pair($row['examples'] ?? '')
                    : Localized::raw($row['examples'] ?? ''),
                'price' => (int) ($row['price'] ?? 0),
            ];
        }, $this->pricing_by_vehicle ?? []);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveProcessSteps(bool $fallback): array
    {
        return array_map(fn (array $step): array => [
            'title' => $fallback
                ? Localized::pair($step['title'] ?? '')
                : Localized::raw($step['title'] ?? ''),
            'text' => $fallback
                ? Localized::pair($step['text'] ?? '')
                : Localized::raw($step['text'] ?? ''),
        ], $this->process_steps ?? []);
    }

    /**
     * @return array<string, mixed>
     */
    private function resolveWarrantyPolicy(bool $fallback): array
    {
        $policy = is_array($this->warranty_policy) ? $this->warranty_policy : [];
        $points = is_array($policy['points'] ?? null) ? $policy['points'] : [];

        return [
            'title' => $fallback
                ? Localized::pair($policy['title'] ?? '')
                : Localized::raw($policy['title'] ?? ''),
            'points' => $fallback
                ? Localized::pairs($points)
                : Localized::raws($points),
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveFaqs(bool $fallback): array
    {
        return array_map(fn (array $faq): array => [
            'q' => $fallback
                ? Localized::pair($faq['q'] ?? '')
                : Localized::raw($faq['q'] ?? ''),
            'a' => $fallback
                ? Localized::pair($faq['a'] ?? '')
                : Localized::raw($faq['a'] ?? ''),
        ], $this->faqs ?? []);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveReviews(bool $fallback): array
    {
        return array_map(function (array $review) use ($fallback): array {
            return [
                'name' => $fallback
                    ? Localized::pair($review['name'] ?? '')
                    : Localized::raw($review['name'] ?? ''),
                'car' => $fallback
                    ? Localized::pair($review['car'] ?? '')
                    : Localized::raw($review['car'] ?? ''),
                'rating' => (int) ($review['rating'] ?? 0),
                'comment' => $fallback
                    ? Localized::pair($review['comment'] ?? '')
                    : Localized::raw($review['comment'] ?? ''),
            ];
        }, $this->reviews ?? []);
    }

    /**
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        return [
            'slug' => $this->slug,
            'title' => Localized::pair($this->title),
            'category' => $this->localizedCategory(),
            'priceFrom' => $this->price_from,
            'estimatedTime' => Localized::pair($this->estimated_time),
            'bannerImage' => $this->banner_image,
            'bannerAlt' => Localized::pair($this->banner_alt),
            'pricingByVehicle' => $this->resolvePricingRows(true),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toListing(): array
    {
        return [
            'slug' => $this->slug,
            'title' => Localized::pair($this->title),
            'category' => $this->localizedCategory(),
            'shortDescription' => Localized::pair($this->short_description),
            'estimatedTime' => Localized::pair($this->estimated_time),
            'priceFrom' => $this->price_from,
            'bannerImage' => $this->banner_image,
            'bannerAlt' => Localized::pair($this->banner_alt),
            'icon' => $this->icon ?: 'wrench',
            'features' => array_map(
                fn (array $item): array => Localized::pair($item['title'] ?? ''),
                $this->included_items ?? [],
            ),
            'rating' => [
                'average' => $this->rating_average,
                'count' => $this->rating_count,
            ],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function toPublicReviews(): array
    {
        return $this->resolveReviews(true);
    }

    /**
     * @return array<string, mixed>
     */
    public function toDetail(): array
    {
        return [
            'slug' => $this->slug,
            'title' => Localized::pair($this->title),
            'category' => $this->localizedCategory(),
            'shortDescription' => Localized::pair($this->short_description),
            'bannerImage' => $this->banner_image,
            'bannerAlt' => Localized::pair($this->banner_alt),
            'estimatedTime' => Localized::pair($this->estimated_time),
            'warranty' => Localized::pair($this->warranty),
            'priceFrom' => $this->price_from,
            'rating' => [
                'average' => $this->rating_average,
                'count' => $this->rating_count,
            ],
            'includedItems' => $this->resolveIncludedItems(true),
            'pricingByVehicle' => $this->resolvePricingRows(true),
            'processSteps' => $this->resolveProcessSteps(true),
            'brands' => $this->brands ?? [],
            'warrantyPolicy' => $this->resolveWarrantyPolicy(true),
            'faqs' => $this->resolveFaqs(true),
            'reviews' => $this->resolveReviews(true),
            'relatedSlugs' => $this->related_slugs ?? [],
            'metaTitle' => Localized::pair($this->meta_title),
            'metaDescription' => Localized::pair($this->meta_description),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toRelated(): array
    {
        return [
            'slug' => $this->slug,
            'title' => Localized::pair($this->title),
            'category' => $this->localizedCategory(),
            'shortDescription' => Localized::pair($this->short_description),
            'bannerImage' => $this->banner_image,
            'bannerAlt' => Localized::pair($this->banner_alt),
            'priceFrom' => $this->price_from,
            'estimatedTime' => Localized::pair($this->estimated_time),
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
            'title' => Localized::raw($this->title),
            'shortDescription' => Localized::raw($this->short_description),
            'bannerImage' => $this->banner_image,
            'bannerAlt' => Localized::raw($this->banner_alt),
            'estimatedTime' => Localized::raw($this->estimated_time),
            'warranty' => Localized::raw($this->warranty),
            'priceFrom' => $this->price_from,
            'ratingAverage' => $this->rating_average,
            'ratingCount' => $this->rating_count,
            'includedItems' => $this->resolveIncludedItems(false),
            'pricingByVehicle' => $this->resolvePricingRows(false),
            'processSteps' => $this->resolveProcessSteps(false),
            'brands' => $this->brands ?? [],
            'warrantyPolicy' => $this->resolveWarrantyPolicy(false),
            'faqs' => $this->resolveFaqs(false),
            'reviews' => $this->resolveReviews(false),
            'relatedSlugs' => $this->related_slugs ?? [],
            'metaTitle' => Localized::raw($this->meta_title),
            'metaDescription' => Localized::raw($this->meta_description),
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
            'title' => Localized::pair($this->title),
            'category' => $this->localizedCategory(),
            'priceFrom' => $this->price_from,
            'estimatedTime' => Localized::pair($this->estimated_time),
            'bannerImage' => $this->banner_image,
            'isActive' => $this->is_active,
            'sortOrder' => $this->sort_order,
        ];
    }
}
