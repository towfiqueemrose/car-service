<?php

namespace App\Models;

use App\Support\Localized;
use Database\Factories\JobCardFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

class JobCard extends Model
{
    /** @use HasFactory<JobCardFactory> */
    use HasFactory;

    public const STAGES = [
        'scheduled',
        'checked_in',
        'inspection',
        'waiting_approval',
        'work_in_progress',
        'washing_qc',
        'ready_for_delivery',
        'delivered',
    ];

    protected $fillable = [
        'booking_id',
        'job_card_id',
        'customer_name',
        'phone',
        'registration',
        'vehicle_brand',
        'vehicle_model',
        'vehicle_year',
        'status',
        'stage_timestamps',
        'check_in_at',
        'eta',
        'status_updated_at',
        'advisor_name',
        'advisor_role',
        'advisor_phone',
        'estimate_id',
        'tasks',
        'notes',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'stage_timestamps' => 'array',
            'check_in_at' => 'datetime',
            'eta' => 'datetime',
            'status_updated_at' => 'datetime',
            'advisor_name' => 'array',
            'advisor_role' => 'array',
            'tasks' => 'array',
            'vehicle_year' => 'integer',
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
     * @return HasMany<JobCardService, $this>
     */
    public function services(): HasMany
    {
        return $this->hasMany(JobCardService::class);
    }

    public function paymentReceipt(): HasOne
    {
        return $this->hasOne(PaymentReceipt::class);
    }

    /**
     * @return HasMany<JobCardChangeRequest, $this>
     */
    public function changeRequests(): HasMany
    {
        return $this->hasMany(JobCardChangeRequest::class);
    }

    public function hasPendingApproval(): bool
    {
        if ($this->relationLoaded('changeRequests')) {
            return $this->changeRequests->contains(
                fn (JobCardChangeRequest $request): bool => $request->isPending(),
            );
        }

        return $this->changeRequests()
            ->where('status', JobCardChangeRequest::STATUS_PENDING)
            ->exists();
    }

    public static function nextJobCardId(): string
    {
        $year = now()->format('Y');

        do {
            $jobCardId = sprintf('JC-%s-%04d', $year, random_int(1000, 9999));
        } while (self::query()->where('job_card_id', $jobCardId)->exists());

        return $jobCardId;
    }

    public static function createForBooking(Booking $booking): self
    {
        $booking->loadMissing(['vehicle', 'serviceItems', 'service']);
        $lines = $booking->serviceLines();

        $parsed = Booking::parseVehicle($booking->car);
        $brand = $booking->vehicle_brand ?: $parsed['vehicle_brand'];
        $model = $booking->vehicle_model !== null && $booking->vehicle_model !== '' ? $booking->vehicle_model : $parsed['vehicle_model'];
        $year = $booking->vehicle_year ?? $parsed['vehicle_year'];

        $tasks = [];

        foreach ($lines as $index => $line) {
            $tasks[] = [
                'id' => $index === 0 ? 'booking-service' : 'booking-service-'.($index + 1),
                'name' => Localized::raw($line['name']),
            ];
        }

        $contactPhone = Setting::contactDetails()['phone'] ?? null;

        $checkInAt = now();
        $eta = $booking->preferred_date?->copy()->setTime(18, 0) ?? $checkInAt->copy()->addHours(2);

        if ($eta->isPast()) {
            $eta = $checkInAt->copy()->addHours(2);
        }

        $jobCard = self::query()->create([
            'booking_id' => $booking->id,
            'job_card_id' => self::nextJobCardId(),
            'customer_name' => $booking->name,
            'phone' => $booking->phone,
            'registration' => $booking->registration ?: ($booking->vehicle?->registration ?? ''),
            'vehicle_brand' => $brand,
            'vehicle_model' => $model,
            'vehicle_year' => $year,
            'status' => 'scheduled',
            'stage_timestamps' => [
                'scheduled' => $checkInAt->toIso8601String(),
            ],
            'check_in_at' => null,
            'eta' => null,
            'status_updated_at' => $checkInAt,
            'advisor_name' => [
                'bn' => 'সার্ভিস অ্যাডভাইজার',
                'en' => 'Service Advisor',
            ],
            'advisor_role' => [
                'bn' => 'সার্ভিস টিম',
                'en' => 'Service Team',
            ],
            'advisor_phone' => is_string($contactPhone) && $contactPhone !== '' ? $contactPhone : null,
            'estimate_id' => null,
            'tasks' => $tasks,
            'notes' => 'Auto-created from booking '.$booking->reference,
        ]);

        foreach ($lines as $line) {
            $jobCard->services()->create([
                'service_id' => $line['service_id'],
                'name' => Localized::raw($line['name']),
                'price' => $line['price'],
                'vehicle_type' => $line['vehicle_type'] ?? $booking->vehicle_type,
            ]);
        }

        return $jobCard;
    }

    /**
     * @return array{0: string, 1: string, 2: int|null}
     */
    private static function parseVehicle(string $car): array
    {
        $parts = preg_split('/\s+/', trim($car)) ?: [];
        $year = null;

        if (count($parts) > 1) {
            $last = end($parts);

            if (is_string($last) && preg_match('/^(19|20)\d{2}$/', $last) === 1) {
                $year = (int) array_pop($parts);
            }
        }

        $brand = array_shift($parts);

        return [
            is_string($brand) && $brand !== '' ? $brand : trim($car),
            trim(implode(' ', $parts)),
            $year,
        ];
    }

    public static function normalizePhone(string $value): string
    {
        $bangla = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        $ascii = array_map('strval', range(0, 9));
        $digits = preg_replace('/\D+/', '', str_replace($bangla, $ascii, $value)) ?? '';

        return str_starts_with($digits, '880') ? '0'.substr($digits, 3) : $digits;
    }

    public static function normalizeRegistration(string $value): string
    {
        return preg_replace('/[^A-Z0-9]/', '', strtoupper($value)) ?? '';
    }

    public static function maskPhone(string $value): string
    {
        $digits = self::normalizePhone($value);

        return strlen($digits) >= 7
            ? substr($digits, 0, 3).'****'.substr($digits, -4)
            : $value;
    }

    public function matchesVerification(string $input): bool
    {
        $trimmed = trim($input);

        if ($trimmed === '') {
            return false;
        }

        $phone = self::normalizePhone($trimmed);

        if (strlen($phone) >= 10 && $phone === self::normalizePhone($this->phone)) {
            return true;
        }

        $registration = self::normalizeRegistration($this->registration);

        return $registration !== '' && self::normalizeRegistration($trimmed) === $registration;
    }

    /**
     * Build a complete stage timestamp map up to the current status.
     *
     * @param  array<string, string>|null  $existing
     * @return array<string, string>
     */
    public function buildStageTimestamps(?array $existing = null): array
    {
        $existing ??= $this->stage_timestamps ?? [];

        if ($this->status === 'cancelled') {
            $existing['cancelled'] = $existing['cancelled'] ?? Carbon::now()->toIso8601String();

            return $existing;
        }

        $base = $this->check_in_at
            ? $this->check_in_at->copy()
            : Carbon::parse($existing['scheduled'] ?? Carbon::now());
        $stageIndex = array_search($this->status, self::STAGES, true);
        $stageIndex = $stageIndex === false ? 0 : $stageIndex;
        $result = [];

        foreach (self::STAGES as $index => $stage) {
            if ($index > $stageIndex) {
                break;
            }

            $result[$stage] = $existing[$stage]
                ?? $base->copy()->addMinutes($index * 15)->toIso8601String();
        }

        return $result;
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        $timestamps = $this->stage_timestamps ?? [];
        $checkIn = $timestamps['checked_in']
            ?? $this->check_in_at?->toIso8601String()
            ?? $this->created_at?->toIso8601String();

        return [
            'jobCardId' => $this->job_card_id,
            'status' => $this->status,
            'timestamps' => (object) $timestamps,
            'updatedAt' => ($this->status_updated_at ?? $this->updated_at)?->toIso8601String(),
            'cancelReason' => $this->status === 'cancelled' ? ($this->booking?->cancellation_reason ?? null) : null,
            'vehicle' => [
                'brand' => $this->vehicle_brand,
                'model' => $this->vehicle_model,
                'year' => $this->vehicle_year,
                'registration' => $this->registration,
            ],
            'maskedPhone' => self::maskPhone($this->phone),
            'checkInAt' => $checkIn,
            'eta' => $this->eta?->toIso8601String(),
            'advisor' => [
                'name' => Localized::pair($this->advisor_name),
                'role' => Localized::pair($this->advisor_role),
                'phone' => $this->advisor_phone ?? '',
            ],
            'estimateId' => $this->estimate_id,
            'pendingApproval' => $this->hasPendingApproval(),
            'tasks' => array_map(fn (array $task): array => [
                'id' => (string) ($task['id'] ?? ''),
                'name' => Localized::pair($task['name'] ?? ''),
            ], $this->tasks ?? []),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientSummary(): array
    {
        $services = $this->services
            ->map(fn (JobCardService $service): array => [
                'id' => $service->id,
                'serviceId' => $service->service_id,
                'name' => Localized::pair($service->name),
                'price' => (int) $service->price,
                'vehicleType' => $service->vehicle_type,
            ])
            ->values()
            ->all();

        $bookingLines = $this->booking !== null ? $this->booking->serviceLines() : [];

        return [
            'id' => $this->id,
            'jobCardId' => $this->job_card_id,
            'status' => $this->status,
            'vehicle' => [
                'brand' => $this->vehicle_brand,
                'model' => $this->vehicle_model,
                'year' => $this->vehicle_year,
                'registration' => $this->registration,
            ],
            'bookingId' => $this->booking?->id,
            'bookingReference' => $this->booking?->reference,
            'serviceTitle' => $services[0]['name']
                ?? ($bookingLines[0]['name'] ?? Localized::pair($this->booking?->service?->title)),
            'services' => $services,
            'checkInAt' => $this->check_in_at?->toIso8601String(),
            'eta' => $this->eta?->toIso8601String(),
            'updatedAt' => ($this->status_updated_at ?? $this->updated_at)?->toIso8601String(),
            'totalCost' => (int) $this->services->sum('price'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toClientArray(): array
    {
        $services = $this->services
            ->map(fn (JobCardService $service): array => [
                'id' => $service->id,
                'serviceId' => $service->service_id,
                'name' => Localized::pair($service->name),
                'price' => (int) $service->price,
                'vehicleType' => $service->vehicle_type,
            ])
            ->values()
            ->all();

        $bookingLines = $this->booking !== null ? $this->booking->serviceLines() : [];

        return [
            ...$this->toPublicArray(),
            'id' => $this->id,
            'bookingId' => $this->booking?->id,
            'bookingReference' => $this->booking?->reference,
            'serviceSlug' => $this->booking?->service_slug,
            'serviceSlugs' => array_values(array_filter(
                array_column($bookingLines, 'slug'),
                fn (mixed $slug): bool => is_string($slug) && $slug !== '',
            )),
            'vehicleType' => $this->booking?->vehicle_type,
            'serviceTitle' => $services[0]['name']
                ?? ($bookingLines[0]['name'] ?? Localized::pair($this->booking?->service?->title)),
            'services' => $services,
            'totalCost' => (int) $this->services->sum('price'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'jobCardId' => $this->job_card_id,
            'customerName' => $this->customer_name,
            'phone' => $this->phone,
            'registration' => $this->registration,
            'vehicleBrand' => $this->vehicle_brand,
            'vehicleModel' => $this->vehicle_model,
            'vehicleYear' => $this->vehicle_year,
            'status' => $this->status,
            'checkInAt' => $this->check_in_at?->format('Y-m-d\TH:i'),
            'eta' => $this->eta?->format('Y-m-d\TH:i'),
            'advisorName' => Localized::raw($this->advisor_name),
            'advisorRole' => Localized::raw($this->advisor_role),
            'advisorPhone' => $this->advisor_phone,
            'estimateId' => $this->estimate_id,
            'tasks' => array_map(fn (array $task): array => [
                'id' => (string) ($task['id'] ?? ''),
                'name' => Localized::raw($task['name'] ?? ''),
            ], $this->tasks ?? []),
            'services' => $this->services->map(fn (JobCardService $jobCardService): array => [
                'id' => $jobCardService->id,
                'serviceId' => $jobCardService->service_id,
                'name' => Localized::raw($jobCardService->name),
                'price' => (int) $jobCardService->price,
                'vehicleType' => $jobCardService->vehicle_type,
            ])->all(),
            'totalCost' => (int) $this->services->sum('price'),
            'notes' => $this->notes,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminSummary(): array
    {
        return [
            'id' => $this->id,
            'jobCardId' => $this->job_card_id,
            'customerName' => $this->customer_name,
            'vehicle' => trim($this->vehicle_brand.' '.$this->vehicle_model),
            'registration' => $this->registration,
            'status' => $this->status,
            'eta' => $this->eta?->format('Y-m-d H:i'),
            'estimateId' => $this->estimate_id,
            'updatedAt' => $this->updated_at?->format('Y-m-d H:i'),
        ];
    }
}
