<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory;

    public const STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

    public const VEHICLE_TYPES = ['sedan', 'suv', 'microbus'];

    protected $fillable = [
        'user_id',
        'vehicle_id',
        'reference',
        'name',
        'phone',
        'email',
        'car',
        'vehicle_type',
        'service_slug',
        'preferred_date',
        'slot',
        'notes',
        'status',
        'admin_notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'preferred_date' => 'date',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<Vehicle, $this>
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * @return HasOne<JobCard, $this>
     */
    public function jobCard(): HasOne
    {
        return $this->hasOne(JobCard::class);
    }

    /**
     * @return BelongsTo<Service, $this>
     */
    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class, 'service_slug', 'slug');
    }

    /**
     * @return HasMany<BookingServiceItem, $this>
     */
    public function serviceItems(): HasMany
    {
        return $this->hasMany(BookingServiceItem::class);
    }

    /**
     * Return the selected services for this booking, including legacy bookings
     * that only have a single service_slug snapshot.
     *
     * @return list<array{service_id: int|null, slug: string|null, name: array{bn: string, en: string}, price: int, vehicle_type: string|null}>
     */
    public function serviceLines(): array
    {
        $items = $this->relationLoaded('serviceItems')
            ? $this->serviceItems
            : $this->serviceItems()->get();

        if ($items->isNotEmpty()) {
            $lines = [];

            foreach ($items as $item) {
                $lines[] = [
                    'service_id' => $item->service_id,
                    'slug' => $item->service_slug,
                    'name' => Localized::pair($item->name),
                    'price' => (int) $item->price,
                    'vehicle_type' => $item->vehicle_type,
                ];
            }

            return $lines;
        }

        if ($this->service_slug === null || $this->service_slug === '') {
            return [];
        }

        $service = $this->relationLoaded('service')
            ? $this->service
            : $this->service()->first();

        if ($service === null) {
            return [];
        }

        return [[
            'service_id' => $service->id,
            'slug' => $this->service_slug,
            'name' => Localized::pair($service->title),
            'price' => $service->priceForVehicleType($this->vehicle_type),
            'vehicle_type' => $this->vehicle_type,
        ]];
    }

    /**
     * @return list<array{slug: string|null, name: array{bn: string, en: string}, price: int}>
     */
    private function clientServiceLines(): array
    {
        return array_map(
            fn (array $line): array => [
                'slug' => $line['slug'],
                'name' => $line['name'],
                'price' => $line['price'],
            ],
            $this->serviceLines(),
        );
    }

    public static function nextReference(): string
    {
        do {
            $reference = 'CV-'.random_int(10000, 99999);
        } while (self::query()->where('reference', $reference)->exists());

        return $reference;
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        $lines = $this->serviceLines();

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'car' => $this->car,
            'vehicleType' => $this->vehicle_type,
            'serviceSlug' => $this->service_slug,
            'serviceSlugs' => array_values(array_filter(
                array_column($lines, 'slug'),
                fn (mixed $slug): bool => is_string($slug) && $slug !== '',
            )),
            'services' => array_map(
                fn (array $line): array => [
                    'slug' => $line['slug'],
                    'name' => $line['name'],
                    'price' => $line['price'],
                ],
                $lines,
            ),
            'totalPrice' => (int) array_sum(array_column($lines, 'price')),
            'preferredDate' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'notes' => $this->notes,
            'status' => $this->status,
            'adminNotes' => $this->admin_notes,
            'createdAt' => $this->created_at?->toDateTimeString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientSummary(): array
    {
        $lines = $this->serviceLines();

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'car' => $this->car,
            'vehicleType' => $this->vehicle_type,
            'serviceSlug' => $this->service_slug,
            'serviceSlugs' => array_values(array_filter(
                array_column($lines, 'slug'),
                fn (mixed $slug): bool => is_string($slug) && $slug !== '',
            )),
            'serviceTitle' => $lines[0]['name'] ?? Localized::pair($this->service?->title),
            'services' => $this->clientServiceLines(),
            'totalPrice' => (int) array_sum(array_column($lines, 'price')),
            'preferredDate' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'status' => $this->status,
            'jobCardId' => $this->jobCard?->job_card_id,
            'jobCardStatus' => $this->jobCard?->status,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientArray(): array
    {
        return [
            ...$this->toClientSummary(),
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'notes' => $this->notes,
            'jobCard' => $this->jobCard !== null ? [
                'id' => $this->jobCard->id,
                'jobCardId' => $this->jobCard->job_card_id,
                'status' => $this->jobCard->status,
            ] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'reference' => $this->reference,
            'jobCardId' => $this->jobCard?->job_card_id,
            'name' => $this->name,
            'phone' => $this->phone,
            'car' => $this->car,
            'vehicleType' => $this->vehicle_type,
            'service' => $this->service_slug,
            'services' => array_map(
                fn (array $line): array => [
                    'slug' => $line['slug'],
                    'name' => $line['name'],
                ],
                $this->serviceLines(),
            ),
            'date' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'notes' => $this->notes,
        ];
    }
}
