<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\CategoryFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    /** @use HasFactory<CategoryFactory> */
    use HasFactory;

    public const TYPES = ['product', 'service'];

    protected $fillable = [
        'type',
        'slug',
        'name_bn',
        'name_en',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return HasMany<Product, $this>
     */
    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /**
     * @return HasMany<Service, $this>
     */
    public function services(): HasMany
    {
        return $this->hasMany(Service::class);
    }

    /**
     * @return array{bn: string, en: string}
     */
    public function localizedName(): array
    {
        return Localized::pair([
            'bn' => $this->name_bn,
            'en' => $this->name_en,
        ]);
    }

    /**
     * @return array{bn: string, en: string}
     */
    public function rawName(): array
    {
        return Localized::raw([
            'bn' => $this->name_bn,
            'en' => $this->name_en,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'slug' => $this->slug,
            'name' => $this->rawName(),
            'sortOrder' => $this->sort_order,
            'usageCount' => $this->type === 'service'
                ? ($this->services_count ?? $this->services()->count())
                : ($this->products_count ?? $this->products()->count()),
        ];
    }
}
