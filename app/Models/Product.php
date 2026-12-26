<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    public const STOCK_STATUSES = ['in_stock', 'low_stock', 'out_of_stock'];

    protected $fillable = [
        'category_id',
        'brand_id',
        'slug',
        'sku',
        'name',
        'price',
        'discount_price',
        'vat_note',
        'stock_status',
        'short_description',
        'images',
        'highlights',
        'description',
        'specs',
        'warranty',
        'returns',
        'fulfillment',
        'rating_average',
        'rating_count',
        'reviews',
        'related_slugs',
        'frequently_bought',
        'meta_title',
        'meta_description',
        'fitment_available',
        'sold_count',
        'is_active',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'name' => 'array',
            'price' => 'integer',
            'discount_price' => 'integer',
            'vat_note' => 'array',
            'stock_status' => 'string',
            'short_description' => 'array',
            'images' => 'array',
            'highlights' => 'array',
            'description' => 'array',
            'specs' => 'array',
            'warranty' => 'array',
            'returns' => 'array',
            'fulfillment' => 'array',
            'rating_average' => 'float',
            'rating_count' => 'integer',
            'reviews' => 'array',
            'related_slugs' => 'array',
            'frequently_bought' => 'array',
            'meta_title' => 'array',
            'meta_description' => 'array',
            'fitment_available' => 'boolean',
            'sold_count' => 'integer',
            'is_active' => 'boolean',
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
     * @return BelongsTo<Brand, $this>
     */
    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    /**
     * @return HasMany<StockNotification, $this>
     */
    public function stockNotifications(): HasMany
    {
        return $this->hasMany(StockNotification::class);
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
     * @return array{bn: string, en: string}
     */
    public function rawCategory(): array
    {
        return Localized::raw([
            'bn' => $this->category?->name_bn ?? '',
            'en' => $this->category?->name_en ?? '',
        ]);
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function resolveImages(array $rows, bool $fallback): array
    {
        $resolver = $fallback ? 'pair' : 'raw';

        return array_map(fn (array $image): array => [
            'src' => (string) ($image['src'] ?? ''),
            'alt' => Localized::$resolver($image['alt'] ?? ''),
        ], $rows);
    }

    /**
     * @param  list<array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function resolveSpecs(array $rows, bool $fallback): array
    {
        $resolver = $fallback ? 'pair' : 'raw';

        return array_map(fn (array $spec): array => [
            'label' => Localized::$resolver($spec['label'] ?? ''),
            'value' => Localized::$resolver($spec['value'] ?? ''),
        ], $rows);
    }

    /**
     * @return array<string, mixed>
     */
    private function resolvePolicy(mixed $policy, bool $fallback): array
    {
        $policy = is_array($policy) ? $policy : [];
        $points = is_array($policy['points'] ?? null) ? $policy['points'] : [];

        $method = $fallback ? 'pair' : 'raw';

        return [
            'title' => Localized::$method($policy['title'] ?? ''),
            'points' => $fallback ? Localized::pairs($points) : Localized::raws($points),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function resolveFulfillment(mixed $fulfillment, bool $fallback): array
    {
        $fulfillment = is_array($fulfillment) ? $fulfillment : [];
        $method = $fallback ? 'pair' : 'raw';
        $delivery = is_array($fulfillment['delivery'] ?? null) ? $fulfillment['delivery'] : [];
        $fitting = is_array($fulfillment['fitting'] ?? null) ? $fulfillment['fitting'] : [];

        $resolved = [
            'delivery' => [
                'charge' => (int) ($delivery['charge'] ?? 0),
                'eta' => Localized::$method($delivery['eta'] ?? ''),
                'note' => Localized::$method($delivery['note'] ?? ''),
            ],
            'fitting' => [
                'charge' => (int) ($fitting['charge'] ?? 0),
                'time' => Localized::$method($fitting['time'] ?? ''),
                'note' => Localized::$method($fitting['note'] ?? ''),
            ],
        ];

        return $resolved;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function resolveReviews(bool $fallback): array
    {
        $method = $fallback ? 'pair' : 'raw';

        return array_map(fn (array $review): array => [
            'name' => Localized::$method($review['name'] ?? ''),
            'car' => Localized::$method($review['car'] ?? ''),
            'rating' => (int) ($review['rating'] ?? 0),
            'date' => (string) ($review['date'] ?? ''),
            'comment' => Localized::$method($review['comment'] ?? ''),
        ], $this->reviews ?? []);
    }

    /**
     * @return array<string, mixed>
     */
    public function toSummary(): array
    {
        $images = $this->images ?? [];
        $first = $images[0] ?? null;

        return [
            'slug' => $this->slug,
            'name' => Localized::pair($this->name),
            'brand' => $this->brand?->name ?? '',
            'sku' => $this->sku,
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'stockStatus' => $this->stock_status,
            'image' => $first['src'] ?? '',
            'imageAlt' => Localized::pair($first['alt'] ?? $this->name),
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
        $rating = [
            'average' => $this->rating_average,
            'count' => $this->rating_count,
        ];

        return [
            'slug' => $this->slug,
            'name' => Localized::pair($this->name),
            'brand' => $this->brand?->name ?? '',
            'sku' => $this->sku,
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'vatNote' => Localized::pair($this->vat_note),
            'stockStatus' => $this->stock_status,
            'shortDescription' => Localized::pair($this->short_description),
            'images' => $this->resolveImages($this->images ?? [], true),
            'highlights' => Localized::pairs($this->highlights ?? []),
            'description' => Localized::pairs($this->description ?? []),
            'specs' => $this->resolveSpecs($this->specs ?? [], true),
            'warranty' => $this->resolvePolicy($this->warranty, true),
            'returns' => $this->resolvePolicy($this->returns, true),
            'fulfillment' => $this->resolveFulfillment($this->fulfillment, true),
            'rating' => $rating,
            'reviews' => $this->resolveReviews(true),
            'relatedSlugs' => $this->related_slugs ?? [],
            'frequentlyBought' => $this->frequently_bought ?? [],
            'metaTitle' => Localized::pair($this->meta_title),
            'metaDescription' => Localized::pair($this->meta_description),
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
            'sku' => $this->sku,
            'categoryId' => $this->category_id,
            'brandId' => $this->brand_id,
            'name' => Localized::raw($this->name),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'vatNote' => Localized::raw($this->vat_note),
            'stockStatus' => $this->stock_status,
            'shortDescription' => Localized::raw($this->short_description),
            'images' => $this->resolveImages($this->images ?? [], false),
            'highlights' => Localized::raws($this->highlights ?? []),
            'description' => Localized::raws($this->description ?? []),
            'specs' => $this->resolveSpecs($this->specs ?? [], false),
            'warranty' => $this->resolvePolicy($this->warranty, false),
            'returns' => $this->resolvePolicy($this->returns, false),
            'fulfillment' => $this->resolveFulfillment($this->fulfillment, false),
            'ratingAverage' => $this->rating_average,
            'ratingCount' => $this->rating_count,
            'reviews' => $this->resolveReviews(false),
            'relatedSlugs' => $this->related_slugs ?? [],
            'frequentlyBought' => $this->frequently_bought ?? [],
            'metaTitle' => Localized::raw($this->meta_title),
            'metaDescription' => Localized::raw($this->meta_description),
            'fitmentAvailable' => $this->fitment_available,
            'soldCount' => $this->sold_count,
            'isActive' => $this->is_active,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminSummary(): array
    {
        $images = $this->images ?? [];
        $first = $images[0] ?? null;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'name' => Localized::pair($this->name),
            'brand' => $this->brand?->name ?? '',
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'stockStatus' => $this->stock_status,
            'fitmentAvailable' => $this->fitment_available,
            'isActive' => $this->is_active,
            'soldCount' => $this->sold_count,
            'image' => $first['src'] ?? '',
        ];
    }
}
