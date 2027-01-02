<?php

namespace App\Models;

use App\Support\Localized;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

class JobCardChangeRequest extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_CANCELLED = 'cancelled';

    public const DECIDED_VIA_CLIENT = 'client';

    public const DECIDED_VIA_STAFF = 'staff';

    protected $fillable = [
        'job_card_id',
        'reference',
        'status',
        'previous_status',
        'note',
        'total_price',
        'requested_by',
        'responded_by',
        'responded_by_client_id',
        'responded_at',
        'decided_via',
        'rejection_reason',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'total_price' => 'integer',
            'responded_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<JobCard, $this>
     */
    public function jobCard(): BelongsTo
    {
        return $this->belongsTo(JobCard::class);
    }

    /**
     * @return HasMany<JobCardChangeRequestItem, $this>
     */
    public function items(): HasMany
    {
        return $this->hasMany(JobCardChangeRequestItem::class, 'request_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function responder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responded_by');
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function clientResponder(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'responded_by_client_id');
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public static function nextReference(): string
    {
        do {
            $reference = 'APR-'.random_int(10000, 99999);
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
            'status' => $this->status,
            'note' => $this->note,
            'totalPrice' => (int) $this->total_price,
            'previousStatus' => $this->previous_status,
            'requestedBy' => $this->requester?->name,
            'respondedBy' => $this->responder?->name ?? $this->clientResponder?->name,
            'respondedAt' => self::isoDate($this->responded_at),
            'decidedVia' => $this->decided_via,
            'rejectionReason' => $this->rejection_reason,
            'createdAt' => self::isoDate($this->created_at),
            'items' => $this->items
                ->map(fn (JobCardChangeRequestItem $item): array => $item->toItemArray())
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientSummary(): array
    {
        $jobCard = $this->jobCard;
        $booking = $jobCard?->booking;
        $bookingLines = $booking !== null ? $booking->serviceLines() : [];

        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'status' => $this->status,
            'note' => $this->note,
            'totalPrice' => (int) $this->total_price,
            'itemsCount' => $this->items->count(),
            'jobCardId' => $jobCard?->id,
            'jobCardCode' => $jobCard?->job_card_id,
            'serviceTitle' => $bookingLines[0]['name'] ?? Localized::pair($booking?->service?->title),
            'vehicle' => [
                'brand' => $jobCard->vehicle_brand ?? '',
                'model' => $jobCard->vehicle_model ?? '',
                'registration' => $jobCard->registration ?? '',
            ],
            'createdAt' => self::isoDate($this->created_at),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientArray(): array
    {
        return [
            ...$this->toClientSummary(),
            'items' => $this->items
                ->map(fn (JobCardChangeRequestItem $item): array => $item->toItemArray())
                ->values()
                ->all(),
            'respondedAt' => self::isoDate($this->responded_at),
            'decidedVia' => $this->decided_via,
            'rejectionReason' => $this->rejection_reason,
        ];
    }

    private static function isoDate(mixed $value): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }

        return Carbon::parse((string) $value)->toIso8601String();
    }
}
