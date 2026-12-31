<?php

namespace App\Models;

use App\Support\Localized;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingServiceItem extends Model
{
    protected $fillable = [
        'booking_id',
        'service_id',
        'service_slug',
        'name',
        'price',
        'vehicle_type',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'name' => 'array',
            'price' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return BelongsTo<Service, $this>
     */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    /**
     * @return array{slug: string|null, name: array{bn: string, en: string}, price: int}
     */
    public function toClientLine(): array
    {
        return [
            'slug' => $this->service_slug,
            'name' => Localized::pair($this->name),
            'price' => (int) $this->price,
        ];
    }
}
