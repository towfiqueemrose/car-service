<?php

namespace App\Models;

use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
        'stock_count',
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
            'stock_count' => 'integer',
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
        $images = $this->images ?? [];
        $first = $images[0] ?? null;

        return [
            'slug' => $this->slug,
            'name' => $this->name,
            'brand' => $this->brand?->name ?? '',
            'sku' => $this->sku,
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'stockStatus' => $this->stock_status,
            'stockCount' => $this->stock_count,
            'image' => $first['src'] ?? '',
            'imageAlt' => $first['alt'] ?? $this->name,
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
            'name' => $this->name,
            'brand' => $this->brand?->name ?? '',
            'sku' => $this->sku,
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'vatNote' => $this->vat_note ?? ['bn' => '', 'en' => ''],
            'stockStatus' => $this->stock_status,
            'stockCount' => $this->stock_count,
            'shortDescription' => $this->short_description ?? ['bn' => '', 'en' => ''],
            'images' => $this->images ?? [],
            'highlights' => $this->highlights ?? [],
            'description' => $this->description ?? [],
            'specs' => $this->specs ?? [],
            'warranty' => $this->warranty ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'returns' => $this->returns ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'fulfillment' => $this->fulfillment ?? [],
            'rating' => [
                'average' => $this->rating_average,
                'count' => $this->rating_count,
            ],
            'reviews' => $this->reviews ?? [],
            'relatedSlugs' => $this->related_slugs ?? [],
            'frequentlyBought' => $this->frequently_bought ?? [],
            'metaTitle' => $this->meta_title ?? ['bn' => '', 'en' => ''],
            'metaDescription' => $this->meta_description ?? ['bn' => '', 'en' => ''],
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
            'name' => $this->name,
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'vatNote' => $this->vat_note ?? ['bn' => '', 'en' => ''],
            'stockStatus' => $this->stock_status,
            'stockCount' => $this->stock_count,
            'shortDescription' => $this->short_description ?? ['bn' => '', 'en' => ''],
            'images' => $this->images ?? [],
            'highlights' => $this->highlights ?? [],
            'description' => $this->description ?? [],
            'specs' => $this->specs ?? [],
            'warranty' => $this->warranty ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'returns' => $this->returns ?? ['title' => ['bn' => '', 'en' => ''], 'points' => []],
            'fulfillment' => $this->fulfillment ?? [],
            'ratingAverage' => $this->rating_average,
            'ratingCount' => $this->rating_count,
            'reviews' => $this->reviews ?? [],
            'relatedSlugs' => $this->related_slugs ?? [],
            'frequentlyBought' => $this->frequently_bought ?? [],
            'metaTitle' => $this->meta_title ?? ['bn' => '', 'en' => ''],
            'metaDescription' => $this->meta_description ?? ['bn' => '', 'en' => ''],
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
            'name' => $this->name,
            'brand' => $this->brand?->name ?? '',
            'category' => $this->localizedCategory(),
            'price' => $this->price,
            'discountPrice' => $this->discount_price,
            'stockStatus' => $this->stock_status,
            'stockCount' => $this->stock_count,
            'fitmentAvailable' => $this->fitment_available,
            'isActive' => $this->is_active,
            'soldCount' => $this->sold_count,
            'image' => $first['src'] ?? '',
        ];
    }
}
