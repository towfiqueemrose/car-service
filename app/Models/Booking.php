<?php

namespace App\Models;

use Database\Factories\BookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    /** @use HasFactory<BookingFactory> */
    use HasFactory;

    public const STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];

    public const VEHICLE_TYPES = ['sedan', 'suv', 'microbus'];

    protected $fillable = [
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
     * @return HasOne<JobCard, $this>
     */
    public function jobCard(): HasOne
    {
        return $this->hasOne(JobCard::class);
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
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'name' => $this->name,
            'phone' => $this->phone,
            'email' => $this->email,
            'car' => $this->car,
            'vehicleType' => $this->vehicle_type,
            'serviceSlug' => $this->service_slug,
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
            'date' => $this->preferred_date?->format('Y-m-d'),
            'slot' => $this->slot,
            'notes' => $this->notes,
        ];
    }
}
